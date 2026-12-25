/* Material histories. A find belongs to the toolmaking layer. Everything
   younger than that layer is read one visible event at a time. */
(function (root) {
  'use strict';

  // The ten fixed systems have their own traditions in every possible history.
  const landmarks = {
    Nacre: {
      title: 'The underside of dawn',
      lead: 'The Tidewrights silver both faces of a shell. At low water the children on the steps can see the children swimming under the pier.',
      minds: 'On the first tide stairs, a half step lets the smallest swimmers climb out by themselves.',
      radio: 'Fog can swallow a whole island. The stair keepers put the height of the water on the air.',
      heard: 'The station on the lowest step takes a sounding of the strange pulse. There is no bottom to it.',
      reply: 'They send the curve of a rising sea, with a mark at the height of the listener.',
      contact: 'A new symbol enters the tide tables. Two crests, each leaning toward the other.',
      launch: 'To give the tides a second shore, they lift a living reef in a wheel of turning water.',
      confirm: 'Light from the new settlement reaches the harbor. The tide gauge there gets a second zero.',
      veil: 'A flash meant for one island can betray the whole chain. The mirror crews turn the sky lights down.',
      window: 'Blue cable reaches the last lighthouse. Ships can take the harbor news through their mooring lines.',
      disaster: 'The sea climbs the tide stairs as steam. Even the marks cut deep into the landing turn white.',
      quiet: 'The last height in the open log is seven steps. The tide is still coming in.'
    },
    Silex: {
      title: 'A mouthful of clay',
      lead: 'Each voice of the Kiln Choir leaves a little arch in the wet clay. Blow across a row of them and a family sings in order of age.',
      minds: 'The oldest arches bear two sets of prints. Someone steadied the clay while a smaller hand pressed down.',
      radio: 'A firing takes three towns working in time. A common pitch goes out over the iron dunes.',
      heard: 'The kiln hands fit the new intervals into clay. The tile has to be twice as long as usual.',
      reply: 'They add a low part a stranger could sing without having to know the words.',
      contact: 'The bell tower takes up the answering measure. An hour on the square grows a little longer.',
      launch: 'The best clay is running thin. On the ark, each kiln gets one shelf for experiments in unfamiliar earth.',
      confirm: 'The guild breaks a ceremonial brick. By an old rule, a kiln on other ground owes no rent.',
      veil: 'A single note can give away the size of a room. The singers agree to keep their work inside the kilns.',
      window: 'Iron footings now join the firing rooms. A chord travels farther through the floor than any singer can walk.',
      disaster: 'The metal in the bell tower runs into the square. For an instant the heat leaves a bright cast of every alley.',
      quiet: 'The last pitch holds just long enough to make a thumbprint in soft clay.'
    },
    Orra: {
      title: 'Bells without a lip',
      lead: 'An Underice bell is a pocket of air trapped against the roof of the sea. A diver can carry one a long way in the hollow of a fin.',
      minds: 'Pits chipped into the ceiling keep the bells from slipping away when the ice tilts.',
      radio: 'A crack can divide the ocean in an hour. Shaft crews raise a wire above the lid to call across it.',
      heard: 'For the first time, two shafts a sea apart hear the same knock without a tremor in the ice.',
      reply: 'The divers tap out the thickness of the roof, then the length of the journey through it.',
      contact: 'They give the answering rhythm a bell of its own. It hangs in the water over the deepest vent.',
      launch: 'Where the roof grows thick, nurseries grow small. The ark carries a warm sea wrapped in its own ice.',
      confirm: 'At the new light, divers release a bell into the biggest shaft. It rings all the way up.',
      veil: 'The divers vote to keep one ear above the ice. They pull the voice wire down hand over hand.',
      window: 'Pressure tubes take over the post. A letter can now carry a drop of the water it was written in.',
      disaster: 'The roof opens over the inhabited shelf. For six minutes the divers hear rain on the bare sea.',
      quiet: 'The final pulse lasts as long as a bubble takes to cross the mouth of a shaft.'
    },
    Veyra: {
      title: 'A house in knots',
      lead: 'The Kite Houses record a birth with a wide knot in the rigging. Below it a little loop gives the new arrival somewhere to hold on.',
      minds: 'The first splices bind two drifting nests. Each can now sleep through the other’s watch.',
      radio: 'A squall crosses the cloud belt faster than a kite. The high houses broadcast the first dip in pressure.',
      heard: 'The unfamiliar beat keeps perfect time while the whole receiving town swings under its kite.',
      reply: 'They send instructions for tying two lines together under load. It is the first lesson in hospitality.',
      contact: 'An answering call earns a place in the rigging. The knot for a guest goes on the windward side.',
      launch: 'The lower decks are full. A whole street unhooks to take its chances in a sky with room to climb.',
      confirm: 'The roll of houses gains an address with a direction and no altitude.',
      veil: 'A stranger could follow the weather calls down to the cradles. A close vote cuts the long strings.',
      window: 'Glass threads now carry the forecasts along the towlines. The silver aerials go back into the sails.',
      disaster: 'The lift cells fall in numerical order. For a little while the streets keep their shape on the way down.',
      quiet: 'The last reading on the open band gives the wind at the height of the laundry.'
    },
    Thren: {
      title: 'The weight of a window',
      lead: 'The Glass Assembly votes by laying tinted shards on a slab of basalt. Hold the stack to the light and the smallest dissent changes the color.',
      minds: 'A long groove in the first public slab lets a late arrival slide a shard under all the others.',
      radio: 'Beyond the black ridge, whole valleys miss the vote. The Assembly sends each color as a separate tone.',
      heard: 'The readers turn the pulse into a sheet of glass. It casts a stripe across every seat in the chamber.',
      reply: 'The outgoing chord includes the votes against sending it. The rules of the chamber are very old.',
      contact: 'The readers cut a skylight over an empty seat. At noon a patch of color sits in it.',
      launch: 'A single valley holds the seed vault and the voice vault. The ark takes a cutting from each.',
      confirm: 'At the sight of the settlement lights, the Assembly divides the seal of the vault in two.',
      veil: 'One bright window can mark a whole street. The Assembly extends the fire shutters to the sky band.',
      window: 'Mirrors on the ridge carry the vote in daylight. The last radio expense is a box of polishing cloths.',
      disaster: 'The night face of the mountain flows into one pane. There is no longer a seam where a window could open.',
      quiet: 'Five notes make up the last clear chord. The glass readers have a different name for each.'
    },
    Pelion: {
      title: 'Room for one grain',
      lead: 'The Long Count grow a crystal around one grain of dust for each passing season. Entire rooms of salt fit in the rings of an older room.',
      minds: 'A notched scoop from the first brine pit holds exactly enough water to dissolve one season.',
      radio: 'Rain can erase a century in a night. Distant counting rooms begin to trade copies of their rings.',
      heard: 'The counters find an interval that fits none of the seasons recorded in the salt.',
      reply: 'They send the length of a rainstorm in the smallest units they have, the lives of falling drops.',
      contact: 'Two calendars are laid together in a fresh basin. For once the counters leave room on both sides.',
      launch: 'To learn how old a crystal can grow on dry ground, they pack the ark with the oldest wet salt.',
      confirm: 'On the day the new light arrives, a second reckoning begins at the outer edge of every room.',
      veil: 'A history of the rains is also a map of the wells. The counters seal the public coils in salt.',
      window: 'Pipes laid in the brine carry the count from room to room. A pinch of dye marks the new year.',
      disaster: 'A sheet of hot water crosses the flats. In a single clear layer the whole count goes into solution.',
      quiet: 'The last interval preserved in the carrier is one grain short of a full season.'
    },
    Ilex: {
      title: 'The traveling hearth',
      lead: 'An Ilex Diaspora hearth comes apart into red iron wedges. On the road each traveler carries just enough of the circle to warm a meal.',
      minds: 'Wedges found far apart along the dune road fit together down to the last file mark.',
      radio: 'When dust buries the road, the hearths send their cooking hour ahead. A lost traveler can steer by supper.',
      heard: 'A signal comes in from well off the road. It reaches every camp at a different hour.',
      reply: 'The usual welcome goes out, a list of the things a guest can safely eat.',
      contact: 'At the next meal, an iron wedge is set out for someone living beyond the reach of the road.',
      launch: 'The outer camps have crossed the desert in every direction. They pool their hearths for one more road.',
      confirm: 'The distant light earns a place in the route book. The ink runs right over the binding.',
      veil: 'The camps agree that any beacon bright enough to lead a traveler home can also lead a pursuer.',
      window: 'A chain of buried iron guides travelers by touch. The beacon crews take their cooking pots back on the road.',
      disaster: 'One hard flash welds the hearths shut. Round shadows of the cooking pots remain on the iron.',
      quiet: 'On the last recording, supper is just beginning at the westernmost camp.'
    },
    Caligo: {
      title: 'Stencils for a street',
      lead: 'The Smoke Cities set pierced stones across warm fissures. A plume in the shape of a fork tells a traveler where the paths divide.',
      minds: 'The first stencil is a flat stone with a round hole. The little plume marks a safe place to breathe.',
      radio: 'On still days the signs sink into the streets. The vent keepers put directions on the air.',
      heard: 'The new pattern rises out of the noise even when every vent in the valley is closed.',
      reply: 'They send a diagram of a crossroads with all four paths open, the sign for a welcome arrival.',
      contact: 'The returned figure makes a fine stencil. A new lane is cut through the basalt to wear it.',
      launch: 'Fumes are taking the lower terraces. A sealed valley aboard the ark gives the youngest city clean air.',
      confirm: 'When the settlement lights come into view, the route stones gain an arrow that points straight up.',
      veil: 'A public wayfinding code makes a poor lock. The cities agree to pull their signs in under the roofs.',
      window: 'A mesh of hollow stones brings directions to every doorstep. A single breath can send a street name.',
      disaster: 'The vents open all at once. In the last image every street sign is a pillar of fire.',
      quiet: 'The final legible sign on the carrier is a fork in a road below the warm terraces.'
    },
    Luma: {
      title: 'The sail at rest',
      lead: 'A White Sails hull has a shallow bed on top. At night the living sail unroots its feet, folds itself twice and goes to sleep there.',
      minds: 'The first steering oars have soft grips at both ends. Sail and swimmer take turns.',
      radio: 'A sleeping fleet drifts far apart. A little dawn signal lets the sails find their swimmers again.',
      heard: 'Out past the usual dawn chorus, the watch hears a rhythm that keeps going through the day.',
      reply: 'The fleet sends a waking call slowed to a pace even the newest sail can follow.',
      contact: 'A new harmony enters the waking call. The sails learn it a season before the swimmers do.',
      launch: 'The nursery shoals are crowded. Aboard the ark, folded sails lie in warm sand beside their swimming partners.',
      confirm: 'At the first light from the far shore, an entire fleet dips its sails into the water.',
      veil: 'The swimmers know what follows a bright shoal. They win the sails over to traveling dark.',
      window: 'Braided towlines take the dawn call straight to each bed. It is possible to wake one sail at a time.',
      disaster: 'White sails turn dark from the tips inward. The same burn crosses every ocean in a single day.',
      quiet: 'A faint double beat at the edge of the recording belongs to the smallest class of sail.'
    },
    Morrow: {
      title: 'A crease for winter',
      lead: 'The Eight Folds sleep in sheets of eight, warm sides together. A long winter leaves a row of matching creases in the soft floor of the den.',
      minds: 'Someone carves a ninth hollow into a sleeping shelf. It is just the size of a guest.',
      radio: 'The thaw reaches each den on a different day. Wakers put the sound of running water on the air.',
      heard: 'A new sound comes through the thaw channel. For the first time a whole den wakes out of turn.',
      reply: 'Eight voices share the greeting. Each keeps the sound alive while the others draw breath.',
      contact: 'Eight sleepers press close to the guest hollow. A reed at its head plays the answering voice.',
      launch: 'The ark offers a winter long enough for an old experiment. Can a den wake up with a single shared dream?',
      confirm: 'At the first light from the landing, wakeful dens unroll a guest bed in the snow.',
      veil: 'A den is most vulnerable in sleep. The wakers choose to keep the hours of the thaw to themselves.',
      window: 'The dens grow a common floor of singing ice. A warm touch at one end wakes the other.',
      disaster: 'The sleeping shelves split along the same crease. A dark tide comes up through every den.',
      quiet: 'The last clear sound is the trickle of a thaw somewhere above the sleeping shelves.'
    }
  };

  // Each pair of institutions shares a craft. The finds in a workshop
  // are independent views of the same way of life, all possible before radio.
  const trades = [
    ['Courts', 'Assembly'], ['Choir', 'Singers'], ['Kin', 'Towns'],
    ['Ferries', 'Couriers'], ['Keepers', 'Library'], ['Readers', 'Pilgrims'],
    ['Gardens', 'Orchards'], ['Weavers', 'Spinners'], ['Bridges', 'Covenant'],
    ['Reef', 'Masons']
  ];

  const ocean = [
    {
      finds: [
        ['The jury pool', 'A ring of shallow bowls surrounds a deeper one. Water can pass between them only when all the bowls are full.'],
        ['A verdict in ink', 'The judges have clear skins. As a question goes round the pool, a cloud of blue gathers in the bodies nearest the accused.'],
        ['The shell of appeal', 'A bright shell rests in a groove below the bench. One tug on a strand of weed upends the whole court into the lagoon.'],
        ['The measure of doubt', 'Beside the public pool sits a cup with a hairline crack. All the other cups are carefully mended.'],
        ['Judgment by taste', 'A clear tentacle passes through every bowl on the bench. By the time it reaches the last judge it tastes of all the doubts that came before.']
      ],
      minds: 'Little sluices in the reef let a whole school take a difficult decision one drop at a time.',
      radio: [
        'Far shoals want a share of the vote. The clerks broadcast the changing depth of the central pool.',
        'In a close vote, a single cupful can change the law. Each island hears the water rising in the assembly bowl.'
      ],
      window: 'A loop of pressure pipes gives each shoal the power to raise the water at the bench directly.',
      disaster: 'A wall of silt crosses the shelf. The public pools fill with fine stone in the space of a vote.',
      quiet: 'In the final depth report the water stands just below the rim.'
    },
    {
      finds: [
        ['A score for rain', 'Hundreds of hollow reeds stand mouth up in the shallows. Fat drops strike the low notes and a mist can play the whole upper register.'],
        ['The throat of a wave', 'A singer opens a second mouth just before a breaker folds. For a moment the wave has a voice on both sides.'],
        ['Music for still water', 'Flat shells lie in a fan on the sea floor. A singer settles on the hinge and conducts by lifting one edge at a time.'],
        ['The rest between waves', 'The oldest score is a string of hollow bones with one heavy stone in the middle. It pulls the song under for a breath.'],
        ['The ear of a wave', 'A blind singer spreads a thin skirt around the body. The shape of a distant shore comes back in the wrinkles.']
      ],
      minds: 'A set of tuned blowholes lets a whole bay sing the part usually given to the smallest voice.',
      radio: [
        'They want to hear both ends of a storm at once. Two coastal choirs put the surf on a common band.',
        'Deep listeners have never heard the rain. The singers float a pickup at the height of the reeds.'
      ],
      window: 'Sound lenses anchored in the deep bring the far surf to the concert pools with all its bass intact.',
      disaster: 'A pressure front flattens the reed beds. The sound travels twice around a sea empty of song.',
      quiet: 'Beneath the last chord, the wash of a single small wave is audible.'
    },
    {
      finds: [
        ['A raft of cousins', 'Each of the little rafts is alive. At feeding time they join mouths along the gunwales and for an hour the whole town has one stomach.'],
        ['The detachable aunt', 'Small rafts grow from the sides of large ones. A polished bone wedge lets an elder choose the season of separation.'],
        ['Feeding the outer rooms', 'The oldest town is a spiral of soft hulls. A spoon at its center has a handle long enough to reach the rooms on the outside.'],
        ['The taste of home', 'A line of pores runs along every landing. A returning raft can tell by taste which of its relatives are in port.'],
        ['A town takes a turn', 'A small raft near the edge grows an eye. Within a day the whole floating town has turned to look through it.']
      ],
      minds: 'Carved plugs keep sap in the family when two living hulls pull apart.',
      radio: [
        'Detached towns have to meet to feed their young. They announce the taste of the plankton beneath them.',
        'The young refuse to eat without the familiar sound of home. The nursery rafts send the feeding song across the water.'
      ],
      window: 'Scent ferries bring an actual sample of the bloom to every nursery. The taste code falls out of use.',
      disaster: 'A white film seals the feeding pores from one pole to the other. The rafts turn belly up.',
      quiet: 'The last entry in the open channel is the taste of a green bloom, just turning sweet.'
    },
    {
      finds: [
        ['The pocket current', 'A courier keeps a slow whirlpool alive inside a ring of fins. In the calm eye a packet of eggs can cross an entire ocean.'],
        ['Maps for blind feet', 'The ferry charts are ridged on the underside. A pilot stands on the course and feels the next bend through six broad soles.'],
        ['The road that sinks', 'At dusk a road of hollow floats fills with water. The couriers follow it down to customers who cannot bear the daylight.'],
        ['A ladder for freight', 'Tiny platforms hang at intervals from a bladder of gas. Cargo changes hands all the way up from the crushing dark.'],
        ['The memory of depth', 'A ring on the courier’s beak changes color under pressure. The blue of the deepest dive stays there until the next molt.']
      ],
      minds: 'A chipped weight on a length of gut gives a traveler an address in three dimensions.',
      radio: [
        'A deep parcel can kill a surface buyer if raised too fast. The port sends a slow, exact count for the lifts.',
        'The fastest courier keeps losing cargo to sudden changes in pressure. The stations beat out a safe pace for ascent.'
      ],
      window: 'Escapements built into the cargo floats keep the ascent safe without a count from shore.',
      disaster: 'Gas pours out of the deep trenches. The floats lose their grip on the frothing water and the ports go under.',
      quiet: 'The count on the last ascent is slow enough to follow by breathing.'
    },
    {
      finds: [
        ['The spine of a book', 'A reader slips a comb under the scales of a living book. The scales stand up one by one, each a different shade of gold.'],
        ['A library at feeding time', 'Long silver volumes nose at a gate in the reef. The keeper has to feed the histories first or they begin to eat the songs.'],
        ['The shoal index', 'The catalog is a row of teeth set at odd angles. Draw it through the water and just the right book swims up.'],
        ['The breeding of books', 'Two spotted volumes share a pen. Their young carry one version of a story down each flank.'],
        ['A book with a scar', 'An old volume flexes before a reader even reaches for the comb. There is one page along its side that it would rather skip.']
      ],
      minds: 'Fine combs in the shallows match the spacing of scales on a single species of swimming archive.',
      radio: [
        'The books migrate. A keeper at each cape reads the passing titles aloud for borrowers on the other side.',
        'A reader wants to follow one bright volume on its long swim south. Library boats take turns reading it over the air.'
      ],
      window: 'Cultured scales grow in desk trays now. A shed page can start a library anywhere the water is warm.',
      disaster: 'A sudden change in the sea bleaches every scale at once. The empty reading pens drift open.',
      quiet: 'A little splash falls between the last two titles on the list.'
    },
    {
      finds: [
        ['The far side of blue', 'Travelers wear cups of polished shell over their eyes. A slit at the rim lets them see the thin stripe where two waters meet.'],
        ['A stone for ascent', 'A pilgrim begins at the sea floor with a stone too heavy to lift. A little is ground away at each stop until both can rise.'],
        ['The stranger in the lens', 'A bead of clear oil hangs in a hoop. Looking up through it, a deep swimmer can see its own shadow walking on the sky.'],
        ['A bottle of distance', 'Pilgrims bring home flasks of water from the horizon. Each flask bears a careful drawing of the place where the horizon is now.'],
        ['The pupil of the sea', 'The pilgrims have a ring of eyes pointing up and another pointing down. They close the lower ring to see the night without its reflection.']
      ],
      minds: 'An oil lens held flat above the swell gives the deep readers their first long look at the stars.',
      radio: [
        'They agree to watch one star from opposite seas. The stations call out the instant it touches water.',
        'Two pilgrim ships set out to bracket a star. Each sends the moment it slips below the far side of the water.'
      ],
      window: 'Paired clocks cut from the same pearl keep a better record. Pilgrims compare them at the end of the journey.',
      disaster: 'A veil of hot ash thickens into rock on the water. Under it the sea turns black from the top down.',
      quiet: 'The final timing mark puts the star half a width above the swell.'
    },
    {
      finds: [
        ['The orchard in the wake', 'Seed strings trail from the tails of slow grazers. They swim into the sun all morning and turn the crop over in the afternoon.'],
        ['Picking the deep fruit', 'Fruit from the deepest branches rises on its own when ripe. Small bells on the floating baskets wake the pickers at night.'],
        ['The salt graft', 'A gardener carries two hearts, one for fresh water and one for salt. Grafted trees grow in the channel between their beats.'],
        ['Clouds beneath the garden', 'White roots hang like weather below a green raft. The gardeners trim openings in them so the creatures below get a little sun.'],
        ['The keeper of shade', 'A gardener sees through the roots it tends. Prune too many from the same side of a raft and the whole morning goes dark.']
      ],
      minds: 'Knives with a blunt inner edge let the growers prune a floating crop from underneath.',
      radio: [
        'Only a few rafts flower each year. Gardeners call the pollen carriers across blue stretches with nothing to eat.',
        'The oldest trees flower too far apart to trade pollen. A call goes up for swimmers willing to make the journey.'
      ],
      window: 'The orchards learn to flower in a traveling wave. The pollen carriers follow it by scent alone.',
      disaster: 'An oily tide closes over the roots. A single harvest of pale fruit rises through it and rots.',
      quiet: 'The last flowering report gives the color of the pollen as almost white.'
    },
    {
      finds: [
        ['Cloth for a current', 'The weavers set one end of a net in warm water and the other in cold. The turning sea braids a tight seam down the middle.'],
        ['A loom with teeth', 'A jawbone lies open across the channel. The gaps where teeth have been taken out line up with the broad stripes in the cloth.'],
        ['The sleeve of a tide', 'A soft sleeve is fitted over the mouth of a lagoon. When the tide turns, the pattern turns inside out and becomes a map.'],
        ['The spool at anchor', 'A living spool hangs by one claw from a rock. From its back a single clear thread unwinds as far as the reef.'],
        ['The web in the blood', 'The weaver’s heart is a fine net under the skin. A loose thread on the loom shows up as a little hitch in the pulse.']
      ],
      minds: 'The first net weights have eyes on both sides. A current can work the loom in either direction.',
      radio: [
        'To weave one cloth across a strait, the crews on both shores send the number of the next open thread.',
        'A strand lost in the middle of a crossing can cost a year of spinning. The crews send a running count of the threads.'
      ],
      window: 'Light runs down the new transparent warp. The loom itself tells both shores when to turn.',
      disaster: 'Two great currents reverse in a day. The nets close over the weaving grounds and drag them out to sea.',
      quiet: 'At the edge of the recording the shuttles are halfway through a broad green stripe.'
    },
    {
      finds: [
        ['An oath in suspension', 'Two swimmers hold a heavy ring between them over a trench. A promise lasts as long as each can feel the other carrying weight.'],
        ['Where the ropes meet', 'The two shores of a channel keep different lengths of day. The knot at the middle of the crossing belongs to both afternoons.'],
        ['The loan of a lung', 'Long hollow straps join the travelers on a crossing. The one breathing at the surface can lend a breath to the one below.'],
        ['The bridge at dinner', 'A crossing of linked bodies spans a channel. At dusk a basket of food goes out along it, a mouthful for every link.'],
        ['The far hand aches', 'A bridge bearer grows a soft pad that takes the shape of its partner’s grip. Separated, each goes on feeling the other closing a hand.']
      ],
      minds: 'A flexible joint cut from a shell lets two swimmers rest in harness without letting go.',
      radio: [
        'Bridge teams beyond sight of land need relief. They send shore the strain at the weakest joint.',
        'Two shores have promised to share the load of the crossing. A gauge on the middle joint tells them when to change.'
      ],
      window: 'New joints pulse at both ends of the bridge when a bearer tires. A relief team can feel where to go.',
      disaster: 'The sea floor drops. Both shores slide down the face of the trench with the bridges still stretched between.',
      quiet: 'A short tremor in the last strain record has the shape of a passing swell.'
    },
    {
      finds: [
        ['The room that heals', 'The masons cut a doorway into soft reef every morning. By dusk the edges have grown together, closing the room for the night.'],
        ['A cradle in the wall', 'The builders settle as larvae into gaps in the masonry. A wall with a hundred round windows is a very young wall.'],
        ['The color of rent', 'A household feeds the reef around its door. Each good meal leaves a pink line in the lintel, visible from the street.'],
        ['A house laid sideways', 'A long hall lies on its side below the tide line. The occupants turn it a little each year to keep the roof growing evenly.'],
        ['The wall opens an eye', 'A new eye forms wherever two young walls grow together. The oldest room can see every room that has been added to it.']
      ],
      minds: 'The earliest chisels leave a fringe of living tissue on a cut so that the wall can grow back.',
      radio: [
        'The builders put the rate of growth on the air. Whole reefs can open their streets in time for the spawning.',
        'The masons promise a doorway at every address by dawn. Cutting crews on the outer reef call in the pace of growth.'
      ],
      window: 'A nerve graft runs from house to house through the limestone. Streets open at a touch.',
      disaster: 'The water turns sour. The arches go soft first, then whole neighborhoods sink into white paste.',
      quiet: 'A width of two small shells is the last measure of growth in the public record.'
    }
  ];

  const desert = [
    {
      finds: [
        ['The shadow of a witness', 'A tall iron nail stands in the hearing ground. Each witness marks the spot where its shadow fell when the event took place.'],
        ['A bench for two suns', 'The judges sit facing a polished iron plate. A petitioner who stands in the glare can see both sides of the bench at once.'],
        ['The length of innocence', 'The court measures a journey twice, once on cool sand and once on hot. The difference is allowed to anyone arriving late.'],
        ['The noon recess', 'A narrow roof slides round a circle of stakes. At noon its patch of shade belongs entirely to the accused.'],
        ['The double witness', 'A judge has one eye for light and one for heat. Long after a witness leaves the bench, the second eye can still see the shape of the testimony.']
      ],
      minds: 'An iron pin driven through the center of a hide makes a portable court clock.',
      radio: [
        'The dune courts want to know whether a traveler could have been in two places. They trade noon marks by radio.',
        'A district in perpetual shade wants a vote at noon. The assembly sends out the instant the shortest shadow turns.'
      ],
      window: 'Matched strips of metal record the daily heat at every camp. A traveler can carry a season of evidence.',
      disaster: 'A sheet of fire crosses the hearing grounds. Every upright throws a permanent shadow in the sand.',
      quiet: 'The final comparison puts two courts less than a shadow’s breadth apart.'
    },
    {
      finds: [
        ['The hill that hums', 'A singer kicks a little sand down the face of a dune. A low note gathers weight until the whole hillside is sliding into song.'],
        ['The iron in a voice', 'Two fine crests run down a singer’s back. Rubbing a pinch of black sand between them gives a clear high whistle.'],
        ['Music for six heels', 'Three pairs of deep tracks run over the crest in a tight braid. At each change of pitch the walker changes feet.'],
        ['The tuning of dunes', 'Before the evening performance, small combs go over the slope to pick out grains too large to sing.'],
        ['The listener below', 'A listening body burrows just under the slope and spreads flat. A good performance leaves a little dune on every joint.']
      ],
      minds: 'A flat iron rake brings a drifting slope back into tune after a storm.',
      radio: [
        'A singing dune wears away in the act. The choirs send the performance out while the hill still stands.',
        'The singers want a child far from the dunes to hear a mountain change its key. They put a wire under the slope.'
      ],
      window: 'A groove in an iron roll preserves even the slide of the last grain. The touring rolls draw bigger crowds.',
      disaster: 'A hot wind welds the singing dunes into a single hard wave. The wave holds the shapes of fleeing feet.',
      quiet: 'A small avalanche can be heard behind the final high note.'
    },
    {
      finds: [
        ['The names under the skin', 'A family carries its line of descent as a pattern of magnetic grains under the skin. A sprinkling of filings makes the elders visible.'],
        ['The cradle points home', 'A sliver of dark iron turns freely under the cradle. Hatchlings sleep best when their long axis lies along the field.'],
        ['A door for a relative', 'Two iron whiskers lean together across a doorway. The field of a member of the household is enough to part them.'],
        ['A portrait in filings', 'A child lies under a stretched hide while fine dust dances on top. The picture it makes is swept into a jar against the day of parting.'],
        ['A name in the palm', 'The greeting takes place with a small gap between the palms. Each family has a field strong enough to turn a single hair on the other hand.']
      ],
      minds: 'Lodestones shaped like eggs teach the young to read a family field before they leave the nest.',
      radio: [
        'A magnetic storm can scatter a town’s sense of direction. Each household broadcasts its own bearing.',
        'The sand moves through a town faster than a street can be named. A station at each door sings out the way home.'
      ],
      window: 'A buried web of magnetized streets lets the young find home even when the sky field twists.',
      disaster: 'A blast from the star strips the field from the roof irons. Below them all the little compass beds stand empty.',
      quiet: 'The last bearing wanders through three degrees and settles just west of the old pole.'
    },
    {
      finds: [
        ['A cart with no wheels', 'The desert post rides a shallow tray of polished iron. A hundred beetle backs move under it, each free to leave at any stop.'],
        ['Water for the downhill road', 'A courier drinks at the top of a dune and runs down heavy. At the bottom it gives the water back to the waiting cart.'],
        ['The shade in a parcel', 'A letter has a bright outer wrapper that unfolds into a little roof. Along a good mail route even the smallest carrier travels in shade.'],
        ['A mile of eyelids', 'The carriers see through a fringe of overlapping lids. Each has a different tint for reading the road at a different hour.'],
        ['The road inside a tooth', 'A courier grinds a different grade of sand at every stop. Across a worn tooth a child can trace the whole route out and back.']
      ],
      minds: 'Cool hollows under iron mile plates keep the carriers alive through the white part of the day.',
      radio: [
        'A buried rest stop means death on the long route. The post calls the depth of sand over each plate.',
        'The fast post overtakes its own water crews. Each rest plate sends out the amount still stored under the sand.'
      ],
      window: 'The rest stops learn to climb as the dunes move. Their bright caps show above the road all year.',
      disaster: 'A red front overtakes the mail from both directions. Its heat buckles even the deepest rest plates.',
      quiet: 'The topmost plate is three claws down on the last survey of the route.'
    },
    {
      finds: [
        ['The orange margin', 'A leaf of beaten iron bears a line of script in rust. The reader adds a wet thumbprint at the edge to mark a favorite passage.'],
        ['The history of a drop', 'A bead of dew has spread a word into a small orange tree. The keepers have traced each branch on a separate scrap of foil.'],
        ['A book of dry years', 'The thickest volume in the archive is silver gray from cover to cover. It takes water to write here.'],
        ['The knife for errors', 'A long flexible blade hangs by the reading desk. A correction starts with a bright patch in the rust and a little pile of red powder.'],
        ['The finger that reads', 'The keeper’s longest finger ends in a fan of damp hairs. It can read a new line in the rust before the color comes up.']
      ],
      minds: 'A stylus made from a single hollow hair puts a whole sentence down in one drop of brine.',
      radio: [
        'The act of reading brings damp breath close to the page. A distant reader recites the frailest leaves over the air.',
        'A book too thin to open twice gets one last public reading. A hundred settlements tune in with wet pens ready.'
      ],
      window: 'Cold light takes an exact print of the rust. The archive closes its studios and sends out rolls of red silk.',
      disaster: 'A brown flood rises through the stacks. In a day the plates take on the same rust from edge to edge.',
      quiet: 'The final page read aloud concerns the price of water in a wet year.'
    },
    {
      finds: [
        ['The well upside down', 'The walkers have wide black backs that chill in the night. They kneel at dawn and pour the sky into little stone cups.'],
        ['A map of cold places', 'The route is marked in patches of black grit. Each patch is just large enough for a traveler to lie on and gather dew.'],
        ['A cup without a base', 'A ring of fine iron hairs rests on three thin legs. By morning a drop of water hangs in the empty middle.'],
        ['The first drink of night', 'Each pilgrim wears a little tongue of copper on its highest ridge. It tastes the first water long before any reaches the sand.'],
        ['An eyelid for thirst', 'A fine membrane closes over a walker’s eye when the air dries. The route to a wet place is the one still in focus.']
      ],
      minds: 'The walkers scrape bright ore off the ridges to expose the dark stone that cools fastest at night.',
      radio: [
        'A night can go dry halfway across a ridge. The first walker to taste dew sends the others the height and hour.',
        'No pilgrim can carry a season of water. From the cold ridges they call out the best places to spend a night.'
      ],
      window: 'Porous road markers store dew for a season. A traveler can drink in daylight and leave the night reports behind.',
      disaster: 'The rocks stay hot through a whole turn of the planet. The dew cups split before morning.',
      quiet: 'The last clear report gives the yield of a high ridge in fractions of a drop.'
    },
    {
      finds: [
        ['An orchard below ground', 'Only the tips of the leaves break the red surface. To pick a ripe fruit the gardeners follow its smell down a cool shaft.'],
        ['The seed in armor', 'A black fruit rolls over the flats for years. Its iron rind wears through at last and it plants itself in its own bright dust.'],
        ['A rake for roots', 'A fan of thin hooks lies beside a burrow. The gardeners use it to play the roots until one gives the hollow sound of ripeness.'],
        ['The breathing furrow', 'A long ridge of red grit lifts and falls over a buried orchard. The pickers sleep with their feelers resting on it.'],
        ['The ear in the fruit', 'A grower leaves a small part of its hearing organ under each seed. At harvest time the first sound in the morning comes from deep underground.']
      ],
      minds: 'Small iron chimneys let a buried crop breathe even after a dune moves in.',
      radio: [
        'The roots tangle across old property lines. Growers play the sounds of ripening on air to settle whose fruit is whose.',
        'The buyers want to hear the fruit before paying. An orchard crew puts a sounding fork against each root in turn.'
      ],
      window: 'A small tuned reed on every chimney carries the root note straight to the grower’s bed.',
      disaster: 'Fire follows the breathing shafts into the orchards. Whole ridges fall into glowing trenches.',
      quiet: 'A single fruit rings hollow on the last round of the listening posts.'
    },
    {
      finds: [
        ['The cloth that walks', 'Iron hairs curl in the heat and straighten in shade. By sunset a strip of cloth left on the sand has crawled under the loom.'],
        ['The loom at noon', 'The spinners stretch dark fibers beside bright ones. One line shrinks faster in the sun, drawing the whole web into pleats.'],
        ['A tent of whiskers', 'A spinner molts in long coils of wire. A year’s growth, laced loosely enough, makes a tent that opens its pores in the cool.'],
        ['A sleeve for the sun', 'A sleeve of bright mail lies across a patch of black dust. The part in shadow has opened like the gills of a mushroom.'],
        ['The color of strain', 'A loose bow of metal grows between two of the spinner’s eyes. A length of wire pulled across it turns the view a deep orange at working tension.']
      ],
      minds: 'A sunlit frame draws fine wire through a die by the simple pull of warming and cooling.',
      radio: [
        'Weavers in different valleys need the same tension. The hottest thread in each workshop sings over the air.',
        'The spinners want to fit two ends of a tent made a desert apart. They send the pitch of a wire held tight at noon.'
      ],
      window: 'A sliver of matched wire on each loom sets the tension locally. The guild melts the old tuning coils.',
      disaster: 'A flare draws every heat thread tight. The workshops fold into knots of hot metal.',
      quiet: 'The last recorded wire gives a thin clear note a little below the tuning pitch.'
    },
    {
      finds: [
        ['The price of crossing', 'To cross the iron gorge each traveler carries one stone to the far bank. Down in the shade two small mountains are changing places.'],
        ['A bridge in the dark', 'At night the two edges of the canyon ring like bowls. A line of travelers crosses by putting a foot wherever the notes match.'],
        ['The hand at the edge', 'A long jointed limb grows from each cliff colony. Their tips are polished from the daily business of meeting in the middle.'],
        ['A knot of red dust', 'The bridge builders tie a small bag of home soil to the far end of each cable. A loose knot leaves a bright warning on the rocks.'],
        ['One foot on either bank', 'A bridge tender has two sets of balance organs. On the swaying span either one can be put to sleep for a little while.']
      ],
      minds: 'Two stone sockets on opposite banks bear the wear of the same traveling iron pin.',
      radio: [
        'The gorge widens in the heat. Both banks send the pull on the cables so the middle stays level.',
        'A dispute about the weight of the crossing ends with an open channel carrying the creak of every joint.'
      ],
      window: 'The cables now change color under strain. Both banks can read the whole span at a glance.',
      disaster: 'A deep shock parts the gorge along its length. The iron pin is found driven to the head in new stone.',
      quiet: 'The last two readings of the load differ by the weight of a small traveler.'
    },
    {
      finds: [
        ['A room of loose nails', 'The masons coax iron splinters into arches with a pair of black stones. Remove a stone and the room pours out between their feet.'],
        ['The house in a sack', 'When a dune crowds the doorstep, a household sweeps its walls into bags. The door goes on top to guide the next construction.'],
        ['A brick that pours', 'A narrow spout on the builder’s jaw lets out a stream of iron grains. They stand up in rows along an invisible curve.'],
        ['The key to the roof', 'A dark stone turns in a cradle above the bed. At the right angle a circle of the ceiling comes down in a fine shower.'],
        ['The house that follows', 'A pair of magnetic horns grows very slowly on an old builder. Walking home, it draws a little room of needles along the road behind it.']
      ],
      minds: 'A pair of lodestones tied a fixed width apart makes a doorway in loose ore.',
      radio: [
        'A shift in the field can empty a city onto the ground. Roof watchers put the first tremor on the air.',
        'A master mason can hear a roof go loose a day before it falls. Apprentices across the dunes tune in for the lesson.'
      ],
      window: 'Small closed fields hold each room together through a storm. The roof watchers become door fitters.',
      disaster: 'The planet’s field reels under a stellar blast. The cities settle into thin bright circles on the sand.',
      quiet: 'In the last roof report a single arch is shedding a few grains a minute.'
    }
  ];

  const ice = [
    {
      finds: [
        ['A bench of sleepers', 'The oldest judges are frozen up to the eyes. A warm stream passes along the bench, waking one at a time to hear a case.'],
        ['The law in layers', 'A new law is cut on the floor of a snow court. To find the older ruling beneath it a petitioner must bring enough heat to dig.'],
        ['An hour of appeal', 'A small sun of hot stone sits under the judge. A plea can be made until the last of the ice round its mouth is gone.'],
        ['A place kept cold', 'The bench has sockets for the living and the long asleep. Each socket has a groove for warm water leading up to one ear.'],
        ['The slowest ear', 'One ear on each judge freezes a little later than the rest of the body. The last words in the room are the first words heard in spring.']
      ],
      minds: 'Stone valves under a bank of ancient ice let a court consult its elders a few breaths at a time.',
      radio: [
        'Waking an elder twice is expensive. The courts send each ruling to every shelf while the mouth is still warm.',
        'A single elder remembers the words that founded the assembly. The thaw crews let the whole ice shelf hear them.'
      ],
      window: 'Impressions taken in soft ice preserve the movement of the lips. Copies go out with the winter ice trade.',
      disaster: 'A deep heat pulse wakes every bench at once. The meltwater reaches the ears before a single ruling is complete.',
      quiet: 'The last public ruling grants an extra measure of heat to a small petitioner.'
    },
    {
      finds: [
        ['The chord in the lake', 'A heavy ice sheet bows under a line of singers. The listeners lie flat half a lake away, their jaw plates pressed to the ice.'],
        ['A score of bubbles', 'Each white dot in a clear block is a breath trapped by a singer. A hot wire drawn through the row plays the breaths back in order.'],
        ['The instrument below', 'A singer plants three legs on the lake and draws a fourth along a frost ridge. The sound comes up through the other three.'],
        ['A pillow for thunder', 'Thin pillows of packed snow lie at careful intervals on the lake. From each pillow a different note in the ice comes through clean.'],
        ['Listening with the teeth', 'Fine teeth run around the rim of a singer’s jaw. A listener can lift one tooth off the lake to take a painful note out of the chord.']
      ],
      minds: 'A hollow runner cut from bone picks out the low song of a bending lake.',
      radio: [
        'The lake plays its deepest note just once, at breakup. They send it live to the young still locked in winter.',
        'The singers race the spring down the lakes, sending the sound of one thaw ahead to welcome the next.'
      ],
      window: 'Deep water tubes join the lakes. The distant ice can now be felt in the ribs as well as heard.',
      disaster: 'A single fracture rings through the lakes. The ice goes on humming long after the choirs fall through.',
      quiet: 'At the very end the lake is pitched so low that each beat stands clear of the next.'
    },
    {
      finds: [
        ['The guest in the blood', 'A winter body houses several summer minds. Small ivory tags along the flank give the order in which they will take the eyes.'],
        ['One coat for many', 'A winter coat has a row of little hoods down the back. At dawn the mind on watch puts its face out through the warmest one.'],
        ['The summer division', 'A circle of small seats surrounds one long bed. At the thaw the occupants of a winter body come apart to greet each other.'],
        ['The custody of dreams', 'Before a household joins for winter, each mind presses a private mark into wax. In spring they use the marks to sort out the dreams.'],
        ['The borrowed eye', 'One mind in the winter body remembers a color that the others cannot see. At the turn of its watch the whole den fills with it.']
      ],
      minds: 'A carved switch at the neck of a shared winter body lets a tired mind yield its turn early.',
      radio: [
        'To keep the watch from growing lonely, far winter bodies broadcast the dreams of their sleeping tenants.',
        'The night watch in a town asleep for years has little company. A channel opens for the telling of other towns’ dreams.'
      ],
      window: 'Fine roots link the winter beds. A mind on watch can visit a neighbor’s dream without waking either body.',
      disaster: 'Winter breaks in a rush of scalding water. The shared bodies open before the summer skins have formed.',
      quiet: 'On the last watch someone is dreaming of a body small enough to turn over alone.'
    },
    {
      finds: [
        ['The road through blue', 'Couriers take the clear way through the glacier, warming just enough of a tunnel to slip through before it closes behind them.'],
        ['The stamp of passage', 'A letter comes out of the ice with a thin clear crust. The number of bubbles tells the receiver how often the courier stopped to breathe.'],
        ['A coat of warm stones', 'The traveling coat has little pockets all the way to the tail. Each holds a hot pebble that buys another body length of tunnel.'],
        ['The shortest winter road', 'A straight line of cloudy beads runs under a mountain of clear ice. Each bead holds the air of a little inn long since squeezed shut.'],
        ['The inner flame', 'A dark streak runs down the body of a courier. At the turn of a tunnel the warmest part of the streak moves out to the leading shoulder.']
      ],
      minds: 'A spoon of dark stone fitted over the snout makes a neat melt hole the width of a courier.',
      radio: [
        'Two tunnels meeting head on can flood a route. The dispatchers put every departure on the air.',
        'A courier takes a wrong turn in the dark. Crews above the glacier begin calling out the route one bend at a time.'
      ],
      window: 'Ice carries a scrape far ahead of a traveler. Tuned runners let the couriers steer by each other’s approach.',
      disaster: 'The glacier moves a summer’s distance in one breath. Every open tunnel shears across the middle.',
      quiet: 'The final dispatch lists a single light parcel bound for the foot of the glacier.'
    },
    {
      finds: [
        ['A bottle of yesterday', 'The record keepers lower hollow teeth into the ice. Drawn out slowly, each tooth holds a narrow column of ancient weather.'],
        ['An alphabet of smells', 'The shelves are set with little frozen drops. A reader warms one on the tongue and smells a vanished forest down to the last spore.'],
        ['The breath of an ancestor', 'A thin pipe leads into a blue wall. A child bends to it and draws in air put away by a relative before the long snow.'],
        ['The room of old storms', 'At the back of a cold vault, white cylinders lie sorted by the taste of the dust inside them. A bitter year takes up a whole wall.'],
        ['The coldest part of a story', 'A reader holds a mouthful of old air in a second throat. It can take most of a day to warm a sentence enough to speak it.']
      ],
      minds: 'The first ice borers have plugs at both ends to keep the air of one year apart from the next.',
      radio: [
        'The keepers compare layers across the poles by sending the taste of a thaw as a sequence of pitches.',
        'Each library holds a different part of a long winter. The readers play all the layers in order on one frequency.'
      ],
      window: 'Cold couriers can carry a whole core intact. The keepers go back to tasting the actual winters.',
      disaster: 'The ice boils from below. A million old atmospheres escape in the same hot breath as the keepers.',
      quiet: 'The last layer described on the air has a faint taste of summer dust.'
    },
    {
      finds: [
        ['The road to a star', 'A shaft in the ice admits one star for a moment each winter. The visitors bring a dark cloth to catch its trembling image.'],
        ['A pupil in the roof', 'Black dye darkens the ice around a clear lens. Below it a pool of pale swimmers changes shape to bring the sky into focus.'],
        ['An eye made of pilgrims', 'Each traveler sees a single bright point through a hole in the ice. They have to touch feelers to see the whole constellation.'],
        ['The blue observatory', 'Hundreds of little shafts fan out from a chamber deep in the glacier. Their lower mouths are worn smooth by the edges of eyes.'],
        ['A star kept overnight', 'A watcher closes a transparent lid over one point of light. Hours after the sky clouds over the image still hangs in the eye.']
      ],
      minds: 'A warm point turned slowly in the ice drills a sight line straight through to the sky.',
      radio: [
        'The watchers see one point each. A carrier joins the scattered points into a moving picture of the heavens.',
        'The sky above the meeting pool is cloudy every winter. Pilgrims send it pieces of clear night from other shafts.'
      ],
      window: 'Long strands of clear ice draw every sight line into a common pool. A whole sky fits under one roof.',
      disaster: 'A rain of hot stone punches new shafts through the glacier. For one instant the sky fills the chamber.',
      quiet: 'The last picture to come through has a little frost at the edge of every star.'
    },
    {
      finds: [
        ['The inverted harvest', 'Green bulbs hang from the underside of a floe. A picker lets go at the bottom of the field and floats up through the crop.'],
        ['The borrowed summer', 'A gardener wears a mantle of green runners. Each day it climbs to the thin place in the roof to give the leaves an hour of sun.'],
        ['The cold frame', 'The roots of the crop grow into the ice itself. Dark chips of stone pressed in above them melt a fresh pocket of water every noon.'],
        ['The bellies of leaves', 'A harvest leaf is green on top and silver underneath. A school of small gardeners can follow its reflection home across a black sea.'],
        ['The borrowed green', 'A gardener keeps living cells from the first harvest behind a clear plate on its back. It feels the light above the ice as a small meal.']
      ],
      minds: 'A curved hook with a warm tip lets a gardener move a frozen root without breaking it.',
      radio: [
        'The good light follows moving ice. Growers call its position to the crews towing the youngest fields.',
        'The orchard crews race for a place under clear ice. They put the order of towing on air to give small trees a turn.'
      ],
      window: 'A light organ grafted to each field turns its roots toward clear ice. The towing crews retire their callers.',
      disaster: 'A dark deposit spreads over the floes. The last light under the ice goes out one leaf at a time.',
      quiet: 'The last patch of good light on the chart is just wide enough for a nursery.'
    },
    {
      finds: [
        ['A thread of winter', 'The spinners pull a thread of fresh ice out of a salt pool. The thread bends into a loop before the cold can make it brittle.'],
        ['The mitten with a pulse', 'A sleeve of woven ice lies over a warm vein. A film of brine in the weave keeps the sleeve supple at the joint.'],
        ['The shuttle in the sea', 'A small mouth on each side of the spinner drinks in brine. A clear fiber forms between the two as the head swings from side to side.'],
        ['The dress in the well', 'Summer garments hang in a dark shaft. In the slow updraft, frost grows over the worn places in a fine white nap.'],
        ['The taste of a thread', 'The spinner passes a new thread under the tongue. The little sting of salt gives the exact place where the fiber will break.']
      ],
      minds: 'Bone needles with heated eyes let a clear thread pass without freezing to the tool.',
      radio: [
        'A degree of warmth can ruin a whole bolt. The spinners send the temperature of the best wells over the ice.',
        'A spinner needs brine cold enough to draw a wedding thread. The wells send out their temperatures until one is right.'
      ],
      window: 'Threads dyed with a living stain show their own working temperature to the nearest fraction of a degree.',
      disaster: 'Hot brine breaks through the floors of the spinning rooms. Cloth, wells and walls run into the same pool.',
      quiet: 'The final report places a fine thread just on the warm side of freezing.'
    },
    {
      finds: [
        ['A treaty on runners', 'Two towns on different ice sheets keep a common room on runners. Each winter the room travels half the distance the towns have drifted.'],
        ['The moving border', 'A line of blue pegs crosses a rift. Under the ice each peg has a second point, so both sides of the world can see the boundary.'],
        ['A bridge in installments', 'Each year the partners put down one length of bridge across a widening crack. The oldest lengths are now deep in the two towns.'],
        ['The meeting sled', 'A table on long runners bears scratches at both ends. Two tug teams pull in opposite directions until the table comes to rest over the seam.'],
        ['The noise of parting', 'A soft joint in a surveyor’s skull opens a fraction when the plates begin to pull apart. Even in deep sleep the surveyor can hear a rift grow.']
      ],
      minds: 'Slotted joints under the common floor can take a whole winter of drift without coming apart.',
      radio: [
        'The two sides need the same map of a moving rift. Surveyors call the position of each new crack as it opens.',
        'The two towns share a duty to keep the meeting floor on the seam. Each sends its own reading of the drift.'
      ],
      window: 'A chain of sprung pegs traces the seam on a table in each town. The survey stations have done their work.',
      disaster: 'The plates roll over together. The common floor slips between them, still level to the last.',
      quiet: 'One short line in the final survey gives the width of the seam at the meeting place.'
    },
    {
      finds: [
        ['Houses made of holes', 'The builders trap air in the ice as it forms. An entire street of rooms hangs like a string of bubbles in a clear cliff.'],
        ['A lung for a room', 'A mason inflates its throat inside a pool of slush. When the wall sets, the hollow left behind is just right for a bed.'],
        ['The warm door', 'A ring of black pebbles sits in a clear wall. A moment of sun opens a perfectly round entrance in the middle.'],
        ['The mason’s last breath', 'A little bubble always hangs above the largest chamber. Its size gives the builder’s lung capacity to within a spoonful.'],
        ['A memory in the cheek', 'A builder holds a little pocket of air in each cheek. A breath taken in a childhood room still has its particular smell many years later.']
      ],
      minds: 'A reed held in the mouth of a freezing chamber keeps a passage open until the walls set.',
      radio: [
        'Overcrowded hollows go stale in the dark. The masons put the air supply of every street on a common channel.',
        'A leaky room can empty the whole row. The masons send out the air pressure in the first chamber and the last.'
      ],
      window: 'A branching reed network brings fresh air to every room. Its pitch warns of a narrowing passage.',
      disaster: 'Pressure races down the cliff. For a moment every inhabited bubble is a thin white disk.',
      quiet: 'There is a little whistle of escaping air behind the final reading.'
    }
  ];

  const basalt = [
    {
      finds: [
        ['The court of echoes', 'A witness speaks into a hollow column. From the far end of the hall the judges hear the words stripped of the speaker’s private overtones.'],
        ['A mask of black stone', 'Each petitioner puts the same stone mouth over its own. The polished parts inside fit at least five different shapes of jaw.'],
        ['The ear beneath the bench', 'A fan of narrow tubes comes up through the floor. All the tubes end in a single warm hollow where the presiding ear takes root.'],
        ['A seat without a view', 'The hearing room is cut into a bend in a lava tube. The judges can hear a footfall all the way from the entrance and see nothing.'],
        ['The keeper of tone', 'An organ shaped like a shallow dish turns under the bench. It remembers the heat of a speaker’s breath long enough to compare two statements.']
      ],
      minds: 'An elbow of bored stone lets a witness give evidence without being recognized by scent.',
      radio: [
        'Small vents have never had a voice at court. A belt of aerials gives even a whisper a place in the chamber.',
        'The oldest ears at the assembly can no longer pick out the soft voices. A single band brings every speaker close.'
      ],
      window: 'A branching tube carries voices from every vent to the bench, preserving the small silences between words.',
      disaster: 'Hot rock comes up the witness tubes. The last sound in the hall is the ringing of the columns as they split.',
      quiet: 'The last deposition concerns a narrow path through the rocks and who may use it.'
    },
    {
      finds: [
        ['A choir of columns', 'Six black columns stand a little apart from a cliff. The musicians have taken a finger’s width off each in turn to bring out the chord.'],
        ['The mallet in the tail', 'At rest the tail folds up against the chest. At full stretch its hard end can strike the far face of a singing pillar.'],
        ['A room inside a note', 'At the lowest note a patch of black dust leaps up in the hall. The singers stand around the little empty circle it leaves behind.'],
        ['The apprentice pillar', 'A short column bears hundreds of shallow scars. Higher up the cliff the same pattern is repeated at the reach of a grown musician.'],
        ['An ear of stone', 'A singer grows a little stone in each ear. The stones are weighed every year to see which notes the singer can now take on.']
      ],
      minds: 'A ring of softer stone fitted to a pillar can stop its long note with a touch.',
      radio: [
        'A new flow cools into columns of unfamiliar pitch. Tuning parties send each other the notes missing from home.',
        'A child strikes a pillar and finds a pitch the old songs lack. The singers search for its twin on the air.'
      ],
      window: 'Linked stone foundations bring the far pillars into tune by resonance. The tuning parties take up dancing.',
      disaster: 'The ridge comes down in long black lengths. The last chord has more notes than there are standing pillars.',
      quiet: 'One long note is still shedding its higher tones at the edge of the recording.'
    },
    {
      finds: [
        ['A family of embers', 'A household is one warm mind running through many cold limbs. At night the limbs stack themselves round a coal in a shallow pit.'],
        ['The bowl of returning', 'Small hollow legs stand all the way round a bowl of hot grit. As warmth reaches their knees they begin to move in step.'],
        ['A memory for the road', 'A traveler carries a porous black stone wrapped in felt. For as long as it stays warm the traveler remembers being everybody at home.'],
        ['A hearth with feet', 'The hearth is worn smooth across the bottom from a thousand short journeys. Dozens of little footprints keep pace with it on either side.'],
        ['A thought out walking', 'At the edge of the hearth a small foot taps out a rhythm. The same thought turns up a little later in a limb halfway across the valley.']
      ],
      minds: 'Deep grooves in a heat stone carry the same pulse of warmth to every limb of a household.',
      radio: [
        'A separated limb forgets its family as it cools. The hearth sends its particular pattern of warmth into the hills.',
        'The outer streets go cold before dawn. The town sends a pattern of hearth beats that anyone can copy locally.'
      ],
      window: 'Heat stones with a long memory keep the family pattern through a lifetime of travel. The hearth calls lapse.',
      disaster: 'A surge of heat makes every hearth the same temperature. The little limbs lose their step all at once.',
      quiet: 'The final warmth pattern is small enough to belong to a household of three.'
    },
    {
      finds: [
        ['A boat that floats on stone', 'A tray of pale porous rock lies in a gutter of black glass. The cargo boats used to ride the skin of a fresh flow.'],
        ['The mail in a bubble', 'A parcel is a hollow globe of dark glass. The sender seals it with a puff of breath and drops it into the red current.'],
        ['The pilot’s long spoon', 'A spoon on a jointed pole reaches from the bank to the center of a lava run. The pilot waits for a pour as thin as broth.'],
        ['The price of a return', 'A pile of worn stone skids stands at the head of the run. The uphill journey of an empty boat wears out three pairs.'],
        ['A face for the fire', 'A pilot’s eyes point straight up into the cool. The river below appears on a patch of heat-sensitive skin stretched under the jaw.']
      ],
      minds: 'A forked pole catches floating pumice at the one cool bend in a river of melt.',
      radio: [
        'A flow can harden around a boat. Scouts on the banks send the speed of the darkening crust downstream.',
        'Letters keep turning up sealed in cold lava. The couriers call ahead to find out which channels are still red.'
      ],
      window: 'Heat vanes on the bows turn the boats toward moving rock. The last bank stations become landing steps.',
      disaster: 'The channels burst their banks together. Pumice boats come to rest on the roofs of the highest warehouses.',
      quiet: 'The final current report gives a walking pace at the cool bend.'
    },
    {
      finds: [
        ['A page in the fault', 'Two broken faces of the same slab carry a message between them. The reader fits the break together and feels the gaps with fine roots.'],
        ['The knife that remembers', 'Each time a reader strikes the glass, a new curved scar runs into the last. The order of the strokes is part of the story.'],
        ['A shelf of thunder', 'Thin black blades hang in age order under a ledge. Each carries the branching trace of a separate bolt of lightning.'],
        ['The first broken book', 'The pieces of a shattered tablet are numbered on their backs. One side tells the story of a mountain, the other how to put it together.'],
        ['What the crack remembers', 'A reader slips a soft thumb into a split tablet. The print in the flesh lasts long enough to carry the page across the valley.']
      ],
      minds: 'A wedge with a rounded tip opens a sheet of stone along the same plane every time.',
      radio: [
        'The keepers want two copies of every fracture on different mountains. They send the path of a crack as it forms.',
        'A new archive needs the same cracks as the old one. A reader traces each line and the stylus sings on the air.'
      ],
      window: 'A cast in hot glass takes the whole page in one pour. The copying stations become small foundries.',
      disaster: 'An eruption cracks the archive open from below. A vein of new glass runs through all the histories.',
      quiet: 'The last trace branches twice and comes to rest at the edge of the page.'
    },
    {
      finds: [
        ['A compass for the feet', 'A walker has a ring of heat pits under each foot. Standing on bare rock, it can tell which mountain is beginning to wake.'],
        ['A map with warm corners', 'Four black chips sit over little bowls of embers. A reader adjusts the heat of each until the map feels like the valley it describes.'],
        ['The long way round', 'The pilgrimage winds around a mountain in smaller and smaller circles. At the center is a rock just cool enough to touch.'],
        ['A sandal full of holes', 'Openings in a pilgrim’s sole admit the warmth of the path in a pattern. A beginner wears only one opening over the heel.'],
        ['A memory of hot stone', 'The ends of a walker’s toes change color for a whole season after a pilgrimage. Every mountain leaves a different border around the nail.']
      ],
      minds: 'A thin plate of hammered ore spreads the heat of a buried vent across a traveler’s whole foot.',
      radio: [
        'The walkers pool their readings to follow a river of heat under the crust. Its head is always moving.',
        'The pilgrims want to arrive when the mountain is warmest. Each sends the temperature underfoot to the next party.'
      ],
      window: 'Long rods sunk through the rock let a visitor feel the deep river directly at any point on the path.',
      disaster: 'The river of heat reaches the surface along the entire route. One bright line coils round the mountain.',
      quiet: 'At the last reading the deep river is turning slowly toward a cold valley.'
    },
    {
      finds: [
        ['The garden in a crack', 'A strip of yellow flesh grows where steam touches daylight. The gardeners keep it exactly as wide as the palm of a digging foot.'],
        ['A fruit made of smoke', 'The crop hangs over a hot spring in soft gray bladders. When a bladder ripens, a puff of sweet gas brings the pickers running.'],
        ['The turning garden', 'A stone wheel stands half in a hot pool. Every root on the rim spends an equal share of the day in steam and sunlight.'],
        ['A mouth at each spring', 'The farmers feed their own mineral shells to a mat of bright cells. Under the torn edges, young shells are already growing.'],
        ['The taste of a spring', 'Each gardener carries a tuft of living yellow tissue above the lip. The tuft contracts at the first trace of a change in the steam.']
      ],
      minds: 'A stone lip turned across a spring delivers the steam in small, livable doses.',
      radio: [
        'Each spring yields a different mineral. Growers trade recipes over the air for the season’s missing flavors.',
        'A sick orchard needs a missing mineral. The crews share the taste of the steam from every healthy root.'
      ],
      window: 'A web of glazed channels brings a taste of every spring to the growing rooms. The cooks take over the exchange.',
      disaster: 'The hot springs blow dry. A crust the color of old teeth sets over the last strips of yellow.',
      quiet: 'The last recipe calls for the faint blue deposit at the edge of a spring.'
    },
    {
      finds: [
        ['Hair from a volcano', 'Long golden hairs blow off a fountain of rock. The spinners catch them on combs before they touch the ground and break.'],
        ['The glove of glass', 'A loose glove woven from stone lies across a hot seam. Through the fine mesh a hand can feel the shape of the heat.'],
        ['The spool behind the eyes', 'A spinner carries two reels in the shelter of a high brow. A quick turn of the head draws a thread from a flying drop of lava.'],
        ['Cloth that holds the day', 'A hanging of glass fiber glows along its lower edge. At the upper edge the woven pattern spills daylight into a cave.'],
        ['A second set of lashes', 'Under the eyes of a spinner a row of clear lashes draws in light along its length. Even looking away from a vent, the spinner sees the flame.']
      ],
      minds: 'A curved comb on a long arm keeps the finest stone fibers apart as they cool.',
      radio: [
        'The best thread forms in a narrow wind above a vent. The high crews send its changing height to the spinners.',
        'The youngest spinners keep losing their eyebrows. Scouts high on the vent put each change of wind on the air.'
      ],
      window: 'The new fiber carries light along its length. A single bright strand brings the wind gauge into the workshop.',
      disaster: 'A blast throws molten fibers across the whole slope. The spinning towns disappear under a bright wool of stone.',
      quiet: 'On the last wind chart a fine thread could be drawn just above the lip of the vent.'
    },
    {
      finds: [
        ['A handshake under the hill', 'Two tunnels meet under a ridge. The last stretch is twice the usual width, enough for both digging crews to stand side by side.'],
        ['The borrowed chisel', 'A long black blade has a haft at either end. The stonecutters on opposite sides of a wall take turns driving it through.'],
        ['The rhythm of approach', 'Tiny test pits run along a tunnel wall. At each one the diggers pressed a drum of thin hide to the rock and listened for company.'],
        ['Two ends of a road', 'Halfway through the mountain the floor steps up by the height of a knee. A little ramp made from both kinds of stone joins the roads.'],
        ['The third knuckle', 'The longest tapping finger has a hollow joint near the base. The diggers hold it to their ears long after the last blow has fallen.']
      ],
      minds: 'Hollow listening rods let crews on opposite sides of a ridge line up their cuts.',
      radio: [
        'The new bore is too long to hear the other picks. Each shift sends the angle and depth of the face.',
        'The oath says the crews must meet in the middle. Both report the distance cut at the end of each shift.'
      ],
      window: 'A wire goes through the first narrow bore. The diggers can hear the other shift breathe at work.',
      disaster: 'The entire ridge settles into the roads beneath it. The two faces of every cut meet in the dark.',
      quiet: 'In the final survey the two headings are out by less than the width of a chisel.'
    },
    {
      finds: [
        ['A city cast in place', 'The masons set molds in the path of a slow lava flow. A year later they knock away the shutters and move into the cooled rooms.'],
        ['The door that floated', 'A light slab set in a black wall still bears the line where it floated on the pour. Its upper face is smooth enough to see through.'],
        ['A plan made of absence', 'A row of small clay houses stands in a trench. When the river of stone comes, each little house will leave a space the shape of a room.'],
        ['The builder in the wall', 'The builders shed a hard shell at the end of every season. The finest rooms are poured around a nest of shells all from the same family.'],
        ['The ear of a house', 'The builders press a soft part of the jaw to the cooling wall. A good room ticks more slowly than a bad one.']
      ],
      minds: 'A clay stopper with a handle on the cool side lets a mason regulate the flow of liquid stone.',
      radio: [
        'A heavy pour can starve the next town of building stone. The masons send their orders up the slope in advance.',
        'Two towns order the same river of lava for the same day. The masons open a booking channel along the slope.'
      ],
      window: 'A gravity feed fills one mold at a time in a fixed order. The booking office gives up its band.',
      disaster: 'The pour rises above the tops of the molds. An unbroken roof of new basalt closes over the towns.',
      quiet: 'The final order is for a small round room with a window on the uphill side.'
    }
  ];

  const cloud = [
    {
      finds: [
        ['The weight of a law', 'A new law is cut into a thin plate and hung from the public float. To keep the chamber aloft the judges have to take an old one down.'],
        ['A bench in free fall', 'During a dispute the judges release their ballast in equal shares. The hearing ends when the chamber reaches the thin air above the rain.'],
        ['The lightest possible sentence', 'The clerks write on the inside of a film of oil. A minor offense adds so little weight that the chamber hardly dips.'],
        ['A ladder for petitioners', 'A long ladder trails below the court. At the bottom a basket holds small, heavy laws that have fallen out of use.'],
        ['A sense of weight', 'A judge keeps one drop of heavy oil in a clear tube along the spine. The cost of a new ruling is felt as a slight itch between the wings.']
      ],
      minds: 'An open cup of rainwater on a lever measures the load a council can safely carry.',
      radio: [
        'Some laws are too heavy to circulate. A clerk reads the whole code to the lower clouds at the change of watch.',
        'The assembly climbs out of earshot of those it governs. A public band carries every new law back down through the fog.'
      ],
      window: 'The law fits in the veins of a new paper leaf. Each float can afford to carry its own copy.',
      disaster: 'A sudden loss of lift takes the courts below the crushing line. The plates outlast the bodies by a few seconds.',
      quiet: 'The last audible clause sets the weight allowed for a gift of rain.'
    },
    {
      finds: [
        ['The song with no sound', 'Two fans of fine cilia turn together in the fog. A listener feels the little changes in air pressure all along its spine.'],
        ['A phrase of clear air', 'A singer warms one patch of fog at a time. From above, the song is a row of openings in the white, closing slowly behind it.'],
        ['An ear like a sail', 'The ear is wider than the body and almost transparent. In a strong passage the listeners have to tie themselves to each other.'],
        ['A cage for a chord', 'The musicians set a series of spinning hoops in a wet cloud. Each catches a little vortex and keeps it turning for the length of a note.'],
        ['Two skies at once', 'A singer can turn one ear into the wind and let the other trail. The same passage reaches the two ears at different ages.']
      ],
      minds: 'A row of small vanes makes the touch of a singer’s breath visible across a deck.',
      radio: [
        'For a concert across the storm belt, they send the motion of the air and let local fans play it back.',
        'The strongest wind would tear a small ear. A row of sheltered fans plays a gentle copy of each gust sent from above.'
      ],
      window: 'A string of wind harps carries the actual motion from cloud to cloud. The playback fans cool the audience.',
      disaster: 'A shock travels through the listening grounds faster than sound. Every delicate ear tears along the same vein.',
      quiet: 'A slight backward turn of the air finishes the last phrase.'
    },
    {
      finds: [
        ['A city in a parent', 'An elder grows wide and hollow with age. Inside the warm central sac a whole town of its smaller descendants comes and goes.'],
        ['The nursery at the stern', 'An old float trails a row of young in its wake. Each has a loose tether long enough to make one independent turn.'],
        ['A rib for a street', 'Polished paths follow the inner curve of an enormous rib. Where the bone begins to branch there is a small market for food and air.'],
        ['The house draws breath', 'The rooms swell in order from bow to stern. A child learns to walk by letting the floor rise to meet each foot.'],
        ['The memory of a street', 'A town remembers its streets as lines of pressure on the inside of its skin. A returning child is first felt as a familiar weight.']
      ],
      minds: 'A light frame fitted between the ribs of a living town keeps its passages open during sleep.',
      radio: [
        'Young towns drift away at weaning. The old ones send the slow breathing pattern that puts a household to sleep.',
        'The first town to lose its parent keeps calling for the old breathing song. Other towns take up the tune in turns.'
      ],
      window: 'A reed planted in a young town’s throat gives it the exact breathing rhythm of its parent.',
      disaster: 'A poison layer climbs through the nursery belt. The great bodies draw it in and turn slowly on their backs.',
      quiet: 'The final breath on the public channel is long enough to put a young town to sleep.'
    },
    {
      finds: [
        ['The postal drop', 'A courier lets go of its lift sac at the appointed hour. Far below, an open net waits for the parcel and its very small pilot.'],
        ['A wing for the return', 'A letter comes wrapped in a pair of dry wings. A receiver can use the wings to send a smaller letter up the next warm column.'],
        ['The pocket of calm', 'The carriers tuck their freight into a still hollow in the wind behind the head. A single loose seed will ride there all day.'],
        ['An address in pressure', 'Small spring clips grip the mouth of a parcel. Each is set to open at exactly one depth in the clouds.'],
        ['An eye for the drop', 'The lowest eye of a courier sees sharpest in free fall. On a level deck the little pilot is nearly blind.']
      ],
      minds: 'A brake of knotted silk lets a falling courier choose which river of air to enter.',
      radio: [
        'An address can move a thousand lengths during a delivery. Receivers call up the pressure at their nets.',
        'A letter drops a whole layer too far. The couriers begin sending the pressure of each delivery net up the column.'
      ],
      window: 'The new parcels smell their destination on the rising wind. The crews can take down the address towers.',
      disaster: 'The lower wind stops turning upward. The mail and the waiting nets vanish into the same deep current.',
      quiet: 'The last address is so high in the clouds that the pressure barely moves the needle.'
    },
    {
      finds: [
        ['The history of rain', 'Every drop in a row of little oil cups comes from a different storm. A keeper reads the dust at the bottom with a lens of water.'],
        ['A chapter in amber', 'A flash has fixed the branching veins of a storm in a sheet of yellow sap. Two smaller sheets fold out to show the same flash from below.'],
        ['The book that floats', 'A bundle of bladders holds air from many heights. A reader lets out one tiny breath of the old weather through a reed.'],
        ['An index of lightning', 'Short black threads lie in the hollows of a white wing. The scorch at the end of each thread belongs to a different season.'],
        ['The air of an old year', 'A keeper can breathe from two chambers at once. In one is the weather outside the archive, in the other the summer of its birth.']
      ],
      minds: 'An oiled cup on a spring closes on the first drop of a storm, before the next drop can spoil it.',
      radio: [
        'The keepers want to know whether two storms remember being one. Their stations compare the dust in the first rain.',
        'Readers want to follow a storm from birth to breakup. Floating libraries send a new page with every shower.'
      ],
      window: 'Fine filter kites catch a whole season of dust in order. The keepers meet once a year to lay the strips together.',
      disaster: 'A burning front sweeps the archive belt. Tiny samples of old storms boil inside their cups.',
      quiet: 'The last sample on the air contains a pale dust that falls very slowly.'
    },
    {
      finds: [
        ['A weight for daylight', 'A pilgrim climbs by dropping one small weight at a time. At the first sight of direct sun the last weight goes into a pouch for the return.'],
        ['The shadow on the mist', 'Above the white deck a traveler can see its shadow ringed in color. An old rule gives the shadow the right of way.'],
        ['A lens for noon', 'The watchers shade all but one of their many eyes. The uncovered eye looks up through a drop of water held in a loop of hair.'],
        ['The steps of the sun', 'A belt of beads grows lighter toward one end. A traveler slips a bead off at each change in the color of the sky.'],
        ['The darkness of noon', 'A pilgrim has a band of eyes so sensitive that full daylight closes them. At the top of the climb the sky goes dark and warm.']
      ],
      minds: 'A tiny vane the color of clear air marks the moment a climber breaks through the last cloud.',
      radio: [
        'The ascent is hard on old wings. Climbers send each shade of sunlight down to those who can no longer make it.',
        'The sick cannot climb. A relay of pilgrims sends them the color of the sky at every stage of the ascent.'
      ],
      window: 'Mirrors on long floating stems bring sunlight all the way down into the rooms of the old.',
      disaster: 'A hard white flash reaches the lowest decks. For a moment every shadow points straight down.',
      quiet: 'The color at the end of the last ascent is a very pale gold.'
    },
    {
      finds: [
        ['A farm in a raindrop', 'Each of the big suspended drops contains a crooked orchard of tiny green trees. The farmers steer the drops away from one another.'],
        ['The pollen balloon', 'A ripe plant lets go of a little globe of yellow gas. The next garden downwind opens a soft red cup to catch it.'],
        ['The shepherd of seeds', 'A long fringe of charged hairs holds a cloud of young plants in place. The grower turns slowly to give each an hour of strong light.'],
        ['A fence of empty air', 'Warm breaths rise in a circle round the crop. Small wingless grazers drift right up to the edge and are carried gently over.'],
        ['The color of a charge', 'A grower sees a weak field as a violet fringe on the crop. Just before a flash every leaf in the orchard appears to grow long hair.']
      ],
      minds: 'A fork rubbed against dry skin draws a wandering seed back into a floating field.',
      radio: [
        'The crop needs a little lightning to set fruit. The growers call out places where a weak charge is building.',
        'A weak spark will sweeten a whole crop. Finders of small storms put their bearings on the orchard band.'
      ],
      window: 'New stalks store the charge of a passing breeze. Each orchard makes its own small weather at flowering time.',
      disaster: 'A discharge runs through the whole belt of gardens. A hard rain of black seeds follows the flash.',
      quiet: 'The last charge reported would be enough to ripen a single small field.'
    },
    {
      finds: [
        ['The thread of a storm', 'The spinners draw silk from glands along a hollow wing. A sudden gust pulls out a silver thread fine enough to ride the next gust alone.'],
        ['A loom without a frame', 'The flock crosses and recrosses its own wake. A sheet of translucent cloth grows in the air behind the last row of wings.'],
        ['A sail full of eyes', 'A sail is woven with thousands of small openings. Tighten any edge and the eyes along it close, turning the whole vessel.'],
        ['The catching sleeve', 'A sleeve of fine mesh trails below the weaver. Mist enters at one end and a long bright string of water comes out at the other.'],
        ['A stitch behind the wing', 'The outer feathers of a weaver feel the pull of each of its neighbors. Flying alone, it keeps making the same small correction to the left.']
      ],
      minds: 'A small hook on the leading wing lets one flier take up a thread another has dropped.',
      radio: [
        'A weaving flock can stretch beyond the horizon. Two radio clicks carry the order to cross and the order to part.',
        'A young flier loses the crossing rhythm in thick mist. The lead row puts a click on the air at every turn.'
      ],
      window: 'A pulse travels along the new silk faster than a wingbeat. The outer ranks take their cues from the weave.',
      disaster: 'A crosswind rolls the entire weaving belt into one tight cord and pulls it into the dark below.',
      quiet: 'A little flutter of wings falls between the final pair of clicks.'
    },
    {
      finds: [
        ['Where the winds shake hands', 'Two winds going opposite ways brush along a silver seam. At this height the flocks can pass a cup between them without spilling it.'],
        ['A promise in the air', 'Each trading partner gives the other a little of its lifting gas. The smell of a distant home stays in the body for a season.'],
        ['The ferry between hours', 'A shift of a few wing lengths puts a traveler in a wind that runs the other way round the world. The customs desk hangs in between.'],
        ['The hanging market', 'A line of baskets runs from a slow high wind to a fast low one. Prices are lowest in the middle where the baskets hardly move.'],
        ['The taste of altitude', 'A long trading tongue has a different taste at either end. Every morning it dips through the layer where the upper and lower winds exchange places.']
      ],
      minds: 'A fork of two bright ribbons shows the exact height at which the upper wind parts from the lower.',
      radio: [
        'The trading seam wanders in the dark. Both flocks send its height to keep the night market open.',
        'The partners promise to meet where neither has to fight the wind. They send the altitude of the still layer at dusk.'
      ],
      window: 'Luminous ribbons trace the whole seam through the night. The station keepers go back to carrying cups.',
      disaster: 'The two belts mix in a single violent turn. The hanging market falls as a bright rain of broken cups.',
      quiet: 'At the last reading the upper and lower winds are almost perfectly matched.'
    },
    {
      finds: [
        ['A brick of foam', 'A builder blows a cluster of bubbles into a six-sided frame. The walls set in the sun, trapping enough light gas to lift the next floor.'],
        ['The scaffold that rises', 'A small house hangs below a much larger empty one. The upper shell lifts the builders while they finish the rooms underneath.'],
        ['A room with a sting', 'A builder drives a hollow spine through the wall of a soft chamber. A small change in the mix of gas brings the door level with the street.'],
        ['A roof of scales', 'The roof is a layer of tiny sealed cells. Touch one and the whole house tilts a little to keep its best face to the light.'],
        ['The little room inside', 'Before blowing a new room the builder holds its shape in a branching lung. A guest can see the outline under the thin skin of the chest.']
      ],
      minds: 'A shallow mold gives every cell of a floating wall the same share of lift.',
      radio: [
        'A new room tugs on every house in the street. The builders announce each change of load before the foam sets.',
        'Every new wall lifts a neighbor a little off course. The masons call out the weight of the foam as it sets.'
      ],
      window: 'A common gas main levels the houses as the loads change. The weight announcements cease.',
      disaster: 'A wave of low pressure splits the outer cells. Entire streets fall with their doors still level.',
      quiet: 'The last weight entered in the street ledger is that of an empty room.'
    }
  ];

  const salt = [
    {
      finds: [
        ['The scales of thirst', 'At the entrance to court each side gives up a drop of water. The longer the argument lasts, the smaller the prize in the open pan.'],
        ['A verdict in solution', 'A judge tastes the evidence through the soles of its feet. The floor is washed with fresh brine between cases.'],
        ['The right to a shadow', 'A set of narrow screens stands in the public square. Each casts exactly the patch of shade that belongs to a citizen by birth.'],
        ['The bitter end of law', 'The code is etched on slabs of salt. A citizen can erase a word by licking it away in full view of the bench.'],
        ['A measure of a mouth', 'A judge grows a little tongue for every well on the flats. When one runs dry a particular bitterness goes out of the court.']
      ],
      minds: 'Spoons cut to the same depth in every district establish a common measure of drinking water.',
      radio: [
        'A handful of people own the deep wells. The courts broadcast every withdrawal, down to the last spoonful.',
        'The assembly wants every well keeper to hear the price of water at every other well. The auction goes on the air.'
      ],
      window: 'A clear pipe crosses the square at eye level. Anyone can see how much water goes to each district.',
      disaster: 'A white surge comes up through the wells. It hardens over the square with the spoons still standing in it.',
      quiet: 'The last entry charges a public fountain for the water carried off on wet feet.'
    },
    {
      finds: [
        ['A song on the tongue', 'The singers lay a row of salts along a long tongue. As each grain dissolves the throat draws itself into a different shape.'],
        ['The pitch of a well', 'A little mouth at the tip of a long limb dips into a pool. At the first taste of the water the singer gives a pure thin note.'],
        ['The aftertaste of music', 'A row of small plates holds the remains of a performance. The listeners go on tasting the low notes long after the hall is empty.'],
        ['The singer’s measuring tooth', 'A grooved tooth breaks a salt crystal into smaller and smaller intervals. The finest measure is a note too short for a single throat.'],
        ['The note after a note', 'A singer can keep a single flavor alive under the tongue for days. Far from the well, the taste comes out as a clear high sound.']
      ],
      minds: 'A tray with a lip between each flavor keeps the notes of a song in order.',
      radio: [
        'The choirs want to sing a sea back into being. Every well sends its own note to the hollow at the center.',
        'A salt singer loses its sense of taste. The other wells send the notes it needs to find the way home.'
      ],
      window: 'The wells are linked by brine flutes. A visitor to the hollow can taste the sea in the music.',
      disaster: 'The last moisture leaves the flats in a hot rush. The salt sets hard on the tongues of the singers.',
      quiet: 'A trace of bitterness lifts the final note half a step.'
    },
    {
      finds: [
        ['The return of a family', 'In a dry year the members of a household shrink to grains. At the first rain the grains swim together and remember the shape of the house.'],
        ['A parent in a spoon', 'A cluster of pale grains fills a clay spoon. Add a little warm brine and all the grains begin asking for the same child.'],
        ['The house in a jar', 'A jar closed with a wax disk holds a whole sleeping street. Tiny partitions keep the neighbors apart until the rains.'],
        ['The wet season census', 'An empty skin lies on a stone beside a neat pile of seeds. The family has put itself away for the dry weather in order of size.'],
        ['The grain that waits', 'One member of a family stays awake through the drought. Too small to see in the jar, it counts the nights by the shrinking of the wax.']
      ],
      minds: 'A wax seal with a low melting point opens the sleeping jars at the first warm rain.',
      radio: [
        'Families wake in different wet years. The ones awake keep a roll call moving around the flats for the sleepers.',
        'A wet year brings back a town missing from the maps. A roll of waking places goes out across the pans.'
      ],
      window: 'A speaking strip inside each lid gives the news of the intervening years at the moment of waking.',
      disaster: 'A fire runs over the storage grounds. The wax melts, the jars open and there is no water.',
      quiet: 'The last name on the roll belongs to a household small enough for a single spoon.'
    },
    {
      finds: [
        ['A sled for the glare', 'The couriers ride the white flats on runners of compressed salt. A hood of dark shell covers every eye but the one underneath.'],
        ['The writing underfoot', 'A moving letter casts a line of little shadows through the clear crust. A receiver underneath can read it without slowing the courier.'],
        ['A route of dark beads', 'A black bead drops from a traveler’s pouch at each turn. The return courier picks them up in reverse order before the wind can bury them.'],
        ['The tongue of the road', 'A long wet feeler trails under a fast sled. It picks up the bitter taste of a thin spot in the crust a moment before the runners arrive.'],
        ['The sound of thin salt', 'The courier’s wide feet hear through the runners. Over a hidden pool all the little bones stand up at once.']
      ],
      minds: 'A hooked runner cut from the clear crust lets a sled turn sharply on a wet pan.',
      radio: [
        'The dry road becomes a lake without warning. Couriers broadcast the sound of the surface under their runners.',
        'A light sled can cross salt too thin for a loaded one. Scouts send the noise of their runners to the mail train.'
      ],
      window: 'A dark line bred into the road turns red over deep water. Sleds travel safely by color alone.',
      disaster: 'The wet layer rises beneath the whole road. The sleds cut a last set of parallel grooves and go under.',
      quiet: 'The final stretch of road has a soft granular sound under the left runner.'
    },
    {
      finds: [
        ['A grain of testimony', 'A witness spits a word into a dish of brine. A day later the word can be picked up by its sharp edges and shelved.'],
        ['The library in a tear', 'A reader carries a little drop on the end of a hair. As the drop passes over a crystal, the lines inside it swell to the size of streets.'],
        ['A book that eats its cover', 'Each copy is grown inside a block of older salt. As the letters spread out to the corners, the original title fades.'],
        ['The scar in the crystal', 'A new chapter begins with a scratch across a growing face. Under a lens the scratch opens into a long gallery of smaller marks.'],
        ['The tongue of a reader', 'A reader samples a corner of the page with a forked tongue. A story about the old sea gets a little shorter at each reading.']
      ],
      minds: 'A thin thorn holds a speck of colored dust at just the right depth for a growing crystal to take it in.',
      radio: [
        'To keep one flood from erasing a language, the keepers dictate the archive to the driest basin on the flats.',
        'A rare damp season brings the taste of books to the wells. The librarians begin reading whole shelves to dry ground.'
      ],
      window: 'A single powdered page can seed a thousand identical books. The copying rooms give up dictation.',
      disaster: 'Warm rain falls on every basin. The written salt runs into a new sea the color of ink.',
      quiet: 'The last word dictated takes up one bright corner of a crystal.'
    },
    {
      finds: [
        ['The second horizon', 'The travelers follow a city that hangs upside down over the flats in hot weather. Each carries a drawing of one house in it.'],
        ['A measure of mirages', 'A rod with a black tip stands on the pan. In the heat of the day its image rises free of the ground, leaving a gap a child can measure.'],
        ['The inverted procession', 'A row of small figures hangs in the air above a walking party. Pilgrims arrange themselves until their reflections appear to join hands.'],
        ['A cup for the horizon', 'A dark cup of brine reflects the land above the white glare. Bent over the cup, a reader can see a spring a day’s walk away.'],
        ['A split in the sky', 'One eye of a walker follows the ground while another follows its image in the hot air. At a real spring both eyes close together.']
      ],
      minds: 'A notched sight held low over the crust gives a traveler the height of a floating image.',
      radio: [
        'Two parties see the same distant city in the heat. They trade bearings to find out where it stands.',
        'The pilgrims want to meet at the city in the air. Each party sends the direction of its tallest tower at noon.'
      ],
      window: 'A pair of polished prisms shows where a ray has bent. A lone walker can now take both bearings.',
      disaster: 'A hot front lifts the whole horizon. For a moment two ruined cities hang one above the other.',
      quiet: 'In the last pair of bearings the city appears to sit just above the ground.'
    },
    {
      finds: [
        ['The red skin of water', 'A garden is a film one cell deep on a pool of brine. Long forks part it into rows wide enough to show the reflection of the sun.'],
        ['The meal before the rain', 'The fruit is a little bag of fresh water wrapped in red skin. The gardeners pick it before first light, feeling for the coldest spots.'],
        ['The gardener’s spare face', 'A soft red mask grows in a frame of salt. A gardener wears it across the mouth for the long walk between feeding pools.'],
        ['The little plow of light', 'A strip of polished shell lays a bright furrow across the pond. Within an hour a thick line of red cells has grown along it.'],
        ['The grower changes color', 'A gardener carries the same red cells as the crop in a thin strip of skin. At picking time it blushes all the way down to the feet.']
      ],
      minds: 'A rake of hollow reeds lets a grower divide the living film without draining the pool beneath it.',
      radio: [
        'The sweetest crop comes just before the pool goes bitter. Growers send the changing shade of red to the pickers.',
        'The first ripe fruit is owed to the youngest pool. The orchards send the color of each crop to a single judge.'
      ],
      window: 'A pale border plant blooms at the right moment. Pickers follow a white line from pool to pool.',
      disaster: 'A hot wind peels the red skin off the water. It drifts across the empty growing grounds in brittle sheets.',
      quiet: 'The last color named by the growers is red with just a little blue in it.'
    },
    {
      finds: [
        ['A thread that drinks', 'The spinners pull a cord through a bath of fine crystals. Left out in the night air, the cord grows heavy with water.'],
        ['A net for the fog', 'A forest of thin masts holds a net across the dry pan. In the cool hours bright drops run along the lower edge to a waiting mouth.'],
        ['The knot below the chin', 'Each spinner has a little tuft of wet fibers under its chin. A traveler can draw a drink from it by tying a slow knot.'],
        ['A shawl of brine', 'Salt grows in tiny cups along the threads of a shawl. At dawn its wearer shakes the water into a groove in the shoulder.'],
        ['The thirst of a thread', 'A spinner feels a wet knot tighten at the other end of the field. Its mouth fills with water long before the net comes in.']
      ],
      minds: 'A notched bone draws wet fibers together without squeezing the water out.',
      radio: [
        'A fog bank can feed only so many nets. The weavers send the weight of the catch before the next crew sets out.',
        'A crew at the far end of the fog net goes thirsty. The spinners send the weight of water at every mast.'
      ],
      window: 'A single long wick joins the nets and shares the catch evenly. The weigh stations fall out of use.',
      disaster: 'The air turns hot and dry down to the last fiber. The nets burn from mast to mast across the flats.',
      quiet: 'The last weight on record is just enough to darken a thread.'
    },
    {
      finds: [
        ['A debt of water', 'At a crossing two travelers touch damp foreheads until the salt on both skins is equally strong. Only then can they trade.'],
        ['A little sea between them', 'Two dry towns keep a pool alive halfway between their gates. Every visitor brings a drop and takes away a grain.'],
        ['The bridge of spoons', 'A narrow causeway carries a line of shallow cups. In passing, a traveler tips the water in one cup into the next.'],
        ['A promise under the tongue', 'Each partner puts half a marked crystal under the tongue. The bargain is open for as long as either can still taste it.'],
        ['The mark of a partner', 'A small salt gland remembers the strength of the last water shared. Two old partners recognize each other with a touch to the cheek.']
      ],
      minds: 'A pierced shell lets the water of two wells mingle slowly enough to keep both settlements alive.',
      radio: [
        'A change at either well takes years to reach the other. The partners send a daily measure of the salt upstream.',
        'Two wells supply a single causeway. The partners put daily readings on the air so neither side takes the sweeter share.'
      ],
      window: 'A clear twin channel shows the strength of both wells at each gate. The partners settle accounts by sight.',
      disaster: 'The dividing crust fails. Fresh water plunges into a boiling deep layer and both wells blow out.',
      quiet: 'On the last common ledger the balance is one drop in favor of the smaller well.'
    },
    {
      finds: [
        ['The growing stair', 'A builder pours brine over a step at sunset. Each morning the stair reaches a little farther out of the glare below.'],
        ['A room with edible walls', 'The inhabitants scrape a thin layer off the inner wall at meals. On the outside a curtain of brine puts it back.'],
        ['The window in the salt', 'A mason leaves one face of a growing crystal untouched. From the cool side of the wall the whole white plain lies inside a small clear square.'],
        ['The hollow of a hand', 'A builder cups a patch of wet wall in a broad palm. The salt grows out around the fingers and leaves a row of smooth handles.'],
        ['The mason’s clear nail', 'The leading claw has a transparent tip that grows along with the wall. A builder sees each layer of salt before it hardens.']
      ],
      minds: 'A row of clay teeth distributes the flow of brine evenly along the growing edge of a wall.',
      radio: [
        'The taller towers steal the morning light from the lower rooms. Builders call out the length of shadow at each door.',
        'The masons can grow a tower in a season and lose a whole street of daylight. They send each new shadow to the surveyors.'
      ],
      window: 'A mark in the shade of every wall tells a builder when to close the brine tap. The shadow calls end.',
      disaster: 'A deep warm rain takes the corners off the towers. The upper rooms slide down through the lower ones.',
      quiet: 'The last measured shadow falls just short of a neighboring door.'
    }
  ];

  // Three practices per institution. A contact is a reply to the local
  // broadcast. It need not come from the first station they heard.
  const exchanges = {
    Courts: [
      {
        heard: 'The clerk enters the pulse from @ as a witness. The box for age is too small to hold the travel time.',
        reply: 'They send the test for deciding whether two voices belong to two minds. They have never quite settled it.',
        contact: 'The court grants standing to a speaker who can attend only by light.',
        veil: 'A witness ought to know who is listening. Until the court can say, testimony stays off the air.'
      },
      {
        heard: 'The judges hear the sound from @ twice, once at full speed and once at the pace of a careful oath.',
        reply: 'The first petition asks for a time and place where two distant clocks may be said to agree.',
        contact: 'The new reply sets a precedent. A promise can now run longer than the life of either party.',
        veil: 'The court finds that no living judge has the right to give away the whereabouts of the unborn.'
      },
      {
        heard: 'Copies of the signal go to two districts with a long quarrel. Each independently marks the same place to pause.',
        reply: 'For once the rivals sign one document. It describes the parts of the sky on which they agree.',
        contact: 'A newly cut seal bears two marks, one for speaking and one for being heard.',
        veil: 'The judges point to a fact about the new arrival. Even a signal sent in error cannot be called back.'
      }
    ],
    Assembly: [
      {
        heard: 'A measure from @ takes up the public floor. By custom a new speaker has as long as it needs.',
        reply: 'One interval from each district goes into the answer. The smallest district gets the first.',
        contact: 'The assembly changes the shape of its seating so that everyone can face the answering star.',
        veil: 'The vote turns on a single district. It will share its voice with neighbors who can be voted out.'
      },
      {
        heard: 'The listeners pass the pulse around until everyone has had a turn at being the first to hear it.',
        reply: 'Every household contributes one ordinary sound. The result is a day with thousands of simultaneous mornings.',
        contact: 'A small part of every session is set aside to hear what has come in from beyond the local sky.',
        veil: 'The youngest members ask who will be here to take the consequences. The transmitters lose their charter.'
      },
      {
        heard: 'The assembly splits over where a phrase from @ begins. Both versions go into the minutes.',
        reply: 'The answer gives both readings and a short blank in which another mind might put a third.',
        contact: 'The reply from @ is read into the record at the speed at which it arrived, rests and all.',
        veil: 'A single voice in the sky would speak for everyone. The districts decline to give anyone that much power.'
      }
    ],
    Choir: [
      {
        heard: 'The singers make a ring and face outward. A new part is coming from outside the circle.',
        reply: 'They leave out the strongest note of the chord. A stranger might like to take the lead.',
        contact: 'A tuning fork is cut to the pitch of the return carrier. The oldest voices have to stretch a little.',
        veil: 'The singers know what a hunter can learn from a mating call. They take the high part down into the rooms.'
      },
      {
        heard: 'The pulse from @ divides evenly into very small beats. Even the youngest throats can hold one.',
        reply: 'To show how a voice grows old, the same short air goes out in the care of six successive ages.',
        contact: 'The answer becomes a round. A new singer enters at every repetition of the foreign beat.',
        veil: 'A foreign rhythm is already in the nursery songs. The elders fear doing the same to a more delicate ear.'
      },
      {
        heard: 'One singer can feel the pulse where an old injury has left a hollow in the bone.',
        reply: 'A map of the listening body goes out as a scale, from the deepest hollow to the thinnest membrane.',
        contact: 'Listeners line up to feel the reply through a small polished piece of bone.',
        veil: 'A note played at just the right pitch can break a listening body. The choirs choose to keep their pitch private.'
      }
    ],
    Singers: [
      {
        heard: 'A performer sings the call from @ to a sleeping infant. At the second repetition the infant anticipates the rest.',
        reply: 'The singers send the sound an infant makes just before learning its first song.',
        contact: 'There is a new way to finish a lullaby. The parent hums and a small recording gives the answer.',
        veil: 'A nursery song gives the location of every nursery. The singers agree to keep it within earshot.'
      },
      {
        heard: 'No single singer can hold the long beat from @. A relay forms along the listening gallery.',
        reply: 'They send a melody designed to pass from body to body without a break in the middle.',
        contact: 'A festival relay carries the returned phrase around the inhabited world by voice alone.',
        veil: 'The new beat is easy to borrow and hard to give up. The singers withhold their own most infectious airs.'
      },
      {
        heard: 'A musician hears a place for a harmony in the noise. A second musician, listening alone, finds the same place.',
        reply: 'The disputed harmony goes out twice, once with the high part and once with a gap for a guest.',
        contact: 'The response from @ earns the highest local honor. A whole evening of listening without accompaniment.',
        veil: 'An old rule forbids singing over another voice. The singers give the sky the floor for as long as it wants.'
      }
    ],
    Kin: [
      {
        heard: 'The first question asked of the signal is how many bodies are needed to make it.',
        reply: 'They send a family portrait in pulses. One mark means a body, a longer mark the minds that share it.',
        contact: 'The kinship terms acquire a new ending for a relative known only by the light it has sent.',
        veil: 'The oldest kin remember what happened to small families when the large ones learned their calls. They go quiet.'
      },
      {
        heard: 'The household listening at dawn treats the call from @ as a foundling and gives it a place at the warm end.',
        reply: 'An old adoption song goes out with directions for changing the part that gives the household name.',
        contact: 'A household hangs a second birth token for the day its first call was heard and answered.',
        veil: 'A stranger may be listening with the ears of a child. The families decide against calling it away from home.'
      },
      {
        heard: 'The sound from @ has been on its way for longer than the oldest line of descent can count.',
        reply: 'Successive households add a little of the same story. It takes the whole making of the answer to tell it.',
        contact: 'The answer belongs by custom to the family that first sent the call. The inheritance list fills a hall.',
        veil: 'The households vote to leave the choice of introduction to kin who may one day live closer.'
      }
    ],
    Towns: [
      {
        heard: 'All the clocks in town receive the pulse from @ on the same beat. For a day they agree without adjustment.',
        reply: 'They send the times at which the streets fill and empty, a timetable for an entirely ordinary visit.',
        contact: 'The town gives the instant of the answer a public hour of its own, borrowed equally from work and sleep.',
        veil: 'The timetable would tell an unknown listener when the town sleeps. The streets take their clocks off the air.'
      },
      {
        heard: 'The receivers in the poorest quarter have the least interference. A line forms outside the smallest house.',
        reply: 'The tenants of that house send a plan of a room where a stranger can listen without paying.',
        contact: 'The first reply from @ draws such a crowd that a wall comes down to make a square.',
        veil: 'The crowded little house is argument enough. The tenants turn the transmitters inward to keep the town private.'
      },
      {
        heard: 'The signal enters the town register under arrivals. There is a blank in the column for the number of travelers.',
        reply: 'The porters send a table of the things a visitor can ask for without having to bring anything in return.',
        contact: 'In honor of the reply, the town opens a public kitchen where the only price of a meal is a question.',
        veil: 'At the outer wards they have a rule about visitors. Look through the door before lighting the inside of the house.'
      }
    ],
    Ferries: [
      {
        heard: 'The ferrymakers measure the crossing from @ in the working lives of pilots. The number takes a long board.',
        reply: 'They send the sign used by two craft approaching in the dark to agree on a safe side to pass.',
        contact: 'The pilots add a small outward hook to the mark for a journey that has been made in both directions.',
        veil: 'A beacon can draw a traveler onto a bad crossing. The pilots refuse to mark a route they have never flown.'
      },
      {
        heard: 'The oldest pilot hears the new pulse as a request for passage. The youngest hears a warning to stand clear.',
        reply: 'They send a pair of opposed courses marked with the same safe meeting point.',
        contact: 'A small model of the return journey is worked into the rails where waiting passengers can trace it.',
        veil: 'The pilots agree on the danger of a signal with two readings. The long beacons come down.'
      },
      {
        heard: 'For the first time a sound arrives at every landing without having to change carriers once.',
        reply: 'The ferries put the full fare for crossing their world on the air. It is the weight of an empty seat.',
        contact: 'A new custom gives one passenger on every crossing a free ride in honor of the returning light.',
        veil: 'The pilots will take a voice aboard only if they can offer a safe return. They close the outward route.'
      }
    ],
    Couriers: [
      {
        heard: 'The post tries to deliver the packet from @. It bears no mark that any district will accept as an address.',
        reply: 'They return a receipt made from the first and last beats, the way a courier proves a parcel was whole.',
        contact: 'The reply goes on display under a clear cover, beside the oldest local proof of delivery.',
        veil: 'The post has a duty to keep addresses private. The clerks seal the long band as carefully as a letter.'
      },
      {
        heard: 'A courier counts the stops in the sound from @. Every one is just long enough for the same small mark.',
        reply: 'They send a pocket alphabet in which the mark for arrival can be written with a single motion.',
        contact: 'The first returned packet earns a cancellation mark the size of the whole sky chart.',
        veil: 'No seal on an open carrier can keep a third party from reading it. The private mail goes back under cover.'
      },
      {
        heard: 'A sorter gives the new packet pride of place. On the scale of distance it weighs more than all the local post.',
        reply: 'They send an empty envelope of pulses, with the return charge paid in advance in listening time.',
        contact: 'The sorting room acquires a shelf for mail older than the building itself.',
        veil: 'A courier can decline a parcel too heavy to bear. The sorters extend the courtesy to unknown recipients.'
      }
    ],
    Keepers: [
      {
        heard: 'An old instrument meant for local noise turns out to have kept the first pulse from @ in perfect detail.',
        reply: 'They send the sound of their own receiver at rest so a stranger can tell what they are able to hear.',
        contact: 'A keeper seals a copy of the answer in a case with the instrument that first heard it.',
        veil: 'An open band admits the sound of the vault locks. The keepers move every working circuit indoors.'
      },
      {
        heard: 'The keepers disagree on how fast to play the new signal. They preserve the original interval as a length of cord.',
        reply: 'They send instructions for making a clock from a falling weight and a length of the local year.',
        contact: 'A cord cut to the timing of the reply hangs in the room where all the clocks are set.',
        veil: 'The keepers cannot say how long an exposed message might live. They recall the transmitters to the vault.'
      },
      {
        heard: 'The call from @ arrives during an inventory. It gets the next free number, between a cracked cup and a hinge.',
        reply: 'The keepers offer the use of their stores to any distant mind in need of a second copy.',
        contact: 'A small chipped cup acquires a guard. Visitors want to hold the thing catalogued just before a second world.',
        veil: 'A list of treasures doubles as a list of things worth stealing. The keepers close the public inventory.'
      }
    ],
    Library: [
      {
        heard: 'The librarians file the new sound under questions. There is already a long waiting list to hear it.',
        reply: 'A short catalog of things still unknown goes out, arranged from the very small to the very far away.',
        contact: 'The reply from @ has two copies on the shelves. One can be borrowed, one must always be there to be found.',
        veil: 'A library keeps no public record of what a reader asks. The librarians extend that privacy to their whole sky.'
      },
      {
        heard: 'A listener puts a mark where the pulse from @ repeats. A whole row of identical marks becomes a spine.',
        reply: 'They transmit the story of the first tool, with little pictures showing how to hold it.',
        contact: 'The reply is bound into a book that opens at both ends. Readers on opposite sides have to meet in the middle.',
        veil: 'The new book has no author anyone can ask for permission. The library suspends circulation beyond the planet.'
      },
      {
        heard: 'A tiny new room appears in the subject catalog, large enough for one sound with no place in the local language.',
        reply: 'They send a dictionary beginning with the difference between one copy of a thing and two.',
        contact: 'The reply from @ gives the librarians occasion to build the first cross-reference between worlds.',
        veil: 'The librarians know how easily a copy can outlive a correction. The outward editions are withdrawn.'
      }
    ],
    Readers: [
      {
        heard: 'Two readers work on opposite ends of the pulse from @. Both underline the same little irregularity.',
        reply: 'They return the irregular part twice, with a space as long as a question between the two.',
        contact: 'The answer is pinned beside the question. Students are allowed to move the pin wherever they think the sentence ends.',
        veil: 'The readers know the trouble a single misplaced pause can cause. They hold back their own words.'
      },
      {
        heard: 'The new pattern has a front and a back. Play it in reverse and the same small figure still stands in the middle.',
        reply: 'They send a puzzle with two solutions, one for each direction a stranger might read.',
        contact: 'The response from @ earns a place in the first lesson on how to recognize the work of another mind.',
        veil: 'The most persuasive reading of the new rhythm is a warning. The readers give up the outward band.'
      },
      {
        heard: 'The readers try the pulse from @ against the rhythms of eating, walking and sleep. Sleep comes closest.',
        reply: 'They send a record of the mind passing into sleep, with a clear mark at the beginning of a dream.',
        contact: 'An answer from the sky joins the small collection of things read aloud at the edge of sleep.',
        veil: 'There may be ears so sensitive that even a whisper would wake them. The readers turn the sky band off.'
      }
    ],
    Pilgrims: [
      {
        heard: 'The sound from @ has traveled farther than any pilgrim. It receives the welcome usually given to sore feet.',
        reply: 'The pilgrims send directions to the one resting place kept open in every season.',
        contact: 'Travelers add a pause to the first step of a journey, just long enough to hear the answering beat.',
        veil: 'A traveler has a right to pass without being followed. The listeners decline to mark the trail with light.'
      },
      {
        heard: 'A walking party marks the instant the pulse arrived with a ring of the things they were carrying.',
        reply: 'Each traveler contributes the weight of the one thing worth carrying all the way home.',
        contact: 'The place of first reply becomes a destination. Travelers leave behind something heavy when they reach it.',
        veil: 'The path is a place for getting lost on purpose. The pilgrims vote to take the long beacons down.'
      },
      {
        heard: 'The call comes from a part of the sky where the old route maps stop. A little flap is sewn to each map.',
        reply: 'They send a chart of all the directions from which the home star can be seen.',
        contact: 'The returned light licenses a new class of journey. A pilgrim can go by sending only a voice.',
        veil: 'An old route law protects places that have never been visited. The pilgrims keep their bearings off the air.'
      }
    ],
    Gardens: [
      {
        heard: 'A grower plays the pulse from @ beside a tray of young shoots. The trembling tips draw the rhythm in the dust.',
        reply: 'The gardeners send the changing shape of a shoot from its first division to the first division of its young.',
        contact: 'A row in the public garden takes the shape of the answering pulse. It can be read from a long way up.',
        veil: 'A single stray seed can remake a garden. The growers decide that an idea might do the same.'
      },
      {
        heard: 'The nursery clocks count the distance from @ in generations of a crop that lives for one day.',
        reply: 'They send a season of small mistakes and the single useful change that came of them.',
        contact: 'At the first answer from the stars, an experimental bed is set aside to grow whatever comes up on its own.',
        veil: 'The gardeners have learned to leave a new bed alone until they know what is growing there. They stop calling.'
      },
      {
        heard: 'A careful ear picks out a spacing in the pulse like the gap the growers leave for roots.',
        reply: 'A plan for sharing light goes out, each plant a little lower than the next one toward the sun.',
        contact: 'The gardeners lay out a new kind of shade house with gaps cut to the measure of the reply.',
        veil: 'The new call is faint enough to be smothered by local traffic. The growers make room for it on every band.'
      }
    ],
    Orchards: [
      {
        heard: 'The pickers name the rhythm from @ after a fruit that takes a very long time to ripen.',
        reply: 'They send the taste of that fruit as a slow rise in sweetness and a sharp drop at the end.',
        contact: 'The first reply earns a place at the harvest table. A small dish is filled with whatever is ripest.',
        veil: 'The scent of a ripe crop brings guests of every appetite. The growers choose a harvest without beacons.'
      },
      {
        heard: 'On an orchard clock the intervals from @ trace a season too long for any local fruit.',
        reply: 'The grafting crews send a diagram of two unlike branches growing from the same cut.',
        contact: 'Each new graft gets a tag with the distance to the nearest place now known to have answered.',
        veil: 'The crews have seen a vigorous graft take over a whole tree. They leave the new voice to grow on its own.'
      },
      {
        heard: 'To keep count of the beats from @, the sorters cut a small notch in the rind of every tenth fruit.',
        reply: 'They send the rule that leaves a share of the crop on the branch for whoever passes next.',
        contact: 'A fruit with two seeds becomes the customary gift on the anniversary of the answer.',
        veil: 'The fruit left on the branch belongs to the first finder. The sorters switch off the directions to it.'
      }
    ],
    Weavers: [
      {
        heard: 'The new pulse leaves a clear pattern of over and under when passed through a practice loom.',
        reply: 'They weave a reply that can be read by touch. Every rise in the signal stands for a raised thread.',
        contact: 'A strip woven from the response goes round the rim of the public loom where every worker can feel it.',
        veil: 'Anyone with the pattern could undo the cloth. The weavers keep the working threads off the air.'
      },
      {
        heard: 'A weaver loops the pulse from @ back on itself. The two edges meet without a single loose end.',
        reply: 'They send half a pattern that repeats forever, leaving the choice of a second color open.',
        contact: 'The reply makes a narrow border. Weavers put it on the cloth used to wrap the newly born.',
        veil: 'A loose thread has appeared in the world. The senior weavers prefer to see where it leads before pulling.'
      },
      {
        heard: 'The first cloth made from the signal has a strange virtue. It looks the same from the back.',
        reply: 'They send a pattern with a deliberate flaw, the little opening a guest can use to start a new design.',
        contact: 'The answer from @ is worked into a curtain that divides two rooms while letting both see through.',
        veil: 'The weavers can pick out a single household in the public cloth. They draw a thicker curtain over the towns.'
      }
    ],
    Spinners: [
      {
        heard: 'A fine spindle rocks to the beat from @. The thread begins to wind in little groups of three.',
        reply: 'They offer a way to make one strong line from many short fibers, each held only by its neighbors.',
        contact: 'Three fine lines are spun together to mark the answer, one for each voice and one for the space between.',
        veil: 'A spindle can draw in anything that touches it. The spinners cut the free end of the outward line.'
      },
      {
        heard: 'On the fastest wheel the pulse from @ makes a still pattern. The apprentices draw it before the wheel slows.',
        reply: 'A drawing of the turning wheel goes out, with a mark to show where motion looks like rest.',
        contact: 'A small wheel set to the pace of the reply is given to every apprentice learning to keep an even turn.',
        veil: 'The new pattern can stop a worker in the middle of a turn. The shops keep their own rhythms to themselves.'
      },
      {
        heard: 'A spinner measures the thread drawn in one beat of the foreign pulse. It fits quite neatly around a wrist.',
        reply: 'They send the lengths of the shortest and longest threads a body can turn without help.',
        contact: 'A loop measured out to the answering beat joins the bright bands worn by a master spinner.',
        veil: 'A measure of a body is also a measure of its limits. The spinners withdraw the public gauges.'
      }
    ],
    Bridges: [
      {
        heard: 'The builders count the years to @ as spans. They run out of marks on the longest measuring line.',
        reply: 'An old test for a new bridge goes out. Each side gives a little weight before either steps across.',
        contact: 'The first reply qualifies as a load test. A tiny brass span goes up above the listening bench.',
        veil: 'A bridge needs the consent of the far bank. Until there is a way to ask safely, the builders keep the line dark.'
      },
      {
        heard: 'A survey crew puts @ on the map with the mark for a bank seen through mist.',
        reply: 'The surveyors send a way of finding the midpoint of a crossing from either end.',
        contact: 'For the first time a bridge is entered on the maps in units of waiting time.',
        veil: 'The builders know how a small regular beat can shake a span apart. They hush their own steady pulse.'
      },
      {
        heard: 'One short space in the new call lasts exactly as long as a builder’s stride across a doubtful span.',
        reply: 'They send the rhythm of two travelers crossing out of step to spare the joints beneath them.',
        contact: 'A crossing kept empty for inspection is opened to a procession walking in the rhythm of the answer.',
        veil: 'The easiest way across is also the easiest way in. The oldest crossings lose their bright guide lights.'
      }
    ],
    Covenant: [
      {
        heard: 'The new sound from @ is offered the customary place between two promises, where a third party may enter.',
        reply: 'They send the shortest promise in the language. It binds the speaker to listen for as long as it spoke.',
        contact: 'A copy of the answer is lodged with the keepers of promises that have been met on both sides.',
        veil: 'No one can guarantee a hearing for the lifetime of a distant promise. The signatories withdraw their call.'
      },
      {
        heard: 'An interpreter counts the pauses in the carrier from @. There is room in them for a whole table of guests.',
        reply: 'The answer is an offer to keep half the band empty for another voice.',
        contact: 'The first day of the answering light becomes a holiday on which everyone speaks in turns.',
        veil: 'The hosts have no way to ask whether a welcome is wanted. They observe the rule of the unopened door.'
      },
      {
        heard: 'In the ledger of gifts, the new rhythm has no known price. The receivers leave a generous space beside it.',
        reply: 'They send one useful discovery freely, a method of checking a count without having to trust the counter.',
        contact: 'The answer from @ starts a new column for gifts that were on their way before the giver could be thanked.',
        veil: 'An unwanted gift leaves a debt. The partners decline to put a stranger under obligation.'
      }
    ],
    Reef: [
      {
        heard: 'A line of small bodies along the growing edge turns toward @ in the order the pulse reaches them.',
        reply: 'They send the view from the growing edge, where the newest member of a colony can see the farthest.',
        contact: 'The answering pattern joins the marks that tell a young colony which way is out.',
        veil: 'The growing edge is the thinnest part of the whole structure. The colony stops marking its position.'
      },
      {
        heard: 'The new beat passes from cell to cell. By the time it reaches the center, the edge has learned it by heart.',
        reply: 'They send a song that one cell can begin and only a colony can finish.',
        contact: 'A young branch takes the shape of the returned phrase. Visitors can walk its length in a morning.',
        veil: 'The colony remembers a fever that passed from cell to cell just as easily. It stops feeding the open band.'
      },
      {
        heard: 'A watcher lays the rhythm from @ beside a section of old growth. The two keep quite different kinds of time.',
        reply: 'The answer shows how to read a lifetime of growth from the thickness of a single wall.',
        contact: 'The builders leave a fine dark line in the new growth to date the arrival of the answering light.',
        veil: 'The brightest growing things are the first to be grazed. The keepers pinch off the outward lights.'
      }
    ],
    Masons: [
      {
        heard: 'A mason lays out the beats from @ as lengths along a floor. A small room takes shape around the listener.',
        reply: 'They send the plan of a room that two strangers can enter without turning their backs on each other.',
        contact: 'The masons measure the response in door widths. A new hall takes its proportions from the result.',
        veil: 'A plan of the outside walls is enough to find a way in. The guild seals the outward speaking holes.'
      },
      {
        heard: 'The signal makes a useful plumb line in time. Beside it the small errors of the local clocks lean to one side.',
        reply: 'The builders offer the trick of making a true corner with a cord and three marks.',
        contact: 'The reply from @ becomes a standard interval in the songs used to lift a heavy beam.',
        veil: 'A stranger could use the timing marks to count the workers on a wall. The guild takes the marks off the air.'
      },
      {
        heard: 'The oldest builder finds a familiar division in the pulse. It is the width left clear in a wall for a door.',
        reply: 'A pattern of arches goes out with the central support missing. The invitation is to build the rest together.',
        contact: 'A commemorative arch stands on two different footings, the nearer one a little older than the far one.',
        veil: 'There is a rule against opening a door before the roof is sound. The builders close the long channel.'
      }
    ]
  };

  // One voyage per craft and terrain. A departure says nothing about a
  // landing. The second line records light arriving back at the home world.
  const voyages = [
    [
      ['A shore with no old claims on it is worth a crossing. The ark carries a clean bowl from every court.',
        'At the first light from @ the courts set out an empty bowl for a jurisdiction beyond their reach.'],
      ['The singers want a second sea with a different note. The ark takes a basin of water and the means to make more.',
        'A new light above the bay gives the choir its cue. They perform the part of the near sea alone.'],
      ['There is little open water left for a raft to grow into a town. The ark carries a brood with room to spread.',
        'A feast for a distant branch of the family starts when its lights come up in the long lens.'],
      ['The lifts go no deeper than the bottom. To open another route the couriers build one that goes the other way.',
        'The lights at @ earn a new line in the freight tables, so long it folds out over the edge.'],
      ['A hungry strain of books has begun to eat the older editions. The keepers send a breeding library beyond reach.',
        'The settlement light earns a gold scale on the catalog, the sign for a collection held elsewhere.'],
      ['The ark sets out to look back at the home sea. No pilgrim has yet drawn the whole blue circle from another star.',
        'The first pinprick of settlement light goes into a flask of clear oil at the end of the pilgrim road.'],
      ['The oldest crop needs a colder sea. The gardeners pack the ark with its last good roots and a nursery of cold brine.',
        'The night the garden lights reach home, the growers leave an entire field to flower unpicked.'],
      ['The crews want to know what cloth a different sea will make. They take the weights and leave the pattern behind.',
        'Under the new point of light the weavers open one long seam in the ceremonial cloth.'],
      ['A crossing long enough to need generations of partners appeals to the bridge crews. The ark has no single pilot.',
        'At the distant light, a ring held in common since departure goes gently down into the trench.'],
      ['The reef is growing faster than the shelf. An ark goes out with a room still small enough to hold in two fins.',
        'The first inhabited light from @ is cut into a public wall as a single round window.']
    ],
    [
      ['On a world with another sun the courts can test the oldest laws of shadow. The measuring nail goes with the ark.',
        'At the sight of the settlement the court admits a new unit of time, a noon under a different star.'],
      ['A hill can only sing itself away once. The ark takes the rakes to try the sound of other sands.',
        'The conductors see light from @ and let a whole dune slide in one long note.'],
      ['One great storm could erase every family field. The ark carries a small turning magnet from each line of kin.',
        'They name the bright new point the second pole. For the ceremony every cradle is turned to face it.'],
      ['The post runs out of places to put a last stop. A crew of route makers takes its shade roofs to @.',
        'A dark patch on the route board fills with a single lamp in the color of the settlement lights.'],
      ['The writers dream of a place with water enough for long books. The ark carries blank leaves of bright iron.',
        'The keepers spend a full cup of water writing out the date the light from @ arrives.'],
      ['The dry ridges can no longer water all the walkers. A caravan leaves in a single hull lined with cold stone.',
        'Travelers pour the first dew of the morning into one cup to reflect the light from the new settlement.'],
      ['The great roots have met beneath the last dune. A cutting from each orchard takes the long journey to open ground.',
        'When the new lights appear, the pickers strike a hollow root to announce another growing district.'],
      ['To make a cloth that moves to a different sun, the spinners take a full set of wire gauges to @.',
        'On sighting the settlement they turn one bright strip of cloth to the light of its star.'],
      ['The gorge has taken all the level ground. The partners carry the joints of a new crossing flat against the hull.',
        'A new spot of light appears beyond the gorge. Each bank sends one stone to rest in the middle.'],
      ['A city so easily packed asks to travel. The builders sweep a whole district into the hold of one ark.',
        'On the old site a magnetic arch goes up around the spot of light from @.']
    ],
    [
      ['The elders want to try a court free of precedent. The ark carries young judges and a single unmarked slab.',
        'At the arrival of the new light, one bench is struck from the jurisdiction of the old courts.'],
      ['The choirs want to hear ice form on a world that has never known a song. The ark takes a lake in frozen sections.',
        'The choir projects the light from @ through a thin sheet of singing ice. The spot trembles with each note.'],
      ['A household wants to stay together longer than one winter. The cold ark offers the longest shared sleep available.',
        'Each waking mind gets a turn at the lens to see the lights of the distant household.'],
      ['To extend the post beyond the last glacier, the crews build an ark around a single long heated passage.',
        'A mark above the highest mail slot gives the direction of the lights on @.'],
      ['A thickening glacier is crushing the oldest records. A narrow core of every era goes aboard the ark.',
        'At first light from the settlement, the keepers seal a sample of the air in the receiving room.'],
      ['The pilgrims want another angle on the stars. A shipload of watchers takes the long baseline out to @.',
        'The watchers open a shaft for the settlement light. One very small eye can see straight through.'],
      ['The dark side of the ice has filled with roots. An ark carries a cutting from each field toward unclaimed light.',
        'Under the new point on the sky chart the growers hang an empty hook for a distant harvest.'],
      ['A new season of warmth is thinning the thread wells. The ark carries the coldest brine packed against its skin.',
        'On sighting the far lights, the spinners draw a single clear thread long enough to encircle the well.'],
      ['The drifting towns want one meeting place on solid ground. Their traveling room becomes the heart of an ark.',
        'The old meeting table acquires a third place on the side facing the new light.'],
      ['The cliff has room for no more air. The masons send a whole street of frozen bubbles in the belly of an ark.',
        'The returning light shines down a reed into the smallest room on the cliff.']
    ],
    [
      ['The petitioners want a court out of earshot of every old dispute. They take a stone listening elbow to @.',
        'At the first light from the far court the oldest case is divided into matters here and matters there.'],
      ['A whole register is missing from the local stone. The musicians carry their lightest mallets to @ in search of it.',
        'The ceremonial score now leaves a place for a note from the world whose lights have just appeared.'],
      ['A family wants to see how far apart its limbs can live. The ark carries a heat stone that can remember for ages.',
        'The warmth measured in the far settlement is given a place in the circle of family hearths.'],
      ['There are more pilots than rivers of melt. The spare crews build an ark as light for its size as a pumice boat.',
        'A new port earns a place in the pilot book on the strength of a narrow line of light.'],
      ['A fault is climbing toward the oldest pages. The keepers send one face of each split book beyond the mountain.',
        'At first light from @ a reader traces the cracks in the half of the library that stayed.'],
      ['The walkers have traced every path that heat takes through this crust. The ark goes out to try a different stone.',
        'The light from @ falls on a warm chip at the center of the pilgrims’ map.'],
      ['A spring can change its flavor in a season. The growers send a living sample of the old garden to another star.',
        'A tiny new glow on the chart earns a place at the growers’ table for the taste of a different spring.'],
      ['The spinners want to draw glass away from the pull of a mountain. Their ark is built around a long open loom.',
        'A thread in the receiving hall carries the new settlement light from one end of the loom to the other.'],
      ['The two crews have met under the last ridge. The ark gives them a new mountain to approach from opposite sides.',
        'At the sight of the distant lights the crews strike the tunnel wall together, once at each end.'],
      ['Building stone is scarce upstream of the last town. The builders take a nested set of molds in search of a new site.',
        'The first lights on @ go into the model town as a tiny row of glowing windows.']
    ],
    [
      ['The court is too heavy to rise any higher. A vessel leaves for @ with a crew eager to write its own light laws.',
        'One old plate comes off the float at the sight of the new lights. It sets the height of the highest court.'],
      ['A choir wants to sing in air of its own making. The ark carries a theater wrapped in a shell of moving gas.',
        'As the settlement lights resolve, the audience feels a new movement of air, the direction of a distant stage.'],
      ['A young town is ready to leave the shelter of its parent. The family fits it with an air supply for the crossing.',
        'At the first glow of the new town the elder draws a very deep breath and lets out a little extra air.'],
      ['The longest delivery ever offered is a working post office. The crew packs the whole service into a single hull.',
        'The first light from @ goes on the board as proof of delivery. The address has no pressure reading.'],
      ['To keep a record from the very first rain of a settlement, the keepers take a rack of empty cups aboard the ark.',
        'The new light starts a second history of weather, with a blank space for the first drop.'],
      ['A whole ship of pilgrims sets out to see how the colors of the climb change under another sun.',
        'The lights at @ give the watchers a new color to add at the far end of the ascent.'],
      ['The growers want a garden out of reach of lightning. They lift a field into the dark inside a shell of metal.',
        'When the lights of @ appear, the growers let a single seed go well above the crop.'],
      ['The flocks want room for a wider turn. The folded loom of the ark is large enough to catch a whole cloud.',
        'The outermost rank takes the new light as a cue to unfold a bright square of silk.'],
      ['There is no still place in either wind. The ark sets out to found a market that stays where a customer left it.',
        'The new lights on the chart earn one fixed price in the middle of a long column of changing ones.'],
      ['The streets can take no more load. A neighborhood of tiny cells rises away inside the hollow walls of an ark.',
        'As the light from @ comes in, one street lifts by the weight of the last unused building mold.']
    ],
    [
      ['The shallow wells have all been claimed. The ark carries a measure of water that belongs equally to every traveler.',
        'At the first light of the settlement the clerks open a new account with a perfectly level balance.'],
      ['No two wells here sing quite alike. The choirs carry an empty tasting bowl to @ in search of a wider scale.',
        'A pause for the distant well enters the song on the day the new light comes in.'],
      ['A jar can sleep through any drought. The households pack a small city into an ark to see out the long dry years.',
        'At the first distant glow the sleepers on the roll are entered under a second address.'],
      ['The couriers have worn the old road thin. Their ark takes the dark hoods and bright runners of a new route crew.',
        'On the night the lights appear, a fresh line of beads goes down on the white road, pointing toward @.'],
      ['A wet wind threatens the archive. One crystal from the heart of each book leaves in a hull lined with dry clay.',
        'A tiny lens in the archive focuses the light of the new settlement onto a fresh grain of salt.'],
      ['No near journey has brought the readers to the city in the glare. They set out to build it under another star.',
        'The new lights stay in place through the heat of noon. The readers give the city a solid line on the map.'],
      ['The pools are turning bitter earlier each year. The gardeners take a film of red life to a basin of their own.',
        'The light of the new settlement is given a name from the color chart used at harvest.'],
      ['The nets are touching at their edges. The spinners send a loom and a small cloud of water toward open country.',
        'In the receiving room a drop of water gathers the distant lights into one bright bead.'],
      ['The partners want a third well to draw on in a lean year. Both send a share of the crew and half a marked crystal.',
        'The first light from @ is split in a prism and shown in equal shares at both wells.'],
      ['The towers are shading each other to the roots. The ark takes the makings of a stair with no one living under it.',
        'A new step at the top of the highest tower faces the tiny lights on @.']
    ]
  ];

  const worlds = [ocean, desert, ice, basalt, cloud, salt];
  const roles = trades.flat();
  const annotated = new Set([
    'minds', 'radio', 'heard', 'reply', 'contact', 'launch', 'confirm',
    'veil', 'window', 'disaster', 'quiet'
  ]);

  function tradition({id, name, civ, type, texture}) {
    if (Object.prototype.hasOwnProperty.call(landmarks, name)) return landmarks[name];

    // Use independent parts of the stable world texture. Neither a later
    // event nor a change in the survey date can alter an earlier reading.
    const seed = (texture ?? id) >>> 0;
    const role = String(civ).split(' ').pop();
    const institution = roles.indexOf(role);
    const index = institution < 0 ? seed % roles.length : institution;
    const craft = Math.floor(index / 2);
    const {finds, radio, ...workshop} = worlds[type][craft];
    const [title, lead] = finds[(seed >>> 8) % finds.length];
    const customs = exchanges[roles[index]];
    const exchange = customs[(seed >>> 16) % customs.length];
    const [launch, confirm] = voyages[type][craft];
    return {title, lead, ...workshop, ...exchange, radio: radio[index % 2], launch, confirm};
  }

  function read(record) {
    const {events, masked, stage} = record;
    if (stage === 'outpost' || !events.some(event => event.kind === 'minds')) return null;
    const text = tradition(record);
    const notes = {};
    for (const event of events) {
      let kind = event.kind;
      if (!annotated.has(kind)) continue;
      // Coalesce the key as well as the words, even for an unredacted input.
      if (masked && (kind === 'veil' || kind === 'window')) kind = 'quiet';
      notes[kind] = text[kind].replace('@', () => event.peer || 'the distant world');
    }
    return {title: text.title, lead: text.lead, notes};
  }

  root.Cultures = {read};
})(globalThis);

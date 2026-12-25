const envoys = [
 ['Orra','Tova Rusk','Admiral of the fir coast'],
 ['Venn','Iven Vale','Keeper of the granaries'],
 ['Pel','Nima Ose','Speaker for the boatyards']
];
// A condition names the article and the one clause this envoy objects to.
// Each article has two different objections, leaving one durable compromise.
const cases = [
 {
  title:'A light gone dark',
  brief:'Someone cut the lantern rope on the Needle. Three fleets sail at dusk to seize the tower. Win all three seals before the first shot.',
  articles:[
   ['Who keeps watch?','A naval garrison','Civilian pilots','The tower guild'],
   ['Who pays for oil?','A tax on grain','A fee per boat','A share of port rents'],
   ['How is fog signalled?','A pair of bells','A red flare','A horn on shore']
  ],
  people:[
   ['“Give me a tower I can trust.”','A snapped sword','The blade has been made into a kitchen knife. “Last time we put soldiers up there, they charged my son a ransom for his own boat.”',
   'The bread run','A dotted line joins twelve villages. Beside each, someone has written the price of a loaf. “A single copper more would break us.”',
   'I lit the tower myself for seven winters. I knew every child on that bread boat by the sound of their feet on the quay.',[0,0],[1,0]],
   ['“There must be room for small sails.”','A little red flag','“We fly this when a child goes missing. A red light in the fog would send every family searching the docks.”',
   'The ferry steps','Thirty little punts run where one big ship used to. Charging each hull equally would close the crossing.',
   'My father rowed the school punt. He kept a pair of dry socks under his seat for every pupil, even the ones who could swim.',[1,1],[2,1],true],
   ['“I want every ship to hear us.”','A shell full of wax','A shore horn sounds faintly through the shell. “That is how it sounds a mile out. The cliffs swallow every note.”',
   'The old charter','A guild mark covers the reef. Last spring the tower guild locked the stair and kept the oil for its own lamps.',
   'I was the apprentice who climbed the outside of that tower. I still carry a silver splinter from the lantern frame.',[2,2],[0,2]]
  ],
  after:'At dawn the first pilot sees three wakes curve away from the reef. The ships go home with their powder dry.',
  loss:'A warning shot takes out the last pane of lantern glass. For a season every crossing has to wait for daylight.'
 },
 {
  title:'The thirsty islands',
  brief:'The wells taste of salt. Orra has the last freshwater spring, Venn the pipes, Pel the ships. Before the wells close at dusk, agree how to share the water.',
  articles:[
   ['Where is water landed?','At the navy pier','At the fish steps','At the public baths'],
   ['Who measures a share?','The island midwives','The tax collectors','The oldest captains'],
   ['What carries the water?','Open barges','Sealed clay jars','Old oil casks']
  ],
  people:[
   ['“Do not waste a drop.”','A salt-crusted ladle','“I dipped this over the rail on the last open barge. Half the water in the hold was sea spray by the time we landed.”',
   'The hidden cottages','Seven unregistered homes sit above the tax road. Their doors will stay shut to a collector, even with water at stake.',
   'My eldest hides above that road. She builds cradles out of driftwood. I have yet to persuade her that a tax roll could be kind.',[2,0],[1,1]],
   ['“Keep the water fit for a nursery.”','An iridescent cup','A film of lamp oil shines on the surface. “That cask was scrubbed three times. My youngest still pushed the cup away.”',
   'The lower market','At low tide, the fish steps drain straight into the cistern. No drinking water can safely pass through there.',
   'I drew this map with my mother. She made me walk the drains at every tide until I could smell the turn of the sea.',[0,1],[2,2],true],
   ['“The shore has a thirst of its own.”','A brass tally','The captains mark each household by the number of sailors in it. “Count that way and every widow gets an empty bowl.”',
   'The sentry gates','A double wall circles the navy pier. The guards accept only people who can show a service badge.',
   'When my wife died I handed her badge back to the fleet. They melted it down for a hinge before the tide went out.',[1,2],[0,0]]
  ],
  after:'On the third morning, a child runs across the quay with a cup held level in both hands. The first drink is for her grandmother.',
  loss:'By nightfall chains stretch across the spring. The first rain comes nine long days later.'
 },
 {
  title:'The winter anchorage',
  brief:'A northern gale has torn the roofs from Pel. Two hundred families need a winter berth. The harbors close at dusk and the fleet is already at sea.',
  articles:[
   ['Where do families stay?','In the sail lofts','In hill barracks','On moored ships'],
   ['What covers their keep?','A debt per family','A common fish levy','A winter work oath'],
   ['Who records arrivals?','The harbor guard','The shipping firms','The public scribes']
  ],
  people:[
   ['“Let them come ashore free.”','A worn wooden shoe','The sole is patched with a scrap of red uniform. “A long climb to the barracks would wear through that before the first bend.”',
   'The debtors’ coast','A family debt can follow a child between all three islands. Even the graveyards here mark what is still owed.',
   'My grandmother sold her wedding coat to settle a winter debt. She was seventy when she made the last payment.',[1,0],[0,1],true],
   ['“We need a true count.”','Two identical tickets','Each firm claims the same passenger and charges twice. “I would sooner hand our register to the gulls.”',
   'The frozen fields','Nothing grows here after the first frost. A compulsory winter job would mean sending whole families into the ice.',
   'I have a twin. For years the shipping firms insisted there was only one of us, until it suited them to charge two fares.',[2,1],[1,2]],
   ['“A berth must be safe after dark.”','A frayed mooring rope','“Three strands left. There is no ship in our fleet I would let my family sleep on through another gale.”',
   'The old guardhouse','Several families have crossed out the guardhouse. The guards seized their boats in the last evacuation.',
   'My first ship was a kitchen door. My brother and I sailed it out of a flooded house and all the way to the market.',[0,2],[2,0]]
  ],
  after:'The storm lasts four nights. On the fifth, two hundred families hang their wet coats in the sun, and the harbor turns every color of sailcloth.',
  loss:'The fleet spends the night in open water. Come morning the bay is thick with broken oars.'
 }
];

'use strict';
// Each answer changes the return route or adds an inheritance to every later generation.
const Worlds = [
  {
    name:'Saffron', habitat:'The singing clouds', years:42, signal:[0,2,1],
    witness:'The children born at launch are teaching their children how to climb.',
    species:'The Vowels', headline:'A throat the size of winter',
    contact:'A flock of warm fronts sings through your vents. It knows every lullaby aboard, except the last note. In the silence, a whole cloud holds out its tongue.',
    home:['Finish the lullaby','The note condenses into a key. A valley of breathable air will wait for you inside the storm.','The houses sway on a warm front. At bedtime the city folds its streets into a mouth and sings every child to sleep at once.'],
    gift:['Teach it to whisper','A small weather system slips into your nursery. It rains only when someone is lonely.','a pocket monsoon','The nursery rain has learned to knock before coming in.'],
    duet:['Sing through the hull','The storm learns your shape. It leaves a space in its body exactly the size of your ship.','You slot between two thunderheads. Once a year, the great lung exhales and the whole city sails around the world on a single breath.']
  },
  {
    name:'Tidelock', habitat:'The upside-down sea', years:68, signal:[2,1,2],
    witness:'The last person to have seen a blue whale leaves a drawing on a lunch tray.',
    species:'The Underneath', headline:'An ocean looking up',
    contact:'An ocean hangs over a dry seabed. The things that swim in it are holes. One presses against the water from inside. Its outline is a perfect human hand.',
    home:['Put a hand in the water','The hole holds on. It leads you to a dry bubble with twelve thousand beds and one spare.','The first houses hang from the ceiling of the ocean. Every night a different hole comes down to borrow the spare bed.'],
    gift:['Offer an empty bottle','A thumb-sized absence curls up inside. It eats the weight of everything it touches.','a weightless hole','The children walk a ton of soil to school on a piece of string.'],
    duet:['Turn the ship upside down','The ocean falls into your reflection. A second crew looks up from the glass and waves you home.','You land on the skin between two seas. The people below call you their reflections. Nobody can quite prove them wrong.']
  },
  {
    name:'Vesper', habitat:'The glass orchards', years:55, signal:[1,0,0],
    witness:'The old orchard keeper dies. For the first time, a tree is elected in her place.',
    species:'The Prisms', headline:'A fruit full of evenings',
    contact:'The trees here grow sunsets instead of leaves. A glass limb reaches through your telescope and drops a ripe red evening onto the bridge. It smells of toasted bread.',
    home:['Plant the last minute of day','A clear roof erupts over a field. In the glass, a thousand slow sunsets spell out your landing code.','Your homes grow in rings like living glass. At dinner, the youngest child cracks a sunset over the table and everybody gets a little more day.'],
    gift:['Bottle the smell of bread','You find the scent has bones. It builds itself a small, very warm nest beside the flour.','a tame hearth','The scent of bread now keeps watch beside every sickbed.'],
    duet:['Graft a star to a branch','A tiny sun takes root. You are invited back for its first eclipse.','The graft matures into a new star. You live inside the longest afternoon in the galaxy, picking whole summers by hand.']
  },
  {
    name:'Brindle', habitat:'A reef of minutes', years:61, signal:[1,2,0,1],
    witness:'Your clocks have outlived their makers. The crew celebrates two Tuesdays by mistake.',
    species:'The Later', headline:'A tide of second chances',
    contact:'A coral fan waves a minute before you arrive. Its polyps feed on things that almost happened. They beg for the accident that nearly ended your voyage.',
    home:['Relive the near miss','You watch the old collision unfold safely in the reef. A new island grows from the lives that did not end.','The town stands on one enormous lucky escape. Some evenings you can see other versions of the town through the pavement.'],
    gift:['Feed it a missed kiss','The reef blushes. A polyp climbs into the clock and saves a spare minute at the end of each day.','a spare minute','The crew has made the extra minute a public holiday, every day.'],
    duet:['Steer into yesterday','The reef catches your ghost ship. It plants both your shadows on the shore, side by side.','You live one day ahead of your shadows. Each morning you write them a note about the good things coming their way.']
  },
  {
    name:'Morrow', habitat:'The migrating hills', years:39, signal:[2,0,2,1],
    witness:'The crew invents a verb for homesickness felt on behalf of someone long dead.',
    species:'The Miles', headline:'Mountains on the move',
    contact:'A chain of red hills stands up. Each mountain is a single, ancient foot. The oldest has a stone in its shoe, a moon no bigger than your engine room.',
    home:['Lift out the little moon','The mountain kneels in relief. There is room on its back for a city and a very good view.','Your city walks to meet the spring. Grandparents tell children how, once, the horizon used to stay still.'],
    gift:['Make the moon a soft bed','You wrap it in moss. The grateful mountain gives you a pebble which always knows which way is down.','a faithful pebble','Even in free fall, every root now points toward the same little stone.'],
    duet:['Match the mountain’s stride','The hills recognize you as a distant relative. They leave a gap in their line for you.','You join the herd. Your landing gear grows toes long enough to feel an earthquake coming two summers away.']
  },
  {
    name:'Lichen', habitat:'A forest of eyes', years:77, signal:[0,1,2,2],
    witness:'An entire generation is born and buried without once seeing an open sky.',
    species:'The Witness', headline:'One long, green blink',
    contact:'Ten million eyes open on a mossy plain. They have been staring at the same star for centuries. If they blink together, they say, the star will get away.',
    home:['Stand watch for the night','Ten million eyelids close. Beneath them, you see a nest of houses meant for the next shift.','You take turns watching the star. The night it finally moves, the whole forest gasps, then settles down to watch another.'],
    gift:['Show them a photograph','The eyes study your frozen star. One climbs onto your mast to see what else a picture might keep.','a travelling eye','The eye has drawn the first portrait of you that includes the people inside.'],
    duet:['Wink at the star','It winks back. The plain shrieks with joy and marks a landing site in happy tears.','The star is shy. It visits only when everyone is asleep, so the houses are built with eyes on their roofs.']
  },
  {
    name:'Ochre', habitat:'The sleeping dunes', years:84, signal:[0,1,0,2,1],
    witness:'A new captain takes the chair. She knows Earth only as a word that rhymes with birth.',
    species:'The Grains', headline:'A desert comes aboard',
    contact:'A dune pours through your keyhole. Each grain is a sleeping animal. In one enormous shared dream they are trying to remember how to be a river.',
    home:['Dig them a riverbed','A ribbon of blue unrolls across the sand. The dune dreams you a harbor and ties it to a rock.','The river runs uphill in its sleep. You build light wooden boats and learn never to wake it while anyone is swimming.'],
    gift:['Lend them a tear','The grains wake, one by one. The smallest places a drop in your palm. It refuses to evaporate.','a stubborn drop','There is always one last sip left in the cup of anyone who is thirsty.'],
    duet:['Dream the river with them','You wake with a map of a delta tattooed under your paint. Every channel bears the name of a passenger.','At night the ship becomes a river. The people sail through your dreams and wake with damp shoes.']
  },
  {
    name:'Parallax', habitat:'The violet mirrors', years:58, signal:[1,2,2,0,1],
    witness:'A child asks for a photograph of the sky before it was full of stars.',
    species:'The Other Side', headline:'The light that came back',
    contact:'A mirror catches your beam. Something on the far side is slowly unscrewing your reflection, piece by piece. It points at your heart and makes a questioning shape.',
    home:['Show them the engine','The mirror opens. An entire workshop is waiting, with a workbench big enough for a ship.','In the workshop you help broken worlds mend their reflections. The first repair is a tiny blue planet with most of its oceans missing.'],
    gift:['Show them the orchard','They return a silver cutting. It grows a reflection for anything that has lost its own.','a mirror tree','The mirror tree has just grown a reflection of the moon that Earth once had.'],
    duet:['Ask to see their heart','Behind the mirror is a child holding a lantern. Behind the child, another mirror. They hold the door for you.','You live between the mirrors. There are infinitely many of you. Somehow there is still only one turn to do the dishes.']
  },
  {
    name:'Pale Bell', habitat:'The breathing ice', years:46, signal:[2,0,1,0,2],
    witness:'Your passengers vote to replace the word “passenger” with a word that means “seed”.',
    species:'The Hollow', headline:'A knock from under the ice',
    contact:'An iceberg presses its ear to your hull. Inside the ice, a million empty rooms are listening for footsteps. The rooms themselves are very young.',
    home:['Walk every corridor','The iceberg learns the rhythm of a human stride. It carves you a staircase down to a warm sea.','The corridors run to meet you when you come home. On cold mornings a room climbs into bed with the family it loves best.'],
    gift:['Offer a pair of boots','A newborn room totters out in them. It follows you aboard and slips in beside the kitchen.','a room on legs','There is always a quiet room nearby when someone needs to be alone.'],
    duet:['Teach the rooms to dance','The sea under the ice beats like a drum. A ballroom breaks loose and asks for your hand.','The city dances slowly beneath the ice. Every few decades the music stops, and everyone goes home to a different address.']
  }
];

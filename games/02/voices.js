/* Marginalia for the atlas. Reading a page never advances the world. */
(function (root) {
  "use strict";

  // A separate, stable choice for each subject. Old customs turn over slowly,
  // even in a world that has reached the end of the invention list.
  function key(w, subject, id) {
    let h = 2166136261;
    for (const c of w.seed + "|" + subject + "|" + id) {
      h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    }
    return (h ^ (h >>> 16)) >>> 0;
  }
  function pick(k, ...options) {
    const lines = options.filter(Boolean);
    return lines.length ? lines[k % lines.length] : "";
  }
  const century = (w, place) => Math.floor(((w.year || 1) - (place.founded || 1)) / 100);
  // The world era can be ahead of the country that owns this workshop.
  const age = n => Math.min(6, Math.floor((n?.tech || 0) / 3));

  const landscape = {
    River: {
      Timber: "Each raft has a little tree standing upright at the bow. A child on the bank can tell whose logs are coming by the leaves.",
      Grain: "The ferryman takes a pinch from each sack for the river. Ducks know the grain boats by the sound of the poles.",
      Ore: "River sand goes into shallow black bowls. In a good light the whole family can see which grains hold fast as the water turns.",
      Clay: "Potters pinch the rims of water cups into the shape of the bend where they dig their clay.",
      Salt: "The salt boats go under cover at the smell of rain. From the bank they look like a row of little moving hills."
    },
    Coast: {
      Timber: "A plank with a knot like an eye is saved for the bow. Boatbuilders say it helps the boat find its own beach.",
      Grain: "Fishers hang a ripe ear of grain above the tide line. When the kernels soften in the damp, it is time to bring the nets in.",
      Ore: "Children draw a line of dark ore sand across the beach and dare the incoming tide to carry it all away.",
      Clay: "The mark of a seaside potter is the scalloped edge of a shell pressed deep into the foot of a bowl.",
      Salt: "The salt pans turn pink at dusk. Courting couples walk the narrow banks to see how well they keep step."
    },
    Highlands: {
      Timber: "Roof beams travel downhill in winter. The woodcutters sing a long falling note to clear the path ahead.",
      Grain: "The warm side of a stone wall is precious ground. Gardeners tuck a little seed grain there against a late frost.",
      Ore: "A miner home from the heights knocks the dust from one boot at the door. The other carries the mountain inside for luck.",
      Clay: "Highland cups have a hollow for each thumb. Hands close around the hot clay until the drink is almost cold.",
      Salt: "Salt goes over the passes in little cakes with a hole in the middle, strung close together like beads."
    },
    Drylands: {
      Timber: "A woodcutter measures the noon shadow of a tree before taking an axe to it. Good shade has a price here too.",
      Grain: "Seed is kept in narrow bags that fit the curve of a sleeping back. Even a light sleeper can guard the next harvest.",
      Ore: "Prospectors rub a stone with a damp thumb to bring up its color. A mouthful of water can last a whole hillside.",
      Clay: "The finest water jars sweat through their sides. A cool patch on the palm is how a buyer judges the clay.",
      Salt: "At noon the salt is too bright to look at. The gatherers peer through slits cut in a strip of dark hide."
    },
    Woodland: {
      Timber: "At a wedding the families fit a joint in green wood. The tighter it pulls as it dries, the better the match.",
      Grain: "Sowers leave a crooked strip along the trees for the birds. A straight edge, they say, invites the forest to come closer.",
      Ore: "Ore carriers tie bells to the low branches above the path. Long before a face comes into view the trees begin to ring.",
      Clay: "A leaf pressed into wet clay gives a bowl its family mark. Children can lay the table by the veins alone.",
      Salt: "Gatherers pack mushrooms in salt under a weight of smooth wood. Open the crock in winter and the forest comes indoors."
    },
    Grassland: {
      Timber: "On the open grass a stack of timber makes a little lee. At midday the shade is full of sleeping dogs.",
      Grain: "A sheaf tied high on a pole is the local weather vane. The children know a change of wind by the sound of it.",
      Ore: "Grass grows back over the diggings. Searchers follow the bright little stones that ants carry up to the mouths of their nests.",
      Clay: "A twist of dry grass gives the water jar its rough waist. It sits snug against the hip on the long walk home.",
      Salt: "Herders know the way to the salt by the paths in the grass. Even a calf can lead the way on its second journey."
    }
  };

  // One entry per local age, from hearths to orbital flight.
  const workshop = {
    Timber: [
      "A carpenter listens with one ear against the trunk while an apprentice taps the far side. Hollow trees go to the drum makers.",
      "New bronze axes are tried on a hanging twig. A keen edge cuts it clean through without stirring the branch.",
      "For a keel the timber buyers want a tree with a long, easy bend. They call it a boat still standing up.",
      "Wood engravers leave a hairline of grain across the sea on a printed map. It serves nicely for a current.",
      "The sawmill whistle brings the bedding in from the line. In a little while the air will be sweet with flying dust.",
      "By electric light the veneer cutters match thin leaves of wood in pairs. Open a cupboard and the grain spreads like wings.",
      "Foresters pin up a picture from orbit beside each year’s tally. A pale tooth missing from the green shows where the axes went."
    ],
    Grain: [
      "The first handful of seed goes into a pocket sewn inside the coat. It is warm by the time the sower reaches the field.",
      "The bronze sickles come home wrapped in straw. At the door a little of the wrapping goes into the roof for luck.",
      "Grain dealers carry a sample in a hollow reed. A buyer rolls a few kernels under the tongue and listens for the crunch.",
      "Printers dust fresh ink with fine bran. Even the law books here have a faint smell of breakfast.",
      "At the steam mill a palm held to the floorboards tells the miller which stones are turning.",
      "Moths circle the electric lamps over the grain scales. A floury thumbprint on the glass marks the height of each new apprentice.",
      "From orbit the fields look like scraps of dyed cloth. Quilters wait for the harvest pictures before they choose their colors."
    ],
    Ore: [
      "Streak a lump of ore across pale stone and it gives away its color. Here a child’s sleeves are a fair guide to the hillside.",
      "Bronze workers keep a flat stone by the door. The little bright drops that miss the mold become eyes for toy animals.",
      "A merchant can buy ore by the basket or by the back. The second measure depends on who is doing the carrying.",
      "The mine plans unfold downwards. Below the neat little drawing of a roof the paper runs all the way to the floor.",
      "Miners warm their hands on the pipes from the steam pump. They can feel a change of shift coming through the iron.",
      "A miner cups a hand around an electric lamp to show a seam at its best. A buyer always asks to see it in daylight.",
      "The ore sorters call the lights in orbit their highest seam. On clear evenings they point it out to the children."
    ],
    Clay: [
      "Children press a knee into the clay bank and cup their hands around the hollow to make a little oven for the sun.",
      "Kiln hands set a small clay bird beside the jars. Its long thin tail bends in the heat and tells them when to draw the fire.",
      "Traveling potters carry their wares nested like onion skins. A loose fit can be heard halfway across the market.",
      "Printers lend worn blocks to the tile yards. The paths through town are full of words that begin under one foot and end under the other.",
      "Steam from the brickworks hangs in the lanes. On wash days the sheets come in smelling faintly of wet earth.",
      "The lamp makers prick holes in clay shades with a thorn. By evening each ceiling has a sky of its own.",
      "Potters paint the coastlines seen from orbit on the inside of a bowl. Soup covers the low islands first."
    ],
    Salt: [
      "The cook breaks a cake of salt over the guest’s open palm. Whatever sticks to the skin is theirs to carry home.",
      "Salt merchants rub their bronze weights bright each morning. The green that gathers in the grooves is called the sea’s handwriting.",
      "Salt for a long voyage is packed in waxed cloth. Sailors sew the empty squares into patches for their coats.",
      "The salt merchants keep their books high up under the rafters. Below, the damp curls a page as tight as a shaving.",
      "A thread hung in warm brine beside the engine grows a little white coat. Children bring their finest crystals to market.",
      "Under an electric lamp a salt crystal throws a tiny patch of light on the wall. A twist of the wrist makes it dance.",
      "Salt workers spread a dark cloth beside the whitest heaps and wonder how small a mark the surveyors can see from orbit."
    ]
  };

  const ruins = {
    Timber: "The beam sockets in the empty walls make good nests. At dusk a small head looks out from each dark square.",
    Grain: "Here and there an ear of grain stands up among the weeds. The thickest patch gives the shape of the old storehouse.",
    Ore: "A line of rust in the grass is the easiest way to follow the old path from the diggings.",
    Clay: "Rain brings the broken bowls to the surface. A thumb still fits the little hollow just below the rim.",
    Salt: "White crystals push through the foot of each wall. From a distance the empty lanes look edged with lace."
  };

  function shrine(cube, n, k) {
    if (cube.chapters?.orbit && n?.tech >= 18 && k % 2 === 0)
      return "Visitors hold a picture from orbit flat above their heads. A friend on the ground guides them until the corners line up with the Cube.";
    if (cube.chapters?.radio && n?.tech >= 16 && k % 3 === 0)
      return "At the noon silence a crowd leans close to the Cube. The loudest sound is the sea of little clicks as listeners turn their radios up.";
    if (cube.law === "school") return pick(k,
      "Pupils lay their cords side by side at the Cube. The frayed ends make a small, untidy fringe along the perfect edge.",
      "A child can challenge a merchant’s measure here. Both carry their cords to the Cube and the crowd makes room.",
      "At the school a wrong answer earns a walk to the Cube. On fine afternoons even the best pupils take the long way round.");
    if (cube.law === "temple") return pick(k,
      "The surveyors take off their shoes to measure the Cube. A grain of grit under a heel is enough to trouble a conscience.",
      "Petitioners bring the keepers a handful of soil from each end of a disputed field. The little heaps lie side by side in the Cube’s shadow.",
      "The keepers pour water down an edge of the Cube. At the foot of the stone each farmer wets a finger in the same thin stream.");
    return pick(k,
      "People lean close to the Cube and breathe on it. Children compete to see whose little cloud of mist lasts longest.",
      "To draw the Cube, local children blacken a flat stone with charcoal and rub away the sky.",
      "At noon the onlookers stand just clear of the Cube’s shadow. A late arrival can trace its shape by the toes of their shoes.");
  }

  function town(w, t) {
    const s = w?.sites?.[t?.id];
    if (!s || !t) return "";
    const host = w.cube?.site === t.id;
    if (t.fallen || !t.pop) return host
      ? "Pilgrims look for the Cube by following the worn ground. The path is still the busiest street in this empty town."
      : ruins[s.resource] || "";
    const n = w.nations?.[t.nation], k = key(w, "town", t.id) + century(w, t);
    if (t.scar >= w.year) return host
      ? "In the burnt fields a hand comes away black. Pilgrims turn their palms up beside the Cube to compare the two shades."
      : pick(k,
        "Each morning someone kneels at the edge of the scorch to look for green. Even a weed would be welcome news.",
        "Field hands wipe the ash from their shoes on a patch of clean straw. In the evenings the children look through it for seeds.",
        "The usual greeting in the blackened fields is a question asked with the palm held low and flat. Anything growing yet?");
    if (t.drought >= w.year) return pick(k,
      "A pebble rattling in the bottom of a water jar means the house is down to its last cup. Neighbors listen at the door.",
      "In the dry spell the wash water goes from the oldest hands to the smallest, then out to the roots of a favored plant.",
      "At the well the bucket goes down on a knotted rope. Each new knot brings the talk around it a little lower.");
    if (t.rain >= w.year) return pick(k,
      "Children run along the rim of the rain with one hand in the wet and the other in the sun.",
      "A bowl left on either side of the boundary makes a fine trick for visitors. By morning only one needs emptying.",
      "The best place to hear the rain is just outside the fields. You can sit in the dry and listen to a whole harvest drinking.");
    if (t.stress) return pick(k,
      "When grain runs short the cook serves with the smallest spoon in the house. It gives everyone the pleasure of a second helping.",
      "In lean weeks the bowls go round the table twice. On the way back each holds a little hot water to catch the last of the meal.",
      "Here a guest who comes in hungry asks for a place by the fire. The host knows to set the pot within reach.");
    if (host) return shrine(w.cube, n, k + age(n));
    if (t.migrants > 0) return pick(k,
      "Newcomers tie a scrap of cloth to the door where they sleep. Kin arriving late walk the lanes feeling for a familiar weave.",
      "The first question for new arrivals is how they like their bread. A cook can place a family by the answer.");
    if (t.unrest >= 30) return t.faith !== n?.faith
      ? "At public prayers the people in the back begin their own tune. The front row has to sing very loudly indeed."
      : "Speakers from the capital are given the stool with the short leg. It takes practice to make a long speech on it.";
    const front = w.routes?.some(r => {
      if (r.a !== t.id && r.b !== t.id) return false;
      const u = w.towns[r.a === t.id ? r.b : r.a];
      return u?.pop && w.relations?.some(b => b.war &&
        ((b.a === t.nation && b.b === u.nation) || (b.b === t.nation && b.a === u.nation)));
    });
    if (front) return pick(k,
      "On the frontier the best dogs are the quiet ones. A nose pointed down the road gives warning enough.",
      "While the fighting lasts, families keep their shoes under the bed with the toes pointing out.",
      "In the border lanes shutters close at a whistle. The last light to go is the one above the healer’s door.");
    if (w.cube && t.echo >= 8 && t.faith < 4) return pick(k,
      "The Cube is small enough to hide in a fist or large enough to roof a house, depending on which storyteller has the floor.",
      "At market a crowd gathers around a piece of folded bark. The traveler says the Cube looks just like this, only black.");
    if (w.cube && t.faith >= 4 && (t.echo < 64 || k % 4 === 0)) {
      return t.faith === 4 ? pick(k >>> 3,
        "In a house of the Six Faces a loaf is trimmed square before the blessing. The children wait for the corners.",
        "At prayer the faithful touch brow, heels, breast, back and both shoulders. For an instant the body has the shape of a shrine.")
        : pick(k >>> 3,
          "Followers of the Open Hand knot a public measure into the market rope. Even a stranger can check the width of a cloth.",
          "The Open Hand teaches sums in a circle on the ground. Anyone who spots a mistake steps in and takes the stick.");
    }
    // Alternate landscape and workshop notes between sites with the same
    // resource. A new settlement elsewhere cannot change an old site's turn.
    const peers = w.sites.slice(0, t.id).filter(u => u?.resource === s.resource);
    const localAge = age(n), turn = localAge + century(w, t);
    const detail = pick(key(w, "land", t.id) + Math.floor(turn / 2),
      landscape[s.biome]?.[s.resource], landscape[s.water]?.[s.resource]);
    return pick(key(w, "work", s.resource) + peers.length + turn, detail, workshop[s.resource]?.[localAge]);
  }

  const craft = {
    Weaver: [
      "A strand of the wearer’s hair goes into the first inch of cloth. The family says a coat made this way will always find its owner.",
      "“Leave room for the elbow.” In this house the same advice serves for weaving a sleeve and settling a quarrel.",
      "The youngest in the house chooses the thread for the hidden hem. A sober coat can be quite wild inside."
    ],
    Potter: [
      "A pot goes to market only if it rings true against a knuckle. The family keeps the dull ones for soup.",
      "A child learning to shape a cup sits with both hands inside the potter’s hands. There is a name for this first cup, the nest.",
      "Here the handle of a favorite cup is shaped around a sleeping hand. It takes a light touch and a very sound sleeper."
    ],
    Healer: [
      "Dried herbs hang from the rafters in order of scent. In the dark a hand brushes the bundles until the right one speaks.",
      "At a sickbed the first task is to learn the patient’s favorite tune. The household takes turns humming it through the long hours.",
      "The healer’s family can tell how a patient is mending by the requests that come down to the kitchen."
    ],
    Carver: [
      "When carving a face this family leaves the mouth until last. By then the wood usually has an opinion.",
      "The first curl off a new block goes behind the ear. The children compete to see whose will stay there until supper.",
      "“Turn the wood, spare the wrist.” The saying comes out whenever the family gets stuck on a difficult question."
    ],
    Miller: [
      "The household tests fine meal in the crease of a palm. The best flour makes the whole hand look years younger.",
      "Here a visitor can ask for a loaf by tracing a circle in the flour on the table. Small children draw with both arms.",
      "The family knows the hum of a millstone set just right. A change of note can bring everyone running from supper."
    ],
    Boatwright: [
      "A child’s first boat is a shaving curled at both ends. The hard part is getting a beetle to sit still in it.",
      "The family likes to sight along a new hull at dusk. With the grain gone from view, even a small kink stands out against the sky.",
      "“Ask the water.” It is the last word in a family argument over the curve of a bow."
    ],
    Herder: [
      "The children learn to whistle with a blade of grass. From a long way off the family can tell who is bringing the animals home.",
      "In this house a good dog has a place in the family song. The verse sounds remarkably like a bark.",
      "Here the smallest lamb gets a turn inside a warm coat. Everyone takes a turn at being the coat."
    ],
    Singer: [
      "At supper a tune goes round the table one breath at a time. The youngest is allowed to come in a little early.",
      "To learn a long song the family walks it, one verse to a bend in the path. A forgotten line calls for a walk.",
      "“Keep a little air for the cry at the end.” Even a lullaby in this house has a wild note tucked away in it."
    ],
    Gardener: [
      "The family saves seed in folded leaves. A child can tell what will grow by rubbing the little parcels between finger and thumb.",
      "Everyone here has a favorite weed. A small corner by the door is left to grow as it pleases.",
      "A line of handprints in the soil marks the spacing for seedlings. The smallest hands set out the onions."
    ],
    Smith: [
      "A clean patch of ash by the hearth serves for sketching a job. A customer in two minds can smooth it flat with a foot.",
      "The youngest in the house works the bellows to the beat of a song. The tune quickens when supper is near.",
      "“Wait for the color.” In this house it is good advice for a hot piece of metal and for a temper."
    ],
    Courier: [
      "The family gives directions in worn soles. A journey of half a shoe is an easy errand.",
      "Before a long walk the message is sung to a marching tune. The feet can often supply a word that slips the mind.",
      "There is a stool just inside the door for tying sandals. Sitting there for any other reason is an invitation to run an errand."
    ],
    Surveyor: [
      "On family walks the youngest counts the paces out and the eldest counts them home. The distance is a matter of lively debate.",
      "The measuring cord hangs well out of reach of small hands. Everyone knows how tempting it is to add a knot.",
      "“Look back from the other end.” The family likes a boundary that looks straight to both neighbors."
    ]
  };

  const speaker = {
    Inventive: [
      "The speaker likes a proposal small enough to build on the table. A few pebbles and a spoonful of water can settle a question of drainage.",
      "At home the best argument is a working model. The floor is a complicated place to cross in the dark."
    ],
    Restless: [
      "Petitioners learn to walk at a brisk pace. The speaker likes to hear both sides of a case on the way to see the ground.",
      "The speaker’s favorite seat faces the road. A traveler with dust on both shoulders stands a good chance of an invitation to supper."
    ],
    Devout: [
      "The speaker keeps a little silence between hearing a plea and giving an answer. A surprising number of people fill it with the truth.",
      "Before a difficult hearing the speaker washes both hands very slowly. At home the same ritual precedes a family quarrel."
    ],
    Generous: [
      "Petitions are heard over a shared meal. The speaker serves the shyest guest first and waits until the bowl is empty to ask why they came.",
      "A guest who admires something in this house is likely to carry it home. The family hides the good cups."
    ],
    Resolute: [
      "When the speaker settles a question, a palm comes down flat on the table. At home the children practice the sound.",
      "The speaker ties a knot for a promise and leaves the cord in plain sight. Even the youngest can ask what remains to be done."
    ],
    Diplomatic: [
      "The speaker asks each neighbor to tell the other’s side of the quarrel. Getting the voices right is a point of pride.",
      "At a tense supper the speaker puts the rivals side by side. Someone has to hold the bowl while the other scrapes it clean."
    ]
  };

  const cradle = [
    "A green twig hangs over the cradle. The family watches to see which opens first, a new leaf or a small fist.",
    "At bedtime a hand passes slowly in front of the lamp. The moving shadow is said to teach a child to recognize kin.",
    "The first gift to a baby is a shell. The Tidekeepers reckon the first smile a generous return.",
    "A white thread at the head of the cradle stirs with each breath. The family calls it the smallest wind.",
    "A little wooden cube hangs above the cradle. The family paints a different sleeping animal on each face.",
    "The family measures the baby with an open hand. Each visitor is invited to try and announce a different answer."
  ];
  const young = {
    Inventive: "The household keeps broken things in a basket within easy reach. Taking something apart counts as a lesson.",
    Restless: "A favorite game is to pack for a journey with only what will fit in a fist. The rules allow a pocket on wet days.",
    Devout: "The child likes to practice the grown folk’s solemn greetings on the household animals. Their replies cause great delight.",
    Generous: "At meals the child insists on dividing the last bite. The smallest pieces go on the windowsill for the birds.",
    Resolute: "The child practices tying a knot with eyes shut. A loose end is enough reason to start again.",
    Diplomatic: "When two children want the same toy, the young heir invents a game for three. The hardest part is explaining the rules."
  };
  const heirloom = {
    Speaker: "a smooth speaking stone", Weaver: "a little spindle", Potter: "a clay bead",
    Healer: "a twist of dried mint", Carver: "a curl of wood", Miller: "a tiny bag of meal",
    Boatwright: "a chip of keel wood", Herder: "a tuft of wool", Singer: "a hollow reed",
    Gardener: "a seed pod", Smith: "a cold cinder", Courier: "a sandal strap", Surveyor: "a knotted cord"
  };

  // A memorial uses only the person's own record. The old seat may have
  // changed hands, and even the next generation may have left the archive.
  function memorial(p) {
    if (p.role === "Exile" || p.site !== p.seat)
      return "For kin who die away from home, the family leaves a pair of footprints in soft earth. The toes point toward the old hearth.";
    const token = heirloom[p.career];
    if (!token) return "";
    switch (p.trait) {
      case "Inventive": return "To remember a clever pair of hands, the family passes around " + token + ". Each mourner suggests a new use for it.";
      case "Restless": return "In this house a traveler carries " + token + " in memory of the dead. It gives a restless spirit a share of the journey.";
      case "Devout": return "The family sets " + token + " beside the place of prayer. A touch of the fingers is enough to speak a name.";
      case "Generous": return "At the meal of remembrance " + token + " marks the place of honor. The first stranger at the door is invited to sit there.";
      case "Resolute": return "Here the family puts " + token + " in the palm of the mourner with the hardest task ahead. A little of the old resolve goes with it.";
      case "Diplomatic": return "To honor a peacemaker the family sets " + token + " between two empty bowls. Anyone with a grievance may take a seat.";
      default: return "";
    }
  }

  function person(w, p) {
    if (!w || !p) return "";
    if (p.died) return memorial(p);
    const k = key(w, p.trait, p.id);
    if (p.role === "Exile" || p.site !== p.seat) {
      const home = w.sites?.[p.seat]?.name;
      return pick(k,
        home && "At supper the family gives directions as if the door still opened onto the lanes of " + home + ". Even the youngest can find the way.",
        "The family keeps a little bundle tied and ready by the door. On feast days it serves as a cushion for the guest of honor.",
        "Each new room is measured in paces. The family sets the table as close as it can to its place in the old house.");
    }
    const years = w.year - p.born;
    if (p.role === "Heir") {
      if (years < 5) return cradle[p.faith] || "";
      if (years < 16) return young[p.trait] || "";
      if (p.child) return pick(k,
        "Between an elder and a child the heir has a voice for each. The family can tell who is in the room just by listening at the door.",
        "In this house a lesson goes down the generations in one sitting. The heir turns from watching a pair of hands to guiding a smaller pair.");
      if (p.career === "Speaker") return pick(k,
        "At home the heir practices giving a ruling while the family supplies objections. The best ones are saved for supper guests.",
        "The heir sits where the quietest voices can be heard. It is a good place to learn what people say when a speech runs long.");
    }
    if (p.role === "Speaker") {
      const t = w.towns?.[p.site], n = w.nations?.[t?.nation];
      const rules = t?.speaker === p.id && n?.capital === t?.id && !n?.fallen;
      const lines = speaker[p.trait];
      if (!lines) return "";
      if (rules && k % 3 === 0) return pick(k >>> 3,
        "The seal goes into a plain bowl at supper. Until the bowl is lifted, anyone in the household may interrupt the ruler.",
        "The family knows a long day of council by the crescent the seal leaves in the ruler’s palm.");
      return lines[k % lines.length];
    }
    const lines = craft[p.career];
    if (!lines) return "";
    // A parent and an adult apprentice can appear side by side in the inspector.
    return lines[(key(w, "house", p.line ?? p.id) + (p.generation || 1)) % lines.length];
  }

  const banner = {
    tree: "When the old banner is folded away, the branches of the tree are left showing. The family chest seems to have put out leaves.",
    star: "A corner of the folded banner shows a single point of the old star. Children like to guess how far the others reach.",
    sun: "The old sun banner is laid face up in the family chest. A shaft of morning light comes out with the linen.",
    moon: "Fold the cloth along the old moon and the two ends meet like the tips of a pair of horns.",
    wave: "A hand run under the cloth makes the old wave move again. It is a favorite trick in houses that keep the banner.",
    gem: "In a family chest the jewel on the old banner is apt to lose a facet in a fold. A careful hand can bring it back.",
    bird: "To air the old banner the family holds it by the corners. A little wind and the bird takes wing again.",
    leaf: "A scrap of cloth cut in the shape of the old leaf is enough to mark a keepsake from the lost country.",
    mountain: "A crease through the old mountain makes a valley. Spread the banner over a knee and the peak rises again.",
    eye: "The old eye is folded inward when the banner goes into a chest. The last council is allowed its sleep."
  };
  const emblem = {
    tree: "A branch of the council tree is stitched onto each messenger’s sleeve. Crossed arms make a thicket.",
    star: "A star marks the center of the council floor. A speaker may stand on any point so long as the middle stays clear.",
    sun: "On the council seal the sun has a crooked ray. A child can pick out a forgery by looking for too perfect a sunrise.",
    moon: "The moon on the national banner doubles as a cradle in nursery songs. The youngest citizens take a ride across the sky.",
    wave: "Envoys wear a band of blue waves inside the cuff. A formal greeting brings the tide in.",
    gem: "Children draw the jewel of state in the dust and divide it into facets. Each player guards a little triangle of ground.",
    bird: "To call a council to order the speaker imitates the bird on the banner. Some very grave faces go into the making of that whistle.",
    leaf: "A real leaf lies beside the council seal. The official mark looks rather plain next to all those fine veins.",
    mountain: "A petition starts at the foot of the mountain embroidered on the council cloth. A favorable hearing takes it nearer the snow.",
    eye: "The eye on the banner hangs just above the speaker’s shoulder. A petitioner has to choose which gaze to meet."
  };
  const stateFaith = [
    "At a hearing under the Elder Bough, the oldest witness holds a bare branch. Each younger voice in turn adds a leaf.",
    "Under the Lantern Rite a petitioner brings a wick to the council fire. A long grievance calls for a careful choice of thickness.",
    "The Tidekeepers send an empty basket with a gift of state. An envoy can tell the size of the return expected at a glance.",
    "Envoys of the High Winds wait for a breeze before making a promise. A still day is an excellent day to bargain.",
    "In the councils of the Six Faces, witnesses sit in pairs facing one another. Each is answerable for the words heard across the room.",
    "The Open Hand sets the public weights on the lowest council step. A child can reach them without asking leave."
  ];
  const council = {
    Inventive: "Anyone with a device to show the council is asked to bring it in pieces. The questions begin as soon as the parts come out.",
    Restless: "The council likes to hear from travelers before it hears from officials. Mud on the hem is an excellent introduction.",
    Devout: "A little time for prayer comes before each vote. Envoys learn to read the outcome in the way the benches empty afterward.",
    Generous: "A council meal is served from the door inward. By the time the dish reaches the seat of power the guests have eaten well.",
    Resolute: "An envoy here learns to ask for a pause before the final word. Once the seal touches clay the audience is over.",
    Diplomatic: "The council receives rival embassies through the same narrow door. Someone must offer the first courtesy."
  };
  const publicLife = [
    "A messenger carries a new law as a tune. A bad rhyme can hold up the business of government.",
    "The public measure is a bronze rod kept where the market opens. A dispute over a length of cloth soon draws an audience.",
    "At a meeting of merchants the first speaker names a home port. By the end of the introductions the room is a map of the sea.",
    "The official printer leaves a wide margin on proclamations. Readers have strong views about the uses of that space.",
    "A council session lasts from one shift whistle to the next. A speaker with a long grievance keeps a wary ear on the mill.",
    "Petitions can be heard by lamplight now. Under the bright electric bulbs, even the smallest figures in the accounts get a hearing.",
    "In the council chamber a picture taken from orbit lies under a sheet of glass. Delegates draw their borders on it with a damp finger."
  ];

  function nation(w, n) {
    if (!w || !n) return "";
    if (n.fallen) return banner[n.flag] || "";
    const k = key(w, "nation", n.id) + century(w, n);
    const relations = w.relations?.filter(r => r.a === n.id || r.b === n.id) || [];
    const war = relations.find(r => r.war);
    if (war) {
      const other = w.nations?.[war.a === n.id ? war.b : war.a]?.name;
      return pick(k + war.war,
        other && "At council the name of " + other + " is spoken softly. In the marching songs it has to carry to the back of the column.",
        "While the fighting lasts a runner may interrupt any speech. Even a squeak of leather in the doorway can still the room.",
        "In wartime a loaf for the road is baked with a hole in the middle. It rides on a belt and leaves both hands free.",
        "The families of those on the frontier keep a place by the fire for a messenger. A little news earns a long welcome.",
        n.tech >= 9 && "Printers leave a strip of blank paper under each dispatch from the front. By evening it is crowded with questions in different hands.");
    }
    if (n.truce >= w.year || relations.some(r => r.reason === "Peace treaty" && r.until >= w.year)) {
      return pick(k,
        "During the truce children play at guarding a border scratched in the dust. The toll is a good riddle.",
        "Under the peace the market scales are set astride the boundary. Each side can keep a close eye on its own pan.",
        "The truce has a tune with a very long last note. At public gatherings the singers take turns keeping it alive.");
    }
    const capital = w.towns?.[n.capital];
    const head = w.people?.[capital?.speaker];
    const rule = capital?.pop && capital.nation === n.id && head && !head.died ? council[head.trait] : "";
    if (n.faith >= 4 && w.towns?.some(t => t?.pop && t.nation === n.id && t.faith >= 4 && t.faith !== n.faith))
      return "The rival congregations agree on the length of the Cube’s edge. The speaker begins there whenever the room grows loud.";
    const era = age(n);
    // Rotate the broad account of the age among the banners, so a shared
    // invention does not give every council the same description.
    if (w.nations?.length && (key(w, "age", era) + century(w, n)) % w.nations.length === n.id)
      return publicLife[era];
    return pick(k + era, rule, stateFaith[n.faith], emblem[n.flag]);
  }

  root.Voices = { town, person, nation };
})(globalThis);

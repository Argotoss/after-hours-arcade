(function () {
  "use strict";

  const cast = [
    { id: "mott", name: "Una Mott", role: "Clerk of the Six Ports", port: "bell", initials: "UM",
      quote: "I record the vote. The shouting keeps quite well on its own." },
    { id: "tam", name: "Tam Foss", role: "Reeve of the salt pans", port: "salt", initials: "TF",
      quote: "A dry boot is a poor witness." },
    { id: "iria", name: "Iria Lann", role: "Dyers’ guildmistress", port: "jade", initials: "IL",
      quote: "A true red goes all the way through." },
    { id: "mara", name: "Mara Oss", role: "Bell founder", port: "cinder", initials: "MO",
      quote: "Every port knows my work in the dark." },
    { id: "paz", name: "Paz Amaro", role: "Spice factor", port: "rose", initials: "PA",
      quote: "Taste it first. You can quarrel after." },
    { id: "kit", name: "Kit Noll", role: "Night pilot", port: "veil", initials: "KN",
      quote: "I charge for the crossing. Your name travels free." },
    { id: "venn", name: "Lucan Venn", role: "Rival shipowner", port: "bell", initials: "LV",
      quote: "Of course the sea is free. Try getting ashore." }
  ];

  const ports = {
    bell: "Bellhaven", salt: "Saltmere", jade: "Jade Reach",
    cinder: "Cinder Quay", rose: "Rosethorn", veil: "Port Veil"
  };
  const delegates = { bell: "mott", salt: "tam", jade: "iria", cinder: "mara", rose: "paz", veil: "kit" };

  function pick(items, rng) {
    return items[Math.min(items.length - 1, Math.floor(rng() * items.length))];
  }

  function letter(id, from, title, body, choices) {
    return { id, from, title, body, choices };
  }

  function choice(label, effects, reply, hint = "") {
    return { label, hint, effects, reply };
  }

  function pledged(port, side, offer, flags) {
    const hint = {
      free: ports[port] + " pledges a free light.",
      venn: ports[port] + " pledges its vote to Venn.",
      open: "Free passage if " + ports[port] + " favors you."
    }[side];
    const effects = { ...offer.effects, flags: { ...flags, ["needleVote_" + port]: side } };
    if (effects.favor) effects.favor = { ...effects.favor };
    return choice(offer.label, effects, offer.reply, hint);
  }

  function invitation(rng) {
    const oil = rng() < 0.5;
    const opening = oil
      ? "I found half a merchantman on the Needle reef this morning. The other half owes me money. Give me the lightship lease next winter and a small toll buys a second watch."
      : "The keeper of the Needle light went over the rail last month. His widow brings me his boots every Monday. Give me the lightship lease next winter and a toll will pay pensions.";
    return letter(oil ? "needle-oil" : "needle-boots", "venn", oil ? "The price of a light" : "A pair of sea boots",
      opening + " Four of the six ports can keep passage free. Each unpledged port votes for a free light if it favors your house. Bellhaven is listening.",
      [
        pledged("bell", "free", oil
          ? choice("Supply the public watch", { gold: -50, renown: 3, favor: { bell: 1 } },
            "Your oil goes aboard at dawn. The night watch sends back a drawing of the reef, all teeth.")
          : choice("Start a keepers’ pension fund", { gold: -65, renown: 4, favor: { bell: 1 } },
            "The widow puts her own coin in first. She wants a seat on the board. I give her mine."),
        { needlePact: "public" }),
        pledged("bell", "venn", oil
          ? choice("Take Venn’s brokerage fee", { gold: 65, renown: -2, favor: { bell: -1 } },
            "A pleasure. I’ve had a second chair put in my counting room. Face the door when you sit.")
          : choice("Underwrite Venn’s pension plan", { gold: 45, favor: { veil: -1 } },
            "The widow keeps the boots. You keep the fee. The pilots would like to know who sets the toll."),
        { needlePact: "partner" }),
        pledged("bell", "open", oil
          ? choice("Read the wreck reports", { intel: 1, favor: { veil: 1 } },
            "The pilots have marked a dozen near misses in the margins. My own ship figures twice.")
          : choice("Hear the keepers out", { intel: 1, renown: 1 },
            "The keepers want a pension whoever wins. They send you a list of men who never made the rolls."),
        { needlePact: "witness" })
      ]);
  }

  // Each first decision opens a different letter from the other end of the trade.
  // Its three settlements can bind the second port or leave its vote to favor.
  function path(offer, title, body, free, venn, open) {
    return { offer, title, body, settlements: { free, venn, open } };
  }

  function settlement(label, effects, reply, memory) {
    return { label, effects, reply, memory };
  }

  const disputes = [
    {
      start: "salt", end: "cinder", title: "The Hen has lost her voice",
      body: "Our fog bell, the Hen, split at the lip. My boy won’t take his skiff out till she can call him home, and he knows the flats better than I do. Mara Oss can cast another. Venn offers his own bell if we ring for his packets first.",
      paths: {
        bronze: path(
          choice("Pay Mara for new bronze", { gold: -60, renown: 3, favor: { salt: 2 } },
            "Tam’s boy pushes off before the mould is cold. He says he can smell his way back for one night."),
          "Silver in the bronze",
          "The new Hen sings. Inside the old one I found spoon handles, each scratched with a salt cutter’s name. Their grandchildren want the metal back. Venn wants me to stamp it into toll tokens. Either way, I have a small furnace to keep going and a guild vote to cast.",
          settlement("Cast handbells for the skiffs", { gold: -30, renown: 3, favor: { cinder: 1 } },
            "Mara gives each bell a different pitch. The foundry votes to keep the water open.",
            "On foggy mornings the Hen is answered by forty chicks."),
          settlement("Stamp Venn’s tokens", { gold: 55, favor: { cinder: 2, salt: -1 } },
            "The first token bears a spoon on one face and a very small portrait of Venn on the other.",
            "Salt cutters wear the trial tokens on strings, with the spoon facing out."),
          settlement("Return the silver by weight", { renown: 2, favor: { salt: 1 } },
            "Three families claim the same spoon. Mara seats them all at one table.",
            "The first meal at the new salt hall is eaten with very old silver.")
        ),
        lock: path(
          choice("Give Venn first ring", { gold: 45, favor: { salt: -1, bell: 1 } },
            "A polished bell arrives with a lock on the rope. Tam’s boy takes to fishing from the steps."),
          "A lock on a rope",
          "Somebody sawed through the hasp on Venn’s bell. Lovely cut. One of my apprentices, I’d say. I can fit a lock that opens to a distress pull, or sell Venn a stronger hasp. My guild is waiting to see whose work we take before it votes.",
          settlement("Fit a distress release", { gold: -35, renown: 3, favor: { salt: 1 } },
            "A hard pull snaps a clay pin. Tam’s boy breaks three in practice. Mara bills the guild.",
            "Every child on the flats learns how hard to pull a bell rope."),
          settlement("Sell the stronger lock", { gold: 60, renown: -2, favor: { cinder: 1 } },
            "Venn gets his lock. The apprentices make a splendid living cutting spare keys.",
            "In Saltmere a spare bell key is a traditional wedding gift."),
          settlement("Find the apprentice a berth", { renown: 1, favor: { cinder: 1 } },
            "She sails before the foreman calls the roll. Her last act is to leave a file under the bell.",
            "The fleet’s finest locksmith learns her trade on a fog bell.")
        ),
        rails: path(
          choice("Rig two lengths of scrap rail", { renown: 1, favor: { salt: 1 } },
            "One rings high and the other low. Mara sends a note consisting of a single black thumbprint."),
          "An interval for sale",
          "I owe you an apology. In fog a pilot can steer between those two notes as neatly as between gateposts. I’ve cut a pair of tuning forks to match. Venn wants the pattern for his own buoys. The guild wants to know whether a man can own an interval.",
          settlement("Print the pattern on charts", { renown: 3, favor: { veil: 1, cinder: 1 } },
            "Mara signs every chart with a black thumbprint. This time it means approval.",
            "Pilots sing the two notes of Saltmere before a blind approach."),
          settlement("License the forks to Venn", { gold: 70, favor: { cinder: 2, veil: -1 } },
            "The guild gets a royalty on every pair. Venn tries to collect from a passing gull.",
            "A pair of forked marks appears beside Venn’s name on every new buoy."),
          settlement("Trade the forks for soundings", { gold: 20, intel: 1 },
            "The pilots pay in depths. One of their pencilled channels cuts straight across the mail route.",
            "The mail skiffs come home early enough for supper.")
        )
      }
    },
    {
      start: "cinder", end: "jade", title: "A sleeve for a crane",
      body: "My son Fen lost his hearing in a boiler burst. He’s drawn a way to signal a slipping load with silk sleeves on the cranes. Iria Lann could sew a trial set, if I could face her. I still owe her for my wedding coat. Fen is twenty-six.",
      paths: {
        coat: path(
          choice("Settle the old tailor’s bill", { gold: -45, renown: 2, favor: { cinder: 2, jade: 1 } },
            "Mara turns up at the fitting in the coat. It still fits if she stands very straight."),
          "A signal under water",
          "Mara’s account is square. The sleeves are flying. A diver on the riverbed noticed he could read Fen’s signals through the water. My dyers fancy a set for the rescue pier. Venn will pay for them if the guild backs his toll. Would you make us a better offer?",
          settlement("Equip the rescue pier", { gold: -40, renown: 4, favor: { jade: 1 } },
            "Fen adds a signal for safe to surface. The divers are especially fond of that one.",
            "A flash of green silk brings the river divers home."),
          settlement("Let Venn cover the cost", { gold: 25, favor: { jade: 1, bell: 1 } },
            "Venn pays in full. Iria cuts his monogram off the sleeves and sends it back as a pocket square.",
            "The rescue pier flies Venn’s colors, though no one can find his initials."),
          settlement("Ask the divers to teach", { renown: 1, intel: 1, favor: { veil: 1 } },
            "They earn the silk by giving lessons. Iria spends the first one holding her breath.",
            "The dyers and the divers share a language of their own.")
        ),
        rights: path(
          choice("Sell the design for an advance", { gold: 60, favor: { cinder: -1, bell: 1 } },
            "Venn pays for the drawing. Fen keeps the scrap it was drawn on. Neither thinks the other got much."),
          "The missing signal",
          "Venn bought Fen’s whole vocabulary except the sign for stop. Fen drew that on the back of the paper. Now both men want my looms. I can finish the job for Venn, or I can weave a thousand little red fists and give them to the crane crews.",
          settlement("Put a fist in every pocket", { gold: -25, renown: 3, favor: { cinder: 2 } },
            "The first crew to halt a lift finds a broken link. Nobody docks their pay.",
            "One small red fist can stop the biggest crane in Cinder Quay."),
          settlement("Sell Venn the last signal", { gold: 50, renown: -1, favor: { jade: 2 } },
            "Fen gets his name on the label. Iria gets a winter’s work for the whole street.",
            "Fen’s name travels farther than he does, stitched into every crane sleeve."),
          settlement("Swap the rights for lessons", { renown: 1, favor: { jade: 1 } },
            "Venn’s foremen learn from Fen. The first lesson takes place in perfect silence.",
            "Bellhaven’s foremen greet each other with their hands.")
        ),
        linen: path(
          choice("Cut up the inn’s old sheets", { intel: 1, favor: { cinder: 1 } },
            "The sleeves snag on every pulley. Fen sits on the roof all night with a pair of shears."),
          "A bite out of the moon",
          "Your dreadful sheets taught us something. Fen cut a crescent out of one sleeve. A man on the ground can read that shape against the moon when every color looks black. The night pilots want a set. Venn wants the night pilots. I have six looms to spare.",
          settlement("Give the pilots the first run", { renown: 2, favor: { veil: 2 } },
            "The pilots pay in passage for the weavers. Iria takes her first holiday in nine years.",
            "On clear nights the port flies a whole calendar of silk moons."),
          settlement("Take Venn’s winter order", { gold: 45, favor: { jade: 2, veil: -1 } },
            "The order fills six looms. A seventh starts up in Iria’s kitchen after dark.",
            "The night shift at Jade Reach smells faintly of Iria’s onion broth."),
          settlement("Exchange patterns with Fen", { intel: 2, favor: { cinder: 1 } },
            "His new sketches include one for mind your head. Iria pins it over her kitchen door.",
            "A silk warning hangs above every low lintel in the loom quarter.")
        )
      }
    },
    {
      start: "jade", end: "rose", title: "The missing red",
      body: "Paz borrowed my mother’s book of dyes. I have it back, minus the page for shipwreck red. Now her saffron comes in little red silk bags that stay bright a year at sea. We drew lots for that book. I won. See what she’ll take for the page.",
      paths: {
        bought: path(
          choice("Buy back the recipe", { gold: -50, favor: { jade: 2, rose: 1 } },
            "Paz sends a sheet of paper that smells of oranges. Iria holds it to the light and goes very quiet."),
          "Two mothers",
          "Put the page over steam. See a second hand under the first? My mother’s. Iria’s mother made the red. Mine learned to fix it. Venn will buy both names to keep his lightship flags bright all winter. My spice court will vote with the buyer.",
          settlement("Print both names on every bolt", { gold: -25, renown: 3, favor: { jade: 1, rose: 1 } },
            "The two daughters spend a morning choosing type. Neither name is a hair taller than the other.",
            "Shipwreck red is sold under two mothers’ names."),
          settlement("Give Venn the winter rights", { gold: 65, favor: { rose: 1, jade: -1 } },
            "The first flag is so bright that three ships mistake it for a fire. Venn orders another dozen.",
            "Winter flags keep their color long after their owners change."),
          settlement("Divide the recipe at the fold", { intel: 1, renown: 1 },
            "Iria keeps the dye, Paz the fixative. They will have to dine together twice a year.",
            "Two old rivals set a regular table for two on dyeing day.")
        ),
        thief: path(
          choice("Send a thief after the page", { intel: -1, favor: { jade: 2, rose: -1 } },
            "Your thief delivers three recipes and a lunch bill. All three are in the same hand."),
          "An excellent lunch",
          "Your thief likes oysters. We got on. Of the three recipes I let her take, one makes red, one makes pink, and one eats a hole in a sail. Venn bids for the true one and my vote. How badly do you want to know which is which?",
          settlement("Try all three on Venn’s offer", { renown: 2, favor: { rose: 1 } },
            "The paper turns pink, then red, then acquires a handsome hole. Paz laughs herself into your camp.",
            "Paz keeps a letter with a perfect round hole above her till."),
          settlement("Collect a finder’s fee", { gold: 55, favor: { rose: 2, jade: -1 } },
            "Venn gets the red. Iria gets a sample of the pink and immediately invents a fashion for it.",
            "A soft pink called Thief’s Blush takes the capital by storm."),
          settlement("Buy the thief a second lunch", { gold: -20, intel: 2, favor: { jade: 1 } },
            "She brings home the right recipe this time, written on the inside of an oyster shell.",
            "The most valuable shell in Jade Reach lives in a locked drawer.")
        ),
        court: path(
          choice("Take it to the spice court", { renown: 2, favor: { rose: 1 } },
            "The court summons both women, the book and the man who cut the lots. He is ninety-three."),
          "A ruling in the margins",
          "The court gave Iria the page, me the margins. The trick that stops the red running sits astride the line. I tried folding the paper, but even my lawyer laughed. Venn wants to rent the entire book. What do you think I should tell the court?",
          settlement("Bind it into the public atlas", { gold: -35, renown: 4, favor: { rose: 1 } },
            "The bench orders a copy for each port. The old man draws lots again, this time for the first copy.",
            "Every harbor atlas has a page stained shipwreck red."),
          settlement("Rent Venn the book", { gold: 75, favor: { jade: -1 } },
            "Venn signs for every page. The spice court sends him a separate bill for the margins.",
            "The spice court starts charging rent on the edges of maps."),
          settlement("Have the old man arbitrate", { renown: 1, favor: { jade: 1, rose: 1 } },
            "He tears the page in half and gives each woman the other half. They know what he means.",
            "On market days the two halves of the recipe meet at a shared stall.")
        )
      }
    },
    {
      start: "rose", end: "veil", title: "The sea ties a fine knot",
      body: "Forty-one casks of my best cloves washed up in Port Veil, all sealed. The captain swears he threw them over to lighten ship for a rescue. Kit Noll says the sea tied each cask to a neat little float. I insured the voyage. Lend me your nose.",
      paths: {
        claim: path(
          choice("Advance the rescue money", { gold: -55, renown: 3, favor: { rose: 1, veil: 1 } },
            "The captain spends every coin at a cobbler’s shop. Paz encloses the receipt, folded into a little shoe."),
          "Forty-one pairs of shoes",
          "Forty-two people came ashore off that wreck. Forty-one got shoes. The last, a cobbler, went barefoot into my loft. He tied the floats so he could claim the cloves for salvage. Venn offers him a shop if our pilots vote for the lease. I’ve a spare room downstairs.",
          settlement("Fit out Kit’s spare room", { gold: -30, renown: 2, favor: { veil: 2 } },
            "The cobbler pays rent in repairs. Kit takes a much longer stride down the quay.",
            "Pilots in Port Veil keep their boots half a lifetime."),
          settlement("Take Venn’s shop and a cut", { gold: 40, favor: { bell: 1 } },
            "Venn gets the pilots’ seal. The cobbler gets a brass sign and, at last, a pair of shoes.",
            "A brass boot swings above the door of Venn’s old counting room."),
          settlement("Auction a cask for his tools", { gold: 20, intel: 1, favor: { rose: 1 } },
            "Paz buys back her own cloves. By the end of the auction she knows who bid against her and why.",
            "The cobbler keeps his awls in a little box scented with cloves.")
        ),
        salvage: path(
          choice("Sell the salvage rights to Venn", { gold: 50, favor: { rose: 1, veil: -1 } },
            "Venn sends a man with a notebook to count the floats. He counts them twice and sends for a boat."),
          "The forty-second float",
          "There’s an empty float out there. Venn says it proves a cask is missing. I say he should read the name cut into it. That’s a grave marker for the sailor who went back with the rope. His mother is on the quay. Venn’s man has a saw.",
          settlement("Put the pilots around the marker", { renown: 2, favor: { veil: 1 } },
            "They raft up in a ring. The saw goes back in its case. Kit takes the first watch.",
            "Ships round a single empty float with their colors dipped."),
          settlement("Make Venn buy a proper beacon", { intel: -1, renown: 2, favor: { veil: 1, bell: 1 } },
            "His man comes back with a lantern. The mother cuts the name herself and the pilots give Venn their seal.",
            "The harbor’s smallest beacon bears a deckhand’s name."),
          settlement("Buy the float back quietly", { gold: -35, renown: 2, favor: { rose: 1 } },
            "You pay the price of a cask. The mother takes the marker home and hangs it over her garden gate.",
            "On windy days a sea float knocks against a garden gate inland.")
        ),
        diver: path(
          choice("Send a diver under the floats", { favor: { rose: 1, veil: 1 } },
            "She comes up with a length of rope and a child’s mitten. Paz withdraws the accusation before lunch."),
          "A ladder laid flat",
          "Your diver found a lifeline running under the casks, a handhold every arm’s length. Forty-two people got ashore on that floating ladder. I’d like one on every pilot boat. Venn offers to supply the rope if we back his toll. He drives a tidy bargain for a dry man.",
          settlement("Teach the knot on every quay", { gold: -25, renown: 4, favor: { veil: 1 } },
            "Kit’s pupils start with empty bottles. By nightfall the harbor looks like a chandelier laid on its side.",
            "Children learn the ladder knot before they learn to swim."),
          settlement("Accept a winter’s worth of rope", { gold: 35, favor: { veil: 2 } },
            "The rope is excellent. Kit tests the first ladder by making Venn walk it in his good shoes.",
            "Venn’s rope hauls three winter crews out of the surf."),
          settlement("Sell the design to insurers", { gold: 45, intel: 1, favor: { rose: 1 } },
            "Paz insists on a discount for every ship that carries one. The underwriters reach for their pencils.",
            "A coil of knotted rope earns a discount at the spice exchange.")
        )
      }
    },
    {
      start: "veil", end: "salt", title: "What sort of cargo are we?",
      body: "My sister picked a poor night to come home. Saltmere needs hands, but it keeps a list of the eight who led last year’s strike. I have all eight asleep under my sail. Tam Foss gets my manifest at dawn. My sister taught me to steer. I’d like to return the favor.",
      paths: {
        bond: path(
          choice("Stand bond for all eight", { gold: -70, renown: 4, favor: { veil: 2 } },
            "Kit writes every name in full. His sister goes first down the plank, carrying her good shoes."),
          "A road paved with rakes",
          "Your bond kept the bailiff civil. Then the old cutters laid their rakes across the road. They stayed through the strike and want their back pay too. Venn will hire them to guard his oil in exchange for our seal. Kit’s sister has a suggestion involving my own wages.",
          settlement("Match Tam’s share of back pay", { gold: -40, renown: 3, favor: { salt: 2 } },
            "Tam puts his purse on the road. The rakes lift one at a time, like oars coming out of water.",
            "The pan reeve draws the same wage as his newest cutter."),
          settlement("Arrange guard posts with Venn", { gold: 40, favor: { salt: 1, bell: 1 } },
            "The old cutters choose their own hours. By a curious coincidence they all choose the same ones.",
            "The oil sheds of Saltmere are exceptionally well guarded at noon."),
          settlement("Let the two crews bargain", { renown: 2, favor: { salt: 1, veil: 1 } },
            "They settle on a share of the next harvest. Tam is allowed to keep his wages and make the tea.",
            "Every cutter takes home a little salt in a blue paper cone.")
        ),
        sacks: path(
          choice("List eight sacks of salt", { intel: -1, renown: 1, favor: { veil: 2, salt: -1 } },
            "The customs man pokes one sack. It calls him by his childhood nickname. He waves the boat through."),
          "Salt that sings",
          "Eight extra sacks on my books and eight new voices in the work song. The weighmaster says the lot must be sold by Friday. Venn will buy them empty if Saltmere votes his way. I could fill them with my own salt, if somebody can mislay the weighing slips.",
          settlement("Lose the slips in the brine", { intel: -1, favor: { salt: 2, veil: 1 } },
            "The ink lasts half a minute. Tam’s salt makes the weight. The new verse lasts a good deal longer.",
            "There’s a verse in the pan song about eight sacks that walked away."),
          settlement("Let Venn buy eight empty sacks", { gold: 50, favor: { bell: 1, salt: -1 } },
            "Venn takes delivery in person. He has never paid so much for air and asks for a very detailed receipt.",
            "Venn frames the receipt for eight sacks of Saltmere air."),
          settlement("Correct the manifest in public", { renown: 2, favor: { salt: 1 } },
            "Kit’s sister signs her name across the old list. The cutters line up behind her until the bailiff leaves.",
            "Eight signatures fill the space once reserved for cargo weight.")
        ),
        papers: path(
          choice("Get them papers from House Venn", { gold: 25, favor: { bell: 1 } },
            "Eight new oil porters step ashore. Kit’s sister reads the small print twice and asks for a pencil."),
          "The small print",
          "Kit’s sister found a curious clause in the papers you arranged. Venn must pay his porters for every hour they wait for oil. The first cask is due in winter. I have eight people sitting on a wall earning more than I do. Venn is suddenly keen to talk.",
          settlement("Trade the wages for free papers", { renown: 3, favor: { salt: 1, veil: 1 } },
            "Venn tears up the contracts. The eight keep their papers and the cutters keep their vote for open water.",
            "The best seats on the salt wall are known as the counting house."),
          settlement("Collect wages and promise the vote", { gold: 55, favor: { salt: 2, veil: -1 } },
            "Everyone gets a share. Kit’s sister spends hers on a cushion and goes back to the wall.",
            "A row of eight bright cushions faces the empty oil berth."),
          settlement("Read the clause to every porter", { intel: 1, renown: 2, favor: { bell: -1 } },
            "By noon there isn’t a free stretch of wall in Saltmere. Tam sends for a chair.",
            "Porters carry a pencil behind one ear in honor of Kit’s sister.")
        )
      }
    }
  ];

  function requestId(dispute) {
    return "needle-ask-" + dispute.start;
  }

  function answerId(dispute) {
    return "needle-answer-" + dispute.start;
  }

  function request(dispute) {
    const offers = Object.entries(dispute.paths).map(([key, branch]) => {
      const { label, effects, reply } = branch.offer;
      return choice(label, {
        ...effects, favor: { ...effects.favor }, flags: { ["needlePath_" + dispute.start]: key }
      }, reply);
    });
    return letter(requestId(dispute), delegates[dispute.start], dispute.title, dispute.body, offers);
  }

  function answer(dispute, s) {
    const flags = s.flags || {};
    const branch = dispute.paths[flags["needlePath_" + dispute.start]];
    const choices = Object.entries(branch.settlements).map(([side, offer]) =>
      pledged(dispute.end, side, offer, { ["needleMemory_" + dispute.start]: offer.memory })
    );
    let body = branch.body;
    if (s.turn === 14) {
      const others = countVotes(s).free.filter(id => id !== dispute.end).length;
      if (others === 3) body += " Mott counts three other ports for free passage. We could be the fourth.";
      else if (others > 3) body += " Mott says a free light leads for now, even without us.";
      else body += " Mott says even with our seal, free passage still needs friends.";
    }
    return letter(answerId(dispute), delegates[dispute.end], branch.title, body, choices);
  }

  function selectDispute(started, rng) {
    // These five routes form a ring. Favoring new faces covers all five ports
    // in three draws, in a different combination and order each season.
    const visited = new Set();
    for (const dispute of started) {
      visited.add(dispute.start);
      visited.add(dispute.end);
    }
    const remaining = disputes.filter(d => !started.includes(d));
    const overlap = d => Number(visited.has(d.start)) + Number(visited.has(d.end));
    const best = Math.min(...remaining.map(overlap));
    return pick(remaining.filter(d => overlap(d) === best), rng);
  }

  function portList(ids) {
    const names = ids.map(id => ports[id]);
    if (names.length < 2) return names[0] || "no port";
    return names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
  }

  function countVotes(s) {
    const flags = s.flags || {};
    const favor = s.favor || {};
    const free = [];
    const venn = [];
    const unpledged = [];
    for (const id of Object.keys(ports)) {
      const side = flags["needleVote_" + id];
      const open = side !== "free" && side !== "venn";
      if (open) unpledged.push(id);
      if (side === "free" || (open && favor[id] > 0)) free.push(id);
      else venn.push(id);
    }
    return { free, venn, unpledged };
  }

  function ballot(s) {
    const { free, venn, unpledged } = countVotes(s);
    const favor = s.favor || {};
    // Only an unpledged delegation may cross the floor. Pick the one with
    // the weakest preference, and freeze the outcome before later trades.
    const count = free.length;
    const publicWins = count >= 4;
    const winning = publicWins ? free : venn;
    const movable = unpledged.filter(id => winning.includes(id));
    movable.sort((a, b) => Math.abs(favor[a] || 0) - Math.abs(favor[b] || 0));
    const swing = (count === 3 || count === 4) && movable[0];
    const roll = [
      s.renown >= 40
        ? "Your admirers have packed the gallery. Four seals keep the Needle light free next winter."
        : "I’ve locked the doors. Four seals keep the Needle light free next winter.",
      free.length ? "For free passage we have " + portList(free) + "." : "No one has signed for free passage.",
      venn.length ? "Venn has " + portList(venn) + "." : "Venn has an empty sheet."
    ];
    if (swing) {
      roll.push(publicWins
        ? ports[swing] + " left its proxy with you. Venn has sent up a purse for it."
        : ports[swing] + " will change sides if you cover a winter watch. Otherwise the tie gives Venn his lease.");
    } else {
      roll.push(publicWins ? "The light stays free. Venn has asked to borrow my handkerchief."
        : "The lease goes to Venn. I have asked him to stop whistling.");
    }

    function vote(label, act, total, effects, reply) {
      const result = total >= 4 ? "free" : "venn";
      const record = { needleCharter: result, needleCount: total, needleAct: act };
      if (swing && total !== count) {
        record.needleSwing = swing;
        record["needleVote_" + swing] = result;
      }
      return choice(label, { ...effects, flags: record }, reply,
        result === "free" ? "Passage stays free next winter." : "House Venn wins the winter lease.");
    }

    const choices = [
      vote("Enter the votes as cast", "record", count, { renown: 3, intel: 1 },
        publicWins ? "Mott sands the page. A great cheer goes up outside. Somebody has been reading through the skylight."
          : "Venn signs very slowly. Mott checks his arithmetic before she hands him the lightship keys."),
      publicWins
        ? vote("Endow the keepers’ pensions", "pensions", count, { gold: -70, renown: 6, favor: { bell: 2 } },
          "Mott makes the pension a charge on the oil fund. Every keeper in the gallery stands up.")
        : vote("Reserve free rescue crossings", "mercy", count, { gold: -55, renown: 5, favor: { veil: 2 } },
          "Mott writes the exemption into the lease. Kit asks for a very broad definition of rescue.")
    ];
    if (swing && publicWins) {
      choices.push(vote("Sell the deciding proxy", "sold", 3, { gold: 90, renown: -5, favor: { [swing]: -2 } },
        ports[swing] + " crosses the floor. Three seals apiece. Venn takes the lease and leaves the purse under your chair."));
    } else if (swing) {
      choices.push(vote("Fund the deciding watch", "watch", 4, { gold: -75, renown: 5, favor: { [swing]: 2 } },
        ports[swing] + " crosses the floor. Four for a free light. Mott gives you the spare key on a piece of tarred string."));
    } else {
      choices.push(vote("Sell advance word of the vote", "tip", count, { gold: 45, renown: -2, favor: { bell: -1 } },
        "A boy drops a folded slip from the gallery. The brokers know the result before the doors open."));
    }
    return letter("needle-ballot", "mott", "Six seals and a locked door", roll.join(" "), choices);
  }

  function closing(label, effects, reply, line) {
    return choice(label, { ...effects, flags: { needleEnding: line } }, reply);
  }

  function lastLetter(s) {
    const flags = s.flags || {};
    const { needlePact: pact, needleAct: act, needleCharter: result } = flags;
    const swing = ports[flags.needleSwing];
    if (result === "free") {
      if (pact === "partner") {
        return letter("needle-receipt", "venn", "Your signature, enclosed",
          "Bellhaven kept its word. The others have cost me the lease. I still have your receipt for that fee, and the public watch still needs an oil supplier. Give me the winter order and I’ll use this handsome piece of paper to light my stove.",
          [
            closing("Return the fee with interest", { gold: -75, renown: 5, favor: { bell: 1 } },
              "Venn returns the receipt in a clean envelope. He has crossed out the word partner.",
              "Venn keeps your last payment in a drawer marked Expensive Lessons."),
            closing("Give Venn the oil order", { gold: 45, renown: -2, favor: { bell: 1 } },
              "The stove draws well. So do the new lamps. Venn sends a sample of each grade of oil.",
              "Venn loses the lightship and supplies every drop it burns."),
            closing("Publish the receipt yourself", { renown: 1, favor: { veil: 1 } },
              "The printer sets your name in large type. He sets Venn’s a little larger.",
              "The winter papers print both your names on the same line.")
          ]);
      }
      if (act === "watch" && swing) {
        return letter("needle-key", delegates[flags.needleSwing], "The spare key",
          "Your money put our seal on the winning sheet. Now " + swing + " must name the first watch. We have an old hand who knows the reef by ear and a young one who can repair a lens at sea. They’re married. Each says the other should go.",
          [
            closing("Pay for a double watch", { gold: -60, renown: 5, favor: { [flags.needleSwing]: 1 } },
              "They sign together, then spend ten minutes arguing over the better bunk.",
              "Two wedding rings hang from one hook beside the lamp."),
            closing("Choose the old hand", { renown: 2, favor: { veil: 2 } },
              "The first log entry is a drawing of the reef with a different note above every tooth.",
              "The new winter chart can be sung from end to end."),
            closing("Choose the lens maker", { gold: 35, favor: { cinder: 1 } },
              "A repaired lens saves half the cost of a new one. The balance comes back in your key pouch.",
              "The old lens throws a clear beam all the way to the flats.")
          ]);
      }
      if (act === "pensions" || (s.seen || []).includes("needle-boots")) {
        return letter("needle-widow", "mott", "A place at the table",
          "The lightkeeper’s widow has brought the sea boots to my office. She has filled them with applications from the families of men who tended lights without ever getting on the rolls. The ink is wet. I can make room in the ledger if you can find a witness.",
          [
            closing("Bring the old watch to testify", { intel: -1, renown: 4, favor: { bell: 1 } },
              "The men arrive in their Sunday coats. Mott sends out for another bottle of ink.",
              "The winter rolls give a name to every hand that tended the light."),
            closing("Take the widow at her word", { renown: 2, favor: { veil: 1 } },
              "She signs with a steady hand. The boots go home empty for the first time in months.",
              "Two sea boots bloom with winter crocuses on a widow’s sill."),
            closing("Sell the letters to the papers", { gold: 55, renown: -1, favor: { bell: -1 } },
              "The editor pays by the line. The applications take up all of page one.",
              "A list of forgotten keepers hangs in every harbor tavern.")
          ]);
      }
      const passage = s.delivered > 0
        ? "One of your own cargo crews is waiting off the reef to see it."
        : "A dozen captains have hove to off the reef to see it.";
      return letter("needle-first-light", "kit", "The first match",
        "Six ports have sent six people to strike the first match. The lamp has one wick. " + passage +
        " My solution involves a length of fuse, a saucer of rum and a little discretion. Or you could just name someone.",
        [
          closing("Trust Kit with the fuse", { renown: 3, favor: { veil: 1 } },
            "Six flames run together. Kit loses one eyebrow and receives six written apologies.",
            "Every winter the pilots light six little fuses from six little boats."),
          closing("Auction the honor to Venn", { gold: 65, renown: -2 },
            "Venn strikes the match. For one quiet minute he has the lightship all to himself.",
            "Venn tells his grandchildren he opened the sea for free."),
          closing("Send an apprentice up", { gold: -30, renown: 4, favor: { jade: 1, cinder: 1 } },
            "The youngest apprentice lights the lamp. The others spend your purse on an excellent supper.",
            "The youngest hand aboard gets to light the winter lamp.")
        ]);
    }
    if (result !== "venn") return null;
    if (act === "sold" && swing) {
      return letter("needle-proxy", "mott", "A purse under a chair",
        "The delegate from " + swing + " has asked me to account for a missing vote. I can show the proxy, the entry in the ledger and a small dent in my floor where a heavy purse fell. I have left a line for your explanation.",
        [
          closing("Return the purse to the port", { gold: -90, renown: 5, favor: { [flags.needleSwing]: 2 } },
            "Mott enters the repayment in full. The lease stands. The delegate offers a hand across the desk.",
            swing + " spends the returned purse on a boat named Second Thoughts."),
          closing("Sign the entry in full", { renown: 1 },
            "There is a long silence. Mott blots the page and leaves the book where everyone can read it.",
            "The cost of a deciding vote is a matter of public record."),
          closing("Have Venn buy the ledger", { gold: 35, renown: -3, favor: { bell: -1 } },
            "Venn leaves with a very handsome volume. Mott takes the duplicate home under her coat.",
            "A second copy of the vote sleeps under Una Mott’s pillow.")
        ]);
    }
    if (pact === "public") {
      const gift = (s.seen || []).includes("needle-boots") ? "the pension fund" : "your gift of lamp oil";
      return letter("needle-trust", "mott", "An awkward balance",
        "You backed a free light. Venn has the keys, but " + gift + " still belongs to the public watch. I have his bid for what remains and a rival offer from the pilots. Their envelope contains a button and an invitation to dinner.",
        [
          closing("Dine with the pilots", { renown: 3, favor: { veil: 2 } },
            "Over stew the pilots agree to keep a second lamp on the headland. The button goes on Kit’s coat.",
            "A small light on the headland answers Venn’s out at sea."),
          closing("Sell Venn the balance", { gold: 60, renown: -2, favor: { bell: 1 } },
            "Mott sends you the proceeds. The bid included the little brass box they came in.",
            "The public watch goes into winter quarters with a brass box and a receipt."),
          closing("Keep the public watch on call", { gold: -45, renown: 5, favor: { salt: 1 } },
            "The old crew stays together. Their first call comes from a salt skiff caught on the ebb.",
            "A public crew still puts out whenever the flats call for help.")
        ]);
    }
    if (pact === "partner") {
      return letter("needle-dividend", "venn", "The left-hand chair",
        "The keys fit. The lamp draws. My accountant says there’s enough room in the first dividend for two. I rather enjoyed having you on my side. I can pay in coin, put your name above the door, or quietly forget to charge the smaller boats.",
        [
          closing("Take the dividend in coin", { gold: 85, renown: -2, favor: { veil: -1 } },
            "A bag of bright coins arrives in a much mended sailcloth pouch. Venn keeps his old habits.",
            "Two houses divide the first winter dividend down to the last copper."),
          closing("Put both names above the door", { gold: 30, renown: 2, favor: { bell: 1 } },
            "Your name comes first. Venn explains that this puts you nearer the queue of complaints.",
            "A two-name sign creaks over the toll office at the Needle."),
          closing("Let the little boats through", { renown: 4, favor: { salt: 1, veil: 1 } },
            "Venn draws a line on the quay. Anything shorter than the line may pass. Kit borrows a saw.",
            "The winter fleet is a handspan shorter than it used to be.")
        ]);
    }
    const exemption = act === "mercy"
      ? "Your exemption for rescue boats has given me an idea. A boat can be on its way to a rescue for a remarkably long time."
      : "Venn’s toll starts with the first winter tide. Eight of my pilots have families across the reef and one purse between them.";
    return letter("needle-ferry", "kit", "A remarkably long rescue",
      exemption + " I have a broad old ferry and a cousin who gets himself stranded every Thursday. We could use a respectable name on the stern.",
      [
        closing("Lend the ferry your name", { renown: 2, favor: { veil: 2, bell: -1 } },
          "Kit paints your name in gold. His cousin takes a book and a very good lunch out to the sandbar.",
          "Every Thursday a crowded ferry rescues the same grateful man."),
        closing("Buy a season of family passes", { gold: -55, renown: 5, favor: { veil: 1, bell: 1 } },
          "Venn prints the passes. Kit’s cousin is relieved to spend Thursdays on dry land.",
          "Eight pilot families eat together on winter Sundays."),
        closing("Rent Kit a smaller boat", { gold: 35, favor: { salt: 1 } },
          "Kit hires a salt skiff through your house and takes the back channel. No tollkeeper bothers with a punt.",
          "A salt skiff makes two quiet crossings of the flats every evening.")
      ]);
  }

  function draw(s, rng) {
    const { turn, seen = [], flags = {} } = s;
    if (turn === 2) {
      return seen.includes("needle-oil") || seen.includes("needle-boots") ? null : invitation(rng);
    }
    if (turn === 16) return seen.includes("needle-ballot") ? null : ballot(s);
    if (turn === 18) {
      const end = lastLetter(s);
      return end && !seen.includes(end.id) ? end : null;
    }
    if (![4, 6, 8, 10, 12, 14].includes(turn)) return null;
    const started = disputes.filter(d => seen.includes(requestId(d)) || flags["needlePath_" + d.start]);
    if (turn <= 8) {
      if (started.length >= 3) return null;
      return request(selectDispute(started, rng));
    }
    const pending = started.filter(d =>
      d.paths[flags["needlePath_" + d.start]] &&
      !seen.includes(answerId(d)) && !flags["needleMemory_" + d.start]
    );
    return pending.length ? answer(pick(pending, rng), s) : null;
  }

  function epilogue(s) {
    const flags = s.flags || {};
    const lines = [];
    if (flags.needleCharter === "free") {
      lines.push(flags.needleCount === 6
        ? "All six seals hang from the charter of the free light."
        : "The Needle shines all winter for any ship that needs it.");
    } else if (flags.needleCharter === "venn") {
      lines.push(flags.needleCount === 3
        ? "A tied vote gives House Venn the winter toll at the Needle."
        : "House Venn hangs a toll board below the winter lamp.");
    }
    const memories = disputes.filter(d => flags["needleMemory_" + d.start]);
    const seen = s.seen || [];
    memories.sort((a, b) => seen.indexOf(answerId(a)) - seen.indexOf(answerId(b)));
    if (memories.length) lines.push(flags["needleMemory_" + memories[0].start]);
    if (flags.needleEnding) lines.push(flags.needleEnding);
    if (!lines.length) lines.push("The Needle light keeps its lonely watch above the reef.");
    return lines;
  }

  window.SilkLetters = { cast, draw, epilogue };
})();

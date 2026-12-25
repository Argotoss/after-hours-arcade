// Classic script. Call Rookery.story(week, priorIssues) before printing,
// then Rookery.ending(allIssues) after Oct 22. Check numbers start at zero.
(function () {
  "use strict";

  function option(id, label, title, deck, requires, sales, trust, reform, care, after) {
    return { id, label, title, deck, requires, sales, trust, reform, care, after };
  }

  function issue(art, tip, body, checks, options, closings) {
    const { title, deck } = options[0];
    for (const choice of options) {
      const closing = closings[choice.id];
      if (closing) choice.body = [body[0], body[1], closing];
    }
    return { title, deck, body, art, tip, checks, options };
  }

  // Only ink already on the street counts. A clipping can help in court
  // from any column, but a conspicuous run of stories draws a bigger crowd.
  function record(history, before) {
    const choices = [];
    const slots = [];
    for (const item of history || []) {
      if (!item || item.week < 1 || item.week >= before) continue;
      if (item.choice === "held" || item.slot === "held") continue;
      choices[item.week] = item.choice;
      slots[item.week] = item.slot;
    }
    const has = id => choices.includes(id);
    const count = (...ids) => ids.filter(has).length;
    let reach = 0;
    for (let week = 1; week <= 7; week++) {
      if (choices[week]) reach += slots[week] === "lead" ? 3 : slots[week] === "second" ? 2 : 1;
    }
    const friends = count("cart", "block", "rota", "bowls", "fund", "kitchen");
    const allies = friends + (has("names") ? 1 : 0);
    const proof = count("bills", "berth", "clause", "order", "books", "test");
    return {
      has, choices, slots, reach, allies, proof,
      fullPetition: friends >= 2,
      canWin: proof >= 2,
      canRun: allies >= 3 || (allies >= 1 && reach >= 12)
    };
  }

  // September 3
  function first() {
    return issue(
      "tenement",
      "“Come before I put the collars on to boil. Bring a clean pail if you think you can do better.” — Nell Dace",
      [
        "Nell Dace, laundress, set a pail beneath the iron lion in Kettle Court at five yesterday morning. By six a spider had spun a line across its mouth.",
        "At half past six came Jory Pike, sixteen, with a barrel on wheels and a mule called Queenie. His price was a penny a pail. Just above his head, cast in letters a hand high, stood the word FREE.",
        "Bellweather has put up seven such lions in the Rookery. Mrs Dace has tried them all. She paid the penny."
      ],
      [
        {
          label: "Ride the round with Jory",
          detail: "At East Pier the water seller takes ten of every twelve pennies Jory collects. The other two buy oats. Printing the cart account may save the boy his round."
        },
        {
          label: "Inspect the city pay book",
          detail: "Mayor Vale’s Water Board has paid the pier company for full daily service to all seven courts since May. The receipted bills give the tenants their first exhibit against the city."
        }
      ],
      [
        option("penny", "Put the penny and the boy in print",
          "A Penny a Pail Under a Sign Marked FREE",
          "Young Jory Pike does a brisk trade in the shadow of a dry city spout.",
          [], 4, -1, 0, -2,
          "Boys rattled pennies in tins behind Queenie. Jory now makes his round before daylight."),
        option("cart", "Show where Jory’s pennies go",
          "Ten Pennies for the Pier, Two for Oats",
          "A day on the water cart finds very little of the Rookery’s money in the carter’s pocket.",
          [0], 0, 3, 0, 3,
          "The laundresses took over the lifting at each stop. Jory found time for a second round to the upper rooms."),
        option("bills", "Challenge the Water Board’s accounts",
          "Bellweather Pays for Seven Dry Lions",
          "The Post prints the city’s paid receipts. Kettle Court would be obliged to know who got the water.",
          [1], 3, 2, 3, 0,
          "The tenants pasted our column into a penny exercise book. On its cover Nell wrote “What We Have Paid For.”")
      ],
      {
        cart: "At East Pier we saw ten pennies of each dozen go to the man at the filling hose. The other two went to the corn chandler. Of the whole concern, Queenie alone got a breakfast.",
        bills: "The Water Board’s book reads “Seven courts, full supply, paid.” East Pier has drawn the money every week since May. Mrs Dace has tried all seven spouts and would like a word with the cashier."
      }
    );
  }

  // September 10
  function second(s) {
    const arrival = s.has("bills")
      ? "In answer to our column of receipts, the Water Board has sent us its handsome illustrated report."
      : s.has("cart")
        ? "Wrapped round the oats on Jory Pike’s cart we found a sheet of the Water Board’s illustrated report."
        : s.has("penny")
          ? "Jory Pike, abroad now before the milk, slipped the Water Board’s illustrated report under our door."
          : "At the fish market a penny bought us a herring and, wrapped about it, the Water Board’s illustrated report.";
    return issue(
      "cartoon",
      "“Leave a saucer on the office step. I understand the gentleman is entitled to seven fees for sitting.” — A subscriber",
      [
        arrival + " Each of the Rookery’s seven courts is pictured with its public lion pouring a splendid stream.",
        "Beside each stream sits the same fat striped cat, short half a tail and one ear. Mrs Dace recognises her lodger, Admiral. “I never knew him to work so hard,” she said."
      ],
      [
        {
          label: "Pull our own printer’s docket",
          detail: "The Post’s job room billed the Board for one woodcut with seven different captions. The clerk marked it “for ornament.” Printing our bill will clear the artist and cost us city work."
        },
        {
          label: "Borrow the photographer’s glass plate",
          detail: "Beyond the edge of the engraving a clock shows two. The photographer’s bill includes a magnesium flash and a night cab. Printing the hour will bring witnesses to Kettle Court."
        }
      ],
      [
        option("admiral", "Run all seven cats in a row",
          "One Tomcat Inspects Seven Waterworks",
          "The Water Board’s own pictures make Admiral of Kettle Court the busiest cat in Bellweather.",
          [], 5, -2, 2, -1,
          "Admiral appeared on a hundred shop shutters in chalk. The Board blamed the engraver and stopped his pay."),
        option("block", "Admit who printed the pictures",
          "One Woodcut, Seven Captions, Our Bill",
          "The Post’s job room supplied the Water Board with its remarkably well-travelled cat.",
          [0], -2, 5, -1, 2,
          "The Board sent its winter printing across the street. Our engraver got his wages and a pie from Kettle Court."),
        option("clock", "Invite readers to watch at two",
          "At What Hour Does the Lion Drink?",
          "A clock cut from the official picture suggests a visit to Kettle Court at two in the morning.",
          [1], 2, 2, 1, 1,
          "Two night porters, a string of bakers’ boys and half a boarding house promised to keep watch with us.")
      ],
      {
        block: "We can account for the miracle. Our own job room cut the block and printed it seven times at the Board’s request. For this service the Post sent in a bill. We owe the engraver an apology.",
        clock: "The photographer’s plate takes in a clock left out by the engraver. The hands point to two. A bill for flash powder and a night cab settles which two. We shall be there on Thursday. Visitors welcome."
      }
    );
  }

  // September 17
  function third(s) {
    const watch = s.has("clock")
      ? "At five minutes to two on Thursday morning our readers filled the windows of Kettle Court. A baker handed up hot rolls on the end of his peel."
      : s.has("admiral")
        ? "We went to Kettle Court at night to find the engraver who had lost his pay. He was there with a pail, waiting for two o’clock."
        : "A lamplighter put us on the scent. At five minutes to two on Thursday morning we found Nell Dace in Kettle Court, knitting beside a row of empty pails.";
    return issue(
      "harbor",
      "A wet scrap of paper, delivered by hand, reads “Take a watch with a second hand. Listen for the pier whistle.”",
      [
        watch,
        "On the stroke, the iron lion coughed and let fly. Up the alleys came six separate cheers. One woman had brought a baby’s bath with the baby already in it.",
        "At twelve minutes past, East Pier whistled, the stream dwindled to a thread and the last two women went home with dry pails."
      ],
      [
        {
          label: "Take the housewives’ roll",
          detail: "The women have kept six nights of times at all seven taps. Their roll gives the sick rooms first turn. Print the rota for each spout or match the times against the pier log."
        },
        {
          label: "Time a night aboard a packet",
          detail: "The crew uncouples its great hose for twelve minutes between ships. The signed berth log gives the hour of every change. Pair it with the women’s roll to prove the ships drink first."
        }
      ],
      [
        option("rush", "Sell the spectacle at two",
          "Seven Lions Roar for Twelve Minutes",
          "A race with buckets at two in the morning ends at the first blast of the pier whistle.",
          [], 4, 0, 1, -2,
          "Spectators crowded the court for a second performance. A bucket went through a basement window."),
        option("rota", "Give a column to the water turns",
          "First Pail for the Sick Rooms",
          "Cut out the Rookery’s order of turns. Seven courts must draw their day’s water in twelve minutes.",
          [0], -1, 3, 0, 4,
          "For the first time the top floor of every house got a pail. Nell saved the last turn for the window cleaners."),
        option("berth", "Lay the two timetables side by side",
          "The Ships Drink First at East Pier",
          "A packet’s log and a laundress’s watch agree to the minute on where the Rookery’s water goes.",
          [0, 1], 3, 3, 3, 0,
          "A ship’s purser sent us the company’s tariff. In the margin he had ringed a curious charge for dinners.")
      ],
      {
        rota: "There are twelve minutes to a court. Sick rooms draw first. Odd doors follow on odd dates, even doors on even dates. One pail apiece until the last house has had its turn.",
        berth: "At twelve minutes past, the packet Iris took the hose and every fountain failed. For six nights the women’s figures agree with the berth log. The Rookery gets precisely the interval between ships."
      }
    );
  }

  // September 24
  function fourth(s) {
    const trail = s.has("berth")
      ? "The dinner charge on the East Pier tariff has led us to a cellar under the Rookery fish market."
      : s.has("rota")
        ? "A girl carrying broth to the sick rooms on our water roll took us to a cellar under the fish market."
        : "At noon yesterday we followed a procession of children with spoons to a cellar under the Rookery fish market.";
    return issue(
      "market",
      "“Look among the spoons for the one with the bent handle. That’s the one I ate with when I was small.” — Jory Pike",
      [
        trail + " Here the Penny Kitchen feeds a hundred and eighty children every working day.",
        "For every ton of water sold to a ship, East Pier pays a penny into the kitchen tin. The more the ships take, the better the dinner.",
        "Nell Dace ladled out a helping of barley broth. “Well, gentlemen, how would you like your water? In a pail or on a spoon?”"
      ],
      [
        {
          label: "Unfold the schedule to the pier lease",
          detail: "A fold behind the seal hides a condition. Before a gallon goes to sea the courts are due two full hours of water each morning. Print the clause and a judge can be asked to enforce it."
        },
        {
          label: "Read the kitchen’s first minute book",
          detail: "Clara Reed proposed the penny levy as a relief visitor. Her own motion predicts a larger dinner fund with every new ship. Publishing it will oblige the reformer to answer for the bargain."
        }
      ],
      [
        option("bowls", "Make the case for keeping the levy",
          "What a Ship’s Penny Buys for Dinner",
          "A hundred and eighty children have a daily stake in the sale of Rookery water.",
          [], 1, 1, -2, 2,
          "The kitchen committee opened its meetings to families. Nell took a place at the table, still wearing her apron."),
        option("clause", "Demand the two hours owed by law",
          "Two Hours for the Courts Before the Sea",
          "The fine print of the pier lease puts the Rookery first. Vale’s Water Board has let the order stand reversed.",
          [0], 2, 3, 4, 0,
          "A solicitor pinned our clipping to his door. Below it he offered to act for any court bringing a second piece of proof."),
        option("reed", "Print Reed’s original motion",
          "Clara Reed’s Penny in the Soup",
          "The reform candidate devised the levy that ties a child’s dinner to a ship’s thirst.",
          [1], 4, 2, -4, 0,
          "Reed read her old motion aloud at the hustings. She pledged a week’s canvassing money to the kitchen.")
      ],
      {
        clause: "Behind the seal of the lease we found these words. “Two full hours of domestic supply each morning shall precede the sale of any surplus.” The Mayor’s Board has been selling the children’s breakfast water to buy them dinner.",
        reed: "“With each additional vessel we shall lay another place at table.” So reads the motion that established the penny levy. It bears the signature of Clara Reed, then a relief visitor, now a candidate for Mayor."
      }
    );
  }

  // October 1
  function fifth(s) {
    const dinner = s.has("reed")
      ? "Clara Reed’s election money will keep the Penny Kitchen going for a week. After that the cook has half a sack of barley and a fine view of the harbour."
      : s.has("bowls")
        ? "Nell Dace came straight from the kitchen committee with the reckoning. Every day the pier stands idle costs the children a hundred and eighty dinners."
        : "Below the fish market the cook at the Penny Kitchen has put away the meat knife. Each day without a ship leaves her a hundred and eighty dinners short.";
    return issue(
      "storm",
      "“You will find the Mayor’s plumber about three miles out to sea, blowing a gale from the north-east.” — A pilot",
      [
        "Wednesday’s gale carried the great filling arm of East Pier clean away. The engineer turned the whole supply into the house main. By breakfast all seven Rookery lions were running full bore.",
        "Kettle Court did a fortnight’s washing in one day. There were shirts on the lamp posts and a pair of flannel drawers flying from the Mayor’s election banner.",
        dinner
      ],
      [
        {
          label: "Call on the market stallholders",
          detail: "The fishwives will give their last catch on Saturdays if the Post surrenders a paying column for a subscription list. A dinner fund would keep the kitchen independent of the pier through winter."
        },
        {
          label: "Copy the foreman’s repair order",
          detail: "Vale has initialled an order to close the house main during the whole of loading once the arm is repaired. His handwriting supplies direct evidence that the shortage is deliberate."
        }
      ],
      [
        option("gale", "Make sport of the Mayor’s new flag",
          "A Gale Mends Seven Taps",
          "East Pier lies in pieces. The Rookery celebrates washday with a peculiar flag on the Mayor’s banner.",
          [], 5, 0, 2, 0,
          "The haberdashers sold out of red flannel. A pair of drawers now flutters at every Vale meeting."),
        option("fund", s.has("reed") ? "Match Reed’s gift with a dinner fund" : "Give up an advert for a dinner fund",
          "A Winter’s Dinners for the Rookery",
          "The fish market offers Saturday’s catch. The Post opens a subscription for bread, coal and barley.",
          [0], -3, 3, 0, 4,
          "The first subscription came in a mustard tin, mostly in pennies. By Friday the kitchen had its winter stores."),
        option("order", "Print Vale’s order in facsimile",
          "Vale Orders the House Main Shut",
          "When the pier is mended, the Mayor’s own instructions will put the Rookery back on short water.",
          [1], 3, 3, 4, -1,
          "The Water Board called a hearing. At the pier gate the foreman’s pockets are now searched after every shift.")
      ],
      {
        fund: "Without the ships the Penny Kitchen loses its income. The fishwives offer the last catch each Saturday. Where our advertisement for patent starch usually stands, readers will find room for their names and subscriptions.",
        order: "The order to the repair gang reads “House main to be shut throughout loading.” Below it, in the Mayor’s familiar hand, are the initials G. V. The women had better finish the ironing while they can."
      }
    );
  }

  // October 8
  function sixth(s) {
    const opening = s.has("order")
      ? "Called upon to explain the Mayor’s repair order, the Water Board produced a bundle of weekly receipts for water delivered in full."
      : s.reach >= 9
        ? "There was such a crush at the Water Board hearing that a sash had to be lifted and the receipts for water read out into the street."
        : "At a thinly attended Water Board hearing, a clerk laid out weekly receipts for full delivery of water to the Rookery.";
    const answer = s.has("fund")
      ? "“Now we’ve got the winter coal in, I can afford to tell you what my name was worth,” she said."
      : s.allies >= 2
        ? "She drew our reporter down beside her. “Sit here. I should like one friendly face on this side of the rail.”"
        : "She would say only this much to the Post. “Try setting an ink bottle alongside a loaf of bread and see how many names you get.”";
    return issue(
      "court",
      "A kitchen girl has sent up a stub of blue pencil. “See who sharpens both ends,” she says.",
      [
        opening + " Every sheet carried the same bold signature, with a little fish drawn beneath it.",
        "“Mine,” said Nell Dace from the back bench. The fish is her laundry mark. She admits signing for a full supply on weeks when the courts scarcely filled a kettle.",
        answer
      ],
      [
        {
          label: "Follow the blue pencil to the kitchen",
          detail: "The flour merchant ticks off a sack with one end and a water receipt with the other. His instructions read “No signature, no flour.” Print both entries to show what it cost Nell to refuse."
        },
        {
          label: "Ask the junior clerk for next week’s book",
          detail: "The clerk shows us receipts already certified as far as Christmas. Printing the serial numbers will prove the fraud and identify our only friend in the pay office at East Pier."
        }
      ],
      [
        option("name", "Lead with the laundress’s confession",
          "Nell Dace Signed for Every Drop",
          "The woman who showed us an empty pail admits giving the Water Board a clean receipt.",
          [], 5, -3, -3, -3,
          "Two boarding houses sent their collars elsewhere. Nell painted out the little fish above her door."),
        option("kitchen", "Print the flour book beside the receipt",
          "No Signature, No Flour",
          "A sack for the children cost Nell Dace her good name. The merchant’s blue pencil tells the tale.",
          [0], 1, 4, 2, 3,
          "The market women brought Nell their best linen. At the hearing they made the merchant read his orders twice."),
        option("books", "Publish the telltale serial numbers",
          "Christmas Water Already Delivered",
          "The Board has certified a full supply for weeks yet to come. We print the numbers of the receipts.",
          [1], 4, 2, 4, -2,
          "The magistrate impounded the books before breakfast. By dinner the junior clerk’s stool had a new occupant.")
      ],
      {
        kitchen: "A second book tells the price of her signature. Against each receipt stands a sack delivered to the Penny Kitchen. On the flyleaf the flour merchant has his standing orders in blue. “No signature, no flour.”",
        books: "Take receipts 418 to 428 inclusive. The Board has certified every one. The last, with the ink quite dry on it, acknowledges the water to be delivered in Christmas week."
      }
    );
  }

  // October 15
  function seventh(s) {
    const exhibit = s.has("rush")
      ? "The first exhibit was our own account of the crowd with buckets. The prosecutor had underlined the word “race”."
      : s.has("rota")
        ? "The prosecutor held up the order of water turns cut from this paper. “Here,” he said, “is a conspiracy with a place reserved for the sick.”"
        : s.has("berth")
          ? "The prosecutor read out the hours of the offence from the two timetables we printed in September."
          : "The prosecutor brought a pail into court and invited the magistrate to imagine it full of stolen property.";
    const bench = s.has("name")
      ? "Nell Dace took a seat by the boy and kept her back to the press."
      : s.has("cart")
        ? "The women who help Jory on his round filled two benches. Queenie waited outside, in charge of a small girl with an apple."
        : "From the court steps Queenie could be heard demanding the oats due to her at eleven.";
    return issue(
      "court",
      "“If you’re coming to the police court, bring my good cap. It hangs on the nail by the harness.” — Jory Pike",
      [
        "The pier is mended. Its first business was to give Jory Pike into custody for stealing water. It was Jory who fitted a brass key to the house main and let the seven lions run between ships at two each morning.",
        exhibit,
        bench
      ],
      [
        {
          label: "Look up night wages at the pier",
          detail: s.has("books")
            ? "Our clerk lost his place over the Christmas receipts. His successor bars the door. A rough tally in the dismissed man’s pocket shows paid night tests, but no name. It could win Jory bail."
            : "Under “testing the house main” the company paid Jory to turn that very key between ships. The signed wage slips will clear him and put his employer’s orders before the court."
        },
        {
          label: "Take a petition round the courts",
          detail: s.fullPetition
            ? "The families we have helped bring us 112 signatures under the words “I took the water.” Together they can stand bail. They insist we print every name, including thirty tenants of the pier company."
            : "Only seven women, one from each court, will trust us with their names. They can scrape up bail by pawning a watch. Print their admissions and the summonses may go to them as well."
        }
      ],
      [
        option("trial", "Put the charge to the city as a riddle",
          "Can a Boy Steal Free Water?",
          "The carter of Kettle Court stands accused of letting a public fountain run.",
          [], 4, 0, 2, -1,
          "The riddle travelled round the music halls. Jory heard the punch line from a constable outside his cell."),
        s.has("books")
          ? option("tally", "Print the dismissed clerk’s tally",
              "Who Was Paid to Turn the Key?",
              "A tally of night wages raises a doubt. The Post calls for Jory Pike’s release until the pay book is opened.",
              [0], 1, 3, 1, 2,
              "The magistrate let Jory out on his own word. The pier company said the pay book had gone to its auditors.")
          : option("test", "Enter the night wages in evidence",
              "East Pier Paid Its Own “Water Thief”",
              "East Pier paid Jory Pike for the very turn of the key it now calls theft.",
              [0], 2, 4, 2, 3,
              "The bench dismissed the charge. Jory collected his last night’s wages in open court, to tremendous applause."),
        s.fullPetition
          ? option("names", "Print all 112 admissions together",
              "We Took the Water",
              "A hundred and twelve neighbours claim a share of Jory Pike’s offence and offer bail for the boy.",
              [1], 1, 2, 3, 2,
              "Jory went home on bail. Thirty households found notices for a rent inspection under their doors.")
          : option("names", "Give the seven women a column",
              "Seven Women Ask to Be Charged",
              "One woman from each court admits taking water and offers to stand beside Jory Pike in the dock.",
              [1], 2, 1, 2, 1,
              "The women pawned a silver watch for bail. Jory came home to find Queenie asleep with her nose in the oats.")
      ],
      {
        tally: "A discharged clerk’s pocket tally shows a payment for each night’s test of the main. It gives no name. Let the company bring in its pay book before this boy spends another night behind a bolt.",
        test: "The pier company’s own wage slips read “J. Pike, testing house main, two o’clock.” We invite the directors to explain how a boy may steal a thing on their instructions and at their expense.",
        names: s.fullPetition
          ? "“I took the water.” Below this simple declaration stand a hundred and twelve names, thirty of them on the pier company’s own rent roll. The signers offer bail and ask for a larger dock."
          : "Seven women, one from each court, have asked us to say that they took the water. They offer the magistrate their names, their pails and a silver watch towards the boy’s bail."
      }
    );
  }

  // October 22
  function eighth(s) {
    const scene = s.has("test")
      ? "Jory Pike, acquitted and wearing his good cap, was given the honour of laying the brass water key on the Council table."
      : s.has("tally")
        ? "Out on his own word, Jory Pike watched the brass water key pass from the police court to the Council table. The missing pay book has yet to make the journey."
        : s.has("names")
          ? s.fullPetition
            ? "All hundred and twelve signers came to see the brass water key laid on the Council table. The thirty due for rent inspection sat in front."
            : "The seven women who stood bail for Jory brought a pawn ticket to the Council chamber. They laid it on the table beside the brass water key."
          : "A constable brought the brass water key from the police court and laid it on the Council table. Jory Pike was still in the cells.";
    const price = s.has("test")
      ? "In return the seven courts must abandon their claim for the water already paid for."
      : "He will have the charge against Jory dropped if the seven courts abandon their claim for the water already paid for.";
    const voice = s.has("name")
      ? "Nell Dace sent back the note we offered her for signature. In place of her name she had drawn a pail with a hole in it."
      : s.has("fund")
        ? "“We’ve got our coal and our barley,” said Nell Dace. “For once we can talk business on a full stomach.”"
        : "Nell Dace kept her eyes on the key. “It’s a pretty little thing to have so many hands stretched out for it.”";
    const law = s.canWin
      ? "The solicitor has two independent exhibits from our columns. He can secure a binding order for two hours each morning and repayment of the double charges. The pier will suspend the dinner levy during the suit."
      : "The solicitor needs two independent exhibits. " + (s.proof ? "Our file gives him one." : "Our file gives him none.") + " He can ask for ten days of morning water while he takes statements, with no promise of a final order.";
    const district = s.canRun
      ? (s.allies >= 3
          ? "The families we have stood by put up the last of the surety."
          : "Readers drawn by our prominent coverage have subscribed the balance of the surety.") +
        " Under the pier lease they can now elect their own keeper, hold the key and sell the surplus for dinners."
      : "A ward society may appoint a keeper if it posts surety. " +
        (s.allies ? "The subscription is still short." : "No court will entrust the Post with the first penny.") +
        " The lamplighters will keep a public watch on the hours instead, if we print a daily tally.";
    return issue(
      "mayor",
      "The Council adjourns until Monday. Both sides have sent down to the composing room for the first copy off the press.",
      [
        scene,
        "Mayor Vale offers two hours of water each morning on his word, the key to remain with his Board and the Penny Kitchen to keep its levy. " + price,
        voice
      ],
      [
        { label: "Lay our back numbers before counsel", detail: law },
        { label: "Count the pledges in the seven courts", detail: district }
      ],
      [
        option("terms", "Take Vale at his word",
          "Two Hours on the Mayor’s Honour",
          s.has("test")
            ? "Keep the dinners and turn on the water. The Post urges the Rookery to settle with City Hall."
            : "Water, dinners and freedom for Jory Pike. The Post urges the courts to take the Mayor’s terms.",
          [], 3, -1, -4, 2,
          "Vale signed the undertaking with seven pens. The Water Board took the only key home."),
        s.canWin
          ? option("writ", "Seek a binding order and repayment",
              "Give the Rookery Its Water and Its Money",
              "Our file is ready for court. The Post asks for two hours by right and every penny of the double charge.",
              [0], 2, 4, 4, s.has("fund") ? 3 : 1,
              "The court set the hours in ink and ordered repayment. East Pier stopped the dinner money pending appeal.")
          : option("stay", "Petition for ten days of water",
              "Ten Mornings to Prove Our Case",
              "The Post asks the bench for water while the seven courts gather sworn testimony.",
              [0], 0, 2, 2, 1,
              "The magistrate allowed ten mornings of water and set the next hearing for the new year."),
        s.canRun
          ? option("keys", "Give the key to an elected keeper",
              "The Seven Courts Can Keep the Key",
              "The surety is subscribed. Let the Rookery draw first and sell what remains to the ships.",
              [1], -1, 3, 1, 4,
              "The courts elected their first water keeper by a show of pails. The key went home on a piece of apron string.")
          : option("watch", "Promise a daily watch at the taps",
              "Seven Spouts and Seven Witnesses",
              "The Post offers a daily column to the lamplighters. Every minute of water will go on the record.",
              [1], -2, 3, 1, 2,
              "Seven lamplighters brought their watches to the Post to be set by the office clock.")
      ],
      {
        writ: "The tenants have evidence enough for a binding order. Let the bench fix the hours and return the money. " + (s.has("fund") ? "The subscription will feed the children while the suit lasts." : "We ask the market to feed the children while the levy is stopped."),
        stay: "Our evidence falls short of a final order. Ten mornings of water will give the tenants time to put their case on oath. We ask the magistrate for those ten mornings.",
        keys: "The seven courts have found the surety demanded by the lease. Let them choose a keeper, draw their own water first and sell the surplus to the ships for the children’s dinners.",
        watch: "We cannot yet afford a keeper. We can afford seven lines of type. Beginning on Monday the Post will print the hour at which each lion starts and stops, by the watches of the lamplighters."
      }
    );
  }

  const weeks = [first, second, third, fourth, fifth, sixth, seventh, eighth];

  function story(week, history) {
    return weeks[week - 1](record(history, week));
  }

  function ending(history) {
    const s = record(history, 9);
    if (!s.reach && !s.choices[8]) {
      return "All winter the Rookery rose at two for a turn of the key that seldom came. Jory Pike paid a fine for opening the main. In the bound September and October numbers of the Bellweather Post there is no mention of a lion.";
    }

    let water;
    if (s.has("terms")) {
      water = s.slots[8] === "lead"
        ? "The seven courts framed the Mayor’s promise from our front page. With a copy above every lion the Board kept the full two hours all winter."
        : "Vale’s two hours lasted a fortnight. By December the first packet of the morning could shorten them by half.";
    } else if (s.has("writ")) {
      water = "The court awarded two hours each morning and a penny back on every pail. Nell Dace bought a new wash copper with her share.";
    } else if (s.has("stay")) {
      water = "For ten mornings the water ran by order of the court. When the order expired the pier put a padlock on the main. The case was still on the list at Christmas.";
    } else if (s.has("keys")) {
      water = "At six each morning the elected keeper opened the main for the seven courts. Ships waited their turn. On washday even the mail packet waited.";
    } else if (s.has("watch")) {
      water = s.slots[8] === "third" && s.reach < 8
        ? "Our table of water hours ran beside the tide tables. In December it recorded six mornings in succession without a drop."
        : "Every short measure earned the Board a line in the Post. By Christmas the lamplighters could set their watches by the water.";
    } else if (s.canWin) {
      water = "The Post let the last word go unprinted. The tenants took our earlier clippings to court themselves and won an hour of water each morning.";
    } else if (s.canRun) {
      water = "The Post printed no recommendation. The seven courts passed the hat without us and hired a keeper for the morning turn.";
    } else {
      water = "With no public word on the settlement, the Board kept the key. In Kettle Court the spider spun another line across the lion’s mouth.";
    }

    const boy = s.has("test")
      ? "Jory framed his acquittal over Queenie’s stall."
      : s.has("terms") || s.has("writ") || s.has("keys")
        ? "The charge against Jory was withdrawn."
        : s.has("names")
          ? s.fullPetition
            ? "The hundred and twelve paid Jory’s fine in farthings."
            : "The seven women let the silver watch go to pay Jory’s fine."
          : s.has("tally")
            ? "When the pay book failed to appear, the bench let Jory go."
            : "Jory sold his Sunday coat to pay the fine.";
    const kitchen = s.has("fund")
      ? "The subscribers kept the dinner pots full through March."
      : s.has("writ")
        ? "With the levy stopped, the kitchen served bread alone until the appeal."
        : s.has("keys")
          ? "The first sale of surplus water bought the children a plum pudding."
          : s.has("reed")
            ? "The kitchen hung Reed’s first subscription above the bread bin."
            : "At noon the children still queued with their spoons.";
    return [water, boy, kitchen].join(" ");
  }

  window.Rookery = { story, ending };
})();

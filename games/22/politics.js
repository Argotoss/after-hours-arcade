(() => {
  "use strict";

  function record(history, week) {
    const item = history.find(entry => entry.week === week);
    if (!item || item.choice === "held" || item.slot === "held") {
      return { week, choice: "held", slot: "held" };
    }
    return item;
  }

  function story(week, history = [], poll = 50) {
    const past = n => record(history, n);
    const support = Math.round(poll);
    const close = Math.abs(support - 50) <= 3;
    const favorite = support > 50 ? "Reed" : "Vale";

    switch (week) {
      case 1:
        return {
          title: "The Mayor’s Bell Rings at Two",
          deck: "A boy pulls a brass handle in Salt Lane. Within minutes Mayor Gideon Vale has a midwife on the road.",
          body: [
            "The bell at No. 9 hangs low enough for a child to reach. At two on Thursday morning a boy in a man’s boots rang it. By half past two his sister had a name. Rose.",
            "The Blue Room is Vale’s ward club. It keeps a night clerk, a list of willing doctors and a pot of coffee thick enough to take a thumbprint.",
            "Clara Reed, running for mayor on the Reform ticket, would move the service to City Hall. “Stay another ten minutes,” she told us. “See what the clerk writes down.”"
          ],
          art: "mayor",
          tip: "There are two books on the clerk’s desk. Only one goes home with the ward captain.",
          checks: [
            {
              label: "Compare the two books",
              detail: "Six calls for help turn up, address for address, in Vale’s canvass book. Each has a space for a voting intention. Printing the pairs proves the transfer and identifies the families."
            },
            {
              label: "Ride a night with the midwife",
              detail: "Mrs. Finch takes three calls, including one at the home of Reed’s treasurer. She never asks for a ribbon or a penny. Her rounds make a strong case for keeping the Blue Room open."
            }
          ],
          options: [
            {
              id: "rose", label: "Tell the story of baby Rose",
              title: "The Mayor’s Bell Rings at Two",
              deck: "A boy pulls a brass handle in Salt Lane. Within minutes Mayor Gideon Vale has a midwife on the road.",
              requires: [], sales: 3, trust: 0, reform: -2, care: 1,
              after: "Vale’s men pass out pink birth announcements. Rose’s mother sends back a bill for the use of her daughter’s name."
            },
            {
              id: "books", label: "Print the six addresses side by side",
              title: "Six Sick Calls in Vale’s Vote Book",
              deck: "The Post prints the matching entries. A request for a doctor earns a visit from the mayor’s canvasser.",
              requires: [0], sales: 4, trust: 1, reform: 3, care: -3,
              after: "Reed reads the six pairs aloud at a rally. Two families ask the midwife to come by the back way from now on."
            },
            {
              id: "rounds", label: "Make the case for the Blue Room",
              title: "A Blue Room Call for a Red Ribbon",
              deck: "Even Reed’s treasurer sends for help at Salt Lane. Mrs. Finch takes us along on her rounds.",
              requires: [1], sales: 0, trust: 3, reform: -3, care: 2,
              after: "Reed’s treasurer confirms every word. His wife gives Mrs. Finch a second horse for the winter rounds."
            }
          ]
        };

      case 2: {
        const bell = past(1);
        const opening = {
          rose: "A street sweeper has sent us a clipping about baby Rose. Under the mayor’s name he has written, “Glad to hear what I bought.”",
          books: "A street sweeper brings us a third book from Salt Lane. “Since you’re so fond of names,” he says, “find mine.”",
          rounds: "A street sweeper tips his hat to Mrs. Finch outside our door. “Ask her who pays for the oats,” he says.",
          held: "A street sweeper comes in to ask why the Post has never printed a word about the mayor’s free night service in Salt Lane. He would like his dime back."
        }[bell.choice];
        return {
          title: "A Dime Out of Every Broom",
          deck: "Every payday the street gang passes a hat for Vale’s Blue Room. How much does it cost to let the hat go by?",
          body: [
            opening,
            "On Friday the foreman sets his derby beside the pay window. Into it goes a dime from almost every envelope. Out of it come doctors’ fees and the wages of the night clerk.",
            "“Quite voluntary,” says His Worship. “Nobody is ever asked twice.” At the back of the yard a man laughs once."
          ],
          art: "market",
          tip: bell.slot === "lead"
            ? "Our lead on Salt Lane got us an invitation to payday. The foreman is watching who talks to us."
            : "The men get a little extra work on Sundays. The foreman keeps that list in his hat too.",
          checks: [
            {
              label: "Check six Sunday duty lists",
              detail: "Both men who kept their dimes lost six straight Sundays of extra pay. One has the foreman’s note, “Hat first.” It proves coercion, though the hand that saved the note will be easy to guess."
            },
            {
              label: "Sit in on the sweepers’ meeting",
              detail: "By 41 hands to 8 the men vote to keep paying if they may elect the collector and give in private. Their resolution gives the Post a way to defend the service and get the foreman out of the till."
            }
          ],
          options: [
            {
              id: "hat", label: "Give Vale’s assurance top billing",
              title: "“Nobody Is Ever Asked Twice”",
              deck: "The mayor congratulates Bellweather’s sweepers on their generosity to the sick of the city.",
              requires: [], sales: 2, trust: -2, reform: -2, care: 0,
              after: "The foreman pins our headline over the pay window. Every man gives this Friday."
            },
            {
              id: "sundays", label: "Print the foreman’s note in full",
              title: "Keep Your Dime, Lose Your Sunday",
              deck: "“Hat first.” Two words in the foreman’s hand explain six weeks of lost pay on the street gang.",
              requires: [0], sales: 3, trust: 2, reform: 3, care: -2,
              after: "The hat disappears. So does one man’s broom. His mates put his name down for a share of their Sunday money."
            },
            {
              id: "box", label: "Back the sweepers’ own collection",
              title: "Forty-One Hands for a Locked Box",
              deck: "The street gang would gladly keep the night bell ringing if the foreman would kindly turn his back.",
              requires: [1], sales: -1, trust: 2, reform: -1, care: 4,
              after: "The men elect a collector. Vale supplies a handsome iron box and poses for a photograph putting in the first dime."
            }
          ]
        };
      }

      case 3: {
        const street = past(2);
        const invitation = {
          hat: "The foreman has reserved the first row for his men. Nobody sits in it.",
          sundays: street.slot === "lead"
            ? "Our story about the dismissed sweeper has filled the public benches. The man himself sits up front in his Sunday collar."
            : "A sweeper lately out of work has come in his Sunday collar. Reed gives him the first paper.",
          box: "The sweepers lend Reed their new iron box to keep the candidates’ names under lock and key.",
          held: "The street foreman hands out pencils with VALE stamped in gold along the side."
        }[street.choice];
        return {
          title: "Miss Reed Sets the City an Exam",
          deck: "Clara Reed would let a numbered paper decide who gets a city job. Tonight anyone may try for night clerk.",
          body: [
            "For one evening the old court is a schoolroom again. The Reform candidate has brought sixty examination papers and a kitchen clock. " + invitation,
            "Reed proposes to fill every vacancy at City Hall by marks. A man could go to work for the city without ever having to shake a particular hand.",
            "At five minutes to the hour Kit Lark, who has answered the Blue Room bell for eleven years, asks how to spell “haemorrhage.”"
          ],
          art: "court",
          tip: "The papers carry numbers. To see what a mark is worth, try giving the candidates a real call.",
          checks: [
            {
              label: "Watch the seals come off the names",
              detail: "Paper 16, the best account of a week’s expenses, belongs to Nell Pike, a copyist refused work three times for want of a sponsor. Reed’s own secretary comes thirty-first. Nell will let us print her marks."
            },
            {
              label: "Give the clerks a practical test",
              detail: "Only Lark knows that a caller asking for the Old Mint means the new ropewalk. He gets a doctor there eight minutes ahead of the best scholar. He came last in spelling and failed Reed’s paper."
            }
          ],
          options: [
            {
              id: "merit", label: "Hail the end of the ward handshake",
              title: "A Pencil Can Break the Machine",
              deck: "Under Clara Reed’s rule the child of a washerwoman could win a desk at City Hall on marks alone.",
              requires: [], sales: 3, trust: -1, reform: 2, care: -1,
              after: "Reed clubs sell pencils by the gross. A coach opens a cram school at a dollar a lesson."
            },
            {
              id: "pike", label: "Put a name to paper sixteen",
              title: "Three Times Refused, First on Merit",
              deck: "Nell Pike beats the Reform secretary by thirty places when the judges have only a number to go by.",
              requires: [0], sales: 1, trust: 3, reform: 3, care: 1,
              after: "Two banks offer Nell Pike a stool. She declines both and sets up free evening lessons in the court cloakroom."
            },
            {
              id: "lark", label: "Time a call to the Old Mint",
              title: "Last in Spelling, First with a Doctor",
              deck: "Kit Lark fails Reed’s paper test. On Bellweather streets the night clerk wins by eight full minutes.",
              requires: [1], sales: 3, trust: 1, reform: -3, care: 2,
              after: "Vale gives Lark a silver watch. Reed asks him to draw up a second test and gets a map by return post."
            }
          ]
        };
      }

      case 4: {
        const witness = {
          merit: "A dozen students walk home from the new cram school holding lit matches to the paving stones.",
          pike: "Nell Pike’s pupils have taken to walking home in pairs, the taller one feeling ahead with an umbrella.",
          lark: "Kit Lark has marked two broken steps on his map. At midnight we manage to find both with one shin.",
          held: "Our reporter goes out to count the steps on the east approach and comes back with a broken pencil and a limp."
        }[past(3).choice];
        return {
          title: "Vale Offers a Mile of Midnight Sun",
          deck: "Bellweather Gas will light the long walk over the iron bridge till dawn if the city renews its charter.",
          body: [
            "The lamps on the iron bridge go out at eleven. The last shift at the bookbindery gets off at a quarter past. " + witness,
            "Vale has a letter promising all-night light at no charge to the city. In exchange Bellweather Gas wants another twenty years of sole right to lay pipe.",
            "“My opponent would have you cross by the light of a public inquiry,” says the mayor."
          ],
          art: "bridge",
          tip: close
            ? "The race is close enough to turn on a quarter of an hour. Look for the price of light on a kitchen bill."
            : favorite + " leads our canvass. The bridge carries six hundred voters home every night.",
          checks: [
            {
              label: "Price the small print by the meter",
              detail: "The charter lets the company add four cents a month to every household meter. At the present count that buys the bridge light seven times over. There is enough here to challenge the word “free.”"
            },
            {
              label: "Walk the bridge with the binders",
              detail: "The binders spend two cents a night on a tram to avoid the dark steps. Their union has a written offer to rent lamps for one winter. Paired with the meter figures it makes a case for a trial."
            }
          ],
          options: [
            {
              id: "charter", label: "Cheer the mayor’s free lamps",
              title: "Vale Offers a Mile of Midnight Sun",
              deck: "Bellweather Gas will light the long walk over the iron bridge till dawn if the city renews its charter.",
              requires: [], sales: 3, trust: -2, reform: -3, care: 1,
              after: "The company lights the bridge for a week at its own expense. A great blue V burns over the east approach."
            },
            {
              id: "meters", label: "Put the price on every kitchen wall",
              title: "We Shall Pay for That Bridge Sevenfold",
              deck: "Four cents on every meter every month for twenty years. The mayor’s gift has a remarkably long string.",
              requires: [0], sales: 2, trust: 3, reform: 3, care: -1,
              after: "The council shelves the charter. The lamps still go out at eleven and the tram company puts on an extra car."
            },
            {
              id: "winter", label: "Press for one winter of rented light",
              title: "Buy One Winter Before Buying Twenty",
              deck: "The binders have found lamps to rent. Our figures show the city can afford them and keep its streets to itself.",
              requires: [0, 1], sales: -1, trust: 2, reform: 0, care: 4,
              after: "The council hires the lamps till March. The first night the binders walk home arm in arm, six abreast."
            }
          ]
        };
      }

      case 5: {
        const lamps = past(4);
        const bill = {
          charter: "Somebody has pasted one across the mayor’s blue V on the bridge. By gaslight the red ink looks black.",
          meters: "They carry our figures on the price of gas, right down to a misplaced comma. Nobody asked our leave.",
          winter: "One has been tied with red string to each of the binders’ rented lamps.",
          held: "One has even found its way into the locked glass case outside the gas company’s office."
        }[lamps.choice];
        return {
          title: "Who Bought Miss Reed Forty Thousand Bills?",
          deck: "A flood of scarlet handbills urges Bellweather to vote Reform. Reed’s treasurer says he never spent a cent.",
          body: [
            "OUR STREETS BELONG TO US, says the new Reed bill. A boy outside the opera house is handing out great scarlet fans of them. " + bill,
            "The Reform treasurer turns out his pockets for us. Our pressman takes a corner of the bill between his teeth. “Came by rail,” he says. “There isn’t that much red ink in Bellweather.”",
            "The last train brought forty bundles of a thousand. The station agent still has the wrapping."
          ],
          art: "press",
          tip: lamps.slot === "lead"
            ? "Our bridge headline is on every newsstand. A rival for the gas charter has bought the space beside it."
            : "A printer knows who pays the bill. A candidate may have something to say about who placed the order.",
          checks: [
            {
              label: "Trace the printer’s freight receipt",
              detail: "The printer confirms that Inland Gas paid in full. It wants the right to dig up Bellweather streets the moment the old charter expires. We can name Reed’s rich admirer, though the receipt carries no order from her."
            },
            {
              label: "Ask Reed for her letter book",
              detail: "A letter copied a week before delivery refuses an offer of free printing and insists on open bids for the pipes. Reed has a signed reply. With the receipt we can publish both sides of the exchange."
            }
          ],
          options: [
            {
              id: "ink", label: "Let the question sell the edition",
              title: "Who Bought Miss Reed Forty Thousand Bills?",
              deck: "A flood of scarlet handbills urges Bellweather to vote Reform. Reed’s treasurer says he never spent a cent.",
              requires: [], sales: 4, trust: -2, reform: -2, care: 0,
              after: "Vale’s torchlight parade carries a scarlet question mark ten feet high. Our office gets eleven different answers."
            },
            {
              id: "inland", label: "Name the company courting Reed",
              title: "Inland Gas Pays to Paint the Town Red",
              deck: "The concern that wants our streets has paid the entire cost of forty thousand appeals to elect Clara Reed.",
              requires: [0], sales: 5, trust: 1, reform: -4, care: -1,
              after: "Bellweather Gas buys up the edition for its customers. Inland’s agent clears his desk at the hotel before breakfast."
            },
            {
              id: "refusal", label: "Print Reed’s refusal with the receipt",
              title: "Miss Reed Said No. The Ink Came Anyway",
              deck: "Inland Gas paid the printer. A signed exchange shows that Reed turned down the gift and promised open bidding.",
              requires: [0, 1], sales: 0, trust: 4, reform: 2, care: 1,
              after: "The scarlet bills come down. A much smaller one goes up at Reform headquarters listing every donor, down to a boy with a penny."
            }
          ]
        };
      }

      case 6: {
        const paper = {
          ink: "Our cartoonist, fresh from drawing scarlet question marks, has fitted all eighty-seven into one barber’s chair.",
          inland: "Reed’s committee brings us its charge wrapped in last week’s Inland Gas story. “Give this one as much room,” says the secretary.",
          refusal: "The clerk who showed us Reed’s letters has brought another list of names. This time he wants them struck out.",
          held: "A caller who gives no name leaves us the list and a little drawing of eighty-seven chins waiting for a shave."
        }[past(5).choice];
        return {
          title: "Eighty-Seven Votes in One Barber’s Chair",
          deck: "Reed’s lawyers challenge every voter registered at Abel Moss’s little shop in the mayor’s safest ward.",
          body: [
            "There is room at Abel Moss’s for one customer, two waiting and a canary. The city roll gives the shop as the address of eighty-seven electors. " + paper,
            "A travelling worker may register where he takes his letters. Moss keeps the mail under the hot towels. He also carries the blue banner at the head of every Vale parade.",
            "On Monday a judge will decide which names stay on the roll. Moss has put up a sign. NO POLITICS DURING A SHAVE."
          ],
          art: "cartoon",
          tip: "There is a cemetery at one end of the tram line and a track gang at the other. Take your pick.",
          checks: [
            {
              label: "Lay the roll beside the burial book",
              detail: "Nine men buried last spring signed fresh declarations in August, all in the same handsome hand. The registrar will accept a challenge to those nine alone if we print the dates."
            },
            {
              label: "Take the first tram to the track gang",
              detail: "Sixty-one track hands produce letters with Moss’s address. They will lose a day’s pay to attend court. The judge will take a sworn statement at the yards if the Post makes their case today."
            }
          ],
          options: [
            {
              id: "chair", label: "Give the cartoon half a page",
              title: "Eighty-Seven Votes in One Barber’s Chair",
              deck: "Reed’s lawyers challenge every voter registered at Abel Moss’s little shop in the mayor’s safest ward.",
              requires: [], sales: 5, trust: -3, reform: 3, care: -3,
              after: "The judge calls every man to court. Thirty can’t leave their shift and lose their votes. The drawing sells out in an hour."
            },
            {
              id: "nine", label: "Challenge nine signatures by date",
              title: "Nine Long Buried Sign the City Roll",
              deck: "The dead of last spring have all learned the same penmanship. We ask the court to strike just nine names.",
              requires: [0], sales: 3, trust: 3, reform: 2, care: 1,
              after: "The judge strikes nine names and sends the papers to the prosecutor. Moss takes the blue banner down from his window."
            },
            {
              id: "hands", label: "Take up the track workers’ case",
              title: "Sixty-One Good Reasons to Keep the Roll",
              deck: "The men who laid our tram lines take their letters at Moss’s. Let the court come to the yards.",
              requires: [1], sales: 0, trust: 2, reform: -3, care: 4,
              after: "The judge holds court on a pile of sleepers. Sixty-one men swear to their addresses without losing a cent of pay."
            }
          ]
        };
      }

      case 7: {
        const roll = past(6);
        const audience = {
          chair: roll.slot === "lead"
            ? "The whole gallery wears our front page folded into paper hats. The thirty men who lost their votes have printed our editor’s address on the brim."
            : "Thirty men lately struck off the roll sit in the gallery wearing our cartoon folded into paper hats.",
          nine: "There are nine empty seats in the front row, each with a small white wreath. The mayor orders them removed.",
          hands: "The track gang has come straight from work. When the mayor bows, sixty-one pairs of heavy boots make the gas jets tremble.",
          held: "The ward captains have packed the stalls. Up in the gallery a barber is offering odds on the length of the speech."
        }[roll.choice];
        const box = past(2).choice === "box";
        return {
          title: "Vale Says His Bell Goes If He Goes",
          deck: "From the opera stage the mayor tells a packed house that defeat will shut the Blue Room on election night.",
          body: [
            audience,
            "Gideon Vale draws a small brass key from his waistcoat. “I can hardly be expected to run a private charity on a defeated man’s wages.” For once nobody laughs.",
            "Across the square Clara Reed has hung a new bell at City Hall. On a card beneath it, in a very fair hand, are the words SERVICE TO BEGIN UPON ELECTION."
          ],
          art: "theater",
          tip: box
            ? "The sweepers still have the key to their own collection box. Their money could see the clerks through a change of mayor."
            : "Both candidates are still in the square. A promise made tonight could outlast either of them.",
          checks: [
            {
              label: "Put the question to the night clerks",
              detail: box
                ? "All six clerks sign a pledge to stay. The sweepers’ elected collector has secured winter wages from the union reserve. We can call Vale’s bluff or take the pledge across the square."
                : "All six clerks sign a pledge to serve without pay for a fortnight under either mayor. That buys time to change hands. Printing it calls Vale’s bluff at the clerks’ expense."
            },
            {
              label: "Pull the new bell after office hours",
              detail: "It rings beautifully in a locked room. Reed offers the room and a keeper’s wage if someone can supply a trained crew. With the clerks’ signatures we can put a binding winter agreement to both camps tonight."
            }
          ],
          options: [
            {
              id: "key", label: "Let Vale put the bell on the ballot",
              title: "Vale Says His Bell Goes If He Goes",
              deck: "From the opera stage the mayor tells a packed house that defeat will shut the Blue Room on election night.",
              requires: [], sales: 4, trust: -1, reform: -3, care: -1,
              after: "The Blue Room fills with people asking for medicine in advance. By noon Mrs. Finch is counting out powders one at a time."
            },
            {
              id: "pledge", label: "Call Vale’s bluff with six signatures",
              title: "Six Keepers of the Bell Will Stay",
              deck: box
                ? "The sweepers have found a winter’s wages. Every night clerk pledges to serve whoever wins."
                : "Every night clerk pledges a fortnight’s work for nothing if need be. The mayor may keep his key.",
              requires: [0], sales: 2, trust: 2, reform: 3, care: box ? 3 : -1,
              after: box
                ? "The collector pays the clerks a week in advance. For the first time in eleven years Vale has to knock at his own door."
                : "Vale takes the clerks at their word and stops their pay immediately. They keep the bell going in shifts."
            },
            {
              id: "compact", label: "Get both names on a winter guarantee",
              title: "Two Rivals Sign for One Night Bell",
              deck: "Vale supplies the crew, Reed secures the room. Six clerks will draw wages through March whatever the vote.",
              requires: [0, 1], sales: -2, trust: 4, reform: 0, care: 4,
              after: past(1).choice === "held"
                ? "The agreement goes up in City Hall. At Mrs. Finch’s insistence the bell comes down eighteen inches so a child can pull it."
                : "The two signatures hang at a child’s eye level in City Hall. A boy in a man’s boots signs for his baby sister in pencil. “Rose.”"
            }
          ]
        };
      }

      case 8: {
        const compact = past(7).choice === "compact";
        const bell = {
          key: "Mrs. Finch has set an empty medicine tin on the editor’s desk. She would like us to hear what it sounds like when shaken.",
          pledge: "Six night clerks have written a joint letter. “We have told you where we stand. Kindly return the courtesy.”",
          compact: "Two rivals have put their names to the same winter guarantee. This morning each asks to be the only name above our fold.",
          held: "Under the door this morning came a note in a child’s hand. “Which bell do I pull after the election?”"
        }[past(7).choice];
        const count = close
          ? "Our last canvass gives Reed " + support + " in a hundred. The men at the cases have set both victory headlines."
          : "Our last canvass gives Reed " + support + " in a hundred. The " + favorite + " club has already ordered bunting.";
        const intro = "At the Post we take our vote by putting a piece of type in a cigar box. This morning the box held two R’s, two V’s and a small brass button.";
        return {
          title: "The Post Keeps Its Own Counsel",
          deck: "Bellweather goes to the polls. We shall print the addresses of the polling rooms and leave the pencils to you.",
          body: [intro, bell, count + " The deciding piece of type lies on the editor’s desk."],
          art: "ballot",
          tip: "This is the last issue before the vote. Each candidate will give the Post one undertaking in writing.",
          checks: [
            {
              label: "Ask Reed who gets the first desk",
              detail: "For our endorsement Reed will sign an order opening the books and testing clerks on a real call as well as a sum. She will dismiss every ward captain on the first morning. Some know their districts down to the last loose stair."
            },
            {
              label: "Ask Vale who keeps the callers’ names",
              detail: "Vale agrees in writing to give Mrs. Finch sole custody of the call book. He reserves every city appointment for himself. We can secure privacy and a working night service by backing another term of patronage."
            }
          ],
          options: [
            {
              id: "independent", label: "Print the polling places, take no side",
              title: "The Post Keeps Its Own Counsel",
              deck: "Bellweather goes to the polls. We shall print the addresses of the polling rooms and leave the pencils to you.",
              requires: [], sales: -1, trust: 2, reform: 0, care: 1,
              after: "At six on election morning a voter comes to the office for directions. By seven our copy boy has worn a path to the schoolhouse."
            },
            {
              id: "reed", label: "Endorse Clara Reed on the record",
              title: "For Mayor, Clara Reed",
              deck: "Open the books. Test a clerk on a real emergency. Miss Reed has put her name to both and we put ours to her.",
              body: [
                intro,
                "We have put an R in the box. It ought to be possible to earn a city wage without having to smile at the mayor’s jokes.",
                compact
                  ? "The night staff have their winter guarantee. The ward captains will have their walking papers. We shall miss some of them."
                  : "When the ward captains go, a good deal of knowledge will walk out with them. We shall print the address of every desk that can give help."
              ],
              requires: [0], sales: 3, trust: 0, reform: 4, care: -1,
              after: "Reed’s volunteers read our endorsement at the gates of the works. By noon every ward captain in town has bought a copy."
            },
            {
              id: "vale", label: "Endorse Gideon Vale on the record",
              title: "Keep Vale and Lock the Book",
              deck: "Mrs. Finch shall hold the names of those who ask for help. On that signed condition we back the mayor.",
              body: [
                intro,
                "We have put a V in the box. There are nights in this city when the only man who can get a horse in five minutes is a thorough scoundrel. We should like to keep his services.",
                "Vale retains the gift of every city job. We print his pledge to give up the call book in letters big enough to read from his window."
              ],
              requires: [1], sales: 3, trust: -1, reform: -4, care: 2,
              after: "Mrs. Finch arrives at the Blue Room with a stout lock. The mayor’s secretary asks for a duplicate key and is shown the stairs."
            }
          ]
        };
      }
    }
  }

  function ending(history = [], winner) {
    const pick = week => record(history, week).choice;
    const reed = winner === "Reed";
    const endorsement = pick(8);
    const night = pick(7);
    const lines = [];

    if (endorsement === "held" && !history.some(item => item.choice !== "held" && item.slot !== "held")) {
      lines.push("For eight Saturdays the Post sat out the campaign. When " + winner + " won, we had to buy a rival paper to find out what the city had been promised.");
    } else if (endorsement === "held") {
      lines.push("We saved the biggest type in the case for the result. It took just four letters. " + winner.toUpperCase() + ".");
    } else if (endorsement === "independent") {
      lines.push("On the morning after " + winner + " won, we found our list of polling places pinned to the schoolhouse door, worn through at the folds.");
    } else if (endorsement === winner.toLowerCase()) {
      lines.push("Mayor " + winner + " framed our endorsement. We framed the signed promise that bought it.");
    } else {
      lines.push("Mayor " + winner + " sent back our endorsement of the losing candidate with two words in the margin. “Still friends?”");
    }

    if (reed) {
      if (pick(3) === "pike") {
        lines.push("Nell Pike took the first desk under Reed. By Christmas three of her evening pupils had desks of their own.");
      } else if (pick(3) === "lark" || endorsement === "reed") {
        lines.push("Reed put Kit Lark in charge of the street test. Half the successful clerks on the first list had failed their spelling.");
      } else {
        lines.push("Reed dismissed the ward captains on Friday. On Monday it took three university men to find the key to the coal yard.");
      }
    } else if (endorsement === "vale") {
      lines.push("Mrs. Finch kept the call book under lock and key. Vale gave the locksmith a job at City Hall.");
    } else if (pick(1) === "books") {
      lines.push("Vale swore off copying the call book. His captains took to sitting on the step with a pencil.");
    } else if (pick(6) === "nine") {
      lines.push("Vale gave the registrar a new deputy. For the first time in years the cemetery returned no votes at all.");
    } else {
      lines.push("Vale put his ward captains back on the city payroll. By breakfast every family on their lists had coal.");
    }

    if (pick(6) === "chair") {
      lines.push("The thirty men who lost their votes over our cartoon now share a subscription. They want to keep an eye on us.");
    } else if (reed && pick(5) === "refusal") {
      lines.push("Reed opened the gas bids in public. The binders took the front row.");
    } else if (!reed && pick(4) === "charter") {
      lines.push("The bridge shone all night. The first four cents appeared on the December gas bill.");
    }

    if (night === "compact") {
      lines.push("All winter the bell rang at City Hall, under two signatures. By March the paper was grey with little fingerprints.");
    } else if (pick(2) === "box") {
      lines.push("The sweepers’ union kept the night service going. The mayor now waits outside while the men count the money.");
    } else if (night === "pledge") {
      lines.push("The six clerks served their fortnight for nothing. On the fifteenth night the Post took up a collection to keep the light on.");
    } else if (reed) {
      lines.push("The Blue Room shut. Until the city hired a night staff, a boy in a man’s boots ran messages straight to Mrs. Finch.");
    } else if (pick(4) === "winter") {
      lines.push("When the rented lamps came down in March, the binders carried one to Salt Lane and rang the bell until Vale came out.");
    } else {
      lines.push("The bell stayed in Salt Lane. A boy in a man’s boots polished the handle every Saturday for a penny.");
    }
    return lines.join(" ");
  }

  window.CityHall = { story, ending };
})();

(() => {
  "use strict";

  function get(week) {
    switch (week) {
      case 1:
        return {
          slug: "The impossible address",
          drafts: ["Sick List Leads the Canvass", "Who Had the Addresses First?", "Two Books, One Trail of Doors"],
          claim: "Vale’s canvassers copied Thursday’s addresses from the Blue Room sick list.",
          cards: [
            {
              source: "Ward map, dated Monday",
              text: "Five of the six houses are already marked for a visit, three days before the calls.",
              bin: 1,
              why: "The captain had another way to find five of the doors."
            },
            {
              source: "Our reporter, Salt Lane",
              text: "Both books give the sixth house as No. 71. The sick woman lives at 17. Salt Lane ends at 40.",
              bin: 0,
              why: "Even the clerk’s slip of the pen has made the journey."
            },
            {
              source: "Cabman at the stand",
              text: "“I hear the captain pays a penny a name. Couldn’t tell you who told me.”",
              bin: 2,
              why: "The cabman saw neither a payment nor a page change hands."
            },
            {
              source: "Night clerk’s carbon",
              text: "A copy of Thursday’s six calls bears the captain’s receipt in pencil. “Entered for canvass.”",
              bin: 0,
              why: "The captain acknowledges putting this very list to work."
            }
          ],
          report: {
            id: "books",
            label: "Follow the clerk’s mistake",
            title: "Vale Sends a Man to 71 Salt Lane",
            deck: "Salt Lane runs out at forty. A door that never was gives the Post a way to trace six sick calls.",
            body: [
              "A fellow in a blue sash asked us the way to 71 Salt Lane. We went along. Beyond the last house we found a goat and a very good view of the river.",
              "The night clerk had turned 17 round in his haste. We print all six entries beside their twins in the captain’s book. Five doors were on his map already. The mistake was new.",
              "On the clerk’s carbon the captain has signed for the lot. At 17 the woman who rang for a doctor would like to know when she sent for a politician."
            ],
            after: "Reed reads our six pairs from the platform. Two families ask Mrs. Finch to use the back gate. The goat gets a blue rosette.",
            sales: 4, trust: 3, reform: 3, care: -2
          }
        };

      case 2:
        return {
          slug: "A hole in the lid",
          drafts: ["Sweepers Would End the Collection", "The Gang Would Keep the Bell", "What Shall Become of Friday’s Dime?"],
          claim: "The sweepers want to stop giving their dimes to the Blue Room.",
          cards: [
            {
              source: "Petition from the yard",
              text: "Eight sweepers sign beneath the words “An end to our payments to Salt Lane.”",
              bin: 0,
              why: "Eight men ask in writing to stop paying. They have yet to speak for the yard."
            },
            {
              source: "Minutes of the meeting",
              text: "By 41 hands to 8 the men vote to keep giving if they can choose the collector and give in private.",
              bin: 1,
              why: "Most of the gang would keep the collection under different rules."
            },
            {
              source: "Count at the pay window",
              text: "With the foreman outside, 41 dimes fall into a covered tea tin marked FOR THE NIGHT BELL.",
              bin: 1,
              why: "The men put up money of their own accord when the foreman leaves."
            },
            {
              source: "Hatter’s window",
              text: "The foreman has ordered a new derby, two sizes larger than the old one.",
              bin: 2,
              why: "The size of the foreman’s hat tells us nothing about the men’s wishes."
            }
          ],
          report: {
            id: "box",
            label: "Count the dimes in private",
            title: "Four Dollars Ten Without the Derby",
            deck: "The foreman steps outside. Bellweather’s street gang tries a collection with a hole just big enough for a dime.",
            body: [
              "The first man into the pay shed brought a tea tin. The second brought a nail. It took the two of them a minute to mend what was wrong with the mayor’s charity.",
              "Every man went behind the same sackcloth curtain. We heard a good deal of coughing and very little silver. Somebody had thought to put a sock in the tin.",
              "Forty-one dimes on the table. Eight men had signed to quit paying altogether. Which eight pockets kept their money on Friday is a piece of news we are happy to miss."
            ],
            after: "The gang elects a collector. Vale delivers an iron box and drops in the first dime for the photographer. The sock goes in next.",
            sales: 1, trust: 3, reform: -1, care: 4
          }
        };

      case 3:
        return {
          slug: "The Old Mint run",
          drafts: ["The Doctor Takes Mint Street", "The Old Mint Has Moved", "Two Roads to the Old Mint"],
          claim: "A doctor called to the Old Mint tonight should make for Mint Street.",
          cards: [
            {
              source: "Reform club steward",
              text: "“I’d wager Kit Lark knew the question before they pulled it out of the hat.”",
              bin: 2,
              why: "Even a rigged test would tell us nothing about the right street."
            },
            {
              source: "City directory, current issue",
              text: "Under OLD MINT the city printer gives a single address, 6 Mint Street.",
              bin: 0,
              why: "The city’s own guide sends a doctor straight to Mint Street."
            },
            {
              source: "Our reporter at No. 6",
              text: "The last wall came down in April. We find a timber yard where the coining room stood.",
              bin: 1,
              why: "The building in the directory is gone."
            },
            {
              source: "Caller’s sealed directions",
              text: "“Wait at the new ropewalk on Ferry Road. Every hand here still calls the works the Old Mint.”",
              bin: 1,
              why: "The caller gives the very gate where the doctor is wanted."
            }
          ],
          report: {
            id: "lark",
            label: "Run the errand with the directory",
            title: "Eight Minutes Lost on Page 93",
            deck: "Reed’s best scholar consults the city directory. Kit Lark knows the men who moved the machinery.",
            body: [
              "On page 93 the Old Mint is still doing business at 6 Mint Street. We followed the scholar’s doctor there and found a sawyer picking a splinter out of his cuff.",
              "When the rope makers moved out of the old coining room they took their dinner bell, two cats and the name of the place along to Ferry Road.",
              "Kit Lark sent his doctor there at once. The clerk who came last in spelling had eight minutes to spare. We invite Miss Reed to mark the directory."
            ],
            after: "Vale presents Lark with a silver watch. Reed asks for a street test. Lark sends her a map with the names people actually use.",
            sales: 3, trust: 3, reform: -2, care: 2
          }
        };

      case 4:
        return {
          slug: "The last quarter hour",
          drafts: ["A Charter or a Dark Bridge", "Light Without a Charter", "Two Prices for a Winter’s Light"],
          claim: "Only a twenty-year charter can get the bridge lit for the binders this winter.",
          cards: [
            {
              source: "Union’s signed quotation",
              text: "A ship chandler will supply, hang and tend oil lamps on both approaches and the span till March.",
              bin: 1,
              why: "The binders have a written offer for one winter without a gas charter."
            },
            {
              source: "Tram conductor",
              text: "“They say the mayor’s afraid of the dark. Never had him on my car to ask.”",
              bin: 2,
              why: "Vale’s supposed nerves have no bearing on the supply of light."
            },
            {
              source: "Bellweather Gas, directors’ vote",
              text: "The owners of every lamp on the bridge refuse to burn past eleven on any term short of twenty years.",
              bin: 0,
              why: "The only lamps in place come with the company’s twenty-year condition."
            },
            {
              source: "Bridge keeper’s permit",
              text: "The keeper has approved the chandler’s hooks and oil tanks for use this winter.",
              bin: 1,
              why: "The rival lamps have leave to go up on the bridge."
            }
          ],
          report: {
            id: "winter",
            label: "Take a ship’s lamp up the steps",
            title: "A Little Lighthouse for the Last Shift",
            deck: "A ship chandler lends the Post a lamp. At a quarter past eleven the binders show us just where to hang it.",
            body: [
              "We set the lamp on the top step. From the river it made a pretty picture. From the foot of the stairs it put every broken tread in shadow.",
              "A binder took it down three feet and held it out over the rail. Six hundred people could have seen where to put a boot. The bridge keeper marked the spot in chalk.",
              "Four cents a month on every gas meter would buy the promised light seven times over. The chandler will rent us a winter’s worth and take his hooks away in March."
            ],
            after: "Council takes the winter offer. Six binders come over abreast on the first night. The tram conductor rings his bell for them.",
            sales: 0, trust: 3, reform: 0, care: 4
          }
        };

      case 5:
        return {
          slug: "A borrowed seal",
          drafts: ["Reed’s Seal on the Scarlet Bills", "Who Put the Seal on the Bills?", "A Seal and a Disputed Order"],
          claim: "Clara Reed gave Inland Gas leave to print the forty thousand scarlet bills.",
          cards: [
            {
              source: "Printer’s paid invoice",
              text: "Inland Gas paid the whole account, from the first pot of ink to the last freight stamp.",
              bin: 2,
              why: "The bill settles who paid. It says nothing about Reed’s consent."
            },
            {
              source: "Inland’s reply to Reed",
              text: "“We regret your refusal of our offer to print forty thousand appeals at our expense.” Signed a week before delivery.",
              bin: 1,
              why: "The company itself acknowledges that Reed turned the offer down."
            },
            {
              source: "Reform committee rule book",
              text: "The little rising sun on every scarlet bill is the seal reserved for print runs Reed approves.",
              bin: 0,
              why: "The bills carry the committee’s usual mark of approval."
            },
            {
              source: "Engraver’s work order",
              text: "“Copy sun from enclosed Reform picnic ticket.” A pinhole in the ticket turns up on the new block.",
              bin: 1,
              why: "The printer could supply the seal without going near Reed."
            }
          ],
          report: {
            id: "refusal",
            label: "Enlarge the sun on the handbill",
            title: "The Sun With a Pin Through It",
            deck: "A ten-cent picnic ticket furnished the seal on forty thousand appeals for Clara Reed. We print it twice its size.",
            body: [
              "There is a white star in the middle of the Reform sun. On the original ticket you can put a pin through it. Somebody did, to fasten the ticket to a coat.",
              "The engraver copied the hole along with the sun. Inland Gas paid him and the printer too. For the use of Miss Reed’s good name it paid considerably less.",
              "Here is her refusal in full, with Inland’s acknowledgment beneath it. The company that wants our streets will have to bid for them in public if Reed wins."
            ],
            after: "The scarlet bills come down. Reed’s committee posts a list of every gift down to a boy’s penny. He comes back to see his name.",
            sales: 2, trust: 4, reform: 2, care: 1
          }
        };

      case 6:
        return {
          slug: "The brass checks",
          drafts: ["Nine Declarations From the Grave", "A Name Is a Poor Witness", "Which Nine Men Signed the Roll?"],
          claim: "Nine men on the barber’s roll were dead before their August declarations were filed.",
          cards: [
            {
              source: "Cemetery daybook",
              text: "Nine full names on the August papers appear in the spring burial returns.",
              bin: 0,
              why: "The burial dates put all nine names in the ground before August."
            },
            {
              source: "Railway pay office",
              text: "The brass check numbers on those nine declarations match the nine checks returned by the undertaker in spring.",
              bin: 0,
              why: "The works numbers tie the papers to the particular men buried."
            },
            {
              source: "Barber’s appointment slate",
              text: "Moss has set aside the last shave every Friday for the captain of Vale’s ward.",
              bin: 2,
              why: "The captain’s custom gives us no dates of death or proof of identity."
            },
            {
              source: "City directory",
              text: "For six of the nine names there are two men of that name in Bellweather, both in railway work.",
              bin: 1,
              why: "A name and a trade alone could put the wrong man in a grave."
            }
          ],
          report: {
            id: "nine",
            label: "Match the men by their brass checks",
            title: "Nine Numbers the Dead Gave Back",
            deck: "Two men can have the same name on the railway. They cannot draw Saturday’s wages on the same bit of brass.",
            body: [
              "We were well on the way to burying a perfectly good brakeman when he came in for a shave. A man of his name and trade went into the ground in April.",
              "The railway takes back a dead man’s pay check and punches a hole through the number. The undertaker signs the book. We found nine such numbers on fresh declarations at Abel Moss’s shop.",
              "We print the nine numbers with the dates of burial and filing. Reed’s lawyers may borrow our pencil to strike those names. We should like it back before they reach the other seventy-eight."
            ],
            after: "The judge strikes nine names and sends the papers to the prosecutor. Moss rolls up Vale’s blue banner and puts it on the high shelf.",
            sales: 3, trust: 4, reform: 2, care: 1
          }
        };

      case 7:
        return {
          slug: "The midnight relief",
          drafts: ["No Keeper for the Midnight Bell", "A Watch Beyond Election Night", "Who Stands Watch if Vale Goes?"],
          claim: "If Vale loses, there will be no trained clerk to answer a bell on election night.",
          cards: [
            {
              source: "Pledge from the night desk",
              text: "All six Blue Room clerks sign to take their usual turns on election night under either mayor.",
              bin: 1,
              why: "Every trained hand has offered to work through a change of mayor."
            },
            {
              source: "Opera house doorkeeper",
              text: "“Ten to one that key he waved opens his cigar case. I never tried it.”",
              bin: 2,
              why: "A guess about the key tells us nothing about the crew."
            },
            {
              source: "Orders posted in Salt Lane",
              text: "If Reed wins, the mayor dismisses the entire night staff the moment the result is read.",
              bin: 0,
              why: "The only crew now on duty has orders to go home if Vale loses."
            },
            {
              source: "Bell founder’s bill",
              text: "Reed paid extra for a bell guaranteed to carry clear across the square.",
              bin: 2,
              why: "A loud bell gives us no count of trained clerks willing to answer."
            }
          ],
          report: {
            id: "compact",
            label: "Write the first change of watch",
            title: "Who Takes the Bell at Twelve?",
            deck: "Six clerks make a night roster on the back of an opera bill. We take it across the square for two more names.",
            body: [
              "The trouble with midnight is that it comes on time. Election returns have been known to keep Bellweather up till three.",
              "We put a finger on the space between the last watch in Salt Lane and the first at City Hall. Kit Lark wrote himself in across the fold. Five more hands filled the week.",
              "Vale releases the crew for duty at City Hall. Reed furnishes the room. Both have signed for wages through March, whoever wins. The first man stays till his relief comes through the door."
            ],
            after: "The winter agreement goes up under the new bell. Mrs. Finch makes both candidates stand on the pavement while a small boy tries the pull.",
            sales: -1, trust: 4, reform: 0, care: 4
          }
        };

      case 8:
        return {
          slug: "The price of a V",
          drafts: ["Vale Offers to Yield the Night Desk", "Vale Would Keep His Hand on the Bell", "How Much Power Would Vale Surrender?"],
          claim: "In exchange for our endorsement, Vale offers to give up control of the night service.",
          cards: [
            {
              source: "Vale’s draft, last clause",
              text: "“I reserve to myself the appointment of every city clerk, including the keepers of the night bell.”",
              bin: 1,
              why: "Vale would still choose the people who answer the bell."
            },
            {
              source: "Vale’s draft, first clause",
              text: "“Mrs. Finch alone shall keep the book of calls. No member of my staff may demand a copy.”",
              bin: 0,
              why: "Handing the book to Mrs. Finch would cost Vale control of callers’ names."
            },
            {
              source: "Reed’s proposed order",
              text: "Every candidate for a clerkship must work a sum and send a doctor on a trial call.",
              bin: 2,
              why: "Reed’s terms can tell us what she would do. They cannot bind Vale."
            },
            {
              source: "Vale’s reply to the Post",
              text: "“Who sets the watches and gives a clerk his notice? I do, of course.”",
              bin: 1,
              why: "He means to keep command of the roster and the power to dismiss."
            }
          ],
          report: {
            id: "independent",
            label: "Print both offers beside the polls",
            title: "What One Letter Would Buy",
            deck: "A V buys a lock for the call book. An R buys a street test for clerks. Here are the terms and the way to your polling room.",
            body: [
              "We set the mayor’s offer in two columns. In the first Mrs. Finch gets sole charge of the names in the book. In the second Vale keeps the power to hire the hand that writes them.",
              "Clara Reed offers open books and a trial call for every would-be clerk. Out go the ward captains on her first morning, taking a fair street directory away under their hats.",
              "Each offer has a price in type. We decline to pay it. Below, in the space we saved, is every polling place in Bellweather, with a star beside each door that opens on a side street."
            ],
            after: "At six our copy boy chalks a star on the schoolhouse side door. By seven a line of voters runs round the corner, each with a finger on our list.",
            sales: 0, trust: 4, reform: 0, care: 2
          }
        };
    }
  }

  window.ElectionFiles = { get };
})();

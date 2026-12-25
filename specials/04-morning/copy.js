window.MorningCopy = [
  {
    title: "The Drowned Chamber",
    wire: "Crown, 1936. A storm tide drives Parliament from its benches. Under Article Nine, Veyra’s elected President may rule by decree until the fifth dusk.",
    brief: "Families wait on roofs in the Fen. Across the channel in the Quays, private launches rock at anchor.",
    stories: [
      {
        tag: "Town Hall",
        head: "Every Roof Goes on the Map",
        deck: "Ward clerks have pinned a linen map across the council chamber to take reports of stranded families.",
        caption: "Pins along the old river road",
        reaction: "Neighbors queue with wet rent books to prove which houses stood downriver.",
        wants: 1,
        demand: "Hear every ward in public"
      },
      {
        tag: "Fen Witness",
        head: "White Sheets Above the Water",
        deck: "A railway porter saw sheets tied to chimney pots where the night train used to cross the Fen.",
        caption: "A signal from the last chimney",
        reaction: "Porters hammer on cabin doors all along the waterfront, begging skippers to cast off.",
        wants: 0,
        demand: "Send every launch now"
      },
      {
        tag: "Customs Slip",
        head: "Bank Silver Gets a Lifeboat",
        deck: "Bank porters loaded strongboxes into empty launches while families stood waist deep beside the customs slip.",
        caption: "Silver under a canvas hood",
        reaction: "Fishwives sit on the mooring ropes until the banks promise seats for families.",
        wants: 2,
        demand: "Put families on bank boats"
      }
    ],
    orders: [
      {
        label: "Seize the harbor fleet",
        body: "Order every launch into the Fen at once. Owners lose their right to appeal before seizure.",
        after: "A launch noses up to a bedroom window. A boy climbs aboard with a dripping violin.",
        echo: "The violin dries by a stove in the Quays. The skippers have filed suit."
      },
      {
        label: "Hear the wards in public",
        body: "Let residents challenge the rescue list in open session. Boats will miss the slack tide.",
        after: "A laundress adds an entire alley to the map. Outside, the current turns against the oars.",
        echo: "The last boat from the laundress’s alley comes in by lantern light."
      },
      {
        label: "Strike a deal with the banks",
        body: "Banks will ferry families for free if each launch keeps a passenger space for silver.",
        after: "A girl rides astride a strongbox. Her father waits on the roof for the next boat.",
        echo: "The banks deliver their silver dry. A father in the Fen is still waving."
      }
    ]
  },
  {
    title: "The Harbor Queue",
    wire: "A relief ship docks at the Quays. Its flour sits in sealed crates while the bread queue curls twice around the harbor.",
    brief: "Customs needs a public tally to release the flour. Ridge bakers offer bread today against a share of tomorrow’s cargo.",
    stories: [
      {
        tag: "Supply Office",
        head: "Ridge Ovens Already Hot",
        deck: "Bakers have fired the long brick ovens and sent carts of yesterday’s loaves down the hill.",
        caption: "Bread carts on the switchback",
        reaction: "Children run beside the carts, holding up coins the bakers refuse to take.",
        wants: 2,
        demand: "Take the bakers’ offer"
      },
      {
        tag: "In Line",
        head: "We Can Count the Crates",
        deck: "Dockers chalk each crate on a warehouse wall. Their tally already runs past the customs figure.",
        caption: "Chalk strokes above the high water mark",
        reaction: "The queue elects two women to stand beside the scales and call out weights.",
        wants: 1,
        demand: "Count the cargo in public"
      },
      {
        tag: "Night Edition",
        head: "Flour Through the Back Gate",
        deck: "A cart left the bonded shed under black canvas, trailing white dust to a Crown hotel.",
        caption: "A white track in the cobbles",
        reaction: "Fists beat against the shed doors. Someone passes a crowbar over the crowd.",
        wants: 0,
        demand: "Break the customs seals"
      }
    ],
    orders: [
      {
        label: "Break the customs seals",
        body: "Release every crate by decree. The harbor loses its legal check on who takes the flour.",
        after: "Axes split the lids. A cook fills an apron with flour and runs for the soup kitchen.",
        echo: "Bread reaches the Fen before dark. The customs ledger ends halfway down a page."
      },
      {
        label: "Open the tally to the queue",
        body: "Give witnesses a right to dispute each weight. Harbor ovens will stand cold through lunch.",
        after: "The women at the scales find a false bottom. A cheer goes up from the hungry line.",
        echo: "The corrected tally hangs at the gate. The first loaves come out at midnight."
      },
      {
        label: "Buy bread on tomorrow’s flour",
        body: "Feed the queue from Ridge carts today. Give the bakers first claim on the next shipment.",
        after: "A baker saws loaves on the tailboard. The last cart leaves with a signed claim in its till.",
        echo: "The Ridge mills have bought up the bakers’ claims. They now set tomorrow’s price."
      }
    ]
  },
  {
    title: "The Silent Mast",
    wire: "The coast radio falls silent halfway through a gale warning. A march from the Quays turns uphill toward the transmitter in Crown.",
    brief: "The marchers want airtime. Pilots need weather bulletins. Union engineers want the keys in exchange for quick repairs.",
    stories: [
      {
        tag: "Coast Service",
        head: "Pilots Await the All Clear",
        deck: "Harbor pilots say a single weather bulletin from Crown would bring the fishing fleet safely through the bar.",
        caption: "Trawlers waiting beyond the breakers",
        reaction: "Pilots’ families bring their wireless sets to the palace gate and turn the knobs full up.",
        wants: 0,
        demand: "Reserve the tower for pilots"
      },
      {
        tag: "On Foot",
        head: "Boots Stop Beneath the Mast",
        deck: "The front rank sat down in the road and passed a handwritten list of grievances overhead.",
        caption: "A folded page changes hands",
        reaction: "Shopkeepers put loudspeakers in their windows so the back ranks can hear their own delegates.",
        wants: 1,
        demand: "Hear the marchers on air"
      },
      {
        tag: "Tower Alarm",
        head: "Glass Shards in the Radio Hut",
        deck: "A watchman found the transmitter valves smashed and a muddy boot print on the windowsill.",
        caption: "Broken glass on the tuning bench",
        reaction: "The engineers chain their spare valves inside a locker and demand the tower keys.",
        wants: 2,
        demand: "Give engineers the keys"
      }
    ],
    orders: [
      {
        label: "Commandeer the airwaves",
        body: "Give coast pilots the sole right to broadcast by decree. Silence every civilian station tonight.",
        after: "A pilot reads the depth over the bar. Police pull the plugs in every neighborhood studio.",
        echo: "The trawlers tie up safely. An empty microphone hangs from the marchers’ banner."
      },
      {
        label: "Hold a hearing on air",
        body: "Guarantee each district a turn at the microphone. Pilots must wait between speeches for weather reports.",
        after: "A docker reads the petition into the microphone. Offshore, a skipper circles the bar once more.",
        echo: "The petition comes back in four district accents from open windows across Crown."
      },
      {
        label: "Hand engineers the keys",
        body: "Trade control of the tower for immediate repairs. The union decides who gets a microphone.",
        after: "Fresh valves glow orange. The engineers wave a pilot inside and shut the door on a rival union.",
        echo: "The mast flashes again. A new brass lock bears the seal of the engineers’ union."
      }
    ]
  },
  {
    title: "The Courthouse Steps",
    wire: "The High Court rules that citizens may challenge any presidential decree in person. By moonrise a demonstration fills the square in Crown.",
    brief: "Petitioners block the judges’ entrance. Court clerks offer a public sitting outside. Stewards volunteer to clear a narrow lane.",
    stories: [
      {
        tag: "Court Notice",
        head: "The Bench Can Sit Outside",
        deck: "Clerks have carried the oak table onto the portico and laid out fresh paper for sworn testimony.",
        caption: "The court beneath a striped awning",
        reaction: "Petitioners bring kitchen chairs and arrange them in rows all the way to the fountain.",
        wants: 1,
        demand: "Hold court in the square"
      },
      {
        tag: "Front Rank",
        head: "A Lane Two Arms Wide",
        deck: "March stewards linked elbows to let an elderly clerk through, then closed ranks behind his coat.",
        caption: "A passage through the crowd",
        reaction: "Delegates tie white cloth around their sleeves and offer to escort the judges inside.",
        wants: 2,
        demand: "Let stewards guard the lane"
      },
      {
        tag: "Flash",
        head: "Stones at the Judges’ Windows",
        deck: "A paving stone tore through the robing room window and knocked a wig from its stand.",
        caption: "A judge’s wig in broken glass",
        reaction: "Shutters slam across the square. Shopkeepers plead for mounted guards to clear the steps.",
        wants: 0,
        demand: "Clear the courthouse steps"
      }
    ],
    orders: [
      {
        label: "Clear the steps by decree",
        body: "Send mounted guards to open the entrance immediately. Suspend the right to gather outside court.",
        after: "The judges walk in with spotless shoes. Hooves grind a bundle of signed petitions into the gutter.",
        echo: "Court is in session behind bare steps. Petitioners fish their signatures from a drain."
      },
      {
        label: "Seat the court outside",
        body: "Honor the ruling with a public sitting. Hearing every challenge will take the rest of the day.",
        after: "The first witness lays a ruined rent book on the oak table. The judges lean forward.",
        echo: "Clerks are still taking testimony under the awning by the light of bicycle lamps."
      },
      {
        label: "Entrust the lane to stewards",
        body: "Stewards guarantee the judges safe passage. In exchange they choose which petitioners enter first.",
        after: "The line opens like a pair of doors. A petitioner without an armband waits until dark.",
        echo: "White armbands now fetch the price of a good coat outside the courthouse."
      }
    ]
  },
  {
    title: "The Fifth Dusk",
    wire: "The ferry carries the districts’ ballot boxes to Parliament for the ratification count. The chamber floor is dry. Article Nine expires at dusk.",
    brief: "The vote will decide whether your decrees stand. District delegates offer to govern together while Parliament finds its feet.",
    stories: [
      {
        tag: "Election Office",
        head: "Every Seal Arrives Intact",
        deck: "Election clerks checked the wax against district stamps as each box came ashore at Parliament’s landing.",
        caption: "Four seals on a baize table",
        reaction: "A crowd gathers under the chamber clock to hear the certified result read aloud.",
        wants: 1,
        demand: "Honor the certified vote"
      },
      {
        tag: "Aboard Ship",
        head: "Four Districts Share One Table",
        deck: "Below decks, delegates from Crown, the Quays, the Fen and the Ridge drafted a caretaker pact on wrapping paper.",
        caption: "Four cups hold the corners down",
        reaction: "People pass copies of the pact down the landing steps, adding signatures in the margins.",
        wants: 2,
        demand: "Seat a caretaker council"
      },
      {
        tag: "Extra",
        head: "A Fifth Box in the Hold",
        deck: "A deckhand swears an unmarked box came aboard under a coal sack after the clerks went below.",
        caption: "A square shape under sacking",
        reaction: "Men with boat hooks bar the counting room and demand another night of presidential rule.",
        wants: 0,
        demand: "Set the count aside"
      }
    ],
    orders: [
      {
        label: "Extend rule by decree",
        body: "Set aside the count and keep emergency powers past dusk. Break the limit written into Article Nine.",
        after: "The chamber clock strikes. A guard turns the key on the boxes while your seal falls on fresh wax.",
        echo: "Past midnight, light spills from the palace windows. The ballot boxes stay under guard."
      },
      {
        label: "Accept the certified vote",
        body: "End rule by decree at dusk. Parliament must carry out the verdict, even where it undoes your orders.",
        after: "The clerk reads the result from the steps. You return the emergency seal to its velvet hollow.",
        echo: "For the first time since the flood, the night printer waits for Parliament’s copy."
      },
      {
        label: "Seat a caretaker council",
        body: "Accept the vote. When emergency powers lapse, each district gets a council seat and a veto.",
        after: "Four delegates squeeze behind the presidential desk. The first motion stalls over who gets the chair.",
        echo: "The council signs its first joint order at midnight. Four different inks dry on the page."
      }
    ]
  }
];

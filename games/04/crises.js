function crisis(s) {
  const picks = s.picks;

  if (s.turn === 2) {
    const quay = picks[0] === 1
      ? 'On the quay where Veyra landed your grain, families set fourteen empty plates.'
      : 'The crews’ families have set fourteen empty plates on the quay at Lume.';
    return {
      title: 'The Line at Lantern Bank',
      body: `A Veyran cutter has seized two Lume trawlers at Lantern Bank. Our chart puts the shoal a mile inside Orsena. Theirs puts it a mile inside Veyra. ${quay}`,
      art: 'sea',
      choices: [
        {
          label: 'Send cutters to bring them home',
          detail: 'Keep the bank open to our crews. A single warning shot could put every merchant ship in Lume at risk.',
          effects: { cash: -3, tension: 16, workers: 8, house: 5, interior: 13, foreign: -17, traders: -5 },
          headline: 'Veyra cuts towlines as our guns turn',
          result: 'The Veyran captain cuts both lines. By dusk the crews are eating on the quay. Our cutters stay out all night.',
          later: {
            after: 1,
            text: 'Underwriters double the war premium on freight into Lume.',
            effects: { inflation: 0.4, growth: -0.2 }
          }
        },
        {
          label: 'Post bond and close the bank',
          detail: 'Buy the crews’ release and keep cargo moving. Our trawlers must stay off the bank until a settlement.',
          effects: { cash: -4, tension: -14, workers: -7, families: 5, traders: 6, foreign: 15, interior: -13 },
          headline: 'Fourteen home, Lantern Bank closed',
          result: 'Every plate is filled. In the morning the skippers strip the nets off their boats and hang them in the rafters of the fish hall.'
        },
        {
          label: 'Fund a joint survey of the bank',
          detail: 'Pay for both survey crews. Our boats can fish while the chart is drawn, but so can Veyra’s.',
          effects: { cash: -6, tension: -7, workers: 5, house: -5, foreign: 12, finance: -15 },
          headline: 'Rival fleets share Lantern Bank',
          result: 'The trawlers return with a surveyor from each country aboard. They agree on the depth of the water and very little else.'
        }
      ]
    };
  }

  if (s.turn === 3 || s.turn === 7) {
    const names = { interior: 'Iven Cor', finance: 'Seda Renn', foreign: 'Tala Vor' };
    const ministers = Object.keys(names);

    if (s.turn === 3) {
      // In a tie, give the floor to the minister most exposed by the fishing decision.
      const first = ['foreign', 'interior', 'finance'][picks[2]] || 'interior';
      const weak = ministers.reduce((a, b) => s[b] < s[a] ? b : a, first);
      const demand = {
        interior: {
          title: 'Cor Wants the Keys',
          body: 'Interior Minister Iven Cor puts a broken padlock on your desk. Lume police waited six hours for leave to open a bonded grain store. Cor wants to sign emergency orders alone.',
          label: 'Give Cor emergency powers',
          detail: 'Let police open warehouses without waiting for a second seal. Bread gets cheaper. Merchants lose a safeguard.',
          effects: { interior: 21, traders: -8, families: 6, inflation: -0.4, press: -5 },
          headline: 'Cor opens Lume’s locked granaries',
          result: 'Cor sends grain to the night bakeries. At dawn a line of merchants forms outside the courthouse, each holding a broken lock.'
        },
        finance: {
          title: 'Renn Draws a Line',
          body: 'Finance Minister Seda Renn brings two paid invoices for the same tug at Lume. Each bears a different seal. Renn wants the sole right to sign emergency orders.',
          label: 'Give Renn the only spending seal',
          detail: 'Let Renn stop duplicate payments at source. Her freeze will catch some honest shipyards short of payroll.',
          effects: { finance: 21, cash: 5, workers: -7, growth: -0.3, house: -4 },
          headline: 'Renn freezes port accounts overnight',
          result: 'The tug owner returns a suitcase of notes. On Friday the shipyard cashier hands out slips promising wages next week.'
        },
        foreign: {
          title: 'Two Voices in Lume',
          body: 'Foreign Minister Tala Vor reads two cables sent to Veyra an hour apart. One offers talks. The other rules them out. Vor wants a single signature on emergency orders. Hers.',
          label: 'Put Vor in sole command',
          detail: 'Give Veyra one voice to negotiate with. Interior will have to clear even an urgent sailing order with Vor.',
          effects: { foreign: 21, tension: -12, traders: 6, interior: -13, house: -5 },
          headline: 'Vor takes charge of emergency orders',
          result: 'Veyra answers the first cable and quietly burns the second. Cor’s harbour police now queue at the Foreign Ministry for sailing permits.'
        }
      }[weak];
      const { title, body, ...concession } = demand;
      return {
        title,
        body: body + (s[weak] < 45 ? ' A letter of resignation awaits your reply.' : ''),
        art: 'assembly',
        choices: [
          concession,
          {
            label: 'Require two signatures by law',
            detail: 'Give Parliament a public register of orders. A second minister can catch abuses or hold up a rescue.',
            effects: { press: 8, house: 4, [weak]: -9 },
            votes: 2,
            headline: 'Parliament puts two seals on every order',
            result: `The first entry in the new register is a request for snowploughs. ${names[weak]} signs it and leaves the other line blank.`,
            later: {
              after: 1,
              text: 'The second seal arrives after the thaw. Milk spoils on the northern pass.',
              effects: { growers: -5, inflation: 0.3 }
            }
          },
          {
            label: 'Keep the seal at your own desk',
            detail: 'Clear the winter fuel claims yourself. Families get their coal and every disputed order carries your name.',
            effects: { cash: -3, families: 8, house: 5, [weak]: -17, press: -4 },
            headline: 'President signs through the night',
            result: `By sunrise the coal carts are moving. ${names[weak]} sends back the ministry seal in a plain envelope without a note.`
          }
        ]
      };
    }

    const record = {
      0: 'Under your emergency decree a single minister could sign for a boat. A clerk found a drawer of orders signed in advance.',
      1: 'Your law required two signatures. Both ministers claim they signed the same log at noon, in cities a day’s drive apart.',
      2: 'You kept emergency powers at your desk. The order bears your seal, stamped at three in the morning while you were asleep.',
      '-1': 'After Parliament rejected your two-signature bill, every ministry kept its own book. The same boat appears in all three.'
    }[picks[3]];
    const loyal = ministers.reduce((a, b) => s[b] > s[a] ? b : a);
    return {
      title: 'The Launch at the Lodge',
      body: `During the Orra flood a rescue launch left families on a school roof to ferry guests to a hunting lodge. ${record}`,
      art: 'assembly',
      choices: [
        {
          label: 'Open the launch inquiry to the public',
          detail: 'Let the families question ministers on live radio. Listeners will hear every contradiction in the cabinet’s story.',
          effects: { press: 10, families: 5, house: -5, interior: -10, finance: -10, foreign: -10 },
          headline: 'Flood families take the microphone',
          result: 'A mother reads the names of the children on the roof. The chairman stops the clock so she can finish. Nobody calls for a recess.'
        },
        {
          label: `Ask ${names[loyal]} to take the blame`,
          detail: 'Your most loyal minister can save the cabinet with a public apology. The lodge guest list will stay under seal.',
          effects: { [loyal]: -22, house: 7, press: -6, families: -4 },
          headline: `${names[loyal]} takes blame for lodge trip`,
          result: `${names[loyal]} reads the apology exactly as written. At the cabinet table that evening, the chair beside you stays empty.`
        },
        {
          label: 'Offer the families a private settlement',
          detail: 'Pay for new homes in return for silence. Ministers keep their jobs and reporters lose access to the witnesses.',
          effects: { cash: -7, families: 8, press: -9, interior: 10, finance: 10, foreign: 10 },
          headline: 'Orra families get keys, hearings cancelled',
          result: 'Each family receives a brass key and a copy of the silence clause. A reporter counts the new front doors from across the river.'
        }
      ]
    };
  }

  if (s.turn === 6) {
    if (picks[2] === 0) {
      const blockade = picks[5] === 2
        ? 'Veyra sent pumps for the Orra, but its navy still stops ships bound for Lume in reprisal for your cutters at Lantern Bank.'
        : 'Since you sent cutters to Lantern Bank, Veyra has stopped ships bound for Lume to search for arms.';
      const warning = s.tension >= 50
        ? 'This morning a gunboat fired across the lead ship’s bow.'
        : 'So far the boarding parties have carried only clipboards.';
      return {
        title: 'The Price of Passage',
        body: `${blockade} Three cargoes of seed wheat lie at anchor. ${warning}`,
        art: 'sea',
        choices: [
          {
            label: 'Escort the seed ships through',
            detail: 'Get wheat to the southern fields before sowing ends. Gunfire in the strait could stop trade altogether.',
            effects: { cash: -4, tension: 17, growers: 9, house: 5, traders: -6, foreign: -16 },
            headline: 'Seed wheat lands under naval escort',
            result: 'The first wagons leave Lume by midnight. Across the strait, Veyra extinguishes every lighthouse facing the port.'
          },
          {
            label: 'Invite neutral inspectors aboard',
            detail: 'Trade a week of lost sowing for a permanent end to Veyran searches. Port merchants back the deal.',
            effects: { cash: -3, tension: -13, foreign: 14, traders: 7, growers: -6, house: -4 },
            headline: 'Neutral flags end port standoff',
            result: 'The inspectors open sacks at random. By the time they clear the last hold, frost has sealed the ground along the lower Orra.'
          },
          {
            label: 'Haul seed over the northern pass',
            detail: 'Hire local drivers to bring in a second shipment. The Treasury pays twice and the dispute at sea drags on.',
            effects: { cash: -8, workers: 7, growers: 6, growth: 0.4, finance: -16, tension: 3 },
            headline: 'Mountain convoy saves sowing season',
            result: 'Lorries descend the pass in low gear, brake drums glowing. At Lume the harbourmaster adds another day to the anchorage bill.'
          }
        ]
      };
    }

    if (picks[2] === 1) {
      const opposed = s.workers < 50;
      const crowd = opposed
        ? 'Crews have chained the auction doors shut in protest.'
        : 'The fish hall votes to accept the offer.';
      return {
        title: 'Half the Catch',
        body: `A year after you posted bond, the Lume fleet still lies idle. Veyra will return the money and reopen Lantern Bank if our crews accept half their old catch. ${crowd}`,
        art: 'sea',
        choices: [
          {
            label: 'Reopen the bank on our own terms',
            detail: 'Let every trawler sail without a quota. Veyra will keep the bond and may send its cutters back.',
            effects: { workers: 10, inflation: -0.4, tension: 16, foreign: -15, traders: -5 },
            headline: 'Lume fleet sails past Veyran patrol',
            result: 'The first baskets sell in minutes. Out on the bank, a Veyran cutter follows the smallest trawler all the way home.'
          },
          {
            label: 'Seek a treaty for half the catch',
            detail: opposed
              ? 'Port deputies oppose the permanent quota. A win recovers the bond but may cost you the crews’ trust.'
              : 'With the crews behind you, ask Parliament to ratify the permanent quota and recover the bond.',
            effects: { cash: 4, tension: -12, workers: opposed ? -4 : 4, traders: 6, foreign: 14, house: -6 },
            votes: opposed ? -8 : -4,
            headline: 'Parliament ratifies Lantern Bank quota',
            result: 'Veyra returns the bond in the original envelope. Each skipper gets a book of numbered landing slips, enough for half a season.'
          },
          {
            label: 'Buy the idle boats for the Orra',
            detail: 'Pay owners to turn trawlers into river ferries. Flood villages need the crossings. Many deckhands would lose work.',
            effects: { cash: -7, tension: -6, families: 8, workers: -6, finance: -13, growers: 5 },
            headline: 'Lantern fleet finds work upriver',
            result: 'The first passenger is a girl with a bicycle. Her old school route took two hours around the washed-out bridge.',
            later: {
              after: 2,
              text: 'The new Orra ferries get fresh produce to Bellor before the morning market.',
              effects: { growth: 0.4, inflation: -0.3 }
            }
          }
        ]
      };
    }

    return {
      title: 'Two Flags, One Channel',
      body: 'Your joint survey at Lantern Bank has found a deep channel that cuts a day off the voyage to Lume. Orsena paid for the soundings. Veyra supplied the pilot. Both treasuries are printing toll tickets.',
      art: 'sea',
      choices: [
        {
          label: 'Claim the tolls for Orsena',
          detail: 'Collect the full fee from the first convoy. Veyra threatens reprisals and merchants warn of higher freight bills.',
          effects: { cash: 6, tension: 14, traders: -7, foreign: -14, house: 5, inflation: 0.4 },
          headline: 'Orsena collects first channel tolls',
          result: 'Renn holds up the first ticket in Parliament. At the far end of the channel a Veyran tug starts laying buoys across the entrance.'
        },
        {
          label: 'Put a toll treaty to Parliament',
          detail: 'Split the revenue with Veyra and guarantee safe passage. The opposition wants our survey costs repaid first.',
          effects: { cash: 3, tension: -12, foreign: 15, traders: 4, house: -5, finance: -9 },
          votes: -5,
          headline: 'Two flags fly over one tollhouse',
          result: 'The first collector takes payment in Orsenan notes. His Veyran colleague tears the ticket neatly down the middle.'
        },
        {
          label: 'Publish the chart and waive all tolls',
          detail: 'Open the channel to every ship. Trade picks up, but Orsena must pay for lights and local pilots lose their fees.',
          effects: { cash: -4, growth: 0.6, traders: 9, workers: -5, finance: -14, tension: 4 },
          headline: 'Free chart draws ships to Lume',
          result: 'The evening paper prints the chart across two pages. By sunrise a dozen captains have pinned it above their wheels.'
        }
      ]
    };
  }

  if (s.turn === 10) {
    const source = [
      'Your public inquiry printed a cropped photograph.',
      'The minister who took the blame kept a negative.',
      'A family you paid for silence has sold a photograph.'
    ][picks[7]];
    const file = ['the cutters’ orders', 'the secret bond terms', 'the survey instructions'][picks[2]];
    const hostile = s.press < 45;
    const reaction = hostile
      ? 'Hawkers are already shouting “Cover-up!”'
      : 'The Bellor Post offers you space to reply.';
    return {
      title: 'The Uncropped Photograph',
      body: `${source} The full print shows your secretary passing Veyra’s envoy a red case on the Orra launch. It held ${file}. ${reaction}`,
      art: 'city',
      choices: [
        {
          label: 'Release the entire Lantern Bank file',
          detail: 'Let readers check every page. The file clears your secretary of selling secrets but exposes a private Veyran pledge.',
          effects: { press: 11, house: 4, tension: 13, foreign: -19, traders: -4 },
          headline: 'Secret pledge found in Lantern papers',
          result: picks[6] === -1
            ? 'No money changed hands. The treaty Parliament rejected is there in draft, with the envoy’s private promise to sign. Veyra recalls him.'
            : 'No money changed hands. On page nine Veyra promised to recall a cutter if the meeting stayed secret. Its envoy leaves by night train.'
        },
        {
          label: 'Dismiss your private secretary',
          detail: 'Protect the diplomatic channel by placing the blame on one aide. Deputies want a dismissal. Reporters want the file.',
          effects: { house: 7, tension: -6, foreign: 12, press: -9, interior: -11, traders: 6 },
          headline: 'Secretary clears desk before noon',
          result: 'Your aide walks out carrying a hatbox. The photographer follows it down the steps, certain the missing papers are inside.',
          later: {
            after: 1,
            text: 'On the eve of the debate your former secretary hands the guest list to the press.',
            effects: { house: -4, press: -4 }
          }
        },
        {
          label: 'Take responsibility on live radio',
          detail: hostile
            ? 'Shield the cabinet and take calls from the Orra. With the papers against you, few families will believe your account.'
            : 'Take calls from the Orra and keep the file sealed. The Post will print your defence, but deputies want names.',
          effects: { press: hostile ? 4 : 8, house: -8, families: hostile ? -6 : -2, interior: 12, foreign: 10, tension: -7 },
          headline: 'President defends lodge meeting on air',
          result: 'You say the meeting kept ships apart. A caller from the Orra asks why the envoy needed the only rescue boat. The line stays open.'
        }
      ]
    };
  }
}

if (typeof module !== 'undefined') module.exports = crisis;

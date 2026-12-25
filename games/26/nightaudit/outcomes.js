(() => {
  'use strict';
  const { guests, result } = window.ReturningTide;

  // The object follows the tide, even when the guest takes the wrong key.
  const arrivals = [
    [
      {
        safe: 'Nell holds the pastille tin up to the lift bell. Three little notes go up the shaft and a floor of polished wood slides under her feet.',
        lost: 'Nell shakes the pastille tin. A little river water comes out, then three very faint notes. By the time you recognise the tune, her fur lies empty on the carpet.'
      },
      {
        safe: 'Nell pins the loose sequin back on her dress. Up among the palms the second moon turns gold. She steps into its circle and takes a bow.',
        lost: 'The sequin rolls off Nell’s palm and down a crack between the boards. She kneels to look. Through the crack you see her walking away under a tiny gold moon.'
      },
      {
        safe: 'Nell feeds her handkerchief through the brass slot. A sheet of music comes back, still warm from the iron. She goes through the first arch singing the missing verse.',
        lost: 'Blue ink runs down Nell’s wrist. She dabs at it with her handkerchief and little by little wipes herself away. Four wet lines of verse curl up on the carpet.'
      }
    ],
    [
      {
        safe: 'Kit hooks her flying helmet over the lift bell. The engine catches on the second try. As the cage rises she leans out to give you a splendid salute.',
        lost: 'The engine in Kit’s helmet begins to miss. She cups a hand over one ear. A bank of low cloud rolls through the lobby and takes her with it.'
      },
      {
        safe: 'Kit fits the pressed leaf to a bare twig in the Glasshouse. Green light runs all the way to the roots. Under the fig tree she finally closes her eyes.',
        lost: 'The green veins of the fig leaf spread across the floor like a river delta. Kit follows one narrow channel until she is a speck, then a wrinkle in the water.'
      },
      {
        safe: 'Kit lays her glove palm down on the sorting table. Five little postmarks bloom on her chart. She reads each town aloud as she walks under the arches.',
        lost: 'Kit pulls on her glove. The five town names slip up her sleeve. A sixth name vanishes from the book beneath your hand, leaving only the little dot over the i.'
      }
    ],
    [
      {
        safe: 'Iris holds the wedding band against the lift gate. The bell gives two quick taps and a soft one. This time she gets to open the door herself.',
        lost: 'Iris puts her ear to the wedding band. You hear her answer the knock, very softly. The chain settles in a small bright heap where she stood.'
      },
      {
        safe: 'Iris opens her locket among the palms. A strip of pink sky unrolls across the glass roof. She finds a bench with a good view and room for two.',
        lost: 'A thread of pink light escapes the locket and draws the harbour on the wall. Iris walks out between the cranes. The wallpaper peels away in one long, damp strip.'
      },
      {
        safe: 'Iris slips the supper napkin into a pigeonhole. A pencil rolls towards her across the sorting table. She sits down to write Albert a very long answer.',
        lost: 'The napkin unfolds itself across the desk. Beneath Albert’s line a second hand has written, “I’ve put it by.” You look up to thank Iris and find the lobby empty.'
      }
    ]
  ];

  const partners = [
    {
      reunited: 'Otis hears Nell take a breath on the other side of the door. His whistle comes in a beat late. She opens the door laughing and pulls him in.',
      quay: 'At the Quay, Otis steadies the gangplank out of habit. The boatman takes his elbow and helps him aboard. It’s been years since anyone helped him off with his coat.',
      lost: 'Otis turns his pay slip over to check the rehearsal time. A draught lifts it from his fingers. You hear his shoes hurrying after it, further and further below the floor.'
    },
    {
      reunited: 'Iris knows him by the way he twists his cap. “Look how far up I have to reach,” she says, and Robin bends his head to let her straighten his hair.',
      quay: 'You walk Robin down the steps to the Quay. Halfway down he takes your hand. He lets go when he has both feet on the deck and a good grip on the rail.',
      lost: 'Robin takes off his cap to show you the drawing. A gust turns the lining inside out. Where he stood, a trail of small wet footprints stops halfway across the tiles.'
    },
    {
      reunited: 'Emil raises two inky fingers in the doorway. For once Kit is near enough to catch them. She holds on while he tries to remember what he meant to say.',
      quay: 'Emil steps aboard at the Quay. He catches the light of the boat’s lantern in his silver cigarette case and sends a small square of gold up the winter garden wall.',
      lost: 'Emil polishes his cigarette case on his cuff. In the silver you see him turn a corner at the far end of the courtyard. The case snaps shut in your hand.'
    }
  ];

  function receipt(book, i) {
    const { expected, safe, reunited } = result(book, i);
    if (i < 3) {
      const scene = arrivals[i][expected];
      return safe ? scene.safe : scene.lost;
    }
    const scene = partners[i - 3];
    if (!safe) return scene.lost;
    return reunited ? scene.reunited : scene.quay;
  }

  const codas = [
    {
      together: 'At dawn Nell gives Otis the whole of the last verse. He sings in a lovely low voice that comes as a surprise to them both.',
      first: 'Nell finishes the encore alone. When she comes to the blackbird’s part she holds the silence for exactly as long as Otis used to whistle.',
      quay: 'From his seat in the bow Otis hears a real blackbird try the first few bars of Nell’s song. He teaches it the rest.',
      neither: 'The piano stool is tucked away. On the dusty lid, side by side, are the marks of Nell’s little glass and Otis’s big mug.'
    },
    {
      together: 'Over breakfast Kit admits she moved her break to match Emil’s. He laughs so hard he has to put his cup down. He’d moved his, too.',
      first: 'At first light Kit waves across the courtyard. The window of the print room gives her back a small, perfect copy of her own hand.',
      quay: 'On the deck Emil makes a paper plane out of his ticket. He writes Kit’s name under one wing and tucks it inside his coat.',
      neither: 'Daylight fills the narrow courtyard between Kit’s window and Emil’s press. On each sill an ashtray holds a little circle of sky.'
    },
    {
      together: 'On the steps Robin takes off his coat and puts it round Iris. This time it’s her turn to sleep through the sunrise.',
      first: 'Iris watches the sun come up. She tries to picture Robin as a grown man and finds she can only get as far as his shoes.',
      quay: 'Robin sits on the boat with his cap on his knees. In the drawing he gives Iris a warm coat with enormous pockets.',
      neither: 'When the mist lifts, two dry patches show on the kitchen steps, one just wide enough for Iris, the other the size of a boy.'
    }
  ];

  function pair(book, i) {
    const scene = codas[i];
    const second = result(book, guests[i].partner);
    if (second.reunited) return scene.together;
    if (second.safe) return scene.quay;
    return result(book, i).safe ? scene.first : scene.neither;
  }

  const dawns = {
    all: {
      title: 'Passage for six',
      text: 'At the sound of your bell three pairs of shoes go down the gangplank, then three more. The ferry draws away. Halfway across, somebody starts to sing. You go out on the steps to listen and feel the whole hotel lean a little towards the music.',
      hint: 'Reunite all three pairs, then ring the bell.'
    },
    some: {
      title: 'The return fare',
      text: 'You ring the bell. As the ferry pulls away, two people at the rail wave with their free hands. Their other hands are tightly clasped. Under the bell you find a little stack of coins, enough to bring the boat back for the names the river took.',
      hint: 'Reunite one or two pairs, then ring the bell.'
    },
    alone: {
      title: 'Single fares',
      text: 'You ring the bell and the ferry noses out into the mist. At the ticket window the long pink tickets for two are still wound tight on the roll. You tear one off and fold it into a boat. The current carries it out after the ferry.',
      hint: 'Ring the bell without reuniting any pairs. Guests saved at the Quay count as singles.'
    },
    stay: {
      title: 'The long watch',
      text: 'You leave the bell alone. The ferry rises against the steps with the tide, one stair at a time. At six the kitchen sends up a pot of tea and two cups. You turn the spare chair round to face the river and pour a little into each.',
      hint: 'Choose Keep watch at dawn with any number of pairs reunited.'
    }
  };

  window.TideOutcomes = { receipt, pair, dawns };
})();

/* Each entry contains an archival caption, a literal description of the
   exhibited panel, the registered hand and a chain of custody. */
(() => {
  'use strict';
  const work = (plate, title, caption, seen, hand, year, buyer, received, changes = {}) =>
    ({plate, title, caption, seen, hand, year, buyer, received, donor:buyer, ...changes});
  window.ProvenanceFiles = [
    {
      title:'The Midnight Exchange', room:'West Gallery',
      brief:'One painting is a copy. Compare each scene with the catalogue note beneath it, then flag the impostor.',
      story:'At the ninth bell, the west doors opened for a visitor who cast eight shadows. The keeper swears that all three frames stayed on their hooks.',
      works:[
        work('beacon','Saltwater Beacon',
          'Two red bands circle the white tower. A single sail passes the rocks.',
          'A white lighthouse with two red bands and a red roof stands above breakers. One ivory sail crosses to the right of the rocks.',
          'reed',1871,'Copper Wharf',1874),
        work('heron','The Heron’s Vigil',
          'A white heron stands beneath a crescent moon, among pink lilies.',
          'A white heron stands in blue water among pink lilies. A full, round golden moon shines behind the bird.',
          'thorn',1873,'The Silk Rooms',1877),
        work('citrus','A Bitter Summer',
          'Three whole oranges in a blue bowl. One cut half rests on the table.',
          'Three whole oranges sit in a decorated blue bowl. A single orange half lies cut side up on the table to the right.',
          'gale',1876,'South Arcade',1881)
      ],
      suspect:1, proof:[0],
      hints:['Look at the sky in the first two paintings. Compare the shapes with the written notes.','A crescent is a thin curve. Which artist was supposed to paint one?'],
      reason:'The catalogue calls for a crescent. The heron on this panel keeps watch under a full moon. The tower stripes, sail and oranges all check out.',
      ending:'A curl of fresh gold leaf falls from the moon. Folded inside it is a ticket to the printers’ fair.'
    },
    {
      title:'The Printer’s Hand', room:'Print Cabinet',
      brief:'The copy is flawless in colour. Find the one panel whose signature differs from the guild register.',
      story:'The guild taught its printers to hide a counting mark in every flourish. A counterfeiter can learn the sweep of the pen and still lose count.',
      works:[
        work('moth','The Silk Herald',
          'An ivory moth spreads its wings between two flowering branches.',
          'An ivory moth with broad upper wings and two trailing tails rests between sprays of flowers.',
          'thorn',1878,'The Silk Rooms',1884),
        work('ship','The Last Ferry',
          'A ship with red sails runs before a low sun. White foam at the bow.',
          'A red-sailed ship crosses a strip of golden light. White breakers curl around its dark hull.',
          'reed',1874,'Salt Exchange',1881),
        work('balloon','Aether Post',
          'A striped balloon carries a wicker basket above the city roofs.',
          'A large balloon in alternating red and golden stripes floats above rooftops and clouds. A woven basket hangs below it.',
          'gale',1877,'The High Dock',1883,{altered:true})
      ],
      suspect:2, proof:[1],
      hints:['Use Signatures. Compare the small finishing marks at the right of each flourish.','Gale’s register shows three short strokes. Count the strokes on the balloon panel.'],
      reason:'Gale closes every signature with three small strokes. Aether Post has only two. The other guild marks match their registered specimens.',
      ending:'Blue dust clings to the short stroke. Only the auctioneers in the Hall of Echoes use that particular powder to dry a receipt.'
    },
    {
      title:'A Debt of Years', room:'Hall of Echoes',
      brief:'Each auction buyer later donated the same work to the museum. Find the impossible chain in the sale records.',
      story:'The Hall of Echoes keeps two books. Auction slips name the buyer. The museum’s intake ledger records who delivered the work, and when. Neither book has ever been backdated.',
      works:[
        work('mountain','A Gate of Snow',
          'A scarlet gate opens onto the snowy peak across the lake.',
          'A red gateway stands between dark pines. Its opening frames the lake and a mountain capped with snow.',
          'gale',1886,'The High Dock',1883),
        work('fish','Thread of Gold',
          'Two carp turn in opposite directions between lily pads.',
          'One orange and one pale carp swim head to tail in a pool with floating lily pads.',
          'reed',1879,'Copper Wharf',1886),
        work('city','Bellfall',
          'A clock tower rises above an arched bridge at sunset.',
          'A tall clock tower and an arched stone bridge stand over a canal in the last light of day.',
          'thorn',1883,'Salt Exchange',1885)
      ],
      suspect:0, proof:[2],
      hints:['Read each sale slip from the auction down to the museum receipt. Names alone are not enough.','The year on a museum receipt must be later than the year the donor bought the panel.'],
      reason:'The High Dock gave A Gate of Snow to the museum in 1883, three years before buying it in 1886. Both other donations follow their auctions.',
      ending:'Under the false receipt is a second sheet. Someone has been buying varnish by the gallon in the name of the restoration studio.'
    },
    {
      title:'The Restorer’s Alibi', room:'Mirror Court',
      brief:'Every work has a repair slip. One change went beyond the repairs authorised in the sale records. Find it.',
      story:'A flood ruined the lower gallery. The studio listed every authorised repair on the sale records. A repaired painting or signature may differ from the original catalogue. An unlisted change exposes the copy.',
      works:[
        work('stage','Curtain Call',
          'Blue curtains part to reveal a single gilded star above the stage.',
          'Two rich red curtains open on a dark stage. A single large gold star hangs in the centre.',
          'reed',1880,'The Silk Rooms',1882,{repair:'Blue curtains repainted in red.'}),
        work('swans','Winter Oath',
          'Two white swans face each other on a dark, still lake.',
          'Two white swans face each other on an indigo lake, their curved necks almost touching.',
          'thorn',1875,'Copper Wharf',1880,{altered:true,repair:'Second diamond added to the signature.'}),
        work('fox','The Last Ember',
          'A sleeping fox curls around a tail with a black tip.',
          'A sleeping red fox is curled among snowy branches. A pale wash covers the snow. The end of the fox’s tail is bright white.',
          'gale',1881,'South Arcade',1887,{repair:'Pale wash added to the snow.'})
      ],
      suspect:2, proof:[0],
      hints:['Check the repair line in Sale records. It can excuse either a difference in the image or a difference in the signature.','The red curtains and the extra diamond were authorised. Look at the tip of the fox’s tail.'],
      reason:'Only the snow was to be retouched. The fox’s tail should end in black, yet its tip is white. The red curtains and the second diamond on Winter Oath both have written approval.',
      ending:'The copy’s backing is a torn auction poster. Three lots remain in the Grand Salon. The doors are about to close.'
    },
    {
      title:'The Ninth Stroke', room:'Grand Salon',
      brief:'Each original has one filing error. The copy has two discrepancies. Find it and cite both kinds of evidence.',
      story:'The last sale was held in silence. Every lot was entered with one error. The thief introduced a second error on a single lot. Count a mismatch in the picture, the registered mark or the chain of custody once each.',
      works:[
        work('owl','The Keeper',
          'An owl with golden eyes perches under three large stars.',
          'A dark owl with two golden eyes perches on a branch. Four large, four-pointed gold stars hang above it.',
          'thorn',1884,'The Silk Rooms',1886),
        work('hour','The Stolen Hour',
          'A golden hourglass hangs inside a ring. Red sand runs through it.',
          'A gold hourglass hangs in a circular ring against a starry sky. Red sand falls from the top bulb into the bottom one.',
          'reed',1882,'Salt Exchange',1887,{altered:true,donor:'South Arcade'}),
        work('mask','The Ninth Face',
          'A golden mask with a single teardrop rests on purple folds.',
          'A gilded mask with a single turquoise teardrop lies on a field of pleated violet silk.',
          'gale',1885,'Copper Wharf',1881)
      ],
      suspect:1, proof:[1,2],
      hints:['The buyer must donate the panel in a later year. Check both the names and the years. Then compare the marks on any suspect panels.','The owl has an extra star. The mask has a date error. Check who donated the hourglass and how its signature ends.'],
      reason:'The Stolen Hour has a single dot where Reed signed with two. Salt Exchange bought it, yet South Arcade donated it. The owl has one extra star and the mask has one reversed date sequence.',
      ending:'Behind the hourglass hangs a key, still warm. Nine shadows slide back into one as the real panels return to their frames. By morning the only thing missing is a minute from the clock.'
    }
  ];
})();

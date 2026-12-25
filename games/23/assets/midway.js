/* The midway sale. Lot numbers and object keys are part of the save format.
   Each centrepiece conceals one of the pier photographer's glass plates. */
(() => {
  'use strict';
  const lots = [
    {no:41, row:'Painted Horses', size:'12 × 15 ft', keys:['organ','horse','punch'], values:[190,135,65], rivals:['kit','gus'], asks:[60,140,160], plate:0},
    {no:54, row:'Lantern Walk', size:'10 × 12 ft', keys:['viewer','fan','bell'], values:[175,140,90], rivals:['vera','kit'], asks:[80,200,180], plate:1},
    {no:72, row:'Winter Garden', size:'14 × 16 ft', keys:['swan','glasses','drum'], values:[240,160,100], rivals:['gus','vera'], asks:[100,240,200], plate:2}
  ];
  window.MidwayLots = lots;

  const items = {
    organ: {
      name: 'The Penny Orchestra',
      glimpse: 'A little barrel organ. Someone has put fresh oil on the crank.',
      mark: 'A crooked star on the lid. In the wood below it, “L. PIKE · LAST ROUND · 12 DEC”.',
      history: 'Len Pike could mend a tune with a packet of dress pins. His son used to drop the bad pins through the floorboards to hear if the tide was in.',
      verdict: 'Each brass pipe carries the same scratched star. Even the shortest pipe has a dent where Len held it in his teeth.',
      authentic: true,
      heir: 'Gus Pike',
      letter: 'He left one note flat so I’d know our organ from the one round the corner. I still whistle it wrong.'
    },
    horse: {
      name: 'Buttercup',
      glimpse: 'A carved carousel horse with a gold mane. The paint is thin over one ear.',
      mark: 'A child’s tooth is tucked up under the saddle in a square of butter paper.',
      history: 'No one could make little Dot Moss open her mouth for the dentist. Two turns on Buttercup and a collision with the gold ear saved her mother half a crown.',
      verdict: 'The grain runs through the repaired ear and down the neck. Carved from a single piece of lime, with a much later coat of paint.',
      authentic: true,
      heir: 'Dot Moss',
      letter: 'My granddaughter has the gap in exactly the same place. We tried to whistle through it together.'
    },
    punch: {
      name: 'The Gatekeeper',
      glimpse: 'A brass ticket punch. The jaws make a very small star with one short point.',
      mark: 'Strip of pink tickets in the spring. All numbered 0, all punched twice.',
      history: 'A penny bought you a turn on the horses. Two got you a turn and a bag of sweets. The cashier kept the zeroes in a tobacco tin behind the clock.',
      verdict: 'The star has a broken tip, the exact shape of the hole in every surviving ticket from the west gate.',
      authentic: true,
      heir: 'Rita Nash',
      letter: 'I worked the gate before I went to the pictures. Two punches meant the grown-up could come too.'
    },
    viewer: {
      name: 'Two Eyes on the Pier',
      glimpse: 'A wooden stereoscope. Two little windows look out on a single sea.',
      mark: 'Behind the slide cradle, a pencilled instruction. “Bert, stand on the chair. Get the beds in.”',
      history: 'Bert Penn made threepence a head showing holidaymakers the view from the top of the lighthouse. The actual lighthouse cost a penny, but there were a hundred and sixteen steps.',
      verdict: 'Hand-ground prisms bend both views inwards. A repair slip in the hood gives the Gazette’s old telephone number, 4.',
      authentic: true,
      heir: 'Ruth Penn',
      letter: 'Dad only had one good eye. He had to ask Mum every time if the ship came right out of the picture.'
    },
    fan: {
      name: 'A Breath of Japan',
      glimpse: 'A folding fan. A flock of cranes rises out of a river the colour of tea.',
      mark: 'A blue laundry number on the guard. Someone has added a little fishing line to the beak of the last bird.',
      history: 'Sister Dawes brought a fan back from her honeymoon. Whenever she opened it on the ward she would say “Yokohama” and let the children guess how long it took the boat to get there.',
      verdict: 'Behind the gilded paper there’s a pier admission tariff in English. A souvenir from the Japanese Garden, a five-minute walk from the baths.',
      authentic: false,
      heir: 'Vera Dawes',
      letter: 'My husband got one afternoon off to get married. We made it all the way to Japan and still had time for a bun.'
    },
    bell: {
      name: 'The Night Bell',
      glimpse: 'A brass desk bell with a worn black button. There’s a wool stocking in the dome.',
      mark: '“WARD 4 · ONE FOR TEA · TWO FOR TROUBLE.” Below that in smaller writing, “THREE FOR LEN”.',
      history: 'The bell at the foot of the stairs rang all the way down to the boiler room. Len Pike stood in for the stoker on quiet nights at the pier.',
      verdict: 'A matching pair of rivet holes puts it on the night desk in the old hospital photograph. The stocking is doing the work of a broken damper.',
      authentic: true,
      heir: 'Peter Low',
      letter: 'One night I rang three times just to see. He came upstairs with his hair wet and beat me at draughts.'
    },
    swan: {
      name: 'The Silver Swimmer',
      glimpse: 'A clockwork swan. A line of tiny wheels runs under its belly.',
      mark: 'A paper collar round the axle. “To Gus, for the long ride home. Dad.”',
      history: 'The swan was the first prize in the shooting gallery for nine consecutive summers. One wet December Len Pike knocked down all six ducks and paid the stallholder out of his Christmas club.',
      verdict: 'The neck is made of overlapping silver scales. Each carries a minute maker’s punch, even the one hidden beneath the breast.',
      authentic: true,
      heir: 'Gus Pike',
      letter: 'I used to set her off at the foot of the bed and pretend to be asleep when she got to the pillow. Dad did the voice.'
    },
    glasses: {
      name: 'The Gods',
      glimpse: 'A pair of pearl opera glasses. The velvet has a salt ring the size of a teacup.',
      mark: 'An address scratched into the bridge. “G. PIKE, THIRD WINDOW FROM THE END.”',
      history: 'At the Palace you put a deposit down for these and got it back when you returned them. The third pair in the rack was checked out one Christmas and never checked back in.',
      verdict: 'Steam has lifted a corner of the pearl. Beneath the printed swirls is the same black tin as the cheaper pairs in the back row.',
      authentic: false,
      heir: 'Billy Bell',
      letter: 'Mum put down the deposit. I have it here in an envelope with “when he’s better” on the front.'
    },
    drum: {
      name: 'The Smallest March',
      glimpse: 'A toy snare drum striped in red and cream. The sticks are different lengths.',
      mark: 'A tune written in dots on the skin. There’s a rest long enough for a very big breath.',
      history: 'Peter Low was put in charge of the percussion because he was the best at counting. The boy in the next bed did the cymbals with two enamel plates.',
      verdict: 'The manufacturer’s lithograph is intact beneath the cord. Even the clumsy knot appears in the toy shop catalogue.',
      authentic: true,
      heir: 'Peter Low',
      letter: 'I was allowed one proper bang on the drum when they took the plaster off. You could hear it on the ferry.'
    }
  };
  Object.assign(window.AUCTION_STORIES.items, items);

  window.AUCTION_STORIES.links.push(
    {pair:['organ','punch'], title:'The crooked star', text:'The missing point fits the notch in the lid. Len could sign the day’s takings with a squeeze of his hand.'},
    {pair:['horse','book'], title:'The price of a tooth', text:'Tucked in the ledger is Dot’s first pay slip. On the back she’s worked out how many turns on Buttercup it will buy. She’s allowed sixpence for the dentist.'},
    {pair:['viewer','camera'], title:'Two of everything', text:'Bert marked two sets of footprints on the studio floor, a handspan apart. He only ever needed one camera to take a stereo pair.'},
    {pair:['fan','ship'], title:'The slow boat', text:'The fishing line on the fan is the same pale silk as the rigging on Peter’s cutter. Sister Dawes kept a whole shipyard in the drawer of her bedside table.'},
    {pair:['bell','organ'], title:'Three rings', text:'The little pipe in Len’s organ is pitched just below the bell. From the night desk you could play the first two notes of the carousel waltz.'},
    {pair:['glasses','key'], title:'On loan from Box Two', text:'Under the tassel there’s a dot of nail varnish. The left eyepiece has one too. In the dark, Mrs Bell could always find her things.'},
    {pair:['swan','drum'], title:'The long rest', text:'Wind the swan and count the beats. The long pause is exactly enough time for her to turn round at the pillow and make a bow.'}
  );
})();

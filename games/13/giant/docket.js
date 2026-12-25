window.GIANT = {
people:{
 ada:['Ada Crane','Stage magician','At the footlights, she saw the shape of the knife. She and Leo have done the same trick for twelve years.'],
 fenn:['Fenn Moss','Scene painter','Paint under his nails. A brand new set of brushes in his pocket. A week ago he couldn’t afford lunch.'],
 rue:['Rue Voss','Theatre owner','Her mother painted the silk. Tomorrow morning she was due to present it to the city.']
},
file:{
 A:['The programme','9:17 PM · The Meridian','Crane & Pike in THE DIVIDED LADY. At the ninth bell, Pike calls “Tonight I cut her in half!” Crane enters the cabinet. A stage knife is handed up from the front row. No blade is to touch the cloth.','The threat appears in the printed script. The programme predates the row over pay.'],
 B:['Floor inspection','8:45–9:28 PM · Stage','Wet varnish, from the two-metre brass mark to the cloth at six metres. One seal across each side door. At 9:28 the finish was still soft. No marks or tracks. Both seals intact.','Nothing crossed the wet strip. The first two metres, including the puppet rail, were dry.'],
 C:['The knife','Collected at 9:22 PM','The brass handle bears a smear of cobalt. Under light pressure the blade retracts completely. The edge is rolled flat. The blue smear contains paint and no silk fibres.','The stagehand identified this knife by a dent in the guard. It is the only knife returned from the act.'],
 D:['The cut figure','Paint loft · Drop box','A forty-centimetre black card figure, jointed on a wooden spine with a crooked top hat. A brass shoe fits the one-metre puppet rail. On the backing sheet, in Fenn’s writing, “I cut Pike. Pay me double.”','A thumbprint in fresh cobalt crosses both the waste card and the silhouette.'],
 E:['Box C counterfoil','9:05 PM · Usher’s roll','Admitted alone — R. Voss. The attendant watched her sign and punched through both halves. At 9:21 the same attendant released the private stair. No one else entered or left.','The letters identify a seat, not what the occupant did there.'],
 F:['Auction catalogue','Lot 17 · Private sale','Nine Bridges, painted silk by the late founder of the Meridian. Provenance mark — a tiny seventh boat stitched in silver. Sold at noon on the owner’s signed instruction.','The gift announced for tomorrow is also called Nine Bridges. A title alone cannot identify a cloth.'],
 G:['Freight copy','6:40 PM · River depot','Crate 17. Nine Bridges, rolled under glassine. Seventh boat in silver thread inspected by buyer. Crate sealed in the railway van at 6:40. Destination Northport.','The train left at seven. The show began at nine.'],
 H:['Cue correction','9:12 PM · Call desk','The magician’s star is struck out. In red pencil, “Cancel giant cue. No fly movement until the floor clears.” Countersigned by the deck crew.','The cancel slip went to every public station. One private lever never appeared on the call sheet.'],
 shadow:['Shadow study','Bench I · Projection','The 180 cm actor would have to stand 4.5 m from the lamp, on the unbroken varnish. The 40 cm puppet casts the same 240 cm shadow from the dry one-metre rail.','Height alone cannot identify the figure. The floor eliminates the actor.'],
 silk:['Silk study','Bench II · Fibres','No cut fibres. Both edges are finished. A blue chain stitch joining two separate panels could be withdrawn from one end.','The split was prepared before the curtain rose.'],
 rig:['Cue study','Bench III · Mechanics','A double yoke links the puppet to the loose blue stitch. The same pull raises the knife and releases the seam. The only working control runs to Box C.','The painter’s station cannot operate this mechanism.']
},
// Each line has an optional gate, a challenge, an admission and a permanent record.
lines:[
 {id:'giant',w:'ada',name:'The silhouette',say:'I know that bent hat. Two metres forty, right up to the gilt stripe. The knife fell and the silk came apart. That was Leo.',press:'His hat reaches a metre eighty. The top of the shadow touched the 240 mark. I measured afterwards.',proof:'shadow',answer:'I’ve spent my life making small things look enormous. I didn’t think anyone would do it to me.',note:'Ada saw a projected figure, not Leo on the wet stage.',hint:'Make both objects cast the same shadow. Check the floor certificate.'},
 {id:'threat',w:'ada',name:'The threat',say:'“Tonight I cut her in half.” A new line, after they docked his wages. I thought he meant the painting.',press:'You would remember a threat like that. I’d never heard him say it before that night.',proof:'A',answer:'Page three. There it is in print. Twelve years I’ve climbed into that cabinet and I’ve never listened to the patter.',note:'Leo’s apparent threat is printed patter for the cabinet act.',hint:'Check the printed running order.'},
 {id:'knife',w:'ada',name:'Blue on the blade',say:'The blue on his knife was silk. I saw the blade. It could have gone straight through the screen.',press:'The knife with the brass guard. There’s a dent where I dropped it on the tram.',proof:'C',answer:'It folds away. You’re right. Leo used to put it against his heart to frighten the apprentices.',note:'The retractable blade was stained with paint, not silk.',hint:'The court has the original prop. Check its edge.'},
 {id:'cue',w:'ada',name:'The ninth bell',after:'giant',say:'I gave the giant cue as usual. If anything went wrong up there, that was my doing.',press:'I sign a cue with a little star, like this one on my hat. There ought to be a copy in the call desk.',proof:'H',answer:'I scratched out my own call. Fenn is nineteen. I thought you would take my word and let him go.',note:'Ada cancelled the public cue before the shadow rose.',hint:'A star is her mark. Ask the call desk.'},
 {id:'painter',w:'fenn',name:'The cutout',say:'I never put a knife to anything shaped like Leo Pike. You can have my hands if I did.',press:'The bent hat and the little blade? I never made those. I only did the paint.',proof:'D',answer:'They paid double for the little man. I thought it was an encore. The note was a bill for cutting card.',note:'Fenn made the double for a fee. His note concerned the puppet.',hint:'A pattern survived in the paint loft.'},
 {id:'floor',w:'fenn',name:'The floor',say:'You could walk right up to the silk. The boards were dry by nine.',press:'We shut the side doors at a quarter to nine. Ask the inspector what it felt like under his thumb.',proof:'B',answer:'The inspector sank a thumbnail into it after the show. I’d have left prints like a duck in custard.',note:'The wet strip had no footprints after the show.',hint:'Look at the closing inspection time.'},
 {id:'seam',w:'fenn',name:'The tear',say:'It was one piece of silk. A blade parted the weave in front of my eyes.',press:'Two white lips, with little holes all down both sides. Torn threads look that way in the dark.',proof:'silk',answer:'I painted two panels to match. The owner said the join was for folding. I was too pleased with the money to ask.',note:'Fenn painted two new panels. A removable stitch joined them.',hint:'Examine the edges under magnification.'},
 {id:'buyer',w:'fenn',name:'Who paid?',after:'painter',say:'I never saw the customer. The envelope came through my door with the notes inside.',press:'No, I couldn’t name her. She counted the notes twice into my hand and said she wanted my silence as well as my work.',proof:'bluff',answer:'Rue Voss. She wanted a copy by supper. I helped her roll the old silk into a long crate. The carter left this underneath.',note:'Fenn identifies Rue as the buyer and hands over the freight copy.',hint:'Did the money come through the door or into his hand? Press him, then call a bluff.'},
 {id:'owner',w:'rue',name:'The original',say:'That was my mother’s silk up there. It never left this building before the show.',press:'Seven little boats. She stitched the last one in silver. No copyist ever noticed that last one.',proof:'G',answer:'It left before supper. The porter wanted to fold it. I made him send for a longer van.',note:'The original went by rail before the audience arrived.',hint:'Fenn’s customer can lead you to a record of the seventh boat.'},
 {id:'seat',w:'rue',name:'Her seat',say:'I was with the orchestra all through the performance. Box C was empty.',press:'You need the usher for that sort of question. He knows my face as well as his own.',proof:'E',answer:'The orchestra was a better story. I was alone in the box. You must allow a woman somewhere to cry.',note:'Only Rue occupied Box C for the full interval around 9:17.',hint:'Follow the ticket that required a signature.'},
 {id:'control',w:'rue',name:'The lever',after:'seam',say:'The painter could have worked that line from the loft. There is no connection to the private boxes.',press:'A loop of blue cord, a little brass handle. Anyone on the public circuit could manage it.',proof:'rig',answer:'A second line. We used to let a child in the box make the giant bow. I had forgotten what it felt like to pull it.',note:'The private lever in Box C lifted the figure and unzipped the seam together.',hint:'Follow both lines through the cue board.'},
 {id:'sale',w:'rue',name:'The gift',after:'owner',say:'No money changed hands. I was sending the silk to be cleaned for the presentation.',press:'The catalogue was printed in advance. A lot number doesn’t mean a sale. Show me where it says ‘sold’.',proof:'F',answer:'It paid for the roof. You must understand, children sit under that roof. Every matinee.',note:'Rue sold the promised gift to pay for work on the theatre.',hint:'Match the shipment to a numbered lot.'}
]};


// The second question can be asked independently. A later admission changes
// what a returning witness is willing to say about another person's actions.
window.GIANT.follow = {
  giant: {
    first:'How high was the hat?',
    second:'Could you see his feet?',
    aside:'I saw the soles in silhouette. Two black bars against the light. The cloth ran right down to the boards.',
    ifKnown:'floor', changed:'You’re asking about the varnish. I could see the outline of his shoes. I can’t swear any shoe touched a board.',
    reason:'A hat can be copied. Test the height of both figures against the footprint-free part of the stage.',
    time:'9:17 PM'
  },
  threat: {
    first:'Was that a new line?',
    second:'What had they argued about?',
    aside:'He wanted his name on the poster. Twelve years I’ve had a name in lights, and he’s been a pair of white gloves.',
    ifKnown:'cue',changed:'I signed away his billing once to save the show. I was the one Leo was angry with.',
    reason:'A dispute over pay is a motive. Establish whether the words themselves were a threat.',
    time:'9:16 PM'
  },
  knife: {
    first:'Which knife did you see?',
    second:'Who touched the handle?',
    aside:'Fenn painted the cabinet in the afternoon. He put down his brush to fix the guard and left a blue thumb on the brass.',
    ifKnown:'painter',changed:'That same thumb is on the little man. Fenn had a dozen jobs that day. I gave him most of them.',
    reason:'The question is what this particular blade could cut. Examine the object the stagehand recovered.',
    time:'9:22 PM'
  },
  cue: {
    first:'How do you mark a cue?',
    second:'Who are you protecting?',
    aside:'Fenn still sleeps behind the scenery. If they turn him out, all that boy has to carry his things in is a paint tin.',
    ifKnown:'buyer',changed:'You’ve heard what they made him do for a few notes. I meant to stand between him and this room.',
    reason:'Only a signed instruction can show what Ada asked the crew to do before the bell.',
    time:'9:12 PM'
  },
  painter: {
    first:'Did you make the double?',
    second:'Why the new brushes?',
    aside:'A whole sable set. They came wrapped in the evening paper and I kept it. There was a picture of Leo in it, looking sideways.',
    ifKnown:'giant',changed:'A profile, you say. I did have a profile in the paper. Do you really think a man would sign his own confession in pencil on a scrap of card?',
    reason:'The drawing on the waste card and the inscription on its back belong together.',
    time:'4:10 PM'
  },
  floor: {
    first:'Who checked it?',
    second:'Where could you stand?',
    aside:'The wood by the lamp was dry. You could kneel alongside the puppet rail. Beyond the brass strip you’d ruin your trousers.',
    ifKnown:'giant',changed:'If there’d been a man four and a half metres out, we’d have the pattern of his heels. I was the one who had to clean up.',
    reason:'Check the signed inspection for the time, the area covered and the marks left on the boards.',
    time:'8:45 PM'
  },
  seam: {
    first:'Describe the edges.',
    second:'Was the paint still fresh?',
    aside:'I could smell my own fixative from the loft. You don’t forget that smell. Like pears gone bad.',
    ifKnown:'owner',changed:'You know where the old one went. Mine was still tacky. I left a half-moon on the river trying to lift a hair out of it.',
    reason:'A trick knife does not exclude a second blade. The fibres themselves will settle how the split happened.',
    time:'9:17 PM'
  },
  buyer: {
    first:'How was the fee paid?',
    second:'What are you afraid of?',
    aside:'My name in the evening paper. My sister buys it for our father. He reads every line, down to the lists of ships.',
    ifKnown:'cue',changed:'Miss Crane offered to take the blame? She’s the only person there who calls me by my right name.',
    reason:'His receipt shows what he made. It does not identify who counted out the money. Ask him about the payment.',
    time:'5:25 PM'
  },
  owner: {
    first:'How can we identify it?',
    second:'Why no close photographs?',
    aside:'Mother hated a camera. She used to say, “Count the boats if you want to know whether it’s mine.”',
    ifKnown:'seam',changed:'A seamstress could give me two new panels. She couldn’t give me those little boats in my mother’s hand.',
    reason:'A catalogue proves an offer or sale, not delivery. Trace the marked silk as far as the rail depot.',
    time:'6:40 PM'
  },
  seat: {
    first:'Who checked the tickets?',
    second:'How many ways into Box C?',
    aside:'One stair. One door with an attendant outside. The private box is where Mother used to put the children who coughed.',
    ifKnown:'control',changed:'I know where the lever ends. You still have to put me at that end of it.',
    reason:'The mechanism places a control. Only the admission record places a person beside it at the crucial time.',
    time:'9:05 PM'
  },
  control: {
    first:'What did the lever look like?',
    second:'What could the painter reach?',
    aside:'A whole row of handles. Rain, thunder, the cut moon. From below you can’t read the little plates.',
    ifKnown:'cue',changed:'You say the public circuit was cancelled. No one bothered to put the old private control on that sheet.',
    reason:'Neither a cancelled cue nor a punched ticket traces a pull. Follow both lines back to their common control.',
    time:'9:17 PM'
  },
  sale: {
    first:'Did the lot actually sell?',
    second:'Why promise it to the city?',
    aside:'Mother told the people on the river they could come and see their houses whenever they liked. I was eight when she promised. I remember every hat in that room.',
    ifKnown:'seat',changed:'They stood to applaud me from that same box when I announced the gift. Six weeks ago. I was still expecting a loan.',
    reason:'A freight document records movement. A marked auction lot tells you whether money changed hands.',
    time:'12:00 PM'
  }
};

window.GIANT.studies = {
  shadow:{roman:'I', title:'Cast the shadow', verb:'Set the lamp distance', topic:'giant', witness:'Ada', api:'GiantBench', clue:'Could a paper figure pass for a man?', complete:'Two figures fit the stripe. Only one could stand on the dry boards.'},
  silk:{roman:'II', title:'Read the silk', verb:'Fit the edges', topic:'seam', witness:'Fenn', api:'GiantSilk', clue:'What kind of cut leaves the weave intact?', complete:'The ends were finished before the show. A single pull could open the join.'},
  rig:{roman:'III', title:'Trace the pull', verb:'Follow the blue cord', topic:'control', witness:'Rue', api:'GiantRig', clue:'Could one hand control both effects?', complete:'The knife and the split share one control. It leads straight to Box C.'}
};

window.GIANT.privateBuyer = {
  answer:'Leave my name out of the papers and take this. I helped load a crate before the house opened. The copy slipped under my boot. Ask the depot what was inside.',
  note:'The court accepts the freight copy without publishing the painter’s accusation. The document must speak for itself.'
};

// One personal answer can enter the record once the complete chain is in court.
window.GIANT.recall = [
  {id:'credit', label:'Why did you let them blame Leo?',
    reply:'I told myself they’d see a shadow. Then I heard three hundred people say his name, all at once. There was time to stand up. I let the bell finish ringing.',
    echo:'A correction appears on the front page. Leo cuts it out, folds it in half and tucks it into the band of his hat.'},
  {id:'house', label:'What did you think the city would do?',
    reply:'Close us. The plaster came down in the stalls in January. We put a coat over the hole and told the children the seat was taken. I could give the city its painting or give it a dry roof.',
    echo:'When the inspector comes to the Meridian, someone has left a coat across the seventh seat of the front row.'},
  {id:'boat', label:'Who was in the little silver boat?',
    reply:'My father. He’d been away on the river for six months when Mother finished it. The evening he came home, she took a needle to the water. I used to steer him with my finger.',
    echo:'The porter nearly rolls the silk up again. Then he sees a pinprick in the sail, just large enough for a man at the tiller.'}
];

window.GIANT.moments = [
  {at:0,stamp:'9:16:58',name:'The threat',caption:'“Tonight I cut her in half!” Leo’s line carries to the gallery. The orchestra holds a single note.',topic:'threat',verb:'Check his words',ex:'A'},
  {at:2,stamp:'9:17:00',name:'The giant',caption:'The bell rings. A familiar top hat touches the gilt stripe, 240 cm above the boards.',topic:'giant',verb:'Test the shadow',study:'shadow'},
  {at:4,stamp:'9:17:02',name:'The split',caption:'A blade sweeps down. A line of light cuts the painted houses in two. The audience rises.',topic:'seam',verb:'Examine the silk',study:'silk'},
  {at:6,stamp:'9:17:04',name:'The silence',caption:'Two panels hang apart. The brass rail is still. Someone in the front row begins to clap.',topic:'cue',verb:'Trace the pull',study:'rig'}
];

window.GIANT.backstage = [
  {at:0,stamp:'9:16:58',name:'The private box',caption:'The house goes dark. A single hand can reach the red lever. Who was in Box C before the lights went down?',topic:'seat',verb:'Inspect the ticket',ex:'E'},
  {at:2,stamp:'9:17:00',name:'Six times life size',caption:'The model stands one metre from the lamp. The silk is six metres away. On it, every movement grows sixfold.',topic:'giant',verb:'Check the shadow',study:'shadow'},
  {at:4,stamp:'9:17:02',name:'The loose end',caption:'The yoke draws both cords. The arm falls as the last blue loops slip free. The illusion needs no cutting edge.',topic:'seam',verb:'Check the join',study:'silk'},
  {at:6,stamp:'9:17:04',name:'The line goes slack',caption:'The little figure drops out of sight. The loft control never moved. Follow the surviving cord back to the private box.',topic:'control',verb:'Review the control',study:'rig'}
];


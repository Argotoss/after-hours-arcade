const MEMORIES = [
  {
    id:'marble', title:'A very small ocean', requires:['bellBook'],
    line:'Milo said there was a little sea inside his marble. Nell put it to her ear and told him the tide was coming in.',
    question:'Could she hear anything?',
    answer:'I was under the table doing the waves. I did both tides for a year.',
    link:'flat'
  },
  {
    id:'bar', title:'A little longer', requires:['bellSeal'],
    line:'There used to be six service calls a week from 4B. Nell changed a number. For the next three months he rang on Sundays.',
    question:'Did it keep breaking?',
    answer:'He wanted her to know that it was still working.',
    link:'house'
  },
  {
    id:'cutlery', title:'A bicycle key', requires:['bellBread'],
    line:'I used to announce breakfast when the bakery van came. They switched to a bicycle, so Nell taught me the sound of the chain.',
    question:'Did that work?',
    answer:'I was right most days. Sometimes we had breakfast when someone took their washing down.',
    link:'bakery'
  },
  {
    id:'tap', title:'The bit I left in', requires:['bellReturn'],
    line:'I took the voices off that recording before I filed it. Nell let me keep the very last knock.',
    question:'Was that you?',
    answer:'My left foot. Nell used to knock back from the other end of the kitchen table when she was too tired to talk.',
    link:'signal'
  },
  {
    id:'majesty', title:'Her Majesty', requires:['last'],
    line:'I usually got to announce “Her Majesty, calling from the bath.” It’s strange hearing Nell tell Milo her name.',
    question:'Was she really in the bath?',
    answer:'Only the first time. Nell recorded a splash for me.',
    link:'supper'
  },
  {
    id:'lunch', title:'Five past', requires:['offer'],
    line:'The Office released this desk at 12:04. At 12:05 I told the empty kitchen, “Eat something, you menace.”',
    question:'Did she ask you to say that?',
    answer:'She added “you menace” herself. I left it out once. She worked straight through lunch.',
    link:'test'
  },
  {
    id:'clicks', title:'Eyes shut', requires:['bands'],
    line:'Nell used to shut her eyes and have me call out stations. I could hear her counting the clicks under her breath.',
    question:'How big is a click?',
    answer:'A tenth of a megahertz per arrow tap. She’d have the set tuned before it was out of her coat pocket.',
    link:'tone'
  },
  {
    id:'ducks', title:'Field guide', requires:['names'],
    line:'Nell asked me for forty-three birds she could draw. I got as far as the sixth kind of gull before she said, “Pip, I’ve got one biro.”',
    question:'What did she draw?',
    answer:'One duck in forty-three different hats. I suggested the diving helmet.',
    link:'drying'
  },
  {
    id:'spoons', title:'The sound of breakfast', requires:['count'],
    line:'The first time I cleaned up a recording for Nell, I took every little clink out of breakfast.',
    question:'Did she like it?',
    answer:'“Put the spoons back, Pip. I can’t tell whose kitchen that is.”',
    link:'hush'
  },
  {
    id:'crossing', title:'A whole crossing', requires:['favor'],
    line:'I used to play Nell the sound of the ferry engine to get her off to sleep. She’d wake up if I looped it too soon.',
    question:'How could she tell?',
    answer:'“Same man coughing twice, Pip.” I had to get a whole crossing.',
    link:'landing'
  },
  {
    id:'finish', title:'The 8:10', requires:['letter'],
    line:'I used to finish Nell’s sentences. One evening she said “I miss…” and I supplied “the 8:10”.',
    question:'What was she going to say?',
    answer:'Mum. We sat together a while after that.',
    link:'mama'
  },
  {
    id:'flour', title:'My height', requires:['sill'],
    line:'Nell took this with her cheek flat on the worktop. She wanted to see the kitchen window from my height.',
    question:'What did she think?',
    answer:'She moved the flour tin. I could see the boats for the first time.',
    link:'landing'
  },
  {
    id:'rain', title:'Go on', requires:['mama'],
    line:'Nell knew what she’d called that boat. I know that little question she asks when she wants a story.',
    question:'Did she ask you for stories?',
    answer:'Every night. “What happened at the window, Pip?” Once my whole report was “Rain” and she said, “Go on.”',
    link:'sill'
  },
  {
    id:'fault', title:'Source of noise', requires:['order'],
    line:'Nell taught me to sort faults by what was making the noise. I’ve never had to file one under “people” before.',
    question:'Can we use this?',
    answer:'It’s signed. Use it to prove the cut in Witness, alongside a sign of life from inside after noon.',
    link:'count'
  },
  {
    id:'basket', title:'An old reflex', requires:['last','tone'],
    line:'Those two falling notes. I tried them as our doorbell once and Nell went straight for the laundry basket.',
    question:'Where’s she calling from?',
    answer:'That’s the linen hoist at Washhouse Six. Look for the linen room in her signal book.',
    link:'bands'
  },
  {
    id:'patience', title:'Eighty-three seconds', requires:['offer','relay'],
    line:'Nell made me time how long it took the man in 4B to get from his chair to the door. Eighty-three seconds, with both sticks.',
    question:'What did she do?',
    answer:'Fitted a buzzer beside his chair. I keep thinking how early they printed “no persons present”.',
    link:'panel'
  },
  {
    id:'receipts', title:'Two lunches', requires:['relay','panel'],
    line:'“Did I eat two lunches, Pip?” That was the day I counted a receipt and a card slip separately on Nell’s expenses.',
    question:'Am I counting twice?',
    answer:'Both records prove the cut. Keep either one for Witness and add a photo or recording from inside after noon.',
    link:'drying'
  },
  {
    id:'chairs', title:'By the window clock', requires:['panel','drying'],
    line:'Nell once set my clock by the one in that window. She got to Milo’s recital in time to help fold the chairs.',
    question:'Can we trust the photo?',
    answer:'Yes. The camera stamped it at 17:26. Pair it with the sealed diagnostic in Witness for Washhouse Six.',
    link:'appeal'
  },
  {
    id:'bowls', title:'How many bowls?', requires:['count','terms'],
    line:'I used to ask visitors for their names. Nell changed my greeting to “How many bowls?”',
    question:'Is it safe to say a number?',
    answer:'In our kitchen, yes. On the public band even the child saying “Mine’s a baby” would leave a permanent voiceprint.',
    link:'names'
  },
  {
    id:'knock', title:'A particular knock', requires:['license','terms'],
    line:'I could tell Nell who was at the door just from the knock. One day she asked if I could forget a particular knock.',
    question:'Whose was it?',
    answer:'I don’t know. She was very pleased when I gave her that answer.',
    link:'names'
  },
  {
    id:'arithmetic', title:'Seven out', requires:['hold','names'],
    line:'The paper says thirty-six registered last week. I keep thinking about the seven who were missing even when the line worked.',
    question:'Do we know which seven?',
    answer:'I can’t tell. Oh. That’s why she wiped the names off all forty-three hooks.',
    link:'terms'
  },
  {
    id:'breath', title:'A pencil mark', requires:['meet','appeal'],
    line:'I was Nell’s audience when she practised reading that letter. She put a little pencil slash before “Ours took nine months.”',
    question:'What did the slash mean?',
    answer:'Take a breath. If we ask for the seal from this desk, she gives up 4C for the whole hearing.',
    link:'flat'
  },
  {
    id:'headcount', title:'Did you count you?', requires:['last','favor','tickets'],
    line:'Nell would book a table for six and end up standing beside it looking puzzled. I learnt to ask, “Did you count you?”',
    question:'Did she count herself this time?',
    answer:'She even says “counting me” on the tape. All forty-three can cross without giving a name. They’ll lose the street.',
    link:'rides'
  },
  {
    id:'cot', title:'Through the hatch', requires:['rides','count'],
    line:'I spent last night doing sums about a cot and a ferry hatch. I think we just found the passenger.',
    question:'Will the cot fit?',
    answer:'With the rockers off, yes. She put a screwdriver in the pocket where she keeps her good pen.',
    link:'tickets'
  },
  {
    id:'hook', title:'Just low enough', requires:['letter','flat'],
    line:'I asked Nell once why she never moved that hook up. She said, “Hang on,” and waited for Milo to come in.',
    question:'What happened?',
    answer:'He bent down to hang up his coat and she kissed the top of his head. She can’t reach otherwise.',
    link:'supper'
  },
  {
    id:'heel', title:'The second bag', requires:['bread','bakery'],
    line:'I suggested saving a paper bag by putting the heel in with the rest. Nell said, “And get egg all over the bread?”',
    question:'What was the extra bag for?',
    answer:'She’d put a fried egg on the heel and run it back down to the cyclist. I wonder who’s making their breakfast today.',
    link:'wash'
  },
  {
    id:'plums', title:'Skilled labour', requires:['equipment','radio'],
    line:'When Nell saw the credit on that bill she asked me what a minute of skilled labour was worth in plums.',
    question:'Did you work it out?',
    answer:'I needed an exact count. The repair shop had eaten the evidence.'
  },
  {
    id:'slice', title:'The good half', requires:['gift','kitchen'],
    line:'On cake days Nell gave me a little job. Watch which piece Milo looked at first.',
    question:'Who got that piece?',
    answer:'Milo. Then she’d make a great fuss about being stuck with the bigger one.',
    link:'recipe'
  },
  {
    id:'timer', title:'A small adjustment', requires:['recipe','kitchen'],
    line:'When I started the kitchen timer Nell said her mum had never needed one. When the smoke alarm went off she asked if it was still running.',
    question:'Was it?',
    answer:'Yes. Our setting for peach cake is now “two minutes less than that”.',
    link:'gift'
  },
  {
    id:'stencil', title:'The other side', requires:['paint','boat'],
    line:'Nell leant a stencil against my screen and asked me where she could buy one for a backwards G.',
    question:'Where can you get one?',
    answer:'“Round the other side of that one,” I said. She went very quiet. “Pip, you’ve earned your electricity today.”',
    link:'flower'
  },
  {
    id:'tram', title:'Request stop', requires:['reed','heron'],
    line:'Nell opened the window and had me do the tram announcements for that bird.',
    question:'How far did you get?',
    answer:'Five stops. It rang for every one. Nell was still holding the screwdriver.',
    link:'sill'
  },
  {
    id:'lamp', title:'Two flashes', requires:['landing','sill'],
    line:'Whenever Nell came home from the pier she asked me to blink the kitchen light twice. For ages I thought we were testing the bulb.',
    question:'Could Iona see that far?',
    answer:'Once I forgot. Three minutes later the ferry horn went “Well?”',
    link:'favor'
  },
  {
    id:'noodles', title:'Eight hours early', requires:['ticket','supper'],
    line:'On noodle nights the uphill fare is my cue to say “Warm the bowls.” A return ticket confuses me.',
    question:'You said it this morning?',
    answer:'At 10:50. Nell said, “Thank you, Pip. They ought to be lovely and hot by half past seven.”',
    link:'letter'
  }
];

const PIP_ENDINGS = {
  watch:'I kept time all night. When the clock said seven I did what Nell did for the man next door. I gave them another eighty-three seconds.',
  ferry:'I counted Nell first this time. All forty-three aboard, and no names taken. Iona’s left the lamp on for our street as it goes under.',
  public:'Everyone keeps their home. The register keeps all forty-three voices, even the seven Nell tried to protect. I wish I could teach it how to forget a knock.',
  seal:'The gate’s shut and their voices are safe. Nell can’t live here until the hearing’s over. I’ll save up everything that happens at the window.'
};

add('ksDrawer','notes','Cutlery drawer','07 May · 22:41','Nell',
`Candle wax on the runners. Five minutes. I’ve been heaving that drawer up with my knee since January.

Went back into the kitchen just now and slid it open with the tip of my little finger.

Turned round to see who saw.`,{folder:'personal',links:['ksFly','ksJuly']});

add('ksFly','wave','Kitchen test, take one','11 Jun · 21:06','Cable House · 4C',
`[A drawer slides open. Spoons rattle.]

[Four hard claps, well apart.]

NELL — Sounds like I’m trying to kill a fly.

[A flurry of claps.]

NELL — Now it’s getting away.`,
{duration:14,sound:'room',folder:'personal',originalTrash:true,links:['ksCoat','ksDrawer']});

add('ksCoat','mail','Re: does this sound right','12 Jun · 08:15','Milo Vey',
`Nell, you’re giving yourself the slow handclap.

Try it with your coat on. There’s always somebody in the audience who was led to believe the place would be heated.

Can I stop bringing my own teaspoon round now?

M.`,{person:'kit',links:['ksDrawer','ksFly','ksGloves']});

payment('ksGloves','Tram hall · lost property','28 Jun · 13:15',-0.60,
`Three odd gloves, sold as seen.
Brown suede, blue wool, white cotton.

Customer is aware that all three are for the left hand.`,['ksCoat','ksSeats']);

add('ksJuly','notes','Wednesdays in July','30 Jul · 21:20','Nell',
`02   Turned the mattress by myself.
09   Had supper at the place with the linen napkins. Just me.
16   Asked for the window table.
23   Sent the fish back.
30   Went back to the place where I sent the fish back.

Whole front row for that last one.`,{folder:'personal',links:['ksDrawer','ksSeats']});

add('ksBangle','mail','That little double tick','18 Aug · 01:17','Iona Pell',
`It’s my bangle hitting the glass of my watch. Try a brass curtain ring.

It used to wake you up every time I turned the wheel. There’s still a little hook for it over the compass.

I.`,{person:'iona',links:['ksSeats','landing']});

add('ksSeats','files','Seating plan','24 Sep · 21:28','Nell · back of a programme',
`Four rows of four. One new seat every Wednesday while the plates drain.

A1   Comes in a bar early. Stops in horror.
B3   Coat on. One glove off.
B4   Iona. Brass on glass.
C4   Up on his feet. That’s his daughter turning the pages.
D4   ?

First time I used a whole row was the last Wednesday in July. For the fish.`,{folder:'personal',links:['ksJuly','ksGloves','ksBangle']});

add('ksPaper','mail','For that last empty seat','14 Oct · 23:24','Milo Vey',
`Can I put in a word for the woman at the end of your row?

She clapped with a whole bunch of carnations tucked under one arm. You could hear the paper all the way up on stage.

The flowers are in the blue jug. I saved you the wrapper.

M.`,{person:'kit',links:['ksFlowers','ksOnions','song']});

event('ksOnions','Back row, last seat',15,'20:30','Flat 4C · kitchen',
`No need to buy flowers. A bunch of spring onions will do if the tops are still on.`,['ksFlowers','ksPaper','ksSeats']);

add('ksFlowers','wave','D4 · Carnations','15 Oct · 20:52','Cable House · 4C',
`[Paper crackles. A few brisk claps.]

NELL — No. You’d be trying not to bruise them.

[Two fingers pat a palm. The pats get louder. A great crashing of paper.]

NELL — There you are. You’ve forgotten all about the flowers.`,
{duration:17,sound:'tape',folder:'personal',links:['ksSeats','ksOnions','ksPaper']});

const KEEPSAKE={
  start:'ksPaper',
  from:'song',
  required:['ksFlowers','ksJuly','ksDrawer'],
  topic:'Who’s clapping in there?',
  intro:'Milo picked the last person to sit in my back row. He wrote to Nell after his concert.',
  hints:[
    'You can hear what Nell did with Milo’s wrapper the very next evening.',
    'Nell kept a list in Notes of what she did on Wednesdays in July.',
    'Back in May, Nell wrote a note about the cutlery drawer.'
  ],
  reveal:`There are sixteen people in my audience. Every one of them is Nell. Even the skipper. That’s a brass curtain ring tapping on Nell’s watch.

She tucked the whole audience inside me. “For when you’ve done a thing,” she said, “and you turn round to see who saw.”

If that happens to you, I can give you the lot. You don’t have to tell me what you did.

That last little clack is me. My hands don’t quite meet, so I clap with my feet.`,
  gift:'A full house'
};

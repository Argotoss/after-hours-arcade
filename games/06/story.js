// Merrow Basin, Wednesday 22 October 2087. Dates are local to the recovered desk.
const PEOPLE = {
  kit:{name:'Milo Vey',detail:'Nell’s brother',bio:'Repairs string instruments on the north bank. Still has a key to flat 4C. Still takes his tea with a spoon in it.'},
  nell:{name:'Nell Vey',detail:'Acoustic technician · 4C',bio:'Occupant of flat 4C, Cable House. Maintained the voice stations in Merrow Basin. This desk was released for clearance today at 12:04.'},
  iona:{name:'Iona Pell',detail:'Night ferry · skipper',bio:'Runs the last boat across the basin. Accepts cash, ferry chits and unusually good pears.'},
  ren:{name:'Ren Sol',detail:'Civic Acoustics',bio:'The other half of the two-person maintenance team. Filed a noise complaint about the noise complaint line.'}
};
const records=[];
const add=(id,app,title,date,by,body,extra={})=>records.push({id,app,title,date,by,body,...extra});
const byId=id=>records.find(row=>row.id===id)||S.notes.find(row=>row.id===id);
const allRecords=()=>[...records,...S.notes];

add('last','wave','The last relay','22 Oct · 18:37','Nell → Milo',
`[Two bells, high then low. A belt slips.]

Milo? It’s Nell. The city clock says I died six hours ago. Don’t let them close the flat.

There are forty-three of us here, counting me. One dry match. Remember where we used to wash the blankets?

Get on Signal. Use the old house band. If the radio asks, it’s the name we painted on Mum’s boat.`,
{duration:23, sound:'bells', links:['bands','kit','signal'], quote:'The city clock says I died six hours ago.', folder:'personal'});
add('count','wave','Sound check, room tone','22 Oct · 16:08','Floor recorder 06',
`[Fan, then an armful of cutlery dropped onto a tile floor.]

NELL — For the record, it’s four oh eight. Wednesday the twenty-second. Washhouse Six. Could everyone say the number of the person on their left?

[Many voices. Someone near the microphone laughs.]

CHILD — I can’t. Mine’s a baby.

NELL — Then say two.`,
{duration:19, sound:'room', proof:'life', links:['drying','panel'], folder:'work'});
add('reed','wave','That squeak again','21 Oct · 23:11','Bedroom sill',
`[A soft, perfectly regular hiccup.]

Not a bearing. Not the pipes. Wait.

[Window slides open. A night heron answers itself across the rooftops.]

I’ve taken half the fan apart for a bird.`,
{duration:14,sound:'heron',folder:'personal',links:['heron']});
add('tone','wave','Basin ear test','19 Oct · 09:16','Nell · training tape',
`One long note is the ferry. Three close together is the west lock.

Two falling notes, like a doorbell giving up, is the linen hoist at Washhouse Six. It used to call the whole street in for the hot water.

No, there’s nothing wrong with the tape. That third little sound is me singing along.`,
{duration:21,sound:'bells',links:['bands','wash'],folder:'work'});
add('mama','wave','Mum, tape B','06 Apr · 08:04','Cassette transfer',
`MUM — Milo wanted to call her Star Destroyer of the Basin. On a boat two metres long! So I let Nell choose.

NELL — What did I choose?

MUM — Marigold. And then you did the G backwards. I’ve seen that backwards G halfway across the lake in a fog.

[The end of the tape flaps against the reel.]`,
{duration:24,sound:'tape',links:['boat','paint'],folder:'personal'});
add('offer','mail','Clearance of flat 4C','22 Oct · 18:30','Office of Habitation',
`For the attention of the clearance technician.

The former occupant, Nell Vey, failed to answer the noon roll. Under the Waterline Act, loss of a voice address constitutes civil death. A search of the premises is no longer required.

Please close the last registered desk in Reach Six. This will certify the reach as vacant and permit the reservoir to rise.

If you hear human activity, open Signal and submit two independent records under Witness. There is no charge for a successful correction.

Thank you for making room for the water.`,
{links:['signal','roll','appeal'],unread:true,subject:'4C / Cable House'});
add('relay','mail','Re: leave six out of it','22 Oct · 13:06','Ren Sol',
`Nell,

I found the signed work order. At 11:40 today we were told to take Relay 06 off the voice grid. Twenty minutes before roll. The silence they got at the washhouse was ours.

I thought it was the usual hiss. Then I saw the release permit. They’d already printed “no persons present” across the top.

If someone files Witness, this message carries my staff seal. Pair it with a sound or an image made inside the building after noon. Please don’t use the public band unless they know what a voiceprint costs.

I’ll leave my side of the loop open.
R.`,
{links:['order','roll','signal'],proof:'cut',person:'ren',unread:true});
add('bread','mail','Your standing order','22 Oct · 07:10','Cinder Mill Bakery',
`Half a brown loaf, sliced like a book. One end piece in a separate bag.

We can no longer deliver to your door. The new waterline has made our bicycle route an amphibious one.

There is a wooden box at the upper tram stop. Lift the left latch and help yourself. The right latch is for other people’s bread.

Still warm,
The night shift`,{links:['bakery']});
add('favor','mail','Fwd: Forty-three seats','21 Oct · 22:05','Iona Pell',
`I can put the benches on the roof and get every last one of them across. I’ve counted.

Tell them one small bag each, please. If we come in on the dark side of the pier, nobody needs to say a name. The city can drown the building and swear to the papers that no one lived there.

You can sleep in the wheelhouse. You always did.

I.`,{links:['iona','tickets','landing'],person:'iona',unread:true});
add('equipment','mail','Bench return · portable set','19 Oct · 11:20','North Cut Radio Repair',
`Returned to bench customer N. Vey.

Dial glass replaced. Preset for Washhouse Six restored to 96.3 MHz. In case the pointer sticks, step through in tenths using the arrow keys.

The little orange light stays on. It means someone at the other end still has the button down.

You left a bag of plums in the shop. We ate them.`,{links:['radio','bands','signal']});
add('license','mail','A room with a voice','16 Oct · 12:01','Merrow Basin Registry',
`You have one home address. At noon, say anything at all near your assigned kiosk. Your voice keeps one room above water.

When you travel, remember to carry the address with you. If your device is damaged, call the desk before the first bell.

The Office does not retain the words you say. We retain only enough of your voice to recognise you at the clinic, the ferry, the grocer and any future address.`,{links:['roll','terms']});
add('flower','mail','you missed a bit','06 Apr · 20:24','Milo Vey',
`There’s yellow paint on the cat.

I tried to get it off, but now I have a yellow cat and a yellow towel. Are you sure the boat is meant to say MARIGOLD with a backwards G?

Actually, don’t fix it. Mum would notice.`,{links:['boat','mama'],person:'kit'});
add('order','files','Service order 06','22 Oct · 11:40','Civic Acoustics · signed',
`WORK ORDER   06-224  /  PRIORITY

Site                     Washhouse Six
Service                Voice registry uplink
Effective              22 October 2087, 11:40
Instruction           Isolate before noon roll
Return                  After reservoir release

Reason for interruption
A sustained human signal may interfere with the vacancy survey.

Issued in advance of field inspection.
Signed by the Office of Habitation.`,{proof:'cut',links:['relay','panel'],folder:'work',originalTrash:true,formal:true});
add('panel','files','Uplink diagnostic','22 Oct · 12:02','Relay 06 · sealed log',
`AUTOMATIC LINE TEST
Merrow  /  Washhouse Six

11:38:00   carrier            present
11:40:00   remote cut         authorised
11:59:58   local microphones  active
12:00:00   listening window   skipped
12:00:02   census return      vacant
12:01:00   reservoir permit   queued

The fault is upstream. Do not replace the microphone.`,{proof:'cut',links:['relay','count'],folder:'work',formal:true});
add('terms','files','Public band consent','11 Oct · 09:00','Terms of service · revision 8',
`Any unfiltered transmission to the public band is admissible as proof of a living resident. A public signal cancels the reservoir release automatically.

All audible people will be enrolled at the nearest address. Receiving a voiceprint is permanent. Minors become eligible for wage matching at age twelve.

An appeal under Article 8 may use equipment records in place of a voiceprint. See the enclosed clipping.`,{links:['appeal','roll'],folder:'work'});
add('recipe','files','Peach cake, by ear','30 Aug · 16:45','Mum’s index cards · 03',
`Half a cup of oil, a cup of sugar, two eggs.

Stir in a cup of flour. Cut in as many peaches as you can afford and one more. Bake in the blue pan.

When the bubbles stop talking and start whispering, it’s done. If it’s completely silent, put the kettle on and start again.

— There is a thumb mark here in cinnamon.`,{links:['kitchen','mama'],folder:'personal'});
add('flat','files','Inventory · 4C','07 Sep · 16:50','Cable House · deposit copy',
`One north-facing window. One narrow bed. View of the launch tower, subject to weather.

Tenant additions
• Hook by door for a hand radio.
• A second hook, lower down, purpose unclear.
• One brass fish to cover the screw hole left by a previous brass fish.

The following do not form part of the rental
The moon, the train and any reflections on the ceiling.`,{links:['sill','offer','house'],folder:'personal'});
add('lists','notes','Wednesday','22 Oct · 10:17','Nell',
`□ Get spare throat from Ren
□ Return library fork
□ Check the washing machines are really off
□ Take the residents upstairs before roll
□ Remind Milo to breathe

If the desk goes to clearance, Pip knows the drill. The other end can reach me on Signal. Try the radio first. If that fails there’s always Witness.`,{links:['bands','signal','kit'],folder:'personal'});
add('bands','notes','The signal book','21 Oct · 15:02','Nell · field notes',
`Numbers I keep looking up

88.4    Weather beacon
91.2    Cable House music exchange
96.3    Washhouse Six · linen room
101.8   Night ferry
104.7   Office of Habitation

MHz. The numbers are worn off the little set. On the house bands, wait for the other person to ask a question before answering. If the question is daft it’s probably me.`,{links:['signal','tone','wash'],folder:'work',formal:true});
add('names','notes','Seven empty hooks','21 Oct · 10:52','Nell',
`Counting me, there’ll be forty-three of us in the laundry.

Thirty-six have a legal voice address. Seven keep their coats in their laps when I come round. They’ve seen what happens when a debt collector can recognise the sound of your child.

I wrote names on all the hooks this morning. Then I went back with a wet cloth and drew birds instead.`,{links:['drying','terms','appeal'],folder:'personal'});
add('hush','notes','How to record a room','16 Oct · 01:51','Nell',
`Ask everybody to stand still for a minute. Ask again, gently, for the ones who didn’t hear you.

Then record the bit after you say it’s over.

That is what a room sounds like.`,{links:['count'],folder:'personal'});
add('letter','notes','For the next tenant','02 Oct · 22:04','Unsent',
`When the train passes at dusk the whole ceiling goes gold. Leave the blinds up at least once.

The little machine is called Pip. I told it to be helpful, then I told it not to be helpful unless somebody asked. A good compromise.

The lower hook is for a small person’s coat. I put it in when my brother was six. He’s taller than me now, but he still uses that hook.`,{links:['flat','kit','pip'],folder:'personal'});
add('listold','notes','Do not forget','19 Aug · 22:31','Nell',
`wicks
two grapefruit
stove seal
the name of that actor with the extraordinary hands
why I came in here`,{folder:'personal',originalTrash:true});
add('drying','photos','The drying room','22 Oct · 17:26','Washhouse Six · loft',
`Forty-three birds on a wire. One for each of us they’ve taken off the map. A child in a red coat is still folding. The window clock is slow, the lens stamp is right.`,
{image:'drying',alt:'Paper birds over the wash lines and a child in a red coat at a window marked 06.',proof:'life',links:['names','count'],folder:'work'});
add('wash','photos','End of the line','19 Oct · 09:29','Reach Six · south stair',
`You can still read the house frequency on the tiles. The word “public” washed off years ago. A bicycle can make it down the stairs if you carry it sideways.`,{image:'wash',alt:'A cream-tiled entrance marked Washhouse 06 and house band 96.3 MHz at the end of a blue street.',links:['bands','equipment'],folder:'work'});
add('sill','photos','From the kitchen','16 Oct · 18:42','Cable House · 4C',
`Home. Pip has been using this one as wallpaper since I asked what the weather looked like on a good day.`,{image:'basin',alt:'The sun above the reservoir, two radio towers and the mail boat on the water.',links:['flat','heron'],folder:'personal'});
add('landing','photos','The last boat home','08 Oct · 23:50','North pier',
`Iona won’t turn the cabin lamp off until I’ve reached the top step. She thinks I can’t see her watching.`,{image:'landing',alt:'The night ferry, cabin lit in gold, under an immense moon at the north pier.',links:['favor','iona'],folder:'personal'});
add('kitchen','photos','A little too quiet','30 Aug · 17:20','Cable House · 4C',
`A blue pan, a brown cake, a small emergency. Milo says he likes the black bits. Milo is a liar.`,{image:'kitchen',alt:'A peach cake in a blue pan beside two mugs and a sunny orange on a checked tablecloth.',links:['recipe','kit'],folder:'personal'});
add('boat','photos','First coat','06 Apr · 17:05','Old marina · slip 7',
`Milo wanted to repaint the G the right way round. I hid the brush. There are some mistakes that belong to a family.`,{image:'boat',alt:'A small yellow rowing boat with the name MARIGOLD across its side, a backwards G and a pot of blue paint.',links:['mama','flower','paint'],folder:'personal'});
add('hold','news','Reservoir release awaits one last desk','22 Oct · 17:00','The Basin Post · Evening',
`A single uncleared apartment is holding up this evening’s rise in the Merrow reservoir. Thirty-six residents were registered in the lower reach last week. Today’s noon roll returned zero.

The Office said that closing the last desk would certify the evacuation. No deadline was given. A spokesperson described the empty reach as “an extraordinary civic achievement.”

At the bottom of the south stair, the laundry windows were lit. When asked whether the lights were on a timer, the Office said the question fell outside its remit.`,{links:['offer','relay','wash'],section:'CITY'});
add('appeal','news','A street can speak without a name','20 Oct · 06:00','The Basin Post · Letters',
`Last winter our whole block was pronounced dead. We appealed with a technician’s slip and a picture of the tenants sharing tea.

Under Article 8, a confirmed Witness packet can be sent to the water court as a sealed injunction. Open Signal. Confirm the building, the line failure and a sign of life after roll. Ask for the seal before you transmit.

The clerk must remove names, images and voices before the case goes to the public docket. Only the fact of occupancy survives. The gate stays shut through the hearing.

There is one catch. The desk that files must stay open in escrow. Its owner gives up the flat until judgment. Ours took nine months.

— A resident of Dry Street`,{section:'LETTERS',links:['terms','signal','flat']});
add('roll','news','What to say at noon','13 Oct · 08:00','The Basin Post · Guide',
`Why a voice? The Office abandoned door counts after the last flood. A home is now defined as “a place from which a person can be heard.”

At noon every day the listening window opens for sixty seconds. The words are yours to choose. A woman in the north district has said “mind your own business” for fourteen years.

A silent address ceases to exist in the civil register. Come release day, silent streets are given back to the lake.`,{section:'EXPLAINER',links:['license','terms']});
add('heron','news','A bird learns the tram bell','07 Oct · 08:00','The Basin Post · Field desk',
`Three trams stopped outside Cable House on Tuesday without being hailed by a passenger.

A night heron in the roof garden has learned the exact interval of the request bell. It appears to be doing this for its own amusement.

“If it wanted a ride,” said the conductor, “it would have got on.”`,{section:'LIFE',links:['reed','sill']});
add('cat','news','Lost and found','02 Oct · 12:00','The Basin Post · Notices',
`FOUND one pale orange cat, possibly white under the orange. Very friendly to people who have fish. Answers to the sound of a tin opener.

FOUND a wooden oar in the 9:20 cable car. It has been taken to the marina.

LOST a grey bag of hand bells. If handed in, please ask the clerk not to shake them.`,{section:'NOTICES',links:['flower']});
function payment(id,title,date,amount,body,links=[]){
 add(id,'wallet',title,date,amount>0?'Credit received':'Card •• 04',body,{amount,links});
}
payment('ticket','Lower stair · return','22 Oct · 10:50',-3.20,'One person. Ticket still valid for the climb home.',['wash']);
payment('bakery','Cinder Mill Bakery','22 Oct · 07:09',-2.40,'Brown half loaf, prepaid. Delivery fee waived due to water.',['bread']);
payment('tickets','North pier · 43 chits','21 Oct · 21:58',-172,'Forty-three one-way fares at 4.00 each. Advance sale to N. Vey. Valid on the night ferry with no assigned seats.',['favor','iona']);
payment('radio','North Cut Radio Repair','19 Oct · 11:20',-14.80,'Glass, labour, tuning. Set 06, house band 96.3 MHz. Plums credited against labour.',['equipment','signal']);
payment('pay','Civic Acoustics','18 Oct · 08:00',811.52,'Wages for the first half of October. Listening premium included. Twelve hours below the waterline.',['panel','ren']);
payment('rent','Cable House Cooperative','15 Oct · 08:05',-431,'October lease, flat 4C. One adult. The second hook is included.',['flat']);
payment('gift','From Milo','14 Oct · 23:16',5.50,'“half a cake. mine was the good half”',['kitchen']);
payment('paint','Pier supplies','06 Apr · 14:25',-11.90,'Marigold yellow enamel, one tin. Two brushes and one stencil, letter G.',['boat','flower']);
function event(id,title,day,time,where,body,links=[]){
 add(id,'calendar',title,String(day).padStart(2,'0')+' Oct · '+time,where,body,{day,time,links});
}
event('bells','Boiler service',3,'11:00','Flat 4C','Move the towels so the engineer doesn’t have to pretend they aren’t there.',['flat']);
event('water','Last swim',8,'16:00','North pier','With Iona. Bring two towels and one very large jumper.',['landing']);
event('song','Milo’s concert',14,'19:30','Upper tram hall','Front row. Don’t wave until he waves.',['kit','gift']);
event('air','Maintenance round',19,'09:00','Washhouse Six','Record both bells. Radio repair after. House frequency 96.3.',['tone','wash','radio']);
event('meet','Tenants’ kitchen',20,'20:00','Laundry loft','Bring the little paper birds. Read the letters page aloud for the people who want to know their rights.',['appeal','names']);
event('rides','Count the benches',21,'21:20','Night ferry','Iona says to bring a tape measure. Check whether a cot fits through the hatch.',['tickets','favor']);
event('throat','Collect spare microphone',22,'10:10','Civic Acoustics','It’s in the cupboard under the blue stairs. Ren has the key.',['ren','lists']);
event('test','Noon roll',22,'12:00','Reach Six','Stay near a live microphone for one minute. If they cut the line, keep the time-stamped diagnostic.',['panel','relay']);
event('supper','Supper for two',22,'19:30','Flat 4C','Milo is bringing noodles. I said I’d be home.',['kit','letter']);
event('dayoff','Do absolutely nothing',23,'09:00','Anywhere dry','Carry this over if I can’t manage it today.',['sill']);
event('guitar','Change the strings',28,'14:00','Milo’s shop','Take Mum’s guitar down. Ask which strings she used to buy.',['mama']);
const threads={
 kit:[
  ['them','Clearing Nell’s flat? Leave the desk on. If it shuts down, they flood our street.','18:39'],
  ['them','I brought her noodles. She sent this instead of buzzing me in.','18:41'],
  ['clip','last','18:42']
 ],
 iona:[
  ['them','Good news. Found the folding benches. Bad news. They were folded for a reason.','21 Oct · 21:48'],
  ['me','I need seats for 43. There are children.','21:52'],
  ['them','Forty-three it is. I’ll take down the tea counter.','21:57'],
  ['file','tickets','21:58'],
  ['them','Tell them the night boat will wait for your signal. No names. No roll. They’ll leave their addresses behind, though.','22:02']
 ],
 ren:[
  ['me','Ren, there’s a permit on the wall for a release that hasn’t been approved yet.','22 Oct · 09:41'],
  ['them','I know. Your spare is under the stairs.','09:45'],
  ['them','They’ve ordered the line cut. I signed the diagnostic so someone could use it in Witness.','12:04'],
  ['file','panel','12:05'],
  ['them','A photo from the loft after noon would do for the other half. Please tell me you got upstairs.','12:09']
 ]
};
const replies={
 kit:[
  ['door','Are you still outside?','Two bowls, no spare hands. Try the old Housephone. It should have my knock on it. Pip will remember.','house'],
  ['who','Who are you?','I’m Milo, Nell’s brother. The Office sent you to clear her flat, right? Closing the desk signs away the entire reach. Please find her first.'],
  ['where','Where would she go?','We used to wash our quilts at Washhouse Six. The hoist has two bells. Nell wrote down every frequency she used in the signal book.','bands'],
  ['boat','What was the boat called?','Marigold. Our mum let us paint the name when we were little. Nell did one letter backwards. I’ve got a picture.','boat'],
  ['people','Who’s there with her?','The families from the lower stair. Mum took us in there once. When the heating failed, everyone slept on clean towels.','names']
 ],
 iona:[
  ['seats','Can the ferry still take them?','Yes. All forty-three, Nell included. Send me the berth on Signal and I’ll swing round. The city gets the street. We get everyone out.','favor'],
  ['band','Do you know the house band?','Washhouse Six? Ninety-six point three. Same as when we used to call in to ask whose socks were in the dryer.','signal']
 ],
 ren:[
  ['order','Was the cut deliberate?','Yes. My mail and the diagnostic both have a staff seal. The original order was sent to Trash when they closed Nell’s account.','relay'],
  ['safe','Can I keep them off the register?','Read Monday’s letters page. Article 8 still applies. But somebody has to give up a flat until the hearing.','appeal']
 ]
};

// A small request can change what someone finds on the other side of a call.
const favours=[
 {id:'minute',who:'ren',needs:['bellMargin'],
  prompt:'Can a minute be too short? Show them Pip’s comparison without the address.',
  answer:'Two faults. They cut the laundry off on purpose. The front-door timer is standard everywhere. I’ll send the union the timings on plain paper.',
  ferry:'The tram hall doors used to close after a minute. We took the springs off. Now the last person in closes up.',
  public:'They’ve given every newly registered household ninety seconds at the door. I’ve asked what happens to the people who need ninety-one.',
  seal:'The clerk timed his walk to the back counter. Ninety-six seconds. He’s attached the number to our petition in his own hand.',
  watch:'I read the two timings out at the counter. A man at the back of the queue said “Again, please.” For once, they waited.'},
 {id:'supper',who:'kit',needs:['bread','bakery','supper','recipe','bellBread'],
  watch:'There was a queue at the bakery at six. Every single person in it was trying to give the baker something to eat.',
  prompt:'Can you put supper on for forty-three?',
  answer:'There’s a kitchen under the tram hall. The baker owes Nell about six hundred fried eggs. I’ll ask for bread instead.',
  ferry:'We fed everyone before they went to bed. The little kid with the drawer used it as a tray.',
  public:'I brought the bread back down in pillowcases. Someone wrote THANK YOU on the pavement for the baker to see from the tram.',
  seal:'We made a table the length of the street. That was the first meeting of the new tenants’ association.'},
 {id:'coat',who:'kit',needs:['flat','letter','bellBook'],
  watch:'I hung the relief key on my hook. You have to bend down to take it. Even in her sleep Nell tried to kiss the top of my head.',
  prompt:'Save the two hooks by the door.',
  answer:'I’ve had the bottom one since I was six. I’ll get the screwdriver. You don’t fancy distracting the building clerk for thirty seconds?',
  ferry:'They’re up in the tram hall. She bent to kiss my head when I hung my coat up, same as always.',
  public:'Put them back. A little bit wonky. She spotted it before she even took her shoes off.',
  seal:'The hooks are on the workbench now, one high, one low. She hung her coat on mine.'},
 {id:'cot',who:'iona',needs:['rides','count'],
  watch:'The cot’s by the window. We put a little brass bell above it. It goes off when anyone touches the key. Baby’s slept through the lot.',
  prompt:'Is there space to take the baby’s cot?',
  answer:'Nell’s got a screwdriver. If she takes the rockers off, I can put the cot right beside me at the wheel.',
  ferry:'The tiniest passenger had a bed all the way across. The wheelhouse got suspiciously quiet when it was time to give the baby back.',
  public:'We never left the pier. The cot’s back on its rockers. I made a mobile out of old tickets to hang above it.',
  seal:'I’m keeping a space in the wheelhouse until the hearing’s over. You can draw a boat around a whole family if you start with the cot.'},
 {id:'paper',who:'ren',needs:['order','panel','relay','bellSeal'],
  watch:'I put the statement in the morning clerk’s hand. He’s reading it. He started again at the top when he got to the bit about the order.',
  prompt:'Would you put the cut on the record?',
  answer:'My name and the exact minute. Nobody else’s. I’ll make a paper copy too. Harder to delete.',
  ferry:'The water took the kiosk. My statement is on the wall of the tram hall. People are queuing up to sign under it.',
  public:'I had to hand in my pass this morning. They left my statement up, though. It’s very odd seeing my name in such big type.',
  seal:'The clerk asked if I was sure I wanted to be named. I said it was rather the point of being a witness.'},
 {id:'clap',who:'kit',needs:['gift'],
  watch:'I played the applause at seven. They all thought it was the people in the next street. Then the next street started.',
  prompt:'Pip showed me the audience.',
  answer:'Oh. She finished it. Press the little button for me, would you? I missed the last note at the hall and it’s been bothering me for eight days.',
  ferry:'We played the applause when the last person stepped off. Nobody could work out who had brought carnations.',
  public:'The neighbours heard the clapping through the floorboards and started clapping back. Pip’s gone very quiet.',
  seal:'I asked the clerk to press the button. I think that’s why he let us take Pip home.'}
];

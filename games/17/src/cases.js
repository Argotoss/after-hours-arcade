/* BLACK BOX • Every flight, location and instrument system in this archive is fictional.
   Times are seconds into the recovered tape. Each record can support one link in the chain. */
"use strict";

const CASES = [
{
  id: 'echo', number: '01', title: 'The Ghost Beacon', flight: 'Kestrel 407', call: '407',
  route: ['Port Luma','Alder Vale'], region: 'HOLLOW RANGE', local: '18:42', time: 180, start: 80,
  craft: 'Twinwing T-8', passengers: '8 aboard', place: 'Needle Ridge', livery: '#fa5927',
  tagline: 'A perfect signal leads a mail flight into the wrong valley.',
  hook: 'Why did Kestrel 407 turn north?',
  brief: 'The evening mail flight crossed Needle Ridge with barely a wing to spare. Both pilots say the guide needle stayed centered. The ground station insists it never moved.',
  detail: 'In the mailbag was the last roll of film from the valley cinema. The projectionist saw the plane pass on the wrong side of his window.',
  note: 'Alder’s beacon rings three times. Its old twin at the north quarry rang twice. A smaller heading number here means the nose points farther north.',
  objective: 'Identify the signal, explain the turn and find what saved the flight.',
  sky: 'sunset', weather: [[0,'High cloud','W 12 kt',12],[47,'Crosswind','W 24 kt',24],[62,'High cloud','W 6 kt',6],[104,'Clear','W 4 kt',4],[147,'Ridge haze','W 8 kt',8]],
  channels: [
    ['Altitude','ft',5100,8000,'Height above the valley datum. Needle Ridge reaches 7,100 ft.'],
    ['Airspeed','kt',128,205,'Speed through the air. Watch what happens when the aircraft climbs.'],
    ['Heading','°',24,105,'Direction of the nose. East is 090°. Smaller numbers point north of east.']
  ],
  data: [
    [0,5320,155,88],[12,5410,163,88],[26,5770,175,89],[40,5950,181,88],[50,6020,174,86],
    [58,6030,180,88],[64,6050,181,88],[70,6100,182,88],[74,6130,184,78],[80,6170,184,64],
    [91,6220,188,47],[100,6240,190,42],[114,6210,189,42],[126,6060,193,43],[136,5950,196,42],
    [143,5970,195,42],[150,6190,184,43],[160,6700,161,49],[169,7180,141,56],[174,7240,143,69],[180,7250,150,77]
  ],
  radio: [
    [0,'Captain','Last bag of the season. Did they get the film aboard?'],
    [12,'First officer','In the nose. They’re holding the curtain for us.'],
    [24,'Alder radio','Kestrel four zero seven, Alder on three bells as usual.',0],
    [35,'Captain','Three bells. We’ll be over the cinema in two minutes.'],
    [48,'First officer','There’s the crosswind. A bit of a shove from the west.'],
    [57,'Captain','It’s gone now. Pick up the valley guide.'],
    [64,'Guide','[ Two short chimes ]',0],
    [70,'First officer','Needle’s right in the middle. Coming left now.',1],
    [80,'Captain','That’s odd. The river should be on our right.',1],
    [91,'First officer','I’ve got two bells. Wasn’t Alder three?',0],
    [103,'Alder radio','Four zero seven, we can’t see you over the town.'],
    [114,'Captain','There’s a red light. Is that the quarry mast?',1],
    [127,'First officer','That isn’t a cloud. I can see trees on it.'],
    [139,'System','[ Terrain bell · three rising tones ]',2],
    [145,'Captain','Up, up. Leave the guide. Eyes on that saddle.',2],
    [156,'First officer','Six thousand five. The top is still above us.'],
    [169,'First officer','We’re over. I saw the paint on the mast.',2],
    [177,'Captain','Call the town. Tell them we’re here.']
  ],
  events: [
    [15,'log','Alder station card','The valley guide broadcasts three evenly spaced bells on the east course, 088°. The retired quarry relay north of town has a two-bell ID.',0],
    [32,'statement','Ground operator','“Our signal stayed on all evening. I heard our three bells in the office speaker.”'],
    [48,'weather','Gust across the pass','A 24 kt gust rocks the wings. By 01:02 it drops to 6 kt. The heading returns to 088° before the turn.',1],
    [60,'system','Quarry maintenance','A remote self-test puts the old north relay on air for 90 seconds. Its test load has been left connected to the outside antenna.',0],
    [64,'system','Guide source changed','Receiver switches from ID ••• to the stronger ID ••. The guide memory still displays the destination name ALDER.',0],
    [70,'system','Course command','The guide asks for a left turn from 088° to 042°. The nose follows. The heading sensor agrees with the independent ground track.',1],
    [96,'weather','Wind check','Wind across the track is down to 6 kt. The aircraft is still turning north under a continuous guide command.',1],
    [115,'statement','Cinema projectionist','“A flash in my left window. That window only looks out at the old quarry.”',1],
    [139,'system','Ridge alarm','The terrain channel detects Needle Ridge at 7,100 ft. Both engines are delivering normal power.',2],
    [145,'system','Manual climb','The guide disconnects. Height rises sharply as airspeed falls. The aircraft crosses the saddle at 02:49.',2],
    [169,'log','Survey overlay','Altitude over the 7,100 ft saddle is 7,180 ft. The aircraft clears the ridge by 80 ft.',2]
  ],
  proof: [
    ['Signal identity','Two bells identify the test relay. Alder kept sending three.'],
    ['Course change','The guide requested the turn after the wind had dropped.'],
    ['Ridge crossing','The late climb just cleared the 7,100 ft saddle.']
  ],
  windows: [[69,119,1],[144,175,2]],
  questions: [
    ['What started the deviation?', ['A crosswind pushed the plane north','A test relay took over the guide','The heading sensor froze'],1],
    ['Why did the crew keep turning?', ['The needle centered on the wrong source','They were avoiding the quarry mast','They lost all guidance in cloud'],0],
    ['What prevented a collision?', ['The gust lifted the aircraft','The original guide returned','A manual climb just cleared the ridge'],2]
  ],
  theories: [
    ['The turn should begin during the gust.','The strongest wind is at 00:48. The nose is back at 088° by 01:02. The sustained turn starts later.',48,70],
    ['The sound of the guide should change before the nose moves.','Compare the station card with the chimes at 01:04. The command log records the first turn six seconds later.',15,64],
    ['A frozen heading should disagree with the ground track.','The heading changes from 088° to 042°. Ground tracking and the nose sensor agree throughout.',70,96]
  ],
  debrief: 'The quarry’s self-test escaped through a connected antenna. The guide chose the louder signal but kept the familiar name on its display. Following a centered needle took 407 straight toward the ridge. A late climb bought 80 feet.',
  epilogue: 'The cinema ran the reel twice that night. On the second showing, all eight people from the flight sat in the back row.',
  map: { start:'Luma', end:'Alder', hazard:'Quarry relay', feature:'Needle Ridge', course:[[0,.08,.72],[35,.26,.68],[70,.43,.63],[92,.52,.52],[130,.66,.33],[160,.79,.19],[180,.92,.17]], plan:[[0,.08,.72],[70,.43,.63],[180,.93,.53]] },
  sim: {
    title:'Keep 407 in the valley', goal:'Avoid the north pass or cross it with at least 400 ft to spare.',
    start:54, min:28, max:158, metric:'Ridge clearance', unit:'ft',
    moves:['Lock the east guide','Call out the ridge early','Boost the louder signal'],
    explain:['Hold the original three-bell source.','Use the survey to start an earlier climb.','Give the strongest transmitter priority.'],
    success:'The old relay can still be heard, but the aircraft stays in the east valley.',
    partial:'The aircraft has already turned north. There is too little time to regain the valley.',
    fail:'A stronger receiver still picks the quarry. Signal strength was never proof of identity.'
  }
},
{
  id: 'frost', number:'02', title:'The Night Garden', flight:'Petrel 82', call:'82',
  route:['Greyhaven','Eider Sound'], region:'THE GLASS SEA', local:'02:16', time:150, start:68,
  craft:'Twinwing T-8F', passengers:'4 aboard', place:'Eider Light', livery:'#00a793',
  tagline:'A flying greenhouse goes dark over the winter sea.',
  hook:'What drained the reserve on Petrel 82?',
  brief:'A research flight lost its lights over Eider Sound. The pilots landed by the flash of a lighthouse. Both generators passed inspection the next morning.',
  detail:'In the hold, two cases of night orchids were opening for the first time in nine years. The botanist wrote down the minute each flower opened, even in the dark.',
  note:'The two generators supply 40 kW together. Any extra demand comes out of the reserve. At 10% the fictional Keeper circuit cuts off nonessential lights.',
  objective:'Find the hidden demand, trace its effect and explain the blackout.',
  sky:'aurora', weather:[[0,'Polar night','NE 9 kt',9],[32,'Ice crystals','NE 14 kt',14],[57,'Clear','NE 8 kt',8],[90,'Distant snow','NE 11 kt',11],[123,'Clear','NE 6 kt',6]],
  channels:[
    ['Altitude','ft',1200,4100,'Height above the water. Notice that the aircraft is still flying after the blackout.'],
    ['Power draw','kW',12,66,'Total demand. Two generators can provide 40 kW. The reserve supplies any excess.'],
    ['Reserve','%',0,100,'Stored power for the shared circuit. Keeper disconnects the lights at 10%.']
  ],
  data:[
    [0,3650,26,94],[18,3590,27,94],[27,3560,28,94],[32,3500,33,94],[40,3440,33,94],[41,3440,57,94],
    [49,3400,57,83],[56,3350,57,74],[57,3340,53,73],[64,3290,53,66],[68,3230,53,62],[75,3120,54,55],[87,2920,53,43],
    [99,2730,54,30],[109,2520,53,19],[117,2360,53,10],[118,2340,35,10],[126,2180,35,12],
    [132,2030,35,14],[133,2000,23,14],[136,1910,23,17],[143,1680,23,22],[150,1460,24,29]
  ],
  radio:[
    [0,'Petrel radio','Eider Light is flashing blue tonight. Count four, then one.'],
    [11,'Captain','How’s our garden back there?'],
    [20,'Botanist','One bud open. Only took it nine winters.'],
    [32,'First officer','Ice on the glass. Window heat is on.'],
    [41,'Botanist','Both bed lights just went amber together.',0],
    [51,'First officer','That needle went past forty. Are we making power?',1],
    [60,'Captain','Twenty on the left. Twenty on the right.',1],
    [68,'First officer','Then why are we borrowing from the reserve?',1],
    [79,'Botanist','The floor is warm under both crates.',0],
    [90,'First officer','White flash out to sea. Did we take a hit?'],
    [101,'Captain','The drain started before the flash. Check the manifest.',1],
    [110,'First officer','It says one heated bed. I can see two plugs.',0],
    [117,'System','[ Keeper relay · lights disconnect ]',2],
    [121,'Captain','I’ve got the blue light. Four, then one.',2],
    [133,'Botanist','Second bed is off. Sorry, little things.',2],
    [142,'First officer','Reserve is climbing again.',2],
    [148,'Botanist','Another one just opened.']
  ],
  events:[
    [7,'log','Circuit handbook','Generators supply 20 kW each. Above 40 kW, the reserve fills the gap. At 10%, Keeper sheds cabin and identification lights.',2],
    [19,'statement','Dispatch note','“One 12 kW bed is on the manifest. The other should be a plain carrying case.”',0],
    [32,'weather','Window frost','Window heat adds 5 kW. Demand settles at 33 kW, below the supply limit. The frost clears by 00:57.',1],
    [41,'system','Cargo contactors','Two 12 kW bed heaters start on the same cold sensor. Both are wired to the shared circuit. Demand rises from 33 to 57 kW.',0],
    [49,'system','Reserve discharge','The generators hold at a combined 40 kW. The extra 17 kW comes from storage.',1],
    [60,'log','Output check','Each generator records a steady 20 kW. Demand is still above capacity after the window heat switches off.',1],
    [79,'statement','Botanist’s notebook','“Two warm rectangles on the floor. The spare case has a thermostat too.”',0],
    [90,'weather','Flash on the horizon','A camera records a distant snow squall. No strike registers. The reserve has been falling for 49 seconds.',1],
    [117,'system','Keeper cutout','Reserve reaches 10%. Keeper disconnects the 18 kW light rail. The engines stay online.',2],
    [133,'system','Spare bed unplugged','Demand drops by another 12 kW. The reserve starts recovering faster.',2]
  ],
  proof:[['Unexpected load','Both cargo beds drew power together.'],['Supply gap','Demand passed 40 kW while both generators kept working.'],['Protective cutout','Keeper switched off the lights at 10% reserve.']],
  windows:[[40,45,0],[46,115,1],[116,142,2]],
  questions:[
    ['What changed the load?', ['A short in the light rail','Window heat stayed on','Two cargo heaters started together'],2],
    ['Why did the reserve fall?', ['Demand exceeded a steady supply','A generator stopped in the squall','The reserve gauge froze'],0],
    ['Why did the lights go out?', ['Both engines stopped','Keeper protected the last 10%','A flash damaged the light rail'],1]
  ],
  theories:[
    ['A fault on the light rail should trip it as soon as demand jumps.','The light rail stays connected for another 76 seconds. It opens at the exact threshold in the handbook.',41,117],
    ['Power draw should return below 40 kW when the frost clears.','Window heat adds 5 kW. When it stops, the draw is still 53 kW. Look for a larger step.',32,60],
    ['Two identical heaters should add 24 kW at once.','The manifest lists one 12 kW bed. Compare the jump at 00:41 with the two amber lights and the notebook.',19,41]
  ],
  debrief:'The spare orchid case was another heated bed. The pair switched on together, asking for more power than two healthy generators could give. Keeper saw 10% remaining and deliberately darkened the cabin.',
  epilogue:'Five flowers opened before landing. The last entry in the notebook is a tiny blue star drawn beside the name of the lighthouse.',
  map:{start:'Greyhaven',end:'Eider',hazard:'Snow squall',feature:'Eider Light',course:[[0,.08,.27],[40,.29,.34],[75,.49,.43],[110,.68,.5],[126,.75,.64],[150,.91,.7]],plan:[[0,.08,.27],[80,.52,.44],[150,.91,.7]]},
  sim:{
    title:'Keep the lights on',goal:'Reach Eider with the light rail connected and at least 20% reserve.',
    start:45,min:12,max:128,metric:'Final reserve',unit:'%',
    moves:['Dim the reading lamps','Isolate the spare bed','Test the generators under load'],
    explain:['Save 3 kW in the cabin.','Remove the unlisted 12 kW heater.','Add an 8 kW test load for 30 seconds.'],
    success:'One warm bed leaves enough stored power for Keeper to keep the lights connected.',
    partial:'The small saving delays the drain. Check how much reserve is left on arrival.',
    fail:'The load test adds demand to a circuit already borrowing power.'
  }
},
{
  id:'swell', number:'03', title:'The Second Wave', flight:'Skipper 16', call:'16',
  route:['Brass Island','Pelican Quay'], region:'SAFFRON COAST', local:'06:05', time:120, start:54,
  craft:'Twinwing T-8C', passengers:'3 aboard', place:'Port Beacon', livery:'#ec9224',
  tagline:'Two violent rolls. Only one gust on the weather tape.',
  hook:'What caused the second roll?',
  brief:'A coastal courier tipped left, recovered, then tipped hard right in clear air. The harbor pilot blames a second squall. The weather tape only shows one.',
  detail:'The freight was a bronze bell, cast to replace the one lost from the pier. People on the jetty heard it before they saw the aircraft.',
  note:'A wheeled cradle carries the bell. A positive offset means it has moved right of center. A positive bank means the right wing is down. Compare which reading moves first.',
  objective:'Find what came loose, what moved first and what stopped the second roll.',
  sky:'storm', weather:[[0,'Sea mist','SW 11 kt',11],[25,'Squall','SW 34 kt',34],[39,'Clearing','SW 8 kt',8],[57,'Calm','SW 3 kt',3],[94,'Sea mist','SW 7 kt',7]],
  channels:[
    ['Altitude','ft',300,2250,'Height over the bay. The two rolls interrupt a steady descent.'],
    ['Load offset','cm',-130,130,'Position of the bell cradle on its rail. Left is negative, right is positive.'],
    ['Bank angle','°',-45,45,'Wing tilt. Negative is left wing down. Positive is right wing down.']
  ],
  data:[
    [0,2130,0,1],[16,1970,0,-2],[24,1860,0,1],[27,1810,0,-14],[31,1690,0,-24],[35,1580,-87,-17],
    [40,1510,-92,-6],[46,1500,-86,4],[51,1470,-58,7],[54,1440,-30,6],[59,1400,24,4],[63,1360,79,5],
    [66,1310,116,8],[70,1210,116,22],[75,940,116,38],[82,720,116,33],[85,620,92,28],[89,555,64,21],
    [93,520,24,12],[96,510,0,6],[100,530,0,1],[110,595,0,0],[120,685,0,2]
  ],
  radio:[
    [0,'Captain','Can they hear us down on the pier?'],
    [10,'Loadmaster','Only if I ring the bell. It’s all strapped in.'],
    [19,'Quay radio','Skipper sixteen, a grey line is coming through the harbor.'],
    [26,'First officer','Left wing down. There’s the gust.'],
    [31,'Cabin','[ Metallic snap · a low bell sounds ]',0],
    [39,'Loadmaster','The cradle moved. I can see clean paint on the rail.',0],
    [46,'Captain','We’re out of it. Leveling now.'],
    [54,'Loadmaster','Wait. It’s rolling back across the floor.',1],
    [62,'First officer','Wind is down to three. Why are we leaning?',1],
    [66,'Cabin','[ Hard stop · bell rings twice ]',1],
    [73,'Captain','Right wing! I thought that squall was past us.'],
    [81,'Loadmaster','Taking it on the hand winch now.',2],
    [91,'First officer','It’s coming back as you pull.',2],
    [99,'Loadmaster','Cradle centered. The chain is on.',2],
    [110,'Quay radio','We heard it all the way out here.'],
    [117,'Captain','Then I suppose it works.']
  ],
  events:[
    [6,'log','Loading slip','The bell weighs 420 kg. Its wheeled cradle is held by a single latch. The emergency chain is stowed beside the hand winch.'],
    [15,'statement','Dock photograph','A red “closed” flag is visible on the latch. A hairline crack crosses the bright metal under it.',0],
    [26,'weather','Squall line','A single 34 kt gust hits the aircraft from the right. Bank turns negative before the cargo moves.',0],
    [31,'system','Latch contact opens','The cradle lock breaks contact during the left roll. The offset sensor immediately begins moving left.',0],
    [39,'weather','Behind the front','Wind drops below 9 kt and stays there for the remaining flight. The independent pier log also records no second gust.',1],
    [54,'system','Rail encoder','The weight is rolling right while the bank is shrinking. The cradle passes center at 00:57. No automatic turn is commanded.',1],
    [66,'system','Right rail stop','Load offset reaches +116 cm. The steep right bank follows four seconds later. Wing controls respond normally.',1],
    [74,'statement','Harbor pilot','“I saw the other wing drop. There must have been two squalls out there.”'],
    [82,'system','Winch engaged','Manual retrieval pulls the cradle back along the rail. Bank decreases as the load returns.',2],
    [99,'log','Chain secured','The chain is locked. The load stays centered, the wings level and the loss of height stops.',2]
  ],
  proof:[['Latch failure','The gust broke a cracked latch and freed the cradle.'],['Weight transfer','The bell traveled right before the second roll, in calm air.'],['Recovery','The hand winch recentered the load and the chain held it.']],
  windows:[[26,38,0],[52,78,1],[82,103,2]],
  questions:[
    ['What did the first gust do?', ['It broke the cradle latch','It jammed the right wing control','It knocked out the wind sensor'],0],
    ['What drove the second roll?', ['A second gust off the water','An automatic turn to the quay','The bell rolled to the right stop'],2],
    ['What restored balance?', ['Moving back into the wind','Winching and chaining the cradle','Resetting the wing controls'],1]
  ],
  theories:[
    ['The latch contact should open before the bell travels.','The contact opens in the first gust. Compare the sound at 00:31 with the offset and then the second bank.',31,66],
    ['A jam should prevent the controls responding after the first gust.','Control movement is recorded in both directions. The return to level tracks a different sensor.',66,82],
    ['If the wind gauge failed, an independent witness could confirm two gusts.','The harbor pilot inferred the wind from the wing. The pier weather log also saw just one front.',39,74]
  ],
  debrief:'The first squall fractured the cradle latch. As the wings leveled, the heavy bell rolled past center and hit the right stop. The second roll came from inside. The loadmaster winched the cradle back and chained it.',
  epilogue:'The bell now sounds once at dawn and twice at dusk. The chain hangs on the wall of the harbor office.',
  map:{start:'Brass Is.',end:'Pelican',hazard:'Squall line',feature:'Port Beacon',course:[[0,.08,.6],[25,.27,.54],[39,.37,.36],[60,.5,.31],[79,.64,.59],[99,.77,.61],[120,.92,.49]],plan:[[0,.08,.6],[120,.92,.49]]},
  sim:{
    title:'Stop the second roll',goal:'After the squall, keep the right bank below 15° and height above 800 ft.',
    start:23,min:8,max:88,metric:'Peak right bank',unit:'°',
    moves:['Pad the right rail stop','Reset the wing controller','Secure the cradle at center'],
    explain:['Soften the impact but leave the rail open.','Repeat the controller’s self-check.','Use the spare chain or retrieve the bell first.'],
    success:'The gust still rocks the aircraft. A centered bell cannot drive a second roll.',
    partial:'Padding softens the impact. The weight still sits far from center.',
    fail:'The wing controller passes its check. The cradle is still free to move.'
  }
}
];

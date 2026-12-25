// Each pair of clips is a separate observation of the same player.
// Marks are pace, touch and graft. They stay in the sealed report until kick-off.
const Reports = (() => {
  'use strict';
  const lines = ['Defence', 'Midfield', 'Attack'];
  const plans = [
    ['Break quickly', 'Pace', 'Run into the space behind them.'],
    ['Keep the ball', 'Touch', 'Pass our way out of trouble.'],
    ['Press high', 'Graft', 'Win it back before they settle.']
  ];
  const players = [
    {
      name:'Reuben Clay', side:'Kiln End', age:21, no:4, job:'Centre-half', cost:250, marks:[5,2,3], looks:[3,0,0,'#e65945','#742d2e'],
      notes:'Missed the last bus. Beat it to the bridge on foot. Give him ten yards to make up and he’ll take eleven. Short passes still frighten me.',
      clips:[['The recovery','chase','Watch him give the winger a start, then get between man and ball.'],['A hurried pass','loose','First touch under pressure. The intended receiver has to turn back.']],
      signed:'The last bus now waits outside the gates for him. The driver wants a running start for the rematch.',
      missed:'Swapped grass for the cinder track. Set a county record over hurdles in his second summer.'
    },
    {
      name:'Kit Alder', side:'Marten Vale', age:27, no:6, job:'Sweeper', cost:400, marks:[2,5,3], looks:[0,1,1,'#5cc4c1','#184653'],
      notes:'Old boots. Laces tied in four places. Can put a ball through the eye of a needle with either foot. Don’t leave him in a foot race.',
      clips:[['Between the lines','split','Two shirts close in. Look for the gap he sees between them.'],['Caught square','beat','The winger knocks it long and wins the sprint.']],
      signed:'His old boots went in a glass box above the bar. Local kids still tie their laces the Alder way.',
      missed:'Moved to the coast and started a Sunday side. Nobody gets to shoot until the keeper’s had a touch.'
    },
    {
      name:'Ash Okoro', side:'Civic Works', age:19, no:3, job:'Full-back', cost:300, marks:[3,3,5], looks:[4,2,0,'#769cef','#2b3c70'],
      notes:'The lad with the broom after the final whistle. Third tackle was better than the first. Even after ninety minutes he went looking for a fourth.',
      clips:[['Second effort','hunt','He closes one passing lane, then turns and closes the next.'],['Back again','steal','The ball goes loose. Everyone else takes a breath.']],
      signed:'Kept the broom by his locker. On the day he got the armband, the whole stand turned up with one.',
      missed:'Civic Works made him captain. Their home programme still lists him twice, once under ground staff.'
    },
    {
      name:'Leon Pepper', side:'Hare & Hound', age:30, no:5, job:'Centre-half', cost:500, marks:[4,4,4], looks:[1,3,2,'#ac78c8','#563265'],
      notes:'Keeps a spare pair of socks for the ref. Never hurried, never far away. Ask him to do any job on that back line and you’ll get your money’s worth.',
      clips:[['Across to cover','chase','Starts inside and takes the shortest route back.'],['Out of a corner','release','One look over his shoulder. One clean pass into space.']],
      signed:'Filled in at every position except goalkeeper. The clubhouse now keeps a pair of dry socks under every stool.',
      missed:'Bought the Hare & Hound with two team-mates. The snug doubles as a changing room every Sunday.'
    },
    {
      name:'Sol Dyer', side:'Nine Arches', age:24, no:8, job:'Playmaker', cost:250, marks:[2,5,3], looks:[2,4,0,'#f2cd63','#5e4130'],
      notes:'Plays with a watch on, face turned in. I swear he can see the next ten seconds. Stands still too long when the move breaks down.',
      clips:[['The blind pass','split','Watch the far runner before Sol gets the ball.'],['Left behind','beat','A loose ball turns the game round. He struggles to get back.']],
      signed:'Painted a clock on the training wall. With Sol in the middle, even our late kick-offs started on time.',
      missed:'Wound up running the signal box at Nine Arches. Still threads a lovely ball through on Thursday nights.'
    },
    {
      name:'Evan Pike', side:'Borough Post', age:22, no:7, job:'Wide midfielder', cost:350, marks:[5,3,2], looks:[0,5,1,'#ed774d','#7a2c2d'],
      notes:'Paper round takes him twenty minutes. Takes me forty on a bike. Comes alive on a clear strip of grass. Quieter when we ask for the ball back.',
      clips:[['Touchline dash','run','One long touch. The full-back has to turn.'],['Out of steam','beat','See who stops tracking when possession changes.']],
      signed:'Delivered match tickets on foot all winter. People left their gates open so he could keep his stride.',
      missed:'Took the ferry job. At low tide he still races the morning boat down the towpath.'
    },
    {
      name:'Nico Baptiste', side:'Cinder Bank', age:28, no:10, job:'Central midfielder', cost:500, marks:[4,4,4], looks:[4,6,2,'#ec8793','#602c4a'],
      notes:'Has a key to every gate at Cinder Bank. Just as useful in the middle. Will carry it, lay it off or chase it down. No bad days in my book.',
      clips:[['Round the corner','release','A quick turn and a pass off the back foot.'],['The next ball','steal','He wins it back before the counter can start.']],
      signed:'The groundskeeper cut him a key. Now the gates are open at seven and half the street joins in for a kickabout.',
      missed:'Stayed at Cinder Bank and took the coaching badges. His first class needed a second pitch.'
    },
    {
      name:'Ollie Finch', side:'Rag Lane', age:20, no:14, job:'Holding midfielder', cost:200, marks:[3,2,5], looks:[1,7,0,'#60bc8f','#124940'],
      notes:'His dad says he can sleep standing up in the bakery. Never seen him stand still here. Chases every lost cause. A bit much flour on the first touch.',
      clips:[['Three shirts back','hunt','He presses the passer and follows the return.'],['Heavy feet','loose','Watch where his first touch takes the ball.']],
      signed:'Invented a twisty little roll shaped like a rook. The tea hut sells out of them before half-time.',
      missed:'Became a baker full time and sponsors Rag Lane’s shirts. The away kit is flour white.'
    },
    {
      name:'Malik West', side:'Orchard Street', age:23, no:9, job:'Centre-forward', cost:500, marks:[4,4,4], looks:[3,8,1,'#6fb9dd','#1e4169'],
      notes:'Marked by two, sometimes three. Still finds a way to be useful. Quick enough, a tidy finish, and he’ll do the dirty work for the other lad.',
      clips:[['Near post','finish','A dart in front of his marker and a first-time finish.'],['High up the pitch','steal','He pinches the ball from the last defender.']],
      signed:'Three defenders follow him everywhere. All three came to the opening of his new greengrocer’s.',
      missed:'Signed for a seaside club. You can hear the terrace sing his name from the end of the pier.'
    },
    {
      name:'Toby Wren', side:'Larkspur', age:19, no:11, job:'Inside forward', cost:300, marks:[5,3,2], looks:[0,9,0,'#a58cdd','#453060'],
      notes:'Plays in boots a size too big. Nobody’s caught him yet. Likes a through ball he can race onto. Tends to wait for the next one.',
      clips:[['Off the shoulder','sprint','He starts level, then leaves both centre-halves behind.'],['All the way','run','One extra yard is all the room he needs.']],
      signed:'We found boots that fit. He put his first pair in the lost property box, where they lasted about a minute.',
      missed:'The town’s relay team found him first. He runs the anchor leg in an old Larkspur shirt.'
    },
    {
      name:'Idris Moon', side:'Bell Foundry', age:26, no:17, job:'Second striker', cost:250, marks:[2,5,3], looks:[2,3,1,'#e66c52','#6f3044'],
      notes:'Tunes the bells on weekday mornings. Same delicate feet on a Saturday. Needs it played to him. Give him half a chance and listen for the net.',
      clips:[['Side-foot','finish','He lets it roll across his body and picks out the far corner.'],['A little lift','chip','The keeper steps out. Watch what he does with the second touch.']],
      signed:'On matchdays the bells ring once for every goal he got the week before. Nobody minds the extra noise.',
      missed:'Broke the Foundry scoring record. They melted his first medal into the new tenor bell.'
    },
    {
      name:'Cal Morrow', side:'Bridge Stores', age:25, no:12, job:'Target forward', cost:350, marks:[3,2,5], looks:[1,0,2,'#78c8b3','#244e46'],
      notes:'Gets in at six to unload the vans. Terrible habit of giving the ball away. Wonderful habit of turning straight round and winning it back.',
      clips:[['Hassle the keeper','hunt','Even a safe back pass looks risky when he comes charging in.'],['The long touch','loose','He has time to turn. The ball gets away from him.']],
      signed:'Started taking the early deliveries at the club. The new goalposts arrived on his shoulder, one at a time.',
      missed:'Led Bridge Stores into the county cup. Four lost causes in the last ten minutes turned into the winner.'
    }
  ];
  const rivals = [
    {name:'Millbrook AFC', short:'MIL', ground:'Lock End', colour:'#58c3ef', shape:'High line', clue:'Both full-backs push up for corners. There’s grass behind them all afternoon.', targets:[[3,3,3],[4,4,4],[4,5,4]], foe:'The quick lad on their left keeps asking for it over the top.'},
    {name:'Briar Athletic', short:'BRI', ground:'Rookery Lane', colour:'#8cda9d', shape:'Deep block', clue:'Two tight banks of four. It takes a sure first touch to open that little door.', targets:[[5,4,5],[4,3,4],[4,4,4]], foe:'Their captain collects every loose ball in the middle.'},
    {name:'Foundry Town', short:'FOU', ground:'The Furnace', colour:'#ff8e69', shape:'Play from the back', clue:'They pass short from every restart. Make them work for every yard and they’ll give you a chance.', targets:[[4,5,4],[5,4,5],[4,4,3]], foe:'The keeper rolls it out even with a striker on his toes.'}
  ];
  return {players,lines,plans,rivals};
})();

// The Rookfield Gazette. The editor keeps a separate calendar so that a letter
// can wait for a quiet week without moving a fixture or consuming a match roll.
const Press = (() => {
  'use strict';

  const option = (label, effects, copy) => ({label, effects, copy});
  const letter = (title, text, a, b) => ({title, text, a, b});
  const serial = (id, face, who, first, left, right) => ({id, face, who, first, left, right});
  const playerLetter = (id, role, note) => ({id, role, note});

  // Each opening has two different sequels. The single line on each option
  // is the finished newspaper copy, printed only after the manager replies.
  const serials = [
    serial('reel', 38, 'Dot · Regent Cinema',
      letter('A tin marked Wembley',
        'I found a reel under the seats at the Regent. It says Wembley on the lid, but I’d know that crooked chimney anywhere. It’s the Lane. Shall we get it running?',
        option('Restore the film', {cash:-160, morale:6}, 'The Regent ran the film twice. The second time, someone in the stalls shouted to a player by name.'),
        option('Put stills in the window', {fans:13}, 'A queue formed outside the Regent. By teatime every face in the photograph had a name except one.')),
      letter('The woman in the nine',
        'That voice in the stalls was Vi. It was her on the film! She scored six for the cable works here in 1951. She’s brought her boots in a biscuit tin. Where shall we put them?',
        option('Build a display case', {cash:-120, fans:26}, 'Vi’s boots are on display at the Lane. The label reads “Six goals, one pair of laces”.'),
        option('Take them round schools', {fans:12, morale:4}, 'Vi turned up at the first assembly in her boots. She still hits a ball with the outside of her foot.')),
      letter('A face in the window',
        'The lad nobody knew in our picture? It’s the photographer. He set a timer and ran. His daughter’s given us the negatives and the rights to print them.',
        option('Sell a souvenir edition', {cash:260}, 'The Gazette sold out by eleven. The photographer’s daughter kept the first copy off the press.'),
        option('Make a terrace exhibition', {fans:20, morale:3}, 'The terrace now has a family album. There’s a pencil on a string for filling in the names.'))),

    serial('knit', 82, 'Val · Tuesday knitters',
      letter('A scarf for the ground',
        'We were making a scarf for the gaffer. Somebody read inches as feet. It’s halfway down the library stairs now. We could go all the way round the pitch.',
        option('Buy the rest of the wool', {cash:-140, fans:24}, 'The last seven yards of amber wool in town left the haberdasher’s in a wheelbarrow.'),
        option('Split it into scarves', {cash:180}, 'The knitters sold thirty scarves. For the first time in living memory the two ends of the Lane match.')),
      letter('Three feet short',
        'We got as far as the corner flag. Then a coachload of visiting fans turned up with three feet in their colours. Are we sewing that bit in?',
        option('Join the two ends', {fans:19, morale:4}, 'Two sets of supporters carried the scarf round the pitch. It took a full minute for a wave to reach the other end.'),
        option('Tie it to the goalposts', {boost:4}, 'Val tied an amber bow behind each net. The keepers used them for target practice at training.')),
      letter('Our first overseas order',
        'One of the scarves got as far as a weather station in the North Sea. The whole crew want one. They’ll pay cash or let us use their five-a-side hall on shore leave.',
        option('Take the bulk order', {cash:220}, 'A supply launch left the harbour with a month’s groceries and twelve scarves in waterproof bags.'),
        option('Book the hall', {boost:3, fit:6}, 'The Rooks practised indoors. The only interruption was a radio call asking how the far post drill went.'))),

    serial('rail', 57, 'Len · Signal box',
      letter('Eleven seconds of football',
        'That’s how much of the pitch you see between the tunnel and the bridge. The passengers on the local keep asking the score. Could we put it up facing the railway?',
        option('Paint a second scoreboard', {cash:-180, fans:30}, 'The first train past the new board sounded its horn. The driver had spotted a number upside down.'),
        option('Lend Len two flags', {fans:10, morale:2}, 'Len has devised signals for every score from nil–nil to five apiece. After that he’s on his own.')),
      letter('A message in carriage C',
        'The regulars have started holding up cards of their own. Yesterday it said “TURN ROUND”. So I did. There’s an entire junior team copying our warm-up on the embankment.',
        option('Invite the juniors down', {fans:18, morale:4}, 'The juniors knew every stretch. One of them took the warm-up while the coach fetched the cones.'),
        option('Run a coaching clinic', {cash:250, xi:-5}, 'The coaching clinic paid its way. The last session covered how to get a ball back from a steep bank.')),
      letter('The flag man’s day off',
        'I’ve trained my relief. Now the regulars have sent me a ticket to sit on the train and watch my own flags go by. Mind if I take a few of the lads?',
        option('Send the whole squad', {cash:-110, morale:7}, 'The players saw eleven seconds of the Lane. On the way back they sat on the wrong side of the train.'),
        option('Give Len a window seat', {fans:12, morale:3}, 'Len saluted his relief from the window. Several passengers who had never met him saluted too.'))),

    serial('quiet', 31, 'Sal · East Terrace',
      letter('Before the whistle',
        'My boy can name every player from their boots, but the horns are too much for him. Could he have a look round while it’s quiet? A few other families are keen.',
        option('Set aside a quiet corner', {cash:-190, fans:32}, 'Six families tried the new quiet corner. Two stayed to see the last groundsman lock up.'),
        option('Open early for a tour', {fans:11, morale:3}, 'The early visitors identified ten pairs of boots out of eleven. The keeper had borrowed somebody else’s.')),
      letter('The silent celebration',
        'The kids in the quiet corner have invented a goal celebration. Both hands up, fingers flickering. They want to teach it to the players.',
        option('Practise it with the XI', {boost:3, morale:3}, 'At the end of training the two sides of the pitch exchanged a silent roar.'),
        option('Print a guide for the stand', {cash:-100, fans:23}, 'A drawing of two hands went in every programme. Even the tea queue gave it a go.')),
      letter('A boot room quiz',
        'The children from the tour have drawn a picture quiz. Eleven pairs of boots and a tiebreaker about studs. Fancy putting it in the programme?',
        option('Give it the centre pages', {fans:17, morale:3}, 'The players sat the boot quiz together. Ten out of eleven again. The keeper wants a recount.'),
        option('Hold a quiz night', {cash:230}, 'A team called Studs Up took the quiz pot and put it straight back in the collection tin.'))),

    serial('sea', 64, 'Nell · Post office',
      letter('The other Rookfield',
        'This parcel’s come to us by mistake. It’s for Rookfield Athletic, two hundred miles up the coast. I’ve rung them. They didn’t know we existed either.',
        option('Send a box of our kit', {cash:-150, fans:25}, 'Two sets of shirts went north, each folded round a stick of peppermint rock from the market.'),
        option('Start a pen pal scheme', {fans:10, morale:3}, 'The first bundle of letters left at four. The post office had to find a bigger elastic band.')),
      letter('Eleven amber shirts',
        'They wore our spare shirts in their cup final and won. They’ve offered us their seaside training ground for a day or a share of the commemorative shirt sales.',
        option('Train beside the sea', {fit:12, morale:5}, 'The sea air did the squad good. Three full-backs came home with sand in their shin pads.'),
        option('Take the shirt money', {cash:270}, 'One order for a commemorative shirt came from a third Rookfield. Nell is looking into it.')),
      letter('Letters from the coast',
        'Our pen pals sent a cardboard model of their ground. The stand lifts off. Underneath are eleven folded notes on how they defend corners.',
        option('Try the corner routine', {boost:5, xi:-6}, 'The Rooks worked through the notes on the training pitch, with a bag of sugar standing in for the tall lad.'),
        option('Display the model', {fans:20, morale:2}, 'The model went in the post office window. Someone added a tiny queue for the bus.'))),

    serial('song', 76, 'Baz · Borough brass band',
      letter('The tune nobody knows',
        'I’ve got eight bars of the old Rooks march. The rest went through the wash in a waistcoat. There must be somebody on the terrace who remembers how it goes.',
        option('Hire the bandstand', {cash:-130, fans:23}, 'The band played the eight bars on a loop. A woman on a passing bike sang the ninth.'),
        option('Ask the dressing room', {morale:4}, 'Every player came up with a different ending. The kit man wrote all of them down.')),
      letter('A bicycle made for two',
        'Caught up with the cyclist. She and her sister wrote the march as girls. They’ll play it for us if we can find a piano or two decent mouth organs.',
        option('Roll out the piano', {cash:-120, fans:22, morale:3}, 'Four volunteers steered the piano down the touchline. The sisters hit the opening chord just as it stopped.'),
        option('Go with mouth organs', {boost:3}, 'The sisters found a marching pace that suited the team. The centre-halves were still in step at lunch.')),
      letter('Seventeen last verses',
        'The kit man’s version of the march goes on for a quarter of an hour. We could record it for the supporters or keep one verse for the tunnel.',
        option('Make a live record', {cash:210}, 'The B-side is mostly applause, plus a clear recording of the kit man asking how to turn the thing off.'),
        option('Sing it in the tunnel', {boost:3, morale:2}, 'The tunnel has excellent acoustics. The visiting dressing room can confirm this.'))),

    serial('garden', 41, 'Ivy · Plot 14',
      letter('Over the allotment wall',
        'The ball’s landed in my runner beans so often I’ve put a little gate in. Can the club help with a high net, or do I start charging for the balls?',
        option('String up a net', {cash:-160, fans:26}, 'A new net now runs the length of the allotments. Ivy has reclaimed two rows of beans.'),
        option('Trade tickets for balls', {fans:15}, 'Plot holders exchanged a sack of footballs for seats. They brought a sack of courgettes as well.')),
      letter('The hanging garden',
        'You should see what’s grown up that net. I’ve enough beans for a season. I can put a pot on for the players or give the lot to the market stall.',
        option('Feed the squad', {fit:14, morale:3}, 'The squad came back for seconds. Ivy has promised to bring a bigger ladle.'),
        option('Run a produce stall', {cash:240}, 'The stall sold out at half-time. Ivy has kept the seeds from the longest bean for next year.')),
      letter('The plot thickens',
        'Our lot have been marking where every ball came down. Turns out the lads are missing on the same side every time. Do you want our map?',
        option('Run a shooting session', {boost:5, xi:-7}, 'A chalk outline of Plot 14 appeared beside the practice goal. Nobody hit it all morning.'),
        option('Print Ivy’s map', {fans:14, cash:80}, 'The Gazette printed a map of the allotments. Plot 14 now has its own entry in the sports index.'))),

    serial('clock', 88, 'Ernie · Watch repairs',
      letter('The clock that lost a minute',
        'The clock above the turnstile stops at a minute to three. Every single week. I could take it to bits, or we could leave it and always have a minute to spare.',
        option('Pay for a full repair', {cash:-110, morale:6}, 'Ernie took the clock down. A folded piece of paper fell out of the case.'),
        option('Keep the extra minute', {fans:12, morale:2}, 'The regulars have taken to arriving a minute early to watch the clock stop.')),
      letter('A message from the fitter',
        'That paper in the clock was a team sheet from the day the stand went up. The fitter wrote “Your turn” on the back. Shall we leave something for the next pair of hands?',
        option('Seal in a new team sheet', {morale:6}, 'Every player signed the new sheet, including the reserves. Ernie left a fresh pencil in the case.'),
        option('Invite letters from town', {fans:19, morale:2}, 'The town filled the clock case with messages. The smallest simply says “Did we go up?”')),
      letter('Sixty seconds to spare',
        'A schoolgirl timed the clock and wrote us a one-minute drill. Four passes, a cross, a shot. She’ll blow the whistle herself if you like.',
        option('Race the clock', {boost:4, xi:-3}, 'The first eleven completed the drill with two seconds left. The timekeeper has asked for a stopwatch for her birthday.'),
        option('Bring the whole class', {fans:21}, 'The class took turns with the whistle. Several grown-ups jumped every single time.')))
  ];

  const dressingRoom = [
    playerLetter('chalk', 'G',
      letter('Chalk on the crossbar',
        'When I was little I couldn’t reach the bar. Dad chalked a mark on the post every year until I could. The kids behind my goal have started asking for marks of their own.',
        option('Make a measuring post', {cash:-100, fans:21}, 'A post outside the turnstile is filling up with initials. The highest mark belongs to a child on tiptoe.'),
        option('Run a keepers’ morning', {fans:9, morale:4}, 'The young keepers left with muddy elbows and instructions to practise falling on both sides.'))),
    playerLetter('supper', 'M',
      letter('The last bus home',
        'There’s forty minutes between training and the last bus. Most of us eat our tea on the kerb. Any chance of unlocking the kitchen? I can do a decent stew.',
        option('Stock the kitchen', {cash:-130, fit:13, morale:4}, 'The midfield took charge of supper. The bus driver came in for a bowl and left on time.'),
        option('Finish training earlier', {fit:9}, 'For once the players caught the early bus. The driver checked his watch twice.'))),
    playerLetter('comb', 'D',
      letter('A pocket full of combs',
        'The barber’s offering free cuts if we let him take a team photo for his window. He’ll pay extra if we all have the same parting.',
        option('Agree on a side parting', {cash:230, morale:-2}, 'The barber’s new window display has brought several people to a sudden stop.'),
        option('Let everyone choose', {morale:5}, 'The team photo went up on Friday. The most popular cut is still “a bit off the back”.'))),
    playerLetter('finish', 'F',
      letter('One good foot',
        'My little sister’s spotted I always shoot with the same foot. She’s drawn a big arrow on my other boot in case I forget. Can we try a session her way?',
        option('Weak feet only', {boost:5, xi:-7}, 'After a slow start, several players found they had two shooting feet. The arrow stayed on.'),
        option('Let her coach the juniors', {fans:16, morale:2}, 'The junior side now trains in odd socks so everybody remembers which foot to use.'))),
    playerLetter('mud', 'D',
      letter('A spare pair of hands',
        'Our kit man’s washing machine is making a noise like a coin in a biscuit tin. We could get the bearings done or each take home a strip.',
        option('Pay the repair bill', {cash:-120, morale:6}, 'The engineer found a referee’s whistle in the filter. Peace has returned to the laundry.'),
        option('Share the washing', {fans:9, morale:2}, 'Eleven washing lines flew the club colours this week. A new chant started over a garden fence.'))),
    playerLetter('board', 'M',
      letter('Salt, pepper and a back four',
        'We keep moving the café’s sauce bottles about to work out our runs. They’ve offered us the back room on Tuesdays if we put their menu in the programme.',
        option('Take the back room', {boost:4}, 'The Rooks rehearsed three passing moves over breakfast. The mustard is playing further forward.'),
        option('Sell a full-page advert', {cash:190}, 'The café bought a full page and named a breakfast after the back four. It comes with extra cover.'))),
    playerLetter('gloves', 'G',
      letter('The keeper’s other job',
        'I paint shop signs on my days off. The butcher wants the whole squad on his shutters. I could do it for the club fund or teach the apprentices how to paint faces.',
        option('Take the commission', {cash:210}, 'The new shutters drew a crowd at closing time. The butcher has been asked to shut more often.'),
        option('Work with the apprentices', {fans:15, morale:3}, 'Each apprentice painted a player. By agreement, everybody got a strong jaw.'))),
    playerLetter('tape', 'F',
      letter('Both sides of the tape',
        'I record games on a little cassette so Gran can hear the crowd. She’s started sending the tapes back with a team talk on the other side. Want to hear one?',
        option('Play it before kick-off', {boost:3, morale:2}, 'Gran’s team talk ended with a reminder to ring home. Several players did.'),
        option('Give Gran a radio slot', {fans:18}, 'Gran’s first broadcast drew six calls. Five were from other grans with tactical suggestions.'))),
    playerLetter('boots', 'M',
      letter('Tap lessons',
        'The dance school next door reckons our footwork’s a bit heavy. Fair comment. They’ll swap us a lesson for an hour on the training pitch.',
        option('Take the lesson', {boost:4, xi:-4}, 'The squad learnt to change direction on the fourth beat. The pianist got a standing ovation.'),
        option('Put on a benefit show', {cash:170, fans:6}, 'The dancers took the stage and the players took the tickets. A sensible arrangement all round.'))),
    playerLetter('maps', 'D',
      letter('A short cut to the Lane',
        'I run to training along the towpath. A few people have started joining in. Could we mark out a proper route? The last bend’s easy to miss.',
        option('Pay for waymarkers', {cash:-140, fans:24}, 'Painted arrows now lead all the way to the Lane. One points to a bench with a particularly good view.'),
        option('Lead a Sunday jog', {fans:13, morale:2}, 'The first Sunday jog ended at the tea hut. Nobody claimed to have been racing.')))
  ];

  const signed = n => (n > 0 ? '+' : '−') + Math.abs(n);
  function details({cash, fans, morale, boost, fit, xi}) {
    return [
      cash && (cash > 0 ? '+£' : '−£') + Math.abs(cash),
      fans && signed(fans) + ' fans',
      morale && signed(morale) + ' morale',
      boost && signed(boost) + ' match strength',
      fit && 'Squad ' + signed(fit) + ' fitness',
      xi && 'XI ' + signed(xi) + ' fitness'
    ].filter(Boolean).join(' · ');
  }

  function edition({index, branch}) {
    const n = Math.floor(index / 3);
    const part = index % 3;
    const source = part === 1 ? dressingRoom[n % dressingRoom.length] : serials[n % serials.length];
    const note = part === 0 ? source.first : part === 1 ? source.note : branch ? source.left : source.right;
    const suffix = part === 2 ? (branch ? '-a' : '-b') : '';
    return {source, note, key:'press-' + source.id + '-' + index + suffix};
  }

  function prepare(s) {
    if (s.story || s.decision || s.match || s.summary) return;
    if (!s.press) s.press = {index:0, branch:null, clips:[]};
    const {source, note, key} = edition(s.press);
    const choice = o => [o.label, details(o.effects)];
    const e = {key, face:source.face, who:source.who, title:note.title, text:'“' + note.text + '”',
      a:choice(note.a), b:choice(note.b)};
    if (source.role) {
      const pool = s.players.filter(p => p.role === source.role && !p.out);
      const p = pool.length ? pool[Math.floor(s.press.index / 3) % pool.length] : s.players[0];
      e.player = p.id;
      e.face = 1 + ((p.face || p.id) - 1) % 99;
      e.who = p.name + ' · ' + Football.roles[p.role];
    }
    s.story = e;
  }

  function choose(s, a) {
    if (!s.press || !s.story) return false;
    const {note, key} = edition(s.press);
    if (key !== s.story.key) return false;
    const pick = a ? note.a : note.b;
    const {cash, fans, morale, boost, fit, xi} = pick.effects;
    if (cash) Football.cash(s, cash, note.title);
    if (fans) s.fans += fans;
    if (morale) s.morale += morale;
    if (boost) s.boost += boost;
    if (fit || xi) s.players.slice(0, xi ? 11 : s.players.length).forEach(p => {
      p.fit = Math.max(20, Math.min(100, p.fit + (xi || fit)));
    });
    const press = s.press;
    if (press.index % 3 === 0) press.branch = !!a;
    if (press.index % 3 === 2) press.branch = null;
    press.index++;
    press.clips.unshift({season:s.season, week:s.week + 1, title:note.title, text:pick.copy});
    if (press.clips.length > 2) press.clips.pop();
    return true;
  }

  // Two inks and the colour of the paper. Consecutive rectangles share a
  // path so the crowd and the skyline stay inexpensive at phone sizes.
  const rook = '<svg class="gz-rook" viewBox="0 0 42 39" aria-hidden="true" shape-rendering="crispEdges">' +
    '<path fill="currentColor" d="M1 22h4v-3h4v-3h4v-3h4V9h3V5h3V3h8v2h3v3h4v2h4v2H31v7h-3v4h-5v4h3v2H14v-2h5v-4h-7v2H3v-1H1z"/>' +
    '<path fill="#ffce53" d="M26 6h3v3h-3zM31 9h6v1h4v1H31zM9 21h5v-3h4v-3h6v2h-4v3h-4v2H9z"/>' +
    '<path fill="currentColor" d="M2 32h10v-2h4v-2h10v2h4v2h10v2H29v-2h-3v3h-3v-4h-4v4h-3v-3h-3v2H2zM18 37h6v2h-6z"/></svg>';

  function terrace(rain) {
    const ink = '#101924', navy = '#304457', blue = '#637e89', pale = '#a4b7b7';
    const paper = '#f9f4dc', gold = '#ffce53', shade = '#c7822f';
    let svg = '<svg class="gz-print" aria-hidden="true" viewBox="0 0 280 96" shape-rendering="crispEdges">';
    let colour = '', path = '';
    function paint(fill, d) {
      if (fill !== colour) {
        if (path) svg += '<path fill="' + colour + '" d="' + path + '"/>';
        colour = fill;
        path = '';
      }
      path += d;
    }
    function box(x, y, w, h, k) { paint(k, 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'Z'); }
    function sun(x, y, r) {
      for (let j = -r; j <= r; j++) {
        const dx = Math.round(Math.sqrt(r*r-j*j));
        box(x-dx, y+j, dx*2+1, 1, gold);
      }
    }
    box(0, 0, 280, 96, rain ? pale : '#dae2d9');
    box(0, 29, 280, 17, rain ? '#c1ceca' : paper);
    if (!rain) sun(207, 22, 17);
    for (const [x,y,w] of [[-5,11,45],[57,8,52],[118,24,46],[225,15,57],[174,30,37]]) {
      const k = rain ? blue : paper;
      box(x, y, w, 2, k);
      box(x+6, y-2, w-15, 2, k);
      box(x+13, y-4, w-26, 2, k);
      box(x-6, y+4, 16, 1, k);
      box(x+w-16, y+3, 21, 1, k);
    }
    if (rain) {
      for (let i=0; i<85; i++) {
        const x = (i*37)%279, y = (i*13)%41;
        box(x, y, 1, 2, paper);
        box(x-1, y+2, 1, 1, paper);
      }
    }
    for (const [x,y] of [[118,8],[127,12],[136,6],[154,15],[167,12],[223,22]]) {
      box(x,y,2,1,ink); box(x+2,y+1,1,1,ink); box(x+3,y,2,1,ink);
    }
    paint(pale, 'M0 29h25v-2h10v-2h12v2h14v4h33v2h26v-2h17v-2h14v-2h17v4h20v3h33v-3h14v-4h25v2h20v22H0Z');
    // Far bank, mill chimneys and St Jude’s.
    for (let i=0; i<33; i++) {
      const x = i*9-4, y = 33 + (i*7%5);
      box(x,y,9,13,blue); box(x+2,y-2,6,2,blue); box(x+5,y-5,2,4,blue);
      box(x+1,y+2,2,2,paper); box(x+5,y+2,2,2,pale);
    }
    for (const [x,y] of [[152,14],[161,19],[235,23]]) {
      box(x,y,4,24,navy); box(x-1,y,6,2,navy); box(x,y+3,1,19,blue);
      box(x+2,y-3,6,1,pale); box(x+7,y-5,12,2,pale); box(x+15,y-7,10,1,pale);
    }
    paint(navy,'M82 42V24h2v-3h1v-3h1v-3h1v-3h1V7h1v5h1v3h1v3h1v3h1v3h2v18Z');
    box(86,9,5,1,navy); box(81,24,15,2,ink); box(86,27,5,5,paper);
    box(88,27,1,3,navy); box(89,29,1,1,navy);
    for (const x of [49,250]) {
      box(x,9,2,38,ink); box(x+6,9,2,38,ink);
      for (let j=0; j<5; j++) {
        box(x,13+j*6,7,1,ink);
        for (let i=1; i<=5; i++) {
          box(x+i,13+j*6+i,1,1,navy); box(x+7-i,13+j*6+i,1,1,navy);
        }
      }
      box(x-6,3,20,10,ink); box(x-5,4,18,8,navy);
      for (const k of [paper,gold]) for (let i=0; i<8; i++) {
        if ((i%3===0) === (k===gold)) box(x-4+(i%4)*4,5+Math.floor(i/4)*4,3,2,k);
      }
    }
    for (const [x,y] of [[74,28],[129,21],[181,28],[215,32]]) {
      box(x,y,1,17,ink); box(x+1,y,6,5,gold); box(x+7,y+1,5,5,gold);
      box(x+1,y+2,6,1,ink); box(x+7,y+3,5,1,ink);
    }
    paint(ink, 'M0 43H52L68 38H192L208 43H280V59H0Z');
    box(62,41,136,2,blue); box(54,44,152,1,gold);
    for (let i=0; i<8; i++) box(61+i*20,45,1,9,blue);
    for (const [j,k] of [blue,pale,gold,paper,navy].entries()) {
      for (let i=0; i<96; i++) box((i*53+j*37)%280,47+(i*31+j*19)%7,1+(i%2),1,k);
    }
    box(0,55,280,3,pale);
    for (let x=2; x<280; x+=18) { box(x,55,15,3,navy); box(x+3,56,8,1,paper); }
    // Grass, touchlines and the goal at the railway end.
    box(0,59,280,37,'#688880');
    for (let i=0; i<11; i+=2) {
      const x = i*28 - 14;
      paint('#799c8b','M'+x+' 59h28l'+(i-4)*5+' 33h-33Z');
    }
    paint(paper,'M0 60H280v1H0ZM0 63h64l18 13H0v-1h78L63 64H0ZM0 66h34l6 6H0v-1h38l-5-4H0ZM131 61h1l-5 25h-2Z');
    svg += '<path fill="' + colour + '" d="' + path + '"/>';
    path = '';
    svg += '<ellipse cx="130" cy="69" rx="24" ry="5" fill="none" stroke="' + paper + '" stroke-width="1"/>';
    box(28,57,1,14,paper); box(29,57,12,1,paper); box(40,57,1,10,paper);
    for (let i=0; i<4; i++) box(30+i*3,58,1,9,pale);
    for (let i=0; i<3; i++) box(28,59+i*3,12,1,pale);
    for (const [x,y,home] of [[51,67,0],[79,70,1],[96,64,0],[107,73,0],[121,67,1],[144,72,1],[61,64,1],[137,63,0]]) {
      box(x-1,y,5,1,navy); box(x,y-7,2,2,ink);
      box(x-1,y-5,4,2,home?gold:paper); box(x,y-3,2,2,ink); box(x+2,y-2,1,2,ink);
    }
    box(114,70,2,2,paper);
    // Hand-sewn flag at the near corner.
    paint(ink,'M12 85V16h2v69ZM14 18h10v2h10v-2h9v17h-9v2H24v-2H14Z');
    paint(gold,'M14 19h10v2h10v-2h8v5h-8v2H24v-2H14ZM14 29h10v2h10v-2h8v5h-8v2H24v-2H14Z');
    for (let i=0; i<23; i++) {
      const x = i*13-5, y = 77+(i*7)%6;
      box(x-1,y+8,15,15,ink); box(x+2,y+5,9,5,ink); box(x+3,y,7,7,ink);
      box(x+4,y-2,5,2,ink); box(x+3,y+1,7,2,i%3 ? navy : gold);
    }
    // The scarf is lettered on a 3 × 5 grid, with folded ends and tassels.
    paint(ink,'M151 64h12l-4 15h-12ZM229 62h11l6 18h-12Z');
    for (let i=0; i<3; i++) {
      box(152-i*2,65+i*5,9,3,gold); box(231+i*2,65+i*5,9,3,gold);
      box(148+i*4,79,2,3,ink); box(235+i*4,80,2,3,ink);
    }
    box(145,46,101,18,ink); box(146,47,99,16,gold);
    for (const x of [148,153,235,240]) box(x,47,3,16,ink);
    const letters = ['65655','75557','75557','55655','74644','72227','74647','44447','65556'];
    letters.forEach((v,i) => {
      for (let j=0; j<5; j++) for (let b=0; b<3; b++) {
        if ((+v[j]) & (4>>b)) box(160+i*8+b*2,50+j*2,2,2,ink);
      }
    });
    paint(ink,'M168 96V86h-5v-7h-5v-8h-5V60h8v7h5v6h6v6h6v5h7v12ZM205 96V82h7v-5h6v-8h6v-9h9v12h-4v8h-4v6h-4v10Z');
    for (const x of [153,225]) {
      box(x-1,58,9,7,ink); box(x,58,7,6,shade); box(x,58,6,4,paper);
      box(x+2,58,1,3,shade); box(x+5,58,1,3,shade);
    }
    paint(navy,'M157 66h4v5h4v5h-4v-4h-4ZM224 66h4v5h-4v5h-4v-5h4Z');
    paint(ink,'M170 96v-5h4v-4h9V76h4v-4h5v-3h7v3h5v4h4v11h8v4h5v5Z');
    box(192,67,7,5,gold); box(190,68,11,2,gold); box(188,74,15,3,gold);
    box(184,78,23,4,gold); box(184,82,23,1,navy); box(187,89,17,2,navy);
    paint(gold,'M179 90h6v2h21v-2h5v4h-5v2h-21v-2h-6Z');
    paint(ink,'M29 96V86h6v-5h8V70h4v-4h12v3h4v13h9v6h6v8ZM242 96V85h7v-4h4V68h4v-3h12v4h4v13h7v14Z');
    box(42,72,23,3,gold); box(46,68,14,2,navy); box(45,83,16,3,gold);
    box(250,71,26,3,navy); box(256,67,12,2,navy); box(252,82,19,2,gold);
    return svg + '<path fill="' + colour + '" d="' + path + '"/></svg>';
  }

  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[ch]);
  const club = id => Football.clubs[id][0];
  const ordinal = n => n + (['th','st','nd','rd'][n] || 'th');
  const points = n => n + (n === 1 ? ' point' : ' points');
  const score = r => club(r.home) + ' ' + r.x + '–' + r.y + ' ' + club(r.away);
  const local = r => r.home === 0 || r.away === 0;
  const cleanSheets = s => s.results.flat().filter(r =>
    (r.home === 0 && r.y === 0) || (r.away === 0 && r.x === 0)).length;
  const dated = (s, item) => item.season === s.season && item.week === s.week + 1;

  function frontPage(s, last, next, table) {
    const us = s.table[0], place = table.indexOf(us) + 1;
    const league = Football.leagues[s.div];
    const final = s.summary?.final || (s.history[0]?.season === s.season ? s.history[0] : null);
    if (s.match) {
      const m = s.match;
      const line = score({home:m.home, away:m.away, x:m.atHome ? m.us : m.them, y:m.atHome ? m.them : m.us});
      return {
        label:'Latest from the ground', line,
        title: m.step === 0 ? 'The teams are out' : m.step === 8 ? 'The final whistle' :
          m.us > m.them ? 'Rooks in front' : m.us < m.them ? 'Rooks chasing the game' : 'Nothing between them',
        story: 'Our reporter is at ' + Football.grounds[m.home] + ', where ' + m.crowd + ' have come through the gates. ' +
          (m.events[0] ? 'The latest word from the touchline, in minute ' + m.minute + ' — ' + m.events[0].text : 'Both sides are ready for kick-off.'),
        extra: 'Rookfield have lined up in a ' + s.shape + '. The full report will appear in the next edition.'
      };
    }
    if (!last) {
      const previous = s.history[0];
      const aim = s.div === 2 ? 'The prize is the National League title.' : 'The first two go up.';
      const opening = next.atHome ? 'The paint is still wet on the railings. ' + club(next.opp) + ' are first through the gates at Rookery Lane as the new ' + league + ' season begins.' :
        'The first coach of the season leaves the Lane for ' + Football.grounds[next.home] + ', where ' + club(next.opp) + ' await the Rooks.';
      return {
        label:'Opening day', line:club(next.home) + ' v ' + club(next.away),
        title:previous?.up ? 'New heights for the Rooks' : previous?.down ? 'The Rooks begin again' :
          previous?.place === 1 ? 'The champions are back' : next.atHome ? 'All roads lead to the Lane' : 'First stop, ' + Football.grounds[next.home],
        story:opening,
        extra:(previous ? 'Last term the Rooks finished ' + ordinal(previous.place) + ' in the ' + Football.leagues[previous.div] + '. ' :
          'Seven opponents, home and away. Fourteen Saturdays to make a name for Rookfield. ') + aim
      };
    }

    const atHome = last.home === 0, opp = club(atHome ? last.away : last.home);
    const venue = Football.grounds[last.home];
    const ours = atHome ? last.x : last.y, theirs = atHome ? last.y : last.x;
    const margin = ours - theirs, line = score(last);
    const reverse = s.results.flat().find(r => r.home === last.away && r.away === last.home);
    const previousMargin = reverse && (atHome ? reverse.y - reverse.x : reverse.x - reverse.y);
    const entry = s.log.find(e => e.season === s.season && e.week === us.p && e.title === line);
    const goals = ours && entry ? entry.text.split(', ').map(g => g.match(/^(.+?) ([0-9]+)′$/)).filter(Boolean) : [];
    const counts = new Map();
    for (const [,name] of goals) counts.set(name, (counts.get(name) || 0) + 1);
    const [star, tally] = [...counts].sort((a,b) => b[1] - a[1])[0] || [];
    const late = goals.length && Number(goals[goals.length-1][2]) >= 85;
    let streak = 0;
    for (let i=us.form.length-1; i>=0 && us.form[i]==='w'; i--) streak++;
    let title;
    if (final?.up) title = 'Up go the Rooks!';
    else if (final?.down) title = 'Rooks go down';
    else if (final?.place === 1) title = 'Champions of the nation!';
    else if (tally >= 3) title = star + (tally === 3 ? ' hits a hat-trick' : ' scores ' + tally);
    else if (streak >= 3) title = streak + ' wins on the spin';
    else if (margin >= 3) title = 'Rooks run riot at ' + venue;
    else if (margin > 0 && tally === 2) title = 'A double for ' + star;
    else if (late && margin === 1) title = 'A late winner for the Rooks';
    else if (margin > 0 && previousMargin > 0) title = 'Rooks do the double';
    else if (margin > 0 && previousMargin < 0) title = 'Rooks settle the score';
    else if (margin > 0 && us.w === 1) title = 'First win of the campaign';
    else if (margin > 0) title = atHome ? 'The Lane has its say' : 'Three points on the road';
    else if (!ours && !theirs) title = 'Two keepers, two clean sheets';
    else if (!margin) title = late ? 'A point at the last' : 'Honours even at ' + venue;
    else if (margin === -1) title = 'Rooks edged out by ' + opp;
    else title = atHome ? 'A hard afternoon at the Lane' : 'A long way home for the Rooks';

    const result = margin > 0 ? 'Rookfield beat ' + opp + ' ' + ours + '–' + theirs :
      margin < 0 ? opp + ' beat Rookfield ' + theirs + '–' + ours :
      ours ? 'Rookfield and ' + opp + ' shared ' + (ours + theirs) + ' goals' : 'Neither Rookfield nor ' + opp + ' could find a goal';
    let detail = '';
    if (reverse) {
      if (previousMargin > 0 && margin > 0) detail = ' That makes six points from the two meetings.';
      else if (previousMargin === 0 && margin === 0) detail = ' The two sides drew the reverse fixture too.';
      else if (previousMargin * margin < 0) detail = ' That leaves the clubs with a win apiece this term.';
    } else if (theirs === 0 && cleanSheets(s) === 1) detail = ' A first clean sheet of the season for the Rooks.';
    const scorers = goals.length ? ' On the scoresheet for the Rooks — ' + entry.text + '.' : '';
    let extra = 'The Rooks ' + (next ? 'sit ' : 'finish ') + ordinal(place) + ' in the ' + league + ' with ' + points(us.pts) + '.';
    if (final?.up) extra += ' Next stop, the ' + Football.leagues[s.div+1] + '.';
    else if (final?.down) extra += ' Next season brings ' + Football.leagues[s.div-1] + ' football to the Lane.';
    else if (next) extra += next.atHome ? ' Next through the gates at the Lane are ' + club(next.opp) + '.' :
      ' The next trip takes them to ' + Football.grounds[next.home] + ' to face ' + club(next.opp) + '.';
    else extra += ' Their record reads ' + us.w + ' won, ' + us.d + ' drawn and ' + us.l + ' lost.';
    return {label:final ? 'Season verdict' : 'Match report', line, title, story:result + ' at ' + venue + '.' + detail + scorers, extra};
  }

  function scoreboard(s, latest) {
    const played = latest.length > 0;
    const games = played ? latest : Football.fixtures(s).map(([home,away]) => ({home,away}));
    const rows = games.map(r => '<li' + (local(r) ? ' class="gz-local"' : '') + '><span>' +
      escape(club(r.home)) + '</span><b>' + (played ? escape(r.x + '–' + r.y) : 'v') +
      '</b><span>' + escape(club(r.away)) + '</span></li>').join('');
    return '<section class="gz-scores"><h3 class="gz-rule">' + (played ? 'Full time' : 'The fixtures') +
      '<span>Week ' + escape(played ? s.results.length : s.week + 1) + '</span></h3><ul>' + rows + '</ul></section>';
  }

  const replies = new Map([
    ['Pay for cover', 'The bakery has found a spare pair of hands for the morning shift. There’ll be a familiar face in the dressing room after all.'],
    ['Let him work', 'The Rooks are a forward short this week. The squad sent an order for eleven buns to the bakery, with strict instructions to keep the change.'],
    ['Build the step', 'The little ones have tried the new step. For the first time, they can see what happens when the ball comes down.'],
    ['Invite Pip to training', 'Pip came to training with a pencil and a list of questions. The warm-up had to start without the coach.'],
    ['Print the drawings', 'Pip’s drawings went to press on Thursday. Several away regulars have asked for framed copies.'],
    ['Offer a job', 'Pip spent the first shift on the gate greeting regulars by their scarves. Only one had changed colours.'],
    ['Start a youth session', 'Pip ran the first session at the Lane. Two old milk crates held the spare bibs.'],
    ['Hire the pump', 'The pitch is draining nicely. The duck has returned to the beck under its own steam.'],
    ['Call the volunteers', 'A chain of buckets stretched from the penalty spot to the gate. The last bucket contained a very small frog.'],
    ['Bank it', 'The pie tin went to the bank under escort. The cashier knew the score before the lid came off.'],
    ['Book the coach', 'The trust has filled a coach for the next away day. The back seat went first.'],
    ['Save the sign', 'The old mill letters now cast a long shadow across a freshly painted wall at the Lane.'],
    ['Sell the letters', 'The pub took delivery of the iron letters at opening time. It took until closing time to agree on the spacing.'],
    ['One more drill', 'The last corner of the evening was taken by floodlight. The first team walked home in pairs.'],
    ['Early finish', 'The groundskeeper switched off the lights early. Several players were asleep before the kettle boiled.'],
    ['Go on air', 'Lane FM is on the air. Listeners can hear every kick and, when the wind changes, the kettle.'],
    ['Run a raffle instead', 'The winning ticket was found in the turn-up of a pair of trousers, just before the wash.'],
    ['Take the deal', 'The chippy’s new shirts have arrived, wrapped in yesterday’s sports pages.'],
    ['Back the food bank', 'The food bank has the front of the shirts this week. The collection box at the turnstile needed emptying twice.'],
    ['Pay the fare', 'The ferry took the supporters across in good voice. People on the bank joined in for the last verse.'],
    ['Walk with the fans', 'The team took the long way round with the supporters. One of the midfielders carried the big drum.'],
    ['New boots', 'The juniors have a pair of boots each. The boxes are on their way to the school craft cupboard.'],
    ['Swap shop', 'The boot swap opened at nine. By ten, the same pair of size fours had changed hands three times.'],
    ['Sell tickets', 'The groundskeeper has marked out picnic plots in the centre circle. The spot in the middle went first.'],
    ['Open the gates', 'The whole street came to the picnic. For once the biggest argument on the pitch was about the last sandwich.']
  ]);

  function postbag(s, current) {
    const e = s.story;
    if (e) return '<section class="gz-post"><h3 class="gz-rule">Letters to the club</h3>' +
      '<h4>' + escape(e.title) + '</h4><p>' + escape(e.text) + '</p><strong class="gz-by">' + escape(e.who) + '</strong>' +
      '<button class="gz-note" data-act="note" type="button">Read &amp; reply <span aria-hidden="true">→</span></button></section>';
    let reply = current;
    if (!reply) {
      const log = s.log.find(item => dated(s,item) && replies.has(item.text.split(' · ')[2]));
      if (log) reply = {title:log.title, text:replies.get(log.text.split(' · ')[2])};
    }
    if (!reply) reply = {title:'Word from the Lane', text:'The Rooks have ' + s.fans + ' supporters on the books. Rookery Lane can now hold ' + Football.capacity(s) + ' on a matchday.'};
    return '<section class="gz-post"><h3 class="gz-rule">The club replies</h3><h4>' + escape(reply.title) +
      '</h4><p>' + escape(reply.text) + '</p></section>';
  }

  const adverts = [
    ['Lost property', 'One left glove, adult size. Found inside a right glove, also unclaimed. Apply at the turnstile.'],
    ['Room to let', 'Single room overlooking the ground. Excellent view of one corner flag. Saturdays by arrangement.'],
    ['Wanted', 'A linesman for the parks league. Good eyesight essential. Thick skin a distinct advantage.'],
    ['For sale', 'Tandem in club colours. One careful owner, one very nervous passenger. Ask at the cycle shop.'],
    ['Piano lessons', 'Beginners welcome. Please bring your own music. No requests for the march until the second lesson.'],
    ['Correction', 'Last week’s crowd figure included a man who went out for his glasses and came in again.'],
    ['Lost & found', 'A flat cap left on the supporters’ coach. Answers to the name sewn inside.'],
    ['Exchange', 'Six jars of damson jam for an away programme from the year the floodlights went up.'],
    ['Friday night', 'Whist drive at the parish hall. Bring a partner or be paired with the vicar. He means to win.'],
    ['Available', 'Window cleaner seeks Saturday work. Upper floors near the ground especially welcome.'],
    ['Thank you', 'To the stranger who brought my bicycle back, you have left yours. Same time next week?'],
    ['For hire', 'Large drum with carrying strap. Sticks included. Neighbours available as references.'],
    ['Wanted', 'A second voice for a duet at the social club. First voice prepared to move down an octave.'],
    ['Public notice', 'The library will waive fines on overdue football annuals if returned before the next edition.']
  ];

  function squadFile(s) {
    const first = compare => [...s.players].sort(compare)[0];
    const role = p => Football.roles[p.role].toLowerCase();
    const apps = p => p.apps + (p.apps === 1 ? ' appearance' : ' appearances');
    const goals = p => p.goals + (p.goals === 1 ? ' goal' : ' goals');
    const record = p => p.apps ? 'The ' + role(p) + ' has made ' + apps(p) + ' for Rookfield.' :
      'The ' + role(p) + ' is waiting for a first appearance in amber.';
    switch ((s.week + (s.season-1)*3) % 7) {
      case 0: {
        const p = first((a,b) => a.age-b.age || b.rating-a.rating);
        return [p.name, 'At ' + p.age + ', ' + p.name + ' is the youngest in the squad. ' + record(p)];
      }
      case 1: {
        const p = first((a,b) => b.goals-a.goals || b.apps-a.apps);
        if (p.goals) return [p.name, 'With ' + goals(p) + ' in ' + apps(p) + ', ' + p.name + ' leads the current squad on career goals for the Rooks.'];
        const f = s.players.find(q => q.role === 'F');
        return [f.name, 'The ' + f.age + '-year-old forward is still chasing a first goal in Rookfield colours.'];
      }
      case 2: {
        const p = first((a,b) => b.age-a.age || b.apps-a.apps);
        return [p.name, 'The oldest player on the books is ' + p.name + ', aged ' + p.age + '. ' + record(p)];
      }
      case 3: {
        const p = first((a,b) => b.apps-a.apps || b.goals-a.goals);
        return [p.name, 'Nobody in the squad has played more games for Rookfield. The tally so far is ' + apps(p) + ' and ' + goals(p) + '.'];
      }
      case 4: {
        const p = s.players.find(q => q.role === 'G');
        const sheets = cleanSheets(s);
        return [p.name, 'First keeper on the team sheet this week. The Rooks have kept ' + sheets + (sheets === 1 ? ' clean sheet' : ' clean sheets') + ' in the league this season.'];
      }
      case 5: {
        const p = first((a,b) => b.rating-a.rating || b.apps-a.apps);
        return [p.name, 'Our pick of the squad on ability, the ' + p.age + '-year-old ' + role(p) + ' has a rating of ' + p.rating + '.'];
      }
      default: {
        const p = s.players.slice(11).sort((a,b) => b.rating-a.rating)[0];
        return [p.name, 'Outside the starting eleven as we go to press. ' + record(p)];
      }
    }
  }

  function shorts(s, table, clip) {
    const row = s.table[0], leader = table[0];
    let column;
    if (clip) column = ['From the cuttings', clip.title, clip.text];
    else if (row.p) {
      const gap = leader.pts - table[1].pts;
      column = ['Around the league', club(leader.id) + ' on top',
        gap ? 'The leaders have ' + points(leader.pts) + ', ' + points(gap) + ' clear of ' + club(table[1].id) + ' in second.' :
          'The top two are level on ' + points(leader.pts) + '. ' + club(table[1].id) + ' occupy second place.'];
    } else column = ['Gate report', 'A place on the terrace', 'Rookery Lane holds ' + Football.capacity(s) + '. A ticket costs £' + s.ticket + ' and ' + s.fans + ' supporters follow the Rooks.'];
    const ad = adverts[(s.week + (s.season-1)*5)%adverts.length];
    const item = (label, title, text) => '<section><h3 class="gz-label">' + escape(label) + '</h3><h4>' + escape(title) + '</h4><p>' + escape(text) + '</p></section>';
    return '<div class="gz-shorts">' + item('Squad file', ...squadFile(s)) + item(...column) + item('Small ads', ...ad) + '</div>';
  }

  function render(s) {
    const week = s.week + 1;
    const issue = (s.season-1)*14 + week;
    const latest = (s.results[s.results.length-1] || []).filter(r => s.groups[s.div].includes(r.home));
    const next = s.results.length < 14 ? Football.fixture(s, s.results.length) : null;
    const table = Football.standings(s);
    const tie = s.cupHistory?.[0];
    const cupEdition = tie && dated(s,tie) && !s.match && !s.summary;
    const front = cupEdition ? CupStories.lead(tie) : frontPage(s, latest.find(local), next, table);
    const clips = s.press?.clips || [];
    const current = clips.find(item => dated(s,item));
    // Reprint the opening clipping alongside a sequel, even across seasons.
    const followUp = s.story?.key.startsWith('press-') && s.press?.index % 3 === 2;
    const previous = followUp ? clips[1] : clips.find(item => (item.season-1)*14 + item.week === issue-1);

    return `<article class="gazette" aria-label="The Rookfield Gazette">
      <header class="gz-header">
        <div class="gz-mast">${rook}<h1><i>The</i> Rookfield Gazette</h1><div class="gz-badge">Sports<br>Final</div></div>
        <div class="gz-date"><span>No. ${escape(String(issue).padStart(3, '0'))}</span><strong>${escape(Football.leagues[s.div])}</strong><span>Season ${escape(s.season)} · Week ${escape(week)}</span></div>
      </header>
      <div class="gz-columns">
        <section class="gz-lead">
          <div class="gz-kicker"><b>${escape(front.label)}</b><span>${escape(front.line)}</span></div>
          <h2>${escape(front.title)}</h2>
          ${cupEdition?`<figure><canvas data-postcard="0" role="img" aria-label="The team bus on Mill Street"></canvas><figcaption><span>Home to Mill Street</span><b>Gazette sketchbook</b></figcaption></figure>`:
            `<figure>${terrace(s.rain)}<figcaption><span>From the railway end, Rookery Lane</span><b>Gazette sketchbook</b></figcaption></figure>`}
          <div class="gz-copy"><p>${escape(front.story)}</p><p>${escape(front.extra)}</p></div>
          ${cupEdition&&(tie.spot||tie.clip)?btn('memory:0',icon('play',14)+' Watch the cup film','gz-film'):''}
        </section>
        <aside class="gz-side">${postbag(s,current)}${scoreboard(s,latest)}</aside>
      </div>
      ${shorts(s,table,previous)}
      <footer class="gz-footer"><span>Printed on Mill Street, Rookfield</span><span>Sport · 1</span></footer>
    </article>`;
  }

  return {render, prepare, choose};
})();

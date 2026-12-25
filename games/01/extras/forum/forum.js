'use strict';
(() => {
  const $ = sel => document.querySelector(sel);
  const el = (id) => document.getElementById(id);
  const win=el('window'),desk=el('desk'),main=el('windowBody');
  let s,frame=0,sound=false,audio=null,timer;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const names={
    SysOp:['cat','Administrator','2,806'],SkipperZIP:['mod','Model boat club','641'],
    ReelBigFish:['fish','Aquarium keeper','955'],GIF_Dealer:['alien','Pixel artist','239'],
    do_not_feed:['gull','Beachcomber','47'],HOTGLUE:['fire','Kite builder','1,042'],
    PINCH_ME:['crab','Pier electrician','381'],Quackintosh:['duck','New member','1'],
    BuoyBot:['bot','Automated account','8,999'],NightMod:['mod','Moderator','132']
  };
  const labels=['Tug crew','Beacon','Bridge pass'];
  const times=['8:04 PM','8:22 PM','8:57 PM','9:13 PM','9:40 PM','10:18 PM','11:07 PM','11:58 PM','11:59 PM'];
  const hats=['Captain','Crown','Propeller'],moods=['Friendly','Furious','Baffled'];
  const icon=id=>'<i data-icon="'+id+'" aria-hidden="true"></i>';
  const avatar=id=>'<canvas data-user="'+names[id][0]+'" width="32" height="32" aria-hidden="true"></canvas>';
  const smile=(cls='icon')=>'<canvas class="'+cls+'" data-face="'+s.mood+','+s.hat+'" width="24" height="24" role="img" aria-label="'+moods[s.mood]+' '+hats[s.hat]+' smiley"></canvas>';
  const btn=(cmd,txt,cls='btn',attr='')=>'<button class="'+cls+'" data-cmd="'+cmd+'" '+attr+'>'+txt+'</button>';
  const title=(i,txt,extra='')=>'<h2>'+icon(i)+txt+extra+'</h2>';
  const date=()=>times[Math.min(8,s.log.length-(s.mode==='result'?1:0))];
  const at=i=>s.log[i]?.choice;
  const gauge=n=>Math.min(100,Math.max(0,n));
  const lead=(i)=>['A captain has joined the convoy.','The pier can see that light.','The bridge office stamped the pass.'][i];
  const line=(name,text,style='')=>({name,text,style});
  const action=(label,hint,trust,heat,heading,body,chat,flag=-1)=>({label,hint,trust,heat,heading,body,chat,flag});
  const thread=(board,subject,posts,prompt,options,kind='normal')=>({board,subject,posts,prompt,options,kind});
  const quip=(name,text)=>[name,text];
  const backup=()=>s.trust>=65&&s.heat<70;
  const missing=()=>labels.map((v,i)=>i).filter(i=>!s.flags[i]);
  const ready=()=>missing().length===0||(missing().length===1&&backup());
  const hasNet=()=>at(6)===2||at(2)===1||s.viral;
  const cap=()=>s.log.length?s.log.at(-1).caption:'Pier 4 • Big Deb, securely tied down.';
  const signature=type=>'<span class="signature '+type+'">'+({
    gold:'&lt;°)))&gt;&lt; &nbsp; FISH ARE FRIENDS &nbsp; &gt;&lt;(((°&gt;',
    flame:'~*~ HOT GLUE OR NO GLUE ~*~',
    blue:'USS BIT BUCKET &nbsp; • &nbsp; 1:48 SCALE',
    violet:'[ MADE WITH 100% RECYCLED PIXELS ]',
    warn:'*** THIS IS AN AUTOMATIC MESSAGE ***'
  })[type]+'</span>';

  // The posts quote previous rulings. The three rescue resources are independent
  // of the forum meters, so a noisy evening can still have a successful tow.
  function incident(i){
    switch(i){
      case 0:return thread('Graphics & signatures','Who put my avatar on the pier?',[
        line('GIF_Dealer','Just uploaded a 16 × 16 duck. Cute, right? <span class="inline-deb">'+icon('duck')+'</span>','violet'),
        line('PINCH_ME','The parade sign mirrors our pinned post. I am on a ladder inside a <b>nine-foot beak.</b>')
      ],'The whole pier can see this thread.',[
        action('Pin it bigger','Give the duck top billing',8,20,'The sign lays an egg.','The beak fills all four panels. A passing ferry answers with two long blasts.',quip('PINCH_ME','I can see the pixels from inside the pixels.')),
        action('Resize to 16 px','Keep the link, save the sign',12,-8,'A very small celebrity.','The crowd moves in to squint. Someone is selling binoculars for $6 a minute.',quip('do_not_feed','Just paid $6 to see my own reflection.')),
        action('Lock the thread','Take the duck offline',-8,-18,'The padlock goes public.','A six-foot lock appears on the sign. Half the crowd thinks the parade is pay-per-view.',quip('GIF_Dealer','my mom is looking for a coin slot.'))
      ]);
      case 1:return thread('Boatbuilding','RE: RE: A bathtub is NOT a boat',[
        line('SkipperZIP','No keel. No rudder. No entry. <b>THOSE ARE THE RULES.</b>','blue'),
        line('ReelBigFish','I crossed the entire marina in that tub. '+['The huge duck saluted me.','I have binocular witnesses.','And the parade is FREE.'][at(0)])
      ],'Cool the flame war with one official smiley.',[],'editor');
      case 2:return thread('Buy / Sell / Trade','FREE rope • 90 feet • collect now',[
        line('do_not_feed','Found it tied to a post by Pier 4. Cut it loose for easy pickup. <b>No time wasters.</b>'),
        line('PINCH_ME','That was Big Deb’s mooring line. Our 40-foot rubber duck just passed me. <b>Against the wind.</b>')
      ],'Quick. Who gets the rope?',[
        action('Model tug club','Recruit a tow crew',12,6,'Forty tiny engines start.','The tug club hooks up the rope. For several glorious seconds, the duck tows the entire club backwards.',quip('SkipperZIP','We’re calling this reverse formation.'),0),
        action('Kite builders','Hoist a signal light',5,13,'There is now a flying duck.','A lighted kite marks her position. Its lift also clears three inches of water under her tail.',quip('HOTGLUE','For my next trick I need a bigger spool.'),1),
        action('Return to pier','Earn the bridge pass',-5,-14,'Item returned. Mostly.','The pier office trades its spare bridge pass for the rope. They wanted the duck attached.',quip('do_not_feed','do i still get positive seller feedback?'),2)
      ]);
      case 3:return thread('Private messages','New chat request • Quackintosh',[
        line('Quackintosh','hi. i’m the volunteer inside Big Deb. in the little round hatch.'),
        line('NightMod','Can you get out?'),
        line('Quackintosh','yes. i got out ten minutes ago. i’m on the dock. <b>my phone is still in there.</b>')
      ],'A phone is floating toward the bridge.',[
        action('Call the phone','Track the glowing screen',8,-5,'A ringtone crosses the bay.','A blue square lights up the duck from within. Fifty strangers start humming the same tune.',quip('Quackintosh','that is a monophonic masterpiece.'),1),
        action('Take questions','Put the volunteer on air',16,18,'The duck gets an agent.','“What did you eat in there?” is answered 143 times. It was one granola bar.',quip('Quackintosh','i am now booked for three school assemblies.')),
        action('Page the marina','Request a proper tug',3,-10,'A grown-up answers.','The night pilot agrees to help after you swear, twice, that the duck is empty.',quip('SkipperZIP','The full-size tug is technically a model at 1:1.'),0)
      ],'chat');
      case 4:return thread('Flood control','86 posts in eleven seconds',[
        line('BuoyBot','I can repeat the last reply until someone notices. <b>I can repeat the last reply until someone notices.</b>','warn')
      ],'Two are echoes. Keep one original post on air.',[
        action('9:40:03 • BuoyBot','RE: “BRIDGE PASS here”',-8,20,'Echo location unsuccessful.','The bot quotes itself quoting you. It gets promoted to Senior Member before you pull the plug.',quip('BuoyBot','Thank you for thanking me.')),
        action('9:40:01 • PINCH_ME','BRIDGE PASS here. Take it!',10,-16,'One human remains.','Under eighty-five copies is a perfectly good pass to lift the drawbridge. The bot apologizes eighty-five times.',quip('PINCH_ME','Printing your pass on the receipt machine.'),2),
        action('9:40:02 • GIF_Dealer','FWD: “BRIDGE PASS here”',-3,12,'You save a screenshot.','It’s a lovely picture of a pass. The tiny animated hinges even work. The bridge office is unmoved.',quip('GIF_Dealer','it has a transparent background tho'))
      ],'flood');
      case 5:return thread('Amateur radio','You’re live on 98.6 FM',[
        line('HOTGLUE','The DJ put our forum on air. '+(at(3)===0?'The ringtone has been number one for an hour.':'The request line is just people quacking.'),'flame'),
        line('SkipperZIP','We get <b>one</b> broadcast before the weather. Make it count.')
      ],'Tune a channel, then send the call.',[
        action('CH 4 • Tug club','“All hands to Pier 4.”',8,5,'A fleet of bathtubs arrives.','The tub gets a rudder. The tug club amends its bylaws by unanimous, extremely wet vote.',quip('ReelBigFish','promotion to vessel effective immediately!'),0),
        action('CH 8 • Pier lights','“Follow that duck.”',4,-12,'Every porch light turns on.','The neighbors aim their flashlights out to sea. Big Deb is visible from two zip codes.',quip('PINCH_ME','I have never been prouder of our extension cords.'),1),
        action('FM • Dedication','“This one’s for Deb.”',19,21,'The first floating disco.','Somebody starts the fireworks on the bass drop. Three hundred people slow dance with their fishing poles.',quip('HOTGLUE','i just requested an encore'))
      ],'radio');
      case 6:return thread('Town affairs','POLL: Lift the bridge for a duck?',[
        line('PINCH_ME','She’s almost at the drawbridge. '+(s.flags[2]?'I have your pass on file.':'The office closes in THREE MINUTES.')),
        line('ReelBigFish','If the bridge goes up, the bait truck misses last call. If it stays down, <b>duck sandwich.</b>')
      ],'The board is split. Cast the deciding vote.',[
        action('Lift it now','Secure an open channel',-5,10,'Up goes the bridge.','The bait truck stops. The driver sells every last worm to the audience on the sidewalk.',quip('do_not_feed','everybody is waving worms. extraordinary.'),2),
        action('Hold for the truck',s.flags[2]?'Use your pass at the last second':'Trust the volunteer crew',14,-17,'The crowd forms a queue.',s.flags[2]?'The truck gets across. Your pass buys one last lift, just before midnight.':'The truck gets across. The closed bridge needs a volunteer with a key.',quip('ReelBigFish','My worms are home safe. How’s the duck?')),
        action('Vote “other”','Rig a rooftop landing',4,17,'The roof wins by a landslide.','The kite club strings a net across the bait shop. The owner asks for her cut of the ticket sales.',quip('HOTGLUE','net rating: one duck, approximately'))
      ]);
      case 7:{
        const ok=ready(),show=hasNet(),sea=s.flags[1];
        return thread('Emergency broadcast','LAST CALL • Big Deb at the bridge',[
          line('PINCH_ME',ok?(missing().length?'The board rallied. Volunteers covered our missing '+labels[missing()[0]].toLowerCase()+'. <b>The tow is ready.</b>':'Crew, light, bridge. <b>All set for a tow.</b>'):'Still missing <b>'+missing().map(k=>labels[k].toLowerCase()).join(' and ')+'</b>. '+(!s.favor?'Check your Inbox for a favor.':'The tow is risky.')),
          line('Quackintosh','i just got a text from my own phone. it says <b>ROAMING.</b>')
        ],'Send one last command to the pier.',[
          action('Tow her home',ok?'Ready • clear route':'Risk • incomplete rescue',ok?12:-12,ok?-18:18,ok?'The duck comes home.':'The bridge gets a hat.',ok?'One short blast. Forty little engines. Big Deb slips through the opening with an inch to spare.':'The rope goes taut in the wrong direction. A rubber squeak rolls across town for a full minute.',quip('SkipperZIP',ok?'We even got the phone back.':'Adding a troubleshooting section to the manual.')),
          action('Aim for the roof',show?'Ready • landing net in place':'Risk • no landing net',show?10:-9,12,show?'Touchdown at the bait shop.':'A beak between the beams.',show?'A gust lifts her into a perfect three-point landing. The shop owner changes the sign to DUCK & TACKLE.':'Without a net, she bounces off the awning and settles firmly into the drawbridge.',quip('HOTGLUE',show?'i am never coming down from this high':'we may need a much bigger net')),
          action('Let her sail',sea?'Beacon on • escorted voyage':'Adrift • no beacon',sea?3:-10,6,sea?'The night ferry adopts her.':'Last seen heading east.',sea?'A ferry captain spots the light and tows Deb out as honorary flagship. The next town starts its own parade.':'Without a beacon the yellow dot vanishes into the dark. Then the weather buoy starts quacking.',quip('Quackintosh',sea?'apparently my phone is in international waters':'does anyone have a very long charger'))
        ],'last');
      }
    }
  }
  function sticker(){
    const choices=[
      [13,-20,'Everybody stops typing.','Both clubs adopt your smiley. The bathtub gets a provisional boating license.','I can live with “provisional.”'],
      [4,23,'You have invented competitive yelling.','Each side copies your face 400 times. The sign grows eyebrows. The eyebrows are furious.','MY EYEBROWS ARE ALSO FURIOUS'],
      [8,-6,'A rare moment of agreement.','Nobody knows what your little face means. They spend the next hour politely trying to find out.','is it facing north?']
    ];
    let [trust,heat,h,b,c]=choices[s.mood];
    return action(moods[s.mood]+' '+hats[s.hat],labels[s.hat===1?2:s.hat===2?1:0],trust,heat,h,b,quip('SkipperZIP',c),[0,2,1][s.hat]);
  }
  const captions=[
    ['Four panels. One enormous beak.','Actual size. Bring binoculars.','Big Deb is now password protected.'],
    ['A new face on the waterfront.','The pier is shouting back.','The sign has a question.'],
    ['The tug club is being tugged.','A flying light over the bay.','The rope is back. Deb isn’t.'],
    ['Look for the flashing ringtone.','Live from the empty duck.','The pilot has eyes on Deb.'],
    ['The sign has caught a loop.','Flood stopped. Pass received.','The pass is a GIF. Repeat, a GIF.'],
    ['Tiny boats, very big wake.','Pier lights on full blast.','The fireworks go off early.'],
    ['Bridge open. Mind the gap.','Bait truck across. Stand by.','Kite club ready on the roof.'],
    ['Home berth. Safe and squeaky.','A new local landmark.','Tomorrow’s problem, heading east.']
  ];
  const initialChat=[
    [quip('SysOp','Going offline for one evening.'),quip('PINCH_ME','Who wired the sign to the forum?'),quip('SysOp','Don’t let anybody pin a GIF.')],
    [quip('ReelBigFish','a boat is a state of mind'),quip('SkipperZIP','A boat is a BOAT.')],
    [quip('do_not_feed','free means free'),quip('PINCH_ME','Has anybody seen the duck?')],
    [quip('Quackintosh','hello?'),quip('GIF_Dealer','the duck has an account now??')],
    [quip('BuoyBot','You have 86 new messages.'),quip('BuoyBot','You have 86 new messages.')],
    [quip('HOTGLUE','we’re on the air!'),quip('ReelBigFish','please play something with bass')],
    [quip('PINCH_ME','We need a ruling.'),quip('do_not_feed','do worms have voting rights?')],
    [quip('SkipperZIP','All hands standing by.'),quip('GIF_Dealer','i am saving this entire page')]
  ];
  function intro(){
    return '<section class="panel welcome">'+title('mail','Private message','<small>Inbox &nbsp; / &nbsp; 1 of 1</small>')+
      '<div class="tinybar"><b>From: SysOp</b><span class="badge">Administrator</span><span class="push"></span><span>Subject: My night off</span></div>'+
      '<div class="invite"><div class="letter"><div class="kicker">Saturday night shift</div><h3>Admin <span>After Dark</span></h3>'+
      '<p>It’s boat parade night. The town wired our little hobby forum to the giant sign on Pier 4.</p><p><b>You’re the only mod online.</b> Keep the peace and get Big Deb, our 40-foot rubber duck, home by midnight.</p></div>'+
      '<figure><canvas id="room" width="150" height="121" role="img" aria-label="An orange cat on a keyboard beside a beige CRT displaying a rubber duck."></canvas><figcaption>Your assistant is on the keyboard.</figcaption></figure></div>'+
      '<div class="info">'+icon('star')+'<div><b>Eight reports. One very public sign.</b><br>Read the posts, make a call, then watch PierCam. The clock moves when you do.</div></div>'+
      '<div class="callout">'+btn('start','Clock in '+icon('go'),'btn primary large')+btn('help','How to play')+'<span class="muted">About 5 minutes<br>Mouse or keyboard</span></div></section>';
  }
  function post(p,n){
    const who=names[p.name];
    return '<article class="post"><div class="user"><b>'+p.name+'</b>'+avatar(p.name)+'<span>'+who[1]+'</span></div><div class="copy">'+
      '<div class="posthead"><span>'+icon('folder')+' Posted '+date()+'</span><span>#'+(n+1)+' &nbsp; • &nbsp; '+who[2]+' posts</span></div>'+
      '<p>'+p.text+'</p>'+(p.style?signature(p.style):'')+'</div></article>';
  }
  function choice(o,i){
    let hint=o.hint;
    if(o.flag>=0)hint+=(s.flags[o.flag]?' ✓':'');
    return btn('pick-'+i,'<span class="number">'+(i+1)+'</span><span><b>'+o.label+'</b><small>'+hint+'</small></span>','choice');
  }
  function picker(){
    const group=(id,arr,active)=>'<div class="picks" role="group" aria-label="'+(id==='mood'?'Expression':'Hat')+'">'+arr.map((txt,i)=>btn(id+'-'+i,txt,'pick','aria-pressed="'+(active===i)+'"')).join('')+'</div>';
    return '<div class="editor"><div class="sticker">'+smile('preview')+'</div><div class="options">'+group('mood',moods,s.mood)+group('hat',hats,s.hat)+
      '<div class="perk">Hat bonus &nbsp; <b>+ '+labels[[0,2,1][s.hat]]+'</b></div></div>'+
      btn('post','Post smiley '+icon('go'),'btn primary')+'</div>';
  }
  function afradio(q){
    const tune=q.options[s.dial];
    return '<div class="radio"><div class="stations">'+q.options.map((o,i)=>btn('dial-'+i,'<span class="number">'+(i+1)+'</span>'+o.label,'pick','aria-pressed="'+(s.dial===i)+'"')).join('')+'</div><div class="air">'+icon('on')+'<span>'+tune.hint+'</span>'+btn('send','Broadcast '+icon('go'),'btn primary')+'</div></div>';
  }
  function showResult(record){
    return '<section class="panel result"><div class="resultbox"><div class="burst">'+(s.log.length===2?smile('preview'):icon(['duck','star','go','talk','fire','on','folder','duck'][s.log.length-1]))+'</div>'+
      '<div><div class="kicker">Posted &nbsp; • &nbsp; '+record.label+'</div><h3>'+record.heading+'</h3><p>'+record.body+'</p></div></div>'+
      (record.viral?'<div class="viral">'+icon('fire')+'<span><b>70 heat! The thread goes viral.</b> Spectators rig a landing net on the bait shop roof.</span></div>':'')+
      '<div class="next"><div class="changes">'+changes(record)+(record.earned>=0?'<span class="plus">+ '+labels[record.earned]+'</span>':'')+'</div>'+
      btn('next',(s.log.length===8?'Read the morning paper':'Next report')+' '+icon('go'),'btn primary')+'</div></section>';
  }
  function changes(record){
    const tag=(txt,n,good)=>'<span class="'+(n===0?'neutral':good?'plus':'minus')+'">'+txt+' '+(n>0?'+':'')+n+'</span>';
    return tag('Trust',record.dt,record.dt>0)+tag('Heat',record.dh,record.dh<0);
  }
  function resources(){
    return '<div class="resources">'+labels.map((v,i)=>'<span class="'+(s.flags[i]?'got':'need')+'">'+(s.flags[i]?'✓ ':'○ ')+v+'</span>').join('')+'</div>';
  }
  function renderThread(){
    const q=s.topic;
    let content='';
    if(q.kind==='chat'){
      content='<div class="im"><div class="imusers">'+avatar('Quackintosh')+'<div><b>Quackintosh</b> <span class="badge">Online</span><br><span class="muted">Personal message: sent from the public library</span></div></div><div class="imlines">'+q.posts.map(p=>'<p><b>'+p.name+' says:</b> '+p.text+'</p>').join('')+'</div></div>';
    }else{
      content=q.posts.map(post).join('');
      if(q.kind==='flood')content+='<div class="floodline">'+Array.from({length:8},(_,i)=>'<span aria-hidden="true">'+icon('mail')+'</span>').join('')+'<b>+ 78 more copies</b></div>';
    }
    const hot=q.kind==='editor'||s.heat>=70;
    const topic='<section class="panel topic">'+title(q.kind==='chat'?'talk':hot?'fire':'folder','<span>'+q.subject+'</span>','<small>'+(hot?'HOT TOPIC':'#'+(4801+s.log.length-(s.mode==='result'?1:0)))+'</small>')+content+'</section>';
    if(s.mode==='result')return topic+showResult(s.log.at(-1))+
      (s.log.length===3&&!s.favor?btn('inbox',icon('mail')+' New PM • PINCH_ME owes you a favor','btn mailnote'):'');
    const actionBody=q.kind==='editor'?picker():q.kind==='radio'?afradio(q):'<div class="choices '+q.kind+'">'+q.options.map(choice).join('')+'</div>';
    let pre='';
    if(q.kind==='last'&&!s.favor&&missing().length)pre=btn('inbox',icon('mail')+' Get help','btn inline');
    return topic+'<section class="panel decide"><div class="ruling">'+icon('star')+'<strong>'+q.prompt+'</strong>'+pre+'</div>'+actionBody+'</section>';
  }
  function category(){
    if(s.route==='home')return !s.usedBackup&&s.heat<70&&s.trust>=65?'gold':'home';
    return s.route;
  }
  function ending(){
    const kind=category();
    const [headline,body,rank]={
      gold:['Duck saved by tiny navy','The town votes to put all future parades in the hands of the model boat club. The new flagship is a bathtub.','Harbor hero'],
      home:['Big Deb back in the bath','By dawn she’s tied to Pier 4 with six separate ropes. The classified section has banned the word “free.”','Safe pair of hands'],
      roof:['Local duck now zoned commercial','The bait shop opens a rooftop observation deck. Your smiling creation is printed on the tickets.','Accidental architect'],
      sea:['Deb goes on tour','The ferry brings her back on Sundays. Each town on her route has to host the phone charger for a week.','Tour manager'],
      lost:['Mystery quack reported offshore','The harbor office lists her as a seasonal migration. No one can explain the $312 roaming charge.','Keeper of the legend'],
      jam:['Bridge closed for de-ducking','Traffic is diverted through the aquarium car park. For the first time in its life, a local cod sees a station wagon.','Detour specialist']
    }[kind];
    const byline=s.heat>=70?'The forum melts down. At dawn the printer is still spitting out angry replies.':s.trust>=65?'The board elects you permanent night mod. Voting closed before you could object.':'The board survives. Your reward is a one-month supply of dial-up minutes.';
    return '<section class="panel endpanel">'+title('book','The Bellwether Bulletin','<small>Sunday edition</small>')+
      '<div class="ending"><div class="kicker">Sunday, Aug 29, 2004 &nbsp; • &nbsp; Local news</div><h3>'+headline+'</h3>'+
      '<div class="paperpic"><canvas class="paper-cam" width="160" height="72" role="img" aria-label="'+cap()+'"></canvas><div><p>'+body+'</p><p>'+byline+'</p></div></div>'+
      '<div class="rank">'+smile('medal')+'<div><span class="kicker">Moderator rank</span><br><b>'+rank+'</b></div><div class="push"></div><span>Trust <b>'+s.trust+'</b><br>Heat <b>'+s.heat+'</b></span></div></div>'+
      '<div class="callout">'+btn('again','Play again '+icon('go'),'btn primary')+btn('log','Read mod log')+'<span class="muted">8 of 8 reports closed<br>6 possible headlines</span></div></section>';
  }
  function status(){
    const intro=s.mode==='intro',end=s.mode==='end';
    const meter=(txt,n,cls)=>'<span>'+txt+'</span><div class="track '+cls+'" role="meter" aria-label="'+txt+'" aria-valuenow="'+n+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+n+'%"></span></div><b>'+n+'</b>';
    const progress=end?'Off duty':intro?'8 reports':'Report '+Math.min(8,s.log.length+(s.mode==='play'?1:0))+' / 8';
    return title('star','Night shift','<small>'+progress+'</small>')+'<div class="meters">'+meter('Trust',s.trust,'')+meter('Heat',s.heat,'hot'+(s.heat>=70?' danger':''))+'</div>'+
      (intro?'<div class="statusnote">'+icon('heart')+' Keep trust high and heat low.</div>':
        '<button class="rescue" data-cmd="rescue" aria-label="Check rescue requirements">'+resources()+'<span>'+(end?'Shift complete':!missing().length?'All set for a tow':backup()?'Volunteers cover one gap':'Tow checklist • Details')+'</span></button>');
  }
  function afterword(){
    const n=s.log.length-1;
    const replies=[
      ['Our sponsor just asked for a bigger duck.','someone in line is renting a magnifying glass','Did anyone try 0000?'],
      ['i want the little guy on a shirt','THE SIGN IS MAD AT ME','it knows something we don’t'],
      ['we appear to be going backwards','the tail is officially airborne','buyer collected. five stars.'],
      ['how do i get this as a ringtone?','granola bar now sold out townwide','please tell the big tug i said hi'],
      ['Thank you for thanking me.','Silence. Beautiful, beautiful silence.','i almost clicked that fake hinge'],
      ['i hereby christen thee SS Clawfoot','the fish are going to bed very late','save me a dance, fishing pole'],
      ['no worms were lost tonight','the truck is through!','that net is mostly shoelaces'],
      ['my eyes are leaking seawater','dibs on a roof seat','i can hear her getting smaller']
    ];
    if(s.log[n].viral)return quip('HOTGLUE','that crowd brought its own NET.');
    if(n===7&&s.route==='jam')return quip('PINCH_ME','opening a new category for bridge repair.');
    return quip(['GIF_Dealer','do_not_feed','ReelBigFish','HOTGLUE','do_not_feed','GIF_Dealer','SkipperZIP','ReelBigFish'][n],replies[n][at(n)]);
  }
  function chat(){
    const result=s.mode==='result',end=s.mode==='end';
    const list=end?[s.log[7].chat,quip('SysOp','I was gone for FOUR HOURS.'),quip('NightMod','You left Caps Lock on.')]:
      result?[s.log.at(-1).chat,afterword(),s.log.at(-1).earned>=0?quip('BayBot',lead(s.log.at(-1).earned)):quip('GIF_Dealer',s.log.length>=2?'@sticker':'saving this forever.gif')]:
      (s.log.length?[s.log.at(-1).chat,...initialChat[s.log.length]]:initialChat[0]);
    return title('talk','BayChat','<small>#pier4 &nbsp; • &nbsp; '+(18+Math.floor(s.heat/3))+' online</small>')+'<div class="chats">'+
      list.map(([name,txt])=>'<p><b>'+name+':</b> '+(txt==='@sticker'?smile()+smile()+smile():txt)+'</p>').join('')+'</div>';
  }
  function draw(){
    const n=s.log.length;Pixel.paintSky(el('skyline'),Math.floor(Math.min(7,n)/2),frame);
    Pixel.pier(el('camera'),s,frame);
    const big=$('.bigcam canvas');if(big)Pixel.pier(big,s,frame);
    const paper=$('.paper-cam');if(paper)Pixel.pier(paper,s,frame);
  }
  function animation(){
    clearInterval(timer);
    document.body.classList.toggle('paused',document.hidden);
    if(!document.hidden&&!motion.matches)timer=setInterval(()=>{frame++;draw()},300);
  }
  function refreshTools(){
    const unread=s.mode==='intro'?1:(s.log.length>=3&&!s.favor&&s.log.length<8?1:0);
    el('unread').textContent=unread||'';
    const b=el('sound');
    b.innerHTML=icon(sound?'on':'off')+'<span>Sound '+(sound?'on':'off')+'</span>';
    b.setAttribute('aria-pressed',String(sound));Pixel.decorate($('nav'));
  }
  function render(focus=true){
    const isEnd=s.mode==='end',isIntro=s.mode==='intro';
    el('board').textContent=isIntro?'Staff room':isEnd?'Morning paper':s.topic.board;
    el('clock').textContent=isEnd?'7:02 AM':date();
    desk.innerHTML=isIntro?intro():isEnd?ending():renderThread();
    el('status').innerHTML=status();el('chat').innerHTML=chat();el('caption').textContent=cap();
    refreshTools();Pixel.decorate(document);draw();
    $('.date').textContent=isEnd?'Sun, Aug 29, 2004':'Sat, Aug 28, 2004';
    let summary=isIntro?'Admin After Dark. Clock in to start.':isEnd?$('.ending h3').textContent:s.mode==='result'?s.log.at(-1).heading+' '+s.log.at(-1).body:s.topic.subject+'. '+s.topic.prompt;
    el('announce').textContent=summary;
    if(focus){
      const target=s.mode==='result'?$('.result'):desk;
      target.tabIndex=-1;target.focus({preventScroll:true});
      const rect=target.getBoundingClientRect();
      if(rect.top<0||rect.bottom>innerHeight-8)target.scrollIntoView({block:rect.height>innerHeight-16?'start':'nearest'});
    }
  }
  function reset(){
    s={mode:'intro',trust:50,heat:25,log:[],mood:0,hat:0,dial:0,flags:[false,false,false],favor:false,viral:false,topic:null,route:null,usedBackup:false};
    frame=0;render(false);
  }
  function play(){
    s.mode='play';s.topic=incident(s.log.length);render();beep('open');
  }
  function resolve(choice){
    if(s.mode!=='play')return;
    const i=s.log.length,edit=s.topic.kind==='editor',o=edit?sticker():s.topic.options[choice];
    if(!o)return;
    if(i===7){
      s.usedBackup=choice===0&&ready()&&missing().length===1;
      s.route=choice===0?(ready()?'home':'jam'):choice===1?(hasNet()?'roof':'jam'):(s.flags[1]?'sea':'lost');
    }
    const trust=gauge(s.trust+o.trust),heat=gauge(s.heat+o.heat);
    const earned=o.flag>=0&&!s.flags[o.flag]?o.flag:-1;
    if(earned>=0)s.flags[earned]=true;
    const caption=s.route==='jam'?'Drawbridge stuck. Please use detour.':s.route==='lost'?'Last known position • due east.':captions[i][choice];
    // The same flame war that scares off volunteers brings out the spectators.
    const viral=i<7&&!s.viral&&heat>=70;
    if(viral)s.viral=true;
    s.log.push({...o,choice,caption,viral,subject:s.topic.subject,dt:trust-s.trust,dh:heat-s.heat,earned});
    s.trust=trust;s.heat=heat;s.mode='result';render();beep(heat>=70?'hot':'sent');
  }
  function popup(label,content,art='mail'){
    main.innerHTML='<div class="headrow" id="windowTitle">'+icon(art)+'<span>'+label+'</span>'+btn('close','×','x','aria-label="Close window"')+'</div><div class="popup">'+content+'</div>';
    Pixel.decorate(main);if(!win.open)win.showModal();draw();main.querySelector('.x').focus();
  }
  function checklist(){
    return '<h3>Bring Big Deb back to Pier 4</h3>'+resources()+
      '<p>For a safe tow you need a <b>tug crew</b>, a <b>beacon</b> to see her and a <b>bridge pass</b> to get her through.</p>'+
      '<p>At <b>65+ trust</b> and <b>under 70 heat</b>, volunteers will cover one missing item. You can still collect all three yourself.</p>'+
      '<p><b>Alternate landing:</b> '+(hasNet()?'A net is ready on the bait shop roof.':'Help the kite club or reach 70 heat to draw a crowd with a landing net.')+'</p>'+
      (s.log.length>=3&&!s.favor&&s.log.length<8?btn('inbox',icon('mail')+' A favor is waiting in your inbox'):'');
  }
  function inbox(){
    if(s.log.length<3)return popup('Inbox • SysOp','<h3>Re: My night off</h3><p>Keep an eye on that duck. The town spent all its fireworks money on her.</p><p>PS: Your assistant likes to sleep on F5. Keep the cat off it. Reloading starts the night over.</p>'+btn('close','Back to the board'));
    if(s.log.length===8)return popup('Inbox • SysOp','<h3>Re: Re: My night off</h3><p>I just saw PierCam. We’re having a staff meeting on Monday. Bring the cat.</p>'+btn('close','Understood'));
    if(s.favor)return popup('Inbox • PINCH_ME','<h3>Favor called in</h3><p>'+s.favor+'. I owe you nothing. Please stop bringing the ladder incident up in public.</p>'+btn('close','Back to the board'));
    const opts=missing();
    popup('Inbox • PINCH_ME','<h3>I owe you one.</h3><p>I can make <b>one call</b> before midnight. What’s missing?</p><div class="favors">'+
      (opts.length?opts.map(i=>btn('favor-'+i,icon('go')+['Send the tug crew','Light up the duck','Get a bridge pass'][i])).join(''):btn('favor-3','Bring cocoa for the crew • +8 trust'))+'</div><p class="muted">You can come back before the last command.</p>');
  }
  function log(){
    popup('Moderator log • '+s.log.length+' / 8',(!s.log.length?'<p>No rulings yet. New entries appear here after each decision.</p>':'<ol class="history">'+s.log.map((a,i)=>'<li><small>'+times[i]+'</small><b>'+a.label+'</b><div>'+a.heading+'</div><div class="changes">'+changes(a)+(a.earned>=0?'<span class="plus">'+labels[a.earned]+'</span>':'')+'</div></li>').join('')+'</ol>')+(s.favor?'<p><b>Favor:</b> '+s.favor+'</p>':'')+btn('close','Back to the board'),'book');
  }
  function beep(kind){
    if(!sound||document.hidden||!window.AudioContext)return;
    try{
      audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{});
      const notes=({open:[494,660],sent:[523,784,1046],hot:[330,262],click:[700],end:[523,659,784,1046]})[kind];
      notes.forEach((f,i)=>{
        const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+i*.077;
        osc.type='triangle';osc.frequency.value=f;gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(.06,start+.006);gain.gain.exponentialRampToValueAtTime(.0001,start+.095);
        osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+.1);
      });
    }catch{sound=false;refreshTools()}
  }
  function handle(cmd){
    const [key,arg]=cmd.split('-'),n=Number(arg);
    switch(key){
      case 'start':if(s.mode==='intro')play();break;
      case 'again':reset();play();break;
      case 'next':
        if(s.mode!=='result')return;
        if(s.log.length===8){s.mode='end';render();beep('end')}else play();
        break;
      case 'pick':resolve(n);break;
      case 'post':resolve(s.mood);break;
      case 'send':resolve(s.dial);break;
      case 'mood':case 'hat':case 'dial':{
        s[key]=n;
        const root=$('.decide'),old=root.lastElementChild;
        old.outerHTML=key==='dial'?afradio(s.topic):picker();Pixel.decorate(root);
        root.querySelector('[data-cmd="'+cmd+'"]').focus({preventScroll:true});beep('click');break;
      }
      case 'favor':{
        if(s.favor||s.log.length<3||s.log.length>=8)return;
        if(n===3){s.trust=gauge(s.trust+8);s.favor='Cocoa delivered'}else{s.flags[n]=true;s.favor=labels[n]+' arranged'}
        if(s.mode==='play')s.topic=incident(s.log.length);
        win.close();render();beep('sent');el('announce').textContent=s.favor+'. '+el('announce').textContent;break;
      }
      case 'cam':popup('PierCam • Channel 04','<div class="bigcam"><canvas width="160" height="72" role="img" aria-label="Pier 4 at night"></canvas><p><b>'+cap()+'</b></p></div>'+btn('close','Back to the board'),'camera');break;
      case 'inbox':inbox();break;
      case 'log':log();break;
      case 'rescue':popup('Tow checklist',checklist(),'star');break;
      case 'sound':
        if(!window.AudioContext){popup('Sound','<p>Audio is unavailable in this browser. All cues are also visible.</p>','off');break}
        sound=!sound;refreshTools();if(sound)beep('open');else audio?.suspend().catch(()=>{});break;
      case 'help':popup('BayBoards • Help','<h3>One evening, eight reports</h3><p>Read the topic and choose a moderator action. Each ruling changes the board and PierCam. The clock waits for you.</p>'+
          '<p><b>1–3</b> choose an action or radio channel. For the smiley, use <b>1–3</b> for the face and <b>4–6</b> for the hat. <b>Enter</b> starts, posts or advances. You can also use <b>Tab</b> and <b>Enter</b>. <b>Esc</b> closes windows.</p>'+
          checklist()+'<p class="muted">Sound starts off. Progress lasts until you restart or reload.</p>'+btn('close','Got it','btn primary'),'help');break;
      case 'restart':popup('Restart the shift?','<p>This clears your rulings and returns to the start of the evening.</p><div class="actions">'+btn('close','Keep playing')+btn('confirm','Restart shift','btn primary')+'</div>','reset');break;
      case 'confirm':win.close();reset();window.scrollTo(0,0);$('[data-cmd="start"]').focus({preventScroll:true});break;
      case 'close':win.close();break;
    }
  }
  document.addEventListener('click',e=>{const b=e.target.closest('button[data-cmd]');if(b&&!b.disabled)handle(b.dataset.cmd)});
  document.addEventListener('keydown',e=>{
    if(win.open||e.altKey||e.ctrlKey||e.metaKey||e.repeat||e.isComposing)return;
    if(/^[1-6]$/.test(e.key)&&s.mode==='play'){
      const id=Number(e.key)-1,kind=s.topic.kind;
      if(id>2&&kind!=='editor')return;
      e.preventDefault();
      if(kind==='editor'){handle((id<3?'mood-':'hat-')+id%3);desk.focus({preventScroll:true})}
      else if(kind==='radio'){handle('dial-'+id);desk.focus({preventScroll:true})}
      else handle('pick-'+id);
    }else if(e.key==='Enter'&&!e.target.closest('button,a')){
      const command=s.mode==='intro'?'start':s.mode==='result'?'next':s.mode==='play'&&s.topic.kind==='editor'?'post':s.mode==='play'&&s.topic.kind==='radio'?'send':'';
      if(command){e.preventDefault();handle(command)}
    }
  });
  document.addEventListener('visibilitychange',()=>{
    animation();if(document.hidden&&audio)audio.suspend().catch(()=>{});
  });
  motion.addEventListener?.('change',animation);
  win.addEventListener('close',()=>{if(!win.open)main.innerHTML=''});
  Pixel.brand(el('brand'));reset();animation();
})();

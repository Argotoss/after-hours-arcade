// A closed, fictional population. Each round resolves all four feeds from the
// same snapshot, so changing the order of the cards cannot affect an outcome.
(() => {
  'use strict';
  const SIZE=60, LIMIT=8, PINS=4, GOAL=24;
  const actions=['watch','quote','context','slow','hold'];
  const members=Cast.circles.map((_,circle)=>Cast.people.map((p,id)=>p.circle===circle?id:0).filter(Boolean));
  const names={watch:'Watch',quote:'Quote & correct',context:'Pin source',slow:'Pause reposts',hold:'Hold route',start:'First sighting'};
  const total=(f,k='believers')=>f.groups.reduce((n,g)=>n+g[k],0);
  const clip=(s,n)=>Array.from(s).length<=n?s:Array.from(s).slice(0,n-1).join('')+'…';
  const sample=[
    [/moon.*disco ball/i,'The Moon Club is closing on Friday.','There is no closing notice. The post was a question about a disco ball.','The original ends in a question mark. It never gives a venue or date.','A question became a closing notice'],
    [/ghost.*library/i,'The library has banned ghosts.','Someone wondered about library cards. Nobody announced a ban.','Look at who asked the question. It wasn’t a librarian.','A question became a rule'],
    [/mushroom.*umbrella/i,'The pond’s last umbrella maker has retired.','This was a joke about the shape of mushrooms.','No maker or workplace was named. Look for the word “tiny”.','A metaphor became a retirement'],
    [/trees.*applaud/i,'A standing ovation in the park is scheduled for noon.','That was a description of leaves moving together.','There is no invitation, time or meeting place.','A description became an invitation'],
    [/toaster.*map/i,'There’s a hidden island on every piece of toast.','A single toaster printed a pattern. No islands were found.','The post describes one kitchen appliance.','One anecdote became a universal rule'],
    [/train.*wave/i,'The goodbye train leaves tonight.','The poster wished for a train. There is no timetable.','Read the word “should” again.','A wish became a departure time'],
    [/vending machine/i,'The machine at the station has gone missing.','Somebody felt missed by a vending machine. It never left.','Notice which one does the missing.','The subject got switched'],
    [/rain.*song/i,'The entire evening concert has been rained off.','Someone compared the sound of rain to music. No concert was scheduled.','The sky is the only musician in the original.','A comparison became a cancellation'],
    [/clouds.*mountains/i,'The mountains will be closed for a day off.','A joke about clouds became a closure notice.','The subject of the sentence is clouds.','A daydream became an order'],
    [/pigeons.*transit/i,'Pigeons have taken over the morning commute.','This is a compliment about a map. It says nothing about who runs the trains.','Find the comparison between birds and people.','A comparison became a takeover'],
    [/soup.*spoon/i,'Every spoon must pass a taste test at the diner.','A favorite spoon is a preference, not an inspection.','Look for a mention of the diner in the post.','A preference became a requirement'],
    [/ocean.*fan/i,'Someone installed a giant cooling fan under the pier.','The first post compared two sounds. Nobody saw a fan.','The phrase “sounds like” does the work here.','A simile became a sighting'],
    [/library.*dreams/i,'All borrowed dreams must be returned before sunrise.','The first message says nothing about a due date.','Nobody mentioned sunrise in the original.','A deadline appeared from nowhere']
  ];
  // A case sticks to one real post in the player's saved fictional timeline.
  // Additional misquotes can open separate cases without changing earlier ones.
  function create(run,index) {
    const first=run.posts.findIndex(p=>p.kind==='misquote');
    const witness=run.posts[index]?.kind==='misquote'?index:
      run.seed===World.DEMO&&run.posts[8]?.kind==='misquote'?8:first;
    // Freeze the cast preference here. Hearts added after returning to the
    // main simulator must not retroactively change an existing conversation.
    const favorites=[...new Set(run.likes.map(i=>run.posts[i].id).filter(Boolean))];
    return {version:1,witness,verified:false,moves:[],best:null,favorites};
  }
  function caseFor(run,m) {
    const witness=run.posts[m.witness];
    const circle=witness?Cast.people[witness.id].circle:World.hash(run.seed+run.nonce)%4;
    const topic=clip(run.topic,30);
    const line=clip(witness?.phrase||topic,42);
    // Only the exact authored sentences get literal clues about their wording.
    // The fallback works for punctuation, unfamiliar languages and custom text.
    const authored=World.suggestions.includes(run.seed);
    const story=authored&&sample.find(([pattern])=>pattern.test(run.seed));
    const distortions=[
      ['Official bulletin • '+topic+' night starts at the pond this Friday.',
        'The original came from a personal feed. The official bulletin header was added later.',
        'Look for the official masthead on the original. Who actually signed it?',
        'A personal post acquired an official seal'],
      ['The entire Night Shift just voted for “'+line+'”.',
        'One account wrote the original. No vote totals came with it.',
        'A single post and a vote by a whole group leave different records.',
        'One voice became a unanimous vote'],
      ['The lost property desk has a file on “'+line+'”.',
        'The desk never supplied a file. The circulating note gives no catalog number.',
        'Compare the original signature with the office named in the claim.',
        'A repost became an official record'],
      ['Today only • “'+line+'” is on the menu at the food court.',
        'The first message is a post, not a menu. The food court never signed it.',
        'Check the source of the supposed daily special.',
        'A personal post became a menu special']
    ];
    let entry=story?story.slice(1):distortions[circle];
    if(run.seed===World.DEMO&&witness?.text.includes('used to work at a nightclub')) {
      entry=['The moon has been hired as the new club DJ.','The first post asked a question about a disco ball. There was no job offer.','Find the job title in the original, if you can.','A question became a job announcement'];
    }else if(run.seed===World.DEMO&&witness?.text.includes('dress code')) {
      entry=['Silver shoes are compulsory at the moon party on Friday.','Nobody named a dress code. One person just asked if there was one.','The first message doesn’t mention shoes or a date.','A question became a dress code'];
    }else if(witness&&run.posts.slice(0,m.witness).some(p=>p.kind==='misquote')&&!run.demo&&run.seed!==World.DEMO) {
      entry=distortions[circle];
    }
    const [claim,truth,clue,altered]=entry;
    return {seed:run.seed,claim,source:'You',truth,clue,altered,circle,witness:m.witness,favorites:m.favorites};
  }
  const events=[
    {name:'Pond picnic',text:'Picnic chatter doubles local spread.'},
    {name:'Open mic',text:'A live broadcast doubles outgoing reposts.'},
    {name:'Returns window',text:'The desk checks its records. Up to three believers reconsider.'},
    {name:'Lunch rush',text:'The queue carries a second copy into a different feed.'}
  ];
  function eventFor(c,turn){
    const sequence=[1,0,3,2,3,1,2,0];
    const offset=c.seed===World.DEMO?0:World.hash(c.seed+':'+c.witness)%4;
    const circle=sequence[(turn-1+offset)%sequence.length];
    return {circle,...events[circle]};
  }
  function speaker(c,i,turn,run) {
    const witness=run.posts[c.witness];
    const first=i===c.circle&&witness?members[i].indexOf(witness.id):World.hash(run.seed+i)%members[i].length;
    return members[i][(first+turn)%members[i].length];
  }
  // Give every member a turn before repeating one. A reply is more likely
  // from a friend or a rival who saw the last post, a favorite from the
  // original timeline, or a member who follows the subject. This selects
  // the speaker only. The reader counts always come from the public ledger.
  function reply(c,i,before,run,action,target){
    const turn=before.turn+1,prev=before.groups[i];
    if(!c.favorites)return {actor:speaker(c,i,turn,run)}; // Original saves.
    const {people}=Cast;
    let seen=prev.seen;
    let options=members[i].filter(id=>!(seen&(1<<id)));
    if(!options.length){
      seen=0;
      options=members[i].filter(id=>id!==prev.actor);
    }
    const contacts=new Set([prev.actor]);
    if(!before.turn)contacts.add(before.groups[c.circle].actor);
    for(const hop of before.hops)if(hop.to===i)contacts.add(before.groups[hop.from].actor);
    const bias=action==='quote'&&i!==target?'misquote':i===target?'echo':
      prev.gained>1?'belief':'remix';
    const subject=c.seed.toLowerCase();
    let best;
    for(const id of options){
      const p=people[id],facts=[];
      const add=(points,text)=>facts.push({points,text});
      if(contacts.has(p.friend))add(8,'A friend just posted · '+people[p.friend].name);
      if(contacts.has(p.rival))add(7,'A rival just posted · '+people[p.rival].name);
      if(c.favorites.includes(id))add(5,'You hearted a post by '+p.name+' before this case');
      if(p.likes.some(topic=>subject.includes(topic.toLowerCase())))add(4,'Follows the subject of your original post');
      if(p.bias===bias)add(3,({echo:'Often repeats a message',remix:'Often remixes a story',
        belief:'Often takes a story seriously',misquote:'Often gets a quote wrong'})[bias]);
      const tie=World.hash([c.seed,c.witness,turn,i,id].join('|'))/4294967296;
      const score=facts.reduce((sum,fact)=>sum+fact.points,tie);
      if(!best||score>best.score)best={score,id,reason:facts[0]?.text||'Next voice in the circle'};
    }
    return {actor:best.id,reason:best.reason,seen:seen|(1<<best.id)};
  }
  function initial(c,run) {
    const groups=Cast.circles.map((_,i)=>{
      const believers=[16,7,2,4][(i-c.circle+4)%4],actor=speaker(c,i,0,run);
      return {believers,cleared:0,slowed:0,pinned:0,gained:0,lost:0,quoted:0,local:0,
        incoming:0,protected:0,checked:0,actor,seen:1<<actor,type:i===c.circle?'origin':'pass',
        reason:i===c.circle&&run.posts[c.witness]?'Wrote the original misquote':'First voice in this feed'};
    });
    return {turn:0,action:'start',target:-1,groups,hops:[],holds:[]};
  }
  function step(before,move,c,run){
    const [action,target,destination]=move,turn=before.turn+1;
    const event=eventFor(c,turn);
    const holds=before.holds
      .filter(x=>x.left>1&&!(action==='hold'&&x.from===target&&x.to===destination))
      .map(x=>({from:x.from,to:x.to,left:x.left-1,stopped:0,quoted:0}));
    if(action==='hold')holds.push({from:target,to:destination,left:3,stopped:0,quoted:0});
    const groups=before.groups.map((prev,i)=>{
      const local=i===target;
      const slowed=local&&action==='slow'?2:Math.max(0,prev.slowed-1);
      const pinned=local&&action==='context'?3:Math.max(0,prev.pinned-1);
      const quote=local&&action==='quote';
      const recovered=quote?Math.ceil(prev.believers*.72):
        pinned?(pinned===3?Math.ceil(prev.believers*.52):Math.min(3,prev.believers)):0;
      const extra=pinned?Math.min(5,SIZE-prev.cleared-prev.believers):0;
      const voice=reply(c,i,before,run,action,target);
      const checked=i===2&&event.circle===2?Math.min(3,prev.believers-recovered):0;
      return {believers:prev.believers-recovered-checked,cleared:prev.cleared+recovered+extra+checked,
        lost:recovered+checked,checked,protected:extra,pinned,slowed,gained:0,local:0,quoted:0,incoming:0,...voice};
    });
    const hops=[];
    // A public denial circulates the claim itself. Listeners who have never
    // seen the claim can absorb the isolated headline, even outside its source.
    function admit(from,to,amount,via){
      // Count intercepted copies at the sender. They could have reached
      // the same reader or a protected seat, so these are not people saved.
      const hold=holds.find(x=>x.from===from&&x.to===to);
      if(hold){
        hold.stopped+=amount;
        if(via==='quote')hold.quoted+=amount;
        return;
      }
      const g=groups[to],room=SIZE-g.believers-g.cleared;
      let count=Math.min(room,amount);
      if(g.pinned)count=Math.floor(count*.2);
      if(g.slowed)count=Math.floor(count*.3);
      if(!count)return;
      if(via==='quote')g.quoted+=count;
      else if(from===to)g.local+=count;
      else g.incoming+=count;
      g.gained+=count;g.believers+=count;
      if(from!==to)hops.push({from,to,count,via});
    }
    const active=groups.map(g=>g.slowed||g.pinned?0:g.believers);
    if(action==='quote'){
      const broadcast=[1,8,6,5];
      for(let d=0;d<4;d++)admit(target,(target+d)%4,broadcast[d],'quote');
    }
    for(const [i,n] of active.entries()) {
      if(!n)continue;
      const featured=i===event.circle;
      admit(i,i,Math.ceil(n/5)*(featured&&i===0?2:1),'share');
      const to=(i+1+(turn%3===0?1:0))%4;
      const out=Math.floor((n+3)/6);
      admit(i,to,out*(featured&&i===1?2:1),'share');
      if(featured&&i===3)admit(i,(i+3)%4,out,'share');
    }
    groups.forEach((g,i)=>{
      const affected=action==='quote'&&i===target;
      g.type=affected?'correct':g.quoted?'backfire':g.pinned?'context':g.slowed?'slow':g.incoming?'arrive':
        g.gained?'pass':g.believers?'doubt':'quiet';
    });
    return {turn,action,target,destination,groups,hops,holds,event};
  }
  function replay(run,m,moves=m.moves) {
    const c=caseFor(run,m),frames=[initial(c,run)];
    for(const move of moves)frames.push(step(frames.at(-1),move,c,run));
    return frames;
  }
  function passive(run,m) {
    return replay(run,m,m.moves.map(()=>['watch',-1]));
  }
  function pins(m) {return Math.max(0,PINS-m.moves.filter(([act])=>act==='context').length);}
  function compareMove(frames,run,c){
    if(frames.length===1)return null;
    const f=frames.at(-1),start=frames.at(-2);
    const watch=step(start,['watch',-1],c,run);
    return {start,watch,actual:f,delta:total(f)-total(watch),net:total(f)-total(start)};
  }
  function records(run){
    const unique=new Map();
    const saved=Array.isArray(run.clippings)?run.clippings.slice(0,World.MAX+1):[];
    for(const m of [run.control,...saved]){
      if(validate(m,run)&&!unique.has(m.witness))unique.set(m.witness,m);
    }
    return [...unique.values()];
  }
  function validate(m,run) {
    if(!m||m.version!==1||!(m.selected==null||Number.isInteger(m.selected)&&m.selected>=0&&m.selected<4)||typeof m.verified!=='boolean'||!Number.isInteger(m.witness)||
       !(m.witness===-1||run.posts[m.witness]?.kind==='misquote')||
       !(m.favorites==null||Array.isArray(m.favorites)&&m.favorites.length<=20&&
         m.favorites.every(id=>Number.isInteger(id)&&id>=1&&id<=20)&&new Set(m.favorites).size===m.favorites.length)||
       !(m.honors==null||Number.isInteger(m.honors)&&m.honors>=0&&m.honors<=15)||
       !(m.best===null||Number.isInteger(m.best)&&m.best>=0&&m.best<=240))return false;
    return validMoves(m.moves,m.verified)&&(m.alternate==null||validMoves(m.alternate,m.verified));
  }
  function validMoves(moves,verified) {
    return Array.isArray(moves)&&moves.length<=LIMIT&&moves.every(move=>{
      if(!Array.isArray(move)||move.length!==(move[0]==='hold'?3:2))return false;
      const [action,target,destination]=move;
      if(action==='hold'&&(!Number.isInteger(destination)||destination<0||destination>3||target===destination))return false;
      return actions.includes(action)&&(action!=='context'||verified)&&Number.isInteger(target)&&
        (action==='watch'?target===-1:target>=0&&target<4);
    })&&moves.filter(([act])=>act==='context').length<=PINS;
  }
  globalThis.RumorEngine={SIZE,LIMIT,GOAL,PINS,pins,eventFor,compareMove,names,actions,members,total,create,caseFor,initial,step,replay,passive,validate,records};
})();

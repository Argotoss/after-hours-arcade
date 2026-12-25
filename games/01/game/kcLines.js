'use strict';
// Each entry is one unfinished conversation. The two parties can be reached in
// either order. The directory uses the same block and window numbers as the cam.
(() => {
  const {get,set,time,bar,refresh,people,clocks}=Court;
  const calls=[
    ['Balloon boy','Lower your aerial! I’m tied to the weather.',
     'Wind sock','Is a boy supposed to be part of the forecast?',
     'A red balloon comes down carrying the weather girl’s best hair clip. The boy is eating a sandwich.','aircheck'],
    ['Two left feet','Could somebody please slow the waltz down? Dad’s using a stick.',
     'DJ Matinee','I can stretch this last song till Tuesday if I have to.',
     'The last three stairs take a whole verse. At the bottom he hands her his stick and asks for another turn.','music'],
    ['Butter hands','The wedding ring is inside a crust. Please check the bread before you eat.',
     'Toast patrol','My pigeon won’t stop proposing to a bun.',
     'Three people get engaged. The original owner of the ring swears the fourth one is a real diamond.','kcPigeon'],
    ['Star counter','One star keeps going off the map. Who’s flying tonight?',
     'High flier','I put a bicycle light on the bird. That was a mistake.',
     'The star lands on the sill, eats two currants and has its batteries changed.','sky'],
    ['Last off','I’ve missed the six again. Can you tell the driver I’ve got his cap?',
     'Bus in bed','I can’t start the bus without the hat. It’s a union thing.',
     'A peaked cap rides down the laundry line. A bus starts. Three floors of night workers make it home.','busclub'],
    ['Bubble bath','I tied a yellow towel round my wrist. Can anyone up where the TV aerials are still see me?',
     'Roof camera','Does anyone have a yellow towel? A person went missing in the edit.',
     'A towel snaps in the wind. Then eleven more. “That moon is glass. Cut straight through it at midnight.”','kcPlate'],
    ['Off key','Lost my front door key. Bright orange, sings an A when you drop it.',
     'Pitch pipe','The thing under my chair is in tune with the fridge.',
     'A single clear A rings on the floorboards. The door opens and they sing the rest of the chord.','radio'],
    ['Moth hotel','Two guests never checked out. Small. Powdery. Very fond of lamps.',
     'Lamp keeper','Something’s casting a pair of enormous rabbit ears on the whale.',
     'Turn the lamp down. Two little heads come out of the tassel. It takes half a thimble of sugar water to settle the bill.','kcLantern'],
    ['Break room','Both kettles are on the blink. I’ll trade a biscuit for hot water.',
     'Steam club','My model railway boiler just failed inspection. Water’s still good.',
     'A teabag is lowered into the 23:59 express. A biscuit rides first class.','kcDiner'],
    ['Hand lettering','Need the person who can make a perfect uppercase Q.',
     'Pool cue','I painted a Q on the pool door. Nobody here calls it a bath.',
     'A brush changes hands. The banner now reads QUITE COURT. They leave it.','artHub'],
    ['Last stitch','Who took the red thread? I’m still attached to it.',
     'Puppet stage','Our prince has acquired a very long umbilical cord.',
     'The seamstress pulls once. The prince bows. By the fourth curtain call she has enough thread for two sleeves.','festival'],
    ['Night baker','Need my mixing bowl back. The blue one. The actual blue one.',
     'Pots & pans','Found a blue bowl with a green bowl hiding underneath.',
     'They discover a stack of eleven bowls on the service stairs. Each has a different name in icing on the bottom.','bakery'],
    ['Post cat','mrrrp. [Sound of something heavy sitting on a letter.]',
     'Dead letters','My mail has been purring for six minutes.',
     'The cat is persuaded to get off the letter. It is an invitation addressed to the cat.','kcLift'],
    ['Mermaid class','A flipper went down in the lift without the rest of me.',
     'Shoe repair','There’s a size thirty-eight left foot here. Green. Webbed.',
     'One green fin rises through the gap between the lift doors. The shoe man politely shakes it.','kcLift'],
    ['Rooftop brass','Trumpet for sale. Plays fine except for a tiny squeak in C.',
     'Lost ferret','When you play C, would you mind asking him to come home?',
     'The trumpet sneezes. A warm pink nose emerges. The band starts over in B flat.','venus'],
    ['Twin sisters','Our birthday’s tomorrow. Can we borrow a minute from last night?',
     'Watchmaker','One spare minute, works in either direction. Collect in person.',
     'They spend the minute blowing the candles out together, breathe in, and blow them out again.','kcHub'],
    ['Cloud atlas','I was painting a cloud when somebody took it indoors.',
     'Wash day','My good white sheet has a blue sky on one corner.',
     'Two clothespins and a blue thumb later, the sheet is exactly where the painter left the cloud.','nbHub'],
    ['Heavy sleeper','My alarm goes off at six. Can someone lend it a better voice?',
     'Fog horn','I can do two shorts and a long before breakfast.',
     'Four ships wake up. The alarm asks to be put through to a gentler instrument.','signal'],
    ['Skeleton crew','Our plastic skeleton has lost a hand. He was applauding the divers.',
     'Diving judge','A loose hand just gave a dumpling ten out of ten.',
     'The judge sends the hand home on a plate of noodles. It waves all the way up.','kcPirate'],
    ['One blue sock','I have the right foot. Does that help at all?',
     'Left behind','This morning I put both socks on the same foot again.',
     'The two socks meet halfway. By mutual agreement they move into the dryer and pull the door shut.','nbHub'],
    ['Wishing well','I keep getting buttons instead of coins. Hard to make change.',
     'Tailor’s tin','There’s a wish in the button jar. It wants a pony.',
     'A button is sewn onto a paper horse. The person who made the wish is much too polite to complain.','artHub'],
    ['Telescope','I can see the comet, but there’s a bite taken out of it.',
     'Stamp club','Please stop licking the sky. That’s a rare double tail.',
     'The telescope cap comes off. There are two comets. One has a perforated edge.','stamps'],
    ['Indoor sea','The tide is coming in under the pantry door.',
     'Model boats','Could the owner of the sea please let our navy out?',
     'One battleship, three tubs and an onion emerge. The coast is clear.','tide'],
    ['Photo booth','There’s a gap in our family picture. Who’s holding the camera?',
     'Long timer','I’ve set the shutter for a minute ago. All run round the front!',
     'The photograph develops. Everybody is in it. Behind them, an unoccupied chair is still smiling.','photos'],
    ['Last order','Table zero wants a sundae upside down. Do they mean the bowl or me?',
     'Cherry on top','I can demonstrate. Have somebody hold my ankles.',
     'Two waiters, three customers and one scoop of vanilla agree to look the other way.','kcDiner'],
    ['Quiet hour','Could whoever is recording silence please stop rewinding it?',
     'Tape club','There’s a person on my blank cassette asking me to turn it down.',
     'They record a minute together. On playback both sides are quiet, except for one tiny laugh.','kit'],
    ['Weather vane','My rooster’s facing south in a northerly. Ask downstairs what’s for supper.',
     'Chip shop','One paper cone of chips with extra salt for the iron chicken.',
     'A gust. The rooster spins, eats a chip and points very firmly toward the shop.','salt'],
    ['Boat builder','My paper ferry is stuck in a puddle. I need one passenger.',
     'Rain boots','I’m waiting for a ferry. Dress code says folded newspaper.',
     'A newspaper hat boards. The ferry leaves. The puddle reflects six very large stars.','summer'],
    ['Second spoon','I found a silver spoon in the lift. Anyone eating pudding with a fork?',
     'Pudding club','We are having a terrible time with the custard.',
     'A spoon clinks on a saucer. In the silence after it, somebody says the name of a street that used to be here.','forumRow'],
    ['Copy desk','Who ordered sixty-one copies? There are only sixty doors.',
     'Window seat','Leave one folded small. There’s an extra window in every browser.',
     'The copying machine turns on by itself. A sheet emerges with the words PLEASE STAY ON THE LINE in your handwriting.','kcPlate']
  ];
  // Seven is coprime to thirty, so every socket on the second bank is used once.
  const rooms=[null];
  calls.forEach(([a,one,b,two,ending,href],i)=>{
    const x=i+1,y=31+(i*7+10)%30;
    rooms[x]={name:a,says:one,mate:y,bit:1<<i,ending,href};
    rooms[y]={name:b,says:two,mate:x,bit:1<<i,ending,href};
  });
  const tile=n=>String(n).padStart(2,'0');
  const block=n=>Math.floor((n-1)/12);
  const number=n=>tile(n)+' · '+rooms[n].name;
  const connected=n=>!!(rooms[n]?.bit&get('wires'));
  const total=()=>calls.reduce((sum,_,i)=>sum+((get('wires')>>i)&1),0);
  const held=()=>connected(get('hold'))?0:get('hold');
  const blockName=i=>['Balcony','Lift B','Diner','Roof TV','Pigeon loft'][i];
  const button=(action,label,val,pressed,more='')=>
    `<button type="button" data-act="${action}" data-val="${val}" aria-pressed="${!!pressed}" ${more}>${label}</button>`;
  const nick=n=>`<strong>${tile(n)}</strong> ${rooms[n].name}`;
  // The regional search and the in-page phone book share the same local index.
  // A conversation's ending stays off the index even after it has been patched.
  const cards=rooms.slice(1).map(({name,says},i)=>({
    n:i+1, words:tokens(name+' '+blockName(block(i+1))+' '+says)
  }));
  function match(q){
    const digits=q.trim().match(/^(?:flat\s*|#)?(\d{1,2})$/i);
    if(digits)return +digits[1]>0&&+digits[1]<=61?[+digits[1]]:[];
    const search=unique(tokens(q)).filter(t=>!['kite','court','flat','number','intercom','telephone','call','phone'].includes(t));
    if(!search.length)return [];
    return cards.filter(({words})=>search.every(term=>words.some(w=>w===term||term.length>2&&w.startsWith(term)))).map(row=>row.n);
  }
  function numbers(list){
    return list.map(n=>act('kcDial',n===61?'61 · Operator':number(n),n,'klCallLink')).join(' ');
  }
  function regional(q){
    const results=match(q);
    if(!results.length||results.length>8)return '';
    return '<div class="klPhoneHits">Call directly &nbsp; '+numbers(results)+'</div>';
  }
  forms.kcPhoneFind=(data)=>{
    const q=String(data.get('who')||'').trim();
    const results=match(q);
    if(results.length===1){actions.kcDial(String(results[0]));return}
    const list=$('#klFound');
    list.innerHTML=results.length?numbers(results):'No entry. Try a flat number from 01 to 60 or a word like “towel”.';
    list.focus({preventScroll:true});
  };
  actions.kcDial=v=>{
    const n=Number(v);
    if(n===61){visit(get('stage')?'kcMirror':'kcPlate@1');return}
    if(!rooms[n])return;
    if(here()!=='kcLines')visit('kcLines@'+(held()?2:0));
    call(n);
  };
  function call(n){
    if(!rooms[n])return;
    const h=held();
    set('door',n);
    set('block',block(n));
    set('clue',0);
    if(h&&time()===2&&rooms[h].mate===n){
      set('wires',get('wires')|rooms[n].bit);
      set('hold',0);
    }
    refresh('#ksLineLive');
  }
  actions.kcCall=v=>call(Number(v));
  actions.kcSkipTo=v=>Court.turn(v,'#ksLineLive');
  actions.kcBank=v=>{
    set('block',Number(v));
    refresh('[data-act="kcBank"][data-val="'+v+'"]');
  };
  actions.kcHold=()=>{
    if(held()){set('hold',0);set('clue',0)}
    else if(time()!==2&&get('door')&&!connected(get('door')))set('hold',get('door'));
    refresh('#ksLineLive');
  };
  actions.kcTrace=()=>{
    const h=held();if(!h)return;
    const step=Math.min(2,get('clue')+1);
    set('block',block(rooms[h].mate));set('clue',step);refresh('#ksLineLive');
  };
  actions.kcBeginCall=()=>{
    const start=rooms.findIndex((r,i)=>i>0&&!connected(i));
    if(start===-1)return;
    set('door',start);set('block',block(start));set('hold',start);set('clue',0);
    Court.turn('2','#ksLineLive');
  };
  // A pressing is a photograph of the exchange at the time it was cut.
  function lineup(mask){
    return calls.flatMap((_,i)=>{
      const n=i+1,mate=rooms[n].mate;
      return mask&rooms[n].bit?[{n,mate,a:number(n),b:number(mate)}]:[];
    });
  }
  Court.phone={connected,total,lineup};
  function face(n,muted=false){
    const skin=['#fcbe81','#cb7949','#f9d1a5','#aa5e42','#e2a56d','#faac83'][n%6];
    const hair=['#613c47','#301e35','#fdc35f','#984738','#e8caba','#613343','#29283e'][n%7];
    const cloth=['#ff8b67','#6dcabd','#e4c04c','#a885d6','#f77189'][block(n)];
    const ink='#212036';
    const b=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
    const bands=Array.from({length:6},(_,i)=>b(0,2+i*5,32,1,'#ddf5d529')).join('');
    const whiskers=n===13?b(3,3,7,9,hair)+b(21,3,7,9,hair)+b(5,5,3,4,cloth)+b(23,5,3,4,cloth):
      n%5===1?b(7,1,18,6,cloth)+b(4,6,25,2,ink):n%5===2?b(2,7,8,7,hair)+b(23,7,7,7,hair):'';
    const frames=n%3===0?b(7,11,8,6,ink)+b(17,11,8,6,ink)+b(15,13,2,1,ink)+b(8,12,6,4,'#e6efb8')+b(18,12,6,4,'#e6efb8'):'';
    const smile=n%2?b(13,19,6,1,ink)+b(12,18,1,1,ink)+b(19,18,1,1,ink):b(14,18,4,2,ink)+b(15,19,2,1,cloth);
    let art=b(0,0,32,32,muted?'#142d35':['#725c87','#44678c','#824457','#395c56'][n%4]);
    if(muted)art+=b(8,7,16,14,'#223b3d')+b(6,23,20,9,'#223b3d')+b(4,14,24,3,'#e05e58');
    else art+=b(6,4,20,18+n%6,hair)+b(9,2,14,3,hair)+b(9,6,14,17,skin)+b(7,10,18,10,skin)+b(12,21,8,5,skin)+
      b(6,6,8+n%6,3,hair)+b(10,4,15,3,hair)+b(7,7,3,4,hair)+b(22,6,4,4,hair)+whiskers+
      b(4,27,24,5,cloth)+b(8,24,16,7,cloth)+b(13,24,6,2,skin)+b(15,26,2,6,'#ffe9a8')+frames+
      b(10,13,2,3,ink)+b(20,13,2,3,ink)+smile+b(4,12,2,7,ink)+b(5,18,2,4,ink)+b(6,21,5,2,ink);
    return `<svg class="klPhoneFace" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">${art+bands}</svg>`;
  }
  function panel(){
    const n=get('door'),r=rooms[n],h=held(),t=time(),printed=connected(n),vacant=t===2&&!printed;
    let body='',controls='';
    if(!n){
      body='<b>Night operator</b><p>Can you get two neighbors talking after the line goes dead? Start with 06. She’s been calling all night.</p>';
      controls=t===2?act('kcSkipTo','Wind back to 23:59','0'):act('kcCall','Call 06','6');
    }else if(printed){
      const other=r.mate;
      body=`<b>PATCHED &nbsp; ${tile(n)} ↔ ${tile(other)}</b>
        <div class="klFaces">${face(n)}<span>✦<br>····</span>${face(other)}</div>
        <p>${r.ending}</p>${L(r.href,'Follow their link »')}`;
      if(!h&&total()<30)controls=act('kcBeginCall','Fetch another caller from 23:59');
    }else{
      body=`<div class="klLineWho">${face(n,vacant)}<b>${nick(n)}<br><small>${vacant?'LISTED VACANT':t?'LINE OPEN':'CALLING'}</small></b></div>
        <p>${vacant?'“This flat has been empty since March. Please do not wait for a reply.”':'“'+r.says+'”'}</p>`;
      if(!h)controls=t===2?act('kcSkipTo','Hear the original · 23:59','0'):act('kcHold','Hold this line');
    }
    let holdText='';
    if(h){
      const target=rooms[h].mate,clue=get('clue');
      holdText=`<div class="klOnHold"><b>HELD • ${number(h)}</b><p>${rooms[h].says}</p>
        ${t!==2?'Keep holding and jump to 00:01.':`Find the other half of the conversation. Look in <b>${blockName(block(target))}</b>.
          ${clue===2?' The loose wire runs to '+number(target)+'.':n!==h&&!printed?' Wrong connection. The first call is still held.':''}`}</div>`;
      controls=(t!==2?act('kcSkipTo','Keep holding → 00:01','2'):clue<2?
        act('kcTrace',clue?'Trace exact wire':'Show their building'):act('kcCall','Patch in '+tile(target),target))+act('kcHold','Release');
    }
    return `<aside class="klPhonePanel" id="ksLineLive" tabindex="-1">
      <div class="klLineScreen" role="status">${!h||n!==h?body:''}${holdText}</div>
      <div class="klLineTools">${controls}${n?act('kcChirp','♫ Hear chime',n):''}</div>
      ${printed&&!h?`<small>${L('kcHub@2','See their windows »')} &nbsp; ${L('radio','Hear them on WAKE »')}</small>`:''}
    </aside>`;
  }
  // An optional two-part chime echoes across both apartments after a patch.
  actions.kcChirp=(v,el)=>{
    if(el.dataset.playing){stopClip();return}
    const n=Number(v);
    if(!rooms[n]||!audioReady())return;
    stopMusic();stopClip();clipBus=bus();
    const voices=connected(n)?[n,rooms[n].mate]:[n];
    const intervals=[0,2,5,7,9,12];
    voices.forEach((room,i)=>{
      const start=context.currentTime+.03+i*.7;
      const base=55+intervals[block(room)];
      [0,intervals[room%6],intervals[Math.floor(room/6)%6]].forEach((pitch,j)=>{
        note(clipBus,base+pitch,start+j*.18,.75,.19,j===1?'triangle':'sine');
        note(clipBus,base+pitch+12,start+j*.18,.4,.045);
      });
    });
    el.dataset.playing=el.textContent;el.textContent='■ Stop';clipTimer=setTimeout(stopClip,voices.length*700+500);
  };
  function render(){
    const selected=get('block'),h=held(),focus=get('door'),t=time(),pairs=total();
    const cabinets=people.map((_,i)=>button('kcBank',blockName(i)+'<small>'+tile(1+12*i)+'–'+tile(12+12*i)+'</small>',i,selected===i)).join('');
    const bells=Array.from({length:12},(_,i)=>{
      const n=1+i+12*selected;
      const mode=connected(n)?'patched':h===n?'held':t===2?'dark':'live';
      return button('kcCall','<span aria-hidden="true"></span><b>'+tile(n)+'</b><i>'+rooms[n].name+'</i>',n,focus===n,
        `class="klBell ${mode}${h&&get('clue')===2&&rooms[h].mate===n?' traced':''}" aria-label="Call ${number(n)}, ${mode}"`);
    }).join('');
    return `${bar()}<article class="klPhone">
      <header><span>SHOALNET • RESIDENTS’ EXCHANGE</span><h1>Stay on the line</h1>
        <div class="klMeter" aria-label="${pairs*2} of 60 lines restored"><b>${tile(pairs*2)}/60</b> patched</div></header>
      <div class="klOperator">${pairs===30?'All sixty flats are talking. The survey office is asking us to please keep the noise down.':
        h?'Keep the first voice on hold while you look for the other end.':t===2?'The recorded message plays over every unpatched line. Change the clock to get a person.':
        'Call any flat. Hold their voice across midnight, then find the other half of the conversation.'}</div>
      <nav class="klWings" aria-label="Choose a building">${cabinets}</nav>
      <div class="klCalls"><div class="klRack" role="group" aria-label="${blockName(selected)}">${bells}</div>${panel()}</div>
      <form class="klLookup" id="kcPhoneFind">
        <label for="klWho">Directory</label><input id="klWho" name="who" maxlength="60" placeholder="Name, flat or keyword…" autocomplete="off" required>
        <button type="submit">Look up</button>
        <div id="klFound" role="status" tabindex="-1"></div>
      </form>
      <footer>${L('kcHub','Return to Kite Court')} · ${L(people[selected][1],'Visit '+blockName(selected))} · ${L('kcPlate','Survey 61')}
       ${pairs?' · '+L('radio','Cut a record on WAKE'):''}
       <span>${clocks[t]} ◇ ${pairs} / 30 conversations</span></footer>
    </article>`;
  }
  page('kcLines','exchange.shoalnet.net/kite/','Stay on the line • 60 little windows','kcLines',render,
    {lookup:regional,tags:'Kite Court intercom operators call neighbors hold telephone directory 61 '+
      cards.map(({n,words})=>tile(n)+' '+n+' '+words.join(' ')).join(' ')});
})();

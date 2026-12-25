'use strict';
const stations={
 884:['Merrow weather','Clear at the north pier. Poor visibility below the viaduct. All unlit boats should carry a bell.'],
 912:['Cable House · Music exchange','“This next one is for the person upstairs practising the cello. Your floor is my ceiling, and your F sharp has really come on.”'],
 963:['Washhouse Six','“Desk four C? I can hear you breathing. Before I say any more, what did we paint on Mum’s boat? Just the name.”'],
 1018:['Night ferry','“One last crossing tonight. We have room. If you have to choose between a bag and a person, bring the person.”'],
 1047:['Office of Habitation','No human activity has been detected in Reach Six. If you are receiving this message in Reach Six, please disregard it.']
};
const ENDINGS={
 ferry:{
  title:'Call the night ferry',cost:'Iona takes all 43 across in the dark. Nobody is enrolled. The street will be flooded.',
  name:'A light on the water',img:'landing',stamp:'PASSAGE CONFIRMED',
  prose:`Nell strikes her one dry match in the washhouse window. Iona answers by turning the cabin lamp off and on.

At the north pier a child steps ashore carrying a kitchen drawer. Then forty-two more people. Nobody asks them to speak.

At 19:12 the water reaches the hooks with the birds on them. At 19:13 the Office certifies that nobody has lost a home.`,
  reply:'She’s here. She ate the noodles cold, standing up, with her coat still on. We have forty-three people to find beds for.',
  subject:'Found on the night boat',from:'Iona Pell',letter:`A wooden bird, a set of keys and a small sock with a paper label that says LEFT.

We’ve got beds at the tram hall for tonight. Nell has the wheelhouse. I put a second hook in for her.

I don’t know what to do with the keys.`},
 public:{
  title:'Open the public band',cost:'A live chorus stops the rise. The city will keep every voiceprint, including the seven who hid theirs.',
  name:'Forty-three, on the record',img:'drying',stamp:'RELEASE CANCELLED',
  prose:`“Say what you want,” Nell tells the room. “It doesn’t have to be your name.”

Someone says the recipe for dumplings. A little boy says he needs the toilet. A baby takes a breath that sounds, for half a second, like the beginning of a song.

The gate stops. Every hook in the washhouse gets an address. By supper, seven letters from old creditors are waiting under the door.`,
  reply:'She’s home. There are people dancing on the stair. Someone just asked us how to change the sound of their voice.',
  subject:'Welcome back, resident',from:'Office of Habitation',letter:`We are pleased to have heard from you. Forty-three residents have been located in Reach Six. Water service is restored immediately.

Your new voice address is valid in every participating clinic, school, shop and transit hall.

If you believe this registration was made in error, please state your full name at any public kiosk.`},
 seal:{
  title:'File under Article 8',cost:'The court holds the gate and strips identities from the evidence. Nell gives up her flat until judgment.',
  name:'A house held open',img:'basin',stamp:'SEALED BY THE WATER COURT',
  prose:`The clerk plays the recording into a room with no speakers. A line appears on the public docket. “Inhabited.” Nothing else.

The gate stays shut. Nobody has to give a name. In flat 4C the key turns once, by itself, and the lease passes to the court.

Milo takes the lower hook off the wall. He screws it to the side of his workbench so Nell has somewhere to put her coat while she waits.`,
  reply:'She’s sleeping in my shop, between two cellos. Our street’s still dry. She wants to know if Pip is all right.',
  subject:'One item released from escrow',from:'Water Court · Counter 2',letter:`The desk in flat 4C will remain in our custody until the hearing. The desk assistant has asked to be classified as a personal effect.

We have no procedure for a personal effect applying on its own behalf.

The clerk has put the assistant in a small box with air holes. Please collect before five.`},
 watch:{
  title:'Put the street on watch',cost:'Four households hold the flood stop until seven. Nobody is enrolled. The Office gets the four addresses. At dawn the street has no legal protection.',
  name:'Until someone takes your hand',img:'basin',stamp:'07:00   /   FIRST LIGHT',
  prose:`The first hand goes down. Somewhere under the water, a wheel the size of a house stops turning.

At each change a second hand presses down before the first can let go. For a few seconds two people sit in different rooms, holding the same weight.

At seven the clerk finds a queue outside. He has forty-three people to see, four addresses to report and no form for a street that has kept itself dry.

Behind him, somebody has set a kitchen chair down at the key.`,
  reply:'She’s asleep with her cheek on the table. I’m meant to wake her at nine to do absolutely nothing. Is it all right if I let her sleep?',
  subject:'You can let go',from:'Flat 4B · hand delivery',date:'23 Oct · 07:00',
  letter:`Nell,

I can take another turn while they see you at the counter. I’ve got the buzzer you put by my chair. That leaves my other hand free for the paper.

Please note that my front door is on the inspection list now. If a man comes asking where I live, you may tell him he’s standing in front of it.

The baker’s coming round at eight.

I have never before had an appointment for breakfast.`}
};
const topics=[
 ['What happened at noon?','“They cut the uplink. I heard thirty-six people answer. Then the kiosk thanked us for leaving. I’d spent eleven years making those microphones work.”'],
 ['Why are you still there?','“I carried my voice address down here to test the spare. The cut took me off the roll too. Milo’s flat key still works, but he can’t buzz a dead person.”'],
 ['What do the families want?','“Seven came here so nobody could follow them. The others don’t want to lose their homes. They asked me to try the court first. If that fails, there’s the boat or the open band.”'],
 ['Can I put your flat in escrow?','“Yes. I know what that costs. The day they made one empty room worth more than a whole street, it stopped being my decision alone.”'],
 ['Could we keep watch ourselves?','“There’s a brass stop on each house bell. Our call could put the load on those keys. If one hand lets go before the next takes over, the gate moves. The Office will get a list of the doors that helped us. Ask both neighbours before you promise anything.”']
];
const canSeal=()=>S.signal.witness&&seen('appeal');
const canWatch=()=>houseComplete()&&!!S.views.house?.solved?.watch;
const callReady=id=>Object.hasOwn(ENDINGS,id)&&(id!=='seal'||canSeal())&&(id!=='watch'||canWatch());
const frequency=f=>(f/10).toFixed(1);
function signalTabs(){
 const t=S.signal;
 return `<div class="sig-tabs">${[['dial','Radio'],['witness','Witness'],...(t.route?[['call','Nell']]:[])].map(([key,title])=>button('channel',key,title+(key==='witness'&&t.witness||key==='dial'&&t.family?' ✓':''),'sig-tab '+(t.tab===key?'on':''))).join('')}
 ${iconButton('open','house','house','Open Housephone','brass-phone',18)}${iconButton('hint','','help','Ask Pip for a hint')}</div>`;
}
function tuner(){
 const s=S.signal,f=s.freq;
 return `<div class="tuner"><div class="dial-display">
 <div class="between"><span><i class="led"></i>LOCAL FM</span><span id="strength"></span></div>
 <div class="mhz"><input aria-label="Frequency in MHz" id="mhz" value="${frequency(f)}" maxlength="5" inputmode="decimal" autocomplete="off"><span>MHz</span></div>
 <div class="tuning-scale"><div class="scale-face">${Array.from({length:41},(_,i)=>'<i'+(i%4===0?' class="long"':'')+'></i>').join('')}</div>
 <input id="tune" aria-label="Radio tuning" type="range" min="875" max="1080" step="1" value="${f}"></div>
 <div class="between scale-ends"><span>87.5</span><span>92</span><span>98</span><span>103</span><span>108</span></div>
 </div><div class="radio-controls">${button('step-freq','-1','− 0.1','hard-key')}${button('scan','',ico('signal',17)+' Scan','hard-key scan')}${button('step-freq','1','+ 0.1','hard-key')}</div></div>
 <section id="broadcast" class="transmission" aria-live="polite">${broadcast()}</section>`;
}
function broadcast(){
 const s=S.signal,pair=stations[s.freq];
 if(!pair)return `<h3>Between stations</h3><p>Enter a frequency, drag the dial or scan for a signal. Nell kept a list of house bands in Notes.</p><div class="ref-links">${fileLink('last')}${fileLink('bands')}</div>`;
 return `<div class="between"><h3>${pair[0]}</h3>${button('ident',s.freq,ico('wave',16)+' Call sign','micro')}</div><div class="call-caption" role="status"></div><p>${pair[1]}</p>${s.freq!==963?'':s.family?button('channel','call','Return to Nell','primary'):`
 <div class="answer-row"><input id="answer" aria-label="Name on the boat" maxlength="64" autocomplete="off" placeholder="Name on the boat" value="${esc(s.answer||'')}">${button('answer','','Answer','primary')}</div>
 <div class="form-note" id="signal-note">${esc(s.reply||'')}</div>`}`;
}
function tuneTo(f,feedback=true){
 const s=S.signal;if(s.freq!==f)stopIdent();s.freq=clamp(Math.round(f),875,1080);
 const input=$('#mhz');if(!input)return;
 input.value=frequency(s.freq);$('#tune').value=s.freq;$('#broadcast').innerHTML=broadcast();
 $('#strength').textContent=stations[s.freq]?'ON AIR':'SEEK';
 $('.dial-display').classList.toggle('locked',!!stations[s.freq]);
 $('#tune').setAttribute('aria-valuetext',frequency(s.freq)+' MHz');
 if(feedback)soundCue(stations[s.freq]?'send':'tune');save();
}
function witness(){
 const s=S.signal;
 if(s.witness)return `<div class="transmission"><div class="eyebrow">Sealed locally · Witness 06</div><h2>Occupancy confirmed</h2><p>Your two records opened a private line to Nell. No evidence has gone public.</p><div class="ref-links">${fileLink(s.line)}${fileLink(s.life)}</div><p>${seen('appeal')?'You have the court instructions for an Article 8 filing.':'Ren mentioned a way to keep voices off the public band. Check the letters page.'}</p>${button('channel','call','Talk to Nell','primary')}</div>`;
 const available=uniq([...S.pins,...S.seen]).map(byId).filter(Boolean);
 function select(field,label,items){
 return `<label class="evidence-field">${label}<select aria-label="${label}" data-proof="${field}"><option value="">${field==='site'?'Choose a site…':'Choose a record you’ve opened…'}</option>${items.map(([id,text])=>`<option value="${esc(id)}" ${id===s[field]?'selected':''}>${esc(text)}</option>`).join('')}</select></label>`;
 }
 const entries=available.filter(r=>!r.mine).map(r=>[r.id,(kept(r.id)?'★ ':'')+recordTitle(r)+' · '+r.date]);
 return `<div class="evidence"><h2>Request a welfare check</h2><p>Open two records anywhere on this desk to use them here. A matching pair will connect a private line, even without the radio.</p>
 ${select('site','Building',[['hall','Upper tram hall'],['wash','Washhouse Six'],['pier','North pier'],['house','Cable House']])}
 ${select('line','Proof the city cut the voice line',entries)}
 ${select('life','Sound or photograph of people there after noon',entries)}
 <div class="between witness-footer" style="flex-wrap:wrap">${button('open','trace','Compare dates','soft')}${button('record','ren','Ask Ren','soft')}${button('witness','','Check evidence','primary')}</div>
 <div role="status" id="signal-note" class="form-note">${esc(s.notice||'')}</div>
 </div>`;
}
function littleThings(){
 const available=Object.keys(threads).filter(id=>openFavours(id).length);
 if(!available.length)return '';
 return '<div class="more-hands"><span class="eyebrow">People who can help</span><p>Your discoveries opened a new reply. You can still ask a favour before the call.</p><div class="ref-links">'+available.map(k=>fileLink(k)).join('')+'</div></div>';
}
function callTopics(s){
 const rows=topics.slice();
 if(houseComplete()){
  rows[4]=[rows[4][0],canWatch()?
   '“I’ve got my slip. Four in the morning. That gives me time to sleep and still have the eggs on at seven. The room’s agreed. Tell 4B I’ll be listening when his hand goes down.”':
   '“The baker, Milo and 4B all said yes. So did everyone here. We’ll take the risk. But we need to see how to get through the night before you send that call.”'];
 }
 // Keep topic positions stable if an extra record is opened mid-conversation.
 if(s.house)rows[5]=['Could you tell who was calling?','“Pip can’t quite knock twice without a third little sound. It’s the other foot coming down. I’d know him from the bottom of the sea.”'];
 if(seen('bellMargin'))rows[6]=['Why did the door stop listening?','“Every time they disconnect a block, the door timers lose their adjustments. You have to tell the Office why you need longer. The form asks for your doctor’s address. I used to go round with my screwdriver instead.”'];
 if(KitchenLine.ready())rows[7]=['Did you see the kitchen light?','“I saw the ferry turn its head. I used to think the whole boat was looking for me. I know it’s only Iona. That’s actually better.”'];
 return rows.map(([q,a],i)=>{
  const open=s.topics.includes(i);
  return button('topic',String(i),`<b>${esc(q)}</b>${ico(open?'down':'right',16)}${open?'<span>'+esc(a)+'</span>':''}`,'question','aria-expanded="'+open+'"')+
    (i===4&&open?button('house-next','',houseComplete()?'Open night watch':'Follow the house bells','soft'):'');
 }).join('');
}
function talk(){
 const s=S.signal;
 const lines=[s.house&&'Housephone',s.family&&'House band',s.witness&&'Witness line'].filter(Boolean);
 const hello=s.house?'“Pip? Put whoever’s at my desk on, please. Yes, I can hear you. All forty-three of us can. There’s one call left. Will you help us decide where to send it?”':'“You found us. There are forty-three of us up here. We have one outgoing call from that desk. Can you help us make it count?”';
 return `<div class="live"><div class="live-id">${avatar('nell',49)}<div><h2>Nell Vey</h2><span>Washhouse Six · ${lines.join(' · ')}</span></div><i class="led"></i></div>
 <div class="dispatch">${hello}</div>
 ${callTopics(s)}
 <div class="dispatch-actions">${button('channel','choose','Review the calls '+ico('next',16),'primary')}${button('record','kit','Check in with Milo','soft')}</div>${littleThings()}</div>`;
}
function chooseCall(){
 return `<div class="live"><div class="eyebrow">One outbound call remaining</div><h2>Who gets to hear them?</h2>
 ${KitchenLine.caption()}
 ${Object.entries(ENDINGS).map(([id,e])=>id==='watch'&&!canWatch()?watchInvitation():id==='seal'&&!canSeal()?`
 <div class="option-box blocked"><strong>A sealed appeal</strong>
 <p>${!S.signal.witness?'The court will need a confirmed Witness packet.':'Find the rule for an anonymous appeal in the Basin Post’s letters page.'}</p>
 ${!S.signal.witness?button('channel','witness','Open Witness','soft'):button('open','news','Open Basin Post','soft')}</div>`:
 button('confirm-call',id,'<div><strong>'+e.title+'</strong><p>'+e.cost+'</p></div>'+ico('right',22),'option-box')).join('')}
 ${button('channel','call',ico('left',16)+' Ask Nell','soft')}${littleThings()}</div>`;
}
function epilogue(){
 const s=S.signal,e=ENDINGS[s.ending];
 const callbacks=uniq([...favours.filter(f=>S.replies.includes('f-'+f.id)).map(f=>f.who),...(KitchenLine.mail()?['iona']:[])]).filter(id=>id!=='kit');
 const artwork=s.ending==='watch'?HouseView.draw({ending:'watch',slot:'morning',answered:true}):'';
 return `<div class="after"><div class="after-image ${artwork?'hv-morning':''}" style="background-image:url(assets/${e.img}.webp)">${artwork}<span>${e.stamp}</span><h2>${e.name}</h2></div>
 <div class="after-text"><div class="prose">${esc(e.prose)}</div>
 ${KitchenLine.mail()?'<div class="hv-letter"><small>Iona · '+esc(KitchenLine.summary())+'</small><p>'+esc(KitchenLine.mail())+'</p></div>':''}
 <div class="ref-links">${fileLink('epilogue')}${fileLink('kit')}${callbacks.map(id=>fileLink(id)).join('')}${fileLink('pip')}${HouseAfter.link()}</div>
 <div class="dispatch-actions">${button('min','signal','Stay at the desk','primary')}${button('rewind','','Revisit the choice','soft')}</div></div></div>`;
}
renderers.signal=()=>{
 const s=S.signal;
 if(s.ending)return '<div class="scroll" data-scroll>'+epilogue()+'</div>';
 if(!s.route&&!['dial','witness'].includes(s.tab))s.tab='dial';
 if(s.tab==='dial')queueMicrotask(()=>{if($('#mhz'))tuneTo(S.signal.freq,false)});
 return `<div class="sig-app">${signalTabs()}<div class="scroll sig-page" data-scroll>${waitingLine()}${({dial:tuner,witness,call:talk,choose:chooseCall})[s.tab]()}</div></div>`;
};
function setChannel(id){
 stopIdent();S.signal.tab=id;openApp('signal');
}
function connectVia(route){
 const s=S.signal;
 s[route]=true;s.route=s.route||route;s.reply='';s.notice='';S.elapsed=Math.max(9*60,S.elapsed);paintClock();
 setChannel('call');refresh('messages');soundCue('found');showPipActivity();
 if(route==='house')refresh('house');
 if(route==='witness'){refresh('trace');refresh('files');refresh('wave')}
}
function respond(text){
 const note=$('#signal-note');if(note)note.textContent=text;
 save();
}
function finalCall(id){
 const s=S.signal,e=ENDINGS[id];
 if(!s.route||s.ending||!callReady(id))return;
 s.ending=id;
 S.notes.unshift({app:'mail',id:'epilogue',title:e.subject,by:e.from,date:e.date||'22 Oct · 19:20',body:e.letter,unread:true,links:['signal','kit',...(id==='watch'?['dayoff','house']:[])]});
 S.elapsed=(id==='watch'?738:38)*60;view('messages').reply=false;view('pip').page='';
 if(id==='watch'&&!view('calendar').id)view('calendar').day=23;
 paintClock();stopAudio();soundCue('end');openApp('signal');
 for(const app of ['messages','mail','pip','house','calendar','files','photos','wave','trace'])refresh(app);
 save();
}
Object.assign(actions,{
 channel:setChannel,
 ident(id){playIdent(Number(id))},
 'step-freq'(by){tuneTo(S.signal.freq+Number(by))},
 scan(){tuneTo(Number(Object.keys(stations).find(k=>+k>S.signal.freq)||884))},
 answer(){
 const s=S.signal,str=normalize($('#answer').value).replace(/^(the |mv |ss )/,'').replace(/\./g,'').trim();
 if(str==='marigold'||str==='mari gold'){connectVia('family');return}
 s.reply=str?'“That’s not what she called it. Find a picture from the marina. April, I think.”':'The radio is waiting for a name.';respond(s.reply)
 },
 witness(){
 const s=S.signal;
 if(!s.site||!s.line||!s.life)s.notice='Choose a building and two records. Look in Ren’s messages if you need a lead.';
 else if(s.site!=='wash')s.notice='Wrong building. Listen for the hoist bells in the last relay.';
 else if(byId(s.line)?.proof!=='cut')s.notice='This doesn’t certify a cut before noon. Look for an official order, signed log or staff statement.';
 else if(byId(s.life)?.proof!=='life')s.notice='The recording or photo must place people inside the building after noon on 22 October.';
 else {connectVia('witness');return}
 respond(s.notice);
 },
 topic(i,el){
  const t=S.signal.topics,n=Number(i),keyboard=el?.matches(':focus-visible');
  if(t.includes(n))t.splice(t.indexOf(n),1);else t.push(n);
  refresh('signal');save();
  const next=$(`[data-do="topic"][data-arg="${n}"]`,winEl('signal'));
  if(keyboard)next?.focus({preventScroll:true});
  if(t.includes(n))next?.scrollIntoView({block:'nearest'});
 },
 'confirm-call'(id){
 if(S.signal.ending||!S.signal.route||!callReady(id))return;
 const e=ENDINGS[id];
 modal(e.title+'?',`<p>${esc(e.cost)}</p>${KitchenLine.summary()?'<p class="hp-annotation">On the pilot boat · '+esc(KitchenLine.summary())+'</p>':''}<p style="margin-top:12px">This is the last transmission. You can revisit this choice afterward.</p>`,button('dismiss','','Go back','soft')+button('final-call',id,'Transmit','primary'))
 },
 'final-call':finalCall,
 rewind(){confirmChoice('Return to the open line?','The last call and its replies will be undone. Everything you discovered stays with you.','rewind-now','Revisit choice')},
 'rewind-now'(){
 delete S.signal.afterKey;delete S.signal.afterPreview;
 S.notes=S.notes.filter(r=>r.id!=='epilogue');S.seen=S.seen.filter(id=>id!=='epilogue');S.pins=S.pins.filter(id=>id!=='epilogue');
 if(view('mail').id==='epilogue')view('mail').id=null;
 if(S.signal.ending==='watch'&&!view('calendar').id&&view('calendar').day===23)view('calendar').day=22;
 S.signal.ending='';S.signal.tab='choose';S.elapsed=9*60;launch();openApp('signal');
 }
});
document.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='tune')tuneTo(Number(el.value),false);
 if(el.id==='answer'){S.signal.answer=el.value;save()}
 if(el.dataset.proof){S.signal[el.dataset.proof]=el.value;S.signal.notice='';respond('')}
});
document.addEventListener('change',e=>{
 if(e.target.id==='mhz'){
 const n=Number(e.target.value.replace(',','.'));
 tuneTo(Number.isFinite(n)&&n>=87.5&&n<=108?Math.round(n*10):S.signal.freq);
 }
 if(e.target.id==='tune')tuneTo(+e.target.value);
});
document.addEventListener('keydown',e=>{
 const id=e.target.id;
 if(id==='answer'&&e.key==='Enter'){e.preventDefault();actions.answer()}
 if(id==='mhz'){
 if(e.key==='Enter'){e.preventDefault();e.target.blur()}
 if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();tuneTo(S.signal.freq+(e.key==='ArrowUp'?1:-1))}
 }
});

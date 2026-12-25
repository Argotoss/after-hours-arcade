'use strict';
const hints={
 window:[['From my end of the kitchen I can see the ferry, if somebody’s moved the flour. Try the kitchen window in the Housephone.','sill'],['Nell always let Iona know she was home. Look at the night ferry photo and the one Nell took from my height.','landing'],['Once Milo is inside, slide the tin aside. Pull the cord twice and signal the boat. An envelope is optional. It can go even if the ferry stays put.','house']],
 hook:[['There was a little hiding place in the front hall. The hook that the landlord couldn’t explain was very important.','flat'],['Remember whose coat used to hang there. Look inside the envelope Milo found at the door.','letter'],['In the call book, read “Inside the lower hook”. Try the lower hook, turn the fish and take the marble. Then ask Iona at the kitchen window.','house']],
 envelope:[['The little pilot boat is leaving whichever way the vote goes. You can tuck one small thing in the envelope.','house'],['The hook hides something you can send to Milo. Read the slip from each neighbour for other choices. My view from the counter needs two photographs.','flat'],['Open both “From the kitchen” and “The last boat home”. At the kitchen window choose my print, or any of the other things you’ve found. Change your mind any time before you transmit.','landing']],
 watch:[['Four people have offered their hands. Someone has to be there to take the weight at each change. The times on the slips are local.','house'],['The neighbour goes to bed at the evening tram. Milo takes over. The baker needs both hands at four in the morning.','heron'],['4B at 19:00, Milo at 21:00, the baker at 00:00 and Nell at 04:00. Review the call before sending.','house']],
 door:[['The little brass handset in Milo’s chat opens the Housephone. Somebody is already waiting at the door.','house'],['His hands are full. I learned to recognise that knock at supper time. Copy the marks along the top row.','supper'],['At the front door, knock twice, ring once and press Send. Try 4B or the bakery next.','house']],
 four:[['The buzzer in 4B cuts out before he can get there. Nell timed the walk once. We can put it right.','house'],['Open the service timer. A dry run compares the cam to my memory. The two peaks should meet.','house'],['Set 83 seconds and run it. Put the marks on the line and press Send. Ring, knock, knock.','house']],
 bakery:[['Nell insisted on an extra bag for her loaf. Find the bag that went back down to the rider.','bread'],['There was a fried egg inside. Open the slip and turn the little end-piece bag. Match the bicycle wheels.','bakery'],['Choose line 3. Put the marks on the line and press Send. Knock, ring, ring.','house']],
 brass:[['Either neighbour can send you the five marks. Follow their path down to Washhouse Six.','house'],['When we called the laundry, Nell turned the strip over first. Start on the right, like her backwards G.','boat'],['At Washhouse Six send knock, ring, knock, knock, ring. Then speak to Nell.','house']],
 hands:[['Both neighbours have to take a turn if the street is going to stay dry all night. The call book can take you back to either door.','house'],['Try the service timer in 4B and the delivery slip at Cinder Mill. Put each set of marks on the line and press Send.','house'],['Once all four places have answered, check the brass strip under the Housephone.','house']],
 start:[['Milo’s holding two bowls of noodles outside. I think he wants you to hear what came over the relay.','kit'],['The orange play button opens a recording. You can read every word without sound.','last']],
 radio:[['There’s a clue in the first two sounds. I know Nell made a little lesson out of the local bells.','tone'],['Two falling bells mean Washhouse Six. Nell wrote the house bands down in Notes.','bands'],['Open Signal. Type 96.3 over the big number and press Enter. You can also use Scan.','signal']],
 boat:[['Nell thinks she’s speaking to Milo. It’s a question he’d know, from when they were little.','kit'],['They repainted a boat at the marina in April. Look closely at its side.','boat'],['Tell the radio “Marigold”. I’ll let you spell the G the usual way.','signal']],
 witness:[['You need a record of what went wrong with the city’s listening equipment, then proof that people were there after noon.','ren'],['Ren’s signed mail can prove the cut. For the other half, try the camera roll or the floor recorder.','relay'],['In Witness choose Washhouse Six, “Re: leave six out of it”, then “Sound check, room tone”. Open both records first.','count']],
 call:[['Ask Nell what the families want. Nobody else can make this call from here.','signal'],['If both calls cost too much, look up the letters page. A court clerk has done this before.','appeal'],['The sealed call needs a confirmed Witness packet and the article you’ve just read. You can open Witness even after finding Nell by radio.','signal']],
 done:[['I’ve kept the last moment before your call in Signal. You can go back if you want to hear how it might have been.','signal']]
};
const answers={
 nell:['Tell me about Nell.','She fixed the city’s listening posts. She once took a train three stops past her own because the woman behind her was humming the end of a tune she’d forgotten.','letter'],
 me:['Who am I?','A clearance technician. The Office handed you the last working desk in Reach Six. Leaving it open gives us time to find Nell. Take all you need.','offer'],
 pip:['What are you?','A domestic assistant. My feet are the exact size of two sugar cubes. Nell measured. I can find things on this desk, and remember some of what happened around it.','flat'],
 roll:['Why did the city count her out?','The noon roll listens for people. If it hears nothing, you lose your address. The Office calls that civil death. It can happen while you’re making tea.','roll'],
 family:['Can I ask Milo?','Yes. In Messages, open his conversation and press Reply. He often tells a story in two parts. The useful bit is usually the second.','kit'],
 file:['How do I keep clues?','A bookmark puts a record in Files → Saved. Witness can also use anything you’ve opened, even if it came from Trash.','files'],
 iona:['Who is Iona?','Nell knows the rhythm of her ferry engine by heart. Once, when it missed a beat, she went running down to the pier in her slippers.','landing'],
 search:['How can I find something?','Press / or use the magnifying glass in the top bar. I can search through the words inside a document, even the ones in Trash.','files']
};
function nextHint(){
 const s=S.signal;
 if(s.ending)return 'done';
 const active=S.wins.findLast(w=>!w.min&&w.id!=='pip');
 if(active?.id==='files'&&view('files').id==='bellBook')return HouseHook.taken()?'window':'hook';
 if(active?.id==='house')return houseHint();
 if(s.tab==='witness'&&!s.witness)return 'witness';
 if(s.route)return 'call';
 if(s.freq===963)return 'boat';
 return seen('last')||seen('bands')?'radio':'start';
}
function houseHint(){
 if(S.signal.ending)return 'done';
 if(!houseAnswered('door'))return 'door';
 const h=houseState();
 if(h.page==='window')return KitchenLine.ready()?'envelope':'window';
 if(houseAnswered('wash')&&!houseComplete())return h.station==='four'&&!houseAnswered('four')?'four':h.station==='bakery'&&!houseAnswered('bakery')?'bakery':'hands';
 if(houseComplete())return h.solved.watch?'call':'watch';
 if(h.station==='bakery'&&!houseAnswered('bakery'))return 'bakery';
 if(h.station==='four'&&!houseAnswered('four'))return 'four';
 return houseOpen('wash')?'brass':'four';
}
function availableMemories(){
 return MEMORIES.filter(m=>m.requires.every(seen)).sort((a,b)=>b.requires.length-a.requires.length);
}
function discover(id){return availableMemories().filter(m=>m.requires.includes(id))}
function pipRead(id){return (S.remembered||[]).includes(id)}
function memoryCard(id){
 const found=discover(id);
 return found.map(m=>button('memory',m.id,obj('pip',37)+'<span><small>Pip remembers</small><b>'+esc(m.title)+'</b></span>'+ico('right',16),'memory-card')).join('')+
 (KEEPSAKE.required.includes(id)?button('keepsake','',obj('pip',37)+'<span><small>A little applause</small><b>'+KEEPSAKE.topic+'</b></span>'+ico('right',16),'memory-card'):'');
}
function showPipActivity(id){
 const next=discover(id||S.seen[0]).find(m=>!pipRead(m.id));
 const buddy=$('#buddy');if(!buddy)return;
 $('.pip-mark',buddy)?.remove();
 if(next)buddy.insertAdjacentHTML('beforeend',button('memory',next.id,'<span>Pip remembers</span>'+esc(next.title),'pip-mark'));
 if(getWin('pip'))refresh('pip')
}
function pipSays(text,buttons=''){
 return `<div class="pip-says">${esc(text)}</div>${buttons?`<div class="pip-actions">${buttons}</div>`:''}`;
}
const pipBtn=(action,arg,txt)=>button(action,arg,esc(txt)+ico('right',14),'pip-choice');
const askLink=id=>fileLink(id,'pip-link');
function pipHome(){
 const memories=availableMemories(),m=memories.find(x=>!pipRead(x.id));
 const top=S.signal.ending?PIP_ENDINGS[S.signal.ending]:S.signal.route?'You got through. She always taps the microphone twice before she speaks. I heard both of them.':seen('last')?'I heard her, too. Nell always said you could find your way around this city with your eyes shut.':'Hello. I’m Pip. Nell left me here to help. I’d start with Milo’s voice message. Take your time. The gate can’t move while the desk is open.';
 return pipSays(HouseAfter.result()?.pip||top)+`<div class="pip-main">${button('hint','','A gentle hint','primary')}${button('memories','','Memories · '+memories.length,'soft')}</div>
 ${HouseAfter.available()?pipBtn('open','house',HouseAfter.result()?'Back to the window':'Can I ask you one thing?'):''}
 ${m?button('memory',m.id,'<span><small>I remember something</small><b>'+esc(m.title)+'</b></span>'+ico('right',16),'memory-card'):''}
 ${!S.signal.ending?pipBtn('hint',houseHint(),houseAnswered('door')?'What’s next on the house line?':'Who’s at the front door?'):''}
 ${pipBtn('keepsake','',S.gift?KEEPSAKE.gift:KEEPSAKE.topic)}
 ${pipBtn('ask','nell',answers.nell[0])}${pipBtn('ask','me',answers.me[0])}${pipBtn('ask','pip',answers.pip[0])}
 ${pipBtn('hint','witness','How does Witness work?')}${pipBtn('ask','file',answers.file[0])}`;
}
function pipContent(v){
 const back=button('pip-home','',ico('left',16)+' Pip','back-link');
 if(!v.page)return pipHome();
 const ans=answers[v.key];
 if(v.page==='faq'&&ans)return back+'<h3>'+esc(ans[0])+'</h3>'+pipSays(ans[1],askLink(ans[2]));
 if(v.page==='hint'){
 const id=v.key||nextHint(),list=hints[id],i=Math.min(S.hints[id]||0,list.length-1);
 return back+'<h3>Hint '+(i+1)+' of '+list.length+'</h3>'+pipSays(list[i][0],askLink(list[i][1]))+
 (['window','envelope'].includes(id)&&!S.signal.ending?pipBtn('house-window','','Look through the window'):id==='hook'&&byId('bellBook')?pipBtn('record','bellBook','Inspect the door'):'')+
 (i<list.length-1?pipBtn('more-hint',id,i===list.length-2?'Tell me exactly':'A little more'):'')+
 (id==='radio'||id==='boat'?pipBtn('hint','witness','Try the other way'):id==='witness'?pipBtn('hint','radio','Try the radio'):'');
 }
 if(v.page==='memories'){
 const list=availableMemories();
 return back+'<h3>Things I remember</h3>'+(list.length?list.map(m=>pipBtn('memory',m.id,(pipRead(m.id)?'':'• ')+m.title)).join(''):pipSays('Open a few things. One room can remind me of another.'))+pipBtn('keepsake','',KEEPSAKE.topic);
 }
 if(v.page==='memory'){
 const m=availableMemories().find(t=>t.id===v.key);if(!m)return pipHome();
 return back+'<h3>'+esc(m.title)+'</h3>'+pipSays(m.line)+(v.asked?'<div class="user-question">'+esc(m.question)+'</div>'+pipSays(m.answer,m.link?askLink(m.link):'')+memoryAction(m.id):pipBtn('ask-more',m.id,m.question))+'<div class="memory-sources"><div class="eyebrow">What brought that back</div><div class="ref-links">'+m.requires.map(id=>fileLink(id)).join('')+'</div></div>'+pipBtn('memories','','All memories');
 }
 if(v.page==='gift'){
 const idx=KEEPSAKE.required.findIndex(id=>!seen(id));
 if(idx<0)return back+'<h3>'+KEEPSAKE.gift+'</h3>'+pipSays(KEEPSAKE.reveal)+button('bow','','Take a bow '+ico('wave',16),'primary')+'<p class="bow-note" role="status"></p>';
 return back+'<h3>'+KEEPSAKE.topic+'</h3>'+pipSays(seen(KEEPSAKE.start)?KEEPSAKE.hints[idx]:KEEPSAKE.intro,askLink(seen(KEEPSAKE.start)?KEEPSAKE.required[idx]:KEEPSAKE.start))+'<div class="gift-progress">'+KEEPSAKE.required.map(id=>seen(id)?'●':'○').join('   ')+'</div>';
 }
 if(v.page==='unknown')return back+pipSays('I don’t know that one. Try a person’s name, “hint”, “radio” or “what happened at noon”. I can also look for those words in Nell’s files.',button('pip-search',v.key,'Search the desk','soft'));
 return pipHome();
}
renderers.pip=v=>`<div class="pip-wrap"><div class="pip-banner">${obj('pip',67)}<div><b>Pip</b><small>Desk assistant · Local memory</small></div>${iconButton('pip-home','','home','Pip home')}</div>
 <div class="scroll pip-scroll">${pipContent(v)}</div>
 <div class="ask-pip"><input aria-label="Ask Pip" placeholder="Ask Pip about this desk…" maxlength="150" id="pip-query">${iconButton('ask-input','','send','Ask Pip')}</div></div>`;
function pipPage(page,key='',asked=false){
 openApp('pip',{page,key,asked});
}
function memoryAction(id){
 if(S.signal.ending)return '';
 if(['flour','lamp'].includes(id))return pipBtn('house-window','','Look from Pip’s height');
 if(['marble','hook'].includes(id)&&houseAnswered('door'))return pipBtn('record','bellBook','Check the lower hook');
 if(id==='tram'&&houseComplete())return pipBtn('house-next','','Set the night watch');
 const station={patience:'four',heel:'bakery',stencil:'wash',noodles:'door'}[id];
 if(!station)return '';
 if(!houseOpen(station))return pipBtn('house-next','','Follow the house bells');
 return pipBtn('house-visit',station,'Try '+houseStops[station].name);
}
function pipQuery(){
 const raw=$('#pip-query').value.trim(),q=normalize(raw);
 if(!q)return;
 if(/marble|fish|coat hook|lower hook/.test(q))return actions.hint('hook');
 if(/parcel|envelope|pilot boat|packet of/.test(q))return actions.hint('envelope');
 if(/kitchen window|flour|lamp|cord|flash|blink|signal the boat/.test(q))return actions.hint('window');
 if(/night watch|shift|rota|roster/.test(q))return actions.hint(houseComplete()?'watch':'hands');
 if(/4b|eighty.three|83|service timer|cam contact/.test(q))return actions.hint('four');
 if(/bread|heel|bakery|baker|fried egg|cyclist|bag|cinder mill/.test(q))return actions.hint('bakery');
 if(/housephone|intercom|front door|knock|brass|call book|\bring\b|doorbell|neighbou?r|watch/.test(q))return actions.hint(houseHint());
 if(/hint|stuck|help|next|start|solve|what do i/.test(q))return actions.hint('');
 if(/witness|proof|evidence|packet/.test(q))return actions.hint('witness');
 if(/boat|marigold|paint|mum|mother|pass/.test(q))return actions.hint('boat');
 if(/radio|fm|tune|band|frequency|signal|bell|washhouse/.test(q))return actions.hint('radio');
 if(/memori|remember|memory/.test(q))return actions.memories();
 if(/applause|clap|drawer|gift|full house/.test(q))return actions.keepsake();
 if(/appeal|court|choice|end|people/.test(q))return actions.hint('call');
 for(const [pat,id] of [[/who am|clearance|my job/,'me'],[/nell|owner|tenant/,'nell'],[/milo|brother|noodles/,'family'],[/pip|robot|you|hello|hi\b/,'pip'],[/died|dead|noon|roll|city|death|habitation/,'roll'],[/ferry|skipper|iona/,'iona'],[/bookmarks?|file|trash|save/,'file'],[/search|find/,'search']])if(pat.test(q))return actions.ask(id);
 pipPage('unknown',raw);
}
Object.assign(actions,{
 'pip-home'(){pipPage('')},ask(id){pipPage('faq',id)},
 hint(id){pipPage('hint',id||nextHint())},
 'more-hint'(id){S.hints[id]=Math.min(hints[id].length-1,(S.hints[id]||0)+1);actions.hint(id)},
 memories(){pipPage('memories')},
 memory(id){S.remembered=uniq([...(S.remembered||[]),id]);pipPage('memory',id);showPipActivity()},
 'ask-more'(id){pipPage('memory',id,true)},
 'ask-input':pipQuery,
 'pip-search'(s){search();$('#query').value=s;showResults(s)},
 keepsake(){if(KEEPSAKE.required.every(seen))S.gift=true;refresh('messages');refresh('signal');pipPage('gift')},
 bow(){soundCue('clap');$('.bow-note').textContent='[Sixteen pairs of hands. The rustle of carnations. One little clack.]';$('.pip-banner').classList.add('bowing');setTimeout(()=>$('.pip-banner')?.classList.remove('bowing'),1700)}
});
document.addEventListener('keydown',e=>{if(e.target.id==='pip-query'&&e.key==='Enter'){e.preventDefault();pipQuery()}});
const settingRow=(name,desc,key)=>button('toggle',key,`<div><b>${name}</b><small>${desc}</small></div><i class="switch ${S.settings[key]?'on':''}"></i>`,'setting-row','role="switch" aria-checked="'+S.settings[key]+'"');
renderers.tools=()=>`<div class="scroll settings" data-scroll>
 <h2>This desk</h2>
 <div class="profile-banner">${avatar('nell',49)}<div><strong>Nell Vey</strong><small>4C · Cable House · Merrow Basin</small></div><span>OS 2087</span></div>
 <h3>Session</h3>
 <p>${canPersist?'Autosaved in this browser. You can keep a separate checkpoint.':'This browser blocked storage. Closing the page may lose your session.'}</p>
 <div class="settings-buttons">${button('checkpoint','','Save checkpoint','soft')}${button('restore-save','','Restore checkpoint','soft')}${button('undo-session','','Undo last reset or restore','soft')}</div>
 <h3>Wallpaper</h3><div class="wall-options">${records.filter(r=>r.image).map(r=>button('wall',r.image,`<img alt="${esc(r.title)}" src="${photoPath(r.image)}">`,S.settings.wall===r.image?'wall-picked':'','title="'+esc(r.title)+'"')).join('')}</div>
 ${settingRow('Desktop clock','Story time moves with discoveries. There is no countdown.','clock')}
 ${settingRow('12-hour time','Use AM and PM on the clock.','hour12')}
 ${settingRow('Sound','Field sounds, radio tones and Pip. Speech is transcribed.','sound')}
 ${settingRow('Larger text','Increase reading size in windows.','large')}
 ${settingRow('Higher contrast','Use solid windows and brighter secondary text.','contrast')}
 ${settingRow('Reduce motion','Disable transitions and playful movements.','reduce')}
 <h3>Local data</h3><p>This fictional desk never connects to a service. A reset keeps one undo and your checkpoint.</p>
 ${button('reset','','Start over…','outline')}</div>`;
renderers.help=()=>`<div class="scroll guide">
 <div class="help-cover"><span>OS 2087 &nbsp; / &nbsp; A desk in Merrow Basin</span><h2>Low Water</h2></div>
 <div class="guide-text"><h3>You’re clearing flat 4C.</h3>
 <p>Nell Vey left a desk running. The city is waiting for you to certify the street as empty. Find out who’s still down there before you decide what to do. There’s no timer, and closing windows is safe.</p>
 <div class="ref-links">${fileLink('kit')}${fileLink('offer')}${fileLink('pip')}</div>
 <h3>Find a way through</h3>
 <p>Start with Milo’s recording or the little handset by his name. In Signal, tune the radio and answer a family question, or pair two records in Witness. The Housephone goes through the neighbours. Any of the three can reach Nell. You can try the others before sending one last call.</p>
 <div class="ref-links">${fileLink('house')}${fileLink('signal')}</div>
 <h3>The Housephone</h3>
 <p>Copy Milo’s pattern. Press K to knock, B to ring and Backspace to undo. Send when the marks are ready. Either neighbour knows how to call the laundry. The call book keeps the things you find. Pip remembers small details from other records that can help here. Nothing needs to be timed or heard.</p>
 <p>Everything you open is available in Recent, even if it was in Trash. In Timeline you can compare two records and the exact time between them. Bookmark clues to put them first in Witness. In Notes you can keep a private scratchpad. Use the OS menu for a checkpoint. Your progress also saves automatically when this browser allows it.</p>
 <h3>Controls</h3>
 <p>Single-click to open. Drag window tops or the lower right corner. Double-click a title bar to maximize. Click a running dock icon to hide or restore. On a phone, swipe across the dock or use Go.</p>
 ${[['/ or ⌘ K','Search everything'],['?','This guide'],['Esc','Dismiss, or minimize the active window'],['Shift D','Show desktop or restore windows'],['Alt + `','Switch windows'],['Alt M / X / W','Minimize, maximize, close'],['Alt [ / ]','Tile the two most recent windows on a wide desk'],['← →','Browse photos or adjust a focused dial'],['Tab · Enter','Move focus and activate controls']].map(([key,text])=>'<div class="key-row"><kbd>'+key+'</kbd><span>'+text+'</span></div>').join('')}
 <h3>About this recovery</h3><p>All people, files and messages here are fictional. Audio is synthesized locally. Every spoken word is available as text. Your choices stay in this browser. Reopen this same file in the same profile to continue.</p>
 </div></div>`;

'use strict';
// Personal pages. Their owners disagree about almost everything.
page('guestold',base+'guestbook-18.htm','Guestbook • one page left in the cache','tide',()=>card('Guestbook · a page I kept','pen',`
 ${post('kit / side b','Aug 17, 2002 · 9:14 pm',`<p>minnow. you left your bike at gran’s. i tightened the brake cable, don’t squeeze it the way you usually do or you’re going to meet the road very suddenly.</p><p>also, tomorrow: two sticks. one ice. i remember.</p>`,'kit','kitpost')}
 ${post('mira','Aug 17, 2002 · 10:06 pm','<p>DEAL. the red kind though.</p>','about')}
 ${post('plasticvenus','Aug 17, 2002 · 11:24 pm',`<p>you two know you have adjacent bedrooms, right?</p>`,'venus')}
 <div class="pagejump">${L('photoKit','The next morning')} ${L('guest','Newest entries »')}</div>`));
page('journal',base+'diary.htm','Mira’s journal • August','tide',()=>card('August 26 · the photo booth is gone','journal',`
 <p>They sold the ferry terminal by the piece today. Joss bought the photo booth curtain for 50p and wore it home as a cape. I got a metal box with LOST KEYS written on it. It was full of keys.</p>
 <p>On the bottom there was a strip of paper. I scanned it before I tried to pull it off.</p>
 <div class="boothStrip" id="lostStrip"><div class="keybox">LOST &nbsp; KEYS<br>${act('printstrip','Peel back the paper…','','bevel')}</div></div>
 <p>The computer club took home the ${L('repair','old public mail machine')}. They’re going to make it into a fish tank. I hope the fish appreciate the little port for headphones.</p>
 <hr><p>${L('summer','21 · One hundred paper boats')}<br>${L('music','14 · Made you a mix for the bus')}<br>${L('guestold','Two summers back · the night before the parade')}</p>`));
actions.printstrip=()=>{
 $('#lostStrip').innerHTML=`<div class="revealedStrip"><div><b>IF FOUND</b></div><div>Key 1 – our gate<br>Key 2 – our old gate<br>Key 3 – the new lock on our old gate</div><div>Key 4 – piano, middle C</div></div>
 <p><b>Someone taped a real ivory piano key to the back.</b> I asked on ${L('forumSwap','the local board')}. Somebody knew exactly which house it came from.</p>`
};
page('summer',base+'diary/boats.htm','One hundred paper boats','tide',()=>card('August 21 · one hundred paper boats','journal',`
 <p>There used to be a race at the parade. Mine always sank because I covered them in pen. This year I made a small paper navy and I’ve been sailing them in the bath.</p>
 <p>Pick one to unfold. They’re made from the backs of old petitions.</p>
 <div class="boats">${['red','blue','gold','pink','green'].map((v,i)=>`<button data-act="unfold" data-val="${i}" aria-label="Unfold ${v} boat"><span class="boatShape boat${i}"></span></button>`).join('')}</div>
 <div id="fold" aria-live="polite">Five left on the water. Go on.</div>
 <p>${L('council','The petition')} · ${L('artHub','People who can actually make things out of paper')} · ${L('journal','Back to August')}</p>`));
actions.unfold=(v,el)=>{
 $('#fold').textContent=['“I lived at No. 8 when the door was still green.” A tiny sketch of a door on a wave.','“Please send all further correspondence care of the bus shelter.”','It’s a complaint about a complaint about a bin. All three are signed by the same man.','“We planted the plum tree in 1966. You must move the plum tree too.”','“I can bring the recording. I’ll find a machine.” Underneath, in Kit’s handwriting: “I’ll find two.”'][v];el.classList.toggle('folded')
};
page('photos',base+'pix/','Photos • click to enlarge','tide',()=>card('My digital shoebox','camera',`
 <p>Four photos that take about a minute to load at our house. Click a print to see what happened next.</p>
 <div class="shoebox">${[['photoKit','kit','Kit with his back turned'],['sky','cam0','Develop frame 24'],['cam','cam2','A light in the old booth'],['original','before','Eleven front doors']].map(([id,pic,caption])=>L(id,img(pic,caption)+'<span>'+caption+'</span>')).join('')}</div>
 <p>${L('artHub','My favorite amateur art ring')} &nbsp; / &nbsp; ${L('venus','Joss’s glitter page')}</p>`));
page('sky',base+'pix/negative.htm','The night the water caught fire','tide',()=>card('Frame 24 · pull the tab','camera',`
 <div id="negative">${img('cam0','A dark harbor. The moon reflects in the bay.','widepic')}</div>
 <p>${act('expose','Develop the long exposure »','','action')}</p><div id="exposure" aria-live="polite"><p>Kit said the sea was full of tiny lights and the only way to see them was to stand perfectly still.</p></div>
 <p>${L('photos','« albums')} · ${L('salt','what made the water glow?')}</p>`));
actions.expose=(_,el)=>{
 const lit=el.dataset.lit!=='yes';el.dataset.lit=lit?'yes':'no';el.textContent=lit?'Back to the dark':'Develop the long exposure »';
 $('#negative').innerHTML=img(lit?'meteors':'cam0',lit?'Sea glowing turquoise underneath a whole sky of meteors':'Moon over the quiet harbor','widepic');
 $('#exposure').innerHTML=lit?'<p><b>The whole bay is full of stars.</b> The bright streak at the left is my transistor radio falling off the sea wall. It played for another nine seconds underwater.</p>':'<p>The film has gone dark again. The tide still remembers.</p>'
};
page('music',base+'songs.htm','Three songs for the bus','tide',()=>card('Side A · my bus mix','music',`
 ${Court.flexi()}
 <p>Tiny keyboard versions to save bandwidth. Turn it up a little, the last track’s quiet.</p><div class="mixPlayer">${player()}</div>
 <ol class="tracklist">${tracks.map((t,i)=>`<li>${act('playindex','▶ '+t.title,String(i),'bevel')} <b>${t.artist}</b><p>${['For when the driver lets you sit in front. Len played it on the radio once while Kit was taping.','For running down a very long hill and making it by about half a second.','For waking up at the terminus while the driver eats an orange.'][i]}</p></li>`).join('')}</ol>
 <p>${L('aircheck','What Len played that summer')} · ${L('radio','Call the station')} · ${L('kit','Side B')}</p>`));
actions.playindex=v=>{stopMusic();beat=0;S.track=Number(v);persist();playMusic();updatePlayer()};
page('links',base+'links.htm','Out through the links page','tide',()=>card('Take a button, leave a button','links',`
 <h2>Places I go after midnight</h2>
 <ul class="linkList"><li>${L('kit','Kit’s Side B')} — he made a sound map back when you could still get across the causeway.</li>
 <li>${L('forum','The Breakwater')} — local bickering, broken computers, one astonishing bus.</li>
 <li>${L('kcHub','Kite Court')} — ring the bells at 23:59. don’t skip the bit with the towels.</li>
 <li>${L('nbHub','Lost and found')} — probably the best detective work happening in this town.</li>
 <li>${L('artHub','The art circle')} — keep clicking. somebody stayed up very late making these.</li>
 <li>${L('adHub','The after-dark link')} — strange and genuinely creepy. you’ve been warned.</li>
 <li>${L('venus','Plastic Venus')} — Joss says this one’s safe now.</li>
 <li>${L('ring','Sea Glass webring')} — three friends and a missing button.</li>
 <li>${L('directory','Finch directory')} — everything else worth dialing up for.</li></ul>
 <h2>Link to Low Tide</h2><p>${img('badge1','Low Tide fan club')} &nbsp; My 88×31 button. Originally 89 pixels wide. Long story.</p>
 <p>${L('guest','Leave me a private reply via the guestbook')}</p>`));
const snapshots=[
 ['00:15:42','The ticket hall has been dark since the auction. There’s a shape where the booth used to be.'],
 ['00:16:42','The caretaker opens the door. Someone in a boiler suit wheels a computer case in.'],
 ['00:17:42','A monitor lights the second window green. Nineteen forgotten letters have just left the pier.'],
 ['00:19:42','A school of fish cuts through luminous plankton. For one minute it looks like the sea has a loose wire.']
];
layouts.camera=(p,html)=>`<div class="camBox"><header>${ico('camera')} HarborCam <span>01 / SOUTH STEPS</span></header><main>${html}</main><footer>${L('home','Back to Mira')} · ${L('schedule','Signal guide')} · ${L('photos','Photo archive')} · ${L('kcHub','02 / Kite Court')}</footer></div>`;
page('cam','cam.shoalnet.net/pier/','HarborCam • four minutes at the pier','camera',()=>`
 <h1>Four frames from the small hours</h1><p>Wind the camera back. Keep an eye on the ticket hall, bottom left.</p>
 <div id="camStill">${img('cam1',snapshots[1][1],'widepic')}</div>
 <div class="camSelect">${snapshots.map(([time],i)=>act('frame',time,String(i),'bevel')).join('')}</div>
 <div id="camCap" aria-live="polite"><b>${snapshots[1][0]}</b> &nbsp; ${snapshots[1][1]}</div>
 <p>${L('repair','Who was working at the pier?')} &nbsp; / &nbsp; ${L('bottle','Trace a letter')} &nbsp; / &nbsp; ${L('sky','Mira’s long exposure')}</p>`);
actions.frame=v=>{
 $('#camStill').innerHTML=img('cam'+v,snapshots[v][1],'widepic');
 $('#camCap').innerHTML='<b>'+snapshots[v][0]+'</b> &nbsp; '+snapshots[v][1];
 for(const el of document.querySelectorAll('.camSelect button'))el.setAttribute('aria-pressed',el.dataset.val===v?'true':'false')
};
layouts.venus=(p,html)=>`<div class="venusBox"><header>♡ PLASTIC VENUS ♡<small>FERRETS • STICKERS • BAD ADVICE</small></header><main>${html}</main>
 <footer>${navlist([['guest','Mira’s guestbook'],['artHub','Art school'],['adHub','The creepy link'],['forum','Board']])}</footer></div>`;
page('venus','joss.tinroof.net/','Plastic Venus • your future in ferrets','venus',()=>`
 <h1>The Ferret Oracle</h1><p>I’m Joss and THIS is Professor Bicycle. He’s banned from two shops and a wedding venue. Let him root about in the laundry for your fortune.</p>
 <div class="oracle"><div class="ferret" aria-label="A cream ferret in a dark mask" role="img"></div>
 ${act('oracle','Consult the professor','','action')}<div id="fortune" role="status">He’s considering your question.</div></div>
 <p>Obligatory ferret fact: he sleeps in my old computer case. He once climbed out through the CD drive in the middle of a parent-teacher conference.</p>
 <p>${L('journal','Me and Mira at the pier sale')} &nbsp; / &nbsp; ${L('forumBus','What happened at the wedding venue')}</p>`);
actions.oracle=()=>{
 const fortunes=['He returns with one sock. A stranger will offer you a completely unnecessary boat.','He drags out a bus ticket marked 6 WEST. Trust the old timetable.','He’s found an engagement ring. Hang on. That was the problem at the wedding venue.','A small hot animal climbs into your sleeve. You will be loved at inconvenient times.','He has left you a scrap of paper: “Ask for the page that isn’t in Finch. joss.tinroof.net/under.htm”'];
 $('#fortune').innerHTML=fortunes[S.pets%fortunes.length]+(S.pets%5===4?' '+L('under','Look under the floorboards »'):'');S.pets=(S.pets+1)%9999;persist()
};
page('under','joss.tinroof.net/under.htm','Under the floorboards','venus',()=>`
 <h1>CONGRATULATIONS!!!!!</h1><p>You found the professor’s private savings account.</p>
 <div class="treasure">◉ &nbsp; ◉ &nbsp; ◉ &nbsp; ◉ &nbsp; ◉<br><b>5 arcade tokens</b> • one silver thimble • a bent spoon • 9 left shoelaces</div>
 <p>A piece of paper says “I want my home page back.” It’s signed Joss.</p><p>Wait. Who wrote ${L('venus','the front page')}?</p>`,{unlisted:true});
const ringBase='www.seaglass-ring.org/';
const greenNames={salt:'Salt',static:'Static',sugar:'Sugar'};
const ringLinks={salt:'salt',static:'static',sugar:'bakery'};
const ringNext={salt:'static',static:'bakery',sugar:'salt'};
const channelPieces={
 salt:['wave','00:03 · A wave rattles pebbles under the floor. A spoon in a drawer answers it.'],
 static:['hinge','00:14 · The tall gate at number five swings shut. For half a second it sounds exactly like someone singing.'],
 sugar:['knock','00:26 · Two taps on a bowl. Two taps in reply. Taffy kept the beat with a teaspoon.']
};
function ringBox(key){
 const has=S.stamps.includes(key),[sound,description]=channelPieces[key];
 return `<div class="greenSeal"><div>${has?'<b>✓ '+greenNames[key]+' stamp collected</b>':act('stamp','✧ Take the green '+greenNames[key]+' stamp',key,'action')} <small>${S.stamps.length} / 3</small></div>
 ${has?`<div class="piece">${act('sample','▶ Hear fragment',sound,'bevel')} <span>${description}</span></div>`:''}
 <div>${L('ring','Sea Glass list')} · ${L(ringNext[key],'Next member »')} ${S.stamps.length===3?' · '+L('cut','Open left channel »'):''}</div></div>`
}
actions.stamp=(key,el)=>{
 if(S.stamps.includes(key))return;
 S.stamps.push(key);persist();
 el.closest('.greenSeal').outerHTML=ringBox(key);
 const focus=$('.greenSeal .piece button');focus.focus({preventScroll:true});focus.scrollIntoView({block:'nearest'});
 toast(S.stamps.length===3?'All three stamps! Open the left channel.':greenNames[key]+' stamp collected · '+S.stamps.length+'/3')
};
layouts.ring=(p,html)=>`<div class="ringBox">${p.cache?cacheNotice('12 SEP 2002','ring'):''}<header>✧ Sea Glass Webring ✧<small>something bright, somebody else’s</small></header>
 <main>${html}</main><footer>${navlist([['ring','List'],['forgot','Lost member'],['cut','Left channel'],['home','Mira']])}</footer></div>`;
page('ring',ringBase,'Sea Glass • Member sites','ring',()=>`
 <h1>Four buttons, three stamps</h1>
 <p>We kept little bits of Kit’s recording on three different sites. Back then nobody had space for the whole thing. Pick up the <b>green stamp</b> on each one for the version without names.</p>
 <div class="ringlist">${Object.keys(greenNames).map((key,i)=>`<div><b>${S.stamps.includes(key)?'✓':'○'}</b> ${L(ringLinks[key],greenNames[key]+' · '+['The midnight beachcombers','Kids on the transmitter roof','Taffy’s midnight bakery'][i])}</div>`).join('')}
 <div><b>×</b> ${L('forgot','Eleven · page unavailable (cached)')}</div></div>
 <p>${S.stamps.length}/3 collected &nbsp; · &nbsp; ${L('cut','The left channel »')}</p>
 <p>Courtesy parking for friends of the ring: ${L('artHub','art circle')} · ${L('nbHub','the lost-and-found board')}</p>`);
page('forgot','cache.finch.nu/www.seaglass-ring.org/door.htm','The fourth button • preserved copy','ring',()=>`
 <h1>There isn’t a computer in our house.</h1>
 <p>There isn’t a computer in any of our houses. So we have hired this small square of the internet from a young man in exchange for a week of cooked dinners.</p>
 ${doorwayScene('tenant')}
 <div id="tenant" aria-live="polite">Press any bell. If we’re out, try another.</div>
 <p>When we are no longer here you can hear us on ${L('kit','his site')}. Please remember the dog was only visiting.</p>`,{cache:true});
actions.tenant=v=>{
 lightDoor('tenant',v);
 $('#tenant').textContent=['Take your shoes off and mind the hinge.','Just a second. I’m holding a birthday cake.','You’re early. Come in and be early inside.','Yes, I’m here. Who told you otherwise?','My boy made the letters green. Can you see them?','We’re doing a petition. You could hold this end.','Hello? Hang on, I’ll turn the radio down.','We’re the green one. Used to be blue.','Is that my middle C? The movers lost it in the ticket hall. I’ve taught five years of scales with a teaspoon in its place.','Go on in. We never bother with the lock.','Minnow? Lift the door a little, love. It sticks.'][Number(v)-1]
};
page('salt','www.saltclub.org/','Salt • midnight beachcombers','ring',()=>`
 <h1>Beaches after closing</h1>
 <p>This week’s question: what makes the water shine when you step in it? Our club has ruled out broken fairy lights, the moon leaking and an oil spill at the glitter factory.</p>
 <div class="glowTank" id="glowTank"><button data-act="splash">Dip your hand into the dark →</button></div>
 <p id="plankton" aria-live="polite">Bring a dark towel. Bring two if you’ve got company.</p>${ringBox('salt')}
 <p>${L('sky','A photograph of the glow')} · ${L('tide','When to go')}</p>`);
actions.splash=(_,el)=>{
 const tank=$('#glowTank');tank.classList.toggle('lit');const lit=tank.classList.contains('lit');
 el.textContent=lit?'Let the water settle':'Dip your hand into the dark →';
 $('#plankton').textContent=lit?'Tiny plankton flash blue-green when the water moves. A whole shoal of fish just passed under your fingers.':'Everything settles. For a second your hand still looks blue.'
};
page('static','www.wake913.fm/roof/','Static • the antenna club','radio',()=>`
 <h1>Meanwhile, on the roof</h1><p>Three of us hold the aerial upright while Len reads the news. One of us has to take a long step left when he says the word “maritime.”</p>
 <div id="tuner"><b id="freq">90.9</b> FM &nbsp; ${act('dial','− 0.1','-1','bevel')} ${act('dial','+ 0.1','1','bevel')}
 <p id="signalText" aria-live="polite">Somebody’s baby monitor. The baby is snoring to the beat.</p></div>
 ${ringBox('static')}<p>Try 91.3 for us, or one notch further for instructions we aren’t supposed to hear.</p>`);
actions.dial=v=>{
 let n=Math.round(parseFloat($('#freq').textContent)*10)+Number(v);if(n>916)n=908;if(n<908)n=916;
 $('#freq').textContent=(n/10).toFixed(1);
 $('#signalText').textContent=['The sea, or a very bad microphone.','Somebody’s baby monitor. The baby is snoring to the beat.','An auctioneer selling four crates of left-handed gloves.','A taxi driver singing the alto part in an empty car.','A single second of everything at once.','WAKE 91.3. “Next up, Glass Buoys. This one’s for Minnow.”','“Can you still see the houses in the brochure? Then I suggest you have them removed, Martin.”','The fish market has discovered karaoke.','A slow voice counting the gulls. Two hundred and sixteen. Two hundred and seventeen.'][n-908]
};
layouts.sugar=(p,html)=>`<div class="sugarBox"><header>Taffy’s Bake Sale<small>OPEN WHEN THE LIGHT IS ON</small></header><main>${html}</main>
 <footer>${navlist([['guest','Mira'],['ring','Sea Glass'],['forum','Breakwater'],['nbHub','Lost and found']])}</footer></div>`;
page('bakery','taffy.tinroof.net/','Sugar • Taffy’s late bakery','sugar',()=>`
 <h1>Tonight’s special is an apology.</h1>
 <p>The woman who ordered a cake saying “SORRY I MISSED YOUR RECITAL” picked up one reading “GOOD LUCK WITH THE NEW HIP.” These things happen. Bring it back, dear.</p>
 <div class="iced"><div class="cakeTop"><span id="icingText">GOOD LUCK<br>WITH THE NEW HIP</span></div></div>
 <p>${act('cake','Read another order','','bevel')}</p>
 ${ringBox('sugar')}
 <p>I worked in the last kitchen on the Row on Sunday mornings. That clink on Kit’s tape is my good bowl, the one Mira still has. She keeps trying to give me a green one.</p>`);
actions.cake=()=>{
 const messages=['THE PIANO\nWAS LIKE THAT','WELCOME BACK\nBOTH OF YOU','PLEASE STOP\nFEEDING THE LIFT','YES, FRAN\nI BOUGHT A CAR','FOR KIT\n18 CANDLES','GOOD LUCK\nWITH THE NEW HIP'];
 const k=S.sections.icing||0;$('#icingText').textContent=messages[k];S.sections.icing=(k+1)%messages.length;persist()
};
function channelShape(side){
 return Array.from({length:76},(_,i)=>{
 const peak=Math.max(0,1-Math.abs((i+(side?5:12))%19-9)/10);
 const h=Math.round(5+64*peak*(.3+.7*Math.abs(Math.sin(i*(side?1.13:7.31)))));
 return '<i style="height:'+h+'%"></i>'
 }).join('')
}
function channelPanel(){
 const mode=S.cut?'left':['both','left','right'][S.sections.balance]||'both';
 const labels={both:'Both channels · Eleven introductions cross a kitchen’s small sounds. The voices are close enough to recognize.',left:'Left only · A gate squeaks, pebbles roll and two spoons meet. No names. Listen to the last hinge.',right:'Right only · The boy in number five starts to spell his name. His mother puts a hand over the microphone.'};
 return `<div class="stereoDesk">
 <div class="cassetteBar"><b>DUAL MONO</b><span>0:30 &nbsp; / &nbsp; ${S.cut?'CUT READY':'MONITOR'}</span></div>
 <div class="waveRow ${mode==='right'?'excluded':''}"><b>L</b><div aria-hidden="true">${channelShape(0)}</div></div>
 <div class="waveRow ${mode==='left'?'excluded':''}"><b>R</b><div aria-hidden="true">${channelShape(1)}</div></div>
 ${S.cut?'':`<div class="mixModes">${[['left','Left only'],['both','Stereo'],['right','Right only']].map(([v,label])=>`<button data-act="balance" data-val="${v}" class="bevel" aria-pressed="${v===mode}">${label}</button>`).join('')}</div>`}
 <div class="monoCaption" role="status">${labels[mode]}</div>
 ${mode==='left'?act('sample','▶ Listen to the last hinge','hinge','bevel'):''}</div>`
}
page('cut',kitBase+'left.htm','The left channel • no names','sideb',()=>`
 <h1>the little noises</h1><p>the mic on the left pointed out of the doorway. the one on the right pointed in. if you want to play this on the radio, leave the people indoors.</p>
 <div class="cutParts">${Object.entries(greenNames).map(([key,title])=>`<div>${S.stamps.includes(key)?'✓':'—'} ${L(ringLinks[key],title)}<small>${S.stamps.includes(key)?' fragment present':' stamp missing'}</small></div>`).join('')}</div>
 ${!S.tape?`<p>First rebuild ${L('tape','the original recording')}.</p>`:S.stamps.length<3?`<p>Find the three green stamps on the ${L('ring','Sea Glass ring')}.</p>`:`<div id="monitor">${channelPanel()}</div>
 ${!S.cut?`<p>Choose the mix the neighbors agreed to.</p>${act('isolate','Save radio copy »','','action')}${failBox}`:
 `<div class="transcript"><b>L ONLY &nbsp; / &nbsp; BROADCAST COPY</b><p>Six squeaky hinges. A paper bag. A teaspoon on a glass, twice. A voice too far away to make out. The last door scrapes at the bottom, lifts and shuts.</p>
 <p>The sounds repeat in reverse. Slowly you hear it. <strong>Eleven doors opening again.</strong></p><p>${act('sample','▶ Hear the eleven-door refrain','doors','bevel')}</p></div><p>Radio copy attached. ${nextLead()}</p>`}`}
 <p>${L('liner','permissions')} / ${L('ring','ring directory')}</p>`);
actions.balance=mode=>{
 stopClip();S.sections.balance=['both','left','right'].indexOf(mode);persist();
 $('#monitor').innerHTML=channelPanel();$('.sideCase .fail').textContent='';
 $('#monitor [aria-pressed=true]').focus({preventScroll:true})
};
actions.isolate=()=>{
 if(!S.tape||S.stamps.length!==3)return;
 if(S.sections.balance!==1){fail($('.sideCase'),'You can still hear private names. Isolate the microphone that pointed out of the doorway.');return}
 S.cut=true;track('cut');redraw();toast('Left channel ready for radio.');
 $('.sideCase .transcript').scrollIntoView({block:'nearest'})
};
// The Breakwater BBS. The same people get progressively less formal after midnight.
const boardUrl='www.breakwater-bbs.net/';
const boardThreads=[
 ['repair','Is anyone else getting mail from 2002?','solderboy','00:48','Tech bench'],
 ['forumRow','Eleven empty cottages. Who ate the dinners?','Taffy','00:40','Waterfront'],
 ['forumBus','Planning permission for one bus in a garden','timetabletom','00:35','Classifieds'],
 ['forumRumor','Photos of an impossible room. Don’t turn on the light.','kiosk7','00:22','After dark'],
 ['forumSwap','Offer: exactly one piano key','minnow','23:58','Lost property']
];
layouts.board=(p,html)=>`<div class="bbsBox"><header>${L('forum','the <b>breakwater</b>')}<small>Bellwether Bay’s message board since 1998</small></header>
 <nav>${navlist([['forum','Board index'],['directory','Web directory'],['home','Low Tide'],['nbHub','Lost property']])}</nav><main>${html}</main>
 <footer>All times are local &nbsp; • &nbsp; This is a read-only August archive &nbsp; • &nbsp; ${L('forum','Back to topics')}</footer></div>`;
page('forum',boardUrl,'The Breakwater • community board','board',()=>`
 <h1>Active topics</h1>
 <div class="bbsTopics">${boardThreads.map(([id,title,who,time,where])=>`<div><div>${ico(S.seen.includes(id)?'journal':'mail')} ${L(id,title)}</div><span>${where} · ${who} @ ${time}</span></div>`).join('')}</div>
 <p class="bbsAlert"><b>Moderator notice:</b> the seagull thread has reached 4,096 posts and is now larger than our entire poetry section. I’ve moved both to ${L('artHub','the arts ring')} in the hope that some of you will mingle.</p>
 <p>Online: <b>plasticvenus, Pepper, solderboy, minnow</b> and 1 very quiet guest.</p>`);
function boardPage(id,posts){
 const title=boardThreads.find(row=>row[0]===id)[1];
 page(id,boardUrl+'viewtopic.php?t='+(1842-boardThreads.findIndex(r=>r[0]===id)),title,'board',()=>`<h1>${title}</h1>
 <div class="bbsPosts">${posts.map(([name,time,text,site,icon])=>`<article><div>${ico(icon)}<b>${site?L(site,name):name}</b><small>${time}</small></div><div>${text()}</div></article>`).join('')}</div><p class="pagejump">${L('forum','« Board index')} ${L('home','Low Tide')}</p>`)
}
boardPage('repair',[
 ['solderboy','00:08',()=>`so much for turning the booth into a fish tank. we just found a disk under the coin box. power’s off at the ticket hall so the caretaker’s running a lead through his kitchen window. ${L('cam','wave at the camera')}`,null,'pen'],
 ['plasticvenus','00:17',()=>`why is it doing that`,'venus','heart'],
 ['solderboy','00:19',()=>`it found the phone line and emptied the outbox. ${L('letters','nineteen letters')}. didn’t even give me a chance to find a cancel button. ${L('status','here’s the log')}`,null,'pen'],
 ['Pepper','00:28',()=>`My husband got one from me asking him to stay for dinner after the parade. He’s in the kitchen right now. He says yes.`,'stamps','bottle'],
 ['minnow','00:48',()=>`please don’t wipe the disk yet. ${L('guest','look at the name on the first one.')}`,'home','moon']
]);
boardPage('forumRow',[
 ['Taffy','23:55',()=>`I understand from ${L('claim','a glossy booklet')} that by July ’02 I was taking a hot meal to eleven empty houses every Sunday. I would like to know who licked the gravy off the plates.`,'bakery','heart'],
 ['timetabletom','00:04',()=>`The survey van came at half past six. Check the ${L('tide','tide table')}. The driver spent seven minutes on the wrong side of a small ocean.`,'busclub','history'],
 ['Dot','00:32',()=>`This should have been an easy one. We had a tape of the whole street. I lent it out for the length of one meeting. ${L('minutes','The minute book is missing a page too.')}`,'council','journal'],
 ['Taffy','00:40',()=>`I will be at the ${L('council','hearing')}. I have eleven plates and a spoon and I intend to make myself heard.`,'bakery','heart']
]);
boardPage('forumBus',[
 ['timetabletom','23:12',()=>`For the record, ${L('busclub','our number six')} does not obstruct the neighbor’s view of the sea. From seat 4 you can now see the sea from his garden for the first time.`,'busclub','history'],
 ['Fran','23:51',()=>`You are quietly leaving out the part where you tried to propose using the destination sign.`,null,'mail'],
 ['plasticvenus','00:06',()=>`did you ever get the ring back from my ferret`,'venus','heart'],
 ['Fran','00:35',()=>`No. But the poor man has bought a car. Tell ${L('bakery','Taffy')} she can go ahead and ice the cake.`,null,'mail']
]);
boardPage('forumRumor',[
 ['kiosk7','22:02',()=>`I keep thinking about ${L('adHub','this little site')}. Click carefully. It goes somewhere unpleasant.`,null,'moon'],
 ['plasticvenus','22:13',()=>`i thought it was one of those things where a face jumps out. that would have been considerably nicer.`,'venus','heart'],
 ['minnow','00:22',()=>`if you need something nice afterwards, i put the ${L('sky','long exposure')} up again. wait until you see the water.`,'home','star']
]);
boardPage('forumSwap',[
 ['minnow','23:22',()=>`Anyone missing a middle C? Found under a ${L('journal','box of keys')} at auction. No swaps. I’d quite like it to go home.`,'home','moon'],
 ['Taffy','23:38',()=>`Ring number nine on ${L('forgot','the old street page')}. Ask about the piano.`,'bakery','heart'],
 ['minnow','23:58',()=>`OH. nine was where the lessons were. i thought for years that everyone’s piano went A B [silence] D.`,'home','moon']
]);

'use strict';
// City institutions keep wonderfully incompatible copies of the same Sunday.
const transit='www.baytransit.org/', civic='www.bellwetherbay.gov/', coast='www.crownwater.com/', fm='www.wake913.fm/';
layouts.transit=(p,html)=>`<div class="busWrap">${p.cache?cacheNotice('19 AUG 2002','bus'):''}
 <header><span>6</span><div>${L('bus','BAY TRANSIT')}<small>Bellwether Passenger Service</small></div>${img('bus','Orange and cream number six bus')}</header>
 <nav>${navlist([['bus','Current service'],['oldbus','2002 timetable'],['busclub','Enthusiasts'],['map','Street grid'],['directory','Town index']])}</nav><main>${html}</main>
 <footer>Saturday service operates on public holidays. Fold prams before boarding.</footer></div>`;
page('bus',transit,'Bay Transit • Route 6 today','transit',()=>`
 <h1>6 &nbsp; Pier Nine / Yacht Basin</h1><p class="fromDate">Effective January 5, 2003 &nbsp; — &nbsp; printed June 2004</p>
 <div class="routeline"><span>Pier Nine</span><span>Market</span><span>Ferry Office</span><span>Yacht Basin</span></div>
 <h2>Every 20 minutes</h2><p>All westbound trips now terminate at Yacht Basin (E3), including Sundays. Red bench passengers should note that our previous terminus has been removed.</p>
 <div class="servicealert"><b>Travelling in the past?</b><p>The old paper timetables were pulped. A reader kindly sent us ${L('oldbus','a cached copy of the summer 2002 route sheet')}.</p></div>
 <p>The enthusiasts at ${L('busclub','Six of One')} have preserved a rather larger piece of our history. Please stop offering them our ticket punches.</p>`);
page('oldbus','cache.finch.nu/www.baytransit.org/summer02/6w.htm','Cached • Route 6 West, summer 2002','transit',()=>`
 <h1>6 WEST &nbsp; / &nbsp; Summer 2002</h1><p class="fromDate">Valid June 2 – September 15, 2002. Consult grid for destination.</p>
 <table class="gridtable"><thead><tr><th>West from Pier Nine</th><th>Last stop</th><th>Grid</th></tr></thead><tbody>
 <tr><td>Monday to Friday</td><td>Depot</td><td>B3</td></tr>
 <tr><td>Saturday</td><td>West Arcade</td><td>A2</td></tr>
 <tr><td>Sunday, before 6pm</td><td>Red bench / via causeway</td><td><b>D3</b></td></tr>
 <tr><td>Sunday, after 6pm</td><td>Ferry Office</td><td>D2</td></tr></tbody></table>
 <p>Extra westbound at <b>16:55 on Parade Sunday, August 18</b>. Comet ticket holders travel free. Watch for children on the causeway.</p>
 <p>${L('map','Open the sound map »','action')} &nbsp; ${L('festival','Parade Sunday times')}</p>
 <p class="subtle">Lost property: twelve left sandals, one child’s trombone and, at the end of each summer, the will to carry on.</p>`,{cache:true,tags:'archive bus timetables kit Sunday Lantern Row route'});
page('busclub','www.sixofone.net/','Six of One • The bus that stayed','transit',()=>`
 <h1>We bought bus 36.</h1><p>In the town auction. For the price of a good coat. We thought we were buying the destination blind. That was lot 35.</p>
 <div class="blindBox"><b>Roll the actual blind</b><div id="blindResult" role="status">6 &nbsp; YACHT BASIN</div>${act('blind','Turn crank ↻','','bevel')}</div>
 <p>Kit rode our last westbound to the red bench that summer. There’s a dent the exact size of his tape deck in the safety bar. He brought a parcel of spare batteries and a dog biscuit. He didn’t have a dog.</p>
 <p>The ${L('oldbus','old Sunday table')} survived. So did ${L('log','his recording log')}. Our ${L('forumBus','planning application for the bus')} has fared less well.</p>`);
let blindStep=0;
actions.blind=()=>{
 const lines=['6 WEST · PIER NINE','6 WEST · LANTERN ROW / D3','SORRY · NOT IN SERVICE','MARRY ME, FRAN?','SHE SAID TRY AGAIN WHEN YOU HAVE A CAR','6 · YACHT BASIN'];
 $('#blindResult').textContent=lines[blindStep++%lines.length]
};
layouts.search=(p,html)=>html;
page('cache','cache.finch.nu/','Finch • Saved copies','search',()=>`
 <div class="results"><div class="finch"><b>F</b><em>i</em><b>n</b><strong>c</strong><em>h</em><small>WEB CACHE</small></div>
 <div class="resultbar">Recently removed from Bellwether Bay &nbsp; · &nbsp; Saved copies</div>
 <article><h2>${L('oldbus','Bay Transit – Route 6 WEST / summer sheet')}</h2><p>The red bench terminus appears only on the old Sunday service.</p><span>www.baytransit.org/summer02/6w.htm • 19 Aug 2002</span></article>
 <article><h2>${L('original','Crownwater – Lantern Row site survey / original plate')}</h2><p>First version of photo 11, including the far shore. Replaced on the company’s site the following day.</p><span>www.crownwater.com/renewal/site.htm • 03 Mar 2003</span></article>
 <article><h2>${L('minutes','Council archive – agenda addendum 87B')}</h2><p>Message from a typist attached in error. Removed at the request of the clerk.</p><span>www.bellwetherbay.gov/meetings/87b.htm • 20 Aug 2002</span></article>
 <article><h2>${L('forgot','Sea Glass – about the fourth member')}</h2><p>One button that belonged to eleven houses. Site ceased answering in January.</p><span>www.seaglass-ring.org/door.htm • 12 Sep 2002</span></article>
 <p>Visit ${L('directory','Regional directory')} or enter search terms above to find the living web.</p></div>`);
page('directory','www.finch.nu/','Finch • Bellwether Bay web directory','search',()=>{
 const topics=[
 ['Personal homepages','Mira’s Low Tide|home','SIDE B sound map|kit','Plastic Venus|venus','Dead letters|forgot'],
 ['Town square','Kite Court · ring all 60 bells|kcHub','The Breakwater forums|forum','Lost and found|nbHub','After dark|adHub','Sea Glass webring|ring'],
 ['Public services','Civic records|council','Bottle Post|bottleHome','Bus timetables|bus','Harbor master|schedule'],
 ['Music and culture','WAKE 91.3 FM|radio','Festival program|festival','Local mixtapes|music','Comet cover collectors|stamps','No-Horse Horse Show|artHub'],
 ['Out on the water','HarborCam|cam','Tide predictions|tide','Signal Hill|signal','The salt club|salt'],
 ['Shops and businesses','Taffy’s bakery|bakery','Crownwater Renewal|crown','Old web cache|cache','Six of One|busclub']
 ];
 return `<div class="results"><div class="finch"><b>F</b><em>i</em><b>n</b><strong>c</strong><em>h</em><small>WEB DIRECTORY</small></div><div class="resultbar">Home ▸ Regional ▸ Bellwether Bay &nbsp; | &nbsp; Summer 2004</div>
 <div class="directories">${topics.map(([title,...entries])=>`<section><h2>${title}</h2>${entries.map(entry=>{const [label,id]=entry.split('|');return L(id,label)}).join('<br>')}</section>`).join('')}</div>
 <p><b>Webmaster’s pick</b> &nbsp; ${L('busclub','The proposal on the number six')}. Turn the crank a few times.</p><p>Missing pages? ${L('cache','Try a cached copy.')}</p></div>`
});
layouts.civic=(p,html)=>`<div class="civicBox">${p.cache?cacheNotice('20 AUG 2002','council'):''}
 <header><div class="townshield">${img('shell','')}</div><div>${L('council','BELLWETHER BAY')}<span>OFFICE OF THE TOWN CLERK</span></div></header>
 <div class="civicGrid"><nav>${navlist([['council','Public records'],['minutes','Minutes • 87B'],['schedule','Harbor schedule'],['signal','Signal Hill'],['tide','Tide table'],['festival','Festival guide'],['directory','Web directory']],'')}</nav><main>${html}</main></div>
 <footer>Town Hall, North Stairs · Accessible entrance through the library</footer></div>`;
page('council',civic,'Bellwether Bay • Notice of hearing','civic',()=>`
 <h1>Lantern Row renewal inquiry</h1>
 ${['hall','air'].includes(S.end)?`<div class="paperNote"><b>SUPPLEMENT 87C · RECEIVED</b><p>Duplicate audio testimony, both channels. Originals sealed. Eleven seats reserved on the public side, two at the clerk’s desk and one by the door for the lady who needs the breeze.</p><p>${L('end'+S.end,'A note from the depositor')}</p></div>`:''}
 <p class="folio">Case 87B &nbsp; · &nbsp; reopened 23 August 2004</p>
 <p>In 2002, eleven households petitioned against removal from the year-round register. The bundle retained in this office contains a protective sleeve and a handwritten card reading “PLAY BOTH SIDES.” The sleeve is empty.</p>
 <h2>Call for material</h2><p>For Monday’s review, the clerk seeks a <b>dated record of residence after July 1, 2002</b>. Owners’ names need not be published. Submissions may be heard in a closed session.</p>
 <p>Original applicant: ${L('claim','Crownwater Ltd. View their declaration')}. See also ${L('minutes','the missing addendum')}.</p>
 <div class="paperNote">“I put that cassette in the machine. I can tell you down to the color of the buttons.” &nbsp; — ${L('minutes','clerk’s copy')}</div>
 <p>${L('reply','Relay evidence to Mira')} · ${L('forumRow','Residents discuss the hearing')}</p>`);
page('minutes','cache.finch.nu/www.bellwetherbay.gov/meetings/87b.htm','Cached • The clerk’s missing addendum','civic',()=>`
 <h1>87B · addendum</h1><p class="folio">PRIVATE DRAFT — remove before upload</p>
 <p>Art,</p><p>I put that cassette in the machine. I can tell you down to the color of the buttons. One red one, two gray, the eject had a burn mark shaped like a hen.</p>
 <p>The applicant asked if he could borrow it. When he gave it back I played the first side. It was the sea with a little dog barking, over and over.</p>
 <p>Last night I heard the same dog on the hold music when I rang Crownwater.</p>
 <p>Get me a copy of the other side. Please do not put this in the minutes.</p>
 <p>— Dot</p>
 <p>${L('hold','Compare the hold music')} &nbsp; · &nbsp; ${L('kit','Find Kit’s other side')}</p>`,{cache:true,tags:'council tape'});
page('festival',civic+'parade/2002.htm','Comet Parade • Sunday 18 August 2002','civic',()=>`
 <h1>${img('comet','Twin-tail comet','sealPic')} Comet Parade 2002</h1>
 <p class="folio">Pier Nine &nbsp; / &nbsp; Sunday, August 18</p>
 <p>Two streaks for two centuries of the harbor light. Collect the matching <b>twin-tail comet</b> on any ${L('bottle','Bottle Post')} letter this summer.</p>
 <table class="gridtable"><tbody><tr><th>14:00</th><td>Paper boats. One per child, unless you brought your own paper.</td></tr><tr><th>16:55</th><td>${L('oldbus','Extra westbound six')} to the red bench. Last bus across the causeway before high water.</td></tr>
 <tr><th>17:00</th><td>${L('aircheck','WAKE festival special')} begins on 91.3 FM.</td></tr><tr><th>17:17</th><td>${L('schedule','The last ferry')} sounds two bells for the parade.</td></tr></tbody></table>
 <p>A correction: the advertised “live comet” is a local baton troupe. The astronomical body will return in 2161.</p>
 <p>${L('photoKit','One photograph taken that day')}</p>`);
page('schedule',civic+'harbor/180802.htm','Harbor log • Sunday signal sheet','civic',()=>`
 <h1>Harbor signals</h1><p class="folio">Sunday, 18 August 2002 &nbsp; · &nbsp; recorded times</p>
 <table class="gridtable"><thead><tr><th>Time</th><th>Signal</th><th>Source</th></tr></thead><tbody>
 <tr><td>16:40</td><td>One bell</td><td>Foot passengers board.</td></tr>
 <tr><td><b>17:17</b></td><td><b>Two bells</b></td><td>Last crossing from Pier Nine.</td></tr>
 <tr><td><b>17:30</b></td><td><b>Short, short, long</b></td><td>Signal Hill fog test.</td></tr>
 <tr><td>18:05</td><td>All clear</td><td>Causeway shut for high tide.</td></tr></tbody></table>
 <p>The delay to the horn test was agreed with a wedding at the registry office. The couple asked for a further delay during the photographs. This was refused.</p>
 <p>${L('aircheck','Compare the radio running order')} · ${L('tape','Back to the four clips')} · ${L('signal','Try the horn')}</p>`,{tags:'ferry bell fog test'});
page('signal',civic+'harbor/horn.htm','Signal Hill • test the horn','civic',()=>`
 <h1>Know your sound signals</h1><p>For schools. Press a button to try a signal and see what the keeper wrote about it.</p>
 <div class="horns">${act('horn','Two bells','bell','bevel')} ${act('horn','Short, short, long','light','bevel')} ${act('horn','Unidentified noise','cat','bevel')}</div>
 <div id="hornMessage" class="paperNote" aria-live="polite">Instructor’s note: no animals allowed on the upper landing.</div>
 <p>For actual times, use the ${L('schedule','Sunday signal sheet')}. The ${L('cam','HarborCam')} faces south from the steps.</p>`);
const hornMessages={bell:'Two ship’s bells. Last ferry of the afternoon. Someone used to wave two yellow towels from the last house.',light:'Two short blasts and a long one. A routine test, usually at half past five. The keeper takes his teeth out first.',cat:'A small, rising meow. This is the new keeper. His name is Concrete. The note about the upper landing has proved unenforceable.'};
actions.horn=(v,el)=>{sample(v,el);$('#hornMessage').textContent=hornMessages[v]};
page('tide',civic+'harbor/tables.htm','Bellwether tides • the night crossing','civic',()=>`
 <h1>When the road disappears</h1><p>On a spring tide the old causeway lay underwater for eighty minutes. Slide through one of its last afternoons.</p>
 <label for="waterline">Sunday August 18, 2002 &nbsp; <output id="waterTime">17:00</output></label>
 <div id="floodScene"><div class="walkway"></div><div class="waterfill"></div><div class="tidepost">D3</div></div>
 <input id="waterline" type="range" min="0" max="120" value="0" step="5" aria-label="Minutes after 5 PM"><p id="waterText" aria-live="polite">The number six has just crossed from the pier. The road is still dry.</p>
 <p>${L('original','See the last survey photograph')} · ${L('schedule','Read the signals')}</p>`);
document.addEventListener('input',e=>{
 if(e.target.id!=='waterline')return;
 const n=+e.target.value;$('#waterTime').textContent=(17+Math.floor(n/60))+':'+String(n%60).padStart(2,'0');
 $('.waterfill').style.height=(16+n*.48)+'%';
 $('#waterText').textContent=n<20?'The number six has just crossed from the pier. The road is still dry.':n<65?'Water finds its way through the stones. The last ferry has sailed.':n<90?'Only the tops of the railings show now. All eleven kitchens are on the far side of the water.':'This is why the surveyors found nobody at the door. Their only visit began at 18:30. Their van stayed on the mainland.'
});
layouts.radio=(p,html)=>`<div class="radioCase"><header>${L('radio','WAKE <b>91.3</b>')}<div>LOCAL RADIO FOR THE LONG WAY HOME</div></header>
 <nav>${navlist([['radio','ON AIR'],['aircheck','LOG BOOK'],['hold','ODD SOUNDS'],['music','REQUESTS'],['ring','WEB RING']],' &nbsp; + &nbsp; ')}</nav>
 <main>${html}</main><footer>250 WATTS FROM THE ROOF OF A DRY CLEANER &nbsp; / &nbsp; ${L('home','LOW TIDE')}</footer></div>`;
page('radio',fm,'WAKE 91.3 FM • all night local radio','radio',()=>`
 <h1>You’re up too?</h1>
 ${Court.radio()}
 ${S.end==='air'?`<div class="records"><p class="onair">PROGRAM CHANGE &nbsp; / &nbsp; YOUR STREET, LIVE</p><p>We were due to close at four. But we’ve still got twenty windows on hold and number six wants to give us a second take. All morning requests are cancelled, including my request to go home.</p>
 ${act('requestDoor','Take the next call »','','action')}<p id="caller" role="status"></p></div>`:''}
 <p class="onair">ON AIR &nbsp; ● &nbsp; Len’s graveyard shift / 00:00–04:00</p>
 <p>There’s a letter on my desk from the new marina people. Wind complaints, they say. Could I stop playing records with wind in them?</p>
 <p>I have lived on this coast thirty-one years. That would leave one record.</p>
 <div class="records">${act('record','Put the last record on →','','action')}<div id="onRecord" aria-live="polite"></div></div>
 <h2>From the shoebox</h2><p>${L('aircheck','Comet Parade 2002 · broadcast log')} &nbsp; / &nbsp; ${L('hold','The dog on the hold line')} &nbsp; / &nbsp; ${L('cut','Kit’s left channel')}</p>
 <p>Found one of our hand-printed green stars? ${L('static','Meet the transmitter club')}.</p>`);
actions.requestDoor=(_,el)=>{
 const calls=['“I put my radio on the floor so my downstairs neighbor could hear his old stairs.”','“Hello? We haven’t got a front door. Will a bell on a boat do?”','“Yes, hello, this is the tailor. The girl upstairs left her headphones on the landing. Tell her I’ve sewn up the cushion on the left one.”','[No words. Two spoons, in different houses, a third of a second apart.]'];
 const i=Number(el.dataset.caller||0);$('#caller').textContent=calls[i];el.dataset.caller=(i+1)%calls.length
};
actions.record=(_,el)=>{sample('cat',el);$('#onRecord').textContent='Concrete, the lighthouse cat, sings one unaccompanied note. Recorded with the windows shut. A second voice says “Good boy.” It’s the station manager.'};
page('aircheck',fm+'log/020818.txt','WAKE • August 18 show log','radio',()=>`
 <h1>Running order / Comet Parade</h1><p class="onair">SUN 18 AUG 2002 &nbsp; / &nbsp; 5 PM SPECIAL</p>
 <dl class="cueSheet">
 <dt>17:00</dt><dd><b>FOUR PIPS</b> then Bay Weather. Read the date in full, please. ${act('sample','▶ Hear','weather','bevel')}</dd>
 <dt>17:04</dt><dd>Call-in. Boy asks if we can keep talking for another thirty minutes so he can date a tape.</dd>
 <dt>17:09</dt><dd><b>GLASS BUOYS</b> / Paper Moons. Eight keyboard notes to the vocal. ${act('sample','▶ Hear','song','bevel')}</dd>
 <dt>17:14</dt><dd>Leave mic open for the harbor, right through the last ferry and the fog test.</dd>
 <dt>17:35</dt><dd>Boy calls back. Thanks us. Asks if we can play the weather again because his sister likes the pips.</dd></dl>
 <p>${L('schedule','Harbor signal times')} &nbsp; / &nbsp; ${L('tape','Return to the tape deck')}</p>`,{tags:'radio log broadcast Kit Sunday'});
page('hold',fm+'loose/dog.htm','WAKE • Dog on the line','radio',()=>`
 <h1>One dog. Two recordings.</h1>
 <p>A listener found this on Side A of a field tape. Then she rang the marina company. Use the buttons to compare the sound signatures.</p>
 <div class="compareAudio">${act('dogclip','Side A · Kit’s shore tape','A','bevel')} ${act('dogclip','Crownwater · hold loop','B','bevel')}<div id="dogWave" aria-live="polite">Select a recording.</div></div>
 <p>${L('minutes','What the clerk saw')} &nbsp; / &nbsp; ${L('claim','The company’s statement')} &nbsp; / &nbsp; ${L('kit','Side B')}</p>`);
let heardDogs=new Set();
actions.dogclip=(id,el)=>{
 heardDogs.add(id);
 if(audioReady()){
  stopMusic();stopClip();clipBus=bus();let t=context.currentTime+.05;
  for(let off of [.06,.26,1.14]){note(clipBus,62,t+off,.25,.25,'triangle',.52);note(clipBus,69,t+off,.23,.09,'sine',.51)}
  note(clipBus,83,t+1.86,.13,.14,'sine',1.25);
  if(id==='B')note(clipBus,66,t+2.25,.78,.13);
  clipTimer=setTimeout(stopClip,3200)
 }
 const wave=Array.from({length:84},(_,i)=>'<i style="height:'+(3+Math.round(30*Math.max(0,1-Math.min(...[4,11,40,66].map(v=>Math.abs(v-i)))/6)*(.4+.6*Math.abs(Math.sin(i)))))+'px"></i>').join('');
 $('#dogWave').innerHTML=`<div class="barks">${wave}</div><b>${id==='A'?'A · shoreline':'B · please hold'}</b> Two little barks. A pause, a third bark and a bicycle bell.${id==='B'?' Then the company jingle.':''}${heardDogs.size===2?'<p class="onair">Same dog. Same bell. Same tiny hiccup in the tape, down to a hundredth of a second. Someone at Crownwater had the original cassette.</p>':''}`
};
layouts.crown=(p,html)=>`<div class="crownBox">${p.cache?cacheNotice('3 MAR 2003','claim'):''}
 <header><div>${L('crown','<i>≋</i> Crown<span>water</span>')}<small>COASTAL RENEWAL LIMITED</small></div><em>A clearer horizon.</em></header>
 <nav>${navlist([['crown','Our vision'],['claim','Site declaration'],['faq','Your questions'],['council','Public inquiry']],' &nbsp; | &nbsp; ')}</nav>
 <main>${html}</main><footer>© 2004 Crownwater Coastal Renewal Ltd. &nbsp; · &nbsp; ${L('directory','Regional partners')}</footer></div>`;
const comparePic=old=>`<div class="survey"><div id="surveyPlate">${img(old?'before':'after',old?'Eleven painted houses on a narrow spit of land':'Empty shore with a small stand of trees')}</div><div class="photoCaption" id="surveyText" aria-live="polite">${old?'First upload: eleven houses. Look for the purple door on the right.':'Revised plate 11: natural shoreline, 18 August 2002.'}</div>
 <div class="compareControls">${act('plate','March 3 · original','before','bevel')} ${act('plate','March 4 · revision','after','bevel')}</div></div>`;
actions.plate=v=>{
 const old=v==='before';$('#surveyPlate').innerHTML=img(v,old?'Eleven houses on the shore.':'Only the shoreline remains.');
 $('#surveyText').textContent=old?'Eleven front doors. Same boat, same gulls, same slice of afternoon.':'A day later, even the reflections are gone. The little group of trees was pasted in twice.';
 if(old&&!S.clips.includes('original'))track('original')
};
page('crown',coast,'Crownwater • A clearer horizon','crown',()=>`
 <h1>The natural choice.</h1>${img('after','A sunny, empty headland','widepic')}
 <p>A new marina, new moorings and a chance to bring people to the previously uninhabited spit. We think the best view in the bay deserves to be shared.</p>
 <p>${L('claim','Land use and historic occupancy »')} &nbsp; ${L('faq','What our neighbors are asking »')}</p>
 <div class="oops"><b>NOTICE TO WEB TEAM</b> &nbsp; Please clear the ${L('original','old survey plate')} from all caches before the presentation. We still have one with washing on the line.<br>Also, who left ${L('kcPlate','the Kite Court comparison tool')} on the public server?</div>`);
page('claim',coast+'renewal/site.htm','Crownwater • Occupancy declaration','crown',()=>`
 <h1>Historic occupancy</h1>
 <div class="declaration"><b>Declaration 11A · Revised March 4, 2003</b><p>“From <strong>July 1, 2002</strong> to the start of works in January 2003, no one lived on Lantern Row. Its eleven summer cottages stood vacant. No permanent household was displaced.”</p></div>
 ${comparePic(false)}
 <p>Data source: one site inspection on August 18 at 18:30. ${L('tide','Road access report')} · ${L('original','Cached original')} · ${L('council','Council hearing')}</p>
 <p>${L('reply','Write to Mira about this statement »','action')}</p>`,{tags:'company corporate houses residents Crownwater lie'});
page('original','cache.finch.nu/www.crownwater.com/renewal/site.htm','Cached • Eleven front doors','crown',()=>`
 <h1>Site survey · plate 11</h1>${comparePic(true)}
 <p>Photo taken facing Lantern Row, August 18, 2002. The door of number eleven is painted purple.</p>
 <div class="oops">Production: take the cottages out of the rendering. Be sure to change the caption to “natural shoreline.” This is going in the occupancy pack.</div>
 <p>${L('claim','Compare the signed declaration')} · ${L('map','Find Lantern Row on Kit’s map')} · ${L('council','Town Hall')}</p>`,{cache:true});
page('faq',coast+'renewal/faq.htm','Crownwater • Your questions','crown',()=>`
 <h1>You asked. We listened.</h1>
 <h3>Where can I see the original site?</h3><p>See our ${L('claim','published declaration')}. The word “original” in earlier versions of this page referred to image resolution.</p>
 <h3>I recognize my dog in your hold music.</h3><p>Our contractors use only regionally sourced sounds. ${L('hold','Listen to an independent comparison')}.</p>
 <h3>Will you preserve our old front doors?</h3><p>We think you’ll enjoy the lobby of the new yacht club, where each cubicle door will be painted a different color. The last one is purple.</p>
 <p>${L('forumRow','Read replies from former residents')}</p>`);

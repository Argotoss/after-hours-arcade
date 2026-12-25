'use strict';
const navlist=(items,sep=' &nbsp;·&nbsp; ')=>items.map(([id,text])=>L(id,text)).join(sep);
const fail=(el,msg)=>{const box=el.querySelector('.fail');box.textContent=msg;box.focus({preventScroll:true});box.scrollIntoView({block:'nearest'})};
const failBox='<div class="fail" role="status" tabindex="-1"></div>';
const options=(pairs,placeholder='Choose…')=>'<option value="">'+placeholder+'</option>'+pairs.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
const cacheNotice=(date,id)=>`<div class="cacheNotice">Finch saved this copy on <b>${date}</b>. Links may lead to newer pages. &nbsp; ${L(id,'Current page')} · ${L('cache','All snapshots')}</div>`;
const bottleBase='www.bottlepost.org/';
layouts.bottle=(p,html)=>`<div class="postOffice">
 <header>${L('bottleHome',img('bottle','')+'Bottle<span>Post</span>')}<i>Throw a line from the coast!</i></header>
 <nav>${navlist([['bottleHome','Welcome'],['booths','Booth finder'],['bottle','Track #391'],['status','Service notices'],['letters','Late letters'],['stamps','Collector’s corner']])}</nav>
 <div class="postPaper">${html}</div><footer>Bellwether Bay Public Internet Project &nbsp; • &nbsp; ${L('guest','Return to Low Tide')} &nbsp; • &nbsp; ${L('directory','Regional directory')}</footer></div>`;
const stampPair=()=>`<div class="stamps"><figure>${img('shell','Blue scallop shell')}<figcaption>Blue scallop</figcaption></figure><figure>${img('comet','Orange comet with two tails')}<figcaption>Twin-tail comet</figcaption></figure></div>`;
page('bottle',bottleBase+'delivery/0391.htm','Bottle Post • Trace a delivery','bottle',()=>`
 <h1>Trace a delivery</h1>
 <div class="stub">${stampPair()}<div><b>PUBLIC TERMINAL &nbsp; | &nbsp; Nº 0391</b><br>TO: /~mira/guestbook.htm<br>FROM: kit / side b<br>RECEIVED: 28 AUG 2004 00:17<br><span class="overprint">DELIVERED</span></div></div>
 ${S.receipt?`<h2>Record matched</h2><p>Posted at Pier Nine on August 18, 2002. The original disk is readable.</p><p>${L('packet','Open the dispatch record and attachment »','action')}</p>`:`
 <h2>Where and when was this sent?</h2>
 <p>The delivery date is on the slip. For the <b>original dispatch record</b>, match both ink marks against the old indexes. Some booths closed years ago.</p>
 <form id="traceForm"><label>Booth location <select name="station" required>${options([['pier','Pier Nine'],['arcade','West Arcade'],['hall','Lifeboat Hall'],['hill','Signal Hill']])}</select></label>
 <label>Stamp issue <select name="year" required>${options([['2000','2000'],['2001','2001'],['2002','2002'],['2003','2003'],['2004','2004']])}</select></label>
 <button class="action">Trace delivery »</button>${failBox}</form>`}
 <div class="clueLinks"><b>Reference desk</b><br>${L('booths','Blue marks · booth directory')} &nbsp; / &nbsp; ${L('stamps','Orange marks · annual stamp album')}</div>
 <p>Having trouble? ${L('status','Late or misdated messages')}</p>`);
forms.traceForm=(data,f)=>{
 const booth=data.get('station')==='pier',year=data.get('year')==='2002';
 if(booth&&year){S.receipt=true;visit('packet');return}
 fail(f,!booth&&!year?'Neither mark matches. Check the blue booth directory and the orange album.':!booth?'The year matches. Check which public booth used the blue scallop.':'The booth matches. Compare the tails of the orange comet in the annual album.')
};
page('packet',bottleBase+'delivery/0391/dispatch.log','Original dispatch • packet 391','bottle',()=>S.receipt?`
 <h1>Packet 391 &nbsp; / &nbsp; original dispatch</h1>
 <div class="stub">${stampPair()}<div><b>PIER NINE · TICKET HALL</b><br>18 AUG 2002 &nbsp; 17:56 &nbsp; SUN<br>NETWORK UNAVAILABLE<br>SAVE TO LOCAL OUTBOX? <b>YES</b><br>KEEP ORIGINAL TEXT? <b>YES</b></div></div>
 <p><b>Reconciliation, 28 August 2004.</b> At 00:16 the old booth disk was brought online. ${L('letters','Nineteen items')} left the local outbox. This one reached its destination at 00:17. No edits. No scheduled delivery.</p>
 <p>Most public sites discard attachments. A text copy is still lodged here.</p>
 <div class="ticket"><small>BELLWETHER BAY TRANSIT · SINGLE</small><strong>6 &nbsp; WEST</strong>PIER NINE → TERMINUS<br>16:55 &nbsp; SUNDAY &nbsp; 18 AUG 02<br><small>pencil on reverse: m, use the map on my site.</small></div>
 <p>${L('map','Follow Kit’s note to his sound map »','action')}</p>
 <p>Also see ${L('bus','Bay Transit timetables')}, ${L('repair','the person who found the disk')} and ${L('guest','the posted message')}.</p>`:`<h1>Dispatch record sealed</h1><p>First ${L('bottle','match both postmarks on the receipt')}.</p>`,{requires:()=>S.receipt});
page('bottleHome',bottleBase,'Bottle Post • Throw a line','bottle',()=>`
 <h1>Mail with a little sand in it.</h1><p>When the bus leaves in two minutes and there’s no stamp in your pocket, use a blue public booth. A minute of typing is free. We supply the envelopes, the telephone line and the salt air.</p>
 <h2>Even if the little lamp goes out?</h2><p>Yes. A message accepted by a booth stays on that booth’s disk until it can call the mail server. We print the date it gets through. Your original postmark stays in the ${L('bottle','dispatch record')}.</p>
 <p>As of March 2004 we can no longer accept new messages. We are a read-only service. Please keep your receipt.</p>
 <div class="clueLinks">This summer’s project: ${L('repair','bring the last outboxes home')}. Have a retired stamp? ${L('stamps','Tell the collectors')}.</div>`);
page('booths',bottleBase+'terminals.htm','Booth directory • blue marks','bottle',()=>`
 <h1>Blue terminal marks</h1><p>The rubber dies belong to the buildings. Match the shape first. The orange marks beside them are a ${L('stamps','different series')}.</p>
 <table class="gridtable"><thead><tr><th>Mark</th><th>Public booth</th><th>Where to look</th></tr></thead><tbody>
 <tr><td>Oars</td><td>West Arcade</td><td>Between the crane games, right of change.</td></tr>
 <tr><td>Anchor</td><td>Lifeboat Hall</td><td>Under the framed sweater.</td></tr>
 <tr><td>${img('shell','Blue scallop','seal')} Scallop</td><td><b>Pier Nine</b></td><td>Ferry ticket hall. ${L('repair','Retired 18 Aug 2002')}.</td></tr>
 <tr><td>Starfish</td><td>Signal Hill</td><td>At the bottom of the spiral stair.</td></tr></tbody></table>
 <p>The booth at the pier was painted primrose to match the ticket machines. Its stamp was blue like all the others.</p>
 <p>${L('bottle','« Return to delivery #391')} &nbsp; · &nbsp; ${L('cam','See the pier tonight')}</p>`);
page('status',bottleBase+'service.htm','Outbox restoration bulletin','bottle',()=>`
 <h1>Service notices</h1><h3>28 August 2004 · Pier Nine</h3>
 <p>Some users will have received old mail overnight. A disused terminal was connected to a working line at 00:16. This released its outbox by design. Old letters may be upsetting. We are sorry for the lack of warning.</p>
 <h3>1 March 2004 · End of service</h3><p>All four sites closed to new messages today. We’ll keep the tracking pages online through the end of summer. The West Arcade cabinet is now a change machine.</p>
 <h3>18 August 2002 · Marine cable cut</h3><p>Pier Nine lost service at 15:10. Engineers found no live line at the ticket hall. The keys were returned to the Port Authority that evening.</p>
 <p>${L('repair','Read the repair thread')} &nbsp; · &nbsp; ${L('bottle','Look up a letter')}</p>`);
layouts.stamps=(p,html)=>`<div class="stampBook"><header>✷ &nbsp; Pepper’s Postmarks &nbsp; ✷<small>the world in a rectangle, since 1997</small></header><main>${html}</main><footer>${navlist([['stamps','My album'],['festival','Festival guide'],['bottle','Track a letter'],['forum','Chat']])}</footer></div>`;
page('stamps','stamps.tinroof.net/','Pepper’s Postmarks • annual album','stamps',()=>`
 <h1>Orange festival issues</h1><p>Until March, Bottle Post changed the little orange slug every January. The townsfolk voted at the previous summer’s fair. I voted for the radish five years running.</p>
 <div class="album"><section><b>2000 • Gull</b><p>Looks like a check mark unless you lean on the handle.</p></section>
 <section><b>2001 • Comet</b><p>One tail. Don’t confuse it with next year’s double!</p></section>
 <section>${img('comet','Orange comet with two tails')}<b>2002 • Twin-tail comet</b><p>Two streaks and a fat star. ${L('stampold','The Sunday cover »')}</p></section>
 <section><b>2003 • Jellyfish</b><p>Four tails. I know they’re tentacles, thank you.</p></section>
 <section><b>2004 • Radish</b><p>At last. They closed the booths in March.</p></section></div>
 <p>${L('booths','Blue marks tell you the booth.')} &nbsp; ${L('bottle','Return to the receipt »')}</p>`);
page('stampold','stamps.tinroof.net/cover-02.htm','A last-day cover • August 2002','stamps',()=>`
 <h1>Last-day cover, quite by accident</h1><div class="stub">${stampPair()}<div>18 AUG 2002<br>PIER NINE<br>Bellwether Bay</div></div>
 <p>This little pair came from the ferry terminal at ten to three on the afternoon of the ${L('festival','Comet Parade')}. Scallop on the left, orange double tail on the right.</p>
 <p>The boy in the red jacket behind me wanted to know where you plugged in a tape machine. I said I thought he’d need the internet for that. One of us misunderstood the other.</p>
 <p>Mine came through. ${L('status','The booth went down twenty minutes later.')}</p>`);
// Kit's audio archive
const kitBase='www.shoalnet.net/~sideb/';
layouts.sideb=(p,html)=>`<div class="sideCase"><header><div>${L('kit','SIDE <b>B</b>')}<small>FIELD RECORDINGS &nbsp; // &nbsp; BELLWETHER BAY</small></div><div class="level" aria-hidden="true">${Array.from({length:44},(_,i)=>'<i style="height:'+(8+Math.round(Math.abs(Math.cos(i*i*.32))*32))+'px"></i>').join('')}</div></header>
 <nav>${navlist([['kit','01 index'],['map','02 sound map'],['log','03 recording log'],['liner','04 notes'],['home','05 minnow']],' &nbsp; / &nbsp; ')}</nav>
 <main>${html}</main><footer>LOOP OFF &nbsp; ▪ &nbsp; DOLBY OFF &nbsp; ▪ &nbsp; LAST EDIT: 23 AUG 2002</footer></div>`;
page('kit',kitBase,'SIDE B • Kit’s recordings','sideb',()=>`
 <div class="splitArt">${img('cassette','A hand labelled cassette. Side B, Open Doors, 18 Aug.')}
 <div><h1>what you hear when the song’s over</h1><p>i’m kit. i tape the places in between. i go there on a bus because that’s how far a side of a c90 gets you.</p></div></div>
 <p><b>new 23/08:</b> the track m asked for is up. i filed it by the <strong>last stop</strong> on the ticket i sent her. there’s a faulty index on the transfer. spot the joins for me?</p>
 <p>${L('map','[ choose a square on the sound map ]','action')}</p>
 <h2>other sounds</h2><p>hear the ${L('log','boiler, turnstile and runaway spoon')}. or read the small print about ${L('liner','other people’s voices')}.</p>
 <p>if you missed my note you can still ${L('bottle','trace the postcard')} or ask the ${L('busclub','bus spotters')}.</p>`);
page('log',kitBase+'log.txt','Recording log • Kit, August 2002','sideb',()=>`
 <h1>august, uncut</h1>
 <h3>08 / 08 &nbsp; arcade</h3><p>turnstile takes an e flat on the way in, d flat on the way out. wrote down that fact. missed my bus.</p>
 <h3>16 / 08 &nbsp; kitchen</h3><p>m talks back to the kettle as it climbs the scale. one tea spoon fell behind the cooker and kept rattling for seventeen minutes. it coincided with the boiler twice. ${act('sample','▶ spoon test','bell','bevel')}</p>
 <h3>18 / 08 &nbsp; westbound six</h3><p>last stop with the red bench. walked to the far door and back. voices through the right mic. hinges through the left. the radio leaks onto both. stopped the deck for every bus that came back across the spit.</p>
 <h3>22 / 08 &nbsp; transfers</h3><p>left the files with the ${L('radio','station')} too. they offered to remove all the hiss. said i’d rather they removed my singing.</p>
 <p>${L('oldbus','saved a route for you')} &nbsp; / &nbsp; ${L('map','sound map')}</p>`);
page('liner',kitBase+'permission.htm','Other people’s voices • Side B','sideb',()=>`
 <h1>if you borrow a sound</h1>
 <p>a door belongs to whoever opens it. please ask first.</p>
 <p>everyone who spoke on the sunday tape said yes to m and yes to the people in the town hall listening in the room. only some said yes to radio. there’s a left channel without names for that.</p>
 <p>i tucked a copy in the ${L('ring','sea glass ring')}. three people held on to a bit each. ask for the <b>green stamps</b>. it’ll make sense when you’ve heard the whole tape.</p>
 <p>and if your copy says “seal noises” on the box, sorry, i needed a box.</p><p>${L('map','return to the sound map')} / ${L('cut','left channel')}</p>`);
const cells=[
 ['A1','Orchard','four bees circling a single fallen plum. quieter each time.','bakery'],['B1','North End','someone is practising scales on a plastic flute. the dog’s a semitone off.','radio'],['C1','School','gym hall with the doors locked. the sound of one ball finishing a bounce.','festival'],['D1','Signal Hill','wire singing against the mast. it’s high up here.','signal'],['E1','Fort','seabirds shouting straight into the mic. sorry.','salt'],
 ['A2','West Arcade','turnstile coming back in d flat.','log'],['B2','Town Hall','rubber chair legs on lino. all sixty at once.','council'],['C2','Market','there’s a six o’clock price for plums. it’s a lot like the five o’clock one.','bakery'],['D2','Ferry office','ticket punch clicking like two teeth.','booths'],['E2','Inlet','nothing on the bottom but somebody’s navy shoe.','salt'],
 ['A3','Hill Road','clutch on a milk lorry heading uphill in first.','busclub'],['B3','Depot','two drivers trying to agree what time it is.','bus'],['C3','Pier Nine','the little chime the booth makes when you touch a key. this was where i got on.','bottle'],['D3','Lantern Row','','tape'],['E3','Yacht Basin','loops of rope slapping a mast. no red bench here. you want the old sunday timetable.','oldbus'],
 ['A4','Dog Park','cello practising in the last house. nobody throws the ball.','venus'],['B4','Old Quarry','the longest echo in the bay, provided the wind’s behaving.','cam'],['C4','Open water','turned the tape over.','tide'],['D4','South Bar','coins in a metal bucket on the dredger.','crown'],['E4','East Hook','shells shifting under a parked caravan.','salt']
];
page('map',kitBase+'map.htm','Sound map • Where the bus turns round','sideb',()=>`
 <h1>where the bus turns round</h1>
 <p>tap the square at the <b>last stop of my sunday ride</b>. use the timetables from my summer. someone’s always moving things.</p>
 <div class="mapdesk"><div class="maplabels"><span></span>${[...'ABCDE'].map(x=>'<b>'+x+'</b>').join('')}</div><div class="mapbottom"><div class="mapnums"><b>1</b><b>2</b><b>3</b><b>4</b></div>
 <div class="mapimg">${img('map','A five-column, four-row street map of Bellwether Bay. Each square can be opened.')}<div>${cells.map(([k])=>act('cell',k,k,S.place&&k==='D3'?'foundcell':'')).join('')}</div></div></div></div>
 <div id="mapmessage" role="status">${S.place?L('tape','D3 · Lantern Row — play the recovered tape »'):'[ select a grid square ]'}</div>
 <div class="pagejump">${L(S.receipt?'packet':'bottle','ticket with my letter')} ${L('log','recording log')} ${L('bus','bay transit')} ${L('cache','old web pages')}</div>`);
actions.cell=k=>{
 const [key,name,detail,id]=cells.find(row=>row[0]===k);
 if(k==='D3'){S.place=true;visit('tape');return}
 $('#mapmessage').innerHTML=`<b>${key} / ${name}.</b> ${detail} ${L(id,'[ related page ]')}<br><small>no sunday tape in this square. try another.</small>`
};
const fragments={
 weather:['Forecast','Four clean pips. “Bay weather at the top of the hour.” Someone unscrews a thermos.'],
 bell:['Last crossing','Two ship’s bells. A woman tells a child to wave the ferry off. A screen door slaps.'],
 song:['Paper Moons','Eight notes on a cheap keyboard. “Glass Buoys,” says the announcer. A chair scrapes.'],
 light:['Fog test','Short, short, long. “Signal Hill testing.” A dog sneezes into the quiet that follows.']
};
const mixOrder=['weather','song','bell','light'];
function deck(){
 if(!S.place)return `<h1>no square selected</h1><p>${L('map','locate the end of the bus route first.')}</p>`;
 return `<div class="splitArt">${img('cassette','Open Doors, tape B')}<div><h1>D3 / Lantern Row</h1><p>“all the doors open”<br>sunday 18 aug 02 · after five<br>four signal clips / index scrambled</p></div></div>
 ${S.tape?`<p class="success">INDEX RESTORED. ${L('master','Play the whole transfer »')}</p>`:''}
 <p>put the four sounds in time order, earliest first. the ${L('aircheck','radio log')} and the ${L('schedule','harbor sheet')} have the times. captions include every clue.</p>
 <div id="deck">${deckControls()}</div>
 <p>${L('map','« map')} &nbsp; / &nbsp; ${L('liner','permission slip')}</p>`
}
function deckControls(){
 return `<div class="fragments">${['light','bell','weather','song'].map((k,i)=>`<section class="${S.mix.includes(k)?'inmix':''}"><div><b>${String.fromCharCode(65+i)} &nbsp; ${fragments[k][0]}</b><button type="button" class="bevel" aria-label="Hear ${fragments[k][0]}" data-val="${k}" data-act="sample">▶ Hear</button></div><p>${fragments[k][1]}</p>
 <button class="addClip" aria-label="Add ${fragments[k][0]} to sequence" data-act="addclip"  data-val="${k}" ${S.mix.includes(k)?'disabled':''}>${S.mix.includes(k)?'Position '+(S.mix.indexOf(k)+1):'+ Add to sequence'}</button></section>`).join('')}</div>
 <div class="mixlist" role="group" aria-label="Clip order. Select a clip to remove it.">${[0,1,2,3].map(i=>S.mix[i]?act('unclip',(i+1)+'. '+fragments[S.mix[i]][0]+' ×',S.mix[i]):'<span>'+(i+1)+'. —</span>').join('')}</div>
 <div class="mixnote" role="status">${mixMessage()}</div>
 <div class="mixrow">${act('clearmix','Clear sequence','','bevel')} ${act('splice','Restore index »','','action')}</div>${failBox}`
}
function refreshDeck(target){
 const viaKeyboard=document.activeElement?.matches(':focus-visible');
 stopClip();persist();
 $('#deck').innerHTML=deckControls();
 if(!target)return;
 const el=$(target);
 if(viaKeyboard)el?.focus({preventScroll:true});
 if(viaKeyboard||S.mix.length===4)el?.scrollIntoView({block:'nearest'});
}
Object.assign(actions,{
 addclip:k=>{if(!S.mix.includes(k))S.mix.push(k);refreshDeck(S.mix.length===4?'[data-act=splice]':'[data-act=unclip][data-val='+k+']')},
 unclip:k=>{S.mix=S.mix.filter(x=>x!==k);refreshDeck('[data-act=addclip][data-val='+k+']')},
 clearmix:()=>{S.mix=[];refreshDeck('[data-act=addclip]')},
 splice:()=>{
  if(S.mix.length<4){fail($('#deck'),'Add all four clips before restoring the index.');return}
  if(S.mix.join()!==mixOrder.join()){fail($('#deck'),'Time jumps backwards. Compare the radio log with the harbor sheet for Sunday after five. Select a clip in the sequence to remove it.');return}
  S.tape=true;visit('master')
 }
});
page('tape',kitBase+'d3/index.htm','D3 • Open Doors • tape transfer','sideb',deck,{requires:()=>S.place});
page('master',kitBase+'d3/open-doors.txt','Open Doors • complete transfer','sideb',()=>S.tape?`
 <h1>all the doors open</h1><div class="timecode">SIDE B &nbsp; / &nbsp; 18 AUG 02 &nbsp; / &nbsp; 17:00 – 17:36</div>
 <p class="fineprint">Complete text transfer, with names withheld. Sound cues are playable on the ${L('tape','index')}.</p>
 <div class="transcript">
 <p><b>00:00</b> [Four pips. Radio: “Sunday, August eighteenth, two thousand and two. You’re listening to the last day of the Comet Parade.”]</p>
 <p><b>KIT</b> &nbsp; Tell me what you see from your front door.</p>
 <p><b>NO. 1</b> &nbsp; Your stupid microphone. Your laces are undone.</p>
 <p><b>NO. 2</b> &nbsp; I see the postman balancing his bicycle against my good window again.</p>
 <p><b>NO. 3</b> &nbsp; We got one of their forms. “Number of permanent occupants.” Somebody’d filled in the zero. In ink.</p>
 <p><b>09:02</b> [“Glass Buoys” on the radio. A chair dragged over the sill.]</p>
 <p><b>NO. 4</b> &nbsp; I’ve lived here sixteen years. Someone from Crownwater said it only counts if you sleep here. Well, these days, not much.</p>
 <p><b>NO. 5</b> &nbsp; Can he put us on his bit of internet? Just the doors. My boy’s got a name nobody else has.</p>
 <p><b>NO. 6</b> &nbsp; We’re going to town hall together on Tuesday. Write all eleven addresses on one bit of paper. They can’t lose one without losing them all.</p>
 <p><b>17:31</b> [Two bells. The last ferry. From numbers seven to ten, one after another: “Here.” “Here.” “Still here.” “We live here too.”]</p>
 <p><b>NO. 11</b> &nbsp; I see my grandson. His coat’s too small. He said he was recording a present for his sister. Now look, he’s gone and done a census.</p>
 <p><b>30:08</b> [Two short blasts and a long one. A dog sneezes. Everyone laughs. Eleven front doors close, one by one.]</p>
 <p><b>KIT</b> &nbsp; That last one sticks. You have to lift it a little. You remember.</p>
 </div>
 <div class="tailBox">${S.sections.tail?tailText():act('tail','▶ Roll past the end of Side B…','','bevel')}</div>
 <p>Filed with ${L('council','the petition')}. Compare with ${L('claim','Crownwater’s occupancy statement')}. Check ${L('liner','the permission slip')} before sharing.</p>
 <p>${nextLead()} &nbsp; ${L('cut','listen to the other channel')}</p>`:`<h1>Incomplete index</h1><p>Restore the ${L('tape','four clips')} on the sound map first.</p>`,{requires:()=>S.tape});
function mixMessage(){
 const n=S.mix.length;
 if(!n)return 'Choose four sounds, earliest first. Click a placed clip to remove it.';
 const extra=S.mix[0]==='weather'&&S.mix[1]==='song'?' A join clicks into place. Kit whispers, “Gran, did you bring eleven cups?”':'';
 return n+'/4 in sequence.'+extra
}
function tailText(){
 return `<div class="transcript"><b>36:14 &nbsp; / &nbsp; leader</b><p>[Two taps on glass. Two more from behind a wall.]</p><p><b>KIT</b> &nbsp; How do you want it to end?</p><p><b>NO. 11</b> &nbsp; Backwards, pet. So we can all come home.</p>
 <p>${act('sample','▶ Play the taps','knock','bevel')} &nbsp; ${L('liner','The other channel')}</p></div>`
}
actions.tail=()=>{S.sections.tail=1;persist();$('.tailBox').innerHTML=tailText();$('.tailBox button').focus({preventScroll:true});$('.tailBox').scrollIntoView({block:'nearest'})};
// Copies of posts sent to public guestbooks. The other twelve letters stay private.
const lateMail=[
 ['385','the Ferrymen’s Choir','Any bass with a clean shirt','I need one man to stand in the back row and mouth the word “anchor.” The mayor is watching.','We got a man. The mayor’s office has requested the shirt back.','forum','Noticeboard'],
 ['386','the observatory','A correction for the sky atlas','That large object over the south roof at 21:15 last night was the lid of my barbecue. It came down in the schoolyard.','The society has classified it as an artificial satellite. The lid is on display over the kettle.','nbMap','South Roof atlas'],
 ['387','West Arcade','Found, front left pocket','Someone left a very small ring by the change machine. I gave it to a girl carrying what appeared to be a long cat.','Fran has just put the telephone down on me. The “long cat” had a little silver bell around its neck.','venus','The animal in question'],
 ['388','the requests page','For my husband on the last ferry','Len, could you play the one that sounds like a glass falling forever? He’s nervous about his first crossing as captain.','He was listening in his kitchen tonight. It’s been two years and he still buttons his jacket before he answers the phone.','radio','Requests and dedications'],
 ['389','the amateur bakers’ exchange','Emergency substitution','I am one egg short and the guests can see me through the kitchen window. Can I put in a second lemon?','Dear, I am so sorry. Are the guests still there?','bakery','Taffy’s answer sheet'],
 ['390','the timetable club','Please let the 17:45 back across','The boy with the tape deck needs the bus to wait at the red bench. He’s got one more house to do. I will pay the five minutes out of my break.','We waited. He spent the whole ride back holding the machine away from the floor. Like there was water in it.','oldbus','The old Sunday timetable'],
 ['391','Low Tide','Minnow','you said you forgot what our street sounds like with all the doors open. i got the whole row on one tape.','There’s a girl at the other end of this one still looking for an answer.','guest','Read the full entry']
];
function paperMail(i,flipped){
 const [id,to,subject,front,back,dest,label]=lateMail[i];
 return `<div class="paperAddress"><b>BP ${id}</b> &nbsp; / &nbsp; ${flipped?'PENCIL NOTE · 28 AUG 04':'POSTED TO '+to.toUpperCase()}</div>
 <div class="paperBody ${flipped?'scribbled':''}"><b>${subject}</b><p>${flipped&&id==='391'&&S.end?'Mira wrote back. She kept the little noises.':flipped?back:front}</p></div>
 <div class="flipActions">${act('flipmail',flipped?'See original post':'Read the reply on the back »',i,'bevel')} ${L(dest,label)}</div>`
}
page('letters',bottleBase+'delivery/public-bag.htm','The nineteen late letters','bottle',()=>`
 <h1>The nineteen late letters</h1>
 <p>Twelve went to private mailboxes. Here are the seven that arrived on public boards. We penciled in the replies we got before one this morning.</p>
 <div class="pigeonholes">${lateMail.map(([n,,subject],i)=>`<button data-act="envelope" data-val="${i}" aria-label="Letter ${n}, ${subject}" aria-pressed="${i===5}">${ico('mail')}<b>${n}</b></button>`).join('')}</div>
 <div id="paperMail" data-side="front" aria-live="polite">${paperMail(5,false)}</div>
 <p>${L('bottle','Trace letter #391')} &nbsp; / &nbsp; ${L('repair','How the disk came back online')}</p>`);
function turnMail(i,back){
 const desk=$('#paperMail');desk.dataset.side=back?'back':'front';desk.innerHTML=paperMail(i,back);
 document.querySelectorAll('.pigeonholes button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.val===String(i)?'true':'false'))
}
actions.envelope=v=>turnMail(+v,false);
actions.flipmail=v=>{turnMail(+v,$('#paperMail').dataset.side==='front');$('#paperMail button').focus({preventScroll:true})};

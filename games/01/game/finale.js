'use strict';
const evidence={
 guest:['A message for Minnow','Kit’s guestbook entry says he recorded the street. He left a direction: “start where the bus turns round.”'],
 photoKit:['The last photograph','Mira remembers Kit taking his recorder on the bus from Pier Nine, Sunday, August 18, 2002.'],
 about:['September 2002','Kit died in hospital in September 2002. Mira has kept his site online.'],
 stamps:['The orange issue','The twin-tail comet was the 2002 Bottle Post stamp. The 2001 version had only one tail.'],
 booths:['The blue mark','The scallop belonged to the public booth at Pier Nine.'],
 packet:['The original dispatch','Kit’s letter sat on the Pier Nine disk from 17:56 on Sunday, August 18, 2002, until the outbox reconnected tonight. Its ticket reads 6 WEST.'],
 repair:['The repair crew','A salvaged disk tried to send 19 old messages the moment it found a live line.'],
 log:['Kit’s last bus','On August 18, 2002, Kit took the westbound six to the red bench.'],
 oldbus:['The 2002 route sheet','Westbound six on Sunday before 6 pm ended at the red bench in D3. The current route has changed.'],
 tape:['Where the bus turned','The sound map at D3 holds Kit’s Lantern Row tape, recorded after five on Parade Sunday.'],
 aircheck:['Radio log','Four forecast pips at 17:00. “Glass Buoys” by Paper Moons at 17:09.'],
 schedule:['Harbor sheet','Two ferry bells at 17:17. Short, short, long for the fog test at 17:30.'],
 master:['A census by accident','The restored Side B dates eleven occupied homes on Lantern Row to August 18, 2002. The last door belongs to Kit and Mira’s grandmother.'],
 claim:['Crownwater’s statement','Declaration 11A says nobody lived on Lantern Row from July 1, 2002, until work began. Their single inspection was at 18:30.'],
 original:['The missing houses','An earlier upload of the company’s photograph shows all eleven houses, with a purple door on the last one.'],
 council:['A hearing on Monday','Town Hall wants dated evidence of residence after July 1, 2002. The cassette submitted in 2002 is missing.'],
 minutes:['A missing cassette','The clerk lent the tape to the marina applicant. The very same dog turned up in their hold music.'],
 liner:['Permission slip','The full tape may go to Mira or a closed hearing. Only the nameless left channel can go on air. Three Sea Glass members have the pieces.'],
 cut:['The left channel','The residents let Kit record their hinges, bells and kitchen noises for broadcast. The names stay private.']
};
const hints={
 start:['Check the latest entry under the sunset.','Mira is worried about her brother’s name in the guestbook.','Open '+L('guest','the message signed kit / side b')+'.'],
 receipt:['The date on the guestbook tells you when it arrived. Look at the service that delivered it.','Trace #391. The blue scallop tells you where. The orange comet has two tails. Check the two reference pages below the form.','On '+L('bottle','the receipt')+', choose <b>Pier Nine</b> and <b>2002</b>, then trace the delivery.'],
 map:['Look on the reverse of the ticket in the dispatch record. When and which way was Kit traveling?','He took the 6 west from Pier Nine on Sunday before six. The current terminus is wrong. Find the '+L('oldbus','2002 timetable')+'.','Open '+L('map','Kit’s sound map')+' and select <b>D3</b>, the red bench across the causeway.'],
 tape:['The four clips aren’t in time order. Their sounds match the afternoon’s public events.','Compare the '+L('aircheck','WAKE log')+' with the '+L('schedule','harbor sheet')+'. The two radio events both happened before the ferry left.','On the '+L('tape','deck')+', clear the sequence and add <b>Forecast → Paper Moons → Last crossing → Fog test</b>. Restore the index.'],
 claim:['Someone has said these homes were empty. Find the signed version of that statement.','The company’s name is in the fourth house’s testimony. Try searching for “Crownwater”.','Open '+L('claim','Declaration 11A')+'. Note the date after which they say nobody lived there. Then '+L('reply','write back')+'.'],
 reply:['Tell Mira how the note arrived, whose street you found, and why the date matters.','Use the dispatch record, restored tape and company declaration. You may send the original privately or offer it for the closed hearing.','Choose <b>the outbox reconnecting</b>, <b>Lantern Row</b> and <b>eleven households after July 1</b>. Pick a destination and send.'],
 air:['Read Kit’s permission slip. You’re looking for the left channel.','Visit all three marked pages in the Sea Glass ring. Each has a green stamp to collect.','Collect the green stamp on '+L('salt','Salt')+', '+L('static','Static')+' and '+L('bakery','Sugar')+'. Open the '+L('cut','left channel')+', choose <b>Left only</b> and save the radio copy. Then go to '+L('reply','the letter')+'.'],
 after:['You can revisit the night with all your clippings intact.','The notebook keeps the letters you have already sent under Endings.','Try another choice from '+L('reply','Mira’s mailbox')+' or explore '+L('directory','the directory')+'.']
};
const endingNames={private:'Two spoons',hall:'Present',air:'All the doors open'};
function nextStep(){
 if(S.end)return ['After the tide',L('end'+S.end,'Read Mira’s reply')+' or visit '+L('directory','the rest of the bay')+'.','after'];
 if(!S.seen.includes('guest'))return ['What did Kit write?','Start with '+L('guest','the guestbook')+'.','start'];
 if(!S.receipt)return ['Trace the message','When did Kit really post it? Check '+L('bottle','delivery #391')+'.','receipt'];
 if(!S.place)return ['Find the last stop',L('packet','The ticket')+' belongs to an older version of the bus route. Find the right square on '+L('map','Kit’s sound map')+'.','map'];
 if(!S.tape)return ['Put the afternoon back together','At '+L('tape','the tape deck')+', arrange four sounds by the time they happened.','tape'];
 if(!S.seen.includes('master'))return ['Read the restored tape','Open '+L('master','the complete transfer')+'.','tape'];
 if(!S.seen.includes('claim'))return ['Check the company’s story','Compare '+L('master','the neighbors’ voices')+' with the company’s occupancy declaration.','claim'];
 if(!S.cut&&['ring','salt','static','bakery','cut','liner','forgot'].includes(here()))return ['Optional · A cut for the radio','Find the three green stamps and recover '+L('cut','the left channel')+'.','air'];
 return ['Tell Mira what happened','You have the evidence. '+L('reply','Write your reply')+'.','reply']
}
function nextLead(){
 if(!S.seen.includes('guest'))return L('guest','Read Kit’s message »','action');
 if(!S.receipt)return L('bottle','Trace the letter from the pier »','action');
 if(!S.seen.includes('claim'))return L('claim','Check Crownwater’s declaration »','action');
 return L('reply','Write to Mira »','action')
}
function ready(){return S.receipt&&S.place&&S.tape&&S.seen.includes('guest')&&S.seen.includes('master')&&S.seen.includes('claim')}
function destination(key,label,desc){return `<label class="destination"><input type="radio" name="dest" value="${key}" required><span><b>${label}</b><br><small>${desc}</small></span></label>`}
function letterForm(){
 return `<form id="letterForm"><p>Hi Mira,</p>
 <label>The message got here tonight because…
 <select name="why" required>${options([['anniversary','Kit set an anniversary timer in 2002.'],['copy','Someone reposted a copy of his diary.'],['disk','The old Pier Nine outbox reconnected.']])}</select></label>
 <label>I found the last stop and Kit’s recording at…
 <select name="where" required>${options([['basin','Yacht Basin, the current terminus.'],['row','Lantern Row, over the causeway.'],['arcade','West Arcade, near the turnstile.']])}</select></label>
 <label>The important part is that the tape documents…
 <select name="what" required>${options([['bell','A ferry still running after six.'],['houses','Eleven occupied homes after July 1, 2002.'],['storm','A signal failure during the storm.']])}</select></label>
 <fieldset><legend>What should happen to the recording?</legend>
 ${destination('private','Keep it between us.','Send the recording only to Mira.')}
 ${destination('hall','Bring it to the closed hearing.','Give the testimony to the clerk, with permission.')}
 ${S.cut?destination('air','Play the anonymous cut on WAKE.','Broadcast the nameless left channel. Give the full tape to the closed hearing.'):
 `<p class="locked">Radio copy unavailable. ${L('liner','Read the permission slip')} to find the optional third route.</p>`}</fieldset>
 <button class="action">Send private reply »</button> <small>Fictional mailbox · stays on this computer</small>${failBox}</form>`
}
page('reply','mail.shoalnet.net/compose/mira','Webmail • a reply to Mira','mail',()=>`
 <h1>Private reply</h1><div class="headers"><b>To</b> &nbsp; minnow @ ShoalNet<br><b>Subject</b> &nbsp; Re: Somebody signed my guestbook</div>
 ${S.end?`<p class="sent">Letter delivered. ${L('end'+S.end,'Open Mira’s reply »')}</p>${act('rewind','Try another ending','','bevel')}`:ready()?letterForm():
 `<p>“If it’s really him, tell me how. I need to know what he left me, and why the town would want it.”</p>
 <div class="toDo">${[['guest','Read the guestbook message'],['packet','Trace the original delivery'],['master','Find and restore the recording'],['claim','Check the company statement']].map(([key,title])=>`<div>${S.clips.includes(key)?'✓':'□'} ${L(key==='packet'&&!S.receipt?'bottle':key==='master'&&!S.tape?S.place?'tape':'map':key,title)}</div>`).join('')}</div>
 <p><b>${nextStep()[0]}</b><br>${nextStep()[1]}</p>${act('notebook','Open notebook','','bevel')} ${act('hint','Get a hint','','bevel')}`}`);
forms.letterForm=(data,f)=>{
 const choice=data.get('dest');if(!ready()||!['private','hall','air'].includes(choice)||(choice==='air'&&!S.cut))return;
 if(data.get('why')!=='disk')return fail(f,'That doesn’t explain the 00:16 repair in the dispatch record. What had been waiting on the old drive?');
 if(data.get('where')!=='row')return fail(f,'Check the address on the restored tape. The terminus has moved since then.');
 if(data.get('what')!=='houses')return fail(f,'Compare the words spoken at the front doors with Crownwater’s declaration. Which claim do they contradict?');
 S.end=choice;S.draft.letterForm={};if(!S.endings.includes(choice))S.endings.push(choice);visit('end'+choice)
};
actions.rewind=()=>{S.end='';visit('reply');toast('Back before you sent the letter. Your discoveries are intact.')};
layouts.mail=(p,html)=>`<div class="mailbox"><header>${ico('mail')} ShoalNet <b>WebMail</b> <span>personal edition</span></header>
 <nav>${L('home','Low Tide')} &nbsp; | &nbsp; ${L('guest','Guestbook')} &nbsp; | &nbsp; ${L('reply','Compose')} &nbsp; | &nbsp; ${act('notebook','Notebook')}</nav><main>${html}</main><footer>Messages stored locally &nbsp; • &nbsp; Bellwether Bay</footer></div>`;
const endingIllustrations={
 private:'Mira listens in the hall. Her headphone cord stretches back to a monitor glowing beside a spoon and glass.',
 hall:'Morning light falls across eleven chairs and Kit’s cassette at Town Hall.',
 air:'The radio tower sends music over glowing windows and a moonlit bay.'
};
function illustratedLetter(key){
 const alt=endingIllustrations[key];
 return alt?`<img class="letterScene" src="assets/end-${key}.svg" alt="${esc(alt)}">`:''
}
const endings={
 private:()=>`<p>i put my headphones on and carried the computer chair out into the hall. you can just do it if you stretch the cord.</p>
 <p>i wanted to hear the last door from the outside.</p><p>there’s a bit after he thinks he’s stopped recording. he taps a spoon on a glass twice. once for “up?” and once for “come see.” that was our code through the wall.</p>
 <div class="epilogueToy">${act('answerKit','Tap twice in reply','','action')}<div id="spoons" role="status"></div></div>
 <p>i’ll decide about the hearing in the morning. thank you for giving me tonight.</p>`,
 hall:()=>`<p>Dot opened the side door at Town Hall in her slippers. she made two copies this time. one lives inside a dictionary under the word “copies.”</p>
 <p>she rang all eleven households. this is what her attendance sheet looks like now.</p>
 <div class="epilogueToy">${doorwayScene('door')}<div id="doorsay" role="status">Choose a front door to read the household’s reply.</div></div>
 <p>she said she can’t promise anything about the vote. but when they read the addresses on monday they’ll have to pause after each one and let somebody answer.</p>
 <p>grandma keeps practising “present.”</p>`,
 air:()=>`<p>Len played the left channel. on the radio the street’s only thirty seconds long. a cough, a bell, a chair dragged over the sill. you can go the whole way down it in one breath.</p>
 <p>then the calls started coming in. people wanted to add their own doors. Len said, okay, open your windows and turn your radios up.</p>
 <div class="epilogueToy">${act('skyshow','Open the window','','action')}<div id="broadcast" role="status"></div></div>
 <p>one second late, from every lit window up the hill, came the sound of us all letting each other in.</p>
 <p>we’re bringing the full tape to the hearing. the rest belongs to everybody now.</p>`
};
for(const key of Object.keys(endings)){
 page('end'+key,'mail.shoalnet.net/inbox/'+key+'.eml','Mira • '+endingNames[key],'mail',()=>S.endings.includes(key)?`
 <div class="endtitle">LETTER RECEIVED &nbsp; / &nbsp; ENDING ${S.endings.length} OF 3 FOUND</div><h1>${endingNames[key]}</h1>
 <div class="headers"><b>From</b> &nbsp; minnow @ ShoalNet &nbsp; · &nbsp; Aug 28, 2004<br><b>Subject</b> &nbsp; Re: Re: Somebody signed my guestbook</div>
 ${key==='air'?'':illustratedLetter(key)}<div class="letter">${endings[key]()}<p>— m.</p></div>
 <div class="pagejump">${L('home','Mira’s homepage')}${act('rewind','Try a different reply','','bevel')}${act('notetab','Endings','endings','bevel')}</div>`:
 '<p>There’s no letter here yet. '+L('reply','Write to Mira.')+'</p>',{unlisted:true,requires:()=>S.endings.includes(key)})
}
actions.answerKit=(_,el)=>{
 sample('knock',el);$('#spoons').innerHTML=`<p>Two soft clinks. A pause.</p><p><b>On the tape, a little farther away:</b> “Come see, Minnow. The whole sea’s lit up.”</p>${img('meteors','Shooting stars over a bay full of luminous plankton','widepic')}`
};
actions.door=v=>{
 lightDoor('door',v);
 const lines=['Present. Tell your brother to tie his shoes.','Present, and the window’s still cracked.','Please let me fill in my own number this time.','Yes. I’ve had a little sleep.','Here with my boy. He’s taller than me.','I’ve brought the paper. All eleven of us fit.','Here.','Here.','Still here.','Both of us, thank you.','Present. And he needed a bigger coat.'];
 $('#doorsay').scrollIntoView({block:'nearest'});
 $('#doorsay').textContent='No. '+v+' · “'+lines[Number(v)-1]+'”'
};
actions.skyshow=(_,el)=>{
 sample('song',el);$('#broadcast').innerHTML=`${illustratedLetter('air')}<p>Eight keyboard notes. The next street joins in.</p><p>${L('radio','Take a call at the station »')}</p>`
};
function lightDoor(action,index) {
 for(const button of screenEl.querySelectorAll('[data-act="'+action+'"]')){
  const lit=button.dataset.val===index;
  button.classList.toggle('doorChosen',lit);button.setAttribute('aria-pressed',String(lit))
 }
}

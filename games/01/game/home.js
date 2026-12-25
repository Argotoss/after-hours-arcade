'use strict';
const base='www.shoalnet.net/~mira/';
const homeNav=[['home','home','Home'],['journal','journal','Journal'],['photos','camera','Photos'],['guest','pen','Guestbook'],['links','links','Links'],['about','heart','About me']];
const card=(title,icon,body,cls='',right='')=>`<section class="pane ${cls}"><div class="strip">${ico(icon)}<b>${title}</b>${right}</div><div class="inside">${body}</div></section>`;
function player(){
 return `<div id="tune">
 <div class="lcd"><div><b class="trackname">01 · Glass Buoys</b><div class="artist">paper moons</div></div><div aria-hidden="true" class="bars">${'<i></i>'.repeat(10)}</div></div>
 <div class="progress" aria-hidden="true"><i></i></div><div class="playrow"><button data-act="track" data-val="-1" aria-label="Previous song" title="Previous song">|◀</button><button data-act="play" aria-label="Play" title="Play / pause">▶</button><button data-act="track" data-val="1" aria-label="Next song" title="Next song">▶|</button><input id="volume" type="range" min="0" max="100" step="1" value="${Math.round(S.volume*100)}" aria-label="Volume"></div>
 </div>`
}
function profile(){
 return card('Webmistress','heart',`<div class="profilePic">${L('about',img('mira','Pixel portrait of Mira wearing headphones'))}</div>
 <div class="intro"><strong>mira</strong> <b>✧</b> 17 <b>✧</b> night owl<br>Bellwether Bay<br><span class="away"><i></i> Status: <b>${S.end?({private:'listening',hall:'out with gran',air:'on air'})[S.end]:'awake'}</b></span></div>
 <div class="smallrow">${L('about','more about me »')}</div>`,'profile')
}
function cameraCard(){
 return card('HarborCam','camera',`${L('cam',img('cam','Night view of the lighthouse from the ferry pier'),'thumb')}<div class="camrow"><span><i></i> 00:16:42</span>${L('cam','enlarge +')}</div>`,'cam')
}
function webring(){
 return `<div class="webring"><b>✧ Sea Glass Webring ✧</b><div>${L('bakery','« prev')} · ${L('ring','list')} · ${L('salt','next »')}</div></div>`
}
function badges(){
 return `<div class="badges">${L('links',img('badge1','Low Tide Fan Club'))}${L('directory',img('badge2','Gull Net 56K OK!'))}${L('radio',img('badge3','Save our FM 91.3'))}</div>`
}
function headline(){
 return `<div class="diarydate">SATURDAY, AUGUST 28, 2004 <span>1:04 AM</span></div>
 ${L('photoKit',img('kit','Kit sitting on the pier, August 2002')+'<span>kit, summer ’02</span>','polaroid')}
 <h1>My brother signed my guestbook.</h1>
 <p>Kit died two years ago.</p>
 <p>At 12:17 tonight he answered something I whispered to him on the pier two summers ago.</p>
 <p class="leadlink">${L('guest',ico('mail')+'Read his message »')}</p>
 <div class="clear"></div>`
}
function afterHome(){
 const after={
 private:['I found the second spoon.','It’s in the pocket of his red jacket. I sat here with the tape for an hour. Every time I played it I got one more kitchen light back.','guestold','A page I kept from 2002'],
 hall:['Eleven names on the list.','The clerk left the door open while she made the copies. Gran sat on the step with her handbag on her lap like a very small guard dog.','council','See the new entry in the public record'],
 air:['We’re on the radio.','First the hinges, then a street full of radios playing them back. The tailor just came upstairs in his slippers to ask if we wanted to borrow his loudspeaker.','radio','Look what Len has done to the schedule']
 }[S.end];
 return card('A little later','mail',`<div class="diarydate">SATURDAY, AUGUST 28, 2004 <span>UPDATE</span></div>
 ${L('end'+S.end,img('kit','Kit on the pier')+'<span>thanks, k.</span>','polaroid')}
 <h1>${after[0]}</h1><p>${after[1]}</p><p>${L(after[2],after[3]+' »')}</p>
 <p class="leadlink">${L('end'+S.end,ico('mail')+'Read my reply »')}</p><div class="clear"></div>
 <details class="oldCopy"><summary>Original post · 1:04 am</summary>${headline()}</details>`,'feature')
}
function homepage(){
 return `<div class="columns">
 <aside class="left">${profile()}${webring()}<div class="counter"><small>You are visitor</small><span>0 0 8 4 1 7</span><small>since 03.14.01</small></div></aside>
 <div class="middle">
 ${S.end?afterHome():card("What's new?",'star',headline(),'feature','<span class="newflag">NEW!</span>')}
 ${Court.get('stage')===3?card('Mail from Kite Court','mail',`<p>Somebody’s slipped a photograph through my browser. There’s a little blue smudge on my thumb now.</p>${L('kcCarbon','Unfold the photograph »')} · ${L('kcHub','Kite Court · '+Court.count()+'/5 lights')}`):
 L('kcHub',Court.badge()+'<span>Kite Court &nbsp; / &nbsp; '+Court.clocks[Court.time()]+'</span><strong>'+(S.seen.includes('kcHub')?'Back to the windows · '+Court.count()+'/5 »':'Ring all 60 bells! »')+'</strong>','courtInvite')}
 ${card('Earlier entries','journal',`<div class="past"><time>08.26</time>${L('journal','The photo booth is gone')}</div><div class="past"><time>08.21</time>${L('summer','One hundred paper boats')}</div><div class="past"><time>08.14</time>${L('music','Made you a mix for the bus')}</div><p class="rightlink">${L('journal','journal archive »')}</p>`,'old')}
 </div>
 <aside class="right">${card('Now playing','music',player(),'player')}${cameraCard()}${badges()}</aside></div>`
}
layouts.tide=(p,html)=>`<div class="tideframe">
 <div class="mast ${p.id==='home'?'':'short'}">${L('home',img('dusk','Low Tide — Mira’s home on the web. Sunset over Bellwether Bay.'))}</div>
 <nav class="homenav" aria-label="Low Tide">${homeNav.map(([id,icon,label])=>L(id,ico(icon)+label,p.id===id?'current':'')).join('')}</nav>
 <div class="tidebody">${p.id==='home'?html:`<div class="subcolumns"><div>${html}</div><aside>${p.id==='guest'?card('A note from Mira','mail',`<p>The last public booth closed in March. How did he post from one tonight?</p><p>If you can figure out how Kit’s note got here, <b>${L('reply','write me back')}</b>.</p><p class="signature">— m.</p>`,'plea'):profile()}${p.id==='guest'?cameraCard():p.id==='music'?badges():card('Now playing','music',player(),'player')}${webring()}</aside></div>`}</div>
 <div class="tidefoot">✧ &nbsp; Hand-coded by Mira in Notepad &nbsp; ✧ &nbsp; Best viewed at 1024 × 768 &nbsp; ✧ &nbsp; ${L('links','Link to me!')} &nbsp; ✧</div></div>`;
page('home',base,"Low Tide :: Mira's Homepage",'tide',homepage);
function post(name,date,text,id,cls=''){
 return `<article class="post ${cls}"><header><b>${id?L(id,name):name}</b><time>${date}</time></header>${text}</article>`
}
page('guest',base+'guestbook.htm','Low Tide :: Guestbook','tide',()=>card('Guestbook · entries 73 – '+(Court.get('letter')?77:76),'pen',`
 ${Court.letter()}
 ${post('kit / side b','Aug 28, 2004 · 12:17 am',`<p>minnow,</p><p>you said you forgot what our street sounds like with all the doors open. i got the whole row on one tape.</p><p>start where the bus turns round. leave the little noises in.</p><p>x k</p>
 <div class="receiptlink">${L('bottle',ico('bottle')+'Bottle Post · trace delivery #391 »')}<small>posted from a public booth</small></div>`,'kit','kitpost')}
 ${post('plasticvenus','Aug 27, 2004 · 10:37 pm',`<p>m your cam is pointing the wrong way again. it’s aimed straight at the ferry terminal. also sorry my ferret bit you.</p>`,'venus')}
 ${post('len @ 91.3','Aug 26, 2004 · 4:18 pm',`<p>Thursday’s request duly noted. No more songs with glockenspiel until September. A personal hardship.</p>`,'radio')}
 ${post('Taffy','Aug 24, 2004 · 8:09 am',`<p>Lovely new stars! You have my blue mixing bowl. The one you gave back was green. Are we both losing it?</p>`,'bakery')}
 <div class="pagejump">${L('guestold','« older entries')} ${L('reply','Private reply to Mira »')}</div>`));
page('about',base+'about.htm','Things about Mira','tide',()=>card('So you clicked my face','heart',`<h1>hiiiii. i’m Mira.</h1>
 <p>Seventeen, terminally awake. I live three floors over a tailor in Bellwether Bay. When the sewing machine starts up my monitor goes mauve.</p>
 <p>Things I collect: sea glass too small to keep, ${L('music','songs you can miss your stop to')}, pictures of people facing away from the camera. I’d like to fix radios, or write the instructions for them.</p>
 <h2>About Kit</h2><p>He was my older brother. He recorded everything. The lift down to the sand. The funny little cough our fridge made. If you held a seashell up to his ear he’d tell you what model it was.</p>
 <p>He died in the mainland hospital in September 2002. It was his heart. Please don’t send theories. I keep ${L('kit','his site')} up because you can hear how his sentences go.</p>
 <p>I picked “Low Tide” because that’s when you find stuff.</p>`));
page('photoKit',base+'pix/lastroll.htm','Last roll of film','tide',()=>card('Last roll of film','camera',`<figure class="print">${img('kit','Kit in his red jacket on Pier Nine')}<figcaption>Pier Nine · Sunday, 18 August 2002</figcaption></figure>
 <p>We used up the disposable camera before lunch. That’s Kit pretending he didn’t know what I was doing. I whispered that I’d forgotten how our street sounded in the summer, everyone’s door open at once.</p>
 <p>“Hang on then,” he said, like I’d asked him for a fork.</p><p>He got on a bus with the little silver recorder. I went to buy a cherry ice with two sticks. It was very important to get two.</p><p>${L('photos','« all photographs')} &nbsp; ${L('festival','That Sunday’s festival')}</p>`));

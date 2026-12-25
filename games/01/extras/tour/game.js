(() => {
'use strict';
const $ = id => document.getElementById(id);
const scene=$('scene'),links=$('links'),panel=$('panel'),sheet=$('sheet');
const speech=document.querySelector('.speech'),view=document.querySelector('.view');
const intro={
 id:'intro',name:'Bus 404',url:'~transit/404.htm',voice:'The driver',face:'gull',
 line:'At midnight they unplug every homepage in the bay. Help me save one last copy?',
 alt:'Bus 404, a red and cream coach with a gull on top, waits on the coast road. The sun sets behind the lighthouse.'
};
const route=[
 {id:'deep',name:'The drowned road',url:'~transit/no-road.htm',voice:'Jellyfish · Seat 8',face:'jelly',
  line:'You’ll need a blank CD. Call the operator! Her number’s a spiral you hold to your ear.',
  alt:'The road drops into the ocean. A pink jellyfish swims past the bus, above a sunken town.',
  choices:['radio','phone','fish'],answer:'phone'},
 {id:'phone',name:'Shell Phone',url:'~operator/shell.htm',voice:'The operator',face:'phone',
  line:'I’ve got a blank disc in my jeans! Trouble is, my jeans are halfway through a spin cycle.',
  alt:'A giant snail on a pier wears a rotary telephone for a shell. Its receiver is ringing.',
  choices:['coin','sock','wash'],answer:'wash'},
 {id:'laundry',name:'Spin City',url:'~spincity/rinse.htm',voice:'One lonely sock',face:'sock',
  line:'Something huge fished out your disc. Left four little portraits on a strip. Find the machine that took them.',
  alt:'A giant washing machine churns at the end of the pier, tossing socks in the suds.',
  choices:['photo','post','book'],answer:'photo'},
 {id:'booth',name:'Blink!',url:'~blink/strip004.htm',voice:'The photo booth',face:'photo',
  line:'Look at frame four. Our thief is sixty feet long and sings bass. Catch him at rehearsal.',
  alt:'Four instant photos show a silver CD vanishing into the stomach of a singing whale.',
  choices:['mic','monster','whale'],answer:'whale'},
 {id:'choir',name:'Whale Choir',url:'~choir/low-c.htm',voice:'Bass section',face:'whale',
  line:'Thief? I’m a CD burner. That hum is 3,612 homepages! Take my disc to the tower with one sweeping eye.',
  alt:'A vast blue whale floats above the pier. The disc glows inside him as he sings.',
  choices:['tank','light','gull'],answer:'light'},
 {id:'beacon',name:'Last Light',url:'~keeper/project.htm',voice:'The keeper · 11:59 PM',face:'light',
  line:'Disc in the lamp. The bay’s last copy is ready to shine. Where shall we keep it?',
  alt:'The silver disc is mounted in a lighthouse. A whale waits just off the rocks.',
  choices:['moon','sea','bus']}
];
const endings={
 moon:{name:'A window on the moon',url:'~mirror/moon.htm',face:'gull',
  line:'Now every light on the moon is a homepage. On a clear night, you can read the guestbooks from here.',
  alt:'The whale rises before an enormous moon. An entire little town, windows lit, rides on his back.'},
 sea:{name:'Low tide, high speed',url:'~mirror/tide.htm',face:'gull',
  line:'Twice a day, the sea rolls back and the old pages come up for air. The kids go barefoot to check their mail.',
  alt:'A shining bubble beneath the waves holds the whole bay, a tiny whale and a private sunset.'},
 bus:{name:'Home delivery',url:'~mirror/home.htm',face:'gull',
  line:'The whole bay fits on our roof. Every night at 11:59, we pull up outside one more house with the lights still on.',
  alt:'The coach flies into a peach sky. The town has taken root on its roof beneath three gold stars.'}
};
const replies={
 moon:{author:'the night operator',pic:'phone',line:'Somebody just called from the moon. They wanted the number of the little blue house next door. For once, I put them straight through.'},
 sea:{author:'a very small jellyfish',pic:'jelly',line:'My first homepage! I made the background the exact color of the water. Is it showing up on your end?'},
 bus:{author:'a kid at the last stop',pic:'bus',line:'I saw our old street go past my window. You stopped and let me walk down it one more time. Thanks for waiting.'}
};
const detours={
 radio:{id:'radio',name:'Kelp FM',url:'~kelp/888.htm',face:'jelly',voice:'Kelp FM · 88.8',
  line:'We’ve got the sun on hold. It’s been listening to the same song since June. Put it on the air?',
  action:'Take the call',after:'“One more chorus,” says the sun. The whole town gets an extra minute of daylight. You get a star.',
  hint:'Try the station below sea level.',alt:'A golden sun in huge turquoise headphones bobs above a rainbow radio signal.'},
 post:{id:'post',name:'Postcard Club',url:'~wish/post.htm',face:'sock',voice:'Postcard Club',
  line:'One unsent wish, in your handwriting. “Please let me remember how it felt to be here.” Stamp it?',
  action:'Send to tomorrow',after:'It comes back, postmarked 2024. Your old address, a star under the stamp and two words. “You will.”',
  hint:'Mail something to tomorrow.',alt:'Letters fly out of a huge red mailbox on the end of the pier.'},
 gull:{id:'tv',name:'Gull TV',url:'~ch3/live.htm',face:'gull',voice:'Channel 3 · Live',
  line:'The newsreader looks just like our driver. He’s pointing at the screen. “You! Do the weather!”',
  action:'Go on air',after:'You forecast falling stars. One drops right through the roof and punches a hole in your ticket.',
  hint:'Find the rooftop broadcast.',alt:'The bus driver appears on a television the size of a house, in front of rainbow test bars.'}
};
// The three banners change with each page. Ordinary wrong turns give a narrower clue.
const banners={
 radio:['Kelp FM','Pirate radio','mint'],phone:['Shell Phone','Local calls','rose'],fish:['Fish Mail','Inbox (99+)','gold'],
 coin:['Coin Castle','Tokens & games','gold'],sock:['Sock Exchange','Lost & found','rose'],wash:['Spin City','Wash & dry','mint'],
 photo:['Blink!','One dollar a strip','iris'],post:['Postcard Club','Wish you were here','gold'],book:['Yearbook ’04','Class photos','blue'],
 mic:['Karaoke Pier','Open mic tonight','rose'],monster:['Monster Watch','Grainy sightings','mint'],whale:['Whale Choir','Songs of the deep','blue'],
 tank:['Water Tower','Public works','blue'],light:['Last Light','Lighthouse cam','gold'],gull:['Gull TV','Channel 3','iris'],
 moon:['On the moon','Project skyward','iris'],sea:['Under the sea','Project below','blue'],bus:['On the bus','A moving picture','gold']
};
const misfires={
 fish:['Your mail is swimming','99 messages. All of them say “blub.” You need a voice call. Look for a shell.'],
 coin:['Out of order','You win 8,000 tickets. The prize is a single wet quarter. Try a machine that takes laundry.'],
 sock:['One match found','A left sock is looking for a right sock. Your jeans are still at the laundromat.'],
 book:['Class of 2004','Every picture is the same gull in a different wig. Try the booth that takes four at once.'],
 mic:['No stage big enough','The floor gave way at sound check. Try a group that rehearses out at sea.'],
 monster:['Sightings this week · 0','The club voted. A whale with perfect pitch technically isn’t a monster.'],
 tank:['Webcam underwater','Ten thousand gallons and nowhere to put a lightbulb. Try the beacon on the rocks.']
};
const sideAt={0:'radio',2:'post',4:'gull'};
const ticketHints={radio:'Radio',post:'Mail',gull:'TV'};
const state={step:-1,furthest:0,side:null,end:null,stars:new Set(),seen:new Set(),views:new Set()};
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
let paused=reduce.matches,sound=false,audio=null,seconds=0,previous=0,frame=0,honk=0;
let current=intro,options=[],defaultAction=null,returnFocus=null;

function tone(kind){
 if(!sound||document.hidden||!audio||audio.state==='closed')return;
 const tunes={on:[523,784],hop:[392,523,659],wrong:[440,330],star:[659,784,988,1318],bell:[311,392],end:[392,523,659,784,1046,988,1046]};
 const notes=tunes[kind]||tunes.hop;
 notes.forEach((f,i)=>{
  const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+i*(kind==='end' ? .17 : .09);
  osc.type=kind==='bell'?'triangle':'sine';osc.frequency.value=f;
  gain.gain.setValueAtTime(.0001,start);
  gain.gain.exponentialRampToValueAtTime(.047,start+.017);
  gain.gain.exponentialRampToValueAtTime(.0001,start+.29);
  osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+.31)
 })
}
function soundUI(){
 $('sound').setAttribute('aria-pressed',String(sound));$('audioText').textContent=sound?'Sound on':'Sound off'
}
function toggleSound(){
 if(sound){sound=false;if(audio)audio.suspend().catch(()=>{});soundUI();return}
 try{
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)throw Error('Unavailable');
 if(!audio)audio=new Audio();
 sound=true;soundUI();
 audio.resume().then(()=>tone('on')).catch(noAudio)
 }catch{noAudio()}
}
function noAudio(){sound=false;soundUI();$('audioText').textContent='No audio';$('sound').disabled=true}
function draw(){
 Art.draw(scene,current.id,seconds,{motion:!paused,honk,tokens:state.stars.size,prize:state.stars.has(state.side)});
}
function animate(now){
 frame=0;if(paused||document.hidden||panel.open)return;
 if(now-previous>=84){
 const delta=previous?Math.min(.15,(now-previous)/1000):0;
 seconds+=delta;previous=now;honk=Math.max(0,honk-delta);draw()
 }
 frame=requestAnimationFrame(animate)
}
function syncMotion(){
 if(frame)cancelAnimationFrame(frame);frame=0;previous=0;
 $('motion').setAttribute('aria-pressed',String(paused));
 $('motion').setAttribute('aria-label',paused?'Resume animation':'Pause animation');
 $('motion').firstElementChild.textContent=paused?'▶':'Ⅱ';
 if(!paused&&!document.hidden&&!panel.open)frame=requestAnimationFrame(animate)
}
function setPaused(value){paused=value;honk=0;syncMotion();draw()}
function bell(){
 if(document.hidden||panel.open)return;
 tone('bell');honk=paused?(honk?0:1):.93;draw()
}
function reset(){
 state.step=-1;state.furthest=0;state.side=null;state.end=null;
 state.stars.clear();state.seen.clear();state.views.clear();seconds=0;render()
}
function go(n){
 state.step=n;state.side=null;state.end=null;
 state.furthest=Math.max(n,state.furthest);tone('hop');render()
}
function detour(key){
 state.side=key;state.end=null;state.seen.add(key);tone('hop');render()
}
function discover(){
 if(!state.side)return;
 state.stars.add(state.side);tone('star');render()
}
function finish(key){
 if(key==='bus'&&state.stars.size<3){ticket(true);return}
 state.end=key;state.views.add(key);tone('end');render()
}
function choose(key){
 if(state.step===5){finish(key);return}
 if(key===route[state.step].answer){state.seen.add(key);go(state.step+1);return}
 if(detours[key]){detour(key);return}
 state.seen.add(key);tone('wrong');markLinks();
 const [title,msg]=misfires[key];
 openPanel(banners[key][0]+' • Page found',()=>{
   sheet.append(icon(key),el('h3',title),el('p',msg),action('Back to the bus',dismiss))
 })
}
function el(tag,content,cls){
 const node=document.createElement(tag);if(content!=null)node.textContent=content;
 if(cls)node.className=cls;return node
}
function icon(key){
 const canvas=el('canvas');canvas.width=42;canvas.height=42;canvas.setAttribute('aria-hidden','true');
 Art.sprite(canvas,key);return canvas
}
function action(label,fn){
 const b=el('button',label,'action');b.type='button';
 b.append(el('span',null,'arrow'));b.addEventListener('click',fn);return b
}
function banner(key,i){
 let [name,subtitle,color]=banners[key],pic=key;
 if(key==='bus'&&state.stars.size<3){
 name='Hidden ending';subtitle=state.stars.size+' / 3 stars · Find more';pic='star'
 }
 const b=el('button',null,'link '+color);b.type='button';b.dataset.link=key;
 const txt=el('span');txt.append(el('strong',name),el('small',subtitle));
 const kbd=el('kbd',String(i+1));kbd.setAttribute('aria-hidden','true');
 b.setAttribute('aria-keyshortcuts',String(i+1));b.append(icon(pic),txt,kbd);
 b.addEventListener('click',()=>choose(key));return b
}
function markLinks(){
 for(const b of links.querySelectorAll('[data-link]')){
  let key=b.dataset.link;
  let star=state.stars.has(key),seen=state.seen.has(key)||state.views.has(key);
  b.classList.toggle('visit',seen);b.classList.toggle('secret',star);
  if(seen)b.setAttribute('aria-label',b.innerText.replace(/\s*\d\s*$/,'')+(star?' · star collected':' · visited'))
 }
}
function updateTicket(){
 $('progress').textContent=state.furthest+'/5';
 $('ticket').setAttribute('aria-label','Open route card. '+state.furthest+' of 5 stops, '+state.stars.size+' of 3 detours.');
 const dots=$('stops');dots.replaceChildren();
 for(let i=1;i<=5;i++)dots.append(el('i',null,(i<=state.furthest?'on ':'')+(i===state.step?'current':'')));
 $('stars').replaceChildren(...Object.keys(detours).map(key=>el('span',state.stars.has(key)?'★':'☆',state.stars.has(key)?'on':'')))
}
function render(first=false){
 let single=null,voice,line,status;
 const {step,side,end}=state;
 if(step===-1){
 current=intro;status='Follow the clues. Choose the next homepage.';single=['Board the bus',()=>go(0)]
 }else if(side){
 const done=state.stars.has(side);
 current=detours[side];line=done?current.after:current.line;
 voice=done?'★ Detour saved · '+current.name:current.voice;
 status=done?'Ticket punched!':'Secret detour · Esc to leave';
 single=done?['Back to the route',()=>go(step)]:[current.action,discover]
 }else if(end){
 const ending=endings[end];
 current={...ending,id:end};voice='Midnight · '+ending.name;status='Saved the bay  •  '+state.views.size+' of 3 endings seen';
 single=['Guestbook (1)',guestbook]
 }else{
 current=route[step];status=step===5?'Pick a projection · 1 / 2 / 3':'Pick a homepage · 1 / 2 / 3'
 }
 $('visitor').textContent=end?'5':'4';
 $('url').textContent='bbay.net/'+current.url;
 scene.setAttribute('aria-label',current.alt);
 $('speaker').textContent=voice||current.voice;
 $('clue').textContent=line||current.line;
 $('status').textContent=status;
 $('console').classList.toggle('single',!!single);
 Art.sprite($('portrait'),current.face,'avatar');
 options=single?[]:current.choices;
 links.replaceChildren();
 links.setAttribute('aria-label',single?'Continue':step===5?'Choose a projection':'Choose a homepage');
 defaultAction=null;
 if(single){
  defaultAction=action(...single);links.append(defaultAction);
  if(end){
   const again=el('button','Try another ending','again');
   again.addEventListener('click',()=>go(5));links.append(again)
  }
 }
 else{links.append(...options.map(banner));markLinks()}
 updateTicket();
 honk=0;draw();
 if(!first){
  view.classList.remove('wipe');
  if(!paused){void view.offsetWidth;view.classList.add('wipe')}
  speech.focus({preventScroll:true})
 }
}
function openPanel(title,build){
 if(!panel.open)returnFocus=document.activeElement;
 $('panelTitle').textContent=title;sheet.replaceChildren();build();
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;syncMotion();
 const btn=sheet.querySelector('.action')||$('close');btn.focus({preventScroll:true})
}
function dismiss(){
 if(panel.open)panel.close();
 if(returnFocus&&returnFocus.isConnected)returnFocus.focus({preventScroll:true});
 returnFocus=null;syncMotion()
}
function guestbook(){
 const reply=replies[state.end];
 openPanel('Bellwether Bay • Guestbook',()=>{
  sheet.append(el('h3','Your counter just clicked to 405.'));
  const entry=el('article',null,'entry');
  entry.append(icon(reply.pic),el('strong','From '+reply.author),el('small','Sun, Aug 29, 2004 · 12:01 AM'),el('p',reply.line));
  sheet.append(entry);
  if(state.end==='bus')sheet.append(el('p','Your return address, an extra minute of sun and one falling star. That’s all it took to get us home.','small'));
  const close=el('button','Back to the view','cancel');
  close.addEventListener('click',dismiss);
  sheet.append(action('Try another ending',()=>{dismiss();go(5)}),close)
 })
}
function ticket(hints=false){
 openPanel('Bus 404 • Route card',()=>{
  sheet.append(el('h3',state.furthest+' of 5 stops  ·  '+state.stars.size+' of 3 stars'));
  if(state.step<0){
   sheet.append(el('p','Board the bus, then follow each passenger’s clue to punch your ticket. You can return to any stop you’ve reached.'))
  }else{
   sheet.append(el('p','Revisit any stop you’ve reached. You keep every punch and star.','small'))
  }
  const list=el('div',null,'route-list');
  route.forEach((s,i)=>{
   const open=state.step>=0&&i<=state.furthest,key=sideAt[i],got=state.stars.has(key);
   const item=el('button');item.disabled=!open;item.type='button';
   item.append(el('span',i===0?'00':'0'+i),el('strong',open?s.name:'Unknown stop'));
   let note='';
   if(open&&key)note=got?'★ '+detours[key].name:(hints||state.furthest===5?'☆ '+ticketHints[key]:'☆ Detour');
   else if(open&&i===5)note=state.views.size+'/3 endings';
   else if(open)note=i===state.step?'You’re here':'Return';
   item.append(el('span',note));item.addEventListener('click',()=>{dismiss();go(i)});list.append(item)
  });
  sheet.append(list);
  let missing=Object.keys(detours).find(k=>!state.stars.has(k));
  if(!missing)sheet.append(el('p','★ All three stars! At Last Light, the third projection is yours.','small'));
  else if(state.furthest===5||hints)sheet.append(el('p','For another star, visit a ☆ stop. '+detours[missing].hint,'small'));
  else sheet.append(el('p','Look for secret side trips at ☆ stops. Three stars unlock another ending.','small'));
  sheet.append(action('Back to the bus',dismiss))
 })
}
function help(){
 openPanel('Bus 404 • How to play',()=>{
  sheet.append(el('h3','Save the bay before midnight'),
    el('p','Read the passenger’s clue and pick one of three homepages. Five right turns get the backup disc to the lighthouse.'),
    el('p','There’s no timer or penalty. Explore wrong turns for three secret stars. Open Route to revisit stops and try other endings.'),
    el('p','Click or tap to play. Enter continues. Use 1, 2, 3 or the arrow keys to pick a link. Tab moves between controls.','small'),
    el('p','T opens your ticket. H opens help. M toggles sound. B or a tap on the picture honks. Escape closes a window or leaves a detour.','small'),
    action('Got it',dismiss))
 })
}
function restart(){
 if(state.step<0){reset();return}
 openPanel('Restart Bus 404?',()=>{
  sheet.append(el('h3','Tear up this ticket?'),el('p','Restarting clears your stops, detour stars and endings. You can also keep this ticket and revisit stops from Route.'));
  const yes=el('button','Restart from the beginning','cancel');
  yes.addEventListener('click',()=>{dismiss();reset()});sheet.append(action('Keep riding',dismiss),yes)
 })
}
$('help').addEventListener('click',help);
$('restart').addEventListener('click',restart);
$('sound').addEventListener('click',toggleSound);
$('ticket').addEventListener('click',()=>ticket());
$('close').addEventListener('click',dismiss);
$('motion').addEventListener('click',()=>setPaused(!paused));
panel.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
panel.addEventListener('click',e=>{
 if(e.target!==panel)return;
 const b=panel.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss()
});
$('bell').addEventListener('click',bell);
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||panel.open)return;
 const key=e.key.toLowerCase();
 if(key==='m')toggleSound();
 else if(key==='b')bell();
 else if(key==='h'||key==='?')help();
 else if(key==='t')ticket();
 else if(key==='escape'&&state.side)go(state.step);
 else if(key==='escape'&&state.end)go(5);
 else if(/^[123]$/.test(key)&&options.length)choose(options[Number(key)-1]);
 else if((key==='enter'||key===' ')&&defaultAction&&!e.target.closest('button'))defaultAction.click();
 else if(['arrowright','arrowleft','arrowup','arrowdown'].includes(key)&&options.length){
   const all=[...links.children],at=all.indexOf(document.activeElement);
   const next=key==='arrowright'||key==='arrowdown';
   all[at===-1?(next?0:all.length-1):(at+(next?1:-1)+all.length)%all.length].focus()
 }else return;
 e.preventDefault()
});
document.addEventListener('visibilitychange',()=>{
 if(audio&&sound){
  if(document.hidden)audio.suspend().catch(()=>{});
  else audio.resume().catch(noAudio)
 }
 syncMotion()
});
if(reduce.addEventListener)reduce.addEventListener('change',e=>setPaused(e.matches));
Art.sprite($('appIcon'),'bus');render(true);syncMotion();
})();

'use strict';
(() => {
const $=q=>document.querySelector(q);
const {Pen,surface,night,milk,gold,mint,pink}=Art;
const names=['Chip Raid','Reef Rush','Star Pop'],caps=names.map(n=>n.toUpperCase()),words=['LET','ME','UP!'];
const controls=[
  ['Move with ← → or drag.','Catch the chips. Dodge the crabs.','Catch 3 chips to match INK.'],
  ['Hold Space, ↑ or the screen to rise. Release to dive.','Collect pearls. Avoid the mines.','Get 3 pearls to match INK.'],
  ['Click stars or aim with arrows and fire with Space.','Pink stars split. Blue stars set off a chain. Spare the mines!','Score 300 to match INK.']
];
const pop=$('#pop'),view=$('#view'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fresh=()=>({best:[0,0,0],mode:'',raised:false,visits:3916,wins:[false,false,false]});
const key='bellwether-pier-arcade-04-v1';
let data=fresh(),saved=true;
try{
  const v=JSON.parse(localStorage.getItem(key));
  if(v && Array.isArray(v.best) && v.best.length===3 && v.best.every(Number.isSafeInteger) && ['','duo','versus'].includes(v.mode) && Array.isArray(v.wins))
    data={...data,...v}
}catch{saved=false}
function save(){
  try{localStorage.setItem(key,JSON.stringify(data))}catch{saved=false}
}
data.visits++;save();
const lit=()=>data.best.map(a=>a>=300),count=()=>lit().filter(Boolean).length;
const pad=n=>String(n).padStart(5,'0'),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const playButton=(i,label='Play',cls='key')=>'<button class="'+cls+'" data-go="game" data-n="'+i+'" aria-label="'+(label==='Play'?'Play '+names[i]:label)+'">'+label+'</button>';
const action=(go,label,cls='key')=>'<button data-go="'+go+'" class="'+cls+'">'+label+'</button>';
let audio=null,sound=false;
function chirp(note,seconds=.08,delay=0,kind='square',end=note){
  if(!sound||!audio||document.hidden)return;
  const src=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime+delay;
  src.type=kind;src.frequency.setValueAtTime(note,now);src.frequency.exponentialRampToValueAtTime(end,now+seconds);
  gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(.045,now+.004);
  gain.gain.exponentialRampToValueAtTime(.0001,now+seconds);src.connect(gain);gain.connect(audio.destination);
  src.start(now);src.stop(now+seconds+.01)
}
function song(notes){notes.forEach((v,i)=>chirp(v,.13,i*.085))}
function soundToggle(){
  const button=$('#sound');
  try{
    if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
    sound=!sound;
    if(sound){audio.resume().catch(()=>{});song([523,659,784])}else audio.suspend().catch(()=>{});
    button.setAttribute('aria-pressed',String(sound));button.lastChild.textContent=sound?'Sound on':'Sound off';
    Art.icon(new Pen(button.querySelector('canvas')),'sound',sound)
  }catch{button.lastChild.textContent='Unavailable';button.disabled=true}
}
document.body.style.setProperty('--tide',Art.tile());
const header=new Pen($('#banner')),preview=new Pen($('#preview')),avatar=new Pen($('#avatar'));
$('#hits').textContent=String(data.visits).padStart(6,'0');
$('#machines').innerHTML=names.map((name,i)=>`
  <article class="machine" aria-label="Cabinet 0${i+1}, ${name}">
    <button class="face" data-go="game" data-n="${i}" aria-label="Play ${name}">
      <canvas class="marquee" width="146" height="26" aria-hidden="true"></canvas>
      <span class="poster"><canvas width="132" height="75" aria-hidden="true"></canvas></span>
    </button>
    <div class="records">
      <button class="record" data-go="cam"><canvas data-icon="crown" aria-hidden="true"></canvas><strong>INK</strong><span class="score">00300</span><span class="best"></span></button>
    </div>
    <div class="deck"><button class="play" data-go="game" data-n="${i}" aria-label="Play ${name}"><span aria-hidden="true">▶</span> Play</button></div>
  </article>`).join('');
for(let el of document.querySelectorAll('[data-icon]')){
  el.setAttribute('aria-hidden','true');el.width=el.height=12;Art.icon(new Pen(el),el.dataset.icon)
}
document.querySelectorAll('.marquee').forEach((el,i)=>Art.marquee(new Pen(el),i));
const posters=[...document.querySelectorAll('.poster canvas')].map(c=>new Pen(c));
const records=[...document.querySelectorAll('.record')];
let screen='',game=null,cam=null,liftStart=0,lastPaint=-1,previousTime=0;
function refresh(){
  records.forEach((el,i)=>{
    const done=lit()[i];
    el.classList.toggle('changed',done);
    el.querySelector('strong').textContent=done?words[i]:'INK';
    el.querySelector('.best').textContent=(data.wins[i]?'★ ':'')+'YOU '+pad(data.best[i]);
    el.setAttribute('aria-label',names[i]+'. INK scored 300. You scored '+data.best[i]+'. '+(done?'Message reads '+words[i]+'. ':'')+'Watch Pier Cam 04.')
  });
  const n=count(),link=t=>action('cam',t,'link');
  let message='Three records fell at 3:17 this morning. Same second. I had the only key. '+link('Who’s INK?');
  let note='Why is 04 still on?';
  if(n && n<3){
    let first=lit().indexOf(true),missing=lit().indexOf(false);
    message=n===1?names[first]+' spat out a slip marked “'+words[first]+'”. Then a cable lit up under the floor. '+link('Take a look »'):
      'Two replies. The winch just lurched a foot. Only '+playButton(missing,names[missing],'link')+' is still dark.';
    note=n+' of 3 signals lit'
  }
  if(n===3){message='The boards spell '+link('LET ME UP!')+' The winch light’s green for the first time in five years.';note='Message received!'}
  if(data.raised){message='INK wants a second player. '+link('Grab the spare joystick.')+' I’m going to need a bigger bag of chips.';note='Player four found!'}
  if(data.mode==='duo'){message='One favor per game. Call INK for a shield or save him for your last heart. '+link('Swap sides »');note='Team INK + YOU'}
  if(data.mode==='versus'){message='INK’s playing with all eight arms. Beat 1,800 in each game to take the pier crown! '+link('Swap sides »');note='Won '+data.wins.filter(Boolean).length+' of 3 duels'}
  if(data.wins.every(Boolean)&&data.mode==='versus'){message='Clean sweep! INK retired his lucky joystick. He’s using seven others. '+link('Visit the champ »');note='YOU own the pier!'}
  $('#gossip').innerHTML=message;$('#cam-note').textContent=note;
  $('.free').textContent=data.wins.every(Boolean)?'★ PIER CHAMP • YOU':'FREE PLAY • ∞ CREDITS';
  $('#pick').innerHTML='<span class="chevrons" aria-hidden="true">▶▶</span> '+({duo:'Team up with INK',versus:'Face off vs INK'}[data.mode]||'Pick a machine');
  lastPaint=-1
}
function show(mode,title,html,wide=false){
  if(game){game.leave();game=null}
  screen=mode;cam=null;
  pop.classList.toggle('wide',wide);$('#title').textContent=title;view.innerHTML=html;
  if(!pop.open)pop.showModal();
  pop.scrollTop=0;pop.querySelector('.close').focus({preventScroll:true});
  for(let canvas of view.querySelectorAll('[data-picture]'))Art.poster(new Pen(canvas),Number(canvas.dataset.picture),0)
}
function close(){
  if(game){game.leave();game=null}
  cam=null;screen='';pop.close();refresh()
}
function help(){
  show('help','How to play',`
    <h3>Welcome to Bellwether Bay!</h3>
    <p>Pick a cabinet. You’ve got 24 seconds, three hearts and unlimited tries. Match INK’s <strong>300</strong> on each board to find out who’s playing after hours.</p>
    ${names.map((name,i)=>`<div class="panel line"><canvas width="132" height="75" data-picture="${i}" aria-hidden="true"></canvas>
      <div><strong>${name}</strong><br>${controls[i][1]} ${controls[i][0]}</div>${playButton(i,'Play','alt')}</div>`).join('')}
    <p class="sub">Use Tab and Enter to choose. P pauses, R retries and Esc returns to the arcade. Sound starts off.</p>
    <p class="sub">${saved?'Best scores and clues save in this browser when local storage is available.':'Storage is blocked. Scores last until this page closes.'}</p>`)
}
function scores(){
  show('scores','High scores  /  Bellwether Bay',`
    <h3>The 3:17 club</h3>
    <p>One player. Three identical scores. All logged at <strong>03:17</strong> on 28 August. Click an entry to trace it.</p>
    ${names.map((name,i)=>`<div class="panel line score-row"><canvas width="132" height="75" data-picture="${i}" aria-hidden="true"></canvas>
      <div><strong>${name}</strong><br><span class="score">YOU ${pad(data.best[i])}</span></div>
      <button class="link" data-go="cam"><span class="score">INK 00300</span><br>${lit()[i]?'“'+words[i]+'”':'Trace signal »'}</button>
    </div>`).join('')}
    <div class="actions">${action('cam','Pier cam 04 »')}</div>
    <p class="sub">Your best scores stay on this computer. ${saved?'':'They’ll reset when you close the page.'}</p>`)
}
function reset(){
  show('reset','Reset arcade',`<h3>Clear this visit?</h3><p>This erases your best scores, clues and ending on this browser. You’ll go back to opening day.</p>
    <div class="actions">${action('close','Keep playing','alt')}${action('erase','Clear my scores')}</div>`)
}
function camera(){
  const n=count(),up=data.raised;
  const code='<div id="code">'+names.map((name,i)=>`<button data-go="game" data-n="${i}" class="${lit()[i]?'done':''}"><span>${caps[i]}</span><b>${lit()[i]?words[i]:'???'}</b><span>${lit()[i]?'LINKED':'PLAY »'}</span></button>`).join('')+'</div>';
  let extra='';
  if(!up){
    extra=n===3?`<p class="callout">Three replies. The prize lift is live!</p><div class="actions">${action('lift','▲ Raise cabinet 04')}</div>`:
      `<p class="callout">The storm of ’99 took cabinet 04 through the floor.</p>
      <p class="note">INK sent <strong>00300</strong> up each score cable. Match it on all three machines to send a reply and start the old prize lift.</p>`;
  }else if(!data.mode){
    extra=`<p class="callout">Five years on the same screen. “Waiting for Player 2.”</p>
      <p class="note">INK offers you the second joystick. He’s taped a bottle cap over the coin slot. Two words scratched into it. <strong>MY TREAT.</strong></p>
      <div class="actions">${action('duo','Team up')}${action('versus','Face off','alt')}</div>
      <p class="sub">Ask for help once a round, or challenge INK for the pier crown. You can switch anytime.</p>`
  }else {
    const duo=data.mode==='duo',wins=data.wins.filter(Boolean).length;
    extra=`<p class="callout">${duo?'INK ties a safety line around your joystick.':wins===3?'You beat eight arms with two hands!':'INK cracks all eight knuckles.'}</p>
      <p class="note">${duo?'Call him for a shield and double points. Save the favor and he’ll catch you on your last heart.':wins===3?'The crown’s a battered chip carton. INK folds it to fit you.':'Beat 1,800 before the buzzer. '+wins+' of 3 duels won.'}</p>
      <div class="actions">${names.map((a,i)=>playButton(i,(!duo&&data.wins[i]?'★ ':'')+a)).join('')}</div>
      <p class="sub">${action(duo?'versus':'duo',duo?'Face off instead »':'Team up instead »','link')}</p>`
  }
  show('cam','Pier cam 04  /  '+(up?'Back on deck':'Under the boardwalk'),
    `<div class="screen"><canvas id="feed" width="292" height="128" aria-label="${up?'A pink octopus offers a second joystick beside the rescued cabinet.':'A sunken machine glows underwater. Two eyes peer out beside it.'}"></canvas></div>${up?'':code}${extra}`);
  cam=new Pen($('#feed'));paintCam(performance.now())
}
function paintCam(now){
  const progress=screen==='lift'?clamp((now-liftStart)/1250,.008,1):data.raised?1:0;
  Art.camera(cam,reduced?0:now/1000,lit(),progress,data.mode);
  if(screen==='lift' && progress>=1)camera()
}
function lift(){
  if(count()!==3)return;
  data.raised=true;save();refresh();song([196,247,294,392,494,587,784]);
  if(reduced){camera();return}
  screen='lift';liftStart=performance.now();
  $('#code').remove();view.querySelector('.callout').textContent='There’s something holding on…';
  view.querySelector('.actions').innerHTML=action('cam','Skip lift','alt')
}
function choose(mode){
  data.mode=mode;save();refresh();song(mode==='duo'?[523,659,784,1047]:[392,330,294]);camera()
}
document.addEventListener('click',e=>{
  const button=e.target.closest('button[data-go]');
  if(!button)return;
  const op=button.dataset.go;
  if(op!=='sound')chirp(450,.045,0,'square',600);
  switch(op){
    case 'home':case 'close':close();break;
    case 'sound':soundToggle();break;
    case 'help':help();break;
    case 'scores':scores();break;
    case 'cam':camera();break;
    case 'lift':lift();break;
    case 'duo':case 'versus':choose(op);break;
    case 'game':launch(Number(button.dataset.n));break;
    case 'pause':game?.pause();break;
    case 'assist':game?.assist();break;
    case 'retry':if(game)launch(game.i);break;
    case 'reset':reset();break;
    case 'erase':data={...fresh(),visits:data.visits};save();close();break
  }
});
pop.addEventListener('cancel',e=>{e.preventDefault();close()});
pop.addEventListener('click',e=>{if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
const W=320,H=174,roundLength=24;
const read=selector=>view.querySelector(selector);
const backdrops=names.map((_,i)=>{let p=surface(W,H);Art.sky(p,i);return p});
function launch(i){
  show('game','0'+(i+1)+'  /  '+names[i]+(data.mode==='duo'?'  +  INK':data.mode==='versus'?'  vs. INK':''),
    `<div class="game-hud"><span>YOU <b id="points" class="hud-score">00000</b></span><span id="life"></span><span id="clock">24s</span></div>
    <div class="screen"><canvas id="game" tabindex="0" role="application" aria-label="${names[i]}. ${controls[i][1]} ${controls[i][0]} Press P to pause and R to restart." width="320" height="174"></canvas></div>
    <div class="game-bar"><div id="tip">${controls[i][0]}<div id="readout" aria-live="polite"></div></div>
      ${action('pause','Pause','alt')}${action('retry','Retry','alt')}</div>
    <div id="results" aria-live="polite"></div>`,true);
  game=new Round(i)
}
class Round {
  constructor(i){
    this.i=i;this.canvas=read('#game');this.p=new Pen(this.canvas);
    this.startBest=data.best[i];this.score=0;this.hearts=3;this.state='ready';this.keys=new Set();
    this.time=0;this.next=.55;this.index=0;this.power=0;this.banner=0;this.msg='';this.streak=0;this.hurt=0;
    this.aid=data.mode==='duo';this.pressed=false;this.target=null;this.rival=0;
    this.fx=[];this.items=[];this.hero={x:i===1?52:160,y:i===0?142:87,vy:0,flip:false};
    this.cross={x:160,y:87,flash:0};this.clock=read('#clock');this.life=read('#life');this.points=read('#points');
    this.hint=read('#readout');this.pauseBtn=read('[data-go=pause]');
    this.hint.innerHTML=data.mode==='versus'?'Beat INK’s 1,800. Ties go to the octopus.':data.mode==='duo'?action('assist','Call INK (I) • Shield + 2×','link'):lit()[i]?action('cam','INK’s message “'+words[i]+'” • '+count()+'/3 linked »','link'):controls[i][2];
    if(!i){
      this.items=[[160,75],[179,24],[116,-28],[243,-72,1],[147,-130]].map(([x,y,d])=>({x,y,v:81,enemy:!!d}));
      this.next=2.2
    }else if(i===1){
      this.items=[[110,89],[168,112],[226,95],[273,145,1],[305,62]].map(([x,y,d])=>({x,y,base:y,enemy:!!d}));
      this.next=.48
    }else{
      this.canvas.classList.add('aim');
      [[160,87,0],[59,54,1],[100,128,0],[241,108,2],[269,49,0],[194,37,0,true],[37,123,0,true]].forEach(args=>this.addStar(...args))
    }
    this.canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      e.preventDefault();this.canvas.focus({preventScroll:true});
      if(this.state==='over')return;
      if(this.state==='paused'){this.pause();return}
      this.canvas.setPointerCapture(e.pointerId);this.pointerId=e.pointerId;this.pressed=true;
      this.begin();this.pointer(e);if(this.i===2)this.fire()
    });
    this.canvas.addEventListener('pointermove',e=>{
      if(this.state!=='running'||(e.pointerType!=='mouse'&&!this.pressed))return;
      this.pointer(e)
    });
    const up=e=>{if(this.pointerId===e.pointerId)this.pressed=false};
    for(let n of ['pointerup','pointercancel','lostpointercapture'])this.canvas.addEventListener(n,up);
    this.canvas.focus({preventScroll:true});this.hud();this.draw()
  }
  begin(){
    if(this.state!=='ready')return;
    this.state='running';song([392,523]);previousTime=performance.now()
  }
  pointer(e){
    let r=this.canvas.getBoundingClientRect();
    let x=clamp((e.clientX-r.left)*W/r.width,0,W),y=clamp((e.clientY-r.top)*H/r.height,0,H);
    if(!this.i)this.target=x;
    if(this.i===2){this.cross.x=x;this.cross.y=y}
  }
  key(e){
    const code=e.code;
    if(code==='KeyI'){if(!e.repeat)this.assist();return}
    if(code==='KeyR'){if(!e.repeat)launch(this.i);return}
    if(code==='KeyP'){if(!e.repeat)this.pause();return}
    if(!['Space','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'].includes(code))return;
    if(e.target.closest('button')&&(code==='Space'||code==='Enter'))return;
    e.preventDefault();if(e.repeat)return;
    if(this.state==='over'){if(code==='Enter'||code==='Space')launch(this.i);return}
    if(this.state==='paused'){if(code==='Space'||code==='Enter')this.pause();return}
    this.begin();this.keys.add(code);
    if(!this.i)this.target=null;
    if(this.i===2&&(code==='Space'||code==='Enter'))this.fire()
  }
  assist(rescue=false){
    if(!this.aid||this.state==='paused'||this.state==='over')return;
    this.begin();this.aid=false;
    if(rescue)this.hearts=1;
    this.power+=3;this.fullPower=this.power;this.announce(rescue?'INK SAVES YOU!':'INK JOINS IN!',1.7);
    this.hint.textContent=rescue?'INK gave you a heart. Make it count!':'Favor used. You’re on your own now!';
    song([294,392,587]);this.canvas.focus({preventScroll:true})
  }
  resetInput(){this.pressed=false;this.keys.clear();this.target=null}
  pause(){
    if(this.state==='over')return;
    if(this.state==='paused'){
      this.state=this.beforePause;this.pauseBtn.textContent='Pause';this.canvas.focus({preventScroll:true});previousTime=performance.now()
    }else{
      this.beforePause=this.state;this.state='paused';this.resetInput();this.pauseBtn.textContent='Resume'
    }
    this.draw()
  }
  leave(){this.resetInput();save();refresh()}
  hud(){
    this.points.textContent=pad(this.score);this.life.textContent='♥'.repeat(this.hearts)+'♡'.repeat(3-this.hearts);
    this.life.setAttribute('aria-label',this.hearts+' hearts left');
    this.clock.textContent=Math.max(0,Math.ceil(roundLength-this.time))+'s'
  }
  announce(text,time=1.2){this.msg=text;this.banner=time}
  burst(x,y,col,text=''){
    if(text)this.fx.push({x,y,life:.72,text,col});
    if(reduced)return;
    for(let k=0;k<11;k++){
      let a=k*2.4,r=22+Math.random()*65;
      this.fx.push({x,y,col:k%3?col:milk,vx:Math.cos(a)*r,vy:Math.sin(a)*r-28,life:.26+Math.random()*.32})
    }
  }
  collect(a){
    if(a.gone)return;
    a.gone=true;
    const prev=this.score;
    this.streak++;
    let add=this.power>0?200:this.streak%5===0?300:100;
    this.score+=add;
    this.burst(a.x,a.y,gold,'+'+add);
    chirp(480+(this.streak%8)*55,.085,0,'square',760+(this.streak%8)*70);
    data.best[this.i]=Math.max(data.best[this.i],this.score);
    if(prev<300&&this.score>=300){
      const unlocked=this.startBest<300;
      this.power+=4.5;this.fullPower=this.power;
      this.announce(unlocked?'INK > '+words[this.i]:['CHIP FRENZY!','SONAR RUSH!','STAR FEVER!'][this.i],1.6);
      if(unlocked){
        save();refresh();
        this.hint.innerHTML=action('cam',count()===3?'LET ME UP! • Raise the cabinet »':'INK wrote “'+words[this.i]+'” • '+count()+'/3 linked. Watch »','link')
      }
      song([523,659,784,1047])
    }else if(prev<=1800 && this.score>1800 && data.mode==='versus'){
      data.wins[this.i]=true;save();this.announce('YOU BEAT INK!');song([523,784,1047])
    }else if(this.streak%5===0&&this.banner<=0){
      this.announce(this.streak+' IN A ROW!',.8);chirp(990,.12,.08)
    }
    this.hud()
  }
  damage(a){
    a.gone=true;
    if(this.hurt>0)return;
    if(this.power>0){
      this.burst(a.x,a.y,mint,'BLOCK!');chirp(650,.1,0,'sine',1120);return
    }
    this.hurt=1.15;this.streak=0;this.hearts--;
    this.burst(a.x,a.y,pink,'OUCH!');chirp(240,.23,0,'sawtooth',70);
    if(!this.hearts&&this.aid){
      this.assist(true)
    }
    this.hud();if(!this.hearts)this.finish()
  }
  addStar(x,y,kind=0,enemy=false){
    let a=1.25+this.items.length*.73+this.index*2.13;
    let speed=18+this.time*1.35;
    this.items.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,kind,enemy})
  }
  nearest(x,y,r=23){
    let hit=null;
    for(let a of this.items)if(!a.gone){
      let d=Math.hypot(x-a.x,y-a.y);
      if(d<r){r=d;hit=a}
    }return hit
  }
  fire(){
    const a=this.nearest(this.cross.x,this.cross.y);
    this.cross.flash=.11;
    if(!a){this.streak=0;chirp(210,.04);return}
    if(a.enemy){this.damage(a);return}
    this.collect(a);
    if(a.kind===1){
      for(let j of [-1,1])this.addStar(clamp(a.x+j*25,22,W-22),clamp(a.y+j*18,23,H-23))
    }else if(a.kind===2){
      let closest=this.items.filter(q=>!q.gone&&!q.enemy).sort((u,v)=>Math.hypot(u.x-a.x,u.y-a.y)-Math.hypot(v.x-a.x,v.y-a.y));
      for(let h of closest.slice(0,2)){this.fx.push({x:a.x,y:a.y,to:h,life:.22,col:mint});this.collect(h)}
    }
    this.items=this.items.filter(q=>!q.gone)
  }
  update(dt){
    if(this.state!=='running')return;
    this.time+=dt;
    if(this.time>=roundLength){this.finish();return}
    if(data.mode==='versus')this.rival=Math.min(1800,Math.floor(this.time*.8)*100);
    this.hurt=Math.max(0,this.hurt-dt);this.power=Math.max(0,this.power-dt);
    this.banner-=dt;this.next-=dt;
    for(let f of this.fx){
      f.life-=dt;if(f.text)f.y-=dt*32;else if(!f.to){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=dt*175}
    }
    this.fx=this.fx.filter(f=>f.life>0);
    const key=(a,b)=>this.keys.has(a)||this.keys.has(b);
    let dx=Number(key('ArrowRight','KeyD'))-Number(key('ArrowLeft','KeyA')),
        dy=Number(key('ArrowDown','KeyS'))-Number(key('ArrowUp','KeyW'));
    if(this.i===0)this.chips(dt,dx);
    else if(this.i===1)this.dive(dt,dy);
    else this.popStars(dt,dx,dy);
    this.items=this.items.filter(q=>!q.gone);
    let time=Math.ceil(roundLength-this.time)+'s';if(time!==this.clock.textContent)this.clock.textContent=time
  }
  chips(dt,dx){
    const h=this.hero;
    let move=this.target===null?dx*dt*238:clamp(this.target-h.x,-dt*370,dt*370);
    h.x=clamp(h.x+move,14,W-14);
    if(move)h.flip=move<0;
    if(this.next<=0){
      let enemy=this.index%4===2||this.time>14&&this.index%5===0;
      let x=enemy?clamp(h.x+(Math.random()-.5)*68,18,W-18):this.index%2?25+Math.random()*270:clamp(h.x+(Math.random()-.5)*150,18,W-18);
      this.items.push({x,y:-10,v:83+this.time*3,enemy});
      this.index++;this.next=Math.max(.29,.55-this.time*.011)
    }
    for(let a of this.items){
      a.y+=a.v*dt;
      if(this.power>0&&!a.enemy&&Math.abs(a.x-h.x)<100)a.x+=(h.x-a.x)*dt*3;
      if(Math.abs(a.x-h.x)<(a.enemy?21:25)&&a.y>h.y-20&&a.y<h.y+14){
        if(a.enemy)this.damage(a);else this.collect(a)
      }
      if(a.y>185){a.gone=true;if(!a.enemy)this.streak=0}
      if(this.state==='over')break
    }
  }
  dive(dt,dy){
    const h=this.hero,up=this.pressed||this.keys.has('Space')||dy<0;
    let aim=up?-93:dy>0?102:53;
    h.vy+=(aim-h.vy)*Math.min(1,dt*9);h.y=clamp(h.y+dt*h.vy,14,H-16);
    if(this.next<=0){
      const y=87+Math.sin(this.index*.82)*48;
      const enemy=this.index%3===1;
      this.items.push({x:W+16,base:y,y,enemy:false});
      if(enemy){let v=y>85?y-68:y+68;this.items.push({x:W+15,y:v,base:v,enemy:true})}
      this.index++;this.next=.53-this.time*.007
    }
    for(let a of this.items){
      a.x-=(97+this.time*2.7)*dt;a.y=a.base+Math.sin(a.x*.031+this.time*3)*6;
      if(Math.abs(a.x-h.x)<(a.enemy?20:26)&&Math.abs(a.y-h.y)<(a.enemy?16:this.power>0?60:25)){
        if(a.enemy)this.damage(a);else this.collect(a)
      }
      if(a.x<-14){a.gone=true;if(!a.enemy)this.streak=0}
      if(this.state==='over')break
    }
  }
  popStars(dt,dx,dy){
    const c=this.cross;
    c.x=clamp(c.x+dx*dt*185,1,W-1);c.y=clamp(c.y+dy*dt*185,1,H-1);c.flash-=dt;
    if(this.next<=0){
      let n=this.items.filter(a=>!a.enemy).length;
      if(n<6){
        let x,y;
        for(let i=0;i<8;i++){x=24+Math.random()*(W-48);y=27+Math.random()*(H-50);if(!this.nearest(x,y,36))break}
        this.addStar(x,y,[0,1,0,2,0][this.index++%5])
      }
      if(this.items.filter(a=>a.enemy).length<(this.time>10?3:2))this.addStar(20,54,0,true);
      this.next=n<3 ? .14 : .44
    }
    for(let a of this.items){
      a.x+=a.vx*dt;a.y+=a.vy*dt;
      if(a.x<16||a.x>W-16){a.vx*=-1;a.x=clamp(a.x,16,W-16)}
      if(a.y<18||a.y>H-16){a.vy*=-1;a.y=clamp(a.y,18,H-16)}
    }
  }
  finish(){
    this.state='over';this.resetInput();this.hud();this.pauseBtn.hidden=true;save();refresh();
    const won=data.mode==='versus'&&this.score>1800;
    this.msg=won?'INK BEATEN!':data.mode==='versus'?'INK WINS!':this.score>this.startBest?'NEW RECORD!':this.hearts?'TIME UP!':'GAME OVER';
    const next=lit().findIndex(a=>!a);
    let message=lit()[this.i]?'INK’s slot now reads “'+words[this.i]+'”':'Match 300 to trace the signal.';
    if(data.mode)message=data.mode==='versus'?'INK 01800 • '+data.wins.filter(Boolean).length+' of 3 duels won.':this.aid?'Didn’t need a rescue!':'One favor, courtesy of INK.';
    if(count()===3&&!data.raised)message='The three records spell “LET ME UP!”';
    this.hint.textContent=message;
    read('#results').innerHTML='<div class="actions">'+
      (next>=0&&next!==this.i?playButton(next,'Next • '+names[next]):data.raised?playButton((this.i+1)%3,'Next • '+names[(this.i+1)%3]):'')+
      action('cam',count()===3&&!data.raised?'Raise the cabinet »':'Pier cam »',next===-1?'key':'alt')+'</div>';
    if(this.score>this.startBest)song([392,523,659,784]);else song([392,330,294])
  }
  draw(){
    const p=this.p,t=this.time,h=this.hero;
    p.paste(backdrops[this.i]);
    if(this.i===1){
      for(let i=0;i<12;i++){
        let x=(i*131+352-(t*29)%352)%352;
        Art.foam(p,x,(i*17+201-(t*13)%201)%201,t,1+i%3)
      }
      p.p([[66,Math.round(h.y-3)],[150,Math.round(h.y-28)],[150,Math.round(h.y+29)],[66,Math.round(h.y+3)]],'#afffff19')
    }
    for(let a of this.items){
      if(a.gone)continue;
      if(a.enemy){
        if(!this.i)Art.crab(p,a.x,a.y,1,Math.sin(t*8)>0);
        else Art.mine(p,a.x,a.y,1,t)
      }else if(this.i===0)Art.chip(p,a.x,a.y,1.15,a.x%2<1);
      else if(this.i===1)Art.pearl(p,a.x,a.y);
      else Art.star(p,a.x,a.y,1,a.kind,Math.sin(t*6)>0)
    }
    if(this.i===2){
      const c=this.cross;
      let a=this.nearest(c.x,c.y);
      if(a)p.o(a.x,a.y,17,a.enemy?pink:mint);
      p.o(c.x,c.y,c.flash>0?11:6,milk);p.tw(c.x,c.y,milk,2)
    }else{
      if(this.power>0||this.hurt>0)p.o(h.x,h.y,22,this.hurt>0?pink:mint);
      if(this.i===0){
        p.e(h.x,157,15,2,'#763443');
        Art.gull(p,h.x,h.y,1,this.power>0||Math.sin(t*13)>0,h.flip)
      }else{
        Art.sub(p,h.x,h.y,.95,t);
        for(let i=0;i<5;i++)Art.foam(p,24-i*5,h.y+Math.sin(i+t*7)*4,t,i%2+1)
      }
    }
    for(let f of this.fx){
      if(f.text)p.center(f.text,Math.max(f.y,5),1,f.col,1,1,clamp(f.x,20,W-20));
      else if(f.to)p.l(f.x,f.y,f.to.x,f.to.y,mint,2);
      else p.b(f.x,f.y,f.life>.2?3:1,2,f.col)
    }
    if(this.power>0){
      p.b(0,H-4,W,4,night);p.b(0,H-3,Math.floor(W*this.power/this.fullPower),2,mint);
      p.text('2X + SHIELD',7,H-14,1,mint,1)
    }
    if(this.state==='running'&&data.mode==='versus'){
      p.b(W-69,2,67,13,night);p.text('INK '+pad(this.rival),W-61,5,1,this.score>this.rival?mint:pink)
    }
    if(this.state==='ready'){
      const label=['CATCH CHIPS / DODGE CRABS','GET PEARLS / DODGE MINES','HIT STARS / SPARE MINES'][this.i];
      p.b(64,8,192,30,night);p.b(65,9,190,1,mint);p.center(label,14,1,gold);
      p.center(['TAP OR USE ARROWS','HOLD TO RISE','TAP A STAR OR PRESS SPACE'][this.i],26,1,milk);
    }else if(this.state==='paused'||this.state==='over'){
      p.b(0,0,W,H,'#080c2b9c');p.b(49,52,222,70,night);p.b(51,54,218,66,'#232a5b');
      const paused=this.state==='paused';p.center(paused?'PAUSED':this.msg,65,2,gold,1,2);
      p.center(paused?'P OR TAP TO RESUME':'YOU '+pad(this.score)+'  /  BEST '+pad(data.best[this.i]),91,1,milk);
      p.center(paused?'R TO RESTART':'R TO PLAY AGAIN',105,1,mint)
    }else if(this.banner>0){
      const w=Art.width(this.msg,1,1)+26;
      p.b((W-w)/2,4,w,18,night);p.center(this.msg,9,1,gold);
      if(this.power>0)Art.octo(p,23,16,t,.55,true)
    }
  }
}
document.addEventListener('keydown',e=>{if(game&&!e.altKey&&!e.ctrlKey&&!e.metaKey)game.key(e)});
document.addEventListener('keyup',e=>game?.keys.delete(e.code));
function autoPause(){if(game?.state==='running')game.pause()}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){autoPause();if(sound)audio.suspend().catch(()=>{})}
  else {previousTime=performance.now();if(sound)audio.resume().catch(()=>{})}
});
window.addEventListener('blur',autoPause);
window.addEventListener('pagehide',save);
function paint(now){
  const dt=clamp((now-previousTime)/1000,0,.065);previousTime=now;
  if(!document.hidden){
    if(game){
      if(game.state==='running'){game.update(dt);game.draw()}
    }else if(!screen && (lastPaint<0||(!reduced&&now-lastPaint>95))){
      let t=reduced?0:now/1000;
      Art.banner(header,t,data.raised,data.wins.every(Boolean));Art.preview(preview,t,data.raised);
      avatar.c.clearRect(0,0,38,34);
      if(data.raised)Art.octo(avatar,19,17,t,.5,true);else Art.crab(avatar,19,16,1.3,Math.sin(t*3)>0);
      posters.forEach((p,i)=>Art.poster(p,i,t));lastPaint=now
    }else if(cam && (screen==='lift'||(!reduced&&now-lastPaint>85))){paintCam(now);lastPaint=now}
  }
  requestAnimationFrame(paint)
}
refresh();paint(performance.now())
})();

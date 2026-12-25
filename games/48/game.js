(()=>{
'use strict';
const $=id=>document.getElementById(id),canvas=$('world'),c=canvas.getContext('2d'),S=50,W=1080,H=660;
const levels=[
 {name:'Mango Atoll',vol:[-3,-1],start:[[-2,0],[-1,0]],homes:[[-1,1]],dock:[4,0],turtle:[2,-2],fuel:9,time:70,
  map:['...........','..sPg......','.Pgggs..sP.','sggggsR.gg.','.sggg..sP..','..Ps.......','...........']},
 {name:'Twin Tide',vol:[-3,0],start:[[-2,0],[-1,0]],homes:[[0,-2],[2,2]],dock:[4,-1],turtle:[-3,2],fuel:13,time:85,
  map:['....ss.....','..sPggP..s.','.sgggsR.sg.','.Pgsg..gRPs','..s..Rgggs.','...s..PgP..','...........']},
 {name:'Cinder Strait',vol:[0,-2],start:[[0,-1],[0,0]],homes:[[-4,1],[-2,-2],[3,1]],dock:[2,-2],turtle:[4,-1],fuel:15,time:95,
  map:['....s.s....','..sPgVgs...','.Pgs.gR.Ps.','.ggR.g.RgP.','sgP.sPgsgs.','..s..R..s..','...........']}
];
const key=(q,r)=>q+','+r,at=([q,row])=>grid.get(key(q,row-Math.floor(q/2)));
let level,L,tiles,grid,homes,dock,vol,turtle,hot,roads,left,clock,running,modal,hover,dragging,saved,next,now=0;
let eruption=null,vertical=false,queueCool,walkers,particles,turtleSaved,finishAt,tipUntil,ghost,muted=false,audio,bests=[0,0,0],cursor;
const motion=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{const records=JSON.parse(localStorage.getItem('pocket-volcano-1'));if(Array.isArray(records)&&records.length===3)bests=records.map(n=>Math.max(0,Math.min(3,Number(n)||0)))}catch{}
const direction=[[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
const road=a=>a.kind==='road',buildable=a=>a&&['grass','palm','water','sand'].includes(a.kind)&&!a.planned;
const connected=a=>a.near.some(b=>road(b)||b.planned);
function sound(freq,duration=.13,delay=0,volume=.05,type='sine'){
 if(muted||!audio)return;
 const t=audio.currentTime+delay,voice=audio.createOscillator(),gain=audio.createGain();
 voice.type=type;voice.frequency.setValueAtTime(freq,t);voice.frequency.exponentialRampToValueAtTime(freq*.91,t+duration);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
 voice.connect(gain);gain.connect(audio.destination);voice.start(t);voice.stop(t+duration+.01)
}
function enableAudio(){
 if(muted)return;
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
}
document.addEventListener('pointerdown',enableAudio,{passive:true});document.addEventListener('keydown',enableAudio);
function init(i){
 level=i;L=levels[i];grid=new Map();tiles=[];hot=[];roads=[];clock=L.time;left=L.fuel;running=modal=dragging=false;hover=cursor=null;saved=0;
 eruption=null;queueCool=turtleSaved=false;finishAt=tipUntil=0;walkers=[];particles=[];ghost=[];
 for(let q=-5;q<=5;q++)for(let row=-3;row<=3;row++){
  const r=row-Math.floor(q/2),v=r+q/2;if(v>3)continue;
  const x=540+q*75,y=326+v*Math.sqrt(3)*S,id=key(q,r);
  const kind=({s:'sand',P:'palm',R:'rock',g:'grass'})[L.map[row+3][q+5]]||'water';
  const a={q,r,id,x,y,kind};tiles.push(a);grid.set(id,a)
 }
 for(const a of tiles)a.near=direction.map(([q,r])=>grid.get(key(a.q+q,a.r+r))).filter(Boolean);
 vol=at(L.vol);vol.kind='volcano';dock=at(L.dock);dock.kind='harbor';turtle=at(L.turtle);turtle.kind='turtle';
 homes=L.homes.map(p=>{const a=at(p);a.kind='village';a.people=3;return a});
 L.start.forEach(p=>{let a=at(p);a.from=hot.at(-1)||vol;a.kind='lava';a.planned=true;a.born=now-2;hot.push(a)});
 $('overlay').hidden=true;$('name').textContent=L.name;$('chapter').textContent='ISLAND 0'+(i+1)+' / 03';hint();hud()
}
function can(a){return buildable(a)&&(hot.length?hot.at(-1).near.includes(a):a.near.some(road))}
// All cooled tiles are connected. A new branch may start on any one of them.
function plan(target){
 if(eruption||!target||!left||finishAt||queueCool)return [];
 let goal=[dock,turtle,...homes].includes(target);
 if(goal?connected(target):!buildable(target))return [];
 const source=hot.length?[hot.at(-1)]:roads.slice();
 const distance=a=>(a.x-target.x)**2+(a.y-target.y)**2;
 const search=source.sort((a,b)=>distance(a)-distance(b)).map(a=>[a]),seen=new Set(source);
 for(let i=0;i<search.length;i++){
  const path=search[i],a=path.at(-1);
  if(goal?target.near.includes(a):a===target)return path.slice(1);
  for(const b of a.near.filter(buildable).sort((a,b)=>distance(a)-distance(b))){
   if(seen.has(b))continue;
   seen.add(b);search.push([...path,b])
  }
 }
 return []
}
function guide(){
 if(finishAt)return saved===homes.length*3?'Everyone aboard!':'Follow the road to the harbor!';
 if(queueCool)return 'Cooling the trail as soon as the lava settles…';
 if(homes.every(connected)&&connected(dock))return 'Route complete! Cool the lava to send everyone aboard.';
 if(!left)return 'Out of lava. Undo a tile or cool the trail.';
 if(hot.length&&!hot.at(-1).near.some(buildable))return 'Dead end. Cool the trail and branch from a road, or undo.';
 if(!hot.length)return 'Start a branch from any road. Tap a village or the harbor.';
 if(!running)return level===0?'Tap the harbor or drag a lava trail to the boat.':'Pass beside every village and the harbor, then cool the trail.';
 if(!connected(dock))return 'Reach a tile beside the harbor. Water turns into new land.';
 return 'Reach each village. Cool the trail to create a branch.'
}
function hint(msg){tipUntil=msg?now+2.6:0;$('tip').textContent=msg||guide()}
function place(a,drag=false){
 if(eruption||!a||modal||finishAt||queueCool)return;
 if(drag&&!can(a))return;
 let route=plan(a);
 if(!route.length){
  if(drag)return;
  if(a.kind==='rock'||a===vol)hint('Basalt blocks the flow. Choose a tile around it.');
  else if(a===turtle)hint(turtleSaved?'The turtle is safe!':'Cool a road beside the turtle for a bonus rescue.');
  else if(a===dock||homes.includes(a))hint(connected(a)?'Already linked. Cool the trail when your route is ready.':'Branch from a cooled road to reach this spot.');
  else if(!left)hint('No lava left. Undo a step or cool this route.');
  else if(a.planned||road(a))hint('Choose open ground or water to extend the lava.');
  else hint('No open path. Cool the trail to branch from an earlier tile.');
  return
 }
 if(route.length>left){if(!drag)hint('That route needs '+route.length+' lava. Try a closer tile or branch.');return}
 running=true;
 for(const tile of route){
  tile.old=tile.kind;tile.from=hot.at(-1)||tile.near.find(road);tile.planned=true;
  tile.born=Math.max(now,(hot.at(-1)?.born??-1)+.19);hot.push(tile);left--
 }
 ghost=[];hint();hud()
}
function hud(){
 $('saved').textContent=saved+' / '+homes.length*3;const sec=Math.ceil(clock);$('time').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
 $('time').classList.toggle('urgent',sec<16);$('supply').textContent=left+' / '+L.fuel;
 $('fuel').innerHTML=Array.from({length:L.fuel},(_,i)=>'<i class="'+(i>=left?'spent':'')+'"></i>').join('');
 $('undo').disabled=!!(eruption||modal||finishAt||queueCool||!hot.at(-1)?.old);
 $('cool').disabled=!!(eruption||modal||finishAt||queueCool||!hot.length);
 $('cool').classList.toggle('ready',!modal&&!!hot.length&&connected(dock)&&homes.every(connected));
 $('coolText').textContent=queueCool?'Cooling…':'Cool into road';
 $('pause').classList.toggle('paused',modal);$('pause').setAttribute('aria-label',modal?'Resume':'Pause')
}
function undo(){
 if(eruption||modal||finishAt||queueCool||!hot.at(-1)?.old)return;
 let a=hot.pop();a.kind=a.old;a.planned=false;left++;ghost=[];sound(224);hint();hud()
}
function pathHome(home){
 const paths=[[home]],seen=new Set([home]);
 for(let i=0;i<paths.length;i++){
  const path=paths[i],a=path.at(-1);if(a===dock)return path;
  for(const b of a.near){if((road(b)||b===dock)&&!seen.has(b)){seen.add(b);paths.push([...path,b])}}
 }
 return null
}
function cool(){
 if(eruption||modal||finishAt||queueCool||!hot.length)return;
 running=true;queueCool=true;ghost=[];hint();hud()
}
function harden(){
 queueCool=false;
 for(const a of hot){a.kind='road';a.planned=false;burst(a,'steam');roads.push(a)}
 hot=[];sound(270,.4,0,.06,'triangle');sound(545,.35,.08);sound(815,.3,.16);
 if(!turtleSaved&&turtle.near.some(road)){turtleSaved=true;turtle.rescued=now;burst(turtle,'gold');sound(1100,.29,.26)}
 for(const home of homes){
  if(!home.people)continue;
  const path=pathHome(home);if(!path)continue;
  for(let i=0;i<3;i++){
   const start=now+.2+i*.33+walkers.length*.045,duration=Math.min(3.2,(path.length-1)*.32);
   walkers.push({path,start,duration,i,home,departed:false,done:false});
   finishAt=Math.max(finishAt,start+duration+.55)
  }
 }
 if(!finishAt&&!left){lose();return}
 if(!finishAt)hint(turtleSaved&&turtle.rescued===now?'Bonus rescue! The turtle made it to sea.':'Road built! Tap beside it to start a new branch.');
 else hint();
 hud()
}
// The timer stops once a route is committed, so walking speed never decides a rescue.
function advance(dt){
 now+=dt;
 if(eruption){
  if(now-eruption>1.45)lose();
  return
 }
 if(tipUntil&&now>=tipUntil)hint();
 if(running&&!finishAt&&!queueCool){
  let old=Math.ceil(clock);clock=Math.max(0,clock-dt);
  if(old!==Math.ceil(clock)){hud();if(clock<=10)sound(159,.09)}
  if(!clock){
   if(motion){lose();return}
   eruption=now;tipUntil=0;ghost=[];dragging=false;
   $('tip').textContent='Take cover!';sound(85,1.3,0,.12,'triangle');sound(51,1.2,.12,.1,'triangle');hud();return
  }
 }
 for(const a of hot)if(a.kind!=='lava'&&a.born<=now){
  a.kind='lava';burst(a,a.old==='water'?'splash':'spark');sound(182+(L.fuel-left)*14,.17,0,.055,'triangle')
 }
 if(queueCool&&now>=hot.at(-1).born+.22)harden();
 for(const w of walkers){
  if(!w.departed&&now>=w.start){w.departed=true;w.home.people--}
  if(!w.done&&now>=w.start+w.duration){w.done=true;saved++;sound(525+saved*48,.23);burst(dock,'gold');hud()}
 }
 if(finishAt&&now>=finishAt){finishAt=0;walkers=[];if(saved===homes.length*3)victory();else if(!left)lose();else{hint('Rescue complete! Branch from the road to reach the other homes.');hud()}}
 particles=particles.filter(p=>now-p.birth<p.life)
}
function show(title,copy,button,action,again=false){
 modal=true;dragging=false;ghost=[];next=action;$('overlay').hidden=false;
 $('eyebrow').textContent=L.name.toUpperCase();$('heading').textContent=title;$('copy').innerHTML=copy;
 $('action').textContent=button;$('again').hidden=!again;hud();$('action').focus({preventScroll:true})
}
function victory(){
 const count=1+Number(turtleSaved)+Number(left>=2);
 bests[level]=Math.max(bests[level],count);try{localStorage.setItem('pocket-volcano-1',JSON.stringify(bests))}catch{}
 ;[523,659,784,1046].forEach((f,i)=>sound(f,.35,i*.1));
 const all=level===levels.length-1;
 const stars='<div class="stars">'+'★'.repeat(count)+'<i>'+'★'.repeat(3-count)+'</i></div>';
 show(all&&bests.every(n=>n>0)?'Safe across the sea!':'All aboard!',stars+'<b>'+saved+' villagers rescued</b> · '+left+' lava left<p>'+(turtleSaved?'✓ Turtle rescued':'☆ Cool a road beside the turtle')+'<br>'+(left>=2?'✓ Saved at least 2 lava':'☆ Finish with 2 lava left')+'</p>'+(all?'<b>Best across all islands &nbsp; '+bests.reduce((a,b)=>a+b,0)+' / 9 ★</b>':''),
 all?'Play again':'Next island',()=>init((level+1)%3),true)
}
function lose(){sound(118,.5,0,.06,'triangle');show(clock>0?'Out of lava':'Eruption! ',clock>0?'The last road fell short. Cool your route earlier to branch from any point.':'The eruption cut off the escape. Tap farther ahead to send lava along a short route.','Try again',()=>init(level))}
function resume(){modal=false;$('overlay').hidden=true;hud();canvas.focus({preventScroll:true})}
function pause(help=false){
 if(modal)return;
 show(help?'How to play':'Flow paused','<p><b>1 &nbsp; Steer.</b> Tap or drag through tiles. Each costs one lava, even at sea. Rocks block the flow.</p><p><b>2 &nbsp; Connect.</b> Pass beside each village and the harbor. Cool the trail to build a road. You can branch from any cooled tile.</p><p><b>3 &nbsp; Rescue.</b> Link every home to the boat before the eruption. Earn extra stars for reaching the turtle and saving 2 lava.</p><small>Space · Pause &nbsp; Z · Undo &nbsp; C · Cool</small>',running?'Resume':'Got it',resume)
}
function chart(){
 if(modal)return;
 show('Island chart',levels.map((l,i)=>'<button class="chartRow" data-island="'+i+'"><b>0'+(i+1)+' &nbsp; '+l.name+'</b><span>'+'★'.repeat(bests[i])+'☆'.repeat(3-bests[i])+'</span></button>').join('')+'<small>Choosing an island starts a fresh route.</small>','Back to map',resume)
}
$('copy').onclick=e=>{const b=e.target.closest('[data-island]');if(b)init(Number(b.dataset.island))};
$('action').onclick=()=>next();$('again').onclick=()=>init(level);$('help').onclick=()=>pause(true);
$('restart').onclick=()=>init(level);$('pause').onclick=()=>modal&&next===resume?resume():pause();$('undo').onclick=undo;$('cool').onclick=cool;
$('isle').onclick=chart;$('sound').onclick=()=>{muted=!muted;$('sound').classList.toggle('muted',muted);$('sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound');if(!muted){enableAudio();sound(660)}};
function point(e){
 const b=canvas.getBoundingClientRect(),u=(e.clientX-b.left)/b.width,v=(e.clientY-b.top)/b.height;
 const x=(vertical?v:u)*W,y=(vertical?1-u:v)*H;
 for(const a of [dock,...homes,turtle]){
  if(a===turtle&&turtleSaved)continue;
  const dx=x-a.x,dy=y-a.y;
  if(Math.abs(vertical?dy:dx)<43&&Math.abs((vertical?dx:dy)-46)<13)return a
 }
 let nearest=null,d=51;for(const a of tiles){const gap=Math.hypot(a.x-x,a.y-y);if(gap<d){nearest=a;d=gap}}return nearest
}
canvas.onpointerdown=e=>{
 if(modal)return;canvas.setPointerCapture(e.pointerId);dragging=true;cursor=null;hover=point(e);place(hover)
};
canvas.onpointermove=e=>{
 const a=point(e);if(a===hover)return;hover=a;cursor=null;
 if(dragging)place(hover,true);else ghost=plan(a);
 canvas.style.cursor=ghost.length&&ghost.length<=left?'pointer':'crosshair'
};
canvas.onpointerup=canvas.onpointercancel=()=>{dragging=false;hover=null;ghost=[]};
canvas.onpointerleave=()=>{if(!dragging){hover=null;ghost=[]}};
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code==='Space'&&document.activeElement?.tagName==='BUTTON'&&modal)return;
 if(e.code==='Space'||e.key==='Escape'){e.preventDefault();if(!e.repeat)$('pause').click();return}
 if(modal)return;
 if(e.key.toLowerCase()==='z')undo();if(e.key.toLowerCase()==='c')cool();
 if(e.key.startsWith('Arrow')){
  e.preventDefault();let v=({ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]})[e.key];if(!v)return;
  if(vertical)v=[v[1],-v[0]];
  const from=cursor||hot.at(-1)||roads.at(-1)||vol;
  const score=a=>(a.x-from.x)*v[0]+(a.y-from.y)*v[1];
  cursor=from.near.filter(a=>score(a)>0).sort((a,b)=>score(b)-score(a))[0]||from;hover=cursor;ghost=plan(cursor);canvas.focus({preventScroll:true})
 }
 if(e.key==='Enter'&&cursor&&document.activeElement===canvas){e.preventDefault();place(cursor)}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&!modal)pause()});
const TAU=Math.PI*2;
function dot(x,y,r,fill,line,width=2){
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();
 if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
}
function line(a,b,width,color,dashes=[]){
 c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.lineWidth=width;c.strokeStyle=color;
 c.setLineDash(dashes);c.stroke();c.setLineDash([])
}
function hex(a,s,fill,stroke,width=2){
 c.beginPath();for(let j=0;j<6;j++){let k=j*Math.PI/3;c.lineTo(a.x+s*Math.cos(k),a.y+s*Math.sin(k))}c.closePath();
 if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function upright(a,fn){
 c.save();c.translate(a.x,a.y);if(vertical)c.rotate(-Math.PI/2);fn();c.restore()
}
function badge(a,str,y,bright=false){
 upright(a,()=>{
  c.font='900 15px "Avenir Next",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';
  const w=c.measureText(str).width+25;
  c.beginPath();c.roundRect(-w/2,y-14,w,28,12);c.fillStyle=bright?'#ffe68f':'#143a40';c.fill();
  c.strokeStyle=bright?'#90542f':'#fff4c8';c.lineWidth=2;c.stroke();
  c.fillStyle=bright?'#293931':'#fff9de';c.fillText(str,0,y+.8)
 })
}
function burst(a,kind){
 if(motion)return;
 const palette={gold:['#fffdd1','#ffc85d','#ff9042'],splash:['#c4fffb','#fff9ec','#57d8dd'],steam:['#fffae5','#d0f9f2','#fff'],spark:['#ff812e','#ffd245','#ffe768']}[kind];
 for(let i=0;i<10;i++){
  const angle=i*2.4,speed=14+Math.random()*40;
  particles.push({x:a.x,y:a.y,birth:now,life:.45+Math.random()*.55,dx:Math.sin(angle)*speed,dy:Math.cos(angle)*speed-34,r:kind==='steam'?8:2+Math.random()*3,color:palette[i%3],smoke:kind==='steam'})
 }
}
function drawEffects(){
 for(const p of particles){
  const u=(now-p.birth)/p.life;c.globalAlpha=(1-u)*(p.smoke?.65:1);
  upright(p,()=>dot(p.dx*u,p.dy*u+(p.smoke?-35:28)*u*u,p.r*(p.smoke?1+u:1-u*.5),p.color))
 }
 c.globalAlpha=1
}
function drawTurtle(a){
 const progress=turtleSaved?Math.min(1,(now-a.rescued)/1.2):0;
 if(progress===1)return;
 upright(a,()=>{
  c.translate(24*progress,-76*progress+Math.sin(now*2)*2);c.globalAlpha=1-progress;
  const glow=c.createRadialGradient(0,0,5,0,0,41);glow.addColorStop(0,'#fff789cc');glow.addColorStop(1,'#ffec8400');dot(0,0,41,glow);
  c.save();c.scale(1,.55);dot(0,13,27,'#17433255');c.restore();
  c.rotate(-.43);
  const ink='#155047';
  for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
   c.save();c.translate(i*13,j*12);c.rotate(i*j*.75+Math.sin(now*4)*.24);c.scale(1.7,.8);dot(0,0,6,'#64d190',ink,2.4);c.restore()
  }
  dot(18,0,11,'#8ee48b',ink,2.5);dot(23,-3,2.5,ink);dot(23,3,2.5,ink);
  dot(-3,0,18,'#ffdb68',ink,2.7);dot(-3,0,15,'#33aa70',ink);hex({x:-3,y:0},8,'#89e46b','#1c6953',2);
  for(let j=0;j<6;j++){const v=j*TAU/6;line({x:-3+8*Math.cos(v),y:8*Math.sin(v)},{x:-3+14*Math.cos(v),y:14*Math.sin(v)},1.8,ink)}
 })
}
function drawRoads(){
 const edges=[];
 for(const a of roads)for(const b of a.near){
  if(road(b)&&a.id<b.id||b===dock||homes.includes(b))edges.push([a,b])
 }
 for(const [w,color] of [[35,'#253744'],[29,'#c4986f'],[22,'#f9d496']]){
  for(const [a,b] of edges)line(a,b,w,color);
  for(const a of roads)dot(a.x,a.y,w/2,color)
 }
 for(const [a,b] of edges)line(a,b,3,'#b17f54',[6,10]);
 for(const a of roads)dot(a.x,a.y,4,'#ffeeb1')
}
function drawFlow(){
 const pieces=[];
 for(const a of hot){
  if(a.born>now){line(a.from,a,6,'#fff7c0',[4,11]);dot(a.x,a.y,9,'#fe9550','#fffcc9');continue}
  const u=Math.min(1,(now-a.born)/.19);
  const end={x:a.from.x+(a.x-a.from.x)*u,y:a.from.y+(a.y-a.from.y)*u};
  pieces.push([a.from,end,a])
 }
 for(const [width,col] of [[49,'#472e39'],[42,'#bc3c28'],[35,'#ff602b'],[23,'#ff9b27'],[10,'#ffe275']]){
  for(const [a,b] of pieces)line(a,b,width,col)
 }
 for(const [a,b,tile] of pieces){
  for(let j=0;j<8;j++){
   const u=(j/8+now*.36)%1,d=Math.sin(j*81+tile.q)*12;
   const x=a.x+(b.x-a.x)*u+d*(b.y-a.y)/87,y=a.y+(b.y-a.y)*u-d*(b.x-a.x)/87;
   dot(x,y,1.5+j%3,j%3===0?'#fff5b8':'#ffb231')
  }
 }
 if(!pieces.length)return;
 const end=pieces.at(-1)[1];
 const aura=c.createRadialGradient(end.x,end.y,2,end.x,end.y,54);aura.addColorStop(0,'#ff983bbf');aura.addColorStop(1,'#ff882200');dot(end.x,end.y,54,aura);
 dot(end.x,end.y,22+Math.sin(now*4)*2,'#ff7431','#ffe69b',3);
 upright(end,()=>{
  c.beginPath();c.moveTo(0,-16);c.bezierCurveTo(8,-5,15,4,8,11);c.bezierCurveTo(-3,21,-20,7,-8,-6);c.lineTo(-7,1);c.quadraticCurveTo(-1,-5,0,-16);c.fillStyle='#ffeca1';c.fill();
  dot(0,7,5,'#fffbd9')
 })
}
function drawGuides(){
 if(eruption||queueCool||finishAt||!left)return;
 for(const a of tiles){
  if(!can(a))continue;
  const active=a===hover||ghost.includes(a);
  hex(a,43,active?'#fffab77a':'#fff7aa20',active?'#fffade':'#ffedacb8',active?4:2.5);
  if(!ghost.includes(a)){
   dot(a.x,a.y,12,'#173c429e','#fff4c1',2);
   const from=hot.at(-1)||a.near.find(road);
   c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(a.y-from.y,a.x-from.x));
   c.beginPath();c.moveTo(-2.5,-5);c.lineTo(3,0);c.lineTo(-2.5,5);c.strokeStyle='#fffbde';c.lineWidth=3;c.stroke();c.restore()
  }
 }
 if(ghost.length){
  const color=ghost.length>left?'#ff8b67':'#ffed93';
  let prev=hot.at(-1)||ghost[0].near.find(road);
  for(const a of ghost){
   if(prev){line(prev,a,8,'#153e4288');line(prev,a,4,color,[5,9])}
   dot(a.x,a.y,7,color,'#233c42',2);prev=a
  }
  badge(prev,'−'+ghost.length,0,true)
 }
 if(cursor)hex(cursor,47,null,'#fff',4)
}
function drawEruption(){
 const t=now-eruption;
 const flare=c.createRadialGradient(vol.x,vol.y,5,vol.x,vol.y,70+650*t);
 flare.addColorStop(0,'#ffb341c4');flare.addColorStop(.4,'#ff682a6e');flare.addColorStop(1,'#ff542500');
 c.fillStyle=flare;c.fillRect(0,0,W,H);
 upright(vol,()=>{
  c.translate(0,-68);
  for(let i=0;i<62;i++){
   const age=t-(i%9)*.053;
   if(age<=0)continue;
   const move=170*Math.sin(i*28)*(1+i%3),rise=115+(i%11)*26;
   const pos=u=>({x:u*move,y:u*(250*u-rise)});
   const p=pos(age);
   line(pos(Math.max(0,age-.095)),p,5+i%6,'#ef4e26b0');
   dot(p.x,p.y,2+i%4,'#ffef7a','#ff7534',2)
  }
 })
}
function draw(){
 const art=window.PocketArt,terrain=window.PocketTerrain;
 c.save();if(vertical){c.translate(H,0);c.rotate(Math.PI/2)}
 c.lineCap=c.lineJoin='round';
 terrain.sea(c,W,H,now,level+11);terrain.land(c,tiles,S,now,level+11);
 for(const a of tiles)if(a.kind==='water'&&!a.planned&&!can(a))dot(a.x,a.y,2.7,'#c9ffff75');
 drawRoads();drawFlow();
 for(const a of tiles){
  if(!['rock','palm','village','volcano','harbor'].includes(a.kind))continue;
  if(a.kind==='palm'&&(a.planned||can(a)||ghost.includes(a)))continue;
  upright(a,()=>art[a.kind](c,0,0,S,now,a.people??Math.abs(a.q*13+a.r)))
 }
 drawTurtle(turtle);drawGuides();
 for(const a of homes)badge(a,a.people?'Village · '+a.people:'Safe',47,connected(a));
 badge(dock,'Harbor',48,connected(dock));
 if(!turtleSaved)badge(turtle,'★ Turtle',40,connected(turtle));
 else if(now-turtle.rescued<2)badge(turtle,'★ Saved!',26,true);
 for(const w of walkers){
  if(!w.departed||w.done)continue;
  const travel=Math.max(0,Math.min(.99999,(now-w.start)/w.duration))*(w.path.length-1),k=Math.floor(travel),u=travel-k;
  const a=w.path[k],b=w.path[k+1];
  upright({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u},()=>art.person(c,0,0,S*1.35,now,w.i))
 }
 drawEffects();
 if(eruption)drawEruption();
 else if(clock<=15&&!finishAt){
  const danger=c.createRadialGradient(W/2,H/2,220,W/2,H/2,600);
  danger.addColorStop(0,'#fa572800');danger.addColorStop(1,'rgba(226,60,26,'+(.17+.08*Math.sin(now*4))+')');
  c.fillStyle=danger;c.fillRect(0,0,W,H)
 }
 c.restore()
}
function resize(){
 vertical=matchMedia('(max-aspect-ratio: 4/5)').matches;
 document.body.classList.toggle('vertical',vertical);
 const dpi=Math.min(2,Math.max(1,window.devicePixelRatio||1));
 canvas.width=(vertical?H:W)*dpi;canvas.height=(vertical?W:H)*dpi;
 c.setTransform(dpi,0,0,dpi,0,0);draw()
}
let previous=0;
function frame(ms){
 const dt=Math.max(0,Math.min(.3,(ms-previous)/1000));
 if(dt>=(motion?1/18:1/61)){
  previous=ms;if(!modal){advance(dt);draw()}
 }
 requestAnimationFrame(frame)
}
init(0);resize();window.addEventListener('resize',resize);requestAnimationFrame(frame)
})();

'use strict';
const $=id=>document.getElementById(id), canvas=$('desk'), ctx=canvas.getContext('2d'), backdrop=document.createElement('canvas'), bg=backdrop.getContext('2d');
const races=[
['Paperclip Park',[[480,461],[760,461],[889,424],[934,300],[919,145],[814,71],[656,90],[515,160],[372,135],[216,70],[97,115],[66,260],[118,415],[252,460]]],
['Pencil Pass',[[480,460],[734,460],[913,428],[918,326],[808,251],[868,132],[773,65],[564,101],[346,65],[165,90],[67,196],[144,267],[104,375],[232,456]]],
['Tape Loop',[[480,460],[680,450],[791,384],[915,368],[925,210],[848,79],[677,87],[562,171],[422,152],[324,69],[169,85],[65,220],[126,310],[113,420],[273,462]]]
];
let course=0,points=[],trackLength=0,W,H,ratio,scale,vertical,ox,oy,mode='ready',pressed=false,dist=0,speed=0,elapsed=0,laps=[],samples=[],record,spin=0,bank=0,notice=0,muted=false,audio;
const mod=(a,n)=>(a%n+n)%n;
const at=d=>points[mod(Math.floor(d/trackLength*points.length),points.length)];
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const fmt=n=>n.toFixed(2);
function route(){
 const nodes=races[course][1],raw=[];trackLength=0;
 for(let i=0;i<nodes.length;i++){
  const [a,b,c,d]=[-1,0,1,2].map(j=>nodes[mod(i+j,nodes.length)]);
  for(let j=0;j<120;j++){
   const t=j/120;
   const [x,y]=[0,1].map(k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*(b[k]-c[k])+d[k]-a[k]))));
   let prev=raw[raw.length-1];if(prev)trackLength+=Math.hypot(x-prev.x,y-prev.y);
   raw.push({x,y,d:trackLength});
  }
 }
 trackLength+=Math.hypot(raw[0].x-raw.at(-1).x,raw[0].y-raw.at(-1).y);
 raw.push({...raw[0],d:trackLength});points=[];let j=0;
 for(let i=0;i<Math.ceil(trackLength);i++){
  let d=i*trackLength/Math.ceil(trackLength);while(raw[j+1].d<d)j++;
  let a=raw[j],b=raw[j+1],f=(d-a.d)/(b.d-a.d);
  points.push({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,d});
 }
 for(const p of points){let a=at(p.d-5),b=at(p.d+5);p.a=Math.atan2(b.y-a.y,b.x-a.x)}
 for(const p of points){p.k=angle(at(p.d+34).a-at(p.d-34).a)/68;p.limit=Math.min(355,Math.sqrt(420/Math.max(.00001,Math.abs(p.k))))}
}
function box(c,x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function place(c,p){c.translate(p.x,p.y);c.rotate(p.a)}
function world(c){c.translate(ox,oy);c.scale(scale,scale);if(vertical)c.rotate(Math.PI/2);c.translate(-500,-265)}
function resize(){
 W=innerWidth;H=innerHeight;ratio=Math.min(devicePixelRatio||1,2);
 for(const c of [canvas,backdrop]){c.width=W*ratio;c.height=H*ratio}
 const f=$('field').getBoundingClientRect();vertical=f.height>f.width*1.12;ox=W/2;oy=f.top+f.height/2;
 scale=Math.min((W-10)/(vertical?540:1000),(f.height-6)/(vertical?1000:540));
 scale=Math.max(.08,scale);
 const dy=course===1?10:43;
 $('sign').style.left='calc(50% - '+(vertical?dy*scale:0)+'px)';
 $('sign').style.top='calc(50% + '+(vertical?0:dy*scale)+'px)';
 $('sign').style.transform='translate(-50%,-50%) rotate(-3deg) scale('+Math.min(1,scale*(vertical?1.0:1.45))+')';
 bg.setTransform(ratio,0,0,ratio,0,0);drawDesk();bg.save();world(bg);
 const halfWidth=(vertical?f.height:W)/2/scale,halfHeight=(vertical?W:f.height)/2/scale;
 stationery(bg,500-halfWidth,265-halfHeight,500+halfWidth,265+halfHeight);drawRoad();bg.restore();
}
function drawDesk(){
 let seed=5;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 bg.fillStyle='#e7ae6b';bg.fillRect(0,0,W,H);
 for(let y=-40;y<H;y+=129){
  const g=bg.createLinearGradient(0,y,0,y+129);g.addColorStop(0,'#ffdfa244');g.addColorStop(1,'#ab5a2622');bg.fillStyle=g;bg.fillRect(0,y,W,129);
  bg.fillStyle='#a45b363d';bg.fillRect(0,y,W,2);
  for(let i=0;i<W*.45;i++){let x=rand()*W-140,v=y+rand()*129;bg.beginPath();bg.moveTo(x,v);bg.quadraticCurveTo(x+120,v+rand()*7-3,x+rand()*380,v);bg.strokeStyle=rand()<.5?'#94472117':'#ffeba338';bg.lineWidth=rand()*1.7;bg.stroke()}
 }
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let warning=false,slip=0,spins=0,clean=[],firstBest=Infinity,lapRecord=false,particles=[],skids=[],motor,volume,pointer=null,keyboard=false;
function soundStart(){
 try{
  if(!audio&&window.AudioContext){
   audio=new AudioContext();motor=audio.createOscillator();volume=audio.createGain();
   motor.type='triangle';volume.gain.value=0;motor.connect(volume);volume.connect(audio.destination);motor.start();
  }
  if(audio&&audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function beep(hz,duration=.1,delay=0,end=hz){
 if(muted||!audio)return;
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;
 o.connect(g);g.connect(audio.destination);o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
 g.gain.setValueAtTime(.065,t);g.gain.exponentialRampToValueAtTime(.001,t+duration);o.start(t);o.stop(t+duration);
}
function key(i=course){return 'ribbon-rally-v2-'+i}
const sessionBests=[];
function load(i){
 if(sessionBests[i])return sessionBests[i];
 try{
  const saved=JSON.parse(localStorage.getItem(key(i)));
  if(saved&&Number.isFinite(saved.time)&&saved.time>0&&Array.isArray(saved.samples)&&saved.samples.length>1&&saved.samples.every(Number.isFinite))return sessionBests[i]=saved;
 }catch{}
 return null;
}
function reset(i=course){
 course=i;route();record=load(i);firstBest=record?record.time:Infinity;
 speed=dist=elapsed=spin=bank=notice=slip=spins=0;laps=[];clean=[];samples=[0];particles=[];skids=[];warning=false;lapRecord=false;
 release();mode='ready';$('shade').hidden=true;document.querySelector('main').inert=false;
 $('circuit').textContent='0'+(course+1)+' · '+races[course][0];resize();hud();
}
function burst(p,n,confetti){
 if(reduced)return;
 const colors=['#f6432a','#fdc334','#0e8a82','#fff9de','#244064'];
 for(let i=0;i<n;i++){
  const a=Math.random()*Math.PI*2,v=(confetti?100:40)+Math.random()*(confetti?240:95);
  particles.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,age:0,
   life:confetti?.65+Math.random()*.6:.25+Math.random()*.27,color:confetti?colors[i%5]:'#fff9e4',confetti,a});
 }
}
function drawEffects(dt){
 if(mode==='menu'&&previous!=='finished')dt=0;
 ctx.save();ctx.lineCap='round';
 skids=skids.filter(mark=>(mark.age+=dt)<.75);
 for(const mark of skids){
  ctx.save();place(ctx,mark);ctx.globalAlpha=(1-mark.age/.75)*.32;ctx.fillStyle='#594637';
  for(let n of [-1,1])ctx.fillRect(-6,n*15+mark.offset,12,3);
  ctx.restore();
 }
 particles=particles.filter(p=>(p.age+=dt)<p.life);
 for(const p of particles){
  p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.confetti)p.vy+=dt*175;
  ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a+p.age*8);ctx.fillStyle=p.color;ctx.globalAlpha=1-p.age/p.life;
  if(p.confetti)ctx.fillRect(-5,-3,11,6);
  else{ctx.beginPath();ctx.arc(0,0,4+p.age*18,0,7);ctx.fill()}
  ctx.restore();
 }
 ctx.restore();
}
function finishLap(){
 laps.push(elapsed);clean.push(spins===0);spins=0;
 lapRecord=!record||elapsed<record.time;
 if(lapRecord){
  record={time:elapsed,samples};sessionBests[course]=record;
  try{localStorage.setItem(key(),JSON.stringify(record))}catch{}
 }
 samples=[0];elapsed=0;notice=1.15;burst(at(0),38,true);
 beep(660,.18);beep(880,.23,.09);
 if(laps.length===3){
  mode='finished';release();beep(1100,.22,.21);beep(1320,.58,.34);menu('finish');
 }
}
function step(dt){
 if(mode!=='racing')return;
 notice-=dt;spin=Math.max(0,spin-dt);
 const p=at(dist);
 const force=spin?-110:pressed?235:speed>170?-300:-190;
 speed=Math.max(0,Math.min(345,speed+dt*force));
 // A short grace period rewards lifting just past the corner marker.
 if(!spin&&speed>p.limit+(pressed?10:48))slip+=dt;
 else slip=Math.max(0,slip-dt*3);
 if(slip>.105){
  spin=.62;speed=134;slip=0;spins++;burst(p,18,false);beep(260,.31,0,70);
 }
 const lean=Math.min(.48,Math.abs(p.k)*speed*(pressed?.112:.22));
 bank+=(-Math.sign(p.k)*lean-bank)*dt*9;
 if(!reduced&&(Math.abs(bank)>.18||spin)&&(!skids.length||dist-skids.at(-1).d>6||dist<skids.at(-1).d)){
  skids.push({x:p.x,y:p.y,a:p.a,d:dist,offset:bank*14,age:0});
 }
 const travel=speed*dt,crossing=dist+travel>=trackLength;
 const part=crossing?(trackLength-dist)/speed:dt;
 elapsed+=part;dist+=speed*part;
 while(samples.length/30<=elapsed)samples.push(dist-speed*(elapsed-samples.length/30));
 if(crossing){finishLap();dist=speed*(dt-part);elapsed=dt-part}
}
function setText(id,value){
 const el=$(id);if(el.textContent!==String(value))el.textContent=value;
}
function hud(){
 const finished=mode==='menu'&&previous==='finished';
 setText('lap',Math.min(laps.length+1,3)+' / 3');setText('time',fmt(finished?laps.at(-1):elapsed));setText('best',record?fmt(record.time):'—.——');
 setText('speed',Math.round(speed*.25));$('fill').style.width=speed/3.45+'%';
 let danger=false;
 for(let i=0;i<=Math.max(82,speed*.49);i+=8){
  const limit=at(dist+i).limit;
  if(limit<320&&speed>120&&limit<speed+(warning?30:8)){danger=true;break}
 }
 if(!warning&&danger&&pressed&&!spin&&mode==='racing')beep(780,.065,0,510);
 warning=danger&&!spin;
 const drifting=!pressed&&speed>98&&Math.abs(bank)>.13;
 const title=spin?'Whoops!':warning?(pressed?'Let go!':'Drifting!'):notice>0?(lapRecord?'Best lap!':'Lap '+laps.length):speed<20?'Hold to go!':drifting?'Nice drift!':'Go go go!';
 const sub=spin?'Back on track…':warning?'Coast through the bend':notice>0?fmt(laps.at(-1))+' seconds':record&&mode!=='ready'?'Beat the teal ghost':'Let go on the bends';
 setText('tip',title);setText('hint',sub);
 $('sign').classList.toggle('alert',warning&&pressed||!!spin);
 $('gas').classList.toggle('held',pressed);$('gas').classList.toggle('lift',warning&&pressed);
 setText('action',warning&&pressed?'Release!':pressed?'Racing!':'Hold to race');
 $('fill').style.background=warning?'#e24530':'#007c75';
}
function ghostPosition(){
 const pos=elapsed*30,i=Math.floor(pos),a=record.samples[i];
 if(!Number.isFinite(a))return trackLength-1;
 const b=record.samples[i+1]??trackLength;
 const t=(pos-i)/Math.min(1,Math.max(.0001,record.time*30-i));
 return a+(b-a)*t;
}
function drawCue(){
 if(mode==='ready'){
  ctx.save();place(ctx,at(74));
  ctx.strokeStyle='#087e73';ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';
  for(let j=0;j<3;j++){
   ctx.globalAlpha=reduced?.9:.58+.42*Math.cos(last*.006-j);
   ctx.beginPath();ctx.moveTo(j*13-16,-8);ctx.lineTo(j*13-9,0);ctx.lineTo(j*13-16,8);ctx.stroke();
  }
  ctx.restore();
 }else if(warning&&pressed){
  ctx.save();place(ctx,at(dist));ctx.strokeStyle='#dd402d';ctx.lineWidth=5;ctx.lineCap='round';
  for(let side of [-1,1])for(let i=-1;i<=1;i++){
   ctx.beginPath();ctx.moveTo(i*15,side*33);ctx.lineTo(i*21,side*44);ctx.stroke();
  }
  ctx.restore();
 }
}
let last=0;
function frame(now){
 const dt=Math.min(.06,(now-last)/1000);last=now;
 for(let j=0;j<3;j++)step(dt/3);
 if(volume&&motor){
  motor.frequency.setTargetAtTime(82+speed*.79,audio.currentTime,.045);
  volume.gain.setTargetAtTime(!muted&&mode==='racing'?speed*.00009:0,audio.currentTime,.03);
 }
 ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(backdrop,0,0);
 ctx.setTransform(ratio,0,0,ratio,0,0);world(ctx);
 drawEffects(dt);hud();drawCue();
 if(record&&elapsed>0&&elapsed<record.time)car(ghostPosition(),true);
 car(dist,false);requestAnimationFrame(frame);
}
function press(){
 if(!['ready','racing'].includes(mode))return;
 soundStart();if(mode==='ready')beep(520);mode='racing';pressed=true;
}
function release(){pressed=keyboard=false;pointer=null}
let previous;
function menu(type){
 if(mode!=='menu')previous=mode;mode='menu';release();
 $('shade').hidden=false;document.querySelector('main').inert=true;
 $('choices').replaceChildren();$('results').replaceChildren();
 const button=(label,fn,primary=false)=>{
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;
  if(primary)b.className='primary';$('choices').append(b);return b;
 };
 $('eyebrow').textContent=races[course][0];
 $('heading').textContent=type==='finish'?(clean.every(Boolean)?'Perfect race!':'Finish line!'):type==='tracks'?'Circuits':'Pit stop';
 if(type==='tracks'){
  races.forEach(([name,nodes],i)=>{
   const best=load(i),b=button('',()=>reset(i),i===course);
   b.classList.add('route');
   b.innerHTML='<svg viewBox="0 0 1000 530" aria-hidden="true"><polygon points="'+nodes.map(n=>n.join(',')).join(' ')+'"/></svg><span>'+name+'<small>'+(best?'Best · '+fmt(best.time)+' s':['Gentle curves','Hairpin turns','Double bends'][i])+'</small></span>';
  });button('Back',resume);
 }else{
  if(type==='finish'){
   const winner=laps.indexOf(Math.min(...laps));
   $('eyebrow').textContent=races[course][0]+' · '+clean.filter(Boolean).length+'/3 clean';
   $('results').innerHTML=laps.map((t,i)=>'<p class="'+(i===winner?'winner':'')+'">Lap '+(i+1)+(i===winner?' ★':'')+'<b>'+fmt(t)+' s</b></p>').join('')+'<p class="total">Total<b>'+fmt(laps.reduce((a,b)=>a+b,0))+' s</b></p><small>'+(record.time<firstBest?'New best lap · ':'Best lap · ')+fmt(record.time)+' s</small>';
   button('Race again',()=>reset(),true);button('Next circuit',()=>reset((course+1)%3));
  }else{
   $('results').textContent='Hold to speed up. Release before a bend. Finish three laps with no spins for a perfect race.';
   button('Resume',resume,true);button('Restart race',()=>reset());
  }
  button('Circuits',()=>menu('tracks'));
 }
 $('choices').firstChild.focus({preventScroll:true});
}
function resume(){
 if(previous==='finished')menu('finish');
 else{mode=previous;$('shade').hidden=true;document.querySelector('main').inert=false}
}
$('pause').onclick=()=>menu('pause');$('tracks').onclick=()=>menu('tracks');
$('sound').onclick=()=>{
 muted=!muted;$('sound').setAttribute('aria-label',muted?'Enable sounds':'Mute sounds');
 $('waves').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14');soundStart();beep(600);
};
addEventListener('pointerdown',e=>{
 if(e.button===0&&pointer===null&&(!e.target.closest('button')||e.target.closest('#gas'))&&mode!=='menu'){
  e.preventDefault();pointer=e.pointerId;press();
 }
});
for(const event of ['pointerup','pointercancel'])addEventListener(event,e=>{
 if(pointer===e.pointerId){pointer=null;pressed=keyboard}
});
addEventListener('keydown',e=>{
 if(e.code==='Escape'||e.code==='KeyP'){if(!e.repeat)mode==='menu'?resume():menu('pause');return}
 if(mode!=='menu'&&['Space','ArrowUp'].includes(e.code)){
  e.preventDefault();if(!e.repeat){keyboard=true;press()}
 }
});
addEventListener('keyup',e=>{if(['Space','ArrowUp'].includes(e.code)){keyboard=false;pressed=pointer!==null}});
function pauseOnBlur(){release();if(mode==='racing')menu('pause')}
addEventListener('blur',pauseOnBlur);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseOnBlur()});
addEventListener('resize',resize);reset();requestAnimationFrame(frame);

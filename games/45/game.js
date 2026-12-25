(() => {
'use strict';
const $=id=>document.getElementById(id), canvas=$('sky'), g=canvas.getContext('2d');
const stages=[
 ['Dewdrop Vale',[[265,1,'Bramble'],[935,1,'Willow']],[[401,.332],[779,.393]],'Drag a cloud above a town, then release to rain.'],
 ['Apricot Pass',[[201,1,'Quince'],[600,1,'Honeyhill'],[999,1,'Mallow']],[[394,.347,1],[831,.297]],'Tap a peach cloud to split the warm front in two.'],
 ['Breezy Reach',[[275,2,'Brookside'],[904,2,'Tidepool']],[[291,.302,1],[745,.357,1]],'Gusts bend the rain. Aim upwind or fly lower.'],
 ['Orchard Isles',[[156,1,'Briar'],[451,2,'Sorrel'],[749,2,'Clover'],[1044,1,'Plum']],[[287,.311,1],[600,.462,1],[869,.298,1]],'Two winds cross the valley. Watch the dotted trail.']
];
let n=0,t=0,H=760,S=1,V=1,ground=540,clouds=[],towns=[],kite,held,down,paused,finish,notice,seq=0,bands=[],particles=[];
let aim=null,trail=null,dragged=false,latched=false,pressAt,keyboard=false,muted=false,audio,delivered,total,misses;
let tutorial=true,hover=null,windNoise,firstTry=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)), keys=new Set(),tau=2*Math.PI;
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function wake(){
 if(muted)return;
 try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
 if(!audio)audio=new Audio();if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function chime(notes,length=.42,volume=.047){
 if(!audio||audio.state!=='running'||muted)return;
 notes.forEach((f,i)=>{
 const osc=audio.createOscillator(),gain=audio.createGain(),start=audio.currentTime+i*.088;
 osc.type='sine';osc.frequency.value=f;
 gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.018);
 gain.gain.exponentialRampToValueAtTime(.0001,start+length);
 osc.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+length+.02)
 })
}
function shower(){
 if(!audio||audio.state!=='running'||muted)return;
 if(!windNoise){
  windNoise=audio.createBuffer(1,Math.floor(audio.sampleRate*1.1),audio.sampleRate);
  const a=windNoise.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(.68+.32*Math.sin(i*.0014))
 }
 const tone=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),now=audio.currentTime;
 filter.type='bandpass';filter.frequency.value=2700;filter.Q.value=.49;tone.buffer=windNoise;
 gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.041,now+.21);
 gain.gain.exponentialRampToValueAtTime(.0001,now+1.05);
 tone.connect(filter);filter.connect(gain);gain.connect(audio.destination);tone.start();tone.stop(now+1.07)
}
function sound(){
 muted=!muted;$('sound').setAttribute('aria-pressed',String(muted));$('sound').setAttribute('aria-label',muted?'Enable sounds':'Mute sounds');
 if(!muted){wake();chime([523,784])}canvas.focus({preventScroll:true})
}
function resize(){
 const box=canvas.getBoundingClientRect(),prevH=H;
 H=box.width&&box.height?clamp(Math.round(1200*box.height/box.width),675,2040):760;S=clamp(H/920,1,1.56);V=Math.min(n===3?1.31:n===1?1.65:1.9,S*1.12);
 ground=H*.694;
 const density=clamp(box.width*(devicePixelRatio||1)/1200,1,2);
 canvas.width=Math.round(1200*density);canvas.height=Math.round(H*density);g.setTransform(canvas.width/1200,0,0,canvas.height/H,0,0);
 if(kite){
   for(const c of clouds){c.y*=H/prevH;c.r=(c.warm?88:69)*S;if(c.to)c.path=Weather.route(c,Weather.gusts(n,t,H),ground-26*V)}
   kite.y*=H/prevH;kite.ty*=H/prevH;
   bands=Weather.gusts(n,t,H);if(held)predict();draw()
 }
}
function puff(x,y,warm=false){
 return {x,y,warm,r:(warm?88:69)*S,id:++seq,age:0,vx:0,vy:0}
}
function load(i){
 n=i;t=0;seq=0;kite=null;resize();misses=delivered=0;keys.clear();if(i===0)firstTry=0;
 const [name,places,flock]=stages[i];
 towns=places.map(([x,need,name],id)=>({x,need,name,id:(id+(n===2?2:0))%4,got:0,reserved:0,green:0,bloom:-8}));
 total=towns.reduce((sum,v)=>sum+v.need,0);counter();
 clouds=flock.map(([x,y,w])=>puff(x,H*y,w));kite={x:578,y:H*.244,tx:578,ty:H*.244,vx:0,vy:0};
 held=down=aim=trail=hover=null;tutorial=n===0;paused=latched=false;finish=notice=0;particles=[];bands=Weather.gusts(n,t,H);
 $('cover').hidden=true;$('level').textContent='Valley 0'+(n+1)+' / 04';$('valley').textContent=name;
 hint(stages[n][3],n>1?4:2);canvas.focus({preventScroll:true});
}
function counter(){$('score').textContent=delivered+' / '+total}
function hint(msg='',duration=1.8){
 if(!msg){
  if(held)msg=aim?(latched?'Tap':'Release')+' to water '+aim.name+'!':(n>1?'Follow the curve of the rain to a town.':'Line up the dotted trail with a town.');
  else if(clouds.every(c=>c.to))msg='Every garden is getting a drink!';
  else if(clouds.some(c=>c.warm))msg='Tap a peach cloud to split it in two.';
  else msg=stages[0][3];
  notice=0
 }else notice=t+duration;
 if($('tip').textContent!==msg)$('tip').textContent=msg;
 $('cue').dataset.hit=aim?'yes':'no'
}
function burst(x,y,colors,count=18){
 for(let i=0;i<(reduce?4:count);i++){
 const angle=Math.random()*tau,speed=(45+Math.random()*106)*S;
 particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-85*S,col:colors[i%colors.length],life:.55+Math.random()*.54,spin:Math.random()*tau})
 }
}
function predict(){
 trail=Weather.route(held,bands,ground-30*V);
 const landing=trail(1).x,old=aim;
 aim=towns.find(v=>v.reserved<v.need&&Math.abs(v.x-landing)<Math.min(126,100*V))||null;
 if(aim!==old){if(aim)chime([784],.16,.025);hint()}
}
function point(e){let r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*1200/r.width,y:(e.clientY-r.top)*H/r.height}}
function move(p){kite.tx=clamp(p.x,35,1165);kite.ty=clamp(p.y,H*.155,H*.855)}
function nearest(p){
 const list=clouds.filter(c=>!c.to).map(c=>({c,d:Math.hypot(c.x-p.x,(c.y-p.y)*1.28)/c.r}));
 list.sort((a,b)=>a.d-b.d);return list.length&&list[0].d<1.38?list[0].c:null
}
function grab(p){
 const c=nearest(p);
 if(!c){if(!finish&&clouds.some(c=>!c.to))hint('Catch a cloud by its fluffy middle.');return}
 tutorial=false;hover=null;
 if(c.warm){
   const half=76*S,center=clamp(c.x,88*S+half,1200-88*S-half);
   const one=puff(center-half,c.y-23*S),two=puff(center+half,c.y+23*S);
   one.vx=-88;two.vx=88;clouds.splice(clouds.indexOf(c),1,one,two);
   burst(c.x,c.y,['#ff9970','#fff4cc','#ffffff','#ffbf63'],29);chime([392,523,659,784]);
   hint('Twins! Guide each one to a thirsty town.');return
 }
 held=c;c.vx=c.vy=0;latched=false;predict();hint();chime([440,554],.22,.024)
}
function limit(c){
 c.x=clamp(c.x,c.r+10,1190-c.r);
 c.y=clamp(c.y,Math.max(H*.155,82*S)+c.r*.54,ground-92*V-c.r*.74);
}
function place(p){
 // A quick tap can travel farther than one frame of the flight animation.
 const previous={x:held.x,y:held.y},bright=aim;
 held.x=p.x;held.y=p.y;limit(held);
 if(bright&&Math.hypot(previous.x-held.x,previous.y-held.y)<75*S){
  const at=Weather.route(held,bands,ground-30*V)(1);
  if(Math.abs(at.x-bright.x)>=Math.min(126,100*V)){
   held.x=previous.x;held.y=previous.y
  }
 }
 release()
}
function release(){
 if(!held)return;
 predict();const c=held,v=aim;
 held=trail=aim=null;latched=false;
 if(v){
   c.to=v;c.rain=0;v.reserved++;
   c.path=Weather.route(c,bands,ground-28*V);
   shower();chime([659,587,494,440],.33,.038);hint('A shower for '+v.name+'!',1.15)
 }else{
   misses++;c.vy=-80;chime([330,293],.22,.021);
   hint(n>1?'Aim the end of the curve at a thirsty town.':'Aim for a town with an empty drop.')
 }
}
function cancel(){held=down=aim=trail=null;latched=false;keys.clear();hint()}
canvas.onpointerdown=e=>{
 if(paused||down!==null||e.button!==0)return;
 wake();keyboard=false;canvas.focus({preventScroll:true});down=e.pointerId;canvas.setPointerCapture(down);
 const p=point(e);pressAt=p;dragged=false;move(p);
 if(latched&&held){
   place(p);down=null;return
 }
 grab(p)
};
canvas.onpointermove=e=>{
 if(paused||!(down===e.pointerId||e.pointerType==='mouse'&&down===null))return;
 const p=point(e);keyboard=false;move(p);
 if(down!==null&&Math.hypot(p.x-pressAt.x,p.y-pressAt.y)>7*S)dragged=true;
 hover=held?null:nearest(p);canvas.style.cursor=held?'grabbing':hover?'grab':'crosshair'
};
canvas.onpointerup=e=>{
 if(e.pointerId!==down)return;down=null;
 if(!held)return;
 const p=point(e);move(p);
 if(!dragged&&Math.hypot(p.x-pressAt.x,p.y-pressAt.y)<8*S){latched=true;hint('Tap above a thirsty town to send rain.',1.8);return}
 place(p)
};
canvas.onpointerleave=()=>{hover=null};
canvas.onlostpointercapture=e=>{if(down===e.pointerId)cancel()};
canvas.onpointercancel=e=>{if(down===e.pointerId)cancel()};
window.addEventListener('blur',()=>{keys.clear();if(down!==null)cancel()});
function panel(eyebrow,title,body,button,action){
 paused=true;held=down=aim=trail=null;latched=false;keys.clear();$('cover').dataset.kind=action===resume?'help':'bloom';$('cover').hidden=false;
 $('kicker').textContent=eyebrow;$('heading').textContent=title;$('message').textContent=body;
 $('go').textContent=button;$('go').onclick=action;$('go').focus({preventScroll:true})
}
function resume(){paused=false;$('cover').hidden=true;hint();canvas.focus({preventScroll:true})}
function help(){
 panel('Flight notes','How to play','Drag a cloud over a town. Release when the trail turns green. Each empty drop needs one shower.\n\nTap a peach cloud to split it. Wind bends falling rain, so fly lower or aim upwind.\n\nFly with the arrow keys. Press Space to catch a cloud or let it rain.','Back to the sky',resume)
}
$('help').onclick=help;$('restart').onclick=()=>load(n);$('sound').onclick=sound;
window.onkeydown=e=>{
 if(paused){
   if(e.key==='Escape'&&$('go').onclick===resume)resume();
   if(e.key==='Tab'){e.preventDefault();$('go').focus()}
   return
 }
 if(e.target.tagName==='BUTTON'&&(e.code==='Space'||e.key==='Enter'))return;
 if(e.key.toLowerCase()==='r'&&!e.metaKey&&!e.ctrlKey)load(n);
 if(e.key.toLowerCase()==='m'&&!e.metaKey&&!e.ctrlKey)sound();
 if(e.key==='Escape'){held?cancel():help();return}
 if(e.key.startsWith('Arrow')||e.code==='Space'){
  e.preventDefault();wake();keyboard=true;keys.add(e.key);
  if(!e.repeat&&e.code==='Space'){if(held)release();else grab(kite)}
 }
};
window.onkeyup=e=>keys.delete(e.key);
function land(c){
 const v=c.to;v.got++;v.bloom=t;delivered++;counter();
 $('count').classList.remove('bump');requestAnimationFrame(()=>$('count').classList.add('bump'));
 burst(v.x,ground-36*V,['#ffffde','#ffe375','#80d687','#f58b70','#7bd8e6'],26);
 chime(v.got===v.need?[523,659,784,1047]:[494,659],.58);
 if(!held){if(v.got===v.need)hint(v.name+' is in bloom!',1.28);else hint(v.name+' needs one more shower.',1.4)}
 if(delivered===total){
   finish=t+2.35;chime([523,659,784,880,1047,1319],.99);
   hint('All '+towns.length+' towns are in bloom!',2.5);
 }
}
function step(dt){
 t+=dt;
 if(notice&&t>notice)hint();
 if(keys.size&&keyboard)move({x:kite.tx+dt*405*S*(keys.has('ArrowRight')-keys.has('ArrowLeft')),y:kite.ty+dt*410*S*(keys.has('ArrowDown')-keys.has('ArrowUp'))});
 kite.vx=(kite.tx-kite.x)*18;kite.vy=(kite.ty-kite.y)*18;kite.x+=kite.vx*dt;kite.y+=kite.vy*dt;
 bands=Weather.gusts(n,t,H);
 for(const c of clouds){
   c.age+=dt;
   if(c.to){
     const before=c.rain;c.rain+=dt;
     if(before<.49&&c.rain>=.49)land(c);
     continue
   }
   if(c===held){
     c.x+=(kite.tx-c.x)*dt*16;c.y+=(kite.ty-c.y)*dt*16
   }else{
     let wind=12*Math.cos(c.y*.009+t*1.25+c.id);
     for(const b of bands)wind+=b.force*.72*Weather.strength(b,c.y);
     c.vx+=(wind-c.vx)*dt*2.35;c.vy+=(8*Math.sin(t*2+c.id)-c.vy)*dt*3;
     c.x+=dt*c.vx;c.y+=dt*c.vy;
   }
   limit(c)
 }
 clouds=clouds.filter(c=>!c.to||c.rain<1.17);
 // Unheld clouds slide around one another instead of stacking at a windward edge.
 for(let i=0;i<clouds.length;i++)for(let j=i+1;j<clouds.length;j++){
  const a=clouds[i],b=clouds[j];if(a.to||b.to)continue;
  const dx=b.x-a.x,dy=(b.y-a.y)*1.48,d=Math.hypot(dx,dy)||.01;
  const overlap=(a.r+b.r)*.99-d;if(overlap<=0)continue;
  const k=Math.min(1,dt*11)*overlap*(a===held||b===held?1:.5);
  const sx=dx/d*k,sy=(dy/d||.54)*k*.75;
  if(a!==held){a.x-=sx;a.y-=sy;limit(a)}
  if(b!==held){b.x+=sx;b.y+=sy;limit(b)}
 }
 if(held)predict();
 if(hover&&!held&&Math.hypot(hover.x-kite.tx,hover.y-kite.ty)>hover.r*1.4)hover=null;
 for(const v of towns)v.green+=(v.got/v.need-v.green)*(1-Math.exp(-dt*5.2));
 for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=255*S*dt;p.life-=dt;p.spin+=dt*4}
 particles=particles.filter(p=>p.life>0);
 if(finish&&t>finish){
  const end=n===stages.length-1;
  if(!misses)firstTry++;
  panel(end?'Four valleys · fifteen showers':stages[n][0]+' · '+total+' showers',end?'Spring has arrived!':'Gardens in bloom!',
    end?'All eleven towns are green again. The little kite can rest until the next dry spell.\n\n'+(firstTry===4?'A perfect flight! All fifteen showers landed on the first try.':'Perfect valleys  ·  '+firstTry+' / 4'):(misses?'Every garden has had its fill.':'Every shower landed on the first try!')+'\n\nUp next in '+stages[n+1][0]+'\n'+stages[n+1][3],
    end?'Play again':'Next valley',()=>load((n+1)%stages.length))
 }
}
function oval(x,y,rx,ry,color){
 g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);g.fill()
}
function badge(v,y,active){
 const done=v.got===v.need;
 const b=V+(S-1)*(n===3?.6:.36);
 const pop=reduce?1:1+Math.max(0,1-(t-v.bloom)*2.1)*.09*Math.sin((t-v.bloom)*13);
 g.save();g.translate(v.x,y+19*(b-V));g.scale(b*pop,b*pop);
 g.textAlign='left';g.textBaseline='middle';g.font='800 '+(16+(S-1)*7)+'px "Avenir Next", "Trebuchet MS", system-ui, sans-serif';
 const w=g.measureText(v.name).width+44+18*(done?1:v.need);
 g.translate(-w/2,0);g.beginPath();g.roundRect(0,-17,w,34,17);
 g.fillStyle=done?'#d8f6c3':active?'#e1ffdc':'#fff9e6';g.shadowColor='#22445640';g.shadowOffsetY=3;g.fill();g.shadowColor='transparent';
 g.strokeStyle=done||active?'#2a795a':'#41626c';g.lineWidth=active?2.75:1.55;g.stroke();g.fillStyle='#254d54';g.fillText(v.name,15,.8);
 if(done){
 g.strokeStyle='#208264';g.lineWidth=3.1;g.lineCap='round';g.lineJoin='round';g.beginPath();
 g.moveTo(w-32,0);g.lineTo(w-26,5);g.lineTo(w-16,-6);g.stroke()
 }else for(let i=0;i<v.need;i++){
 g.save();g.translate(w-24-i*19,0);
 g.beginPath();g.moveTo(0,-9);g.bezierCurveTo(2,-6,7,0,7,3);g.bezierCurveTo(7,12,-7,12,-7,3);g.bezierCurveTo(-7,0,-2,-6,0,-9);
 g.fillStyle=i<v.got?'#35acd4':active&&i===v.reserved?'#ace4c5':'#d5e4df';
 g.strokeStyle=i<v.got?'#206785':'#517986';g.lineWidth=1.6;g.fill();g.stroke();
 g.restore()
 }
 g.restore()
}
function town(v){
 const y=ground+(reduce?0:Math.sin(t*1.3+v.x)*3),active=aim===v;
 g.save();g.translate(v.x,y);g.scale(V,V);
 if(active||t-v.bloom<1.25){
 const halo=g.createRadialGradient(0,-12,18,0,-12,137);halo.addColorStop(0,'#fffa8faa');halo.addColorStop(1,'#ffffbc00');
 oval(0,-12,143,143,halo);
 g.strokeStyle='#fffbea';g.lineWidth=2;g.setLineDash([6,8]);g.lineDashOffset=-t*18;g.beginPath();g.ellipse(0,0,111+Math.sin(t*5)*3,41,0,0,tau);g.stroke();g.setLineDash([])
 }
 paintVillage(g,0,0,v.id,v.green,t);g.restore();
 badge(v,ground+80*V,active)
}
function cloud(c){
 const mood=c.warm?'warm':c.to?(c.rain>.65?'happy':'rain'):c===held?'tug':'idle';
 const r=c.r*(c.to?clamp((1.17-c.rain)/.43,.001,1):1);
 if(c.warm){
   g.save();g.translate(c.x,c.y);g.scale(S,S);g.lineWidth=2.5;g.strokeStyle='#c7774b';g.lineCap='round';g.lineJoin='round';g.beginPath();
   const h=Math.sin(t*4)*3;
   for(const side of [1,-1]){
   const x=(102+h)*side;g.moveTo(92*side,-4);g.lineTo(x,-4);g.moveTo(x-side*5,-10);g.lineTo(x,-4);g.lineTo(x-side*5,2)
   }
   g.stroke();g.restore()
 }
 if(c===held||c===hover||keyboard&&!held&&nearest(kite)===c){
   const glow=g.createRadialGradient(c.x,c.y,10,c.x,c.y,1.42*r);
   glow.addColorStop(0,'#fffdeebb');glow.addColorStop(1,'#fffde100');oval(c.x,c.y,r*1.45,r*1.25,glow)
 }
 const pop=c.age<.45&&c.id>stages[n][2].length?1+.13*Math.sin(c.age*14)*(1-c.age/.45):1;
 paintCloud(g,c.x,c.y,r*pop,mood,t,c.id,clamp((kite.x-c.x)/150,-1,1),clamp((kite.y-c.y)/150,-1,1))
}
function rainbow(){
 const O=clamp((t-finish+2.35)*1.4,0,1);
 g.save();g.translate(600,ground);g.scale(1,H/895);g.lineCap='round';
 ['#fa8d73','#ffc677','#fff2a1','#92d894','#79cbd8','#b6a7da'].forEach((col,i)=>{
 g.strokeStyle=col;g.globalAlpha=.7;g.lineWidth=14;g.beginPath();g.arc(0,0,412-13*i,Math.PI,Math.PI+O*Math.PI);g.stroke()
 });g.restore()
}
function lesson(){
 const c=clouds[0],v=towns[0];if(!c||!v)return;
 const x=c.x,y=c.y+c.r*.8,endY=ground-84*V;
 if(endY-y<33)return;
 const path=u=>({x:x+(v.x-x)*(1-Math.cos(u*Math.PI))*.5,y:y+(endY-y)*u});
 g.save();g.lineCap='round';g.lineJoin='round';
 g.strokeStyle='#33677769';g.lineWidth=2.8*S;g.setLineDash([2*S,10*S]);g.lineDashOffset=reduce?0:-17*t;
 g.beginPath();for(let i=0;i<=30;i++){const p=path(i/30);g.lineTo(p.x,p.y)}g.stroke();g.setLineDash([]);
 g.beginPath();g.moveTo(v.x-8*S,endY-7*S);g.lineTo(v.x,endY);g.lineTo(v.x+8*S,endY-7*S);g.stroke();
 if(!reduce){
 const now=path((t*.34)%1);g.fillStyle='#fffbec';g.strokeStyle='#36768e';g.lineWidth=1.6;
 g.beginPath();g.arc(now.x,now.y,5*S,0,tau);g.fill();g.stroke()
 }
 g.restore()
}
function draw(){
 paintSky(g,n,t,H);if(finish)rainbow();else Weather.drawWind(g,bands,t,H);
 if(tutorial)lesson();
 for(const v of towns)town(v);
 if(held&&trail)Weather.guide(g,trail,t,aim);
 for(const c of clouds)if(c.to)Weather.drops(g,c.path,t,c.rain);
 for(const c of clouds)if(c!==held)cloud(c);
 const kx=held?clamp(held.x+65*S,50,1150):kite.x,ky=held?held.y-56*S:kite.y+Math.sin(t*2)*4;
 g.save();g.translate(kx,ky);g.scale(S,S);paintKite(g,0,0,kite.vx,kite.vy,t,!!held);g.restore();
 if(held)cloud(held);
 for(const p of particles){
  g.save();g.globalAlpha=Math.min(1,p.life*3);g.translate(p.x,p.y);g.rotate(p.spin);g.scale(S,S);
  g.fillStyle=p.col;g.beginPath();g.moveTo(0,-6);g.lineTo(3.2,0);g.lineTo(0,6);g.lineTo(-3.2,0);g.closePath();g.fill();g.restore()
 }
}
let last=0;
function frame(ms){
 const dt=Math.max(0,Math.min(.033,(ms-last)/1000));last=ms;
 if(!paused){step(dt);draw()}
 requestAnimationFrame(frame)
}
window.addEventListener('resize',resize);
if('ResizeObserver' in window){
 const sizeWatcher=new ResizeObserver(entries=>{
   const box=entries[0].contentRect;
   if(box.width>0&&box.height>0&&Math.abs(1200*box.height/box.width-H)>1)resize()
 });
 sizeWatcher.observe($('stage'))
}
load(0);requestAnimationFrame(frame);
})();

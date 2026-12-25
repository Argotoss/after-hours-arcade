'use strict';
const $=id=>document.getElementById(id);
const canvas=$('board');
let ctx=canvas.getContext('2d');
const stages=[
 ['First pour','Turn right to catch the lava in the striped basin. Turn right twice more to bring in water.',[
 '#######','###.###','###.###','#L.B.W#','#H#.###','###.###','#######'],
 'The island turns. Gravity always pulls down.'],
 ['Switchback','Guide the lava around the bend and into the basin. Water can pass through houses safely.',[
 '#######','#####H#','#W.B..#','###.#.#','###.L.#','#######','#######'],
 'Try turning left to line up the lava.'],
 ['Twin tides','Run water through the brass waterwheel, then cool both bridges. Watch the houses on the east rim.',[
 '#######','#####H#','#L.B.W#','#M#.#.#','#W.B.L#','#####H#','#######'],
 'Bring the lower water drop into the left shaft.'],
 ['The narrows','Thread two streams through the central pass. A finished bridge acts like a wall.',[
 '#######','##W#.##','##.#.H#','#.B.B.#','#L.#.W#','##.#L##','#######'],
 'Look for a way to send the lower drops upward.'],
 ['Steamworks','Power both wheels with one water drop. Loop through the upper channel before cooling the bridge.',[
 '#######','#W.M.##','####.##','#.M..H#','#B#####','#L..###','#######'],
 'The first wheel is just east of the water.'],
 ['Caldera','Power both waterwheels and seal three bridges. Spare the village on the far shore.',[
 '#######','#W.B.L#','#M#.#H#','L..B..W','#M#.#H#','#W.B.L#','#######'],
 'Guide water along the west shaft before sealing it.']
];
let level=0,state,history=[],angle=0,animation=null,unlocked=0;
let queued=0,bursts=[],trails=[];
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
try{unlocked=Math.min(stages.length-1,Math.max(0,Number(localStorage.getItem('basalt-spin:unlocked'))||0))}catch{}
const dirs=[[0,1],[1,0],[0,-1],[-1,0]];
const xy=i=>[300+(i%7-3)*64,300+(Math.floor(i/7)-3)*64];
const clone=obj=>JSON.parse(JSON.stringify(obj));
function load(n){
 level=n; queued=0;bursts=[];trails=[];history=[];animation=null;angle=0;
 const map=stages[n][2].join('');
 state={map,rot:0,drops:[],basins:{},mills:{},lost:false,won:false};
 for(let i=0;i<49;i++){
  const t=map[i];
  if(t==='L'||t==='W')state.drops.push({i,t,id:i});
  if(t==='B')state.basins[i]='';
  if(t==='M')state.mills[i]=false;
 }
 refresh();
}
function refresh(){
 const [name,goal,,hint]=stages[level],b=Object.values(state.basins);
 $('name').textContent=name;$('number').textContent='ISLAND 0'+(level+1);
 $('goal').textContent=state.won?(level===stages.length-1?'Six islands saved. The waterwheels are running and every crossing has cooled.':'The new basalt bridges are solid. Every house on this island is safe.'):level===0&&history.length?'Bring blue water and orange lava to the same striped basin. Keep lava away from the little house.':goal;$('bridges').textContent=b.filter(x=>x==='X').length+' / '+b.length;
 $('moves').textContent=history.length;
 $('homes').textContent=state.lost?'Lost':'Safe';
 const mills=Object.values(state.mills);
 $('wheel').hidden=!mills.length;
 $('power').textContent=mills.filter(Boolean).length+' / '+mills.length;
 const stranded=!state.won&&!state.lost&&mills.some(v=>!v)&&!state.drops.some(d=>d.t==='W');
 $('homes').style.color=state.lost?'#ff8c70':'#93e3bd';
 $('note').style.color=state.lost?'#ff8c70':state.won?'#93e3bd':'';
 $('note').textContent=stranded?'A wheel is still dry. Undo to reroute the water.':state.lost?'Lava reached a house. Undo the last turn to save it.':state.won?(level===stages.length-1?'All islands safe. The volcano sleeps.':'Crossing complete. The village is safe!'):b.some(x=>x==='L'||x==='W')?'A basin is holding a drop. Bring the other liquid to it.':hint;
 $('next').hidden=!state.won;$('next').textContent=level===stages.length-1?'Play again ↻':'Next island →';
 $('left').disabled=$('right').disabled=state.lost||state.won||stranded;
 $('undo').disabled=!history.length;
 $('steps').replaceChildren(...stages.map(([title],i)=>{
 const btn=document.createElement('button');btn.title=title;btn.setAttribute('aria-label','Island '+(i+1)+' '+title);
 btn.disabled=i>unlocked;btn.className=i===level?'current':i<unlocked?'done':'';
 btn.onclick=()=>load(i);return btn;
 }));
}
function turn(sign){
 if(state.lost||state.won||$('guide').open||$('left').disabled)return;
 if(animation){queued=sign;return}
 history.push(clone(state));const start=angle;state.rot+=sign;
 const [dx,dy]=dirs[(state.rot%4+4)%4],inc=dx+7*dy;
 const frames=[clone(state)];
 for(let step=0;step<7;step++){
  let changed=false;
  state.drops.sort((a,b)=>(b.i-a.i)*inc);
  for(const d of state.drops){
   const dest=d.i+inc;
   if(dest<0||dest>=49||(dx&&Math.floor(dest/7)!==Math.floor(d.i/7))||state.map[dest]==='#'||state.basins[dest]==='X'||state.basins[dest]===d.t||state.drops.some(other=>other.i===dest))continue;
   d.i=dest;changed=true;
   if(dest in state.mills&&d.t==='W')state.mills[dest]=true;
   if(state.map[dest]==='H'&&d.t==='L'){state.lost=true;break}
   if(dest in state.basins){state.basins[dest]=state.basins[dest]?'X':d.t;d.caught=true}
  }
  if(!changed)break;
  frames.push(clone(state));
  state.drops=state.drops.filter(d=>!d.caught);
  if(state.lost)break;
 }
 state.won=!state.lost&&Object.values(state.mills).every(Boolean)&&Object.values(state.basins).every(x=>x==='X');
 if(state.won){
  unlocked=Math.max(unlocked,Math.min(level+1,stages.length-1));
  try{localStorage.setItem('basalt-spin:unlocked',String(unlocked))}catch{}
 }
 $('undo').disabled=false;
 if(!reduced)for(let f=1;f<frames.length;f++){
  for(const d of frames[f].drops){
   const prev=frames[f-1].drops.find(p=>p.id===d.id);
   if(prev&&prev.i!==d.i)trails.push({a:xy(prev.i),b:xy(d.i),t:d.t,time:performance.now()+300+f*135});
  }
 }
 for(const i in state.basins){
  if(state.basins[i]==='X'&&frames[0].basins[i]!=='X'){
   const at=frames.findIndex(f=>f.basins[i]==='X');
   bursts.push({i:Number(i),time:performance.now()+300+at*135});
  }
 }
 animation={start,end:state.rot*Math.PI/2,time:performance.now(),frames};
}
function undo(){if(history.length){queued=0;bursts=[];trails=[];animation=null;state=history.pop();angle=state.rot*Math.PI/2;refresh()}}
$('left').onclick=()=>turn(-1);$('right').onclick=()=>turn(1);
$('reset').onclick=()=>load(level);$('undo').onclick=undo;
$('next').onclick=()=>load((level+1)%stages.length);
$('help').onclick=()=>$('guide').showModal();$('close').onclick=()=>$('guide').close();
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||$('guide').open||e.repeat)return;
 const key=e.key.toLowerCase();
 const fn={arrowleft:()=>turn(-1),arrowright:()=>turn(1),a:()=>turn(-1),d:()=>turn(1),z:undo,r:()=>load(level),enter:()=>{if(state.won&&!animation)$('next').click()}}[key];
 if(fn&&(key!=='enter'||state.won)){e.preventDefault();fn()}
});
canvas.onpointercancel=()=>{swipe=undefined};
let swipe;
canvas.onpointerdown=e=>{swipe=e.clientX;canvas.setPointerCapture(e.pointerId)};
canvas.onpointerup=e=>{if(Math.abs(e.clientX-swipe)>18)turn(e.clientX>swipe?1:-1);swipe=undefined};
const TAU=Math.PI*2;
function circle(x,y,r,fill,stroke,w=1){
 ctx.beginPath();ctx.arc(x,y,r,0,TAU);paint(fill,stroke,w);
}
function paint(fill,stroke,w){
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}
}
function poly(points,fill,stroke,w=1){
 ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();paint(fill,stroke,w);
}
function line(x,y,a,b,color,width){
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function drop(x,y,t,r){
 const lava=t==='L',c=lava?'#ff6431':'#32cfff';
 ctx.save();ctx.shadowBlur=36;ctx.shadowColor=c;circle(x,y,r,c);ctx.shadowBlur=0;
 circle(x,y-2,r*.81,lava?'#ffb537':'#79e5ff');
 if(lava){
  poly([[x-r*.62,y+r*.25],[x-r*.28,y-r*.05],[x+r*.1,y+r*.17],[x+r*.55,y-r*.35],[x+r*.28,y+r*.42],[x-r*.08,y+r*.5]],'#ff7b32');
 }else{
  ctx.beginPath();ctx.arc(x,y,r*.58,.25,1.8);paint(null,'#2cbadf',2.2);
 }
 circle(x-r*.28,y-r*.35,r*.28,lava?'#fff5b4':'#eaffff');ctx.restore();
}
let terrainKey;
const terrain=document.createElement('canvas');
terrain.width=terrain.height=1200;
function makeTerrain(s){
 terrainKey=s.map;
 const screen=ctx;ctx=terrain.getContext('2d');
 ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,600,600);
 ctx.lineCap=ctx.lineJoin='round';
 let seed=187+level;
 function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
 function radial(a,r){return [300+Math.cos(a)*r,300+Math.sin(a)*r]}
 const coast=Array.from({length:104},(_,i)=>[i*TAU/104,232+random()*11]);
 circle(300,300,251,'#14303b','#0b151e',5);
 for(const [w,color] of [[6,'#39797c'],[2,'#74ae9f'],[0,'#2b363e'],[-5,'#9b6147'],[-8,'#382e35']])
  poly(coast.map(([a,r])=>radial(a,r+w)),color);
 ctx.save();ctx.clip();
 const magma=ctx.createRadialGradient(300,300,45,300,300,251);
 magma.addColorStop(0,'#c9512a');magma.addColorStop(.58,'#67352b');magma.addColorStop(1,'#291e2a');
 circle(300,300,251,magma);
 for(let j=-6;j<=6;j++)for(let k=-7;k<=7;k++){
  const x=300+j*47+(k%2)*23.5,y=300+k*40.7;
  const dark=Math.hypot(x-300,y-300)>161;
  const pts=Array.from({length:6},(_,i)=>{
   const r=24+random()*3;
   return [x+r*Math.sin(i*TAU/6),y+r*Math.cos(i*TAU/6)]
  });
  const col=(dark?['#39414c','#343845','#453f48','#393945']:['#494651','#514851','#4b4d59','#414652'])[Math.floor(random()*4)];
  poly(pts.map(([a,b])=>[a,b+3]),'#201e29');
  poly(pts,col,'#272633',1.8);
  const mid=[x+random()*14-7,y+random()*11-7];
  poly([pts[4],pts[3],pts[2],mid],'#f4eee015');
  poly([pts[0],pts[1],mid,pts[5]],'#12162845');
  poly([pts[4],pts[5],mid],'#e9b8980c');
  line(...pts[3],...pts[4],'#e4d7c128',1.6);
  if(random()<.18){
   ctx.save();ctx.shadowBlur=14;ctx.shadowColor='#ff5220';
   line(...pts[2],...pts[3],'#a44b32',2);
   line(...pts[2],(pts[2][0]+pts[3][0])/2,(pts[2][1]+pts[3][1])/2,'#ff9947',1.4);
   ctx.restore();
  }
  for(let n=0;n<3;n++)circle(x+random()*24-12,y+random()*26-13,random()*1.7+.3,'#201e2855');
 }
 ctx.restore();
 for(let i=0;i<100;i++){
  const a=random()*TAU,r=222+random()*14;
  ctx.save();ctx.translate(...radial(a,r));ctx.rotate(a);
  const green=random()>.36;
  for(let j=0;j<4;j++){
   const h=4+random()*9;
   poly([[0,0],[-4,-4],[h,-6+random()*12],[-3,4]],green?['#34605a','#55836a','#719466','#90ab75'][j]:'#61515a');
   ctx.rotate(.51);
  }
  ctx.restore();
 }
 for(const [color,width] of [['#241e29',58],['#96817a',53],['#423d48',50],['#192635',46],['#0b1720',38]]){
  for(let i=0;i<49;i++)if(s.map[i]!=='#'){
   const [x,y]=xy(i);circle(x,y,width/2,color);
   if(i%7!==6&&s.map[i+1]!=='#')line(x,y,x+64,y,color,width);
   if(i<42&&s.map[i+7]!=='#')line(x,y,x,y+64,color,width);
  }
 }
 for(let i=0;i<49;i++)if(s.map[i]!=='#'){
  const [x,y]=xy(i);
  if(i%7!==6&&s.map[i+1]!=='#')for(const q of [-1,0,1])circle(x+32+q*7,y,1.3,'#415059');
  if(i<42&&s.map[i+7]!=='#')for(const q of [-1,0,1])circle(x,y+32+q*7,1.3,'#415059');
 }
 ctx=screen;
}
function draw(s,time,nextPositions,progress){
 ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,600,600);
 ctx.lineCap=ctx.lineJoin='round';
 circle(300,308,271,'#0c171c','#091519',5);circle(300,300,269,'#233a42','#668082',2);
 for(let i=0;i<60;i++){
 const a=i/60*TAU,r=i%5?259:254;
 line(300+Math.cos(a)*r,300+Math.sin(a)*r,300+Math.cos(a)*264,300+Math.sin(a)*264,i%5?'#526969':'#a0b6aa',i%5?1:3)
 }
 ctx.save();ctx.translate(300,300);ctx.rotate(angle);ctx.translate(-300,-300);
 if(terrainKey!==s.map)makeTerrain(s);
 ctx.drawImage(terrain,0,0,600,600);
 trails=trails.filter(t=>time-t.time<550);
 for(const t of trails){
  const u=(time-t.time)/550;
  if(u<0)continue;
  ctx.save();ctx.globalAlpha=(1-u)*.55;
  line(...t.a,...t.b,t.t==='L'?'#ff6029':'#2fcaff',15*(1-u));
  line(...t.a,...t.b,t.t==='L'?'#ffd069':'#89f4ff',5*(1-u));
  ctx.restore();
 }
 ctx.save();ctx.translate(300,300);
 for(let i=0;i<4;i++){
  ctx.rotate(Math.PI/2);
  circle(0,244,4,i===3?'#ffc676':'#aac0b4','#102534',1);
 }
 ctx.restore();
 for(let i=0;i<49;i++){
  const [x,y]=xy(i);
  if(i in s.basins){
   const b=s.basins[i];
   if(b==='X'){
    ctx.save();ctx.shadowBlur=20;ctx.shadowColor='#80efb5';
    circle(x,y,25,'#173e3c','#99e1c0',2);ctx.restore();
    for(let n=-1;n<=1;n++)line(x-14,y+n*10,x+14,y+n*10,'#8bd2af',6);
   }else{
    ctx.save();ctx.setLineDash([6,5]);ctx.lineDashOffset=-time/190;circle(x,y,24,'#4c3a26','#ffd578',3);ctx.restore();
    poly([[x,y-12],[x+12,y],[x,y+12],[x-12,y]],null,'#ffd578',2);
    if(b)drop(x,y,b,15);
   }
  }
  if(i in s.mills){
   const wet=s.mills[i],c=wet?'#69f6df':'#ffc170';
   ctx.save();ctx.translate(x,y);
   if(wet)ctx.rotate(time/1300);
   circle(0,0,20,'#142d37',c,2);
   for(let j=0;j<8;j++){ctx.rotate(TAU/8);line(0,0,0,16,c,2);line(-3,15,3,15,c,4)}
   circle(0,0,5,'#725545',c,2);ctx.restore();
  }
  if(s.map[i]==='H'){
   ctx.save();ctx.translate(x,y);ctx.rotate(-angle);circle(0,0,24,s.lost&&s.drops.some(d=>d.i===i&&d.t==='L')?'#ca5537':'#46766c','#243737',2);
   ctx.fillStyle='#965741';ctx.fillRect(7,-16,5,12);
   ctx.fillStyle='#ffedb9';ctx.fillRect(-13,-6,26,20);poly([[-18,-4],[0,-19],[18,-4]],'#eb7652','#4e3130',2);
   ctx.fillStyle='#523c35';ctx.fillRect(-4,3,8,11);
   ctx.fillStyle='#e99f48';ctx.fillRect(6,1,5,6);ctx.fillRect(-11,1,5,6);
   line(-16,-5,0,-19,'#ffab70',2);
   ctx.restore();
  }
 }
 for(const d of s.drops)if(!d.caught){
  const [x,y]=xy(d.i),[a,b]=nextPositions.get(d.id)||[x,y];
  const px=x+(a-x)*progress,py=y+(b-y)*progress;
  if(a!==x||b!==y){
   ctx.save();ctx.globalAlpha=.55;
   line(x,y,px,py,d.t==='L'?'#ff6029':'#2fcaff',15);
   line(x,y,px,py,d.t==='L'?'#ffd069':'#89f4ff',5);
   ctx.restore();
  }
  if(s.lost&&s.map[d.i]==='H'&&d.t==='L'){
   circle(x,y,28+Math.sin(time/140)*3,null,'#ff8154',3);
  }else drop(px,py,d.t,17+1.1*Math.sin(time/300));
 }
 bursts=bursts.filter(e=>time-e.time<850);
 if(!reduced)for(const e of bursts){
  const u=(time-e.time)/850;
  if(u<0)continue;
  const [x,y]=xy(e.i);
  ctx.save();ctx.translate(x,y);ctx.rotate(-angle);ctx.globalAlpha=(1-u)*.85;
  circle(0,0,22+26*u,null,'#d7ffe5',2);
  for(let n=0;n<11;n++){
   const h=12+u*(28+Math.sin(n*2)*16);
   circle(Math.cos(n*4.2)*(10+20*u),-h,2+6*u,'#d7eee8');
  }
  ctx.restore();
 }
 ctx.restore();
 poly([[285,18],[315,18],[300,37]],'#ffce76');
 if(s.won){
  for(let j=0;j<42;j++){
   const a=j*2.39+time/6200,r=277+Math.sin(j*4+time/640)*12;
   circle(300+Math.cos(a)*r,300+Math.sin(a)*r,1.1+j%3,['#ffcb71','#9ff8d8','#ff8956'][j%3]);
  }
 }
}
function tick(time){
 let view=state,progress=0,nextPositions=new Map();
 if(animation){
 const {start,end,time:t,frames}=animation,p=reduced?1:Math.max(0,(time-t)/300);
 angle=start+(end-start)*(1-Math.pow(1-Math.min(p,1),3));
 const travel=reduced?frames.length:Math.max(0,(time-t-300)/135),frame=Math.floor(travel);
 progress=travel-frame;
 if(frames[frame+1])for(const d of frames[frame+1].drops)nextPositions.set(d.id,xy(d.i));
 if(p>=1&&frame>=frames.length-1){angle=end;animation=null;refresh();if(queued){const sign=queued;queued=0;turn(sign);if(animation)view=animation.frames[0]}}
 else view=frames[frame];
 }
 draw(view,reduced?0:time,nextPositions,progress);
 if(animation)requestAnimationFrame(tick);
 else setTimeout(()=>requestAnimationFrame(tick),reduced?100:32);
}
load(0);requestAnimationFrame(tick);

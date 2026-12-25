(function(){
'use strict';
const $=id=>document.getElementById(id),cv=$('pool'),c=cv.getContext('2d');
const {round,rotate,span,cells,data}=window.Packing;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const clock=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
let level,stage,sel,left,active,won,mode,history,drag,ghost,hint,notice;
let W,H,dpr,unit,x0,y0,scale,cx,cy,sim=0,trip=0,cheer=0,shake=0;
let run=0,stats,particles=[],audio=null,muted=false,last=performance.now();
const floater=document.createElement('canvas');
floater.style.cssText='position:fixed;pointer-events:none;z-index:6;left:0;top:0;filter:drop-shadow(0 6px 6px #143f4955);opacity:.95';
floater.hidden=true;document.body.append(floater);
function sound(which){
 if(muted)return;
 try{
  if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  const notes={pick:[392],turn:[523,659],place:[440,659,880],hint:[587,784],undo:[440,330],miss:[196,165],win:[523,659,784,1047,1319],sail:[392,523,659,988],lost:[330,294,220],tick:[698]}[which];
  notes.forEach((f,i)=>{
   const at=audio.currentTime+i*(notes.length>3 ? .12 : .07),osc=audio.createOscillator(),gain=audio.createGain();
   osc.frequency.setValueAtTime(f*.97,at);osc.frequency.exponentialRampToValueAtTime(f,at+.035);
   osc.type='sine';gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.062,at+.013);gain.gain.exponentialRampToValueAtTime(.0001,at+.32);
   osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+.34);
  })
 }catch(_){muted=true}
}
$('audio').onclick=()=>{
 muted=!muted;$('audio').querySelector('use').setAttribute('href',muted?'#quiet':'#sound');
 $('audio').setAttribute('aria-label',muted?'Enable sounds':'Mute sounds');if(!muted)sound('turn');
};
function msg(text,ms=2000){
 clearTimeout(notice);$('callout').textContent=text;
 if(text)notice=setTimeout(()=>$('callout').textContent='',ms);
}
function start(){
 stats={elapsed:0,hints:0,retries:0,moves:0};begin(0)
}
function begin(i){
 stage=i;level=round(i,run);left=level.total;history=[];active=won=false;drag=ghost=hint=null;mode='play';particles=[];
 sel=level.pieces[0];cheer=shake=0;
 $('name').textContent=level.name;
 $('number').textContent='Pool 0'+(i+1)+' of 05';
 $('route').innerHTML=data.map((_,j)=>j===i?'<span class="here"><svg><use href="#shell-icon"/></svg></span>':'<span class="'+(j<i?'done':'')+'">'+(j<i?'✓':j+1)+'</span>').join('');
 $('tray').replaceChildren();$('tray').style.setProperty('--cols',level.pieces.length);
 for(let p of level.pieces){
  const b=document.createElement('button'),v=document.createElement('canvas'),num=document.createElement('span');
  num.className='key';num.textContent=p.id+1;b.append(v,num);$('tray').append(b);
  b.title=p.name+' ('+(p.id+1)+')';p.button=b;p.canvas=v;
  b.onpointerdown=e=>pointerDown(e,p);
  b.onclick=e=>{if(e.detail===0&&playable()&&!drag){if(p===sel)turn();else select(p)}};
 }
 msg('');measure();sync();updateTime();
}
function playable(){return mode==='play'&&!won}
function thumbnail(p){
 const v=p.canvas,w=v.clientWidth,h=v.clientHeight;if(!w||!h)return;
 const s=Math.min(w/span(p.a,0),h/span(p.a,1))*.79;
 v.width=Math.round(w*dpr);v.height=Math.round(h*dpr);
 const g=v.getContext('2d');g.scale(dpr,dpr);
 const x=(w-span(p.a,0)*s)/2,y=(h-span(p.a,1)*s)/2;
 p.preview={s,x,y};window.coralArt(g,p,x,y,s);
}
function sync(){
 const num=level.pieces.filter(p=>p.pos).length;
 won=num===level.pieces.length;
 $('count').textContent=num+' / '+level.pieces.length+' packed';
 $('go').hidden=!won;$('go').querySelector('span').textContent=stage===4?'Deliver the reef':'Scuttle to the next pool';
 document.querySelector('.actions').hidden=won;
 $('undo').disabled=!history.length;$('hint').disabled=$('turn').disabled=won;
 $('guide').innerHTML=won?(stage===4?'<b>One last scuttle!</b> Bring your living reef to its new home.':'<b>You outgrew your shell!</b> A roomier one is waiting in the next pool.'):
 stage===0?'<b>Pack every coral around the pearl.</b> Drag a piece onto the shell. Tap the selected piece to turn it.':
 stage===4?'<b>Four pearls, one last delivery.</b> Fit all seven corals before high tide.':
 '<b>Fill the new shell.</b> Tap a packed coral to lift it, or drag it to another spot.';
 for(let p of level.pieces){
  const b=p.button;b.classList.toggle('sel',p===sel);b.disabled=!!p.pos;
  b.setAttribute('aria-pressed',String(p===sel));b.setAttribute('aria-label',p.name+(p.pos?', packed':', '+p.a.length+' spaces'));
  thumbnail(p)
 }
}
function updateTime(){
 let tm=Math.ceil(left);
 if($('time').textContent!==clock(tm))$('time').textContent=clock(tm);
 $('fill').style.width=(left/level.total*100).toFixed(2)+'%';
 $('fill').parentElement.parentElement.classList.toggle('urgent',left<=15&&!won);
}
function snap(){return {id:sel?.id,all:level.pieces.map(p=>({a:p.a,pos:p.pos,mask:p.mask}))}}
function restore(s){
 level.pieces.forEach((p,i)=>Object.assign(p,s.all[i]));
 sel=level.pieces[s.id]||level.pieces.find(p=>!p.pos);ghost=hint=null;sync()
}
function select(p){
 if(!p||p.pos)return;
 active=true;sel=p;ghost=hint=null;sound('pick');sync()
}
function turn(){
 if(!playable()||!sel)return;
 active=true;sel.a=rotate(sel.a);hint=null;sound('turn');
 if(ghost)ghost=limit(ghost);
 if(drag){drag.anchor=central(sel);floatArt()}
 thumbnail(sel);
 if(!reduce&&sel.canvas.animate)sel.canvas.animate([{transform:'rotate(-28deg) scale(.8)'},{transform:'rotate(5deg) scale(1.04)'},{transform:'none'}],{duration:195})
}
function undo(){
 if(!playable()||drag)return;
 const prev=history.pop();if(!prev)return;
 restore(prev);sound('undo');msg('Move undone',1000)
}
function suggest(){
 if(!playable()||!sel||drag)return;
 active=true;let placed=level.pieces.filter(p=>p.pos),answer=level.solution(placed);
 if(!answer){
  const stuck=placed.find(p=>level.solution(placed.filter(q=>q!==p)));
  if(stuck){hint={remove:stuck};msg('Lift the glowing '+stuck.name.toLowerCase(),3000)}
  else{hint=null;msg('Undo a few moves to make room',3000)}
  ghost=null;sound('miss');return
 }
 const spot=answer.find(o=>o.id===sel.id);
 if(!spot)return;
 if(hint&&hint.pos){place(hint.pos,snap());return}
 sel.a=spot.a;hint={pos:spot.pos};ghost=null;stats.hints++;
 msg('Tap the glow or press Hint again',3600);sound('hint');sync()
}
function place(pos,prev){
 if(!sel||!level.valid(sel,pos))return false;
 history.push(prev);const p=sel;
 p.pos=pos;p.mask=level.mask(p.a,pos);p.born=sim;stats.moves++;active=true;
 cheer=sim+.68;ghost=hint=null;msg('');
 sel=level.pieces.find(other=>!other.pos);sync();
 for(let [a,b] of cells(p.a,pos))burst(a+.5,b+.5,won?8:3);
 if(won){sound('win');if(!reduce)for(let [x,y] of level.area)burst(x+.5,y+.5,2)}
 else sound('place');
 return true
}
function central(p,x=span(p.a,0)/2,y=span(p.a,1)/2){
 let best,score=Infinity;
 for(let a of p.a){
  let d=(a[0]+.5-x)**2+(a[1]+.5-y)**2;
  if(d<score){score=d;best=a}
 }
 return best
}
function limit(pos){return pos.map((n,k)=>clamp(n,0,level.n-span(sel.a,k)))}
function point(e){
 const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]
}
function gridPoint(e){
 let [x,y]=point(e);return [Math.floor((x-x0)/unit),Math.floor((y-y0)/unit)]
}
function aim(e){
 const [x,y]=gridPoint(e);
 if(hint?.pos&&cells(sel.a,hint.pos).some(([a,b])=>a===x&&b===y))return hint.pos;
 const anchor=drag?.anchor||central(sel);
 const preferred=[x-anchor[0],y-anchor[1]];
 if(level.valid(sel,preferred))return preferred;
 if(drag?.moved&&drag.origin==='board')return preferred;
 // A tap on an end of a piece can align that end with the selected square.
 const options=sel.a.map(([a,b])=>[x-a,y-b]).filter(pos=>level.valid(sel,pos));
 options.sort((a,b)=>Math.hypot(a[0]-preferred[0],a[1]-preferred[1])-Math.hypot(b[0]-preferred[0],b[1]-preferred[1]));
 return options[0]||preferred
}
function nearBoard(e){
 const [x,y]=point(e);return x>=x0&&y>=y0&&x<x0+level.n*unit&&y<y0+level.n*unit
}
function pointerDown(e,p){
 if(!playable()||drag||e.button!==0||!e.isPrimary)return;
 const tray=!!p;
 if(!tray&&!nearBoard(e))return;
 let [gx,gy]=gridPoint(e),placed=tray?null:level.at(gx,gy);
 p=p||placed||sel;
 if(!p||tray&&p.pos)return;
 let prev=snap(),same=p===sel,anchor=central(p);
 if(placed){
  anchor=[gx-p.pos[0],gy-p.pos[1]];p.pos=null;p.mask=0;hint=null
 }else if(tray&&p.preview){
  let r=p.canvas.getBoundingClientRect(),{s,x,y}=p.preview;
  anchor=central(p,(e.clientX-r.left-x)/s,(e.clientY-r.top-y)/s);
  if(!same)hint=null
 }
 sel=p;active=true;ghost=null;
 drag={p,prev,same,origin:tray?'tray':placed?'board':'target',id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,anchor};
 if(e.currentTarget.setPointerCapture)e.currentTarget.setPointerCapture(e.pointerId);
 sound('pick');sync();
 if(!tray)ghost=aim(e);
}
function floatArt(){
 let w=unit*span(sel.a,0),h=unit*span(sel.a,1);
 floater.width=Math.ceil(w*dpr);floater.height=Math.ceil(h*dpr);
 floater.style.width=w+'px';floater.style.height=h+'px';
 const g=floater.getContext('2d');g.scale(dpr,dpr);window.coralArt(g,sel,0,0,unit)
}
function pointerMove(e){
 if(!playable()||!sel||!e.isPrimary)return;
 if(!drag){ghost=e.pointerType==='mouse'&&e.target===cv&&nearBoard(e)&&!level.at(...gridPoint(e))&&!hint?aim(e):null;return}
 if(drag.id!==e.pointerId)return;
 if(!drag.moved&&Math.hypot(drag.x-e.clientX,drag.y-e.clientY)>6){drag.moved=true;floatArt()}
 if(!drag.moved)return;
 ghost=nearBoard(e)?aim(e):null;
 floater.hidden=!!ghost;
 floater.style.transform='translate('+(e.clientX-(drag.anchor[0]+.5)*unit)+'px,'+(e.clientY-(drag.anchor[1]+.5)*unit)+'px)';
}
function cancel(){
 if(!drag)return;
 let d=drag;drag=null;floater.hidden=true;restore(d.prev)
}
function pointerUp(e){
 if(!drag||drag.id!==e.pointerId)return;
 let d=drag,near=nearBoard(e),pos=near?aim(e):null;drag=null;floater.hidden=true;ghost=null;
 if(d.origin==='tray'&&!d.moved){if(d.same)turn();return}
 const basket=$('tray').getBoundingClientRect();
 const inBasket=e.clientX>=basket.left&&e.clientX<=basket.right&&e.clientY>=basket.top&&e.clientY<=basket.bottom;
 if(d.origin==='board'&&(!d.moved||inBasket)){
  history.push(d.prev);msg('Coral lifted',1000);sound('undo');sync();return
 }
 if(near&&place(pos,d.prev))return;
 if(d.origin==='board')restore(d.prev);
 shake=sim+.24;sound('miss');msg(near?'That spot is blocked':'Drop on the shell',1400)
}
cv.onpointerdown=e=>pointerDown(e,null);
cv.oncontextmenu=e=>{e.preventDefault();turn()};
window.addEventListener('pointermove',pointerMove);
window.addEventListener('pointerup',pointerUp);
window.addEventListener('pointercancel',cancel);
$('turn').onclick=turn;$('undo').onclick=undo;$('hint').onclick=suggest;
function show(m){
 cancel();mode=m;ghost=null;msg('');
 const wonGame=m==='end',lost=m==='lost';
 $('eyebrow').textContent=wonGame?'Five pools crossed':lost?level.name:'Coral Courier';
 $('headline').textContent=wonGame?'Reef delivered!':lost?'High tide!':'Taking a dip';
 $('detail').textContent=wonGame?'Your tiny courier has planted a garden in every pool. A whole new reef is home.':
 lost?'The water rose before the shell was packed. Your earlier deliveries are safe.':
 'The tide is paused. Pack all five shells and carry the coral to Pearl Lagoon.';
 $('resume').textContent=wonGame?'Play again':lost?'Retry pool':'Resume';
 $('reset').hidden=wonGame;$('instructions').hidden=m!=='pause';$('stats').hidden=!wonGame;
 if(wonGame){
  $('stats').innerHTML='<div><b>'+clock(Math.ceil(stats.elapsed))+'</b>Pack time</div><div><b>'+stats.moves+'</b>Placements</div><div><b>'+stats.hints+'</b>Hints</div>';
  sound('win')
 }
 if(lost)sound('lost');
 $('modal').showModal();$('resume').focus()
}
function pause(){if(mode==='play')show('pause')}
$('pause').onclick=pause;
$('resume').onclick=()=>{
 $('modal').close();
 if(mode==='pause'){mode='play';last=performance.now()}
 else if(mode==='end'){run++;start()}
 else{stats.retries++;begin(stage)}
};
$('reset').onclick=()=>{$('modal').close();start()};
$('modal').oncancel=e=>{e.preventDefault();if(mode==='pause')$('resume').click()};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&!won)pause()});
window.addEventListener('blur',cancel);
function depart(){
 if(mode!=='play'||!won)return;
 mode='travel';trip=0;msg('');sound('sail');$('go').disabled=true;$('pause').disabled=true;
 $('journeyStep').textContent=stage===4?'Special delivery':'A bigger shell awaits';
 $('journeyName').textContent=stage===4?'Pearl Lagoon':data[stage+1][0]
}
$('go').onclick=depart;
window.addEventListener('keydown',e=>{
 if(mode!=='play'||e.ctrlKey||e.altKey||e.metaKey)return;
 const key=e.key.toLowerCase();
 if(key==='escape'){e.preventDefault();if(drag)cancel();else pause();return}
 if(won){
  if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();depart()}
  return
 }
 if(key==='r'){e.preventDefault();turn();return}
 if(drag)return;
 if(key==='z')undo();
 else if(key==='h')suggest();
 else if(/^[1-7]$/.test(key)){select(level.pieces[Number(key)-1]);cv.focus({preventScroll:true})}
 else if(key.startsWith('arrow')){
  e.preventDefault();cv.focus({preventScroll:true});active=true;
  const a=ghost||hint?.pos||[0,0];hint=null;
  ghost=limit([a[0]+(key==='arrowright')-(key==='arrowleft'),a[1]+(key==='arrowdown')-(key==='arrowup')])
 }else if((key==='enter'||key===' ')&&e.target.tagName!=='BUTTON'){
  e.preventDefault();active=true;
  if(!ghost&&!hint?.pos){ghost=[0,0];return}
  if(!place(hint?.pos||ghost,snap())){sound('miss');msg('Find an empty spot')}
 }
});
function measure(){
 W=cv.clientWidth;H=cv.clientHeight;dpr=Math.max(1,Math.min(window.devicePixelRatio||1,2));
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 let top=$('pause').getBoundingClientRect().bottom-cv.getBoundingClientRect().top+6;
 let growth=.925+stage*.01875;
 scale=Math.max(.08,Math.min((W-12)/542,(H-top-12)/448,1.9)*growth);
 cx=W/2;cy=(H+top)/2-32*scale;
 unit=294*scale/level.n;x0=cx-unit*level.n/2;y0=cy-unit*level.n/2;
}
const resize=new ResizeObserver(()=>{measure();for(let p of level.pieces)thumbnail(p)});
resize.observe(cv);resize.observe($('tray'));
function burst(x,y,n){
 if(reduce)return;
 for(let i=0;i<n;i++){
  const theta=Math.random()*Math.PI*2,speed=unit*(.5+Math.random()*1.7);
  particles.push({x:x0+x*unit,y:y0+y*unit,dx:Math.cos(theta)*speed,dy:Math.sin(theta)*speed-unit*.55,
   size:(.025+Math.random()*.06)*unit,life:.45+Math.random()*.45,age:0,tint:['#fff9c1','#ffbc78','#a7fff5','#fff8ec'][i%4]})
 }
}
function drawParticles(dt){
 particles=particles.filter(p=>p.age<p.life);
 for(let p of particles){
  p.age+=dt;p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=unit*dt;
  c.save();c.translate(p.x,p.y);c.rotate(p.age*3);c.globalAlpha=Math.max(0,1-p.age/p.life);
  c.beginPath();for(let i=0;i<8;i++){let r=i%2?p.size*.34:p.size*1.35;c.lineTo(r*Math.cos(i*Math.PI/4),r*Math.sin(i*Math.PI/4))}
  c.closePath();c.fillStyle=p.tint;c.fill();c.restore()
 }
}
function well(x,y,s,pearl,t){
 c.save();c.translate(x,y);c.scale(s/100,s/100);
 c.beginPath();c.roundRect(1,1,98,98,19);c.fillStyle='#ffdd98';c.fill();
 c.beginPath();c.roundRect(2.4,1.4,95.2,94.5,18);c.fillStyle='#633e30';c.fill();
 c.beginPath();c.roundRect(4.5,5,91,89,16);
 const shade=c.createLinearGradient(0,0,20,99);
 shade.addColorStop(0,'#1d4e52');shade.addColorStop(1,'#41837d');c.fillStyle=shade;c.fill();
 if(pearl){
  c.beginPath();c.arc(50,52,36,0,7);c.fillStyle='#153e4c';c.fill();
  const g=c.createRadialGradient(36,33,1,52,51,36);
  g.addColorStop(0,'#fff');g.addColorStop(.4,'#fff9d8');g.addColorStop(.73,'#ffd3c6');g.addColorStop(.9,'#b3c9e8');g.addColorStop(1,'#fff4c4');
  c.beginPath();c.arc(50,48,34,0,7);c.fillStyle=g;c.fill();
  c.fillStyle='#fff';c.beginPath();c.ellipse(37,34,9,5,-.65,0,7);c.fill();
  let r=5+Math.sin(t*3)*3;c.translate(71,24);c.beginPath();
  for(let i=0;i<8;i++){let d=i%2?r*.24:r*1.5;c.lineTo(d*Math.cos(i*Math.PI/4),d*Math.sin(i*Math.PI/4))}
  c.fill()
 }else{
  c.fillStyle='#b1e6cd66';c.beginPath();c.arc(50,48,4,0,7);c.fill()
 }
 c.restore()
}
function paintPiece(p,pos,amount=1){
 const x=x0+pos[0]*unit,y=y0+pos[1]*unit,w=span(p.a,0)*unit,h=span(p.a,1)*unit;
 c.save();c.translate(x+w/2,y+h/2);c.scale(amount,amount);window.coralArt(c,p,-w/2,-h/2,unit);c.restore();
}
function highlight(p,pos,valid,t){
 c.save();c.strokeStyle=valid?'#fff5b0':'#ff796f';c.lineWidth=Math.max(2,unit*.048);
 c.globalAlpha=.86+.13*Math.cos(t*6);
 for(let [a,b] of cells(p.a,pos)){
  c.beginPath();c.roundRect(x0+(a+.04)*unit,y0+(b+.04)*unit,unit*.92,unit*.92,unit*.19);c.stroke()
 }
 c.restore()
}
// A cutting from each delivery takes root along the rim of the next shell.
function garden(t){
 const patches=[
  [-140,-85,-1,'#ff8366','#8c342d','#ffcb94'],
  [140,-92,1,'#ffc450','#984421','#fff3b1'],
  [-163,-38,-1,'#c29aff','#674183','#ffe0ff'],
  [163,-47,1,'#53e4b7','#126a67','#e8ffaf'],
  [-91,-128,-1,'#ffb552','#86442d','#fff3bc'],
  [88,-122,1,'#fd7795','#913350','#ffeca2']
 ];
 let count=Math.min(6,stage+2+(won?1:0));
 for(let i=0;i<count;i++){
  const [x,y,dir,ink,outline,light]=patches[i];
  c.save();c.translate(x,y);c.scale(dir,1);
  c.rotate(.05*Math.sin(t*1.6+i*2.7));
  const size=i<2 ? 1 : i<4 ? .91 : .69;
  c.scale(size,size);
  // Swaying blades behind the branching coral.
  for(let j=0;j<4;j++){
   c.save();c.rotate(.19+j*.31+.045*Math.sin(j+t*2));c.scale(1,.74+.16*(j%3));
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(22,-29,-17,-65,8,-112);
   c.bezierCurveTo(15,-89,40,-67,22,-43);c.quadraticCurveTo(10,-22,0,0);
   c.fillStyle=j%2?'#37a982':'#82c74e';c.fill();c.strokeStyle='#176e62';c.lineWidth=2.8;c.stroke();
   c.beginPath();c.moveTo(6,-14);c.quadraticCurveTo(22,-58,9,-95);
   c.strokeStyle='#effba982';c.lineWidth=2;c.stroke();c.restore()
  }
  c.lineCap=c.lineJoin='round';
  const branches=[
   [0,5,20,-28,43,-42,49,-73,60,-89],
   [14,-21,18,-49,9,-66],
   [18,-49,32,-64,31,-81],
   [44,-48,68,-53,80,-68],
   [48,-70,67,-69,76,-83],
   [21,-29,52,-23,76,-37]
  ];
  for(let [color,line,offset] of [[outline,14,0],[ink,10,0],[light,2.7,-2.5]]){
   c.strokeStyle=color;c.lineWidth=line;
   for(let b of branches){
    c.beginPath();c.moveTo(b[0]+offset,b[1]+offset);
    for(let k=2;k<b.length;k+=2)c.lineTo(b[k]+offset,b[k+1]+offset);
    c.stroke()
   }
  }
  for(let b of branches){
   c.beginPath();c.arc(b[b.length-2]-1,b[b.length-1]-1,4.2,0,7);c.fillStyle=light;c.fill()
  }
  c.restore()
 }
}
function render(dt){
 const t=reduce?2.75:sim;
 c.setTransform(dpr,0,0,dpr,0,0);
 c.save();window.paintLagoon(c,W,H,t,stage);c.restore();
 c.save();
 if(mode==='travel'&&!reduce){
  const u=Math.min(1,trip/.72);
  const x=(W/2+285*scale)*u*u,y=-Math.abs(Math.sin(u*19))*11*scale;
  c.translate(x,y)
 }else if(mode==='arrive'&&!reduce){
  const u=Math.min(1,trip/.66);
  c.translate(-(W/2+285*scale)*(1-u)**2,-Math.abs(Math.sin(u*19))*10*scale)
 }
 if(!reduce&&sim<shake)c.translate(Math.sin(sim*78)*3,0);
 const walking=mode==='travel'||mode==='arrive';
 c.save();c.translate(cx,cy);c.scale(scale,scale);
 garden(t);
 window.paintHermit(c,t,walking?'walk':mode==='lost'?'sad':won||sim<cheer?'happy':'idle');c.restore();
 for(let y=0;y<level.n;y++)for(let x=0;x<level.n;x++){
  const k=level.map[y][x];if(k!=='.')well(x0+x*unit,y0+y*unit,unit,k==='#',t+x+y)
 }
 for(let p of level.pieces)if(p.pos){
  let dt=sim-p.born;
  const pop=reduce||dt>.27?1:1+.105*Math.sin(Math.PI*dt/.27);
  paintPiece(p,p.pos,pop)
 }
 if(hint?.remove)highlight(hint.remove,hint.remove.pos,true,t);
 const spot=hint?.pos||ghost;
 if(spot&&sel){
  const fit=level.valid(sel,spot);
  c.save();c.globalAlpha=fit ? (hint?.pos ? .53+.14*Math.cos(t*4) : .78) : .38;paintPiece(sel,spot);c.restore();
  highlight(sel,spot,fit,t)
 }
 drawParticles(dt);c.restore()
}
function frame(now){
 const dt=Math.max(0,Math.min(.12,(now-last)/1000));last=now;
 const running=mode==='play'||mode==='travel'||mode==='arrive';
 if(!document.hidden&&running){
  sim+=dt;
  if(mode==='play'&&active&&!won){
   const prev=Math.ceil(left);left=Math.max(0,left-dt);stats.elapsed+=dt;
   if(left<=10&&Math.ceil(left)!==prev&&left>0)sound('tick');
   if(!left)show('lost');
   updateTime()
  }
  if(mode==='travel'){
   trip+=dt;
   if(trip>.53)$('journey').hidden=false;
   if(trip>(reduce ? .6 : 1.45)){
    $('journey').hidden=true;$('go').disabled=false;$('pause').disabled=false;
    if(stage===4){show('end')}
    else{begin(stage+1);trip=0;mode='arrive'}
   }
  }else if(mode==='arrive'){
   trip+=dt;
   if(trip>(reduce ? .05 : .66)){mode='play';sound('pick')}
  }
 }
 if(!document.hidden&&(running||frame.previousMode!==mode||frame.previousWidth!==W||frame.previousHeight!==H)){
  render(mode==='play'||mode==='travel'?dt:0);
  frame.previousMode=mode;frame.previousWidth=W;frame.previousHeight=H
 }
 requestAnimationFrame(frame)
}
start();requestAnimationFrame(frame);
})();

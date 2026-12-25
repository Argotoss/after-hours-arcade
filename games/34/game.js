(() => {
'use strict';
const $=id=>document.getElementById(id);
const canvas=$('sky'), c=canvas.getContext('2d',{alpha:false});
const f=window.PostFlight,fx=window.PostAir,audio=window.PostSound,stops=f.stops;
const count=stops.length-1;
const stepSeconds=1/120;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(a,b,x)=>Math.max(a,Math.min(b,x));
let W,H,k,base,t=0,rise=0,prev=0,n=0,b,mode='ready',age=0,drag=null,glide=null;
let misses=0,streak=0,best=0,perfect=0,score=0,forecast=null,lastHit=false,impact=0;
let trace=0,thermal=false,missTip='',lastHint='',keyboard=false,windTimer=0,paused=false;
let dx=0,dy=0,offset=0,prevOffset=0,parcel=null,elapsed=0;
const here=()=>stops[n],goal=()=>stops[n+1],dir=()=>n%2?-1:1;
const cameraY=()=>base+rise;
function resize(){
 const oldScale=f.spread,oldHeight=f.height;
 // A shelf can briefly mount the game in a zero-sized frame.
 const width=innerWidth||458,height=innerHeight||750;
 k=Math.min(width/458,height/750);W=width/k;H=height/k;
 base=H*.735;f.layout(W,H);
 let d=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.round(width*d);canvas.height=Math.round(height*d);
 c.setTransform(k*d,0,0,k*d,0,0);fx.set(c);
 if(b){
  b.x*=f.spread/oldScale;b.vx*=f.spread/oldScale;
  b.y*=f.height/oldHeight;b.vy*=f.height/oldHeight;
  rise*=f.height/oldHeight;
  drag=null;forecast=null;glide=null;lastHit=false;parcel=null;
 }
}
function say(text){
 const el=$('callout');
 el.textContent=text;el.classList.remove('pop');
 if(text){void el.offsetWidth;el.classList.add('pop')}
}
function hint(text){
 if(text!==lastHint){$('guide').textContent=text;lastHint=text}
}
function manifest(){
 $('route').textContent=n+' / '+count;
 $('streak').hidden=streak<2;
 $('streak').textContent=streak+' in a row';
 $('points').hidden=!score;
 $('points').textContent=score+' pts';
}
function ready(){
 mode='ready';age=0;drag=glide=forecast=null;lastHit=false;thermal=false;
 b={x:f.at(here(),t)+offset,y:here().y,vx:0,vy:0};
}
function reset(){
 n=score=misses=streak=best=perfect=offset=prevOffset=impact=rise=0;
 $('end').hidden=true;$('game').classList.remove('won');
 document.querySelector('header').inert=false;
 keyboard=false;missTip='';parcel=null;windTimer=0;fx.reset();manifest();ready();say('');guideText();
}
function win(){
 mode='won';age=0;hint('');say('');
 let record=score;
 try{
  record=Math.max(score,Number(localStorage.getItem('pigeon-post-high'))||0);
  localStorage.setItem('pigeon-post-high',String(record));
 }catch{}
 $('result').innerHTML='<strong>'+score+' points</strong> · Best '+record+'<br>'+perfect+' perfect · '+best+' best streak<br>'+count+' parcels · '+misses+' '+(misses===1?'retry':'retries');
 document.querySelector('header').inert=true;
 $('game').classList.add('won');$('end').hidden=false;$('again').focus({preventScroll:true});
}
function miss(){
 mode='miss';age=0;misses++;streak=0;offset=0;glide=drag=forecast=null;
 manifest();audio.play('miss');say(missTip||'Try another angle');
 fx.burst(b.x,b.y-23,8,true);
}
function land(hit){
 n++;age=0;mode='land';streak++;best=Math.max(streak,best);
 prevOffset=clamp(-here().w*.38,here().w*.38,hit.off);offset=prevOffset;
 drag=glide=forecast=null;impact=1;missTip='';
 b.x=hit.x+offset;b.y=here().y;b.vx=b.vy=0;
 if(hit.perfect)perfect++;
 const gain=100+(hit.perfect?50:0)+10*Math.min(7,streak-1);score+=gain;
 manifest();say((hit.perfect?'Perfect!  +':'Delivered!  +')+gain);
 const badge=$('manifest');
 badge.classList.remove('stamp');
 const icon=badge.firstElementChild.getBoundingClientRect();
 parcel={x:W*.5+b.x,y:cameraY()+b.y-30,u:(icon.left+icon.width*.5)/k,v:(icon.top+icon.height*.5)/k};
 audio.play(n===count?'win':hit.perfect?'perfect':'land');
 fx.burst(b.x,b.y-24,n===count?60:hit.perfect?28:15);
 if(n!==count)windTimer=2.2;
}
function startAim(id,x,y){
 drag={id,x,y};dx=dy=0;forecast=null;lastHit=false;missTip='';say('');audio.play('aim');
}
function aimUpdate(){
 if(!drag||mode!=='ready')return;
 const aim=f.velocity(dx,dy);
 forecast=aim.vy<-80?f.predict(b,goal(),t,aim):null;
 const hit=!!forecast?.cross?.hit;
 if(hit&&!lastHit)audio.play('target');
 lastHit=hit;
}
function release(){
 if(!drag)return;
 const aim=f.velocity(dx,dy);drag=null;forecast=null;lastHit=false;
 if(aim.vy>-160*f.height){
  say('Pull down '+(dir()>0?'↙':'↘')+' to launch');return;
 }
 b.vx=aim.vx;b.vy=aim.vy;age=trace=0;mode='flying';glide=null;thermal=false;
 audio.play('launch');fx.burst(b.x,b.y-3,6,true);
}
function move(e){
 if(!drag||drag.id!==e.pointerId)return;
 dx=(drag.x-e.clientX)/k;dy=(drag.y-e.clientY)/k;
}
canvas.addEventListener('pointerdown',e=>{
 if(drag?.id==='keys'){drag=forecast=null;lastHit=false}
 if(e.button!==0||drag||glide!==null||paused||!['ready','flying'].includes(mode))return;
 audio.unlock();keyboard=false;
 canvas.setPointerCapture(e.pointerId);
 if(mode==='flying'){glide=e.pointerId;return}
 startAim(e.pointerId,e.clientX,e.clientY);
});
canvas.addEventListener('pointermove',move);
canvas.addEventListener('pointerup',e=>{
 if(glide===e.pointerId)glide=null;
 if(drag?.id===e.pointerId){move(e);release()}
});
function cancel(e){
 if(glide===e.pointerId)glide=null;
 if(drag?.id===e.pointerId){drag=forecast=null;lastHit=false}
}
canvas.addEventListener('lostpointercapture',cancel);
canvas.addEventListener('pointercancel',cancel);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
$('restart').onclick=$('again').onclick=e=>{e.currentTarget.blur();audio.unlock();reset()};
function syncPause(){
 paused=document.hidden||$('instructions').open;prev=elapsed=0;
 drag=glide=forecast=null;lastHit=false;
}
$('help').onclick=()=>{
 $('instructions').showModal();syncPause();
};
$('resume').onclick=()=>$('instructions').close();
$('instructions').onclick=e=>{if(e.target===$('instructions'))$('instructions').close()};
$('instructions').onclose=()=>{$('help').blur();syncPause()};
$('sound').onclick=e=>{
 e.currentTarget.blur();const off=audio.toggle();
 $('speaker').setAttribute('href',off?'#muted':'#audio');
 $('sound').setAttribute('aria-label',off?'Enable sounds':'Mute sounds');
};
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||paused)return;
 if(e.code==='Escape'){drag=glide=forecast=null;lastHit=false;return}
 if(e.code==='KeyR'){reset();return}
 if(e.code==='KeyM'&&!e.repeat){$('sound').click();return}
 if(mode==='won'||(document.activeElement?.tagName==='BUTTON'&&(e.code==='Space'||e.code==='Enter')))return;
 if(!['Space','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))return;
 e.preventDefault();audio.unlock();
 if(e.repeat&&(e.code==='Space'||e.code==='Enter'))return;
 if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur();
 if(mode==='flying'&&e.code==='Space'&&!e.repeat){glide='key';return}
 if(mode!=='ready'||(drag&&drag.id!=='keys'))return;
 keyboard=true;
 if(!drag){startAim('keys',0,0);dx=dir()*60*Math.sqrt(f.spread);dy=-128*f.height}
 if(e.code==='ArrowLeft')dx-=2.2*Math.sqrt(f.spread);
 if(e.code==='ArrowRight')dx+=2.2*Math.sqrt(f.spread);
 if(e.code==='ArrowUp')dy-=2.5*f.height;
 if(e.code==='ArrowDown')dy+=2.5*f.height;
 dx=clamp(-180,180,dx);dy=clamp(-172*f.height,-25,dy);
 if((e.code==='Space'||e.code==='Enter')&&!e.repeat)release();
});
addEventListener('keyup',e=>{if(e.code==='Space'&&glide==='key')glide=null});
addEventListener('blur',()=>{drag=glide=forecast=null;lastHit=false});
document.addEventListener('visibilitychange',syncPause);
function guideText(){
 $('guide').classList.toggle('locked',!!drag&&lastHit);
 if(mode==='won')return hint('');
 if(mode==='land')return hint(n===count?'Route complete!':'');
 if(mode==='miss')return hint('Back to the last rooftop');
 if(mode==='flying')return hint(glide!==null?'Gliding · release to drop':keyboard?'Hold space to glide':'Hold to glide');
 const arrow=dir()>0?'↙':'↘';
 if(drag){
  if(forecast?.cross?.perfect)return hint(keyboard?'Perfect line · Space to launch':'Perfect line · release!');
  if(lastHit)return hint(keyboard?'On target · Space to launch':'On target · release!');
  if(keyboard)return hint('Arrows to aim · Space to launch');
  if(!forecast||forecast.peak>goal().y)return hint('Pull farther down '+arrow);
  if(dx*dir()<0)return hint('Pull the other way '+arrow);
  const ahead=forecast.cross?.off*dir();
  return hint(ahead>0?'Too far · aim steeper':'Aim farther '+(dir()>0?'right':'left'));
 }
 if(keyboard)return hint('Arrows to aim · Space to launch');
 if(!n)return hint('Drag '+arrow+' anywhere & release to fly');
 if(goal().m&&age<3.4)return hint('Time your landing on the tram');
 if(windTimer>0&&goal().wind)return hint('Wind '+(goal().wind>0?'→':'←')+' · aim for the awning');
 hint('Pull '+arrow+' & release · hold to glide');
}
function update(dt){
 t+=dt;age+=dt;windTimer=Math.max(0,windTimer-dt);fx.tick(dt);
 let targetRise=-here().y;
 if(mode==='flying')targetRise=Math.max(targetRise,126-base-b.y);
 rise+=(targetRise-rise)*(1-Math.exp(-dt*(reduced?14:6.7)));
 if(mode==='ready'){
  b.x=f.at(here(),t)+offset;b.y=here().y;
 }else if(mode==='land'){
  if(parcel&&age>=.52){parcel=null;$('manifest').classList.add('stamp')}
  impact=Math.max(0,1-age*2.7);
  offset=prevOffset*Math.max(0,1-age*2.65)**2;
  b.x=f.at(here(),t)+offset;b.y=here().y;
  if(age>(n===count?1.13:.58)){offset=impact=0;if(n===count)win();else ready()}
 }else if(mode==='miss'){
  if(age>.38)ready();
 }else if(mode==='flying'){
  const last=b.y,s=goal();
  f.step(b,s,t,dt,glide!==null);
  if(f.force(b,s)>60&&!thermal){thermal=true;audio.play('lift')}
  trace-=dt;if(trace<=0){fx.trace(b.x-dir()*17,b.y-24);trace=.035}
  const hit=f.cross(b,s,t,last);
  if(hit){
   if(hit.hit){land(hit);return}
   missTip=hit.off*dir()>0?'A little less reach':'Try holding to glide';
  }
  if(b.y>here().y+64||Math.abs(b.x)>Math.min(W*.5+44,470*f.spread)||age>3.7){
   if(!missTip)missTip=b.y>here().y?'Pull farther down':'Aim a little steeper';
   miss();
  }
 }
}
function drawBird(){
 if(mode==='miss')return;
 const squash=impact*Math.sin(Math.min(1,age*4.4)*Math.PI);
 const jump=flex();
 const lean=drag?clamp(-8,8,-dx*.072):0;
 c.save();c.translate(b.x+lean,b.y+jump);c.scale(dir(),1);
 if(glide!==null&&!reduced)fx.slipstream(t,b.vx,b.vy);
 if(mode==='ready'||mode==='land'){
  c.fillStyle='#422c3d56';c.beginPath();c.ellipse(0,1,25,4,0,0,Math.PI*2);c.fill();
 }
 window.drawPigeon(c,t,mode==='land'?'ready':mode,!!drag,b.vy,glide!==null,squash);
 c.restore();
}
function flex(){
 if(mode==='land')return impact*Math.sin(age*31)*11;
 return drag?clamp(0,6,-dy*.042):0;
}
function roof(s,target,bend,hit){
 const visibleHeight=Math.max(0,H-cameraY()-s.y);
 window.drawRoof(c,s,f.at(s,t),t,W,visibleHeight,target,bend,hit,forecast?.cross?.perfect);
}
function draw(){
 c.save();window.drawCity(c,W,H,rise,reduced?0:t);c.restore();
 c.save();c.translate(W/2,cameraY());
 const s=goal(),a=mode==='land'?clamp(0,1,(age-.05)/.43):1;
 if(s){
  c.save();c.globalAlpha=a;
  roof(s,true,0,lastHit);
  c.restore();
 }
 if(mode==='land'&&n>0&&a<1){
  const old=stops[n-1];c.save();c.globalAlpha=1-a;
  roof(old,false,0,false);c.restore();
 }
 roof(here(),false,flex(),false);
 if(s&&mode!=='land'){
  fx.thermal(f,s,t);fx.gust(f,s,t,W);fx.windSign(f,s,t);
  if(!n&&mode==='ready'&&!drag)fx.idle(b,s,t);
  if(drag&&forecast)fx.guide(b,s,t,forecast);
 }
 fx.drawBits();drawBird();
 if(!n&&!drag&&mode==='ready'&&!keyboard)fx.swipe(b.x+12,b.y+48,dir(),t);
 c.restore();
 if(parcel&&!reduced)fx.deliver(parcel,age);
 if(drag&&drag.id!=='keys')fx.pull(drag.x/k,drag.y/k,-dx,-dy);
}
function loop(ms){
 if(!paused){
  // Use the same time steps as the aim preview, independent of display refresh.
  elapsed+=prev?Math.min(.075,(ms-prev)/1000):0;prev=ms;
  while(elapsed>=stepSeconds){update(stepSeconds);elapsed-=stepSeconds}
  aimUpdate();guideText();draw();
 }
 requestAnimationFrame(loop);
}
addEventListener('resize',resize);resize();reset();requestAnimationFrame(loop);
})();

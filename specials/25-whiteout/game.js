(() => {
'use strict';
const $ = id => document.getElementById(id);
const world = $('world'), ctx = world.getContext('2d'), snd = window.WJSound;
const names=['Lighthouse','Harbour','Quarry'], places=[[105,314],[308,314],[535,170],[535,458],[885,142],[885,314],[885,486]];
const lines=[[0,1],[1,2],[1,3],[2,4],[2,5],[3,5],[3,6]].map(([a,b],id)=>{
  let [x,y]=places[a], [X,Y]=places[b], d=X-x;
  const path=new Path2D(); path.moveTo(x,y);path.bezierCurveTo(x+d*.48,y,X-d*.48,Y,X,Y);
  const pts=[];
  for(let i=0;i<=100;i++){
    const u=i/100,v=1-u;
    const px=x+d*(3*v*v*u*.48+3*v*u*u*.52+u*u*u), py=y+(Y-y)*u*u*(3-2*u);
    const prev=pts[i-1];pts.push({x:px,y:py,angle:i?Math.atan2(py-prev.y,px-prev.x):0,dist:i?prev.dist+Math.hypot(px-prev.x,py-prev.y):0});
  }
  return {a,b,id,path,pts,len:pts[100].dist};
});
let s, time=0, last=performance.now(), sound=false, speed=1, paused=false;
const keys=['A','B','C'], btns=Array.from(document.querySelectorAll('[data-kind]'));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
const target=()=>[0,1+s.sw[0],3+2*s.sw[0]+s.sw[1+s.sw[0]]];
const dest=()=>lines[target()[2]].b-4;
const blocked=path=>path.some(i=>s.snow[i]>=1);
const followingPlow=path=>s.trains.some(tr=>tr.kind==='plow'&&tr.path[2]===path[2]);
const unassigned=d=>Math.max(0,s.waiting[d]-3*s.trains.filter(tr=>tr.kind==='evac'&&lines[tr.path[2]].b===4+d).length);
const freight={plow:'Snowplow',fuel:'Fuel tanker',evac:'Coach'};
const cargoName=kind=>freight[kind];
const wave=[0,36,72,108], night=156;
const storms=[[0,3,14],[14,2,16],[29,4,16],[40,3,17],[53,6,16],[67,1,16],[79,5,14],[90,3,18],[101,2,15],[111,4,17],[121,6,16],[128,1,15],[137,3,18]];
function message(msg){$('message').textContent=msg;}
function reset(){
  s={started:false,over:false,elapsed:0,fuel:48,safe:0,waiting:[0,3,3],sw:[0,0,1],snow:[0,0,0,1,0,0,0],cleared:Array(7).fill(-30),trains:[],cool:0,wave:1,rescue:0,low:false,sent:0,plows:0};
  paused=false;speed=1;$('speed').innerHTML='1× <b>»</b>';
  message('Send a snowplow to clear the lighthouse line. Then send fuel.');
}
function toggle(i){
  if(paused||s.over||s.rescue)return;
  s.sw[i]^=1;snd?.play('switch');
  if(!s.started)message('Set A, B and C to trace a route. Dispatch a train to start the clock.');
  else {
    const approaching=s.trains.find(tr=>tr.leg===0?i===0:tr.leg===1&&tr.path[1]===i);
    if(approaching){
      const branch=i||1+s.sw[0];
      const actual=lines[3+2*(branch-1)+s.sw[branch]].b-4;
      message(cargoName(approaching.kind)+' rerouted toward '+names[actual]+'. Change '+keys[i]+' again before it passes to undo.');
    }else if(!blocked(target())&&dest()===0)message('Lighthouse selected. Send a tanker to replenish the beacon.');
    else if(blocked(target()))message('Snow on the selected route. Run a plow or choose an open approach.');
    else if(s.waiting[dest()])message(names[dest()]+' selected. Send a coach to collect three people.');
    else message(names[dest()]+' is clear. No one is waiting here.');
  }
  refresh();
}
const switches=keys.map((key,i)=>{
  const el=document.createElement('button'),[x,y]=places[i+1];el.className='point';el.style.left=x/11.2+'%';el.style.top=y/6.2+'%';
  el.onclick=()=>toggle(i);$('points').append(el);return el;
});
const stations=names.map((name,i)=>{
  const el=document.createElement('div'),[x,y]=places[4+i];el.className='station';el.style.left=x/11.2+'%';el.style.top=(y+27)/6.2+'%';$('points').append(el);return el;
});
function dispatch(kind){
  if(paused||s.over||s.rescue)return;
  const d=dest(),path=target();
  if(s.cool>.01)return message('The yard is still resetting. Watch the departure bar.');
  if(kind==='fuel'&&d!==0)return message('Fuel goes to the lighthouse. Set A and B to the upper tracks.');
  if(kind==='evac'&&!d)return message('Route the coach to Harbour or Quarry using A, B and C.');
  if(kind==='evac'&&!s.waiting[d])return message(names[d]+' is empty. Check the other platform or wait for the next group.');
  if(kind==='evac'&&!unassigned(d))return message('A coach is already covering '+names[d]+'. Choose another platform.');
  if(kind!=='plow'&&blocked(path)&&!followingPlow(path))return message('Snow blocks this route. Dispatch a plow first or take a detour.');
  s.started=true;s.cool=5;s.sent++;
  s.trains.push({kind,path,leg:0,dist:31});snd?.play('depart');
  message(cargoName(kind)+' bound for '+names[d]+'. Switches take effect as trains reach them.');
}
function arrive(tr){
  const d=lines[tr.path[2]].b-4;
  if(tr.kind==='plow'){s.plows++;message(names[d]+' line cleared. '+(s.trains.length>1?'The next train is on its way.':d?'Send a coach to collect passengers.':'Send a tanker to fuel the beacon.'));}
  else if(tr.kind==='fuel'&&!d){s.fuel=Math.min(100,s.fuel+36);message(s.safe===0?'Beacon refuelled. Flip B for Harbour or A for Quarry, then send a coach.':'The keeper has the fuel. The light burns brighter.');}
  else if(tr.kind==='evac'&&s.waiting[d]){let n=Math.min(3,s.waiting[d]);s.waiting[d]-=n;s.safe+=n;message(n+' evacuated from '+names[d]+'. '+s.safe+' aboard the relief convoy.');}
  else {message('Wrong platform. The train returned empty. Check the switches.');snd?.play('warn');return;}
  snd?.play(tr.kind);
}
function tick(dt){
  if(paused||s.over||!s.started)return;
  if(s.rescue){s.rescue+=dt;if(s.rescue>6)end(true);return;}
  s.elapsed+=dt;s.cool=Math.max(0,s.cool-dt);s.fuel-=dt*(.74+.28*s.elapsed/night);
  if(s.fuel<=0){s.fuel=0;end(false);return;}
  if(s.fuel<20&&!s.low){message('The lamp is fading. Route fuel to the lighthouse now.');snd?.play('warn');}
  s.low=s.fuel<20;
  if(s.wave<wave.length&&s.elapsed>=wave[s.wave]){s.wave++;s.waiting[1]+=3;s.waiting[2]+=3;message('New arrivals. Three people at Harbour and three at Quarry.');snd?.play('horn');}
  for(const [at,id,duration] of storms)if(s.elapsed>=at&&s.elapsed<at+duration&&s.elapsed-s.cleared[id]>11)s.snow[id]=Math.min(1,s.snow[id]+dt/10);
  for(const tr of [...s.trains]){
    const id=tr.path[tr.leg],line=lines[id];
    const before=tr.dist,drift=line.pts[52].dist-18;
    tr.dist+=dt*(tr.kind==='plow'?98:108);
    if(tr.kind==='plow'&&tr.dist>=drift){s.snow[id]=0;s.cleared[id]=s.elapsed;}
    if(tr.kind!=='plow'&&s.snow[id]>=1&&tr.dist>=drift&&before<drift){
      message('A drift turned the train back. Clear the blocked rail with a plow.');snd?.play('warn');s.trains.splice(s.trains.indexOf(tr),1);continue;
    }
    if(tr.dist>=line.len){
      tr.dist-=line.len;tr.leg++;
      if(tr.leg===1)tr.path=target();
      if(tr.leg===2)tr.path[2]=3+2*(tr.path[1]-1)+s.sw[tr.path[1]];
      if(tr.leg===3){arrive(tr);s.trains.splice(s.trains.indexOf(tr),1);}
    }
  }
  if(s.elapsed>=night){
    s.elapsed=night;
    if(s.safe<24)end(false);
    else{s.rescue=.01;s.trains=[];s.cool=0;message('Dawn. The cutter has sighted our light. All twenty-four are safe.');snd?.play('horn');}
  }
}
// Cache the steel, sleepers and platforms separately from the signal lights.
function makeRails(){
  const layer=document.createElement('canvas');
  layer.width=1120;layer.height=620;
  const ctx=layer.getContext('2d');
  const stroke=(p,c,w)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(p);};
  ctx.lineCap='round';
  for(const l of lines){
    stroke(l.path,'#06182366',29);stroke(l.path,'#506372',23);
    let lastTie=-8;
    for(const p of l.pts){
      if(p.dist-lastTie<8)continue;
      lastTie=p.dist;
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.fillStyle='#192c39';ctx.fillRect(-2,-11,4,22);ctx.restore();
    }
    stroke(l.path,'#0e202e',16);stroke(l.path,'#aec3c7',13);stroke(l.path,'#21313e',9);
  }
  for(let i=4;i<7;i++){
    const [x,y]=places[i];
    ctx.fillStyle='#102d3e';ctx.fillRect(x-5,y-18,10,36);
    ctx.fillStyle=i===4?'#ffbd55':'#5ee3d6';ctx.fillRect(x-3,y-14,6,28);
    if(i===4)continue;
    ctx.fillStyle='#172d3a';ctx.fillRect(x-78,y-30,73,18);
    ctx.fillStyle='#7e9ba8';ctx.fillRect(x-77,y-29,71,13);
    ctx.fillStyle='#ffd48b';ctx.fillRect(x-77,y-17,71,2);
    ctx.fillStyle='#d2e3e5';ctx.fillRect(x-78,y-31,73,3);
  }
  ctx.textAlign='center';ctx.fillStyle='#0a263bee';ctx.fillRect(90,341,88,24);
  ctx.fillStyle='#e3f1ef';ctx.font='bold 13px monospace';ctx.fillText('RAIL YARD',134,358);
  return layer;
}
const rails=makeRails();
function draw(){
  const dawn=clamp((s.elapsed-133)/25+s.rescue/15),wind=.32+.58*s.elapsed/night;
  const t=reduced?0:time;
  window.WJCoast(ctx,t,dawn,s.fuel);
  ctx.drawImage(rails,0,0);
  const route=target();
  ctx.save();ctx.lineCap='round';
  for(const id of route){
    const l=lines[id];ctx.shadowBlur=10;ctx.shadowColor='#ffc258';ctx.strokeStyle='#ffc255';ctx.lineWidth=4;ctx.stroke(l.path);ctx.shadowBlur=0;
  }
  for(const l of lines){
    const p=l.pts[52],amount=s.snow[l.id];
    if(amount>.07)window.WJDrift(ctx,p.x,p.y,p.angle,amount,t);
  }
  for(let i=1;i<=2;i++){
    const [x,y]=places[i+4];
    for(let n=0;n<s.waiting[i];n++){
      const px=x-15-(n%6)*11,py=y-21-Math.floor(n/6)*10+Math.sin(t*2+n)*.7;
      ctx.fillStyle='#092435';ctx.fillRect(px-4,py-6,8,9);
      ctx.fillStyle=['#ff7040','#edc158','#4cd4c9'][n%3];ctx.fillRect(px-3,py-5,6,6);
      ctx.fillStyle='#ffdeb2';ctx.fillRect(px-2,py-8,4,4);
      ctx.fillStyle='#1d374a';ctx.fillRect(px-3,py-10,6,3);
    }
  }
  if(s.cool<.01&&!s.rescue){
    const kind=blocked(route)&&!followingPlow(route)?'plow':dest()===0?'fuel':'evac';
    window.WJTrain(ctx,kind,136,314,0,t,false);
  }
  for(const tr of s.trains){
    const line=lines[tr.path[tr.leg]],i=Math.max(1,line.pts.findIndex(pt=>pt.dist>=tr.dist));
    const a=line.pts[i-1],b=line.pts[i],u=clamp((tr.dist-a.dist)/(b.dist-a.dist));
    window.WJTrain(ctx,tr.kind,a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,b.angle,t,true);
  }
  if(s.rescue)window.WJRescue(ctx,1053,670-415*clamp(s.rescue/5),t);
  const squalls=[];
  for(const [at,id,duration] of storms){
    const f=(s.elapsed-at)/duration;
    if(f<0||f>=1)continue;
    const p=lines[id].pts[52];squalls.push({x:p.x,y:p.y,power:.55+.45*Math.sin(f*Math.PI)});
  }
  window.WJWeather(ctx,t,squalls,wind,dawn,reduced);
  for(const l of lines)if(s.snow[l.id]>=1){
    const p=l.pts[52];ctx.beginPath();ctx.arc(p.x,p.y,13,0,Math.PI*2);ctx.fillStyle='#dc503d';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#ffede3';ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(p.x-8,p.y-2,16,4);
  }
  ctx.restore();snd?.scene(wind,s.trains.length>0,paused||s.over);
}
function refresh(){
  const d=dest(),path=target(),plowing=followingPlow(path),isBlocked=blocked(path)&&!plowing;
  const clock=(1320+Math.floor(s.elapsed/night*480))%1440;
  const num=n=>String(n).padStart(2,'0');
  $('time').textContent=num(Math.floor(clock/60))+':'+num(clock%60);
  $('fuel').textContent=Math.ceil(s.fuel)+'%';$('bar').style.width=s.fuel+'%';$('fuel').classList.toggle('danger',s.fuel<20);
  $('safe').textContent=s.safe+' / 24';
  $('phase').textContent=s.rescue?'Rescue inbound':s.elapsed>128?'First light':s.elapsed>88?'Whiteout':s.elapsed>38?'Deep winter':'First watch';
  const weather=storms.filter(([at,id,len])=>at<=s.elapsed&&s.elapsed<at+len);
  $('forecast').textContent=weather.length?'Snow over '+weather.map(([,id])=>['','North pass','South pass','North Point','East bend','Low bridge','Quarry'][id]).join(' + '):'Wind easing';
  switches.forEach((b,i)=>{
    const text=keys[i]+'<span>'+(s.sw[i]?'↘':'↗')+'</span>';
    if(b.innerHTML!==text)b.innerHTML=text;
    b.classList.toggle('live',!i||i===s.sw[0]+1);
    const approaching=s.trains.find(tr=>tr.leg<2&&tr.path[tr.leg]===i);
    b.classList.toggle('approach',!!approaching);
    if(approaching)b.dataset.eta=Math.ceil((lines[i].len-approaching.dist)/(approaching.kind==='plow'?98:108))+'s';
    b.setAttribute('aria-label','Switch '+keys[i]+', '+(s.sw[i]?'lower':'upper')+' track');
  });
  stations.forEach((el,i)=>{
    const text='<b>'+names[i]+'</b><small>'+(i?s.waiting[i]+' waiting':Math.ceil(s.fuel)+'% fuel')+'</small>';
    if(el.innerHTML!==text)el.innerHTML=text;el.classList.toggle('selected',d===i);
  });
  $('destination').textContent=names[d];
  const closing=weather.find(([at,id,len])=>path.includes(id)&&s.snow[id]>.12&&s.snow[id]<1&&at+len-s.elapsed>=(1-s.snow[id])*10);
  const condition=isBlocked?'Snowbound':plowing?'Plow ahead':closing?'Drift in '+Math.ceil((1-s.snow[closing[1]])*10)+'s':'Line clear';
  $('path').textContent='A → '+keys[path[1]]+'  ·  '+condition;$('path').classList.toggle('danger',isBlocked||!!closing);
  $('ready').textContent=s.rescue?'Rescue inbound':s.cool>.01?'Ready in '+Math.ceil(s.cool)+'s':'Yard ready';
  $('cool').style.width=100-s.cool*20+'%';
  $('next').textContent=!s.started?'Keep the light on and evacuate 24 by dawn.':s.wave<4?'Next arrivals in '+Math.ceil(wave[s.wave]-s.elapsed)+'s':s.safe===24?'All aboard. Keep the lamp lit.':'Last groups on the platforms.';
  for(const b of btns){
    const k=b.dataset.kind;
    b.classList.toggle('recommend',!s.rescue&&s.cool<.01&&(isBlocked?k==='plow':d===0?k==='fuel':unassigned(d)>0&&k==='evac'));
    b.disabled=s.cool>.01||s.over||!!s.rescue;
  }
}
function modal(title,body,over=false){
  paused=true;snd?.scene(0,false,true);$('report').innerHTML='<small>Whiteout Junction</small><h2>'+title+'</h2>'+body;
  $('resume').hidden=over;$('restart').textContent=over?'Play again':'Restart night';
  $('panel').showModal();
}
function end(win){
  s.over=true;refresh();snd?.play(win?'win':'fail');
  modal(win?'Safe at sunrise':s.fuel===0?'The light went out':'The cutter sailed', '<p>'+(win?'A horn echoes across the bay. All 24 passengers are aboard, guided through the ice by your beacon.':s.fuel===0?'The cutter lost sight of the coast. Send fuel before the gauge falls below 20%.':'There were still people waiting at dawn. Collect each new group at both platforms.')+'</p><p>'+s.safe+' of 24 evacuated · '+s.sent+' departures · '+s.plows+' plow runs</p>',true);
}
function help(){
  if(paused||s.rescue||s.over)return;
  modal('Night orders','<p>Keep the beacon lit until <b>06:00</b> and evacuate <b>24 people</b>. Time starts on your first departure.</p><p>Click <b>A, B, C</b> to set the gold route. Each engine follows the switch as it passes. Once it clears a fork, you can reroute the next train.</p><p><b>1 · Plow</b> through red blocks. <b>2 · Fuel</b> the lighthouse for +36%. <b>3 · Evacuate</b> three at Harbour or Quarry. Four waves arrive at each. Harbour has two approaches.</p><p>Space pauses · F changes speed · M toggles sound.</p>');
}
function close(){if(!s.over){$('panel').close();paused=false;last=performance.now();}}
$('resume').onclick=close;$('restart').onclick=()=>{$('panel').close();reset();refresh();};
$('panel').oncancel=e=>{e.preventDefault();close();};
$('help').onclick=help;$('pause').onclick=help;
$('speed').onclick=()=>{speed=speed===1?2:1;$('speed').innerHTML=speed+'× <b>»</b>';};
$('audio').onclick=()=>{
  sound=!sound;snd?.enable(sound);$('audio').innerHTML='<svg><use href="#'+(sound?'sound':'mute')+'"/></svg>';
  $('audio').setAttribute('aria-label',sound?'Mute sound':'Enable sound');
};
for(const b of btns){
  b.onclick=()=>{dispatch(b.dataset.kind);refresh();};
  const c=b.querySelector('canvas').getContext('2d');window.WJTrain(c,b.dataset.kind,70,26,0,0,false);
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  const key=e.key.toUpperCase();
  if(key===' '){e.preventDefault();paused?close():help();return;}
  if(paused)return;
  if(keys.includes(key))toggle(keys.indexOf(key));
  if('123'.includes(key)&&key.length===1)btns[Number(key)-1].click();
  if(key==='F')$('speed').click();
  if(key==='M')$('audio').click();
  if(key==='?'||key==='ESCAPE'){e.preventDefault();help();}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&s.started&&!paused)help();});
let ui=0;
function frame(now){
  const dt=clamp((now-last)/1000,0,.1);last=now;
  if(!paused){time+=dt;tick(dt*(s.rescue?1:speed));draw();}
  if(!paused&&s.started&&now-ui>100){refresh();ui=now;}
  requestAnimationFrame(frame);
}
reset();refresh();requestAnimationFrame(frame);
})();

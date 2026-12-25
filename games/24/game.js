
'use strict';
const $=id=>document.getElementById(id), q=s=>document.querySelector(s);
const art=window.Seascape, fauna=window.TidesFauna,story=window.TidesStory;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const tau=2*Math.PI,W=3120,H=1680,saveKey='brass-tides-v1';
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const screenLayers=['ocean','water','glass'],water=$('water').getContext('2d'),glass=$('glass').getContext('2d');
const color={iris:'#ffd27e',star:'#eed3ff',record:'#ffcf73',exit:'#ffdc90',echo:'#ceafff',kit:'#8aefbd',animal:'#85e8e4',mine:'#ff887d',vent:'#72eddb'};
let width,height,scale,baseScale,cx=0,cy=0,home=true,panel='',run=null,saved=null,storage=true;
let shapes=[],objects=[],plants=[],sub,ship,clock=0,stamp=0,vx=0,vy=0,facing=1,angle=0;
let pulse=null,target=null,lock=null,charge=0,hit=0,notice=0,banner=0,saveIn=0,mouse=null,joy=null;
let keyboard=new Set(),sound=null,audio=false,anim=0;
const rand=art.random(92),dust=Array.from({length:145},()=>[rand(),rand(),rand(),rand()]);
try{saved=JSON.parse(localStorage.getItem(saveKey));if(saved?.v!==1)saved=null}catch{storage=false}
function save(){
  if(!run||home)return;
  if(run.abyss){abyss.saveDive();saveIn=4;return}
  saved=JSON.parse(JSON.stringify(run));
  try{localStorage.setItem(saveKey,JSON.stringify(saved))}catch{storage=false}
  saveIn=4;
}
function note(freq,dur=.4,vol=.065,delay=0){
  if(!audio||!sound)return;
  const start=sound.currentTime+delay,osc=sound.createOscillator(),gain=sound.createGain();
  osc.type='sine';osc.frequency.value=freq;gain.gain.setValueAtTime(.0001,start);
  gain.gain.exponentialRampToValueAtTime(vol,start+.026);gain.gain.exponentialRampToValueAtTime(.0001,start+dur);
  osc.connect(gain);gain.connect(sound.destination);osc.start(start);osc.stop(start+dur+.02);
}
function toggleSound(){
  try{
    if(!sound)sound=new (window.AudioContext||window.webkitAudioContext)();
    audio=!audio;if(audio){sound.resume();note(392);note(587,.6,.05,.14)}else sound.suspend();
    const b=q('[data-do=sound]');b.title=audio?'Mute sound':'Enable sound';
    b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(audio));
    b.querySelector('use').setAttribute('href',audio?'#i-sound':'#i-mute');
  }catch{toast('Sound is unavailable in this browser.')}
}
function toast(text,seconds=2.8){$('toast').textContent=text;$('toast').style.opacity=1;notice=seconds}
function announce(subtitle,title){
  $('announcement').innerHTML=`<small>${subtitle}</small>${title}`;$('announcement').style.opacity=1;banner=3.1;
}
function fresh(){
  return {v:1,seed:Math.floor(Math.random()*1e8),level:0,x:295,y:740,hull:100,power:100,patches:2,
    lamp:true,shield:0,efficiency:0,range:0,flags:[],scans:[],echoes:[],bond:[],taken:[],seen:[],cells:[],maps:[],time:0,tows:0,mark:null,ending:null};
}
function size(){
  width=innerWidth;height=innerHeight;
  const dpr=Math.min(devicePixelRatio||1,1.5,Math.sqrt(3300000/(width*height)));
  screenLayers.forEach(id=>{
    const el=$(id);el.width=Math.round(width*dpr);el.height=Math.round(height*dpr);
    el.getContext('2d').setTransform(dpr,0,0,dpr,0,0);
  });
  baseScale=scale=home?1:Math.max(width/W,height/H,Math.min(1.35,Math.max(width/1420,height/1070)));
  const ocean=$('ocean').getContext('2d');
  if(run?.abyss)abyss.background(ocean,width,height);
  else art.sea(ocean,width,height,home?0:run.level,home);
  if(home)stageTitle();else camera();
  if(panel)draw(0);
}
function createNode(html,w,h){
  const node=document.createElement('div');node.innerHTML=html;node.style.width=w+'px';node.style.height=h+'px';
  $('actors').appendChild(node);return node;
}
function animal(i,x,y,w){
  const h=w/fauna.species[i].ratio;
  objects.push({type:'animal',id:'a'+i,i,x,y,ax:x,ay:y,w,h,el:createNode(fauna.creature(i,'sea'+i),w,h)});
}
function plant(i,x,y,w){
  const el=createNode(fauna.plant(i,'weed'+plants.length),w,w*1.5);
  el.style.transform=`translate(${x-w/2}px,${y-1.5*w}px)`;plants.push({el,x,y:y-w*.6});
}
function vessel(w){
  sub=document.createElement('img');sub.id='sub';sub.src='submarine.svg';sub.alt='';sub.width=w;
  sub.style.width=w+'px';sub.style.height=w*.58+'px';$('actors').appendChild(sub);
}
function stageTitle(){
  $('actors').replaceChildren();objects=[];plants=[];$('rocks').hidden=true;
  const small=width/height<.8,L=small?Math.min(width*.52,height*.31):Math.min(width*.344,height*.535);
  const x=width*(small?.726:.797),y=height*(small?.532:.465);
  ship={x:width*(small?.26:.51),y:height*(small?.607:.556),w:small?width*.424:Math.min(width*.216,height*.349)};
  for(let i=0;i<13;i++){
    const v=[.011,.052,.086,.128,.33,.41,.485,.553,.618,.761,.853,.934,.984][i];
    const sz=(.10+(i*17%7)*.023)*(small?width:Math.min(height,width*.63));
    plant([0,5,2,1,1,4,0,3,2,1,4,5,0][i],width*v,height*(.95+.065*Math.sin(i*3.4)),sz);
  }
  animal(0,x,y,L);
  for(let i=0;i<3;i++)animal(1,x-L*(.45+i*.19),y-L*.5-(i%2)*L*.105,L*(.128-i*.016));
  vessel(ship.w);cx=cy=0;mouse=null;facing=1;
  $('actors').style.transform='none';
}
function returnHome(){
  home=true;run=null;lock=target=pulse=joy=null;closeSheet();document.body.classList.add('harbour');
  q('.embark span').textContent=saved?(saved.ending?'View ending':'Resume dive'):'Begin dive';
  abyss.harbour();$('new').hidden=!saved;$('hurt').style.opacity=0;$('announcement').style.opacity=0;
  size();
}
function start(data){
  closeSheet(false);home=false;run=data;document.body.classList.remove('harbour');loadCave();
  if(run.abyss)abyss.ready();else if(run.ending)endingPage();else if(run.hull<=0)wreck();
  else if(run.time<1)toast('Steer with WASD, arrows or drag  ·  E to scan',5);
}
function loadCave(){
  const l=run.level,R=art.random(run.seed+l*873);
  target=lock=pulse=mouse=null;charge=vx=vy=angle=hit=0;facing=1;
  $('actors').replaceChildren();objects=[];plants=[];
  if(run.abyss)return abyss.load();
  shapes=[[190,0,520,260],[1180,-30,470,315],[2100,-30,580,228],[2970,5,440,280],
          [134,1690,531,330],[1050,1700,530,242],[1890,1700,490,270],[2810,1720,592,300],
          [1060,730+R()*160,254,217+l*11],[1970,740+R()*140,286,231],[2640,570+R()*210,139,145]];
  if(l>1)shapes.push([1540,1280,146,110],[750,330,143,93]);
  const rocks=$('rocks');rocks.hidden=false;rocks.width=W;rocks.height=H;
  art.reef(rocks.getContext('2d'),shapes,l);
  shapes.slice(4).forEach(([x,y,a,b],j)=>{
    for(let k=0;k<4;k++){
      const dx=(k-1.5)*.406;
      plant((k+l+j)%6,x+a*dx,y-b*Math.sqrt(1-dx*dx)+24,62+R()*89);
    }
  });
  function add(type,x,y,i=0){objects.push({type,x,y,i,id:type+i})}
  const bottom=(l+run.seed)%2===0;
  add('record',l===4?2350:1910+R()*280,bottom?1240:395);
  add('exit',2880,1110);
  const echoIds=[[0,1],[2,3],[4,5],[6],[7]][l];
  add('echo',485,1190,echoIds[0]);
  if(echoIds.length>1)add('echo',2660,350,echoIds[1]);
  add('kit',1220,bottom?382:1290);add('vent',1540,722);
  const faunaSet=[[0,1],[3,2],[5,4],[6,2],[7,4]][l];
  animal(faunaSet[0],675,705,[348,566,605,433,735][l]);
  animal(faunaSet[1],2120,bottom?413:1215,[155,231,331,226,340][l]);
  for(let i=0;i<l+3;i++){
    const p=[[1080,1137],[1310,519],[2440,847],[1820,1135],[2850,530],[770,1045],[1660,390]][i];
    add('mine',p[0]+R()*60,p[1]+R()*40,i);
  }
  vessel(134);size();explore(run.lamp?485:266);updateHud();draw(0);save();
  announce('Cavern 0'+(l+1)+' / 05',story.records[l].location);
  note(196,.8,.05);note(294,.9,.03,.24);
}
function camera(){
  const focus=run.abyss?abyss.focus():0;
  // A full side view of the nursery while the player stays in control.
  scale=baseScale+(Math.max(width/W,height/H,Math.min(baseScale,width/1570,height/960))-baseScale)*focus;
  const centre=run.x+clamp(1150-run.x,-width/scale*.26,width/scale*.26)*focus;
  cx=clamp(centre-width/scale*(.46+.04*focus),0,W-width/scale);
  cy=clamp(run.y-height/scale*.49,0,H-height/scale);
  const transform=`scale(${scale}) translate(${-cx}px,${-cy}px)`;
  $('rocks').style.transform=$('actors').style.transform=transform;
}
const collected=()=>run.flags.length>run.level;
function gone(o){if(run.abyss&&abyss.hidden(o))return true;return o.type==='record'&&collected()||o.type==='echo'&&run.echoes.includes(o.i)||o.type==='kit'&&run.taken.includes(o.id)}
function known(o){return run.seen.includes(o.id)||o.type==='exit'&&collected()}
function explore(radius,origin=run){
  for(let j=0;j<14;j++)for(let i=0;i<26;i++){
    const key=j*26+i;if(Math.hypot(i*120+60-origin.x,j*120+60-origin.y)<radius&&!run.cells.includes(key))run.cells.push(key);
  }
  for(const o of objects){
    if(run.abyss&&abyss.sonarOnly(o))continue;
    if(dist(origin,o)<radius&&!run.seen.includes(o.id))run.seen.push(o.id);
  }
}
function currentGoal(){if(run.abyss)return abyss.goal();return objects.find(o=>o.type===(collected()?'exit':'record'))}
function sonar(){
  if(run.abyss)return abyss.sonar();
  if(run.power<7)return toast('Sonar needs 7 power. Switch off the lantern to recharge.');
  if(pulse&&pulse.age<1.6)return;
  run.power-=7;pulse={x:run.x,y:run.y,age:0};explore(930);
  note(744,1,.06);note(372,.64,.035,.23);
  toast(known(currentGoal())?'Gold signal marked on your chart.':'Follow the gold needle and ping again.');
}
function repair(){
  if(!run.patches)return toast('No patches left. Look for a green case.');
  if(run.hull>99)return toast('Hull already sealed.');
  run.patches--;run.hull=Math.min(100,run.hull+38);note(290);save();toast('Hull sealed  ·  +38 integrity');
}
function damage(n){
  if(hit>0)return;
  run.hull=Math.max(0,run.hull-n*(1-run.shield/100));hit=1.6;note(70,.5,.13);
  if(run.hull<=0){save();wreck()}else toast('Hull struck  ·  Use a patch to repair',1.8);
}
function controls(){
  let x=+keyboard.has('d') + +keyboard.has('arrowright')-keyboard.has('a')-keyboard.has('arrowleft');
  let y=+keyboard.has('s') + +keyboard.has('arrowdown')-keyboard.has('w')-keyboard.has('arrowup');
  if(joy){x=joy.dx;y=joy.dy}
  const k=Math.max(1,Math.hypot(x,y));
  return [x/k,y/k];
}
function tick(dt){
  run.time+=dt;hit=Math.max(0,hit-dt);
  const [dx,dy]=controls(),boost=keyboard.has('shift')&&run.power>2&&(dx||dy);
  const speed=boost?414:253,drag=1-Math.exp(-dt*5.2);
  vx+=(dx*speed-vx)*drag;vy+=(dy*speed-vy)*drag;
  if(run.abyss)abyss.step(dt,drag);
  else if(run.level>=1&&run.x>1380&&run.x<1690)vy+=Math.sin(clock*.7+run.level)*dt*376;
  run.x=clamp(run.x+vx*dt,76,W-76);run.y=clamp(run.y+vy*dt,74,H-74);
  for(const [x,y,a,b] of shapes){
    let u=(run.x-x)/(a+50),v=(run.y-y)/(b+29),d=Math.hypot(u,v);
    if(d>=1)continue;
    run.x=x+u*(a+50)/d;run.y=y+v*(b+29)/d;
    const inbound=(vx*u+vy*v)/d;
    if(inbound<0){vx-=1.12*inbound*u/d;vy-=1.12*inbound*v/d}
    if(inbound<-280){damage(10);if(panel)return}
  }
  let drain=(run.lamp?1.12*(1-run.efficiency/100):-3.6)+(boost?4.7:0);
  if(run.abyss)drain-=abyss.turbine(dx,dy);
  let nearest=Infinity,atVent=false;target=null;
  for(const o of objects){
    if(gone(o))continue;
    const d=dist(run,o);
    if(o.type==='mine'){
      if(d<(run.lamp?105:45)){damage(15+run.level*2);if(panel)return}
      continue;
    }
    if(o.type==='vent'){if(d<156){drain-=16;atVent=true}continue}
    const limit=o.type==='animal'?(225+o.w*.31)*(1+run.range/100):run.abyss?abyss.reach(o):153;
    if(d<limit&&(d<nearest||o.type==='star')){
      target=o;
      nearest=o.type==='star'?0:d;
    }
  }
  $('powerMeter').classList.toggle('charging',drain<0&&run.power<100);
  if(atVent&&!run.atVent&&run.power<99)toast('Bubble vent · Recharging the lantern',1.8);
  run.atVent=atVent;
  run.power=clamp(run.power-dt*drain,0,100);
  if(run.lamp&&run.power<=0){run.lamp=false;lock=null;toast('Power low. Dynamo recharging in darkness.')}
  if(lock){
    if(dist(lock,run)>(225+lock.w*.31)*(1+run.range/100)+40){lock=null;toast('Signal lost. Approach again.')}
    else{charge+=dt;if(charge>=1.55){const o=lock;lock=null;scanDone(o);return}}
  }
  if(lock){angle=Math.atan2(lock.y-run.y,lock.x-run.x)}
  else if(mouse){angle=Math.atan2(mouse.y/scale+cy-run.y,mouse.x/scale+cx-run.x)}
  else if(dx||dy)angle=Math.atan2(dy,dx);
  if(Math.abs(Math.cos(angle))>.02)facing=Math.sign(Math.cos(angle));
  if(Math.floor(run.time*5)!==Math.floor((run.time-dt)*5)){
    explore(run.lamp?485:266);updateHud();
  }
  if(run.mark&&dist(run,run.mark)<85)run.mark=null;
  camera();saveIn-=dt;if(saveIn<=0)save();
  if(run.abyss)abyss.afterTick();
}
function interact(){
  if(lock){lock=null;return}
  if(run.abyss&&abyss.interact(target))return;
  if(!target)return toast('Move closer to wildlife, a buoy or a signal to interact.');
  const o=target;
  if(o.type==='record')return recordPage();
  if(o.type==='exit')return collected()?departure():toast('Recover this cavern’s gold log buoy first.');
  if(o.type==='echo'){run.echoes.push(o.i);save();return echoPage(o.i)}
  if(o.type==='kit'){
    run.taken.push(o.id);run.patches++;run.power=Math.min(100,run.power+16);target=null;save();note(550);return toast('Green case  ·  +1 patch and 16 power');
  }
  if(run.scans.includes(o.i))return scanDone(o);
  if(run.power<6)return toast('Scanning needs 6 power. Switch off the lantern to recharge.');
  run.lamp=true;run.power-=4;lock=o;charge=0;note(456,.9);
}


function ring(c,x,y,r,color,w=1,start=0,end=tau){
  c.beginPath();c.arc(x,y,r,start,end);c.lineWidth=w;c.strokeStyle=color;c.stroke();
}
function drawObject(c,o){
  const k=color[o.type],t=still?0:clock;
  c.save();c.translate(o.x,o.y);c.lineJoin='round';
  art.glow(c,0,0,o.type==='exit'?160:78,k,.25+.07*Math.sin(t*2));
  if(o.type==='mine'){
    const r=run.lamp?105:45;
    c.setLineDash([5,8]);ring(c,0,0,r,k+'8c',1.8);c.setLineDash([]);
    for(let i=0;i<14;i++){
      c.rotate(tau/14);art.polygon(c,[[-7,-17],[0,-39-6*Math.sin(t*2+i)],[7,-17]],'#a23e56',k,1.3);
    }
    art.ellipse(c,0,0,24,24,'#691a39');ring(c,0,0,22,k,3);
    art.ellipse(c,0,0,10,10,k);
  }else if(o.type==='exit'){
    for(let i=0;i<4;i++){
      c.rotate(.15*Math.sin(i+t));ring(c,0,0,72+i*12,k+'af',2,t*.25+i,t*.25+i+4.9);
    }
    c.rotate(-.15*[0,1,2,3].reduce((s,i)=>s+Math.sin(i+t),0));
    for(let i=-1;i<2;i++)art.polygon(c,[[-30,i*19-9],[0,i*19+8],[30,i*19-9]],null,k,4);
  }else if(o.type==='vent'){
    for(let i=0;i<12;i++){
      let m=(i*.123+t*.33)%1;
      ring(c,Math.sin(i*4+m*4)*47,60-145*m,3+i%5,k+'b7',2);
    }
    art.polygon(c,[[-40,40],[-24,-10],[24,-10],[40,40]],'#154b5b',k,3);art.ellipse(c,0,-10,25,9,k);
  }else{
    c.translate(0,Math.sin(t*1.7)*6);
    if(o.type==='record'){
      c.strokeStyle=k;c.lineWidth=2;c.beginPath();c.moveTo(0,16);c.bezierCurveTo(-10,65,21,59,3,111);c.stroke();
      art.ellipse(c,0,110,12,5,'#152c35');art.ellipse(c,0,0,34,34,'#0b3341');ring(c,0,0,34,k,3);
      c.fillStyle='#ffdf96';c.fillRect(-12,-19,24,38);c.fillStyle='#74473b';c.fillRect(-14,-13,28,5);c.fillRect(-14,8,28,5);
      ring(c,0,-47,6,k,3);art.glow(c,0,-47,35,k,.65);
    }else if(o.type==='echo'){
      c.rotate(Math.PI/4);c.fillStyle='#3d3567';c.fillRect(-19,-19,38,38);c.strokeStyle=k;c.lineWidth=3;c.strokeRect(-19,-19,38,38);
      ring(c,0,0,11,k,3);ring(c,0,0,4,k,2);
    }else{
      c.fillStyle='#154138';c.fillRect(-28,-20,56,40);c.strokeStyle=k;c.lineWidth=3;c.strokeRect(-28,-20,56,40);
      c.fillStyle=k;c.fillRect(-3,-13,6,26);c.fillRect(-13,-3,26,6);
    }
  }
  c.restore();
}
function draw(dt){
  const c=water,g=glass,t=still?0:clock;
  c.clearRect(0,0,width,height);g.clearRect(0,0,width,height);
  const pos=home?ship:run,w=home?ship.w:134;
  const x=pos.x,y=pos.y+Math.sin(t*1.45)*(home?6:2);
  if(home)angle=mouse?clamp(Math.atan2(mouse.y-y,Math.max(28,mouse.x-x)),-.85,.85):-.19+.052*Math.sin(t*.8);
  const a=angle,tilt=home?-.07+Math.sin(t)*.018:clamp(vy*.00069,-.21,.21);
  const lit=home||run.lamp;
  const tx=x+facing*w*.467,ty=y+w*(.022+tilt*.46);
  sub.style.transform=`translate(${x}px,${y}px) rotate(${tilt*facing}rad) scaleX(${facing}) translate(-50%,-50%)`;
  c.save();g.save();
  for(const z of [c,g]){z.scale(scale,scale);z.translate(-cx,-cy)}
  if(!home){
    if(run.abyss)abyss.drawWorld(c);
    for(const o of objects){
      if(o.type==='animal'||gone(o)||run.abyss&&abyss.customArt(o))continue;
      drawObject(c,o);
    }
    if(!run.abyss&&run.level>=1)for(let i=0;i<80;i++){
      const ux=1380+i*129%312,uy=(i*317+500+Math.sin(t*.7+run.level-1.6)*100+H)%H;
      art.polygon(c,[[ux,uy],[ux+4,uy+Math.sin(t*.7+run.level)*28]],null,'#95fff56b',1.5);
    }
  }
  if(lit){
    art.glow(c,x,y,w*1.4,'#abd7c3',.095);
    art.beam(c,tx,ty,a,home?w*1.86:565,home?w*.55:170);
  }
  for(const o of [...plants,...objects]){
    if(!o.el)continue;
    if(o.type==='animal'){
      o.x=o.ax+Math.sin(t*.41+o.i)*(home?6:o.i===0?18:60);
      o.y=o.ay+Math.sin(t*.92+o.i)*(home?9:35);
      o.el.style.transform=`translate(${o.x-o.w*.5}px,${o.y-o.h*.5}px)`;
      o.el.classList.toggle('charted',!home&&run.scans.includes(o.i));
      art.glow(c,o.x,o.y-o.h*.16,o.w*.72,'#51e9db',home?.24:.12);
    }
    const distance=Math.hypot(o.x-tx,o.y-ty);
    const on=lit&&distance<(home?w*2.15:600)&&Math.cos(Math.atan2(o.y-ty,o.x-tx)-a)>.89;
    o.el.classList.toggle('lit',on||o===lock);
  }
  for(let i=0;i<23;i++){
    const u=(i*.147+t*.217)%1;
    let bx=x-facing*w*(.41+u*.88),by=y+w*(.06-u*u*.52+Math.sin(i*12+u*5)*.064);
    g.globalAlpha=(1-u)*.8;ring(g,bx,by,w*(.005+(i%6)*.003), '#c1f7f5',.9);
  }
  g.globalAlpha=1;
  if(pulse&&!run?.abyss){
    pulse.age+=dt;const r=pulse.age*(home?320:535);g.globalAlpha=Math.max(0,1-pulse.age/1.82);
    ring(g,pulse.x,pulse.y,r,'#79fff0',2);ring(g,pulse.x,pulse.y,r*.95,'#79fff06b',1);g.globalAlpha=1;
    if(pulse.age>1.82)pulse=null;
  }
  if(!home){
    if(!run.lamp){
      const light=run.abyss?abyss.light():0;
      const fog=g.createRadialGradient(x,y,60,x,y,460+320*light);
      fog.addColorStop(0,'#000f200e');fog.addColorStop(1,'rgba(0,8,24,'+(.69-.56*light)+')');
      g.fillStyle=fog;g.fillRect(cx,cy,width/scale,height/scale);
    }
    if(run.abyss)abyss.drawGlass(g);
    if(lock||target){
      const o=lock||target;
      ring(g,o.x,o.y,55,'#fff2caba',1.8);
      if(lock)ring(g,o.x,o.y,56,'#9bffdb',6,-Math.PI/2,charge/1.55*tau-Math.PI/2);
    }
    const o=run.mark||currentGoal(),dir=Math.atan2(o.y-y,o.x-x);
    if(dist(o,run)>176){
      g.save();g.translate(x,y);g.rotate(dir);g.translate(101,0);
      art.polygon(g,[[0,-7],[17,0],[0,7],[4,0]],run.mark?'#c5a1ff':'#ffce75','#201f2a',1);g.restore();
    }
    $('hurt').style.opacity=Math.max(0,(hit-1)*1.3);
  }
  c.restore();g.restore();
  for(const [u,v,z,f] of dust){
    const dx=((u+t*.004*z+1)%1)*width,dy=((v-t*.018*f%1+1)%1)*height;
    g.globalAlpha=.18+Math.sin(t*1.5+f*72)*.13+z*.44;
    art.ellipse(g,dx,dy,.7+z*1.5,.7+z*1.5,f>.8?'#ffd88e':'#acfff5');
  }
  g.globalAlpha=1;
}
function updateHud(){
  for(const s of ['hull','power']){
    const el=$(s+'Meter');el.querySelector('output').textContent=Math.ceil(run[s]);el.querySelector('b').style.width=run[s]+'%';
    el.classList.toggle('critical',run[s]<20);
  }
  $('kits').textContent='Patch ×'+run.patches;
  if(run.abyss)abyss.hud();
  else{
    $('metres').textContent=Math.round(36+run.level*205+run.y*.104);
    $('region').textContent=story.records[run.level].location;
    $('progress').textContent=`Log buoys  ${run.flags.length} / 5`;
    $('objective').textContent=collected()?(run.level===4?'Reach the wheel':'Find the descent'):'Find the gold buoy';
  }
  q('[data-do=lamp]').classList.toggle('active',run.lamp);
  q('[data-do=lamp]').setAttribute('aria-pressed',String(run.lamp));
  const o=lock||target;$('action').hidden=!o;
  if(o){
    const label=run.abyss?null:{animal:lock?'Scanning…':run.scans.includes(o.i)?fauna.species[o.i].name:'Scan wildlife',kit:'Collect supplies',exit:!collected()?'Log buoy required':run.level===4?'Reach the wheel':'Descend',echo:'Listen to echo',record:'Recover log buoy'};
    $('action').innerHTML='<kbd>E</kbd>'+(run.abyss?abyss.prompt(o):label[o.type]);
  }
  const c=$('radar').getContext('2d');c.clearRect(0,0,280,280);art.ellipse(c,140,140,137,137,'#041e2ae6');
  ring(c,140,140,137,'#b39962',3);
  for(const r of [45,85,123])ring(c,140,140,r,'#7bd4c23b',1.7);
  for(let i=0;i<40;i++){
    const a=i/40*tau;
    art.polygon(c,[[140+Math.cos(a)*125,140+Math.sin(a)*125],[140+Math.cos(a)*132,140+Math.sin(a)*132]],null,'#c7c89388',2);
  }
  for(const p of objects){
    if(gone(p)||!known(p)||dist(p,run)>760)continue;
    art.ellipse(c,140+(p.x-run.x)*.15,140+(p.y-run.y)*.15,6,6,color[p.type]);
  }
  if(run.abyss)abyss.scope(c);
  const goal=run.mark||currentGoal();
  if(!goal)return;
  const a=Math.atan2(goal.y-run.y,goal.x-run.x);
  c.save();c.translate(140,140);c.rotate(a);art.polygon(c,[[104,-9],[124,0],[104,9]],run.mark?'#ceafff':'#ffd072');c.restore();
  art.ellipse(c,140,140,7,7,'#fff4d8');
}


const btn=(action,label,cls='outline')=>`<button class="${cls}" data-do="${action}">${label}</button>`;
const row=(...items)=>`<div class="row">${items.join('')}</div>`;
const choice=(doThis,title,text)=>btn(doThis,`${title}${text?`<small>${text}</small>`:''}`,'choice');
const prose=s=>`<p class="prose">${s}</p>`;
const lockedPanels=['wreck','end','refit'];
function haltInput(){keyboard.clear();joy=null;mouse=null;$('steer').hidden=true}
function closeSheet(refresh=true){
  panel='';anim++;$('veil').hidden=true;$('sheet').innerHTML='';$('view').inert=false;$('hud').inert=false;
  $('title').inert=false;$('trials').inert=false;$('helm').inert=false;haltInput();
  if(!home&&refresh)updateHud();
}
function sheet(id,eyebrow,title,body,wide=false){
  haltInput();panel=id;anim++;$('veil').hidden=false;
  for(const name of ['hud','title','helm','view','trials'])$(name).inert=true;
  const s=$('sheet');s.className=wide?'wide':'';
  s.innerHTML=`${lockedPanels.includes(id)?'':btn('close','<svg aria-hidden="true"><use href="#i-close"/></svg>','round close')}<span class="eyebrow">${eyebrow}</span><h2 id="heading">${title}</h2>${body}`;
  s.querySelector('.close')?.setAttribute('aria-label','Close');
  s.scrollTop=0;s.focus({preventScroll:true});
}
function trials(){
  const entries=[
    ['fieldbook','The Kestrel Fieldbook','Examine five living specimens under a movable lens.'],
    ['lab1','Salvage Bell','Swing a magnetic bell between mines and hoist a haul of lost relics.'],
    ['lab2','Tidekeeper','Balance a harbor’s need for light against the migrating shoals.'],
    ['lab3','Prism Reef','Reflect and split beams to open the sleeping flowers.'],
    ['lab4','Cavern Architect','Draw a new reef, set the currents and take a test dive.'],
    ['pressure','Pressure Works','Keep four watches in the engine room. Patch leaks and balance steam pressure.'],
    ['shoal','Shoal Shepherd','Lead five shoals past drifting urchins with a lantern.']
  ];
  sheet('trials','From the chart room','Sea trials','<div class="trials">'+entries.map(([path,name,desc])=>
    `<a href="extras/${path}/index.html">${name} ↗<small>${desc}</small></a>`).join('')+'</div>');
}
function manual(){
  if(run?.abyss)return abyss.manual();
  sheet('manual','Pilot’s handbook','Field manual',prose(story.intro)+`
  <dl><dt>Steer</dt><dd>WASD or arrows. Drag anywhere to steer from your touch point. Hold Shift to boost. Move the pointer to aim.</dd>
  <dt>Gold needle</dt><dd>Follow it to the log buoy, then the descent ring. E or Scan operates nearby objects. Glide around reefs. Boosting into rock hurts the hull.</dd>
  <dt>L · Lantern</dt><dd>Switch off to recharge and slip past red stingers. Their reach shrinks in darkness. Bubble vents refill power.</dd>
  <dt>Space · Sonar</dt><dd>Spend 7 power to chart a wide area. M opens the chart. Set a violet waypoint by tapping the map.</dd>
    <dt>E · Scan</dt><dd>Scan wildlife at close range. Stay near for two seconds. Echo a creature’s call to earn a gift. Collect violet echoes for clues.</dd>
  <dt>R · Repair</dt><dd>Use a patch for 38 hull. Green supply cases hold another patch and power.</dd>
  <dt>J · Logbook</dt><dd>Read discoveries. Esc pauses. Progress saves on this device when browser storage is available.</dd></dl>
  <p class="fine"><a href="extras/fieldbook/index.html">Open the illustrated fieldbook ↗</a></p>`+
  row(btn('close',home?'Back to title':'Return to dive','primary')),true);
}
function pause(){
  if(run.abyss)return abyss.pause();
  save();sheet('pause','Expedition suspended','Dive paused',`<p>${story.records[run.level].location} · ${run.flags.length} of 5 records</p>
  <div class="choices">${btn('close','Resume dive','primary')}${btn('manual','Field manual')}${btn('log','Expedition log')}${btn('abyss','Switch to Blackwater')}${btn('home','Save and return to title')}${btn('reset','Restart voyage')}</div>
  <p class="fine">${storage?'Progress saved locally.':'Storage unavailable. Progress lasts until this page closes.'}</p>`);
}
function logbook(tab='records'){
  if(run.abyss)return abyss.journal();
  const tabs=['records','wildlife','echoes'];
  let content='';
  if(tab==='records'){
    content=prose(story.intro)+story.records.map((r,i)=>{
      const c=r.choices.find(a=>run.flags.includes(a.flag));
      return c?`<details><summary>${i+1} · ${r.title}</summary>${prose(r.text)}<p class="fine">${c.label} · ${c.consequence}</p></details>`:`<p class="fine">0${i+1} · Unrecovered</p>`;
    }).join('');
  }else if(tab==='wildlife'){
    content=run.scans.map(i=>`<details><summary>${fauna.species[i].name}${run.bond.includes(i)?' ✧':''}</summary>${plate(i)}${prose(fauna.species[i].note)}</details>`).join('')||'<p>Approach a creature and scan it to make your first field plate.</p>';
  }else content=run.echoes.map(i=>`<details><summary>${story.echoes[i].title}</summary>${prose(story.echoes[i].text)}</details>`).join('')||'<p>Listen at violet diamonds to gather traces of the expedition.</p>';
  sheet('log','Kestrel · Expedition log','Logbook',`<div class="tabs">${tabs.map((name,i)=>btn('log-'+name,['Records','Wildlife','Echoes'][i]+' '+[run.flags.length,run.scans.length,run.echoes.length][i]+'/'+[5,8,8][i],name===tab?'on':'')).join('')}</div>${content}<p class="fine">Scan range +${run.range}% · Hull protection ${run.shield}% · Lantern savings ${run.efficiency}%</p>`+row(btn('close','Back to dive')),true);
}
function chart(){
  const name=run.abyss?'Blackwater':'Cavern 0'+(run.level+1);
  sheet('chart',`${name} · ${Math.round(run.cells.length/364*100)}% surveyed`,run.abyss?'The Nocturne Trench':story.records[run.level].location,
    `<canvas id="chartMap" width="1040" height="560" aria-label="Explored cavern map"></canvas>
    <p class="fine">Gold · objective &nbsp; Mint · wildlife &nbsp; Violet · ${run.abyss?'cylinder or star':'echo'} &nbsp; Red · stinger &nbsp; Green · supply case<br>Tap to set a waypoint. Sonar reveals more water.</p>`+
    row(btn('clear-mark','Clear waypoint'),btn('close','Back to dive','primary')),true);
  const el=$('chartMap'),c=el.getContext('2d');c.scale(1/3,1/3);c.fillStyle='#061521';c.fillRect(0,0,W,H);
  for(const n of run.cells){
    c.fillStyle='#123d4c';c.fillRect(n%26*120,Math.floor(n/26)*120,118,118);
  }
  for(const [x,y,a,b] of shapes)art.ellipse(c,x,y,a,b,'#081f2b');
  if(run.abyss)abyss.chartInk(c);
  for(const o of objects)if(known(o)&&!gone(o)){
    art.ellipse(c,o.x,o.y,24,24,color[o.type]);if(o===currentGoal())ring(c,o.x,o.y,44,color[o.type],6);
  }
  art.ellipse(c,run.x,run.y,29,29,'#fff5cd');ring(c,run.x,run.y,48,'#fff5cd',5);
  if(run.mark)ring(c,run.mark.x,run.mark.y,55,'#ceafff',10);
  el.onclick=e=>{
    const rect=el.getBoundingClientRect();
    run.mark={x:(e.clientX-rect.left)/rect.width*W,y:(e.clientY-rect.top)/rect.height*H};save();closeSheet();toast('Follow the violet needle to your waypoint.');
  };
}
function recordPage(){
  const r=story.records[run.level];
  sheet('record',`Kestrel  ·  Record 0${run.level+1} of 05`,r.title,prose(r.text)+`<div class="choices">${r.choices.map((c,i)=>choice('decide-'+i,c.label,c.consequence)).join('')}</div>`);
}
function decide(i){
  if(collected())return;
  const ch=story.records[run.level].choices[i];
  for(const [k,v] of Object.entries(ch.effect))run[k]=clamp(run[k]+v,0,100);
  run.flags.push(ch.flag);run.mark=null;target=null;save();closeSheet();note(523);note(784,.5,.04,.16);toast('Log recovered. Follow the needle to the gold ring.');
}
function echoPage(i){
  const e=story.echoes[i];target=null;note(659,1.3);
  sheet('echo',`Echo ${run.echoes.length} of 8`,e.title,prose(e.text)+row(btn('close','Log the echo','primary')));
}
function plate(i){return `<div class="specimen lit">${fauna.creature(i,'journal')}</div>`}
const gifts=['+25 power','+12% scan range','1 repair patch','8% hull protection','+20 hull','10% lantern savings','+30 power','+25 hull and 1 patch'];
function scanDone(o){
  const i=o.i;
  if(!run.scans.includes(i)){run.scans.push(i);save();note(523);note(659,.7,.045,.15)}
  if(run.abyss)return abyss.specimen(i);
  const s=fauna.species[i];
  sheet('animal',`Wildlife · ${run.scans.length} of 8`,s.name,plate(i)+prose(s.note)+
    (run.bond.includes(i)?'<p class="fine">Call learned · '+gifts[i]+'</p>':choice('sing-'+i,'Answer its call','Repeat its light pattern to receive '+gifts[i]))+row(btn('close','Back to dive')));
}
let song=null;
function sing(i){
  const seq=art.random(run.seed+i*234);
  song={i,pattern:Array.from({length:3+(run.abyss?i:Math.floor(i/3))},()=>Math.floor(seq()*3)),n:0,listening:true};
  if(run.abyss&&song.pattern.every(n=>n===song.pattern[0]))song.pattern[1]=(song.pattern[0]+1)%3;
  sheet('sing','Call and response',run.abyss?abyss.names[i]:fauna.species[i].name,(run.abyss?abyss.plate(i):plate(i))+`<p id="songText">Watch which keys light up, then repeat the call.</p><div class="notes">${[0,1,2].map(n=>btn('tone-'+n,['Ⅰ','Ⅱ','Ⅲ'][n],'tone')).join('')}</div>`+row(btn('sing-'+i,'Replay call'),btn('close','Leave')));
  if(run.abyss)abyss.callPanel(i);
  const id=anim;
  function play(n){
    if(id!==anim)return;
    if(n===song.pattern.length){
      song.listening=false;$('songText').textContent='Your turn. Tap the keys or press 1, 2, 3.';return;
    }
    lightKey(song.pattern[n]);setTimeout(()=>play(n+1),760);
  }
  setTimeout(()=>play(0),800);
}
function lightKey(n){
  const key=q(`[data-do="tone-${n}"]`);key.classList.add('on');note([293.66,392,493.88][n],.6,.09);
  if(run.abyss)abyss.strike(n);
  setTimeout(()=>key.classList.remove('on'),460);
}
function tone(n){
  if(panel!=='sing'||song.listening)return;
  lightKey(n);
  if(song.pattern[song.n]!==n){song.n=0;$('songText').textContent='A different note. Start again or replay the call.';return}
  song.n++;$('songText').textContent='✧ '.repeat(song.n)+'· '.repeat(song.pattern.length-song.n);
  if(song.n===song.pattern.length){
    const i=song.i;run.bond.push(i);
    if(run.abyss)return abyss.award(i);
    const gift=[{power:25},{range:12},{patches:1},{shield:8},{hull:20},{efficiency:10},{power:30},{hull:25,patches:1}][i];
    for(const [k,v] of Object.entries(gift))run[k]=Math.min(100,run[k]+v);
    save();closeSheet();toast('Call answered  ·  '+gifts[i]);pulse={x:run.x,y:run.y,age:0};note(784,1,.05,.22);
  }
}
function departure(){
  if(run.level===4){
    const s=story.finale(run.flags,run.scans.length,run.echoes.length);
    sheet('finale','Kestrel · At the wheel',s.title,prose(s.text)+`<div class="choices">${s.choices.map((ch,i)=>choice('finish-'+i,ch.label)).join('')}</div>`);return;
  }
  const left=objects.filter(o=>o.type==='animal'&&!run.scans.includes(o.i)||o.type==='echo'&&!gone(o)).length;
  sheet('descend','One-way passage','Descend to '+story.records[run.level+1].location+'?',
    `<p>${left?`${left} unrecorded discoveries remain here.`:'All wildlife and echoes logged here.'} The current will carry you beyond this cavern. Your turbine restores 25 power on the way down.</p>`+row(btn('close','Keep exploring'),btn('descend','Descend','primary')));
}
function descend(){
  run.maps.push(run.cells.length);run.level++;run.x=295;run.y=740;run.seen=[];run.taken=[];run.cells=[];run.mark=null;
  run.power=Math.min(100,run.power+25);closeSheet(false);loadCave();
}
function wreck(){
  sheet('wreck','A line from the surface','Hull breached',prose('A tug catches your emergency cable. The crew can seal your hull and tow you to the cavern mouth. Your discoveries are safe.')+row(btn('tow','Accept tow','primary')));
}
function endingPage(){
  const end=run.ending;
  const mapped=Math.round((run.maps.reduce((n,x)=>n+x,0)+run.cells.length)/1820*100);
  sheet('end','Voyage complete · Five logs recovered',end.endingTitle,prose(end.endingText)+
    `<p class="fine">${mapped}% of the Sound charted · ${Math.ceil(run.hull)} hull remaining</p>`+
    `<p class="fine">${run.scans.length}/8 species · ${run.echoes.length}/8 echoes · ${run.bond.length} calls learned · ${run.tows} tows · ${Math.floor(run.time/60)}m ${Math.floor(run.time%60)}s</p>`+
    row(btn('home','Title screen'),btn('reset','New voyage','primary')),true);
}
function action(cmd){
  const [op,n]=cmd.split('-'),i=Number(n);
  if(op==='abyss')return abyss.action(n);
  if(op==='begin')return start(saved?JSON.parse(JSON.stringify(saved)):fresh());
  if(op==='sound')return toggleSound();
  if(op==='full'){
    const p=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.();
    if(p)p.catch(()=>toast('Full screen unavailable.'));return;
  }
  if(op==='manual')return manual();
  if(op==='trials')return trials();
  if(op==='close'){
    if(panel==='reset'&&run?.ending)return endingPage();
    if(!lockedPanels.includes(panel))closeSheet();return;
  }
  if(op==='reset')return sheet('reset','Start over','Replace this voyage?',`<p>Your current progress will be replaced with a fresh map and a new set of calls.</p>`+row(btn('cancel','Keep voyage'),btn('restart','Start over','primary')));
  if(op==='cancel')return run?.ending?endingPage():closeSheet();
  if(op==='restart')return start(fresh());
  if(home)return;
  switch(op){
    case 'log':return logbook(n);
    case 'chart':return chart();
    case 'clear':run.mark=null;save();return closeSheet();
    case 'pause':return pause();
    case 'lamp':run.lamp=!run.lamp;lock=null;updateHud();note(run.lamp?480:220);break;
    case 'sonar':return sonar();
    case 'patch':return repair();
    case 'scan':return interact();
    case 'home':save();return returnHome();
    case 'decide':return decide(i);
    case 'descend':return descend();
    case 'sing':return sing(i);
    case 'tone':return tone(i);
    case 'finish':run.ending=story.finale(run.flags,run.scans.length,run.echoes.length).choices[i];save();return endingPage();
    case 'tow':if(run.abyss)return abyss.tow();run.tows++;run.x=295;run.y=740;run.hull=75;run.power=75;closeSheet(false);return loadCave();
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');
  if(b){b.blur();action(b.dataset.do)}
  else if(e.target===$('veil'))action('close');
});
document.addEventListener('keydown',e=>{
  const key=e.key.toLowerCase();if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(panel){
    if(key==='escape'||key==='m'&&panel==='chart'||key==='j'&&panel==='log')action('close');
    if(panel==='sing'&&'123'.includes(key)&&!e.repeat)tone(Number(key)-1);
    return;
  }
  if(home){
    if(key==='enter'&&document.activeElement.tagName!=='BUTTON')action('begin');return;
  }
  if(key===' '&&document.activeElement.tagName==='BUTTON')return;
  const command={e:'scan',' ':'sonar',l:'lamp',f:'lamp',r:'patch',m:'chart',j:'log',escape:'pause',p:'pause'}[key];
  if(command){e.preventDefault();if(!e.repeat)action(command);return}
  if(['w','a','s','d','arrowright','arrowleft','arrowup','arrowdown','shift'].includes(key)){
    e.preventDefault();keyboard.add(key);mouse=null;
  }
});
document.addEventListener('keyup',e=>keyboard.delete(e.key.toLowerCase()));
const view=$('view');
view.addEventListener('pointerdown',e=>{
  if(panel||joy)return;
  if(home){pulse={x:e.clientX,y:e.clientY,age:0};note(600,.7);return}
  view.setPointerCapture(e.pointerId);mouse=null;
  joy={x:e.clientX,y:e.clientY,id:e.pointerId,dx:0,dy:0};
  $('steer').hidden=false;$('steer').style.left=joy.x+'px';$('steer').style.top=joy.y+'px';
  $('steer').firstChild.style.transform='none';
});
view.addEventListener('pointermove',e=>{
  if(panel)return;
  if(joy&&joy.id===e.pointerId){
    const x=e.clientX-joy.x,y=e.clientY-joy.y,k=Math.max(36,Math.hypot(x,y));
    joy.dx=x/k;joy.dy=y/k;$('steer').firstChild.style.transform=`translate(${joy.dx*30}px,${joy.dy*30}px)`;
  }else if(!joy)mouse={x:e.clientX,y:e.clientY};
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(type,e=>{
  if(joy?.id===e.pointerId){joy=null;$('steer').hidden=true}
});
window.addEventListener('blur',()=>{haltInput();if(!home&&!panel)pause()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){haltInput();if(!home&&!panel)pause();else save()}
  stamp=performance.now();
});
window.addEventListener('pagehide',save);
window.addEventListener('pageshow',e=>{
  if(e.persisted){stamp=performance.now();size()}
});
window.addEventListener('resize',size);
document.addEventListener('fullscreenchange',()=>q('[data-do=full] use').setAttribute('href',document.fullscreenElement?'#i-shrink':'#i-full'));
if(!document.fullscreenEnabled)q('[data-do=full]').hidden=true;
function frame(now){
  const dt=Math.max(0,Math.min(.05,(now-stamp)/1000));
  requestAnimationFrame(frame);
  if(now-stamp<(home?32:15))return;
  stamp=now;
  notice-=dt;if(notice<=0)$('toast').style.opacity=0;
  if(panel)return;
  clock+=dt;banner-=dt;if(banner<=0)$('announcement').style.opacity=0;
  if(!home)tick(dt);
  draw(dt);
}
returnHome();
requestAnimationFrame(frame);


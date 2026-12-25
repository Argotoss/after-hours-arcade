'use strict';
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas');
let c=canvas.getContext('2d');
c.scale(2,2);
const ink='#103f37',cream='#fff6d8',gold='#ffd145',colors=['#ff7390','#ffb22d','#ba96ff'],pi=Math.PI;
let state='ready',paused=false,sound=true,audioCtx,ball,age=0,score=0,counts=[0,0,0],visited=0,time=0;
let sparks=[],trail=[],flights=0,bonuses=0,stuck=0,lastX=0,lastY=0;
const held=[new Set(),new Set()],angles=[.39,.39],flowers=[[95,248,0],[192,208,1],[289,248,2],[192,313,1],[116,384,0],[268,384,2]].map(([x,y,i])=>({x,y,i,t:-1}));
const rails=[[28,178,28,490],[28,490,108,563],[356,178,356,490],[356,490,276,563],[59,430,121,512],[325,430,263,512]];
for(let i=0;i<32;i++){
 let a=i*pi/32,b=(i+1)*pi/32;
 rails.push([192-164*Math.cos(a),178-144*Math.sin(a),192-164*Math.cos(b),178-144*Math.sin(b)]);
}
function tone(f,d=.12){if(!sound||!audioCtx)return;let a=audioCtx,o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.setValueAtTime(.055,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+d);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d)}
function wake(){if(sound&&window.AudioContext){audioCtx??=new AudioContext();if(audioCtx.state==='suspended')audioCtx.resume()}}
function update(){
 $('score').textContent=String(score).padStart(5,'0');
 $('count').textContent=counts.reduce((a,b)=>a+b)+' / 9';
 $('meters').innerHTML=colors.map((col,i)=>'<span><b style="color:'+col+'">✿</b>'+[0,1,2].map(n=>'<i style="background:'+(n<counts[i]?col:'#eadfbd')+'"></i>').join('')+'</span>').join('');
 $('launch').hidden=state!=='ready'||paused;
 $('hint').textContent=paused?'Paused':state==='won'?'All trees pollinated!':'Hit each color 3 times';
}
function ready(){state='ready';visited=0;trail=[];stuck=0;
 $('bonus').textContent='✦  All 3 colors in one flight  +500';ball={x:379,y:551,vx:0,vy:0};update()}
function launch(){wake();if(paused||state==='won')return resume();if(state!=='ready')return;state='launch';age=0;flights++;tone(490,.25);update()}
function overlay(){
 document.querySelector('.veil').hidden=false;
 $('heading').textContent=paused?'Paused':'Orchard in bloom!';
 $('summary').textContent=paused?'Flip with ← and → or tap either half of the orchard.':'All three trees pollinated! '+score+' points in '+flights+(flights===1?' flight':' flights')+' · '+bonuses+' rainbow '+(bonuses===1?'bonus':'bonuses');
 $('resume').textContent=paused?'Resume':'Play again';
 update();
}
function resume(){
 document.querySelector('.veil').hidden=true;
 if(paused){paused=false;update()}else if(state==='won'){score=0;counts=[0,0,0];flights=bonuses=0;sparks=[];ready();launch()}
}
function pause(){if(state==='won')return;if(paused)return resume();paused=true;held.forEach(h=>h.clear());overlay()}
$('pause').onclick=pause;$('resume').onclick=resume;$('launch').onclick=launch;
$('sound').onclick=()=>{sound=!sound;$('waves').setAttribute('d',sound?'M16 8Q20 12 16 16M19 5Q26 12 19 19':'M16 9l6 6M22 9l-6 6');$('sound').setAttribute('aria-label',sound?'Mute sounds':'Enable sounds');if(sound){wake();tone(660)}};
function press(i,key){if(paused||state==='won')return;held[i].add(key);tone(175,.08)}
function release(key){held.forEach(h=>h.delete(key))}
for(let [i,el] of [$('left'),$('right'),canvas].entries()){
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);if(i===2&&state==='ready')return launch();press(i===2?+(e.clientX>el.getBoundingClientRect().left+el.clientWidth/2):i,e.pointerId)};
 el.onpointerup=el.onlostpointercapture=el.onpointercancel=e=>release(e.pointerId);
}
onkeydown=e=>{
 let k=e.code;
 if(!['KeyA','KeyD','ArrowLeft','ArrowRight','Space','KeyP','Escape','Enter'].includes(k))return;
 if(k==='Enter'&&document.activeElement.tagName==='BUTTON')return;
 e.preventDefault();if(e.repeat)return;
 if(k==='Escape'||k==='KeyP')pause();else if(k==='Space'||k==='Enter')launch();else press(+(k==='KeyD'||k==='ArrowRight'),k)
};
onkeyup=e=>release(e.code);
onblur=()=>{held.forEach(h=>h.clear());if(!paused&&['launch','play'].includes(state))pause()};
function hit(f){
 f.t=time;let i=f.i;
 burst(f.x,f.y,colors[i],counts[i]<3?'+100':'+25',10);
 if(counts[i]<3)burst(96+96*i+25*(counts[i]-1),i===1?101:144,colors[i],counts[i]===2?'Bloom!':'',9);
 score+=counts[i]<3?100:25;counts[i]=Math.min(3,counts[i]+1);
 if(visited!==7&&(visited|1<<i)===7){score+=500;bonuses++;burst(192,463,gold,'+500',18);$('bonus').textContent='✦  Rainbow flight!  +500'}
 visited|=1<<i;tone([523,659,784][i],.38);
 if(counts.every(n=>n===3)){state='won';overlay();[660,784,1047].forEach((n,j)=>setTimeout(()=>tone(n,.6),120*(j+1)))}
 update();
}
function bat(i){let s=1-2*i,a=angles[i],x=i?276:108;return[x,563,x+s*73*Math.cos(a),563+73*Math.sin(a)]}
function collide(x,y,X,Y,r,bounce,angular=0){
 let b=ball,u=X-x,v=Y-y,t=Math.max(0,Math.min(1,((b.x-x)*u+(b.y-y)*v)/(u*u+v*v||1)));
 let dx=b.x-x-u*t,dy=b.y-y-v*t,d=Math.hypot(dx,dy);
 if(d>=r+11||!d)return false;
 dx/=d;dy/=d;b.x+=dx*(r+11-d);b.y+=dy*(r+11-d);
 let vn=b.vx*dx+b.vy*dy,relative=vn-angular*t*(u*dy-v*dx);
 if(relative<0){let force=-(1+bounce)*relative;b.vx+=dx*force;b.vy+=dy*force;return [dx,dy]}
}
function tick(dt){
 time+=dt;age+=dt;
 if((state==='play'||state==='launch')&&(!trail.length||time-trail[trail.length-1].t>.012))trail.push({x:ball.x,y:ball.y,t:time});
 if(trail.length&&trail[0].t<time-.17)trail.shift();
 let speeds=angles.map((a,i)=>{angles[i]=held[i].size?Math.max(-.55,a-13*dt):Math.min(.39,a+8*dt);return (angles[i]-a)/dt});
 if(state==='ready'||state==='won')return;
 let b=ball;
 if(state==='launch'){
  if(age<.4)b.y=551-930*age;
  else{let a=Math.min(1,(age-.4)/.36)*pi/2;b.x=226+153*Math.cos(a);b.y=179-112*Math.sin(a)}
  if(age>=.76){state='play';b.vx=-350+Math.random()*65;b.vy=30}
  return
 }
 b.vy+=830*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
 for(let j=0;j<rails.length;j++)collide(...rails[j],j===4||j===5?9:5,.78);
 for(let i=0;i<2;i++){
  let n=collide(...bat(i),10,.47,speeds[i]*(1-2*i));
  if(n&&speeds[i]<0&&n[1]<0){b.vy=Math.min(b.vy,-690);b.vx+=(1-2*i)*90}
 }
 for(let f of flowers){
  let n=collide(f.x,f.y,f.x,f.y,26,.76);
  if(n&&time-f.t>.16){
   let dot=b.vx*n[0]+b.vy*n[1],push=Math.max(0,395-dot);
   b.vx+=n[0]*push+(Math.random()-.5)*90;b.vy+=n[1]*push;hit(f)
  }
 }
 let scale=Math.min(1,930/Math.hypot(b.vx,b.vy));b.vx*=scale;b.vy*=scale;
 if(Math.hypot(lastX-b.x,lastY-b.y)<16)stuck+=dt;
 else{lastX=b.x;lastY=b.y;stuck=0}
 if(stuck>1.15){b.vy=-480;b.vx=b.x>192?-175:175;stuck=0;burst(b.x,b.y,cream,'Buzz!',6)}
 if(b.y>640){tone(165,.4);$('launch').innerHTML='Relaunch <kbd>Space</kbd>';ready()}
}
function burst(x,y,col,msg,n){
 if(msg)sparks.push({x,y:y-30,col:cream,t:time,msg});
 for(let j=0;j<n;j++){
  let a=j*2*pi/n,v=65+Math.random()*160;
  sparks.push({x,y,col:j%3===0?cream:col,t:time,vx:Math.cos(a)*v,vy:Math.sin(a)*v-50})
 }
}
function path(fill,stroke=ink,w=3){if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}}
function oval(x,y,r,h,fill,edge=ink,w=3,a=0){c.beginPath();c.ellipse(x,y,r,h,a,0,2*pi);path(fill,edge,w)}
function line(x,y,X,Y,col,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);path(null,col,w)}
function label(str,x,y,size,color=ink){c.fillStyle=color;c.textAlign='center';c.font='900 '+size+'px Trebuchet MS, sans-serif';c.fillText(str,x,y)}
ready();
let last=performance.now();
function frame(now){
 let dt=Math.min(.04,(now-last)/1000);last=now;
 if(!paused){while(dt>0){let h=Math.min(dt,1/240);tick(h);dt-=h}}
 ['left','right'].forEach((id,i)=>$(id).classList.toggle('down',!!held[i].size));
 draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
function shape(d,fill,edge=ink,width=2){
 let p=new Path2D(d);
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p)}
}
function at(x,y,a,s,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
function leaf(x,y,a,s,col,detail=true){
 at(x,y,a,s,()=>{
 shape('M0 0Q-7-17 19-25Q25-4 0 0Z',col,ink,2.2);
 if(detail)shape('M0 0Q6-12 13-16',null,ink,1.8)
 })
}
function star(x,y,r,col=cream){
 at(x,y,0,r/10,()=>shape('M0-12Q2-2 10 0Q2 2 0 12Q-2 2-10 0Q-2-2 0-12',col,null))
}
function screw(x,y,r=6){
 oval(x,y+1,r+1,r+1,ink,null);oval(x,y,r,r,'#ffd978',ink,1.6);
 line(x-r*.5,y+r*.4,x+r*.5,y-r*.4,ink,1.6)
}
function daisy(x,y,r,color=cream){
 for(let j=0;j<5;j++){let a=j*1.257;oval(x+r*Math.cos(a),y+r*Math.sin(a),r*.85,r*.67,color,null,0,a)}
 oval(x,y,r*.64,r*.64,'#ffb326',null)
}
function grove(i){
 let x=96+i*96,y=i===1?101:144;
 at(x,y,0,1,()=>{
  shape('M-16 60Q-6 55-7 32L-27 8L-19 4L-1 22L19 0L28 5L7 34Q7 56 18 60Z','#bd6e3c',ink,3);
  line(-1,34,-2,53,'#f2ab5c',3);
  let canopy='M-43 25C-66 15-55-12-43-14C-42-34-24-41-14-36C-5-54 21-48 26-31C48-34 51-16 48-10C69 8 46 36 29 30Q17 44 2 34Q-11 45-25 30Q-36 35-43 25Z';
  shape(canopy,['#32865a','#277655','#358755'][i],ink,3);
  shape('M-51-4Q-48-13-41-13Q-38-39-13-34C-2-51 18-46 25-28Q47-30 47-9Q34-18 25-10Q8-18-8-7Q-26-20-32-8Q-45-11-51-4Z','#72ba69',null);
  for(let [X,Y,a] of [[-34,-18,-.3],[-21,-20,.8],[5,-29,-1.7],[29,-13,.5],[-5,24,.4],[39,13,1.2],[-38,16,-.6]]){
   oval(X,Y,6,2.8,'#a5cf74',null,0,a)
  }
  daisy(-40,-5,2.8);daisy(34,-17,2.6);daisy(13,20,2.4);
  for(let n=0;n<3;n++){
   let X=(n-1)*25,Y=n===1?-12:6;
   oval(X,Y+1,12,12,ink,null);oval(X,Y,10,10,'#20513d',colors[i],2);
   oval(X,Y,3.8,3.8,colors[i],null);
  }
 })
}
function fruit(i,n){
 let x=96+96*i+(n-1)*25,y=(i===1?101:144)+(n===1?-12:6);
 at(x,y,0,1,()=>{
  line(0,-6,2,-14,ink,3);
  oval(5,-13,5,2.8,'#bdda66',ink,1.4,-.45);
  shape('M0-9C12-15 17 2 7 11Q4 14 0 12Q-6 15-10 7C-17-8-7-13 0-9',colors[i],cream,2);
  oval(-5,-4,2.7,3.6,cream,null,0,.52)
 })
}
function plate(){
 let main=c,base=document.createElement('canvas');base.width=840;base.height=1332;
 c=base.getContext('2d');c.scale(2,2);c.lineCap='round';c.lineJoin='round';
 let outer='M6 203C6-57 414-57 414 203V601Q414 659 356 659H64Q6 659 6 601Z';
 let inner='M24 190C24-21 396-21 396 190V597Q396 637 354 637H65Q24 637 24 597Z';
 shape(outer,'#d47738',ink,8);
 shape('M11 202C11-50 409-50 409 202V601Q409 650 356 650H64Q11 650 11 601Z','#fcbd55','#ffdf8a',3);
 shape(inner,'#fff3b9',ink,13);shape(inner,'#a8e6e3','#fff1b1',4);
 c.save();c.clip(new Path2D(inner));
 let wash=c.createLinearGradient(0,40,0,540);
 [[0,'#7ad4db'],[.28,'#fff6ca'],[.35,'#d7e8a4'],[.62,'#ade0b1'],[1,'#6bc39f']].forEach(([n,col])=>wash.addColorStop(n,col));
 c.fillStyle=wash;c.fillRect(0,0,420,666);
 for(let i=0;i<17;i++){
  at(198,151,(i-8)*.21,1,()=>shape('M0 0L-8-155H8Z','#ffffe04d',null))
 }
 shape('M20 124Q48 88 71 106Q77 74 119 92Q123 76 139 80L187 135L273 99Q283 67 310 98Q337 94 339 122Q378 118 396 139V175H20Z','#fffdf0',null);
 shape('M-10 199Q68 101 225 168Q317 101 445 144V220H-10Z','#92c779',null);
 shape('M0 205Q166 117 289 187Q380 140 429 160V251Q322 206 217 201Q113 187 0 261Z','#63ad78',null);
 for(let i=0;i<22;i++){
  let x=30+i*16,y=200+Math.abs(190-x)*.12;
  line(x,y,x,y-22,'#fff1c1',7);line(x-8,y-10,x+8,y-10,'#fff1c1',4)
 }
 for(let i of [0,2,1])grove(i);
 shape('M12 231Q108 182 192 196Q321 185 360 232V280Q230 193 196 218Q106 181 12 256Z','#bada84',null);
 let seed=93;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
 for(let i=0;i<113;i++){
  let x=33+rnd()*320,y=201+rnd()*340;
  line(x-2,y,x+2,y,'#38765b33',1.8);line(x,y-4,x+4,y-4,'#fffee348',1.6);
 }
 for(let [x,y] of [[60,215],[83,307],[45,380],[85,410],[325,211],[309,301],[338,385],[297,406],[145,239],[236,237],[154,525],[229,525],[166,369],[217,372]]){
  daisy(x,y,3.2);daisy(x+8,y+7,2.2,'#ffde87')
 }
 c.setLineDash([4,8]);c.beginPath();c.moveTo(44,366);c.bezierCurveTo(25,243,216,301,174,362);c.bezierCurveTo(138,422,238,445,232,354);c.bezierCurveTo(222,248,335,327,339,254);path(null,'#fffbd9b5',2.4);c.setLineDash([]);
 for(let x of [25,359]){
  at(x,391,0,1,()=>{
   if(x===359)c.scale(-1,1);
   for(let [y,a] of [[-116,.2],[-96,.7],[-34,-.5],[-12,.4],[47,.4],[66,.7]])leaf(2,y,a,.83,'#58a758')
  })
 }
 shape('M23 493L142 602Q192 629 242 602L356 493V645H23Z','#206451',ink,5);
 shape('M28 531L130 624H42Q22 614 28 531M354 531L252 624H339Q359 611 354 531','#368065',gold,2);
 for(let x of [55,329]){
  at(x,600,0,1,()=>{if(x>192)c.scale(-1,1);leaf(9,7,.65,.95,'#a0c85e');leaf(-8,-5,-.87,.88,'#8dc265');daisy(0,0,8,'#fff4cb')})
 }
 for(let j=0;j<4;j++){
  let p=rails[j];line(...p,ink,14);line(...p,'#ed9842',8);line(p[0],p[1]-1,p[2],p[3]-1,'#ffea97',4)
 }
 for(let i=0;i<2;i++){
  at(i?325:59,430,0,1,()=>{
   if(i)c.scale(-1,1);
   shape('M-8 0Q-7-16 7-7L70 78Q76 95 59 92L-3 44Q-12 38-8 0Z','#f3be52',ink,4);
   shape('M0 4L52 76L6 40Q-2 31 0 4Z','#34735e',ink,2);
   line(6,0,64,78,cream,3);
   screw(1,1,4.6);screw(61,81,4.6);
   for(let n=0;n<3;n++)oval(11+n*11,36+n*9,3.2,3.2,cream,null)
  })
 }
 shape('M356 179Q372 180 396 160V641H356Z','#21634e',ink,3);
 line(362,186,362,638,'#ffedaa',3);line(391,176,391,620,'#75b492',2);
 for(let y=200;y<496;y+=20)oval(377,y,2,2,'#9cc894',null);
 for(let i=0;i<10;i++)line(368,575+i*5,386,579+i*5,'#ffd477',4);
 line(367,627,386,627,ink,13);line(367,626,386,626,'#ea7950',8);
 c.restore();
 for(let i=0;i<19;i++){
  let a=i*pi/18;let x=210-195*Math.cos(a),y=202-185*Math.sin(a);
  if(i%6===0)screw(x,y,4.7);else oval(x,y,3,3,cream,'#aa6629',1)
 }
 for(let [x,y] of [[15,465],[405,465],[29,630],[391,630],[210,647]])screw(x,y,4.5);
 for(let y=255;y<430;y+=38)for(let x of [15,405])star(x,y,4,cream);
 c=main;return base
}
function flower(f){
 const col=colors[f.i],dt=time-f.t,done=counts[f.i]===3;
 at(f.x,f.y,Math.sin(time*1.7+f.x)*.036,1+.17*Math.sin(Math.min(1,dt*4)*pi),()=>{
  oval(0,7,32,31,'#32694655',null);
  oval(0,3,31,31,'#c46730',ink,3);oval(0,0,31,30,'#ffe384',ink,2.4);
  for(let i=0;i<8;i++){
   at(0,0,i*pi/4,1,()=>{
    shape('M-6-6C-11-18-13-31 0-32C13-32 11-17 6-6Z',col,ink,2.3);
    shape('M-6-23Q-6-29 1-28',null,'#ffffffaa',2.2);
    line(0,-14,0,-20,'#fffada77',3)
   })
  }
  oval(0,2,15,15,ink,null);oval(0,0,15,15,cream,ink,2.4);
  oval(0,0,11.3,11.3,done?'#398559':'#ffb934',null);
  if(done)shape('M-5 0L-1 4L6-4',null,cream,3.8);
  else{
   oval(-4,-2,1.9,2.7,ink,null);oval(4,-2,1.9,2.7,ink,null);
   shape('M-3 3Q0 6 3 3',null,ink,1.8);
  }
  if(dt<.38){c.globalAlpha=1-dt/.38;oval(0,0,35+dt*47,35+dt*47,null,cream,4)}
 })
}
function drawBat(i){
 let [x,y,X,Y]=bat(i);
 at(x,y,(1-2*i)*angles[i],1,()=>{
  if(i)c.scale(-1,1);
  let d='M0-13L73-8C85-7 85 8 73 9L0 14C-19 14-19-13 0-13Z';
  c.translate(0,5);shape(d,'#a13e25',ink,3.5);c.translate(0,-5);
  shape(d,'#ff6946',ink,3.2);
  shape('M2-8L72-4Q78-3 73 2L5 6Z',cream,null);
  line(14,8,66,4,'#de4226',2.5);
  screw(0,0,7)
 })
}
function bee(){
 let {x,y,vx,vy}=ball;
 for(let p of trail){
  let r=Math.max(0,1-(time-p.t)/.17);
  oval(p.x,p.y,10*r,10*r,'#fff49a99',null)
 }
 at(x,y,state==='ready'?Math.sin(time*5)*.11:Math.atan2(vy,Math.abs(vx))*.37*Math.sign(vx),1,()=>{
  if(vx<0||state==='ready'||state==='launch')c.scale(-1,1);
  oval(1,6,16,11,'#194d353d',null);
  if(state==='ready'){c.globalAlpha=.6+.35*Math.sin(time*5);oval(0,-1,18,18,'#fff9b8',null);c.globalAlpha=1}
  let wing=Math.cos(time*39)*.55;
  oval(-6,-10,5.6,10.3,cream,ink,2.1,-.62+wing);
  oval(2,-11,5.4,9.3,'#f8ffed',ink,2,.56-wing);
  shape('M-9-3L-17 0L-8 5Z',ink);
  oval(0,0,13,11,'#ffcc2e',ink,2.8);
  shape('M-4-10Q-9 0-4 10',null,ink,4.7);
  oval(6,-1,2.3,2.8,ink,null);oval(6.6,-2, .8,.8,cream,null);
  oval(4,4,3,1.8,'#f47e45',null);
  oval(1,-6,2.7,1.6,'#fff2a1',null,0,-.45);
 })
}
function medallion(){
 at(192,463,0,1,()=>{
  for(let i of [-1,1]){
   c.save();c.scale(i,1);leaf(49,4,.37,.87,'#65aa58');leaf(55,8,1.32,.94,'#92c860');daisy(60,-5,4.1);c.restore();
  }
  let d='M-53-16Q0-32 53-16L49 16Q0 29-49 16Z';
  c.translate(0,3);shape(d,'#a46836',ink,3);c.translate(0,-3);shape(d,'#ffdf7b',ink,2.5);
  if(state==='ready'&&flights===0){
   label('HIT EACH',0,-2,12);label('COLOR 3×',0,12,12);
  }else{
   for(let i=0;i<3;i++){
    let on=visited&(1<<i);
    oval((i-1)*21,-6,7,7,on?colors[i]:'#885938',ink,1.7);
    if(on)star((i-1)*21,-6,4)
   }
   label(visited===7?'BONUS!':'+500',0,14,12)
  }
 })
}
const backdrop=plate();
function draw(){
 c.clearRect(0,0,420,666);c.lineCap='round';c.lineJoin='round';
 c.drawImage(backdrop,0,0,420,666);
 for(let i=0;i<3;i++)for(let n=0;n<counts[i];n++)fruit(i,n);
 for(let j=0;j<3;j++){
  let y=510-j*24;
  c.globalAlpha=state==='ready'?.67+.33*Math.sin(time*7-j):.36;
  line(371,y,377,y-7,gold,4);line(377,y-7,383,y,gold,4)
 }
 c.globalAlpha=1;
 let dy=state==='launch'?-12*Math.max(0,1-age*4):0;
 line(368,569+dy,386,569+dy,ink,13);line(368,568+dy,386,568+dy,'#ff7548',8);
 medallion();flowers.forEach(flower);
 drawBat(0);drawBat(1);
 if(state==='ready'){
  c.setLineDash([2,6]);line(173,618,211,618,'#f9d775',2);c.setLineDash([]);
 }
 for(let i=0;i<7;i++){
  let d=Math.sin(time*2.7+i*19);
  star([57,150,283,224,45,321,242][i],[303,159,338,391,398,282,140][i],3.7+d*2.4);
 }
 bee();
 sparks=sparks.filter(p=>time-p.t<(p.msg?.8:.48));
 for(let p of sparks){
  let dt=time-p.t;
  if(p.msg){
   c.globalAlpha=Math.min(1,(.8-dt)*4);c.font='900 20px Trebuchet MS, sans-serif';c.textAlign='center';c.strokeStyle=ink;c.lineWidth=5;
   c.strokeText(p.msg,p.x,p.y-48*dt);label(p.msg,p.x,p.y-48*dt,20,p.col)
  }else star(p.x+p.vx*dt,p.y+p.vy*dt+180*dt*dt,6*(1-dt/.48),p.col);
  c.globalAlpha=1;
 }
}

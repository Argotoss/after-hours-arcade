(()=>{
'use strict';
const $=id=>document.getElementById(id),board=$('board'),ctx=board.getContext('2d');
const parts={
 press:['Stamp',1,0,'Stamps the passenger, then nudges it right.'],
 belt:['Belt',1,0,'Roll one square right.'],
 fan:['Fan',2,0,'Blow two squares right, skipping the middle square.'],
 ramp:['Ramp',1,-1,'Bounce up and right.'],
 chute:['Slide',1,1,'Slip down and right.'],
 lift:['Spring',0,-1,'Launch straight up one square.'],
 heater:['Oven',1,0,'Heat the cargo and pass it right.'],
 cooler:['Frost',1,0,'Chill the cargo and pass it right.'],
 bell:['Bell',1,0,'Ring once and pass it right.']
};
parts.magnet=['Magnet',2,-1,'Pull two squares right and one up, skipping the middle column.'];
const arrows={press:'→',heater:'→',cooler:'→',bell:'→',belt:'→',fan:'⇉',ramp:'↗',chute:'↘',lift:'↑',magnet:'2↗'};
const files=window.PatentFiles,key=(x,y)=>x+','+y;
const sound=(a,n=0)=>window.PatentSound?.play(a,n);
let db={};try{db=JSON.parse(localStorage.getItem('patent-pending-v1'))||{}}catch{}
const save=()=>{try{localStorage.setItem('patent-pending-v1',JSON.stringify(db))}catch{}};
const count=()=>files.filter((f,j)=>db[j]?.best).length;
let i,f,grid,history,selected='press',run=false,won=false,failed=false,progress=0,fast=1,t=0,last=0;
let trace,step=0,ratio=0,hover=null,guide=false,sketch,flash={},stamp=0;
let mute=!!db.mute;
window.PatentSound?.mute(mute);
$('audio').textContent=mute?'Sound off':'Sound on';
function route(g){
 let x=0,y=f.start,n=0,reason='',seen=new Set(),moves=[];
 while(x<8&&y>=0&&y<5){
  const k=key(x,y);
  if(seen.has(k)){reason='Perpetual motion! Put a part directly above the spring to break the loop.';break}
  if(f.blocks.includes(k)){reason='A steel crate stopped the shipment. Use a fan or magnet to skip it.';break}
  seen.add(k);
  const a=x===0?'run':g[k]||'fall',v=parts[a]||(x?['',0,1]:['',1,0]);
  if(a===f.need[n])n++;
  const dx=v[1],dy=v[2];
  moves.push({x,y,a,n,dx,dy,k,duration:a==='fall' ? .28 : dx===2 ? .52 : dy ? .44 : .37});
  x+=dx;y+=dy;
 }
 if(!reason){
  if(y>=5)reason='Lost in the basement. Catch the falling cargo with a part below the gap.';
  else if(y<0)reason='Through the roof! Try a belt instead of climbing here.';
  else if(x>8)reason='Overshot the hopper. A fan or magnet needs two clear columns of travel.';
  else if(y!==f.end)reason='Missed OUT by '+Math.abs(y-f.end)+' row(s). Aim '+(y>f.end?'higher with a ramp.':'lower with a slide or a gap.');
  else if(n<f.need.length)reason='Delivery refused. The next missing step is '+parts[f.need[n]][0]+'. Check the order.';
 }
 return {moves,x,y,reason};
}
function load(n){
 i=n;f=files[n];db.current=n;history=[];hover=null;
 sketch=Object.fromEntries(f.sketch.split(' ').map(pair=>pair.split(':')));
 grid={...db[i]?.draft};
 if(!db[i]?.draft&&!i){grid={...sketch};delete grid['3,1']}
 $('number').textContent='APPLICATION 0'+(n+1)+' / 08';$('title').textContent=f.title;$('brief').textContent=f.brief;
 stop();pick(f.need[0]);save()
}
function stop(){
 run=won=failed=guide=false;step=ratio=progress=0;flash={};trace=route(grid);
 $('note').textContent=!i&&!grid['3,1']?'Tap the gold socket to fit a Stamp, then test the machine.':'Connect IN to OUT. Empty sockets drop cargo straight down.';
 $('run').textContent='▶ Test machine';$('next').hidden=true;$('hint').textContent='Hint';update()
}
function update(){
 $('goals').innerHTML='<small>IN THIS ORDER</small><div>'+f.need.map((a,j)=>'<span class="'+(progress>j?'done':'')+'">'+(progress>j?'✓ ':'○ ')+parts[a][0]+'</span>').join(' → ')+'</div><div class="'+(won?'done':'')+'">'+(won?'✓ ':'○ ')+'Deliver to OUT</div>';
 $('meter').textContent=Object.keys(grid).length+' PARTS  /  PAR '+f.par;
 $('status').textContent=run?'● RUNNING':won?'✓ APPROVED':failed?'× REJECTED':'● WORKBENCH';
 $('undo').disabled=!history.length;$('hint').disabled=run;
 $('cases').textContent='Files '+count()+'/8';
 $('note').className=won?'passed':failed?'failed':'';
}
function pick(a){
 selected=a;$('desc').textContent=parts[a][0]+' '+arrows[a]+'   ·   '+parts[a][3];
 for(const b of $('tray').children){b.classList.toggle('selected',b.dataset.a===a);b.setAttribute('aria-pressed',String(b.dataset.a===a))}
}
function record(){
 db[i]={...db[i],draft:{...grid}};save();
 const hint=guide;stop();guide=hint;
 if(guide){$('hint').textContent='Hide plan';$('note').textContent=f.tip}
}
function place(x,y,erase=false){
 const k=key(x,y);
 if(x<1||x>7||y<0||y>4||f.blocks.includes(k)||erase&&!grid[k])return;
 history.push({...grid});
 if(erase||grid[k]===selected){delete grid[k];sound('remove')}else{grid[k]=selected;sound('place')}
 record();flash[k]=t
}
function activate(){
 let m=trace.moves[step];progress=m.n;flash[m.k]=t;sound(m.a,step);
 $('note').textContent=m.a==='fall'?'Free fall!':m.a==='run'?'Dispatching one '+f.cargo+'…':parts[m.a][0]+' · '+parts[m.a][3];update()
}
function finish(){
 run=false;failed=!!trace.reason;won=!failed;stamp=t;
 $('run').textContent='▶ Test again';
 if(won){
  const n=Object.keys(grid).length;
  if(!db[i]?.best||db[i].best>n)db[i]={...db[i],best:n,plan:{...grid}};
  // Only count parts that the cargo actually visited when distinguishing inventions.
  const signature=trace.moves.map(m=>m.a).join('/');
  const variants=db[i].variants||(db[i].variants=[]);
  if(!variants.includes(signature)&&variants.length<99)variants.push(signature);
  save();$('note').textContent=f.result+' '+(n<=f.par?'★ At or under par!':'Best design uses '+db[i].best+' parts.')+(variants.length>1?' '+variants.length+' designs granted.':'');
  $('next').hidden=false;$('next').textContent=count()===8?'View diploma →':'Next application →';
 }else $('note').textContent=trace.reason;
 sound(won?'win':'fail');update()
}
$('run').onclick=()=>{if(run)return stop();stop();hover=null;run=true;$('run').textContent='■ Stop';activate()};
$('undo').onclick=()=>{if(history.length){grid=history.pop();record();sound('remove')}};
$('reset').onclick=()=>{history.push({...grid});grid=i?{}:{...sketch};delete grid['3,1'];guide=false;record();pick(f.need[0]);sound('page')};
$('speed').onclick=()=>{fast=fast===1?2:1;$('speed').textContent=fast+'×'};
$('audio').onclick=()=>{db.mute=mute=!mute;save();window.PatentSound?.mute(mute);$('audio').textContent=mute?'Sound off':'Sound on';sound('pick')};
$('hint').onclick=()=>{guide=!guide;$('hint').textContent=guide?'Hide plan':'Hint';$('note').textContent=guide?f.tip+' Follow the ghost parts for one possible solution.':'Build your own route. Match the steps in order.'};
function modal(html){
 $('content').innerHTML=html;if(!$('modal').open)$('modal').showModal();sound('page')
}
$('help').onclick=()=>modal('<h2>Factory manual</h2><p>Choose a part, then tap a socket or drag the part there. Tap the same part again or right-click to remove it.</p><p>Cargo starts one space right of IN. Follow each arrow. Empty sockets drop it straight down. A fan or magnet skips the next column, including steel crates.</p><p>Activate each listed part in order and land exactly on OUT. Extra actions are allowed. Par is an optional low part count. Hint reveals one design.</p><p>Use 1–9 or 0 to select parts. On the board, use arrows to move, Enter to fit, Delete to remove and Space to run.</p>');
$('cases').onclick=()=>{
 modal('<h2>Case files</h2><p>'+count()+' of 8 patents granted · '+files.reduce((sum,v,n)=>sum+(db[n]?.variants?.length||0),0)+' distinct designs</p>');
 files.forEach((v,n)=>{
  let b=document.createElement('button');b.className='file';
  b.textContent=(db[n]?.best?'✓ ':'0'+(n+1)+'  ')+v.title+(db[n]?.best?' · '+db[n].best+' parts'+(db[n].best<=v.par?' ★':''):'');
  b.onclick=()=>{load(n);$('modal').close()};$('content').append(b)
 });
 if(db[i]?.plan){
  const b=document.createElement('button');b.textContent='Restore best design for this case';b.className='file';
  b.onclick=()=>{history.push({...grid});grid={...db[i].plan};record();$('modal').close()};$('content').append(b)
 }
};
$('next').onclick=()=>{
 sound('stamp');
 if(count()===8){
  modal('<small>OFFICIALLY UNNECESSARY</small><h2>Master of Contraptions</h2><p>Eight patents granted. You have secured the future of breakfast, footwear and representative government.</p><h3>'+files.reduce((s,v,n)=>s+db[n].best,0)+' parts · '+files.filter((v,n)=>db[n].best<=v.par).length+' / 8 stars</h3><button id="review">Revisit the files</button>');
  $('review').onclick=$('cases').onclick;sound('final')
 }else {let n=(i+1)%8;while(db[n]?.best)n=(n+1)%8;load(n)}
};
$('close').onclick=()=>$('modal').close();
function draw(c,a,x,y,size,hit=0,mood='idle'){
 c.save();c.translate(x,y);c.scale(size/100,size/100);
 if(parts[a])window.PatentParts(c,a,t,hit);else window.PatentCargo(c,a,t,mood);
 c.restore()
}
function badge(x,y,s,color='#fff0c8',w=36){
 ctx.fillStyle='#102934';ctx.beginPath();ctx.roundRect(x-w/2,y-13,w,26,6);ctx.fill();
 ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 17px Arial';ctx.fillText(s,x,y+1)
}
function socket(x,y,color){
 ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.roundRect(x*100+5,y*100+5,90,90,12);ctx.stroke()
}
function pos(e){
 const r=board.getBoundingClientRect();
 return [Math.floor((e.clientX-r.left)*9/r.width),Math.floor((e.clientY-r.top)*5/r.height)]
}
const types=Object.keys(parts);
for(const [a,d] of Object.entries(parts)){
 const b=document.createElement('button');b.dataset.a=a;b.title=d[3];
 b.innerHTML='<canvas width="100" height="100"></canvas>'+d[0]+' '+arrows[a];
 b.onclick=()=>{pick(a);sound('pick')};$('tray').append(b);
 draw(b.firstChild.getContext('2d'),a,50,50,96);
 b.onpointerdown=e=>{if(e.button)return;pick(a);b.setPointerCapture(e.pointerId)};
 b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId))hover=pos(e)};
 b.onpointerup=e=>{if(b.hasPointerCapture(e.pointerId)){const [x,y]=pos(e);place(x,y);hover=null}};
 b.onpointercancel=()=>hover=null
}
board.onpointermove=e=>hover=pos(e);board.onpointerleave=()=>hover=null;
board.onclick=e=>{const [x,y]=pos(e);place(x,y);if(e.pointerType==='touch')hover=null};
board.oncontextmenu=e=>{e.preventDefault();place(...pos(e),true)};
board.onfocus=()=>{if(!hover)hover=i?[1,f.start]:[3,1]};
board.onblur=()=>hover=null;
document.addEventListener('keydown',e=>{
 if($('modal').open||e.metaKey||e.ctrlKey||e.altKey)return;
 if(/^[0-9]$/.test(e.key)){pick(types[(Number(e.key)+9)%10]);sound('pick');return}
 if(e.target!==board)return;
 let [x,y]=hover||[1,f.start];
 switch(e.key){
 case 'ArrowLeft':x--;break;case 'ArrowRight':x++;break;
 case 'ArrowDown':y++;break;case 'ArrowUp':y--;break;
 case 'Enter':place(x,y);break;case 'Delete':case 'Backspace':place(x,y,true);break;
 case ' ':$('run').click();break;default:return;
 }
 e.preventDefault();hover=[Math.max(1,Math.min(7,x)),Math.max(0,Math.min(4,y))]
});
function frame(ms){
 requestAnimationFrame(frame);
 const dt=Math.min(.08,(ms-last)/1000);last=ms;t=ms/1000;
 if(run&&!$('modal').open){
  ratio+=dt*fast/trace.moves[step].duration;
  if(ratio>=1){ratio=0;step++;if(step===trace.moves.length)finish();else activate()}
 }
 ctx.setTransform(board.width/900,0,0,board.height/500,0,0);
 window.PatentScenery(ctx,t,run);
 const portrait=$('portrait').getContext('2d');
 portrait.clearRect(0,0,160,160);
 draw(portrait,f.cargo,80,80,146,0,won?'happy':failed?'sad':run?'flying':'idle');
 ctx.save();ctx.setLineDash([6,9]);ctx.lineDashOffset=-t*22;
 ctx.strokeStyle=failed?'#ff8b67':won?'#71edc6':'#ffe796ae';ctx.lineWidth=4;
 ctx.beginPath();ctx.moveTo(50,50+100*f.start);
 for(const m of trace.moves){
  ctx.lineTo(50+100*(m.x+m.dx),50+100*(m.y+m.dy));
 }
 ctx.stroke();ctx.restore();
 for(let y=0;y<5;y++)for(let x=1;x<8;x++){
  const k=key(x,y),a=grid[k],px=100*x+50,py=100*y+50;
  if(f.blocks.includes(k)){draw(ctx,'block',px,py,98);continue}
  const lit=hover&&hover[0]===x&&hover[1]===y&&!run;
  const ghost=guide&&sketch[k]!==a?sketch[k]:!i&&k==='3,1'&&!a?'press':null;
  if(ghost||lit){
   ctx.fillStyle=lit?'#52e2c72e':'#ffce5830';ctx.fillRect(px-46,py-46,92,92);
   socket(x,y,lit?'#79f8de':'#ffd35b');
  }
  if(a){
   const h=Math.max(0,1-(t-(flash[k]??-5))/.45);
   draw(ctx,a,px,py,92+5*h,h);badge(px+29,py+32,arrows[a],h?'#ffc746':'#fff0c8',35)
  }else if(ghost||lit){
   const part=lit?selected:ghost;
   ctx.save();ctx.globalAlpha=lit ? .74 : .46+.14*Math.sin(t*5);
   draw(ctx,part,px,py,82);ctx.restore();badge(px,py+34,parts[part][0],'#ffda73',86)
  }
  if(guide&&a&&a!==sketch[k])badge(px,py,sketch[k]?parts[sketch[k]][0]:'Remove','#ff9773',90)
 }
 draw(ctx,'inlet',50,50+f.start*100,96,0,run?'flying':'idle');
 draw(ctx,'outlet',850,50+f.end*100,96,0,won?'happy':failed?'sad':'idle');
 badge(50,85+f.start*100,'IN →','#ffda73',66);
 badge(850,85+f.end*100,'OUT','#7dffdc',62);
 if(hover&&!run&&!won){
  const [hx,hy]=hover,k=key(hx,hy);
  if(hx>0&&hx<8&&hy>=0&&hy<5&&!f.blocks.includes(k)){
   const [label,dx,dy]=parts[selected],tx=hx+dx,ty=hy+dy;
   if(grid[k]===selected)badge(hx*100+50,hy*100+48,'Remove','#ffb596',84);
   else{
    const invalid=ty<0||ty>4||tx>8||f.blocks.includes(key(tx,ty))||(tx===8&&ty!==f.end);
    const tint=invalid?'#ff9572':'#82ffdb';
    const ax=hx*100+50,ay=hy*100+50;
    ctx.save();ctx.lineWidth=4;ctx.strokeStyle=tint;ctx.setLineDash([6,5]);
    ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(ax+dx*100,ay+dy*100);ctx.stroke();ctx.restore();
    if(tx<=8&&ty>=0&&ty<5)socket(tx,ty,tint);
    if(grid[k])badge(ax,ay,label,'#8ff5d7',84)
   }
  }
 }
 let x=0,y=f.start,arc=0,tilt=0;
 if(run){
  let m=trace.moves[step],r=ratio,u=m.a==='fall'?r*r:r;
  x=m.x+m.dx*u;y=m.y+m.dy*u;
  arc=Math.sin(Math.PI*r)*(m.a==='fall'?0:m.dx===2?35:m.dy?23:9);tilt=(m.dy*.34+.15)*Math.sin(Math.PI*r);
  for(let j=1;j<=6;j++){
   const s=Math.max(0,u-j*.04);
   ctx.beginPath();ctx.arc((m.x+s*m.dx)*100+50,(m.y+s*m.dy)*100+35-arc,7-j,.0,Math.PI*2);
   ctx.fillStyle='rgba(255,215,97,'+(.72-j*.1)+')';ctx.fill()
  }
 }else if(won||failed){x=trace.x;y=trace.y}
 const px=Math.min(866,50+100*x),py=Math.max(31,Math.min(469,36+100*y-arc));
 ctx.save();ctx.translate(px,py);ctx.rotate(tilt);
 ctx.shadowColor='#081f2d99';ctx.shadowBlur=6;ctx.shadowOffsetY=3;
 draw(ctx,f.cargo,0,0,run?68:64,0,won?'happy':failed?'sad':run?'flying':'idle');ctx.restore();
 if(failed)badge(px,Math.min(484,py+40),'!','#ff9475',30);
 if(won){
  const age=t-stamp;
  if(age<2.8)for(let j=0;j<68;j++){
   ctx.fillStyle=['#ffd05f','#6de9ce','#ff785a','#fff2c9'][j%4];
   ctx.fillRect(840-(j*37%451)*age,60+f.end*100-(j*83%490)*age+212*age*age,8,7)
  }
  ctx.save();ctx.translate(450,252);ctx.rotate(-.11);
  const scale=1+Math.max(0,.22-age)*2;ctx.scale(scale,scale);
  ctx.fillStyle='#fff3ce';ctx.fillRect(-157,-45,314,90);ctx.strokeStyle='#157564';ctx.lineWidth=5;ctx.strokeRect(-152,-40,304,80);
  ctx.fillStyle='#157564';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 45px Arial';ctx.fillText('GRANTED',0,2);ctx.restore()
 }
}
board.width=1350;board.height=750;
load(Number.isInteger(db.current)&&files[db.current]?db.current:0);
requestAnimationFrame(frame);
})();

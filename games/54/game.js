'use strict';
const $=id=>document.getElementById(id),world=$('world'),ctx=world.getContext('2d'),names=['Cottage','Peak','Fir','Fox','Snowman','Lantern','Snow','Moon','Hare','Owl','Reindeer','Aurora','Express'],white='#fff9e9',gold='#ffd379',blue='#19344e';
let c=ctx,t=0,level=0,earned=0,free=false,selected=-1,edits=[],running=false,scene=[],snow=false,moon=false;
function oval(x,y,r,h,col){c.beginPath();c.ellipse(x,y,r,h,0,0,7);c.fillStyle=col;c.fill()}
function box(x,y,w,h,col,r=0){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
function poly(col,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=col;c.fill()}
function grad(y,a,b,h){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function star(x,y,r,col=gold){poly(col,x,y-r,x+r*.23,y-r*.22,x+r*.8,y,x+r*.21,y+r*.2,x,y+r,x-r*.21,y+r*.2,x-r*.8,y,x-r*.21,y-r*.22)}
const sizes=[1.54,2.4,1.45,.88,1.05,.95,1,1,.82,.8,.95,3,1.2],pos=[[330,349],[241,220],[192,343],[409,406],[330,399],[225,409],[],[],[300,410],[365,224],[416,376],[330,143],[320,426]];
function add(k){let [x,y]=pos[k],n=scene.filter(o=>o.k===k).length;scene.push({k,x:n?(k===5&&n===1?415:201+((k*13+n*97)%255)):x,y:Math.min(y,406)});selected=scene.length-1}
function reset(){scene=[];snow=moon=false;edits=[];add(0);add(2);scene.push({k:2,x:465,y:323});selected=-1;refresh()}
function has(k){return scene.some(o=>o.k===k)}
const letters=[
 ['“Could you give a little fox a warm home in the snow?”',['Cottage','Fox','Snow'],()=>[has(0),has(3),snow]],
 ['“I dream of a hare high above the peaks by moonlight.”',['Peak','Hare up high','Moon'],()=>[has(1),scene.some(o=>o.k===8&&o.y<225),moon]],
 ['“Light the path on both sides of my snowman.”',['Snowman','Left lantern','Right lantern'],()=>[has(4),...[-1,1].map(d=>scene.some(o=>o.k===4&&scene.some(p=>p.k===5&&(p.x-o.x)*d>30)))]],
 ['“An owl in a fir and a fox at its feet, please!”',['Fir','Owl in tree','Fox below'],()=>[has(2),near(9,-40),near(3,53)]],
 ['“Send a reindeer flying over a cottage under the northern lights.”',['Cottage','Flying deer','Aurora'],()=>[has(0),near(10,-140,118),has(11)]]];
function near(k,dy,r=75){return scene.some(o=>o.k===(k===10?0:2)&&scene.some(p=>p.k===k&&Math.hypot(p.x-o.x,p.y-o.y-dy)<r))}
function tile(k){let a=document.createElement('canvas');a.width=164;a.height=144;c=a.getContext('2d');draw(k,82,74,1.47);c=ctx;return a}
function menu(){for(let id of ['pieces','visitors'])$(id).replaceChildren();names.forEach((name,k)=>{let b=document.createElement('button');if(k>=8+earned){b.className='locked';b.disabled=true;b.textContent='✧';b.title='Complete letter '+(k-7)}else{b.className='piece';b.append(tile(k),name);b.id='b'+k;b.onclick=()=>{if(running)return;save();if(k===6)snow=!snow;else if(k===7)moon=!moon;else add(k);refresh()}}$(k<8?'pieces':'visitors').append(b)})}
function refresh(){let l=letters[level],checks=l[2]();$('serial').textContent=free?'Open workshop':'Letter 0'+(level+1)+' / 05';$('request').textContent=free?'Make a tiny world of your own.':l[0];$('goals').innerHTML=free?'Shake to bring your scene to life.':l[1].map((s,i)=>'<span class="'+(checks[i]?'yes':'')+'">'+(checks[i]?'✓ ':'○ ')+s+'</span>').join('');$('count').textContent=earned+' / 5 visitors';$('b6').classList.toggle('on',snow);$('b7').classList.toggle('on',moon);$('hint').textContent=!free&&checks.every(Boolean)?'Ready! Shake to send your letter.':'Tap a piece to add it. Drag to move.'}
function save(){edits.push(JSON.stringify([scene,snow,moon]));if(edits.length>60)edits.shift()}
$('undo').onclick=()=>{if(!running&&edits.length){[scene,snow,moon]=JSON.parse(edits.pop());selected=-1;refresh()}}
$('clear').onclick=()=>{if(!running){save();scene=[];snow=moon=false;selected=-1;refresh()}}
for(let id of ['letters','free'])$(id).onclick=()=>{if(running)return;free=id==='free';$('letters').classList.toggle('active',!free);$('free').classList.toggle('active',free);refresh()}
function popup(title,msg,button,action,k){$('content').innerHTML='<h2>'+title+'</h2><p>'+msg+'</p>';if(k)$('content').prepend(tile(k));$('next').textContent=button;$('next').onclick=()=>{$('modal').close();if(action)action()};$('modal').showModal()}
$('help').onclick=()=>!running&&popup('The workshop','Tap a piece to add it. Drag it into place. Snow and Moon switch on or off. Use [ and ] to select, arrows to move and Delete to remove. Space shakes the globe. Match all three clues and shake your globe to welcome a visitor.','Got it')
$('shake').onclick=()=>{if(running||drag)return;started=performance.now()/1000;running=true;$('hint').textContent='✦  Snow is swirling…  ✦';setTimeout(()=>{running=false;refresh();if(free)return;if(!letters[level][2]().every(Boolean)){$('hint').textContent='Match the open circles on your letter.';return}
earned=Math.max(earned,level+1);menu();refresh();popup(level===4?'All aboard!':'Letter delivered!',names[8+level]+' joined your workshop.',level===4?'Play again':'Next letter',()=>{level=(level+1)%5;reset()},8+level)},1800)}
let drag;
function point(e){let r=world.getBoundingClientRect();return [(e.clientX-r.left)*660/r.width,(e.clientY-r.top)*590/r.height]}
world.onpointerdown=e=>{if(running)return;let [x,y]=point(e);selected=scene.findLastIndex(o=>Math.hypot(o.x-x,o.y-y)<44*sizes[o.k]);if(selected<0)return;save();let o=scene[selected];drag=[x-o.x,y-o.y];world.setPointerCapture(e.pointerId)}
world.onpointermove=e=>{if(!drag)return;let [x,y]=point(e);if(Math.hypot(x-drag[0]-330,y-drag[1]-265)<210){Object.assign(scene[selected],{x:x-drag[0],y:y-drag[1]});refresh()}}
world.onpointerup=world.onpointercancel=()=>drag=null;
let started=0;
menu();reset();requestAnimationFrame(frame);
let soundOn=true,ac;
function chime(notes){
 if(!soundOn||!window.AudioContext)return;
 try{
 ac??=new AudioContext();if(ac.state==='suspended')ac.resume();
 notes.forEach((f,i)=>{let o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+i*.11;o.frequency.value=f;g.gain.setValueAtTime(.001,a);g.gain.exponentialRampToValueAtTime(.075,a+.015);g.gain.exponentialRampToValueAtTime(.001,a+.44);o.connect(g).connect(ac.destination);o.start(a);o.stop(a+.45)})
 }catch{}
}
$('sound').onclick=()=>{soundOn=!soundOn;$('sound').textContent=soundOn?'♫':'×';$('sound').setAttribute('aria-pressed',String(soundOn));chime([660,990])}
document.addEventListener('click',e=>{if(e.target.closest('.piece'))chime([660,880]);if(e.target.closest('#shake'))chime([440,554,660,880,1108,1320])})
document.onkeydown=e=>{
 if($('modal').open||running||drag)return;
 if(e.code==='Space'&&(!e.target.closest('button')||e.target.matches('.piece'))){e.preventDefault();if(!e.repeat)$('shake').click();return}
 if(e.key==='?' )$('help').click();
 if(!scene.length)return;
 if(e.key==='['||e.key===']'||(e.key==='Enter'&&e.target===world)){selected=(selected+(e.key==='['?-1:1)+scene.length)%scene.length;world.focus();$('hint').textContent=names[scene[selected].k]+' · Arrows to move · Delete to remove';return}
 if(selected<0)return;
 let o=scene[selected],d=e.shiftKey?20:6;
 if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();save();scene.splice(selected,1);selected=-1;refresh();return}
 if(!e.key.startsWith('Arrow'))return;e.preventDefault();world.focus();
 let x=o.x+(e.key==='ArrowRight'?d:e.key==='ArrowLeft'?-d:0),y=o.y+(e.key==='ArrowDown'?d:e.key==='ArrowUp'?-d:0);
 if(Math.hypot(x-330,y-265)<212&&y<420){save();Object.assign(o,{x,y});refresh()}
}

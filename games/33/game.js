(() => {
'use strict';
const el = id => document.getElementById(id);
const label = (id, value) => { el(id).textContent = value; };
const icon = name => '<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const fmt = n => String(n).padStart(2,'0');
const clamp = (n,low,high) => Math.min(high,Math.max(low,n));
const strip = el('strip'), screen = el('screen'), scrub = el('scrub');
const props = [
  '<path d="M7 55Q17 36 42 13M14 46Q13 17 51 5Q52 16 44 24L35 25 41 28Q33 40 14 46ZM16 41L18 29M23 32L26 21M25 35L33 32M31 25L33 18"/>',
  '<path d="M5 24L17 6 46 9 52 47 15 51Z M17 6L23 19 49 18M23 19L25 50M9 33L16 32M30 25L43 24M31 31L46 30M32 37L43 36"/><circle cx="31" cy="14" r="2"/>',
  '<circle cx="14" cy="40" r="9"/><circle cx="44" cy="43" r="9"/><path d="M19 35L46 6Q43 18 32 28L21 36M39 36L12 6Q14 17 23 25L37 39"/><circle cx="29" cy="26" r="2"/>'
];
let reel=0, order=[], at=0, selected=-1, mode='order', onion=false, timer=null, images=[];
let soundOn=true, context, noise, drag=null, sceneDrag=null, round=0, hints=0, misses=0;
let frameMotion, calledHint=false, pin=[480,250], touchPin=false;
const startOrders=[[2,0,4,1,3],[3,1,4,2,0],[4,2,0,3,1]];
const gap = () => reels[reel].timing[round%reels[reel].timing.length];
const note = () => reels[reel];
const firstFrame = () => mode==='find'?1:0;
const eachFrame = fn => Array.from(strip.children).forEach(fn);
const preferReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
function texture(){
  const c=document.createElement('canvas');c.width=c.height=175;
  const g=c.getContext('2d');if(!g)return;
  const pixels=g.createImageData(175,175);
  let seed=147;
  for(let k=0;k<pixels.data.length;k+=4){
    seed=Math.imul(seed,1664525)+1013904223>>>0;
    pixels.data[k]=pixels.data[k+1]=pixels.data[k+2]=seed>>>24;
    pixels.data[k+3]=255;
  }
  g.putImageData(pixels,0,0);
  document.documentElement.style.setProperty('--grain','url('+c.toDataURL()+')');
}
function audioReady(){
  if(!soundOn)return;
  try{
    if(!context){
      const Engine=window.AudioContext||window.webkitAudioContext;if(!Engine)return;
      context=new Engine();
      noise=context.createBuffer(1,Math.floor(context.sampleRate*.07),context.sampleRate);
      const data=noise.getChannelData(0);
      for(let j=0;j<data.length;j++)data[j]=(Math.random()*2-1)*(1-j/data.length)**3;
    }
    if(context.state==='suspended')context.resume().catch(()=>{});
  }catch{context=null}
}
function click(kind='advance'){
  if(!soundOn||!context||context.state!=='running')return;
  const now=context.currentTime;
  const tick=(dt,hz,vol)=>{
    const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
    source.buffer=noise;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=1.6;
    gain.gain.value=vol;source.connect(filter).connect(gain).connect(context.destination);source.start(now+dt);
  };
  tick(0,kind==='miss'?350:1500,.22);
  if(kind==='swap'||kind==='solve')tick(.065,2350,.27);
  if(kind==='miss')tick(.09,460,.27);
  if(kind==='solve'||kind==='order'){
    const notes=kind==='solve'?[392,493.88,587.33,783.99]:[392,587.33];
    notes.forEach((f,i)=>{
      const osc=context.createOscillator(),gain=context.createGain(),t=now+.06+i*.095;
      osc.type='sine';osc.frequency.value=f;
      gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.055,t+.016);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.64);
      osc.connect(gain).connect(context.destination);osc.start(t);osc.stop(t+.66);
    });
  }
}
function message(text,error=false){
  label('feedback',text);el('feedback').classList.toggle('error',error);
  if(error&&!preferReduced&&el('feedback').animate)el('feedback').animate([
    {transform:'translateX(0)'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}
  ],{duration:225});
}
function guide(type,text){el('guide').innerHTML=icon(type)+'<span>'+text+'</span>'}
function button(text,symbol='arrow'){el('action').innerHTML='<span>'+text+'</span>'+icon(symbol)}
function progress(){
  Array.from(el('progress').querySelectorAll('li')).forEach((li,i)=>{
    const solved=i<reel||(reel===i&&mode==='done');
    li.className=solved?'solved':i===reel?'current':'';
    li.innerHTML=solved?icon('check'):fmt(i+1);
    li.setAttribute('aria-label','Reel '+(i+1)+(solved?', solved':i===reel?', current':''));
  });
}
function deal(){
  if(!round)return startOrders[reel].slice();
  let hand;
  do{
    hand=[0,1,2,3,4];
    for(let i=4;i>0;i--){const j=Math.floor(Math.random()*(i+1));[hand[i],hand[j]]=[hand[j],hand[i]]}
  }while(hand.filter((f,i)=>f===i).length>1||hand.join()===startOrders[reel].join());
  return hand;
}
function begin(){
  stop();cancelDrag();sceneDrag=null;suppressClick=false;at=0;selected=-1;mode='order';onion=false;calledHint=false;
  el('desk').dataset.mode=mode;el('seams').hidden=true;el('hint').hidden=false;
  el('marker').hidden=el('mix').hidden=el('fin').hidden=true;
  setTrace(false);
  order=deal();
  images=Array.from({length:5},(_,i)=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art(reel,i,gap())));
  label('story',note().name);
  label('caseNo',(round?'Recut No. ':'Mystery No. ')+fmt(reel+1));
  el('decoration').innerHTML='<svg viewBox="0 0 58 58" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">'+props[reel]+'</svg>';
  label('phase','01 / Restore the reel');label('task','Put the five photographs in time order.');
  message(note().clue);button('Check order');
  guide('swap',round?'New cut, different timing. Drag or tap two frames to swap.':'Drag a frame onto another, or tap two to swap.');
  progress();paintStrip();show();
}
function paintStrip(){
  strip.replaceChildren();
  order.forEach((n,i)=>{
    const b=document.createElement('button');b.type='button';b.className='frame';b.dataset.slot=i;
    b.innerHTML='<img alt="" draggable="false"><span class="frame-no">'+fmt(i+1)+'</span>';
    b.firstElementChild.src=images[n];b.title='Frame '+(i+1);
    b.addEventListener('click',e=>{if(!e.detail||!suppressClick)pick(i)});
    strip.append(b);
  });
}
function show(motion=false){
  const pair=at>0&&onion;
  const here=images[order[at]],before=images[order[Math.max(0,at-1)]];
  if(el('still').getAttribute('src')!==here)el('still').src=here;
  if(pair&&el('ghost').getAttribute('src')!==before)el('ghost').src=before;
  el('ghost').style.opacity=pair?'.45':'0';
  if(motion&&!preferReduced){
    clearTimeout(frameMotion);screen.classList.remove('turn');void screen.offsetWidth;screen.classList.add('turn');
    frameMotion=setTimeout(()=>screen.classList.remove('turn'),165);
  }
  const start=firstFrame();
  scrub.min=start;scrub.value=at;
  scrub.parentNode.style.setProperty('--progress',((at-start)/(4-start))*100+'%');
  scrub.parentNode.style.setProperty('--ticks',4-start);
  scrub.setAttribute('aria-valuetext',mode==='find'?'Between frames '+at+' and '+(at+1):'Frame '+(at+1));
  const pairName=fmt(at)+'–'+fmt(at+1);
  label('count',mode==='find'?pairName:fmt(at+1)+' / 05');
  const currentArt=order[at];
  el('still').alt=description(reel,currentArt,gap());
  screen.style.setProperty('--dust-x',String((currentArt*73+reel*23)%173)+'px');
  screen.style.setProperty('--dust-y',String((currentArt*137+reel*13)%173)+'px');
  label('stamp',mode==='find'?'GAP '+pairName:pair?fmt(at)+' + '+fmt(at+1):'FRAME '+fmt(at+1));
  el('overlay').setAttribute('aria-pressed',String(onion));
  const locked=mode==='watch'||mode==='trace';
  el('prev').disabled=locked||at===start;el('forward').disabled=locked||at===4;
  el('overlay').disabled=scrub.disabled=locked;
  const marked=mode==='done'&&at===gap()&&!onion;
  el('marker').hidden=!marked;
  el('annotation').style.display=marked?'block':'none';
  eachFrame((b,i)=>{
    b.classList.toggle('active',i===at);b.classList.toggle('selected',i===selected);
    b.classList.toggle('adjacent',i===at-1&&(mode==='find'||pair));
    b.setAttribute('aria-pressed',String(mode==='order'?i===selected:i===at));
    b.setAttribute('aria-label','Frame '+(i+1)+(i===selected?', selected for swapping':'')+'. '+description(reel,order[i],gap()));
  });
  Array.from(el('seams').children).forEach((b,i)=>{
    b.classList.toggle('chosen',i+1===at);b.setAttribute('aria-pressed',String(i+1===at));
  });
}
function seek(newPos,noise=true){
  at=clamp(newPos,firstFrame(),4);show(true);if(noise)click();
}
function stop(){
  clearInterval(timer);timer=null;
  el('play').innerHTML=icon('play');el('play').setAttribute('aria-label','Play reel');el('play').title='Play reel (Space)';
}
function play(){
  if(mode==='watch')return inspect();
  if(mode==='trace')return;
  if(timer)return stop();
  selected=-1;at=firstFrame();show(true);click();
  if(mode==='order')guide('swap','Drag a frame onto another, or tap two to swap.');
  el('play').innerHTML=icon('pause');el('play').setAttribute('aria-label','Pause reel');el('play').title='Pause reel (Space)';
  timer=setInterval(()=>{if(at===4)return stop();seek(at+1)},onion?850:600);
}
function swap(a,b){
  stop();selected=-1;calledHint=false;
  [order[a],order[b]]=[order[b],order[a]];
  strip.children[a].firstElementChild.src=images[order[a]];strip.children[b].firstElementChild.src=images[order[b]];
  strip.children[a].classList.remove('pulse');strip.children[b].classList.remove('pulse');
  if(!preferReduced&&strip.animate){
    for(const i of [a,b])strip.children[i].firstElementChild.animate([
      {transform:'scale(.94)',filter:'brightness(1.35)'},{transform:'scale(1)',filter:'brightness(1)'}
    ],{duration:230,easing:'ease-out'});
  }
  at=b;show(true);click('swap');message(ordered()?'The sequence looks right. Check your work.':note().clue);
  guide('swap','Drag a frame onto another, or tap two to swap.');
}
function ordered(){return order.every((n,i)=>n===i)}
function pick(i){
  if(mode==='watch')return;
  stop();
  if(mode==='trace')return;
  if(mode!=='order')return seek(i);
  if(selected!==-1&&selected!==i)return swap(selected,i);
  selected=selected===i?-1:i;seek(i);
  guide('swap',selected<0?'Drag a frame onto another, or tap two to swap.':'Frame '+fmt(i+1)+' selected. Tap another frame to swap.');
}
function bringFilmIntoView(){
  // Short touch screens may have scrolled down to reach the case notes.
  const box=screen.getBoundingClientRect();
  if(box.top< -4||box.bottom>window.innerHeight+4)
    screen.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
}
function screening(){
  bringFilmIntoView();
  if(preferReduced)return inspect();
  selected=-1;mode='watch';onion=false;at=0;
  el('desk').dataset.mode=mode;el('hint').hidden=true;
  label('phase','Reel restored');label('task',note().prompt);
  message('Watch the film for the missing moment.');button('Skip screening');
  guide('play','Now showing  ·  '+note().name);
  el('play').innerHTML=icon('next');el('play').title='Skip screening';
  el('play').setAttribute('aria-label','Skip screening');
  eachFrame(b=>{b.classList.remove('pulse');b.disabled=true});
  show(true);click('order');
  timer=setInterval(()=>{if(at===4)inspect();else seek(at+1)},425);
}
function inspect(){
  const watched=mode==='watch';
  stop();selected=-1;mode='find';onion=true;at=1;calledHint=false;
  el('hint').hidden=false;eachFrame(b=>b.disabled=false);
  el('desk').dataset.mode=mode;el('seams').hidden=false;eachFrame(b=>b.classList.remove('pulse'));
  if(reel===2||gap()===1)at=3;
  label('phase','02 / Find the gap');label('task',note().prompt);
  message('Choose a gap between two frames.');button('Mark gap','lens');
  guide('overlay','Drag across the picture to fade between the two frames.');
  show(true);click(watched?'swap':'order');
}
function setTrace(on){
  el('pin').hidden=el('loupe').hidden=!on;
  ['prev','forward','overlay','play','scrub'].forEach(id=>el(id).disabled=on);
  eachFrame(b=>b.disabled=on);
  screen.setAttribute('aria-label',on?'Evidence photograph. Move the lens with the arrow keys, then press Enter.':'Drag to scrub the film');
  if(on)screen.tabIndex=0;
  else screen.removeAttribute('tabindex');
}
function pinAt(x,y){
  pin=[clamp(x,0,960),clamp(y,0,500)];
  const [px,py]=pin, lens=el('loupe');
  const box=screen.getBoundingClientRect();
  const scale=box.width/960;
  const diameter=clamp(box.width*.21,84,165);
  const zoom=scale*2.35;
  const sx=px*scale,sy=py*scale;
  const left=clamp(sx,diameter/2+5,box.width-diameter/2-5);
  const top=sy>box.height/2?sy-diameter*.69:sy+diameter*.69;
  Object.assign(el('pin').style,{left:px/9.6+'%',top:py/5+'%'});
  Object.assign(lens.style,{left:left+'px',top:clamp(top,diameter/2+3,box.height-diameter/2-3)+'px',width:diameter+'px',height:diameter+'px'});
  Object.assign(lens.firstElementChild.style,{width:960*zoom+'px',height:500*zoom+'px',left:'calc(50% - '+px*zoom+'px)',top:'calc(50% - '+py*zoom+'px)'});
}
function trace(){
  bringFilmIntoView();
  mode='trace';onion=false;calledHint=false;touchPin=false;
  el('desk').dataset.mode=mode;el('seams').hidden=true;
  label('phase','03 / Pin the evidence');label('task',note().trace);
  message(note().traceGuide);button('Mark spot','lens');
  guide('lens','Tap the evidence in the picture, or move the lens with the arrow keys.');
  el('loupe').firstElementChild.src=images[order[at]];
  show(true);setTrace(true);pinAt(480,250);click('order');
  screen.focus({preventScroll:true});
}
function markSpot(){
  const r=note(), dx=(pin[0]-r.spot[0])/r.radius[0], dy=(pin[1]-r.spot[1])/r.radius[1];
  if(dx*dx+dy*dy<=1){
    setTrace(false);solved();return;
  }
  misses++;click('miss');message(r.traceHint,true);
  el('pin').classList.remove('miss');void el('pin').offsetWidth;el('pin').classList.add('miss');
}
function solved(){
  mode='done';onion=false;selected=-1;el('desk').dataset.mode=mode;
  el('seams').hidden=true;el('hint').hidden=true;
  el('annotation').innerHTML=note().annotation;
  const [x,y,w]=note().spot;
  Object.assign(el('marker').style,{left:x/9.6+'%',top:y/5+'%',width:w+'%'});
  const last=reel===2;el('fin').hidden=!last;
  label('phase',last?'All three cases closed':'Case closed • '+fmt(at)+'–'+fmt(at+1));
  label('task',reels[reel].answer);message(note().detail);
  button(last?'Play again':'Next reel',last?'restart':'arrow');
  guide('check',last?'Three mysteries solved  ·  '+hints+' hint'+(hints===1?'':'s')+' used  ·  '+misses+' missed call'+(misses===1?'':'s')+'.':'Evidence found between frames '+fmt(at)+' and '+fmt(at+1)+'.');
  show(true);progress();click('solve');
}
function act(){
  stop();
  if(mode==='done'){
    if(reel===2){reel=0;round++;misses=hints=0}else reel++;
    begin();bringFilmIntoView();click('swap');return;
  }
  if(mode==='watch')return inspect();
  if(mode==='order'&&ordered())return screening();
  if(mode==='find'&&at===gap())return reel===0?solved():trace();
  if(mode==='trace')return markSpot();
  misses++;click('miss');
  if(mode==='order'){
    const n=order.filter((f,i)=>f===i).length;
    selected=-1;show();
    guide('swap','Drag a frame onto another, or tap two to swap.');
    message(n+' of 5 in place. '+note().clue,true);
  }else message('That change happened '+(at<gap()?'later.':'earlier.')+' Compare another gap.',true);
}
function hint(){
  stop();hints++;click('swap');
  if(mode==='order'){
    guide('swap','Drag a frame onto another, or tap two to swap.');
    const a=order.findIndex((f,i)=>f!==i);
    if(a<0)return message('All five are in place. Check the order.');
    const b=order.indexOf(a);selected=-1;at=b;show();
    eachFrame((s,i)=>{s.classList.remove('pulse');void s.offsetWidth;if(i===a||i===b)s.classList.add('pulse')});
    message('Swap frames '+fmt(a+1)+' and '+fmt(b+1)+' to fix the next slot.');
  }else if(mode==='trace'){
    if(calledHint){pinAt(...note().spot);message('The lens is on the evidence. Mark the spot.')}
    else{calledHint=true;message(note().traceHint)}
  }else if(mode==='find'){
    if(calledHint){at=gap();onion=true;show();message('Look between '+fmt(at)+' and '+fmt(at+1)+'.')}
    else{calledHint=true;message(note().evidence)}
  }
}
function toggle(){
  if(mode==='trace'||mode==='watch')return;
  stop();onion=!onion;if(!at&&onion)at=1;show();click('swap');
  if(mode!=='done')guide(onion?'overlay':mode==='order'?'swap':'lens',onion?'Drag across the picture to fade between the two frames.':mode==='order'?'Drag a frame onto another, or tap two to swap.':'Tap a gap or scrub to the first frame after the change.');
}
let suppressClick=false;
function cancelDrag(){
  if(!drag)return;
  drag.proxy?.remove();
  eachFrame(b=>b.classList.remove('dragging','target'));drag=null;
}
function slotAt(x,y){
  const b=document.elementFromPoint(x,y)?.closest('.frame');
  return b&&strip.contains(b)?Number(b.dataset.slot):-1;
}
strip.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  suppressClick=false;
  if(mode!=='order')return;
  const b=e.target.closest('.frame');if(!b)return;
  stop();drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:Number(b.dataset.slot),button:b};
  b.setPointerCapture(e.pointerId);
});
strip.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const x=e.clientX,y=e.clientY;
  if(!drag.proxy){
    if(Math.hypot(x-drag.x,y-drag.y)<7)return;
    const clone=drag.button.firstElementChild.cloneNode();clone.className='float-frame';
    clone.style.width=drag.button.offsetWidth+'px';document.body.append(clone);drag.proxy=clone;
    drag.button.classList.add('dragging');suppressClick=true;click();
  }
  drag.proxy.style.left=x+'px';drag.proxy.style.top=y+'px';
  const slot=slotAt(x,y);eachFrame((b,i)=>b.classList.toggle('target',slot===i&&i!==drag.a));
});
strip.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const a=drag.a,b=slotAt(e.clientX,e.clientY),moved=!!drag.proxy;
  cancelDrag();if(moved&&b>=0&&b!==a)swap(a,b);
});
strip.addEventListener('pointercancel',cancelDrag);
function inspectPicture(e){
  const box=screen.getBoundingClientRect();
  const fraction=clamp((e.clientX-box.left)/box.width,0,1);
  if(mode==='trace'){pinAt(fraction*960,(e.clientY-box.top)/box.height*500);return}
  if(sceneDrag?.fade){
    el('ghost').style.opacity=1-fraction;el('mix').hidden=false;
    label('mix',fmt(at)+'   '+Math.round(100*fraction)+'%   '+fmt(at+1));
  }else{
    const p=Math.round(firstFrame()+(4-firstFrame())*fraction);
    if(p!==at)seek(p);
  }
}
screen.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  if(mode==='watch')return;
  stop();touchPin=mode==='trace';screen.setPointerCapture(e.pointerId);sceneDrag={id:e.pointerId,fade:onion&&at>0};inspectPicture(e);
});
screen.addEventListener('pointermove',e=>{
  if((sceneDrag&&sceneDrag.id===e.pointerId)||(mode==='trace'&&e.pointerType==='mouse'))inspectPicture(e);
});
function releasePicture(){if(sceneDrag){sceneDrag=null;el('mix').hidden=true;show()}}
screen.addEventListener('pointerup',e=>{
  if(sceneDrag?.id!==e.pointerId)return;
  if(mode==='trace'&&touchPin){inspectPicture(e);sceneDrag=null;touchPin=false;markSpot()}
  else releasePicture();
});
screen.addEventListener('pointercancel',releasePicture);
window.addEventListener('resize',()=>{if(mode==='trace')pinAt(...pin)});
el('play').onclick=play;el('overlay').onclick=toggle;
el('prev').onclick=()=>{stop();seek(at-1)};el('forward').onclick=()=>{stop();seek(at+1)};
scrub.oninput=()=>{stop();seek(Number(scrub.value))};
el('restart').onclick=()=>{begin();bringFilmIntoView();click('swap')};
el('action').onclick=act;el('hint').onclick=hint;
el('sound').onclick=()=>{
  soundOn=!soundOn;
  el('sound').innerHTML=icon(soundOn?'sound':'muted');
  el('sound').title=(soundOn?'Mute':'Enable')+' sound effects';
  el('sound').setAttribute('aria-label',el('sound').title);
  if(soundOn){audioReady();click('swap')}
};
for(let i=1;i<=4;i++){
  const b=document.createElement('button');b.className='seam';b.style.left=(i*20)+'%';
  b.innerHTML='<span>↔</span>';b.setAttribute('aria-label','Gap between frames '+i+' and '+(i+1));
  b.onclick=()=>{stop();seek(i)};el('seams').append(b);
}
document.addEventListener('pointerdown',audioReady,{capture:true});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||drag)return;
  audioReady();
  if(mode==='watch'){
    if(e.key==='Escape'||((e.code==='Space'||e.key==='Enter')&&e.target.tagName!=='BUTTON')){
      e.preventDefault();if(!e.repeat)inspect();
    }
    return;
  }
  if(mode==='trace'){
    const step=e.shiftKey?9:32;
    const offsets={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};
    if(offsets[e.key]){
      e.preventDefault();const [x,y]=offsets[e.key];pinAt(pin[0]+x,pin[1]+y);screen.focus({preventScroll:true});
    }else if((e.key==='Enter'||e.code==='Space')&&e.target.tagName!=='BUTTON'){
      e.preventDefault();if(!e.repeat)markSpot();
    }else if(e.key.toLowerCase()==='h'&&!e.repeat)hint();
    return;
  }
  if(e.key==='Escape'){selected=-1;stop();show();if(mode==='order')guide('swap','Drag a frame onto another, or tap two to swap.');return}
  if(e.target===scrub&&(e.key.startsWith('Arrow')||e.key==='Home'||e.key==='End'))return;
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)play()}
  else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();stop();seek(at+(e.key==='ArrowRight'?1:-1))}
  else if(e.key.toLowerCase()==='o'&&!e.repeat)toggle();
  else if(e.key.toLowerCase()==='h'&&mode!=='done'&&!e.repeat)hint();
  else if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)act()}
  else if(/^[1-5]$/.test(e.key)&&!e.repeat)pick(Number(e.key)-1);
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(mode==='watch')inspect();else stop();cancelDrag();releasePicture()}});
window.addEventListener('blur',()=>{cancelDrag();releasePicture()});
texture();begin();
})();

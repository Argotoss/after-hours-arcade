(() => {
'use strict';
const $ = id => document.getElementById(id);
const scenes = [
  ['The Cosmic Web','Cosmic web','10²⁵ m','1 billion light-years','Galaxies trace long threads around vast, dark hollows. Follow a single knot of light.',[86,12],[-189,-116],'Search the threads above and to the left of the largest knot.'],
  ['The Milky Way','Milky Way','10²¹ m','100,000 light-years','From Earth, a pale ribbon across the night sky. From here, a spiral of hundreds of billions of stars.',[175,-57],[-213,43],'Look left of the bright heart, just below the dark dust lane.'],
  ['The Solar System','Solar System','10¹³ m','60 astronomical units','From one side of Neptune’s orbit to the other, sunlight takes a little over eight hours.',[105,-35],[-217,-90],'Look just above the rings of the sixth planet.'],
  ['Planet Earth','Earth','10⁷ m','12,742 kilometers','A thin veil of air holds every breath ever taken. Night is falling over a harbor on the coast.',[84,20],[-110,-99],'Search for a fleck of sunlight in the northwest.'],
  ['Port Aurora','Port Aurora','10⁴ m','10 kilometers','The harbor lights have come on. High above the water, someone is looking up.',[80,-39],[-125,109],'Look for a spark in the rippled reflection, left of center.'],
  ['A Stargazer','Stargazer','10⁰ m','1.7 meters','A hand reaches up to cover a distant star. Let’s follow the light that touches the skin.',window.stargazerPoints.target,window.stargazerPoints.glint,window.stargazerPoints.hint],
  ['A Living Cell','Skin cell','10⁻⁵ m','20 micrometers','Under the surface of the skin, a tiny room is busy making the materials of a new layer.',[51,-14],[-111,-77],'Find the golden passenger near the upper left of the cell.'],
  ['The Double Helix','DNA','10⁻⁹ m','2 nanometers wide','Inside the nucleus, a ladder twists. Four chemical letters spell out instructions for a body.',[57,-37],[-59,98],'Follow the lower turn of the helix toward the left.'],
  ['A Carbon Atom','Carbon atom','10⁻¹⁰ m','140 picometers','The glow maps where electrons might be found. The nucleus is enlarged so you can see inside.',[4,-3],[119,87],'Search the lower right edge of the electron cloud.'],
  ['A Proton','Proton','10⁻¹⁵ m','1.7 femtometers','Three valence quarks in a restless sea of quarks and gluons. The swirling threads are an artist’s analogy.',null,[-120,-92],'Between the threads, at about ten o’clock.']
].map(([title,short,mag,size,desc,target,glint,hint]) => ({title,short,mag,size,desc,target,glint,hint}));
const drawings = [
  '<path d="M5 5L12 10L20 5L19 17L10 20L4 13Z M4 13L12 10L19 17M10 20L12 10"/><circle cx="5" cy="5" r="2"/><circle cx="12" cy="10" r="2.5"/><circle cx="19" cy="17" r="2"/>',
  '<path d="M3 16C-1 6 18 2 17 10C16 16 6 16 9 11C11 8 15 10 14 12M21 8C25 18 6 22 7 14"/>',
  '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="11" ry="5.6" transform="rotate(-32 12 12)"/><circle cx="19" cy="5" r="2" fill="currentColor"/>',
  '<circle cx="12" cy="12" r="9.5"/><path d="M3 10L8 12L10 16L10 21M7 4L9 8L14 7L13 3M21 11L16 10L14 14L18 17"/>',
  '<path d="M2 20H22M4 20V10H9M9 20V5H15V20M15 12H20V20M12 5V2M12 9V10M12 13V14"/>',
  '<circle cx="12" cy="4.3" r="2.3"/><path d="M5 10L12 8.5L19 10M12 9V14L8 22M12 14L16 22"/>',
  '<path d="M7 3C14 0 23 7 21 15S7 24 4 17S2 6 7 3Z"/><circle cx="13" cy="11" r="3.7"/><path d="M7 14L9 17M7 9L8 8"/>',
  '<path d="M5 2C5 12 19 12 19 22M19 2C19 12 5 12 5 22M6 5H18M8 8H16M8 16H16M6 19H18"/>',
  '<ellipse cx="12" cy="12" rx="11" ry="4.3" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="4.3" transform="rotate(-45 12 12)"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
  '<circle cx="12" cy="12" r="9.5" stroke-dasharray="2 3"/><circle cx="12" cy="8" r="2.4"/><circle cx="8" cy="15" r="2.4"/><circle cx="16" cy="15" r="2.4"/>'
];
const glyph = i => '<svg viewBox="0 0 24 24" aria-hidden="true">'+drawings[i]+'</svg>';
const svg = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const pad = n => String(n).padStart(2,'0');
const storageKey='everything.v1';
const panel=$('panel'), canvas=$('world'), ctx=canvas.getContext('2d',{alpha:false});
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=t=>(t=clamp(t),t*t*(3-2*t));
const levelOK=i=>Number.isInteger(i)&&i>=0&&i<scenes.length;
let relay=null;
let level=1, found=new Set(), stored=true, enabled=false;
try {
  const saved=JSON.parse(localStorage.getItem(storageKey));
  if (saved && levelOK(saved.level) && Array.isArray(saved.found)) {
    level=saved.level;
    found=new Set(saved.found.filter(levelOK));
  }
} catch { stored=false; }
function save(){
  if(relay?.active)return;
  try {
    localStorage.setItem(storageKey,JSON.stringify({level,found:[...found].sort((a,b)=>a-b)}));
    stored=true;
  } catch {stored=false;}
}
let toast;
function notice(message){
  $('notice').textContent=message;
  $('notice').classList.add('show');
  clearTimeout(toast);
  toast=setTimeout(()=>$('notice').classList.remove('show'),2300);
}
$('stops').innerHTML=scenes.map((s,i)=>'<button class="stop" data-stop="'+i+'" aria-label="Go to '+s.short+'"><span class="glyph">'+glyph(i)+'</span><span class="tip">'+s.short+'</span></button>').join('');
const stops=[...document.querySelectorAll('.stop')];
let width,height,ratio,unit,cx,cy,sky,position=level,destination=level,frame=0,startTime=0,from=level,duration=0;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const galaxy=new Image(), earth=new Image();
galaxy.onload=()=>{if(sky&&!document.hidden)draw(position);};
earth.onload=galaxy.onload;
galaxy.src='art/galaxy.png';earth.src='art/earth.png';
const cache=new Map();
function plate(i){
  if(i===1)return galaxy.naturalWidth?galaxy:null;
  if(i===3)return earth.naturalWidth?earth:null;
  if(!cache.has(i)){
    if(cache.size>=4){const key=cache.keys().next().value; cache.get(key).width=1; cache.delete(key);}
    cache.set(i,window.illustrate(i));
  }
  const image=cache.get(i);
  cache.delete(i);cache.set(i,image);
  return image;
}
function stamp(i,x,y,z,opacity){
  if(opacity<.002)return;
  const image=plate(i);if(!image)return;
  ctx.save();
  ctx.globalAlpha=clamp(opacity);
  if(i===1)ctx.globalCompositeOperation='screen';
  const w=(i===1?1030:i===3?477:1200)*z*unit;
  ctx.drawImage(image,x-w/2,y-w*image.height/image.width/2,w,w*image.height/image.width);
  ctx.restore();
}
// Streaks belong to the moving camera. Each one follows the same path
// in both directions. No animation clock survives a resting frame.
function passage(a,f,x,y){
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  const power=Math.sin(Math.PI*f)**2;
  for(let i=0;i<75;i++){
    const angle=i*2.39996323+a, base=((i*71)%113)/113;
    const r=(base*base*450+12)*unit*Math.exp((f-.52)*2.7);
    const dx=Math.cos(angle)*r,dy=Math.sin(angle)*r;
    ctx.globalAlpha=power*(.08+base*.32);
    ctx.strokeStyle=i%4?'#b4d7ff':'#ffb66b';
    ctx.beginPath();ctx.moveTo(x+dx,y+dy);
    ctx.lineTo(x+dx*(1+.14*power),y+dy*(1+.14*power));
    ctx.lineWidth=.5+base*.7;ctx.stroke();
  }
  ctx.restore();
}
function draw(p){
  if(document.hidden)return;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.fillStyle='#040a15';ctx.fillRect(0,0,width,height);
  const a=Math.floor(p), f=p-a;
  const zoom=1+.075*Math.abs(p-1);
  ctx.save();
  ctx.globalAlpha=1-.78*smooth((p-4)/2);
  ctx.drawImage(sky,(1-zoom)*width/2,(1-zoom)*height/2,width*zoom,height*zoom);
  ctx.restore();
  if(!f){
    stamp(a,cx,cy,relay?.scale(a)??1,1);
    relay?.overlay(ctx,p,unit,cx,cy);
    return;
  }
  const [tx,ty]=scenes[a].target;
  const k=smooth(f*1.55), scale=Math.exp(f*3.35);
  const layerScale=relay?.scale(a)??1;
  const x=cx+tx*unit*layerScale*(1-k),y=cy+ty*unit*layerScale*(1-k);
  const outer=scale*layerScale;
  stamp(a,x-tx*unit*outer,y-ty*unit*outer,outer,1-smooth((f-.28)/.46));
  if(a===5)stamp(10,x,y,Math.exp((f-.46)*4),Math.sin(f*Math.PI)**3);
  stamp(a+1,x,y,Math.exp((f-1)*2.65)*(relay?.scale(a+1)??1),smooth((f-.055)/.53));
  passage(a,f,x,y);relay?.overlay(ctx,p,unit,cx,cy);
}
function place(){
  const s=scenes[level];
  const set=(el,[x,y])=>{el.style.left=cx+x*unit+'px';el.style.top=cy+y*unit+'px';};
  if(s.target){
    set($('target'),s.target);
    $('target').classList.toggle('flip',cx+s.target[0]*unit>width-255);
  }
  set($('glint'),s.glint);
}
function resize(layoutOnly=false){
  width=innerWidth;height=innerHeight;ratio=Math.min(devicePixelRatio||1,2,2100/width);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  const mobile=matchMedia('(max-width:720px),(max-aspect-ratio:4/5)').matches&&height>550;
  unit=mobile?Math.min(width/599,height/920):Math.min(width/940,height/710);
  cx=width*(mobile ? .466 : .51);cy=height*(mobile ? .372 : .45);
  if(relay?.active){
    const small=(width<=760&&height>530)||(width<=560&&height>=width);
    const short=height<=530&&width>height;
    cx=width*(small ? .5 : short ? .74 : .67);cy=height*(small ? .26 : .5);
    unit=small?Math.min(width/780,height/1510):short?Math.min(width/1700,height/680):Math.min(width/1460,height/730);
  }
  if(layoutOnly!==true||!sky)sky=window.drawSky(width,height,ratio);
  place();draw(position);
}
function hideClue(){
  $('clue').hidden=true;$('hint').setAttribute('aria-expanded','false');
  $('glint').classList.remove('revealed');
}
function update(){
  const s=scenes[level];
  document.body.dataset.level=level;document.body.dataset.found=found.size;
  $('name').textContent=s.title;$('blurb').textContent=s.desc;
  $('magnitude').textContent='≈ '+s.mag;$('distance').textContent=s.size;
  $('target').hidden=!s.target;
  if(s.target){
    $('target-label').textContent=scenes[level+1].short;
    $('target').setAttribute('aria-label','Zoom into '+scenes[level+1].short);
  }
  $('glint').hidden=found.has(level);
  $('hint').querySelector('span').textContent=found.has(level)?'Read discovery':'Find a glint';
  $('count').textContent=found.size+' / 10';
  $('journal').setAttribute('aria-label','Field journal, '+found.size+' of 10 glints collected');
  $('glint').setAttribute('aria-label','Collect hidden glint in '+s.short);
  stops.forEach((s,i)=>{
    s.setAttribute('aria-current',i===level?'true':'false');s.classList.toggle('found',found.has(i));
    s.setAttribute('aria-label','Go to '+scenes[i].short+(found.has(i)?', glint found':''));
  });
  $('closer').disabled=level===9;$('farther').disabled=level===0;
  place();
}
function finish(){
  position=level=destination;frame=0;
  $('flight').hidden=true;
  $('rail').classList.remove('moving');
  for(const stop of stops)stop.classList.remove('passing');
  draw(position);hideClue();update();save();
  $('description').style.opacity=1;
  window.score?.arrive(level);relay?.arrived(level);
}
function animate(t){
  if(document.hidden){frame=0;return;}
  const u=clamp((t-startTime)/duration);
  if(u===1){finish();return;}
  position=from+(destination-from)*smooth(u);
  $('description').style.opacity=1-smooth(u*4.8);
  const nearest=Math.round(position);
  const flight=$('flight');
  if(flight.dataset.at!==String(nearest)){
    flight.dataset.at=nearest;
    flight.innerHTML='<span>'+scenes[nearest].mag+'</span>'+scenes[nearest].short;
    stops.forEach((s,i)=>s.classList.toggle('passing',i===nearest));
  }
  flight.style.opacity=Math.min(smooth((u-.17)*5),smooth((1-u)*7));
  draw(position);frame=requestAnimationFrame(animate);
}
function go(i,controlled=false){
  if(relay?.active&&!controlled){relay.navigate(i);return;}
  if(panel.open)return;
  i=clamp(i,0,9);
  if(i===destination&&(!controlled||position===destination))return;
  destination=i;from=position;
  cancelAnimationFrame(frame);hideClue();
  $('target').hidden=$('glint').hidden=true;
  $('closer').disabled=i===9;$('farther').disabled=i===0;
  if(reduce.matches||Math.abs(i-position)<.01){finish();return;}
  $('flight').hidden=false;
  $('flight').style.opacity=0;
  $('flight').dataset.at='';
  $('rail').classList.add('moving');
  startTime=performance.now();
  duration=controlled
    ?Math.min(4500,330+760*Math.abs(i-position))
    :Math.min(2300,490+260*Math.abs(i-position));
  window.score?.cue('jump');
  frame=requestAnimationFrame(animate);
}
function settle(){
  if(frame||level!==destination){cancelAnimationFrame(frame);finish();}
}
function step(n){go(destination+n);}
$('closer').onclick=$('target').onclick=()=>step(1);
$('farther').onclick=()=>step(-1);
stops.forEach((b,i)=>b.onclick=()=>go(i));
function modal(kicker,title,html){
  settle();hideClue();
  $('content').innerHTML='<div class="eyebrow">'+kicker+'</div><h2 id="heading">'+title+'</h2>'+html;
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;$('close').focus({preventScroll:true});
}
$('close').onclick=()=>panel.close();
panel.onclick=e=>{
  if(e.target!==panel)return;
  const b=panel.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close();
};
const phrase=()=>discoveries.map(d=>d.word).join(' ');
function games(){
  modal('Side journeys','The observatory',
    '<p class="small">Play a stand-alone game. Return with your browser’s Back button to pick up here.</p>'+
    companions.map(([path,i,title,description])=>
      '<a class="companion" href="extras/'+path+'/index.html">'+glyph(i)+'<span><strong>'+title+'</strong><small>'+description+'</small></span>'+svg('arrow')+'</a>'
    ).join('')+'<button class="secondary" id="backJournal">Field journal</button>');
  $('backJournal').onclick=journal;
}
function journal(){
  settle();
  window.score?.cue('journal');
  modal('Glints collected · '+found.size+' / 10','Field journal',
    (found.size===10?'<div class="sentence">'+phrase()+'</div>':'<p class="small">Each scene hides a gold spark. Find all ten to piece together a message.</p>')+
    scenes.map((s,i)=>'<button data-row="'+i+'" class="journal-row '+(found.has(i)?'saved':'')+'">'+glyph(i)+'<strong>'+s.short+'</strong><small>'+(found.has(i)?discoveries[i].word:'Explore')+'</small>'+svg(found.has(i)?'star':'arrow')+'</button>').join('')+
    '<button class="dialog-action" id="games">Play companion games '+svg('arrow')+'</button>'+
    '<p class="small">'+(stored?'Your place and discoveries are saved in this browser.':'Storage unavailable. Progress lasts until you close this page.')+'</p>');
  $('games').onclick=games;
  document.querySelectorAll('[data-row]').forEach((b,i)=>b.onclick=()=>{
    if(found.has(i))discovery(i);
    else{panel.close();go(i);}
  });
}
function discovery(i,justFound=false){
  const d=discoveries[i], complete=found.size===10&&justFound;
  modal(scenes[i].short+' · '+(justFound?'Glint found':'Discovery')+' '+pad(found.size)+' / 10',d.title,
    '<p>'+d.note+'</p>'+(complete?'<div class="sentence">'+phrase()+'</div>':'')+
    '<button class="bridge" id="bridge">'+d.bridge+'<span>Visit '+scenes[d.link].short+' '+svg('arrow')+'</span></button>'+
    '<button class="dialog-action" id="continue">'+(complete?'See completed journal':level===i?'Keep exploring':'Visit '+scenes[i].short)+svg('arrow')+'</button>'+
    '<button class="secondary" id="backJournal">'+(complete?'Keep exploring':'Field journal')+'</button>');
  $('bridge').onclick=()=>{panel.close();go(d.link);};
  $('continue').onclick=()=>{if(complete)journal();else{panel.close();go(i);}};
  $('backJournal').onclick=()=>complete?panel.close():journal();
}
$('journal').onclick=journal;
$('glint').onclick=()=>{
  if(found.has(level)||frame)return;
  found.add(level);save();update();window.score?.cue(found.size===10?'complete':'find');
  discovery(level,true);
};
$('hint').onclick=()=>{
  settle();
  if(found.has(level)){discovery(level);return;}
  if(!$('clue').hidden){hideClue();return;}
  $('clue').querySelector('p').textContent=scenes[level].hint;
  $('clue').hidden=false;$('hint').setAttribute('aria-expanded','true');window.score?.cue('hint');
};
$('reveal').onclick=()=>{hideClue();$('glint').classList.add('revealed');$('glint').focus({preventScroll:true});};
function help(){
  modal('Explorer’s guide','How to play',
    '<p>Follow the gold ring into the next scene. Hunt for a separate four-point glint at every scale, including the cosmic web above the Milky Way.</p>'+
    [['Zoom in','Scroll down · ↓ · +'],['Zoom out','Scroll up · ↑ · −'],['Touch','Spread, pinch or swipe'],['Jump to either end','Home · End'],['Hint · Journal · Sound','H · J · M'],['Light Relay','R'],['Help · Close','? · Esc']].map(([a,b])=>'<div class="control"><span>'+a+'</span><span>'+b+'</span></div>').join('')+
    '<p class="small">The powers of ten give approximate sizes in meters. Distances between scenes are compressed. Planets are enlarged, Port Aurora is fictional, and the colors and shapes of microscopic worlds are illustrative.</p>'+
    '<p class="small">'+(stored?'Progress saves automatically on this device.':'Storage unavailable. Progress is temporary.')+'</p><button id="reset" class="plain">Reset journey</button><button class="dialog-action" id="games">Play companion games</button>');
  $('games').onclick=games;
  $('reset').onclick=()=>{
    modal('Start over','Reset journey?','<p>This clears your '+found.size+' collected glint'+(found.size===1?'':'s')+' and returns you to the Milky Way. Your Light Relay progress stays safe. This cannot be undone.</p><button class="dialog-action" id="cancelReset">Keep my progress</button><button class="secondary" id="confirmReset">Clear progress and restart</button>');
    $('cancelReset').onclick=help;
    $('confirmReset').onclick=()=>{panel.close();found.clear();destination=1;finish();notice('Journey reset');};
  };
}
$('help').onclick=help;
$('sound').onclick=async()=>{
  if(!window.score){notice('Audio is unavailable');return;}
  const was=enabled;
  enabled=await window.score.enable(!enabled,level);
  if(!was&&!enabled)notice('Audio is unavailable');
  const label=enabled?'Mute sound':'Enable sound';
  $('sound').setAttribute('aria-pressed',String(enabled));$('sound').setAttribute('aria-label',label);
  $('sound').title=label+' (M)';
};
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||panel.open)return;
  const k=e.key.toLowerCase();
  if(relay?.active){
    if(e.target.tagName==='SELECT'&&k!=='?'&&k!=='escape')return;
    if(k==='escape'){relay.leave();e.preventDefault();}
    else if(k==='?'){relay.guide();e.preventDefault();}
    else if(k===','||k==='.'){relay.navigate(level+(k===','?-1:1));e.preventDefault();}
    else if(k==='m')$('sound').click();
    else relay.key(e);
    return;
  }
  if(k==='r'){relay?.enter();e.preventDefault();return;}
  if(e.repeat&&!k.startsWith('arrow'))return;
  if(['arrowdown','arrowright','+','='].includes(k))step(1);
  else if(['arrowup','arrowleft','-','_'].includes(k))step(-1);
  else if(k==='home')go(0);
  else if(k==='end')go(9);
  else if(k==='h')$('hint').click();
  else if(k==='j')journal();
  else if(k==='?')help();
  else if(k==='m')$('sound').click();
  else if(k==='escape')hideClue();
  else return;
  e.preventDefault();
});
let wheelTotal=0,lastWheel=-1000,lastJump=-1000,lastSign=0;
$('atlas').addEventListener('wheel',e=>{
  if(e.target.closest('#relayBox'))return;
  e.preventDefault();
  const now=performance.now(),delta=e.deltaY*(e.ctrlKey?-4:e.deltaMode?24:1);
  if(relay?.active){relay.turn(delta);return;}
  const dir=Math.sign(delta);
  if(!dir)return;
  if(now-lastWheel>150||dir!==lastSign)wheelTotal=0;
  if(now-lastJump<410&&dir===lastSign){lastWheel=now;return;}
  lastWheel=now;lastSign=dir;wheelTotal+=delta;
  if(Math.abs(wheelTotal)>=36){step(dir);lastJump=now;wheelTotal=0;}
},{passive:false});
// Safari trackpad pinch events use gesturechange instead of control-wheel.
let safariScale=1;
$('atlas').addEventListener('gesturestart',e=>{e.preventDefault();safariScale=e.scale;},{passive:false});
$('atlas').addEventListener('gesturechange',e=>{
  e.preventDefault();
  if(pinch)return;
  if(relay?.active){
    if(!e.target.closest('#relayBox'))relay.turn(Math.log(e.scale/safariScale)*620);
    safariScale=e.scale;return;
  }
  if(Math.abs(Math.log(e.scale/safariScale))>.17){step(e.scale>safariScale?1:-1);safariScale=e.scale;}
},{passive:false});
let dragY=null,pinch=0;
const span=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
$('atlas').addEventListener('touchstart',e=>{
  dragY=null;pinch=0;
  if(relay?.active)return;
  if(e.touches.length===2)pinch=span(e.touches);
  else if(e.touches.length===1&&!e.target.closest('button'))dragY=e.touches[0].clientY;
},{passive:true});
$('atlas').addEventListener('touchmove',e=>{
  if(pinch&&e.touches.length===2){
    const d=span(e.touches);
    if(Math.abs(d-pinch)>43){step(d>pinch?1:-1);pinch=d;}
  }else if(dragY!==null&&e.touches.length===1){
    const d=dragY-e.touches[0].clientY;
    if(Math.abs(d)>54){step(Math.sign(d));dragY=null;}
  }
},{passive:true});
for(const event of ['touchend','touchcancel'])$('atlas').addEventListener(event,()=>{dragY=null;pinch=0;},{passive:true});
$('atlas').addEventListener('click',e=>{if(!e.target.closest('button,aside'))hideClue();});
addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){settle();clearTimeout(toast);$('notice').classList.remove('show');}
  else draw(position);
});
addEventListener('pagehide',settle);
resize();update();save();
relay=window.createLightRelay({
  scenes,glyph,notice,settle,hideClue,modal,reduce,camera:()=>({cx,cy,unit}),level:()=>level,draw:()=>draw(position),layout:()=>resize(true),
  travel:i=>go(i,true),
  scan(p){position=p;draw(p);},
  snap(){position=level;draw(position);},
  jump(i){position=level=destination=i;draw(position);update();window.score?.arrive(i);},
  returnTo(i){position=level=destination=i;resize(true);update();window.score?.arrive(i);}
});
})();

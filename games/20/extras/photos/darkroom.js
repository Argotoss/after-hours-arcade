'use strict';

const $ = id => document.getElementById(id);
const shots = [
  {
    title: 'The quay', focus: 8, light: 3,
    description: 'A gull with a crumb on its beak, an open box with one bun, a yellow ticket and a ferry coming in.',
    question: 'What’s being held down by the last bun?',
    clue: 'A whole ticket',
    note: 'One bun left. Dad put it on top of our ferry ticket to keep it from blowing into the sea.',
    points: [
      [546,350,112,'Yellow ticket','Both halves of the ticket are there. Even the corners are crisp.'],
      [255,125,72,'The gull','The gull has a crumb stuck to its beak. That accounts for the other bun.'],
      [581,157,80,'The ferry','The Starling is just coming in. A long line of people waits on the quay.']
    ]
  },
  {
    title: 'The far bank', focus: 3, light: 8,
    description: 'Gull Street seen across the water through a brass-framed window. A yellow paper star clings to the glass.',
    question: 'Find the scrap of paper that came along for the ride.',
    clue: 'A star on the glass',
    note: 'I licked the back of that little star and stuck it to the window. By then the bakery was no bigger than a tooth.',
    points: [
      [567,112,62,'Paper star','It’s exactly the shape of the ticket punch. One point is folded over.'],
      [377,404,58,'Window catch','A stiff brass catch. The window stayed shut the whole crossing.'],
      [190,273,85,'The bakery','Those red and cream stripes belong to the bakery on Gull Street.']
    ]
  },
  {
    title: 'Gull Street', focus: 7, light: 7,
    description: 'A striped awning, a clock showing seven, a jar of daisies and a box of two buns tied with red string.',
    question: 'Find the knot that kept breakfast together.',
    clue: 'Two warm buns',
    note: 'Two buns in a box, tied with red string. The baker let me do the bow. We took them down to the quay.',
    points: [
      [378,346,90,'Red bow','A double knot and two very uneven loops. The paper is still warm.'],
      [102,135,72,'Clock','Seven o’clock. A whole hour before the shop normally opens.'],
      [650,297,74,'Daisies','The baker used to let us take a daisy if we brought the stem back.']
    ]
  },
  {
    title: 'All aboard', focus: 2, light: 4,
    description: 'A hand holds a yellow ticket with a star-shaped hole beside the gangplank of the Starling.',
    question: 'Where did the conductor clip the ticket?',
    clue: 'A hole in the fare',
    note: 'The conductor punched a star through our ticket at the gangplank. Dad caught the little yellow bit in his palm.',
    points: [
      [332,205,63,'Star-shaped hole','You can see the dark water right through the paper.'],
      [612,274,65,'Life ring','Fresh paint. Somebody has signed the back of the ring in pencil.'],
      [85,336,62,'Mooring rope','The rope is still wrapped tight around the bollard.']
    ]
  }
];
const chronology = [2,0,3,1];
const letters = 'ABCD';
const key = 'secondhand.contact-sheet.1';
const initial = () => ({
  stage:'lens', angle:-100, selected:0, order:[], tilt:0,
  frames:shots.map(()=>({focus:5,light:5,printed:false,found:false}))
});
function restore() {
  try {
    const s = JSON.parse(localStorage.getItem(key));
    const valid = (v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
    if (!s || !['lens','spring','ready','print','order','choose','tilt','end','album'].includes(s.stage) ||
        !valid(s.selected,0,3) || !valid(s.angle,-180,180) || s.angle%20 ||
        !valid(s.tilt,0,100) || !Array.isArray(s.frames) || s.frames.length!==4 ||
        !s.frames.every(f=>valid(f.focus,0,10)&&valid(f.light,0,10)&&typeof f.found==='boolean') ||
        !Array.isArray(s.order) || !s.order.every(i=>valid(i,0,3)) || new Set(s.order).size!==s.order.length) return initial();
    if (['order','choose','tilt','end','album'].includes(s.stage)&&!s.frames.every(f=>f.found)) return initial();
    return s;
  } catch { return initial(); }
}
let state = restore();
let timer = 0, spring = 0, springStart = 0, hint = false, message = '', manual = false;
let drag = null;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const done = () => state.frames.filter(f=>f.found).length;
const letter = () => letters[state.selected];
const say = text => { $('announce').textContent = text; };
function save() {
  try {
    localStorage.setItem(key,JSON.stringify(state));
    $('save').textContent = 'Saved on this device';
  } catch { $('save').textContent = 'Progress lasts until you close this page'; }
}
function go(stage, text = '') {
  state.stage = stage;
  hint = false;
  message = text;
  drag = null;
  render(true);
}
function chooseShot(index) {
  state.selected = index;
  go(['end','album'].includes(state.stage)?'album':'print');
}
function action(label,what,kind='primary',more='') {
  return `<button type="button" class="${kind}" data-action="${what}" ${more}>${label}</button>`;
}
const arrow = '<span class="arr" aria-hidden="true">→</span>';
function label(left,right) {
  return `<div class="stage-head"><span>${left}</span><span>${right}</span></div>`;
}
function slip(kicker, title, body, stamp='') {
  return `<aside class="paper"><div class="clip" aria-hidden="true"></div>
    <div class="paper-head"><span>${kicker}</span><span>№ 044</span></div>
    <h2>${title}</h2>${body}
    <div class="paper-foot"><span class="stamp">${stamp || 'Gull Quay'}</span><svg viewBox="0 0 124 64" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 41L105 38L93 50L24 51ZM22 40V26L90 25L91 38M17 25L95 24M48 23V12L81 12L82 23M45 12L85 11M29 24V9L39 8L40 23M30 14L39 13M66 10V1L82 5L67 8M53 16h7v5h-7zM67 16h8v5h-8z"/>
        <path d="M29 31h5v4h-5zM42 31h5v4h-5zM55 30h5v4h-5zM68 30h5v4h-5zM81 30h4v4h-4zM25 45h70M3 53q6 5 13 0q8 6 16 0q8 6 16 0q8 6 16 0q8 6 16 0q8 6 16 0q8 6 16 0M18 60h20m10 1h32m8-1h15M95 8q6-1 10 5 3-7 10-7M103 20q4-1 7 3 2-4 9-5"/>
      </g></svg></div></aside>`;
}
function cameraSlip() {
  return slip('Repair ticket','Pip’s camera',`<div class="hand">The day we moved, Dad said I’d taken a picture of the two of us. I told him I’d only taken pictures of the town.<br>Could you see who was right?<span class="sign">Pip</span></div>`,state.stage==='ready'?'Repaired':'Wren 44');
}
function repair() {
  const phase = state.stage;
  let controls = '';
  if(phase==='lens') {
    controls = `<div class="instruction"><h3>Align the lens</h3><p>Turn the collar until the two amber triangles meet.</p></div>
      <div class="turns">${action('↶','left','dial-button','aria-label="Turn left" title="Turn left (←)"')}${action('↷','right','dial-button','aria-label="Turn right" title="Turn right (→)"')}</div>`;
  } else if(phase==='spring') {
    controls = `<div class="instruction">
      <h3>Catch the shutter spring</h3><p id="springHint">${manual?'Use the arrows to line up the needle with the gold band.':'Press the shutter when the needle is in the gold band.'}</p>
      <div class="meter" role="meter" aria-label="Shutter spring, target 58 to 80" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="meter"><div id="needle"></div></div></div>
      <div class="stack">${manual?`<div class="turns small">${action('←','backstep','dial-button','aria-label="Move needle left"')}${action('→','step','dial-button','aria-label="Move needle right"')}</div>`:''}
      ${action('Press shutter','fire','primary','id="fire"')}${action(manual?'Let it run':'Step by hand','manual','text-button')}</div>`;
  } else {
    controls = `<div class="instruction"><h3>One clean click.</h3><p>The Wren works again. Pick a negative or start with A.</p></div>${action('Light table '+arrow,'begin')}`;
  }
  return `<section class="mat repair">${label(phase==='ready'?'Camera repaired':'Repair &nbsp; / &nbsp; 0'+(phase==='lens'?1:2)+' of 02','Wren 44 &nbsp; • &nbsp; Box camera')}
    <div class="scene">${cameraArt(state.angle,phase==='ready')}
      ${phase==='lens'?'<div id="dial" aria-hidden="true" title="Drag to turn the lens"></div>':''}
      ${phase==='spring'?'<button type="button" data-action="fire" class="shutter" aria-label="Press the red shutter"></button>':''}
    </div>
    <div class="controls">${controls}</div></section>${cameraSlip()}`;
}
function rotate(delta) {
  if(state.stage!=='lens') return;
  let angle = state.angle + delta;
  if (angle>180) angle-=360;
  if (angle < -180) angle+=360;
  state.angle = angle;
  if(angle===0) {
    manual = reduced.matches;
    spring = 0;
    go('spring','Lens aligned. Catch the shutter spring.');
    return;
  }
  $('collar').setAttribute('transform','rotate('+angle+')');
  say(Math.abs(angle/20)+' clicks '+(angle<0?'clockwise':'counterclockwise')+' to the mark.');
  save();
}
function wind() {
  if(state.stage!=='spring' || manual || $('dialog').open) return;
  const phase = (performance.now()-springStart)/1700;
  spring = 100*Math.abs((phase%2)-1);
  pointNeedle();
  timer = requestAnimationFrame(wind);
}
function pointNeedle() {
  $('needle').style.left = spring+'%';
  $('meter').setAttribute('aria-valuenow',Math.round(spring));
}
function step(n) {
  if(!manual) {
    manual=true;
    spring=Math.round(spring/10)*10;
    render();
  }
  spring = Math.max(0,Math.min(100,spring+n));
  pointNeedle();
  say('Needle at '+Math.round(spring)+'. Aim between 58 and 80.');
}
function fire() {
  if(state.stage!=='spring') return;
  if(spring>=58 && spring<=80) {
    go('ready','The shutter works. Four negatives found.');
  } else {
    const text = (spring<58?'A little left of the band.':'A little right of the band.')+(manual?' Adjust the needle.':' Try again or step by hand.');
    $('springHint').textContent = text;
    say(text);
    const cap=$('shutterCap');
    cap.classList.remove('click');
    void cap.getBoundingClientRect();
    cap.classList.add('click');
  }
}
function balanced() {
  const f=state.frames[state.selected], target=shots[state.selected];
  return f.focus===target.focus && f.light===target.light;
}
function slider(name,text) {
  const f=state.frames[state.selected];
  return `<div class="range-row"><label for="${name}">${text}</label><input id="${name}" type="range" min="0" max="10" step="1" value="${f[name]}"><output id="${name}Status" for="${name}"></output></div>`;
}
function adjust() {
  const f=state.frames[state.selected], target=shots[state.selected];
  const distance=f.focus-target.focus, exposure=f.light-target.light;
  $('image').style.filter = `blur(${Math.abs(distance)*.9}px) brightness(${Math.pow(1.235,exposure)}) contrast(${1-Math.max(exposure,0)*.05})`;
  $('focusStatus').textContent = distance===0?'Sharp':distance>0?'Too far':'Too near';
  $('lightStatus').textContent = exposure===0?'Even':exposure>0?'Too bright':'Too dark';
  for(const name of ['focus','light']) {
    const current=f[name], status=$(name+'Status');
    status.classList.toggle('good',current===target[name]);
    $(name).setAttribute('aria-valuetext', current+' out of ten, '+status.textContent);
  }
  $('develop').disabled=!balanced();
  const advice=balanced()?'The edges are sharp. Make the print.':'Focus the edges and balance the light.';
  $('advice').textContent=advice;
  save();
}
function picture(i,inspect=false,revealed=false) {
  const info=shots[i];
  const description=revealed && i===1 ?
    'In the ferry window, Pip holds the Wren up to her face. Her dad leans towards her, his palm under her elbow.' : info.description;
  const targets=info.points.map(([x,y,r,name],n)=>({x,y,r,name,n})).sort((a,b)=>a.x-b.x);
  return `<div class="scene photo ${revealed?'revealed':''}">
      <div class="print-border">
        <div class="crop ${inspect?'inspect':''} ${state.stage==='tilt'?'tiltable':''}" id="crop">
          <div id="image">${printArt(i,description)}</div>
          ${inspect?targets.map(({x,y,r,name,n})=>`<button class="hotspot" data-action="point" data-index="${n}" aria-label="Inspect ${name.toLowerCase()}" style="left:${100*x/760}%;top:${100*y/460}%;width:${200*r/760}%"><span></span></button>`).join(''):''}
          ${inspect?'<div id="loupe" aria-hidden="true" hidden><div id="enlargement">'+printArt(i)+'</div></div>':''}
          ${state.stage==='tilt'?'<div id="glare"></div>':''}
        </div>
      </div>
    </div>`;
}
function printPage() {
  const i=state.selected, info=shots[i], frame=state.frames[i], album=state.stage==='album';
  const inspect=frame.printed && !frame.found;
  let controls='', paper='';
  if(frame.found) {
    const heading=album && i===1?'The two of us':info.clue;
    const note=album && i===1?'“I thought I’d learned to hold the camera steady all by myself.”':info.note;
    controls = `<div class="instruction"><h3>${heading}</h3><p>${album?'Select any print on the strip to look again.':done()===4?'All four details found.':'Detail found. Pip remembers this part.'}</p></div>
      ${album?action('Read the ending','ending'):action((done()===4?'Sort prints':'Next negative')+' '+arrow,'next')}`;
    paper=slip('Print '+letter(),info.title,`<div class="hand">${note}<span class="sign">Pip</span></div>`,album?'In the album':'Detail found');
  } else if(inspect) {
    controls=`<div class="instruction"><h3>Look closely</h3><p>${info.question}</p></div>${action('Show marks','hints','secondary','id="hints" aria-pressed="false"')}`;
    paper=slip('Print '+letter(),info.title,`<p>Move over the print or hold a finger on it to magnify a detail. Tap to inspect.</p><div class="pencil" id="observation" role="status">There’s a clue here to when this picture was taken.</div>`,'Inspection');
  } else {
    controls=`<div class="ranges">${slider('focus','Focus')}${slider('light','Light')}</div>${action('Make print','develop','primary','id="develop" disabled')}`;
    paper=slip('Negative '+letter(),'Find the image',`<p id="advice">Focus the edges and balance the light.</p><div class="notes"><b>Focus</b><p>Move right for farther away and left for nearer.</p><b>Light</b><p>Move right to brighten the paper. Aim for sharp edges and even light.</p></div>`,'Light table');
  }
  return `<section class="mat">${label((frame.printed || frame.found?'Print ':'Negative ')+letter(),album?'Pip’s album':done()+' of 4 details')}
      ${picture(i,inspect,album)}
      <div class="controls">${controls}</div></section>${paper}`;
}
function inspectPoint(n) {
  const info=shots[state.selected];
  if(n===0) {
    state.frames[state.selected].found=true;
    go('print',info.clue+'. '+info.note);
  } else {
    $('observation').textContent=n==null?'Try a detail on the print. Show the marks for three places to look.':info.points[n][4];
    if(n!=null) {
      document.querySelectorAll('.hotspot').forEach(b=>b.classList.toggle('looked',Number(b.dataset.index)===n));
    }
  }
}
function orderPage() {
  const choose=state.stage==='choose';
  const count=state.order.length;
  const ids = choose?chronology:[0,1,2,3];
  const notes=['One bun on the ticket','Paper star on the glass','Two buns tied up','A star punched out'];
  const slots=ids.map(i=>{
    const rank=state.order.indexOf(i);
    return `<button class="mini ${!choose&&rank>=0?'picked':''}" data-action="pick" data-index="${i}" ${choose?'':'aria-pressed="'+(rank>=0)+'"'}>
        <span class="mini-image">${printArt(i)}</span>
        <span class="mini-caption">${notes[i]}</span>
        ${!choose&&rank>=0?'<span class="rank">'+(rank+1)+'</span>':''}
      </button>`;
  }).join('');
  const controls=choose?
    '<div class="instruction"><h3>Which print could hold two faces?</h3><p>Pick the place where Pip could have caught her own face on film.</p></div>':
    `<div class="instruction"><h3>From morning to evening</h3><p>Choose the prints in order. Select one again to remove it.</p></div>
      <div class="stack">${action('Check order','check','primary',count<4?'disabled':'')}${action('Undo last','undo','text-button',count?'':'disabled')}</div>`;
  const paper=choose?slip('The last clue','Two of us',`<p>“I never handed Dad the camera. How could I be in one of my own pictures?”</p>
      <div class="pencil" role="status">${message||'Look for a surface that could act like a mirror.'}</div>`,'One more look'):
    slip('Contact sheet','Pip’s day',`<ol class="timeline">${shots.map((_,n)=>'<li>'+(n<count?shots[state.order[n]].title:'<span>··········</span>')+'</li>').join('')}</ol>
      <p class="feedback" role="status">${message||'The red string and the little yellow star should help.'}</p>`,'Four prints');
  return `<section class="mat ordering">${label(choose?'One last look':'Arrange the prints',choose?'04 / 04':count+' of 4 placed')}
    <div class="order-grid">${slots}</div><div class="controls">${controls}</div></section>${paper}`;
}
function pick(i) {
  if(state.stage==='choose') {
    if(i===1) { state.tilt=0; go('tilt','Tilt the window print to move the glare.'); }
    else {
      message=['More ripples than mirror. Try something smoother.','','The bakery window looks promising, but Pip was facing the open counter.','The ticket fills the frame. Is there another view from the boat?'][i];
      render(false,'[data-action="pick"][data-index="'+i+'"]');
      say(message);
    }
    return;
  }
  const pos=state.order.indexOf(i);
  if(pos<0) state.order.push(i);
  else state.order.splice(pos,1);
  message='';
  render(false,'[data-action="pick"][data-index="'+i+'"]');
  say(state.order.length+' prints placed. '+state.order.map(i=>shots[i].title).join(', '));
}
function checkOrder() {
  if(state.order.length!==4) return;
  const err=state.order.findIndex((i,n)=>i!==chronology[n]);
  if(err===-1) {
    go('choose','The prints are in order. Look for a surface that could act like a mirror.');
  } else {
    const clues=['Start before the gull helped itself to breakfast.','The ticket is still whole when the gull gets its bun.','The star has to come out of the ticket before it can go on the glass.'];
    state.order=state.order.slice(0,err);
    message=(err===1?'The first print is right. ':err===2?'The first two are right. ':'')+clues[err];
    render(true);
    say(message);
  }
}
function finale() {
  const ending=state.stage==='end';
  const controls=ending?`<div class="instruction"><h3>The two of us</h3><p>Pip’s first self-portrait &nbsp; • &nbsp; Gull Quay</p></div>${action('View all prints','album')}`:
    `<div class="ranges"><div class="range-row"><label for="tilt">Tilt</label><input id="tilt" type="range" min="0" max="100" value="${state.tilt}"><output id="tiltStatus" for="tilt"></output></div></div>${action('Keep this view','keep','primary','id="keep" disabled')}`;
  const card=ending?slip('Collected','There we are.',`<div class="hand closing">“See his hand under my elbow? I thought I’d learned to hold the camera steady all by myself.”</div>
    <p class="epilogue">Pip winds the Wren. Before you can tidy the counter, she has you both in the shop mirror.</p>`,'The end'):
    slip('The window','Against the light',`<p>Drag across the print or move the slider to tilt it. Watch the glare on the glass.</p><div class="pencil" id="glimpse">A second picture is hiding in the first.</div>`,'Print B');
  return `<section class="mat">${label(ending?'The contact sheet':'Print B',ending?'Camera returned':'The far bank')}${picture(1,false,ending)}<div class="controls">${controls}</div></section>${card}`;
}
function tiltPrint() {
  const t=state.tilt, visibility=Math.max(0,Math.min(1,(t-15)/65));
  document.querySelector('.photo .reflection').style.opacity=visibility*.92;
  if(!reduced.matches) document.querySelector('.print-border').style.transform='perspective(1100px) rotateY('+((t-50)*.14)+'deg)';
  $('glare').style.transform='translateX('+(t*1.35-40)+'%)';
  $('glare').style.opacity=1-visibility*.9;
  $('tiltStatus').textContent=t<50?'Glare':t<80?'Faint':'Clear';
  $('tilt').setAttribute('aria-valuetext',t+' percent, '+$('tiltStatus').textContent);
  $('keep').disabled=t<80;
  $('glimpse').textContent=t<50?'A second picture is hiding in the first.':t<80?'A little hat. Someone bending down beside it.':'Pip with the Wren. And just behind her, Dad.';
  save();
}
function filmstrip() {
  const s=state.stage, locked=['lens','spring'].includes(s);
  if(['order','choose','tilt'].includes(s)) {
    $('film').hidden=true;
    $('film').innerHTML='';
    return;
  }
  $('film').hidden=false;
  const album=['album','end'].includes(s);
  const items=(album?chronology:[0,1,2,3]).map(i=>{
    const f=state.frames[i],active=['print','album'].includes(s)&&i===state.selected;
    const status=f.found?'detail found':f.printed?'printed':'negative';
    return `<button type="button" data-action="frame" data-index="${i}" aria-label="${letters[i]}, ${status}${f.found?', '+shots[i].title:''}" ${locked?'disabled':''} ${active?'aria-current="true"':''} class="frame ${f.printed||f.found?'positive':'negative'} ${album?'revealed':''}">
        <span class="letter">${letters[i]}</span><span class="small-art">${printArt(i)}</span>${f.found?'<span class="tick" aria-hidden="true">✓</span>':''}
      </button>`;
  }).join('');
  $('film').innerHTML=`<div class="film-label"><span>${album?'Pip’s album':locked?'Loose film':'Contact sheet'}</span><small>${locked?'Repair to open':album?'In order':done()+' / 4 found'}</small></div><div class="film-strip">${items}</div>`;
}
function render(move=false,focusSelector='') {
  cancelAnimationFrame(timer);
  const s=state.stage;
  $('bench').innerHTML=['lens','spring','ready'].includes(s)?repair():
    ['print','album'].includes(s)?printPage():['order','choose'].includes(s)?orderPage():finale();
  filmstrip();
  if (s==='spring') {
    if(manual) pointNeedle();
    else { springStart=performance.now(); wind(); }
  }
  if($('focus')) adjust();
  if($('tilt')) tiltPrint();
  if(move) {
    $('bench').focus({preventScroll:true});
    if($('bench').getBoundingClientRect().top<0) $('bench').scrollIntoView({block:'start'});
    say(message||document.querySelector('.instruction h3, .paper h2')?.textContent||'');
  }
  if(focusSelector) document.querySelector(focusSelector)?.focus({preventScroll:true});
  save();
}
function showDialog(kind) {
  const restart=kind==='restart';
  const body=restart?
    `<h2 id="modalTitle">Start again?</h2><p>This will reset the camera and all four prints on this device. You can keep playing from here instead.</p>
      <div class="modal-actions">${action('Keep playing','close')}${action('Reset everything','reset','danger')}</div>`:
    `<h2 id="modalTitle">How to play</h2>
      <p><b>Repair.</b> Drag the large lens or use the turn buttons. Match the amber triangles. Press the shutter in the gold band. You can switch to “Step by hand” at any time.</p>
      <p><b>Print.</b> Move Focus and Light until the readouts say “Sharp” and “Even”. Make the print, then find the detail Pip remembers. “Show marks” reveals places to inspect. Visit the four negatives in any order.</p>
      <p><b>Reconstruct.</b> Pick the four prints from earliest to latest, then look for the picture that could hold two faces.</p>
      <p><b>Keyboard.</b> Use Tab to move, Enter or Space to select, and arrow keys for the lens and sliders. During the spring repair, Space fires the shutter and the arrows switch to hand control. Keys 1–4 open prints or select cards. Press ? for help and Escape to close.</p>
      <div class="modal-actions">${action('Back to the bench','close')}</div>`;
  $('dialog').innerHTML='<div class="paper-head">Secondhand &nbsp; / &nbsp; Darkroom</div>'+body;
  $('dialog').showModal();
}
$('dialog').addEventListener('close',()=> {
  if(state.stage==='spring'&&!manual) { cancelAnimationFrame(timer); wind(); }
});
$('help').onclick=()=>showDialog('help');
$('restart').onclick=()=>showDialog('restart');
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.id==='focus'||el.id==='light') {
    state.frames[state.selected][el.id]=Number(el.value);
    adjust();
  } else if(el.id==='tilt') {
    state.tilt=Number(el.value);
    tiltPrint();
  }
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-action]');
  if(!b) {
    if(e.target.closest('.inspect')) inspectPoint(null);
    return;
  }
  if(b.disabled) return;
  const i=Number(b.dataset.index);
  switch(b.dataset.action) {
    case 'close': $('dialog').close(); break;
    case 'reset': $('dialog').close(); state=initial(); manual=false; spring=0; go('lens'); break;
    case 'left': rotate(-20); break;
    case 'right': rotate(20); break;
    case 'manual': manual=!manual; spring=0; render(false,'[data-action="manual"]'); break;
    case 'step': step(10); break;
    case 'backstep': step(-10); break;
    case 'fire': fire(); break;
    case 'begin': chooseShot(0); break;
    case 'frame': chooseShot(i); break;
    case 'develop':
      if(balanced()) { state.frames[state.selected].printed=true; go('print',shots[state.selected].question); }
      break;
    case 'hints':
      hint=!hint;
      $('crop').classList.toggle('marks',hint);
      b.setAttribute('aria-pressed',String(hint));
      b.textContent=hint?'Hide marks':'Show marks';
      break;
    case 'point': inspectPoint(i); break;
    case 'next':
      if(done()===4) go('order');
      else for(let j=1;j<=4;j++) {
        const n=(state.selected+j)%4;
        if(!state.frames[n].found){ chooseShot(n); break; }
      }
      break;
    case 'pick': pick(i); break;
    case 'undo': state.order.pop(); message=''; render(false,state.order.length?'[data-action="undo"]':'.mini'); break;
    case 'check': checkOrder(); break;
    case 'keep': if(state.tilt>=80) go('end','Pip and Dad, together in the glass.'); break;
    case 'album': chooseShot(1); break;
    case 'ending': go('end'); break;
  }
});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||$('dialog').open) return;
  if(e.key==='?') { e.preventDefault(); showDialog('help'); return; }
  const s=state.stage;
  if(e.target.matches('input,textarea')&&!/^[1-4]$/.test(e.key)) return;
  if((e.key==='ArrowRight'||e.key==='ArrowLeft')&&['lens','spring'].includes(s)) {
    e.preventDefault();
    if(e.repeat&&s==='spring'&&!manual) return;
    const n=e.key==='ArrowRight'?1:-1;
    if(s==='lens') rotate(20*n); else step(10*n);
  }
  if(s==='spring' && e.code==='Space' && !e.target.closest('button,a')) {
    e.preventDefault(); if(!e.repeat) fire();
  }
  if(/^[1-4]$/.test(e.key)&&!e.repeat) {
    const n=Number(e.key)-1;
    if(['print','album','end'].includes(s)) chooseShot(s==='print'?n:chronology[n]);
    if(['order','choose'].includes(s)) pick(s==='choose'?chronology[n]:n);
  }
});
function polar(e,rect) {
  return Math.atan2(e.clientY-rect.top-rect.height/2,e.clientX-rect.left-rect.width/2)*180/Math.PI;
}
function magnify(x,y) {
  const loupe=$('loupe');
  if(!loupe) return;
  const bounds=$('crop').getBoundingClientRect();
  const px=x-bounds.left, py=y-bounds.top;
  if(px<0||py<0||px>bounds.width||py>bounds.height) {
    loupe.hidden=true;
    return;
  }
  loupe.hidden=false;
  loupe.style.left=px<bounds.width/2?'77%':'23%';
  loupe.style.top=py<bounds.height/2?'66%':'34%';
  const large=$('enlargement');
  large.style.width=(bounds.width*2.35)+'px';
  large.style.transform='translate('+(-px*2.35)+'px,'+(-py*2.35)+'px)';
}
function dragPrint(x) {
  state.tilt=Math.max(0,Math.min(100,Math.round((x-drag.rect.left)*100/drag.rect.width)));
  $('tilt').value=state.tilt;
  tiltPrint();
}
$('bench').addEventListener('focusin',e=>{
  if(!e.target.matches('.hotspot:focus-visible')) return;
  const rect=e.target.getBoundingClientRect();
  magnify(rect.left+rect.width/2,rect.top+rect.height/2);
});
$('bench').addEventListener('focusout',()=>{
  if($('loupe')) $('loupe').hidden=true;
});
$('bench').addEventListener('pointerout',e=>{
  if($('loupe') && (!(e.relatedTarget instanceof Node)||!$('crop').contains(e.relatedTarget))) $('loupe').hidden=true;
});
$('bench').addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0) return;
  if(e.target.closest('.inspect')) {
    magnify(e.clientX,e.clientY);
    return;
  }
  if(e.target.closest('.tiltable')) {
    drag={id:e.pointerId,rect:document.querySelector('.photo').getBoundingClientRect()};
    $('crop').setPointerCapture(e.pointerId);
    dragPrint(e.clientX);
    return;
  }
  if(e.target.id!=='dial') return;
  const rect=e.target.getBoundingClientRect();
  drag={id:e.pointerId,rect,previous:polar(e,rect),carry:0};
  e.target.setPointerCapture(e.pointerId);
});
$('bench').addEventListener('pointermove',e=>{
  if(e.target.closest('.inspect')) magnify(e.clientX,e.clientY);
  if(drag && drag.id===e.pointerId && state.stage==='tilt') dragPrint(e.clientX);
  if(!drag||drag.id!==e.pointerId||state.stage!=='lens') return;
  const angle=polar(e,drag.rect);
  drag.carry+=((angle-drag.previous+540)%360)-180;
  drag.previous=angle;
  while(drag && Math.abs(drag.carry)>=15) {
    const delta=20*Math.sign(drag.carry);
    drag.carry-=delta;
    rotate(delta);
  }
});
for(const event of ['pointerup','pointercancel','lostpointercapture']) {
  $('bench').addEventListener(event,e=>{
    if(drag?.id===e.pointerId) drag=null;
    if(e.pointerType==='touch' && $('loupe')) $('loupe').hidden=true;
  });
}
manual=reduced.matches;
render();

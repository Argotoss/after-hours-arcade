'use strict';

const $ = id => document.getElementById(id);
const applications = [
  {
    id:'toast', title:'The Toastapult', maker:'Crust & Co.', number:412,
    claim:'“From toaster to table in one glorious leap. Buttered toast always lands butter-side up, at any speed.”',
    controls:[['Butter','Plain','Buttered'],['Spring','Gentle','Mighty'],['Launch','In flight']],
    hint:'A dry slice weighs almost nothing. I wonder what a pat of butter does at full spring tension.',
    ready:(a,b)=>a ? b ? 'Heavy toast. Maximum tension. The saucer has requested a helmet.' : 'One regulation pat of salted butter, right on top.' : 'Plain bread loaded. The two sides are impossible to tell apart.',
    fault:(a,b)=>a && b,
    see:(a,b,bad)=>bad ? 'The bread is face down. Lifting it reveals a perfect yellow square on the saucer.' :
      !a ? 'Clean landing. Both sides are dry, so there’s no way to tell which one landed up.' :
      b ? 'One full somersault. The butter is still on top, wobbling with quiet dignity.' :
      'A gentle hop. The butter stays on top. There’s another notch on that spring.',
    reason:['The little brass brake checks the spin of a heavy slice. Even at full power the toast makes one complete turn.',
      'A tooth is missing from the brake. The extra weight of the butter buys the slice another half turn at full power.'],
    fate:[
      'Breakfast in bed is a hit. For the first time in living memory, the duvet is dry.',
      'The city breakfast hall orders six hundred. By Tuesday every plate is wearing a butter moustache.',
      'The bakery takes its perfectly good idea abroad. Our hotels still deliver toast by individual porter.',
      'The inventor quietly sells it to a wallpaper firm. Their paste is already butter-side down.'
    ]
  },
  {
    id:'rain', title:'The Snail Shelter', maker:'Dewdrop Mutual', number:629, start:[false,true],
    claim:'“Our travelling umbrella keeps a snail completely dry, from the lightest drizzle to a sideways storm.”',
    controls:[['Wind','Still','Gusty'],['Rain','Drizzle','Downpour'],['Sprinkle','Raining']],
    hint:'The little hinged gutter looks awfully light. Check how it behaves in a crosswind.',
    ready:(a,b)=>a ? b ? 'A gale and a proper downpour. The gutter has filled to the brim.' : 'Sideways drizzle. Just enough water to tickle a very small chin.' : 'Straight rain selected. The snail has brought a book.',
    fault:(a,b)=>a && !b,
    see:(a,b,bad)=>bad ? 'One bead rolls off the raised gutter and lands squarely between the snail’s eyes.' :
      a && b ? 'The heavy rain holds the gutter down. The snail turns a dry page. What about lighter rain?' :
      a ? 'The breeze lifts a corner, then the hinge pulls it shut. Even the antennae stay dry.' :
      'Rain slides off both edges. A completely dry snail. The wind vane hasn’t moved.',
    reason:['A counterweight keeps the gutter level. It catches even the light drops that blow under the rim.',
      'The hinge has no counterweight. A gust lifts the empty gutter in drizzle. Heavy rain weighs it shut again.'],
    fate:[
      'The garden post resumes in all weather. Letters arrive dry, if several growing seasons late.',
      'Rain gets in. A class action inches its way toward the courthouse. You have ample time to prepare.',
      'The snail takes a job indoors. For the rest of the summer the lettuce is delivered by hand.',
      'The umbrella is recalled. The snail finds a cheaper shelter under the recall notice.'
    ]
  },
  {
    id:'hush', title:'The Hushophone', maker:'Siesta Works', number:187, start:[true,false],
    claim:'“Catches snores of every pitch and length. Even a canary sleeping beside the outlet won’t wake up.”',
    controls:[['Pitch','Squeak','Bass'],['Breath','Short','Long'],['Snore','Snoring']],
    hint:'Most of the barrel is hollow. A long, low note might find just the right frequency.',
    ready:(a,b)=>a ? b ? 'The bellows are full. The snore is pitched two octaves below a worried bull.' : 'A brief rumble, suitable for a nap on the tram.' : 'A fine nasal whistle. The canary has tucked its head under one wing.',
    fault:(a,b)=>a && b,
    see:(a,b,bad)=>bad ? 'The barrel hums like a cathedral pipe. The canary opens both eyes and sings the hour.' :
      a && b ? 'A low rumble goes in. A faint sigh comes out. The canary sleeps right through it.' :
      a ? 'One soft thump. No movement in the nest. The barrel is still vibrating, though.' :
      'The squeak disappears into the felt. A small feather rises and falls with the sleeper’s breathing.',
    reason:['A felt baffle breaks up the long bass notes. The outlet is quiet at every setting.',
      'The felt baffle is too short. A sustained bass note sets the whole barrel humming like a second throat.'],
    fate:[
      'The opera house buys twelve for the cheap seats. For once the tenor can finish a soft passage.',
      'Every snore comes out in harmony. The canary forms a quartet with three retired tuba players.',
      'The canary appeals. A month of peaceful sleep has been lost on a technicality.',
      'The barrel is fitted to the town clock. It now snores a rich B-flat at noon.'
    ]
  },
  {
    id:'crumb', title:'The Crumb Butler', maker:'The Small Sweep', number:508,
    claim:'“Takes every crumb and leaves the whole biscuit untouched, even right by the nozzle on turbo.”',
    controls:[['Biscuit','Far away','Up close'],['Suction','Mild','Turbo'],['Sweep','Sweeping']],
    hint:'The nozzle has quite an appetite. Make sure a whole biscuit won’t fit through those teeth.',
    ready:(a,b)=>a ? b ? 'One biscuit at the mouth of a small hurricane. The tea has gone cold.' : 'The biscuit is in nibbling distance. The motor is on its best behaviour.' : 'The biscuit sits at a respectable distance. Crumbs lie in the usual places.',
    fault:(a,b)=>a && b,
    see:(a,b,bad)=>bad ? 'The table is spotless. A whole, very surprised biscuit is visible through the dust jar.' :
      a && b ? 'Every crumb is in the jar. The biscuit rattles against a brass tooth, then settles back on the table.' :
      a ? 'Crumbs gone. The biscuit stays put, but the motor has a faster setting.' :
      'The floor is clean. The biscuit is intact, a good six inches from the nozzle.',
    reason:['The middle tooth is just long enough to stop a whole biscuit. Crumbs slip through on either side.',
      'The middle tooth fell out during assembly. On turbo a nearby biscuit goes straight into the dust jar.'],
    fate:[
      'Tea is served on immaculate linen. The only thing anyone can find to complain about is the tea.',
      'The entire municipal biscuit reserve vanishes. The Butler declines to comment through a mouthful of shortbread.',
      'The palace returns to its old system. A trained mouse collects the crumbs and a generous commission.',
      'The manufacturer adds a coin slot and relaunches the machine as an extremely honest biscuit bank.'
    ]
  },
  {
    id:'egg', title:'The Eggspress', maker:'Shell Mail Ltd.', number:873, start:[false,true],
    claim:'“Sends a raw egg through the pneumatic post without a single crack. No wrapping necessary, even by express.”',
    controls:[['Packing','Padded','Bare egg'],['Postage','Standard','Express'],['Dispatch','In transit']],
    hint:'The receiving tray has a spring underneath it. Paper padding could hide a very hard landing.',
    ready:(a,b)=>a ? b ? 'No cushioning. Express postage paid. The egg is reconsidering its travel plans.' : 'The shell is bare. Standard post should give it a leisurely ride.' : 'Three turns of yesterday’s newspaper. Superb protection, dreadful reading.',
    fault:(a,b)=>a && b,
    see:(a,b,bad)=>bad ? 'Delivery took half a second. The yolk arrived first. Two pieces of shell followed.' :
      a && b ? 'The tray dips, springs back and presents one perfect, unwrapped egg. No cracks.' :
      a ? 'A soft click. The shell holds. Standard post is the scenic route.' :
      'A safe arrival. The paper has a sharp dent in it, but the shell underneath is intact.',
    reason:['A long spring gives the tray room to slow down. Even a bare express egg has a soft landing.',
      'The short spring bottoms out at express speed. Without paper padding, the bare egg hits solid brass.'],
    fate:[
      'The first egg arrives before the order for it. The post office politely asks you to date your breakfasts.',
      'The morning post is scrambled. Every letter in the district comes with complimentary yolk.',
      'A rival town opens the first egg terminal. Our hens must still commute to the breakfast table.',
      'The post office cancels its order. A nearby café buys the prototype and two hundred little forks.'
    ]
  }
];

let queue, position, shift=0, record, app, setting, trials, note, running, ruled, result, sound=false, audioContext;
const two = n => String(n).padStart(2,'0');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const cross = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg>';
const tick = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12l6 6L21 5"/></svg>';
const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h18m-7-7 7 7-7 7"/></svg>';
const initialSettings = () => app.start ? [...app.start] : [false,false];

function chime(notes) {
  if(!sound || !audioContext) return;
  const ctx=audioContext;
  if(ctx.state==='suspended') ctx.resume().catch(()=>{});
  notes.forEach(([hz,delay=0,duration=.08,volume=.05],i)=>{
    const at=ctx.currentTime+delay;
    const gain=ctx.createGain(), osc=ctx.createOscillator();
    osc.type=i%2 ? 'sine':'triangle';
    osc.frequency.setValueAtTime(hz,at);
    osc.frequency.exponentialRampToValueAtTime(hz*.84,at+duration);
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(volume,at+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(gain);gain.connect(ctx.destination);
    osc.start(at);osc.stop(at+duration+.01);
  });
}
$('audio').onclick=()=>{
  try {
    audioContext ||= new (window.AudioContext||window.webkitAudioContext)();
    sound=!sound;
    $('audio').setAttribute('aria-pressed',String(sound));
    $('audio').title=sound?'Sound on':'Sound off';
    chime([[650],[960,.07,.17]]);
  } catch {
    $('audio').title='Audio unavailable';
    $('audio').disabled=true;
  }
};
$('help').onclick=()=>$('manual').showModal();
document.querySelectorAll('#manual button').forEach(button=>button.onclick=()=>$('manual').close());
for(const dialog of document.querySelectorAll('dialog')){
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) dialog.close();
  });
}

function begin(){
  shift++;
  const previous = queue;
  queue=applications.map((entry,i)=>{
    const original=[true,false,true,false,true][i];
    const flawed = shift===1 ? original : shift===2 ? !original : Math.random()>.5;
    return {...entry,flawed};
  });
  if(shift>2){
    // Always include both kinds of ruling and at least one changed machine.
    if(queue.every(item=>item.flawed===queue[0].flawed)) queue[2].flawed=!queue[0].flawed;
    if(queue.every(item=>item.flawed===previous.find(old=>old.id===item.id).flawed)){
      queue.forEach(item=>item.flawed=!item.flawed);
    }
  }
  if(shift>1) for(let i=queue.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [queue[i],queue[j]]=[queue[j],queue[i]];
  }
  position=0;record=[];openFile();
}
function progress(){
  $('docket').textContent='File '+two(position+1)+' / '+two(queue.length);
  $('marks').innerHTML=queue.map((_,i)=>'<i class="'+(record[i]?(record[i].correct?'win':'loss'):i===position?'current':'')+'"></i>').join('');
  const regrets=record.filter(r=>!r.correct).length;
  $('tally').textContent=record.length+' ruled · '+regrets+' regret'+(regrets===1?'':'s');
}
function openFile(){
  app=queue[position];setting=initialSettings();trials=new Map();running=false;ruled=false;result=false;note=app.hint;
  $('fig').textContent='Fig. '+two(position+1);
  $('mobile-title').textContent=app.title;
  $('tab').textContent='Application № '+app.number+'–'+two(shift);
  $('reset').disabled=false;
  $('file').innerHTML=
    '<div class="file-head">'+app.maker+'</div>'+
    '<h2 id="name" tabindex="-1">'+app.title+'</h2>'+
    '<p class="claim">'+app.claim+'</p>'+
    '<section class="notes"><div class="notehead"><span>Bench notes</span><button type="button" id="log" title="Review tested settings"></button></div>'+
    '<p id="note" role="status" aria-live="polite"></p></section>'+
    '<div><div class="eyebrow" id="invitation"></div><div class="verdicts">'+
    '<button type="button" class="stamp" id="reject">'+cross+'Reject</button>'+
    '<button type="button" class="stamp" id="patent">'+tick+'Patent</button></div></div>';
  $('reject').onclick=()=>rule(false);
  $('patent').onclick=()=>rule(true);
  $('log').onclick=showLog;
  $('controls').innerHTML=app.controls.map((c,i)=>
    '<button type="button" class="key" aria-keyshortcuts="'+(i+1)+'" data-control="'+i+'"><i aria-hidden="true">'+(i+1)+'</i><span>'+c[0]+'<small></small></span></button>').join('');
  progress();paint();
  if(position>0 || shift>1){
    $('name').focus({preventScroll:true});
    $('bench').scrollIntoView({block:'nearest'});
  }
}

function paint(){
  const [a,b]=setting;
  const bad=app.flawed && app.fault(a,b);
  const state={a,b,bad,flawed:app.flawed,running,result,ruled};
  $('plate').innerHTML=drawPlate(app.id,state,app.title);
  $('caption').textContent=ruled?'Decisive test · '+app.title:running?'Trial in progress…':result?'Trial complete · See bench notes':trials.has(setting.join('/'))?'Setting already tried · See test record':'Adjust parts 1 and 2 · Press 3 to test';
  $('bench').setAttribute('aria-busy',String(running));
  $('reset').disabled=running||ruled;
  document.querySelectorAll('.key').forEach((el,i)=>{
    const stateLabel=i<2?app.controls[i][Number(setting[i])+1]:running?app.controls[2][1]:ruled?'Filed':result?'Again':'Run test';
    el.querySelector('small').textContent=stateLabel;
    if(i<2) el.setAttribute('aria-pressed',String(setting[i]));
    el.setAttribute('aria-disabled',String(running||ruled));
    el.disabled=ruled;
    el.title=ruled?'Decision filed':i<2?'Switch to '+app.controls[i][setting[i]?1:2]:'Test this configuration';
    el.setAttribute('aria-label',app.controls[i][0]+', '+stateLabel);
  });
  if(ruled) return;
  $('note').textContent=note;
  $('log').textContent=trials.size+' / 4 tried'+(trials.size?' ↗':'');
  $('log').disabled=!trials.size||running;
  $('log').setAttribute('aria-label',trials.size+' of 4 combinations tried. Review test record');
  $('invitation').textContent=running?'Please stand back…':trials.size?'Does the claim hold up?':'Run a test to unlock your stamps';
  $('patent').disabled=$('reject').disabled=running||!trials.size;
}

function control(i){
  if(ruled||running||document.querySelector('dialog[open]')) return;
  if(i<2){
    setting[i]=!setting[i];
    chime([[setting[i]?500:340],[190,.035,.075]]);
    result=false;note=app.ready(...setting);paint();return;
  }
  const [a,b]=setting;
  const bad=app.flawed&&app.fault(a,b);
  running=true;result=false;note='Trial under way. Keep fingers, feathers and neckties clear.';paint();
  const sounds={
    toast:[[130],[460,.08,.23],[850,.22,.19]],
    rain:[[760,0,.2],[810,.09,.16],[520,.24,.21],[640,.36,.19]],
    hush:[[a?136:499,0,b ? .56 : .19,.08],[a?87:298,.08,b ? .55 : .15]],
    crumb:[[195,0,.3],[315,.13,.3],[389,.22,.33]],
    egg:[[410,0,.22],[765,.13,.33],[422,.33,.2]]
  };
  chime(sounds[app.id]);
  let remaining=reduceMotion.matches?0:730;
  let previous=performance.now();
  function finishTrial(now){
    if(!document.hidden)remaining-=Math.min(80,now-previous);
    previous=now;
    if(document.hidden||remaining>0){requestAnimationFrame(finishTrial);return}
    result=true;running=false;note=app.see(a,b,bad);
    trials.set(setting.join('/'),{a,b,note});
    chime([[208,0,.11],[401,.03,.13]]);
    paint();
  }
  requestAnimationFrame(finishTrial);
}

$('bench').addEventListener('click',e=>{
  const button=e.target.closest('[data-control]');
  if(button) control(Number(button.dataset.control));
});
$('reset').onclick=()=>{
  if(ruled||running) return;
  setting=initialSettings();result=false;note=app.hint;chime([[330],[260,.065]]);paint();
};
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.shiftKey||document.querySelector('dialog[open]')) return;
  if(['1','2','3'].includes(e.key)) { e.preventDefault();control(Number(e.key)-1); }
});

function rule(approve){
  if(ruled||running||!trials.size) return;
  ruled=true;
  const correct=approve!==app.flawed;
  const regret=app.fate[(approve?0:2)+Number(app.flawed)];
  record.push({title:app.title,correct,approve});
  // Display the decisive configuration, including a fault the judge missed.
  setting=[[false,false],[false,true],[true,false],[true,true]].find(([a,b])=>app.fault(a,b));result=true;
  paint();progress();
  chime([[105,0,.16,.13],[70,.035,.19,.1],...(correct?[[587,.24,.17],[880,.34,.29]]:[[260,.22,.19],[174,.39,.29]])]);
  $('file').innerHTML='<div class="file-head">'+app.title+'</div>'+
    '<div class="ruling '+(approve?'good':'bad')+'">'+(approve?'Patented':'Rejected')+'</div>'+
    '<h2 tabindex="-1" id="finding">'+(correct?'Sound ruling!':'One regret…')+'</h2>'+
    '<p class="claim">'+regret+'</p><p class="reason">'+app.reason[Number(app.flawed)]+'</p>'+
    '<button class="primary" type="button" id="next">'+(position===queue.length-1?'Read shift report':'Next invention')+arrow+'</button>';
  $('next').onclick=()=>{
    if(position===queue.length-1){report();return;}
    position++;openFile();
  };
  $('finding').focus({preventScroll:true});
  $('folder').scrollIntoView({block:'nearest'});
}
function showLog(){
  if(!trials.size||running||ruled) return;
  const panel=$('report');
  const entries=[...trials.values()];
  panel.innerHTML='<div class="overline">Test record · '+app.number+'</div><h2 id="report-title">'+app.title+'</h2>'+
    entries.map(({a,b,note},i)=>'<div class="row"><b>'+app.controls[0][1+Number(a)]+' · '+app.controls[1][1+Number(b)]+'</b><button type="button" class="recall" data-recall="'+i+'">Show trial</button></div><p>'+note+'</p>').join('')+
    '<button class="primary" type="button" id="done">Back to the bench</button>';
  panel.querySelectorAll('.recall').forEach(button=>button.onclick=()=>{
    const trial=entries[Number(button.dataset.recall)];
    setting=[trial.a,trial.b];result=true;note=trial.note;
    panel.close();paint();$('bench').scrollIntoView({block:'nearest'});
  });
  $('done').onclick=()=>panel.close();panel.showModal();
}
function report(){
  const score=record.filter(r=>r.correct).length;
  const rank=['Chief of Unfortunate Events','Junior Paperweight','Assistant to the Gavel','Acting Magistrate','First-Class Inspector','Grand Arbiter of Gadgets'][score];
  const panel=$('report');
  panel.innerHTML='<div class="overline">Shift '+two(shift)+' · '+score+' of 5 correct</div>'+
    '<h2 id="report-title">'+rank+'</h2><p>'+(score===5?'Five sound rulings. You may keep the big wig.':score>2?'The office will survive. The complaints drawer is still closing all the way.':'The complaints drawer has resigned. Please accept this complimentary smaller wig.')+'</p>'+
    record.map(r=>'<div class="row"><b role="img" aria-label="'+(r.correct?'Correct':'Incorrect')+'" class="'+(r.correct?'good':'bad')+'">'+(r.correct?'✓':'×')+'</b><span>'+r.title+'</span><b>'+(r.approve?'Patented':'Rejected')+'</b></div>').join('')+
    '<button class="primary" id="again" type="button">New shift · revised machines '+arrow+'</button><button type="button" class="back" id="close-report">Return to last file</button>';
  $('again').onclick=()=>{panel.close();begin()};
  $('close-report').onclick=()=>panel.close();
  panel.showModal();
}
begin();

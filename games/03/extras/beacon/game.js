(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const icon = name => '<svg aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pages = ['intro','play','record','end'];
  const words = ['Rail','Sky'];
  const clock = ['23:00','00:00','01:00','02:00','03:00','04:00','05:00'];
  const weather = ['Light snow','Crosswind','Whiteout','Whiteout','Snowfall','First light'];
  const targets = [[46,132],[76,158],[28,119],[62,144],[17,105],[89,166]];
  const tolerance = [5,4,3,3,4,5];
  const opening = '“It’s Liv. I’ve got thirty-six passengers aboard. The snow’s taken the track. Can you light the markers for us?”';
  const messages = [
    [
      '“Liv here. Everybody’s safe.” The time stamp says 05:00. Dawn hasn’t happened yet.',
      '“There’s a siding at the second lamp. The points are frozen, but the old acoustic relay still works.”',
      '“Send these three notes and it’ll switch us onto the siding. I know it works. I can hear you playing them right now.”'
    ],
    [
      '“Northpass, this is the survey ship Juniper. We’ve lost our way in the dark.” The pilot has your sister’s laugh.',
      '“Our captain is my grandmother. Her name is Liv. Fifty-nine years ago tonight, she drove the last train across the pass.”',
      '“Your signal reaches us through a fold in the sky. Echo this chord and we can get home.” Thirty-six voices hum in unison.'
    ]
  ];
  const silence = [
    'The emergency line is open. Through the static, Liv counts the passengers by name.',
    'A little boy asks Liv if she’s ever driven a train through a cloud. “Only on Thursdays,” she says.',
    'Ice taps the dome like a handful of rice. Your sister used to sleep through storms with the radio on.',
    'A low rumble rolls down the mountain. For a moment every needle on the desk points north.',
    'Someone on the train is passing a thermos down the aisle. You can hear cups knocking together.',
    'A band of pale light opens over the pass. Liv whistles the first three notes of an old song.'
  ];

  // A hand-cut, two-line title with a low, icy bevel.
  const glyphs = {
    B:['1111110','1100011','1100011','1111110','1100011','1100011','1100011','1111110'],
    E:['1111111','1100000','1100000','1111110','1100000','1100000','1100000','1111111'],
    A:['0111110','1100011','1100011','1100011','1111111','1100011','1100011','1100011'],
    C:['0111110','1100011','1100000','1100000','1100000','1100000','1100011','0111110'],
    O:['0111110','1100011','1100011','1100011','1100011','1100011','1100011','0111110'],
    N:['1100011','1110011','1110011','1111011','1101111','1100111','1100111','1100011'],
    K:['1100011','1100110','1101100','1111000','1111000','1101100','1100110','1100011'],
    P:['1111110','1100011','1100011','1100011','1111110','1100000','1100000','1100000'],
    R:['1111110','1100011','1100011','1111110','1111000','1101100','1100110','1100011']
  };
  function cutTitle() {
    let markup='';
    for(const [row,word] of ['BEACON','KEEPER'].entries()) {
      let path='';
      for(const [pos,char] of [...word].entries()) {
        glyphs[char].forEach((bits,y)=>{
          for(const run of bits.matchAll(/1+/g)) {
            const w=run[0].length;
            path+='M'+(pos*8+run.index)+' '+(y+row*10)+'h'+w+'v1h-'+w+'Z';
          }
        });
      }
      const colors=row?['#96f4e3','#72dad5','#60b6ce','#2f6381']:['#fff9df','#fff1ca','#ffda98','#b36a4c'];
      markup+='<defs><linearGradient id="t'+row+'" x1="0" x2="0" y1="0" y2="100%"><stop stop-color="'+colors[0]+'"/><stop offset=".74" stop-color="'+colors[1]+'"/><stop offset="1" stop-color="'+colors[2]+'"/></linearGradient></defs>';
      markup+='<path d="'+path+'" transform="translate(0 .55)" fill="'+colors[3]+'"/><path d="'+path+'" fill="url(#t'+row+')"/>';
    }
    $('title').innerHTML=markup;
  }
  cutTitle();

  let mode='intro', state, selection, history=[];
  let audio, sound=false, activeTimer=0, time=0, dialogType='';
  const canvas=$('wave'), c=canvas.getContext('2d');
  const label = n => String(n).padStart(3,'0')+'°';
  const count = (n,word) => n+' '+word+(n===1?'':'s');
  const target = () => targets[state.step][state.channel];
  const aligned = () => Math.abs(state.bearing-target())<=tolerance[state.step];
  const frozen = () => state.frost===2 && !state.heat;
  const cost = () => Number(state.dish)+Number(state.rail)+Number(state.heat);
  const complete = n => state.parts[n]===3;
  const lit = () => state.lamps===4;
  const announce = text => { $('announcement').textContent=text; };
  function tone(notes,length=.1) {
    if(!sound||!audio||document.hidden) return;
    notes.forEach((f,i)=>{
      const x=audio.createOscillator(),gain=audio.createGain();
      const start=audio.currentTime+i*length*.85;
      x.type='sine';x.frequency.value=f;
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(.037,start+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,start+length);
      x.connect(gain);gain.connect(audio.destination);
      x.start(start);x.stop(start+length+.01);
    });
  }
  $('sound').onclick=async () => {
    try {
      if(!audio) audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended') await audio.resume();
      sound=!sound;
      $('sound').setAttribute('aria-pressed',String(sound));
      $('sound').title=sound?'Turn sound off':'Turn sound on';
      $('sound').innerHTML=icon(sound?'sound':'mute')+'<span>Sound '+(sound?'on':'off')+'</span>';
      if(sound) tone([440,660],.13);
      else await audio.suspend();
    } catch {
      sound=false;$('sound').disabled=true;$('sound').title='Audio unavailable';
      $('sound').innerHTML=icon('mute')+'<span>Unavailable</span>';
      announce('Sound unavailable. Every signal also appears as text.');
    }
  };

  function show(page) {
    mode=page;
    document.body.dataset.mode=page;
    pages.forEach(p=>$(p).hidden=p!==page);
    $('guide').hidden=page==='intro';
    $('pause').hidden=page!=='play'&&page!=='record';
    window.scrollTo(0,0);
    $(({intro:'start',play:'clock',record:'recordTitle',end:'endTitle'})[page]).focus({preventScroll:true});
  }
  function begin() {
    state={step:0,battery:12,frost:0,lamps:0,parts:[0,0],bearing:91,channel:0,dish:true,rail:true,heat:false,log:[]};
    history=[];selection=null;
    show('play');refresh();tone([294,440,587],.15);
    announce('Watch one. Route power, then align the dish using the slider. Press H for the field manual.');
  }
  $('start').onclick=$('restart').onclick=begin;
  $('home').onclick=()=>{show('intro');scenery.build();};

  // The trace is also a ruler. The target band and numerical cue remain
  // available when animation or sound is disabled.
  function trace(t) {
    if(mode!=='play') return;
    const w=canvas.width,h=canvas.height;
    const inset=9*w/Math.max(1,canvas.clientWidth);
    const x=deg=>inset+(w-2*inset)*deg/180;
    const online=state.dish&&!frozen()&&state.battery>0;
    const color=state.channel?'#73ead0':'#ffce83';
    c.clearRect(0,0,w,h);
    const band=(w-2*inset)*tolerance[state.step]/180,tx=x(target());
    c.fillStyle=color+'2d';c.fillRect(tx-band,0,band*2,h);
    c.fillStyle=color;c.fillRect(tx-1,0,2,h);
    c.beginPath();c.moveTo(tx-9,0);c.lineTo(tx+9,0);c.lineTo(tx,10);c.fill();
    c.fillStyle='#7792ae';
    for(let i=0;i<=180;i+=5) c.fillRect(x(i)-1,h-(i%30===0?13:6),2,13);
    const boost=online?Math.max(.06,1-Math.abs(target()-state.bearing)/56):0;
    c.lineWidth=3;c.strokeStyle=online?color:'#6b87a0';c.beginPath();
    for(let i=0;i<=w;i+=2) {
      const phase=i/25+t*3;
      const shape=state.channel?Math.sin(phase*.89)*.78+.22*Math.sin(phase*2.67):
        Math.sin(phase*.7)*.7+Math.sin(phase*2.1)*.3;
      const noise=(Math.sin(phase*4+i*.77)+.6*Math.sin(i*.22-t*12)+.48*Math.sin(i*2.2+t*19));
      const y=h*.48+boost*47*shape+(online?1-boost:.09)*11*noise;
      c.lineTo(i,y);
    }
    c.stroke();
    c.fillStyle='#f9fbff';c.fillRect(x(state.bearing)-1.5,8,3,h-8);
  }
  function animate() {
    clearTimeout(activeTimer);
    if(document.hidden||$('modal').open) return;
    scenery.paint(time);trace(time);
    if(reduced.matches) return;
    time+=.07;
    activeTimer=setTimeout(animate,70);
  }
  reduced.addEventListener('change',animate);
  animate();

  function refresh() {
    const s=state;
    scenery.build(s.step,s.lamps);
    $('watch').textContent=s.step+1;
    $('clock').textContent=clock[s.step];
    $('weather').textContent=weather[s.step];
    $('lamps').innerHTML=Array.from({length:4},(_,i)=>'<i class="'+(i<s.lamps?'lit':'')+'"></i>').join('');
    $('distance').textContent=s.lamps+' / 4 lamps';
    const remaining=6-s.step;
    const canLightFour=4-s.lamps<=Math.min(remaining,s.battery);
    const missingRail=3-s.parts[0],missingLamps=Math.max(0,2-s.lamps);
    const thaw=missingRail>2-s.frost?1:0;
    const canUseSiding=Math.max(missingRail,missingLamps)<=remaining&&missingRail+missingLamps+thaw<=s.battery;
    $('objective').textContent=lit()?'Train clear. Finish a signal for the dawn broadcast.':
      canLightFour?'Light four markers to guide Liv through the pass.':
      canUseSiding?'Two lamps and a full Rail tape can open the siding.':
      'The crossing is out of reach. Each lamp helps the search.';
    $('charge').textContent=s.battery+' / 12 cells';
    $('undo').disabled=history.length===0;
    $('log').textContent='Log ('+(s.log.length+1)+')';
    const entry=s.log.at(-1);
    $('latest').innerHTML=entry?
      '<div class="stamp '+(entry.channel===1?'good':'')+'"><span>'+entry.title+'</span>'+entry.when+'</div><p>'+entry.message+'</p><small>'+entry.summary+'</small>':
      '<div class="stamp"><span>Liv · Train 36</span>22:58</div><p>'+opening+'</p><small>Collect three fragments from a signal. At dawn, one tape goes on the air.</small>';
    update();
  }

  function constraint() {
    if(cost()>state.battery) return 'Over budget. Switch off '+count(cost()-state.battery,'instrument')+'.';
    if(state.dish&&frozen()) return 'Dish frozen. Turn on the heater or switch off the dish.';
    if(state.dish&&complete(state.channel)) return 'Signal complete. Change channels or switch off the dish.';
    if(state.dish&&!aligned()) return 'Align the dish to capture a '+words[state.channel]+' fragment.';
    return '';
  }
  function update() {
    const s=state;
    const warning=constraint(),online=s.dish&&!frozen();
    const charge=s.battery-cost(),ice=s.heat?0:Math.min(2,s.frost+1);
    $('usage').textContent=charge<0?'Short by '+count(-charge,'cell'):count(cost(),'cell')+' this watch · '+charge+' left after';
    $('usage').classList.toggle('warn',charge<0);
    document.querySelector('.battery').innerHTML=Array.from({length:12},(_,i)=>'<i class="'+(i>=s.battery?'':i>=charge?'spent':'full')+'"></i>').join('');
    for(const id of ['dish','rail','heat']) {
      $(id).setAttribute('aria-pressed',s[id]);
      $(id).disabled=(s.battery===0&&!s[id])||(id==='rail'&&lit());
    }
    $('dishText').textContent=!s.dish?'No reception':frozen()?'Frozen':'Receive one part';
    $('railText').textContent=lit()?'Train clear':s.rail?'Light next lamp':'Hold position';
    $('heatText').textContent=s.heat?'Clear all ice':s.frost===2?'Dish iced over':'Ice rises to '+ice+'/2';
    $('heatText').classList.toggle('warn',frozen());
    $('ice').textContent=s.heat?'Ice → 0/2':'Ice '+s.frost+'/2';
    $('ice').className='aside '+(frozen()?'warn':s.heat?'good':'');
    ['track','sky'].forEach((id,i)=>{
      $(id).setAttribute('aria-pressed',i===s.channel);
      $(id).querySelector('span').textContent=s.parts[i]+'/3';
    });
    $('scope').classList.toggle('sky',s.channel===1);
    $('target').textContent='Target '+label(target());
    $('dial').value=s.bearing;
    $('dial').setAttribute('aria-valuetext',s.bearing+' degrees. Target '+target()+' degrees. '+(aligned()?'Aligned.':''));
    $('heading').textContent=label(s.bearing);
    $('minus').disabled=s.bearing===0;$('plus').disabled=s.bearing===180;
    const delta=target()-s.bearing;
    $('signal').textContent=!s.dish?'Dish off':frozen()?'Frozen':complete(s.channel)?'Complete':aligned()?'Locked':(delta>0?'Right ':'Left ')+Math.abs(delta)+'°';
    $('hint').textContent=!s.dish?'Turn on the dish to receive a fragment.':frozen()?'Heater needed to free the dish.':complete(s.channel)?'All three fragments are stored.':
      aligned()?'Signal locked · within ±'+tolerance[s.step]+'°':'Slide the white line into the colored band.';
    $('hint').className=online&&aligned()?'good':frozen()?'warn':'';
    const plan=[];
    if(s.dish) plan.push(words[s.channel]+' '+(s.parts[s.channel]+1)+'/3');
    if(s.rail) plan.push('Lamp '+(s.lamps+1)+'/4');
    if(s.heat) plan.push('Thaw dish');
    $('plan').textContent=warning||(plan.length?'Ready · '+plan.join(' · '):s.battery?'No power routed. The train will wait.':'Battery empty. Your stored fragments are safe.');
    $('plan').className=warning?'warn':plan.length?'good':'';
    $('advance').disabled=!!warning;
    $('advance').querySelector('span').textContent=!s.battery?'Wait for dawn':s.step===5?'Finish watch':!cost()?'Wait one hour':'Run watch';
    trace(time);
  }

  function adjust(value) {
    const old=aligned();
    state.bearing=Math.min(180,Math.max(0,Math.round(Number(value))));
    if(aligned()&&!old&&state.dish&&!frozen()) tone([523,784],.085);
    update();
  }
  function changeChannel(index) {
    state.channel=index;update();tone(index?[493,659]:[370,494],.08);
  }
  $('track').onclick=()=>changeChannel(0);
  $('sky').onclick=()=>changeChannel(1);
  $('dial').oninput=e=>adjust(e.target.value);
  $('minus').onclick=()=>adjust(state.bearing-1);
  $('plus').onclick=()=>adjust(state.bearing+1);
  function pointAt(e) {
    const r=$('dial').getBoundingClientRect();
    adjust(180*(e.clientX-r.left-9)/(r.width-18));
  }
  $('scope').onpointerdown=e=>{
    if(e.target===$('dial')||e.button!==0) return;
    $('scope').setPointerCapture(e.pointerId);
    $('dial').focus({preventScroll:true});pointAt(e);
  };
  $('scope').onpointermove=e=>{if($('scope').hasPointerCapture(e.pointerId)) pointAt(e);};
  for(const id of ['dish','rail','heat']) {
    $(id).onclick=()=>{state[id]=!state[id];tone(state[id]?[350,570]:[330,215],.055);update();};
  }

  function advance() {
    if(mode!=='play'||constraint()) return;
    const s=state;
    history.push({...s,parts:[...s.parts],log:[...s.log]});
    const spending=cost(),ch=s.channel;
    const summary=[];
    let message=silence[s.step],title='Emergency line';
    if(s.dish){
      message=messages[ch][s.parts[ch]++];
      title=words[ch]+' · '+s.parts[ch]+'/3';
      if(complete(ch)) summary.push(words[ch]+' complete');
    }
    if(s.rail) {s.lamps++;summary.push(lit()?'Train clear':'Lamp '+s.lamps+' lit');}
    else if(!lit()) summary.push('Train waiting');
    s.battery-=spending;
    s.frost=s.heat?0:Math.min(2,s.frost+1);
    if(s.heat) summary.push('Ice cleared');
    else if(s.frost===2) summary.push('Dish iced over');
    summary.push(count(spending,'cell')+' spent');
    s.log.push({channel:s.dish?ch:null,when:clock[s.step],title,message,summary:summary.join(' · ')});
    s.early=s.battery===0&&s.step<5;
    s.step=s.battery===0?6:s.step+1;
    s.heat=false;
    if(lit()) s.rail=false;
    if(complete(ch)) s.channel=1-ch;
    if(!s.battery) s.dish=s.rail=false;
    tone(s.dish?(ch?[392,494,587]:[392,330,294]):[247,330],.135);
    if(s.step===6) {record();return;}
    refresh();
    announce('Watch '+(s.step+1)+'. '+summary.join('. ')+'. '+s.battery+' cells remaining.');
    if(window.innerWidth<=620) $('latest').scrollIntoView({block:'nearest'});
  }
  function undo() {
    if(!history.length) return;
    state=history.pop();
    if(mode!=='play') show('play');
    refresh();tone([392,294],.09);
    announce('Restored watch '+(state.step+1)+'. '+state.battery+' cells available.');
  }
  $('instruments').onclick=()=>{
    $('dish').focus({preventScroll:true});
    document.querySelector('.power').scrollIntoView({block:'start'});
  };
  $('advance').onclick=advance;
  $('undo').onclick=$('back').onclick=undo;

  function record() {
    scenery.build(6,state.lamps);
    show('record');
    const s=state;
    selection=null;
    const safe=lit(),any=s.parts.some(Boolean);
    $('situation').textContent=(s.early?'The battery ran dry before dawn. ':'')+(safe?'All four lamps are lit. Liv’s train is clear of the pass.':
      s.lamps>=2?'Liv is waiting by lamp '+s.lamps+'. A complete Rail tape can still open the siding.':
      'Only '+count(s.lamps,'lamp')+' lit. Liv can’t reach the siding.')+
      (any?' Choose one signal to record and broadcast. The other will fade.':' No fragments came through. The recorder can only send a steady tone.');
    $('tapes').replaceChildren();
    for(const i of [0,1]) {
      const b=document.createElement('button');
      b.className='tape '+(i?'sky':'');
      b.setAttribute('aria-pressed','false');
      b.disabled=s.parts[i]===0;
      const effect=b.disabled?'No fragments captured.':!complete(i)?
        (i?'The chord is incomplete. The ship won’t get a fix.':'The relay needs all three notes. You can send Liv’s voice.'):
        i?'Return the chord to guide Juniper home.':safe?'Send the sound of the safe crossing back to Liv.':
        s.lamps>=2?'Switch the train onto the sheltered siding.':'The train is too far from the switch for the notes to work.';
      b.innerHTML='<span class="tape-title">'+icon(i?'sky':'rail')+words[i]+'<span>'+s.parts[i]+' / 3</span></span>'+
        messages[i].slice(0,s.parts[i]).map(msg=>'<span class="piece">'+msg+'</span>').join('')+
        '<span class="effect">'+effect+'</span>';
      b.onclick=()=>{
        selection=i;
        [...$('tapes').children].forEach((el,k)=>el.setAttribute('aria-pressed',k===i));
        $('send').disabled=false;
        $('send').innerHTML='Broadcast '+words[i]+icon('next');
        tone(i?[494,659]:[330,392]);
      };
      $('tapes').append(b);
    }
    $('send').disabled=any;
    $('send').innerHTML=(any?'Select a tape':'Send a tone')+icon('next');
  }

  function finish() {
    if(mode!=='record'||(selection===null&&state.parts.some(Boolean))) return;
    const rail=selection===0&&complete(0),sky=selection===1&&complete(1);
    const safe=lit()||(rail&&state.lamps>=2);
    let title,first,last;
    if(safe&&sky) {
      title='Two ways home';
      first='Four amber lights lead the train out of the pass. You wind the sky chord onto the reel. For a second, every window in the valley shines green.';
      last='“Northpass, we have the coast.” A second voice comes on, older by fifty-nine years. Your sister says, “I knew you’d still be up.”';
    } else if(safe&&rail&&!lit()) {
      title='The second lamp';
      first='Three notes pour down the mountain. The switch answers with a clunk. Liv eases all thirty-six passengers into the old tunnel as the pass disappears under snow.';
      last='At 05:00 she calls. “Liv here. Everybody’s safe.” Every breath matches the tape. This time you hear what came next. “Come down. I’ve made tea.”';
    } else if(safe&&rail) {
      title='A familiar voice';
      first='Liv hears her own voice from the far side of the storm. At the fourth lamp she repeats the words, just as you remember them. The loop closes.';
      last='That morning you count thirty-six sets of footprints on the platform. High above them, a chord dwindles to one held note, then silence.';
    } else if(sky) {
      title='The distant shore';
      first='The chord goes up. Juniper’s pilot calls back with the names of the islands below her. Then your sister’s emergency line goes quiet.';
      last=state.lamps?'The train spends another night in the pass. When the plow finds it, the passengers are sharing the last of the tea. Liv asks where you sent the music.':
        'With no lamps to follow, the rescue crews search the wrong valley. All morning you keep the line open, listening for a whistle.';
    } else if(safe) {
      title='Thirty-six tickets';
      first='The last carriage passes the fourth lamp. Liv leaves you a little stack of paper tickets, one for each passenger who asked to thank the keeper.';
      last=selection===null?'You send the only sound you have, a long steady tone. A child on the train whistles it all the way home.':
        'The unfinished recording plays twice before the reel runs out. For years you catch yourself humming the gap where the next sound should be.';
    } else if(state.lamps>0) {
      title='After the thaw';
      first='The train stops at the last light you gave it. The snowplow follows the markers and reaches the carriages a day late, just as the heating fails.';
      last=rail?'Your tape opens the siding a mile ahead of the train. In spring you and Liv carry a spare lamp up the pass and plant it at the switch.':
        'Liv stays with you that spring. The two of you spend every Sunday on the roof, building a second battery out of old tram parts.';
    } else {
      title='The open line';
      first='The daylight reveals a white valley without a single marker. The search teams split up at the river. No one can tell you which fork Liv took.';
      last='You leave the emergency line open. At dusk, through a storm of static, someone whistles the first three notes of an old song.';
    }
    $('outcome').textContent=selection===null?'Carrier tone':words[selection]+' broadcast';
    $('endTitle').textContent=title;
    $('epilogue').innerHTML='<p>'+first+'</p><p>'+last+'</p>';
    show('end');tone(sky?[392,494,587,784]:[392,370,294],.26);
  }
  $('send').onclick=finish;

  function dialog(kind) {
    dialogType=kind;
    const modal=$('modal'),body=$('content');
    let heading,markup;
    if(kind==='help') {
      heading='Field manual';
      markup='<p><b>Six watches until dawn.</b> Keep your sister Liv and thirty-six passengers safe. You have 12 cells. Every active switch spends one cell per watch. Time waits for you.</p>'+
        '<p><b>Rail beacon</b> lights one marker. Four guide the train clear. With at least two, a complete Rail recording can open a sheltered siding at dawn.</p>'+
        '<p><b>Dish</b> captures one fragment. Select Rail or Sky and slide the white line into the target band. Collect three parts to complete a signal. At dawn you can broadcast only one.</p>'+
        '<p><b>Heater</b> clears all ice for one watch, then turns off. Otherwise ice rises by one. At 2/2 the dish needs heat to work. A frozen dish can still be thawed.</p>'+
        '<p><b>Run watch</b> to commit your settings. Use the curved arrow to undo a watch, including at dawn. The Log keeps every message.</p>'+
        '<p class="controls">1 2 3 · Power switches<br>R / S · Rail / Sky &nbsp; ← → · Adjust bearing<br>Shift + ← → · 10° &nbsp; Enter · Run watch*<br>U · Undo &nbsp; H · Manual &nbsp; Esc · Pause or close<br>*When a button has focus, Enter activates it.</p>'+
        '<div class="buttons"><button class="main-button" id="dismiss">Understood '+icon('check')+'</button></div>';
    } else if(kind==='log') {
      heading='Receiver log';
      const entries=[{title:'Liv · Train 36',when:'22:58',message:opening},...state.log];
      markup=entries.map(e=>'<div class="log-entry"><div class="log-label '+(e.channel===1?'good':'')+'">'+e.title+'<span>'+e.when+'</span></div><p>'+e.message+'</p>'+(e.summary?'<small>'+e.summary+'</small>':'')+'</div>').join('');
    } else if(kind==='restart') {
      heading='Restart the night?';
      markup='<p>This clears your recordings and returns all twelve cells to the battery.</p>'+
        '<div class="buttons"><button class="main-button" id="again">Restart night</button><button class="plain" id="cancel">Keep playing</button></div>';
    } else {
      heading='Watch paused';
      markup='<p>'+clock[state.step]+' · '+count(state.battery,'cell')+' left · '+state.lamps+' of 4 lamps lit.</p>'+
        '<div class="buttons"><button class="main-button" id="dismiss">Resume '+icon('next')+'</button><button class="plain" id="reset">Restart night</button></div>';
    }
    $('modalHeading').textContent=heading;body.innerHTML=markup;
    if(!modal.open) modal.showModal();
    modal.scrollTop=0;clearTimeout(activeTimer);
    if($('dismiss')) $('dismiss').onclick=()=>modal.close();
    if($('reset')) $('reset').onclick=()=>dialog('restart');
    if($('cancel')) $('cancel').onclick=()=>modal.close();
    if($('again')) $('again').onclick=()=>{modal.close();begin();};
    ($('dismiss')||$('cancel')||$('close')).focus({preventScroll:true});
  }
  $('modal').onclose=()=>{dialogType='';animate();};
  $('close').onclick=()=>$('modal').close();
  $('manual').onclick=$('guide').onclick=()=>dialog('help');
  $('pause').onclick=()=>dialog('pause');
  $('log').onclick=$('history').onclick=()=>dialog('log');
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) {
      clearTimeout(activeTimer);
      if(!$('modal').open&&(mode==='play'||mode==='record')) dialog('pause');
      if(sound&&audio) audio.suspend().catch(()=>{});
    } else {
      if(sound&&audio) audio.resume().catch(()=>{});
      animate();
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented) return;
    const k=e.key.toLowerCase(),button=e.target.closest('button');
    if(e.repeat&&!['arrowleft','arrowright'].includes(k)) {
      if(k==='enter'||k===' ') e.preventDefault();
      return;
    }
    if($('modal').open) {
      if(k==='h'&&dialogType==='help') $('modal').close();
      return;
    }
    if(k==='h') {dialog('help');return;}
    if(mode==='intro'&&k==='enter'&&!button){e.preventDefault();begin();return;}
    if(mode!=='play'&&mode!=='record') return;
    if(k==='escape') {e.preventDefault();dialog('pause');return;}
    if(k==='u'){undo();return;}
    if(mode==='record') {
      if(k==='r'||k==='s') $('tapes').children[k==='r'?0:1].click();
      if(k==='enter'&&!button) $('send').click();
      return;
    }
    if(k==='r'||k==='s') changeChannel(k==='r'?0:1);
    if(['1','2','3'].includes(k)) $(['dish','rail','heat'][Number(k)-1]).click();
    if(k==='arrowleft'||k==='arrowright'){
      e.preventDefault();
      adjust(state.bearing+(k==='arrowright'?1:-1)*(e.shiftKey?10:1));
      $('dial').focus({preventScroll:true});
    }
    if(k==='enter'&&!button){e.preventDefault();$('advance').click();}
  });
})();

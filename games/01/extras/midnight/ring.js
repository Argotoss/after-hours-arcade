'use strict'
;(() => {
  const $ = id => document.getElementById(id)
  const views = $('views'), panel = $('panel'), dialog = $('dialog')
  const locations = ['North Pier','Coin Wash','Star Motel','9 Gull Lane']
  const places = [
    'The last passenger boat clears the channel at eleven. The pier light is on a separate circuit. It never goes out.',
    'Four drums, one out-of-order sign. They let you sit in here all night if you’re waiting for someone.',
    'The motel closed in June. Somebody still comes by every morning and fishes the pine needles out of the pool.',
    'The porch with the red door. There used to be a chalk line down the middle of those steps. Half each.'
  ]
  const descriptions = [
    'Empty wooden landing, orange ferry lights, lighthouse and dark water.',
    'Bright shop window with four round washing machines and a soda dispenser.',
    'A pink neon motel sign above a vacant swimming pool.',
    'Two porch lights, a red door and a rain puddle in the road.'
  ]
  // A station takes one new exposure each minute. The first four exposures
  // remember the walk. The second four carry its reply.
  const signals = [
    {
      lead:'Look at all four pictures. A person ought to have a reflection. Can a reflection have no person?',
      hint:'Check the water just beyond the end of the pier.',
      question:'Where is the visitor?',
      areas:[
        [46,77,83,41,'Inside the ferry office','Only empty chairs. The clerk left the lights on.'],
        [245,140,51,55,'In the water',''],
        [267,66,34,52,'Beside the lighthouse','The tower is locked. The keeper works from the mainland now.']
      ],
      title:'An empty pier',
      body:'A yellow raincoat hangs upside down in the water. On the boards above it, nothing. Not even a wet footprint.',
      after:'You know that little white star. You stitched it over a cigarette burn in the sleeve.',
      log:'A yellow coat in the harbor. The little white star is your handiwork.'
    },
    {
      lead:'The first reflection hasn’t moved. Somewhere else in town, a second one has just arrived.',
      hint:'The pool is closed for the season. Look below the diving rail.',
      question:'Where did she turn up next?',
      areas:[
        [44,53,85,40,'Behind the neon','Just a burnt-out tube and a nest of swallows.'],
        [232,58,98,36,'On the upper walkway','Nobody on the balcony. Every room has its curtains drawn.'],
        [168,142,58,55,'Under the pool surface','']
      ],
      title:'Two of her',
      body:'Same yellow hood. Same white stitch. The first one is still at the pier.',
      after:'Your sister used to say that water keeps the last face you show it. Both figures bend and put an ear to the surface.',
      log:'A second coat in the empty pool. Both figures listen at the surface.'
    },
    {
      lead:'A tiny metallic knock comes through the line. Another. This time the water is behind glass.',
      hint:'Check the round windows at the Coin Wash.',
      question:'Which window is she tapping?',
      areas:[
        [176,99,47,49,'The third washer',''],
        [43,99,47,49,'The first washer','There’s a single navy sock stuck to the drum.'],
        [237,33,40,40,'The round wall clock','A clock with no second hand. It can’t make that noise.']
      ],
      title:'Two little knocks',
      body:'Two taps on the glass. The code you made up in beds on opposite sides of a thin wall.',
      after:'Two for “I’m here.” Three for “Go home.” You still know how to answer.',
      log:'Your old code. Two taps mean “I’m here.” Three mean “Go home.”'
    },
    {
      lead:'The sound of your reply comes back through a storm drain. Where did she hear you?',
      hint:'Look at the patch of rainwater in front of number nine.',
      question:'Where is the fourth coat?',
      areas:[
        [134,55,42,37,'At the upstairs window','The curtains haven’t been opened in a year.'],
        [175,155,56,41,'In the rain on the street',''],
        [104,112,44,37,'At the mailbox','A red flag. A letter nobody has collected.']
      ],
      title:'The walk home',
      body:'She kneels in the puddle outside your old house. Her palms lie flat against the underside of the street.',
      after:'Your two knocks come out of the street drain. She lifts her head. For the first time, she’s looking right at you.',
      log:'The last coat, in the puddle outside your house. Keep the four stops in walking order.'
    },
    {
      lead:'A new guestbook entry. “It worked. I left you a word at every stop. The water won’t deliver them in order.”',
      hint:'Which shop has two moons in its windows?',
      question:'Where did the first word surface?',
      areas:[
        [313,29,69,32,'In the OPEN sign','That sign has been glowing for twenty-three years.'],
        [236,32,39,39,'On the clock face','The only marks on the clock are the hours.'],
        [143,99,253,50,'Across the four drums','']
      ],
      title:'Two moons',
      body:'The machines are unplugged. Two fill up with moonlight. Between them, somebody traces letters on the inside of the glass.',
      after:'Under your fingers the desk begins to tilt, very slowly, like the deck of a boat.',
      log:'Two moons in the machines. A word between them.',
      word:'AT'
    },
    {
      lead:'A light sweeps across your ceiling. Three seconds of white. Six of black. You remember that rhythm.',
      hint:'There should only be one lighthouse.',
      question:'Where is the second light?',
      areas:[
        [245,146,117,49,'Under the harbor',''],
        [148,55,26,45,'On the lamp post','A steady amber flame. No moving parts.'],
        [266,65,41,57,'At the top of the hill','That’s the real beacon. Follow its beam down.']
      ],
      title:'A light below',
      body:'The lighthouse has a twin under the pier. Its beam turns the other way.',
      after:'You remember waiting for the light, holding your breath as the broken rail slipped out of reach. You’re still holding it.',
      log:'The second beacon points up through the bay.',
      word:'LOOK'
    },
    {
      lead:'Something silver flashes past a light that was left on for you.',
      hint:'There are saltwater fish on the porch at number nine.',
      question:'Where is the tide coming from?',
      areas:[
        [242,29,42,33,'From the moon','A pale disk, high above the trees.'],
        [174,110,92,65,'Through the front door',''],
        [113,111,42,30,'Out of the mailbox','One dry envelope. The little red flag hasn’t moved.']
      ],
      title:'The tide comes out',
      body:'The door swings inward. Salt water pours down the front steps. A school of fish swims out at shoulder height.',
      after:'Through the open door you see two coat hooks. A yellow star painted above one, red stripes above the other. Both hooks are bare.',
      log:'Seawater comes out of the house. You recognize the red stripes.',
      word:'ME'
    },
    {
      lead:'Somewhere in town a patch of empty water is suddenly full of stars.',
      hint:'Look at the deep end of the Star Motel pool.',
      question:'Where did the sky go?',
      areas:[
        [37,24,52,44,'Into the star on the sign','A sign on two rusted posts. The bulbs still glow.'],
        [209,73,125,49,'Behind the curtains','No sky there. Just the yellow of a bedside lamp.'],
        [163,143,104,53,'Into the swimming pool','']
      ],
      title:'An inch of glass',
      body:'A yellow hood blots out the stars. Whoever is wearing it has come so close you can see their breath on the other side.',
      after:'A last line appears in the guestbook. “Read the water in the order I walked.”',
      log:'The hood right up against the glass. Read the words in the order of the first four sightings.',
      word:'UP'
    }
  ]
  const words = ['LOOK','AT','UP','ME']
  const route=Art.route
  const pad=n=>String(n).padStart(2,'0')
  const time=n=>'00:'+pad(9+n)
  const hit=s=>s.areas.find(a=>!a[5])
  let mode='intro', minute=0, found=0, camera=0, old=false, message='', path=[], taps=0, hint=false
  const current=()=>signals[minute-1]
  const sound = { enabled:false, context:null, master:null }
  function tone(frequency, length=.18, strength=.1, delay=0){
    const c=sound.context
    if(!sound.enabled || !c || document.hidden)return
    const osc=c.createOscillator(), envelope=c.createGain(), t=c.currentTime+delay
    osc.type='sine';osc.frequency.value=frequency
    envelope.gain.setValueAtTime(.0001,t)
    envelope.gain.exponentialRampToValueAtTime(strength,t+.009)
    envelope.gain.exponentialRampToValueAtTime(.0001,t+length)
    osc.connect(envelope);envelope.connect(sound.master)
    osc.start(t);osc.stop(t+length+.02)
  }
  function knock(){tone(144,.17,.27);tone(327,.084,.08);tone(91,.24,.14,.015)}
  function setSound(){
    try{
      if(!sound.context){
        const Audio=window.AudioContext||window.webkitAudioContext
        const c=new Audio()
        sound.context=c;sound.master=c.createGain();sound.master.gain.value=.42;sound.master.connect(c.destination)
        // Quiet filtered surf with a slow swell, made entirely on this page.
        const b=c.createBuffer(1,c.sampleRate*3,c.sampleRate)
        const channel=b.getChannelData(0)
        for(let i=0;i<channel.length;i++)channel[i]=2*Math.random()-1
        const surf=c.createBufferSource(), low=c.createBiquadFilter(), volume=c.createGain()
        surf.buffer=b;surf.loop=true;low.type='lowpass';low.frequency.value=430;volume.gain.value=.14
        surf.connect(low);low.connect(volume);volume.connect(sound.master);surf.start()
        const tide=c.createOscillator(),depth=c.createGain()
        tide.frequency.value=.13;depth.gain.value=.08;tide.connect(depth);depth.connect(volume.gain);tide.start()
      }
      sound.enabled=!sound.enabled
      if(sound.enabled&&!document.hidden){sound.context.resume().catch(()=>{});tone(523,.6,.1);tone(784,.8,.07,.12)}
      else sound.context.suspend().catch(()=>{})
      $('sound').setAttribute('aria-pressed',String(sound.enabled))
      $('sound').querySelector('span').textContent=sound.enabled?'Sound on':'Sound off'
      $('speaker').setAttribute('d',sound.enabled?'M12 4q5 4 0 8M11 6q2 2 0 4':'M11 6l4 4m0-4-4 4')
      $('speaker').setAttribute('stroke',sound.enabled?'#255e70':'#92363e')
    }catch{
      sound.enabled=false
      $('sound').querySelector('span').textContent='No sound'
      $('sound').disabled=true
    }
  }
  document.addEventListener('visibilitychange',()=>{
    document.body.classList.toggle('paused',document.hidden)
    if(sound.context&&sound.enabled){
      if(document.hidden)sound.context.suspend().catch(()=>{})
      else sound.context.resume().catch(()=>{})
    }
  })
  $('sky').append(Art.banner())
  function showCanvas(node,source,label){
    // Copy cached stills so the frame log can stay open above the same image.
    const c=document.createElement('canvas')
    c.width=source.width;c.height=source.height
    c.getContext('2d').drawImage(source,0,0)
    if(label){c.setAttribute('role','img');c.setAttribute('aria-label',label)}
    else c.setAttribute('aria-hidden','true')
    node.prepend(c)
  }
  function btn(action,label,kind='gold'){
    return '<button class="action '+kind+'" data-act="'+action+'">'+label+'</button>'
  }
  function link(action,label){return '<button class="textbtn" data-act="'+action+'">'+label+'</button>'}
  function head(label,content,actions='',style='',num=''){
    panel.innerHTML='<div class="titlebar"><span class="icon" aria-hidden="true">✦</span><h2 tabindex="-1">'+label+'</h2><span class="min">'+num+'</span></div>'+
      '<div class="paper '+style+'">'+content+(actions?'<div class="actions">'+actions+'</div>':'')+'</div>'
  }
  const feedback=()=>message?'<p class="feedback" role="status">'+message+'</p>':''
  const stamp=(n,extra='')=>'<span class="stamp">'+(extra||time(n)+':00')+'</span>'
  const camTitle=id=>'<span class="number">'+pad(id+1)+'</span><span class="name">'+locations[id]+'</span>'
  const compare=()=>btn('compare',old?'Return to '+time(minute)+' ›':'‹ Compare with '+time(minute-1),'')
  function grid(){
    const n=minute-Number(old)
    const board=document.createElement('div')
    board.className='grid'+(old?' old':'')
    views.append(board)
    locations.forEach((name,id)=>{
      const tile=document.createElement('button')
      const pos=path.indexOf(id)
      tile.className='tile'+(pos!==-1?' linked':'')
      tile.dataset.act='cam'+id
      const step=pos!==-1?String(pos+1)+' · '+words[id]:''
      tile.setAttribute('aria-label',(id+1)+'. '+name+'. '+(step?step+'. ':'')+descriptions[id])
      tile.title=(id+1)+' · '+name
      tile.innerHTML='<span class="barline">'+camTitle(id)+'<span class="expand" aria-hidden="true"></span></span>'+
        '<span class="monitor" data-link="'+step+'">'+stamp(n,old?'PREV '+time(n):'')+'</span>'
      showCanvas(tile.lastElementChild,Art.cam(id,n))
      board.append(tile)
    })
  }
  function mark(area){
    const lens=views.querySelector('.lens')
    if(!lens)return
    lens.hidden=!area
    if(!area){lens.style.display='none';return}
    const [x,y,a,b]=area
    lens.style.cssText='display:block;left:'+x/3.6+'%;top:'+y/1.8+'%;width:'+a/3.6+'%;height:'+b/1.8+'%'
  }
  function full(){
    const n=minute-Number(old),saved=mode==='saved',inspect=mode==='inspect'
    const caption=saved?'Frame '+pad(found)+' saved to your log.':inspect?
      (old?'Previous minute. Return to the new frame to investigate.':'Click an object in the picture or select its name.'):'The line is quiet.'
    views.innerHTML='<div class="viewer '+(saved?'saved':old?'old':'')+'">'+
      '<div class="barline">'+camTitle(camera)+(saved?'':'<button data-act="back">‹ All cameras</button>')+'</div>'+
      '<div class="monitor '+(inspect&&!old?'inspect':'')+'">'+stamp(n,old?'PREV '+time(n):'')+'<span class="lens" style="display:none"></span></div>'+
      '<div class="caption">'+caption+'</div></div>'
    const monitor=views.querySelector('.monitor')
    showCanvas(monitor,Art.cam(camera,n),locations[camera]+'. '+descriptions[camera])
    if(saved)mark(hit(current()))
    if(!inspect||old)return
    const point=e=>{
      const r=monitor.getBoundingClientRect()
      const x=(e.clientX-r.left)*360/r.width,y=(e.clientY-r.top)*180/r.height
      return current().areas.findIndex(([X,Y,a,b])=>Math.abs(X-x)<a/2+6&&Math.abs(Y-y)<b/2+6)
    }
    monitor.onpointermove=e=>{if(e.pointerType==='mouse')mark(current().areas[point(e)])}
    monitor.onpointerleave=()=>mark(null)
    monitor.onclick=e=>{
      const k=point(e)
      if(k<0){
        message='Nothing moves there. Try one of the three named spots.'
        draw(true)
      }else investigate(k)
    }
  }
  function welcome(){
    grid()
    head('Guestbook · 1 new',
      '<p class="tag"><b>gull9</b><span>Aug 28, 2004 · 00:09</span></p>'+
      '<figure class="photo"><figcaption>North Pier · last summer</figcaption></figure>'+
      '<p>A year ago tonight my twin went through the rail on North Pier. We never found her.</p>'+
      '<p>I’ve linked the cameras along our old walk home. If you see a <strong>yellow raincoat</strong>, follow it. Please.</p>',
      '<p class="mini">One picture changes each minute. You control the clock.</p>'+btn('start','Start the watch &nbsp; ▸'),'intro')
    showCanvas(panel.querySelector('figure'),Art.photo(),'Two figures on the pier, one in a red striped sweater and the other in a yellow raincoat.')
  }
  function watch(){
    grid()
    const content='<h3>'+(old?'One minute ago':'Find the change')+'</h3>'+
      '<p>'+(old?'These are the last four pictures. Toggle back to see what’s new.':current().lead)+'</p>'+
      '<p class="mini">'+(old?'You can switch as often as you like.':'Select the one camera that changed since '+time(minute-1)+'.')+'</p>'+
      feedback()+(hint?'<p class="quote">'+current().hint+'</p>':'')
    head('Night watch',content,
      compare()+(!hint?link('hint','Give me a clue'):link('hint','Hide clue')),'',pad(minute)+' / 08')
  }
  function inspectView(){
    full()
    if(mode==='peek'){
      head('About this camera','<h3>'+locations[camera]+'</h3><p>'+places[camera]+'</p>',
        btn('back','‹ All cameras','')+btn('start','Start the watch ▸'))
      return
    }
    const s=current()
    if(mode==='inspect'){
      const options=s.areas.map((a,i)=>btn('area'+i,'<kbd>'+(i+1)+'</kbd>'+a[4],'choice')).join('')
      head('Inspect frame','<h3>'+(old?'Before the change':s.question)+'</h3><p class="mini">'+
        (old?'This picture was taken at '+time(minute-1)+'.':'Choose a detail to save. You can try as many times as you like.')+'</p>'+feedback(),
        (old?'':options)+compare(),' ',time(minute))
      panel.querySelectorAll('[data-act^="area"]').forEach((el,i)=>{
        el.onmouseenter=el.onfocus=()=>mark(s.areas[i])
        el.onmouseleave=el.onblur=()=>mark(null)
      })
      return
    }
    const tapping=minute===3&&taps<2
    const verb=minute===8?'Reconnect the ring ▸':'Advance to '+time(minute+1)+' ▸'
    const extra=tapping?btn('knock',taps?'Tap again · 1 of 2':'Tap back · 0 of 2'):btn('next',verb)
    head('Frame saved','<h3>'+s.title+'</h3><p>'+s.body+'</p><p>'+s.after+'</p>'+
      (s.word?'<p class="quote">Word on the glass &nbsp; <strong>'+s.word+'</strong></p>':'')+
      (minute===3&&taps===2?'<p class="feedback">A little seawater drips out of the speaker grille.</p>':''),
      extra,'',time(minute))
  }
  function puzzle(){
    grid()
    const done=mode==='linked'
    if(done){
      head('Incoming connection','<h3>Look up at me.</h3><p>All four pictures go still. The glass under your hand gives a little, the way water does.</p>'+
        '<p class="quote">gull9 is requesting a return picture.</p>',
        btn('look','Look up ↑'),'','00:17')
      return
    }
    let slots='<div class="slots" aria-label="Words in order">'
    for(let i=0;i<4;i++)slots+='<span>'+(i<path.length?words[path[i]]:'· '+(i+1)+' ·')+'</span>'
    slots+='</div>'
    head('Repair the web ring','<h3>Four words</h3><p>Select the cameras in the order the <strong>yellow coat</strong> first appeared. Read the four words as a sentence.</p>'+
      slots+feedback()+'<p class="mini">The first four entries in your frame log record the walk.</p>',
      (path.length?btn('undo','Undo last link','')+link('clear','Clear links'):'')+link('log','Open frame log'),'','00:17')
  }
  function deepView(){
    const ended=mode==='epilogue', answer=mode==='answer', first=mode==='below'
    const c=Art.below(first?0:ended?2:1)
    const monitorTag=answer?'button':'div'
    views.innerHTML='<div class="viewer end"><div class="barline"><span class="number">05</span><span class="name">North Pier · below the surface</span></div>'+
      '<'+monitorTag+' class="monitor '+(answer?'tap':'')+'"'+(answer?' data-act="signal" aria-label="Tap the glass"':'')+'>'+
      stamp(8,ended?'00:18:00':'00:17:17')+'</'+monitorTag+'>'+
      '<div class="caption">'+(ended?'Connection closed.':answer?'Tap the picture or use the button to knock.':'A fifth camera opens on your side of the water.')+'</div></div>'
    showCanvas(views.querySelector('.monitor'),c,
      'Looking up through seawater. A woman in a yellow raincoat leans over the pier, palm against the water.'+
      (first?'':' Your hand rises, a red striped sleeve at the wrist.'))
    if(first){
      head('Private reply · gull9','<h3>There you are.</h3><p class="quote">“It’s me in the coat. I wore it so you could see me from down there. I felt you knock.”</p>'+
        '<p>She has your face. A year older now. One more summer of freckles across the nose.</p>'+
        '<p>She’s looking straight down at you.</p>',btn('hand','Raise your hand'),'','00:17')
    }else if(answer){
      head('Return signal','<h3>The red sleeve</h3><p>Your hand drifts into view. The sweater from the photograph. You were the one who fell.</p>'+
        '<p>She’s been walking that route every night, waiting for you to answer. Now she’s taking off her shoes.</p>'+
        '<p class="mini">Two knocks mean <b>I’m here.</b> Three mean <b>Go home.</b></p>',
        (taps<3?btn('signal','Tap the glass · '+taps+' / 3',taps===2?'':'gold'):'')+
        (taps>=2?btn('send',taps===2?'Send “I’m here”':'Send “Go home”'):'')+
        (taps?link('clearTaps','Start the signal over'):''),'','00:17')
    }else{
      const stay=taps===2
      head('Guestbook · last entry',
        '<h3>'+(stay?'Two taps':'Three taps')+'</h3><p>'+(stay?
          'She sits down on the boards. Above you, two bare feet swing back and forth, just as they did last summer.':
          'She nods. Her hand stays against yours for one more beat. Then you hear bare feet cross the boards, heading inland.')+'</p>'+
        '<p>'+(stay?
          'At 00:18 the visitor counter finally turns over. For the rest of the night you talk through the thin wall.':
          'For the first time in a year, the porch light at number nine goes out. In the dark you can hear her breathing on the other side of the wall.')+'</p>'+
        '<p class="quote">'+(stay?'“I’ll bring a blanket tomorrow.”':'“I left the door open for you.”')+'</p>',
        '<p class="mini">End of transmission · 28 August 2004</p>'+btn('again','Play again','')+link('return','Return to the last signal'),'','00:18')
    }
  }
  function draw(still=false,focusAction=''){
    const deep=['below','answer','epilogue'].includes(mode)
    views.replaceChildren()
    $('site').classList.toggle('under',deep)
    $('online').textContent=mode==='epilogue'?'Offline':deep?'Return cam':old?'Archive':'4 cams online'
    $('clock').textContent=mode==='epilogue'?'00:18':time(minute-Number(old))
    $('visitors').textContent=mode==='epilogue'?'000002':'000001'
    $('progress').innerHTML=Array.from({length:8},(_,i)=>'<i class="'+(i<found?'done':i===minute-1?'current':'')+'"></i>').join('')
    $('progress').setAttribute('aria-label',found+' of 8 changes recorded')
    $('count').textContent=found+' / 8'
    if(mode==='intro')welcome()
    else if(mode==='scan')watch()
    else if(['peek','inspect','saved'].includes(mode))inspectView()
    else if(['ring','linked'].includes(mode))puzzle()
    else deepView()
    if(mode!=='intro'||minute||still){
      const target=(focusAction&&panel.querySelector('[data-act="'+focusAction+'"]'))||panel.querySelector('h2')
      target.focus({preventScroll:true})
    }
    if(!still&&views.getBoundingClientRect().top<0)views.scrollIntoView({block:'start'})
    $('live').textContent=$('clock').textContent+'. '+panel.querySelector('h2').textContent+'. '+
      (message||panel.querySelector('h3')?.textContent||'')
  }
  function step(n){
    old=false;message='';hint=false;minute=n;taps=0;mode=n>0?'scan':'intro'
    if(!n){path=[];found=0;camera=0}
    tone(415,.3,.085);tone(311,.45,.045,.045)
    draw()
  }
  function choose(id){
    if(mode==='intro'){camera=id;mode='peek';draw();return}
    if(mode==='ring'){
      if(path.length===4)path=[]
      if(path.includes(id)){message='That site is already linked. Undo the last link or choose a different site.';draw(true);return}
      path.push(id);message=''
      tone([311,370,415,466][path.length-1],.6)
      if(path.length===4){
        if(path.every((v,i)=>v===route[i])){
          mode='linked';tone(622,1.3,.12,.1)
        }else{
          message='The words came through scrambled. Clear the links and try the walking order from 00:10 to 00:13.'
        }
      }
      draw(true);return
    }
    if(mode==='linked'){go('look');return}
    if(mode!=='scan')return
    if(old){old=false;message='Back at '+time(minute)+'. Select a camera to investigate.';draw(true);return}
    if(id!==route[minute-1]){
      message=locations[id]+' hasn’t changed. '+places[id]
      tone(185,.22,.07);draw(true);return
    }
    camera=id;mode='inspect';message='';tone(523,.19,.075);draw()
  }
  function investigate(i){
    if(mode!=='inspect'||old||i>2)return
    const area=current().areas[i]
    if(area[5]){message=area[5];tone(196,.2,.05);draw(true,'area'+i);mark(area);return}
    found=minute;mode='saved';message='';taps=0
    tone(523,.54,.08);tone(659,.7,.07,.09)
    draw()
  }
  function go(action){
    if(!action||document.hidden)return
    if(action.startsWith('cam')){choose(Number(action.slice(3)));return}
    if(action.startsWith('area')){investigate(Number(action.slice(4)));return}
    if(action==='start'||action==='again'){step(action==='start'?1:0);return}
    if(action==='back'){old=false;message='';mode=minute?'scan':'intro';draw();return}
    if(action==='compare'){
      old=!old;message='';draw(true,'compare');return
    }
    if(action==='hint'){hint=!hint;draw(true,'hint');return}
    if(action==='log'){showDialog('log');return}
    if(action==='knock'){
      taps=Math.min(2,taps+1);knock();draw(true,taps===2?'next':'knock');return
    }
    if(action==='next'){
      if(minute<8){step(minute+1);return}
      mode='ring';path=[];message='';draw();return
    }
    if(action==='undo'||action==='clear'){
      if(action==='clear')path=[];else path.pop()
      message='';draw(true);return
    }
    if(action==='look'){
      mode='below';tone(156,1.8,.12);tone(233,2,.07,.3);draw();return
    }
    if(action==='hand'||action==='return'){mode='answer';taps=0;draw();return}
    if(action==='signal'){
      if(taps<3){taps++;knock();draw(true,taps===3?'send':'signal')}
      return
    }
    if(action==='clearTaps'){taps=0;draw(true,'signal');return}
    if(action==='send'&&taps>=2){
      mode='epilogue';tone(392,2,.08);tone(taps===2?493:349,2,.065,.17);tone(587,2.4,.04,.35);draw()
    }
  }
  function showDialog(which){
    const body=$('modalBody')
    $('modalName').textContent={guide:'Web ring guide',log:'Saved frames · '+found+' / 8',restart:'Restart the watch?'}[which]
    if(which==='guide'){
      body.innerHTML='<h3>Follow the yellow coat</h3>'+
        '<p>Start the watch. One camera changes each minute. Compare the pictures, select the changed one and inspect a detail to save the frame. There’s no timer or penalty.</p>'+
        '<p>Your <b>frame log</b> keeps a record of the walk. When the words arrive, use that route to reconnect the ring.</p>'+
        '<p><b>Keyboard</b><br>Tab and Enter or Space to use a control. Press 1–4 for cameras or 1–3 for details. B compares frames, H gives a clue, L opens the log, S toggles sound. Escape closes a window or leaves an inspection.</p>'+
        '<p class="mini">A short fictional mystery about loss at sea. No jump scares. Sound is optional. Every picture and sound is generated locally. Your camera and microphone are never used.</p>'
    }else if(which==='log'){
      body.innerHTML=found?'<p class="mini">First sightings in order, followed by the four words.</p>':'<p>No frames saved yet. Follow the first change at 00:10.</p>'
      signals.slice(0,found).forEach((s,i)=>{
        const entry=document.createElement('div')
        entry.className='entry'
        entry.innerHTML='<p><b>'+time(i+1)+' · '+locations[route[i]]+(s.word?' · '+s.word:'')+'</b>'+s.log+'</p>'
        showCanvas(entry,Art.cam(route[i],i+1));body.append(entry)
      })
    }else{
      body.innerHTML='<p>This clears your frame log and returns to 00:09. Sound keeps its current setting.</p>'+
        '<div class="row"><button id="cancel" class="action">Keep playing</button><button id="confirm" class="action gold">Restart</button></div>'
      $('cancel').onclick=()=>dialog.close()
      $('confirm').onclick=()=>{dialog.close();step(0)}
    }
    if(which!=='restart'){
      const ok=document.createElement('button');ok.className='action';ok.textContent='Back to the web ring'
      ok.onclick=()=>dialog.close();body.append(ok)
    }
    dialog.showModal();dialog.scrollTop=0
  }
  $('play').addEventListener('click',e=>{
    const action=e.target.closest('[data-act]')?.dataset.act
    if(action)go(action)
  })
  $('guide').onclick=()=>showDialog('guide')
  $('log').onclick=()=>showDialog('log')
  $('restart').onclick=()=>showDialog('restart')
  $('close').onclick=()=>dialog.close()
  $('sound').onclick=setSound
  document.addEventListener('keydown',e=>{
    if(dialog.open||document.hidden||e.repeat||e.metaKey||e.ctrlKey||e.altKey)return
    const key=e.key.toLowerCase()
    if(key==='s')setSound()
    else if(key==='l')showDialog('log')
    else if(key==='?')showDialog('guide')
    else if(key==='b'&&['scan','inspect'].includes(mode))go('compare')
    else if(key==='h'&&mode==='scan')go('hint')
    else if(key==='escape'&&['inspect','peek'].includes(mode))go('back')
    else if(/^[1-4]$/.test(key)){
      if(mode==='inspect')investigate(Number(key)-1)
      else choose(Number(key)-1)
    }else return
    e.preventDefault()
  })
  draw()
})()

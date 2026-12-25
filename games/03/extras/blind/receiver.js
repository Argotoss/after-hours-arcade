(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const el = (name,cls) => Object.assign(document.createElement(name),{className:cls});
  const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.min(20,Math.max(0,Math.round(n)));
  const recordings = [
    {
      stamp:'01:42', speaker:'Dad', start:[5,16,6], goal:[13,9,15], ink:'#e76539',
      instructions:'Match the solid signal to the dashed guide. Drag each dial up or down. A green light means it’s locked.',
      text:'“Your choir bus just went by, Mara. Saw you waving that red scarf. I forgot my key again. Listen for my knock on the glass. Two short, one long.”'
    },
    {
      stamp:'02:05', speaker:'Road patrol', start:[13,9,15], goal:[4,16,8], ink:'#508b84',
      instructions:'A second voice cuts across the tape. Watch the match percentage as you turn the dials. Use + or − for small changes.',
      text:'“Iver, a slide took out the bridge. That bus is headed straight for it. Feed your station battery to the stop lamp. It’ll cost us the relay.”'
    },
    {
      stamp:'02:16', speaker:'Dad', start:[4,16,8], goal:[16,5,18], ink:'#d89635',
      instructions:'The tape is creased at the last few seconds. Align the three dials to recover the end of the call.',
      text:'“I cut the relay. The lamp held. Your bus stopped.” [A second slide. Timber cracks.] “I’m pinned under the west stairs. Patrol’s looking east. They can’t hear me.”'
    }
  ];
  const channels = [
    {name:'Frequency', read:n=>(400+n*20)+' Hz'},
    {name:'Phase', read:n=>(n>10?'+':'')+(n*10-100)+'°'},
    {name:'Gain', read:n=>(n-20)+' dB'}
  ];
  let tape=0, recovered=0, values=[], locked=[], mode='intro', hints=false;
  let knocks='', effects=false, audio, dragged=null;
  let animation, scopeTime=0, lastFrame=0, waveKick=-10;
  const canvas=$('trace'), pen=canvas.getContext('2d');
  const controls=[];
  const announce = text => { $('announce').textContent=text };
  function say(id,text) {
    if($(id).textContent!==text) $(id).textContent=text;
  }
  const mainPage = name => {
    document.body.dataset.scene=name;
    for(const id of ['intro','studio','ending']) $(id).hidden=id!==name;
    window.scrollTo(0,0);
    mountain.draw();
  };

  // No audio device is opened until the sound control is deliberately activated.
  function tone(hz,ms,volume=.032,delay=0,shape='sine') {
    if(!effects||document.hidden||!audio||audio.state==='closed') return;
    const oscillator=audio.createOscillator(), gain=audio.createGain();
    const at=audio.currentTime+delay;
    oscillator.type=shape;
    oscillator.frequency.value=hz;
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(volume,at+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,at+ms*.001);
    oscillator.connect(gain);gain.connect(audio.destination);
    oscillator.start(at);oscillator.stop(at+ms*.001+.015);
    oscillator.onended=()=>{oscillator.disconnect(); gain.disconnect()};
  }
  async function toggleSound() {
    try {
      if(effects) {
        effects=false;
        const previous=audio; audio=null;
        await previous.close();
      } else {
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!audio) audio=new Audio();
        await audio.resume();
        effects=true;
        tone(410,110);tone(615,135,.024,.1);
      }
    } catch {
      effects=false;
      announce('Sound is unavailable. All clues are printed on screen.');
    }
    $('audio').setAttribute('aria-pressed',String(effects));
    $('audio').querySelector('span').textContent=effects?'Sound on':'Sound off';
    $('audio').querySelector('use').setAttribute('href',effects?'#sound':'#mute');
  }
  $('audio').addEventListener('click',toggleSound);

  function allSet() {return locked.length===3&&locked.every(Boolean)}
  function difference() {
    return recordings[tape].goal.reduce((sum,n,i)=>sum+Math.abs(n-values[i]),0);
  }
  function match() {return Math.round(100*(1-difference()/60))}
  function feedback(i) {
    if(locked[i]) return 'Locked';
    const error=recordings[tape].goal[i]-values[i];
    if(!error) return 'Release';
    if(hints) return error>0?'↑ Raise':'↓ Lower';
    return Math.abs(error)<=2?'Nearly there':'';
  }
  function refresh() {
    controls.forEach(({knob,value,hint,box,less,more},i)=>{
      const n=values[i], text=channels[i].read(n);
      box.classList.toggle('locked',locked[i]);
      knob.style.setProperty('--angle',(13.5*n-135)+'deg');
      knob.setAttribute('aria-valuenow',n);
      knob.setAttribute('aria-valuetext',text+', '+feedback(i)+', '+match()+' percent matched');
      knob.setAttribute('aria-disabled',String(locked[i]));
      value.textContent=text;
      hint.textContent=feedback(i);
      less.disabled=locked[i]||n===0;
      more.disabled=locked[i]||n===20;
    });
    $('percent').textContent=match()+'% match';
    $('meter-fill').style.width=match()+'%';
    if(mode==='mix') {
      if($('advance').disabled===allSet()||!$('advance').textContent) {
        $('advance').disabled=!allSet();
        $('advance').innerHTML=icon(allSet()?'play':'lock')+'Restore tape';
      }
      say('note',allSet()?'Signal locked':('Tape 0'+(tape+1)+' · '+recordings[tape].stamp));
      say('words',allSet()?'All three dials are aligned. Restore the recording to read the words beneath the static.':recordings[tape].instructions);
    }
    drawScope();
  }
  function setDial(i,n,commit) {
    if(mode!=='mix'||locked[i]) return;
    const prev=values[i], target=recordings[tape].goal[i];
    values[i]=clamp(n);
    if(commit&&values[i]===target) {
      locked[i]=true;
      tone(490,120); tone(allSet()?980:735,180,.024,.08);
      mountain.pulse();
      announce(channels[i].name+' locked. '+(allSet()?'Restore tape is ready.':locked.filter(Boolean).length+' of 3.'));
    } else if(prev!==values[i]) {
      tone(200+values[i]*13,45,.014,0,'triangle');
    }
    refresh();
  }
  function endDrag(event) {
    if(!dragged||event.pointerId!==dragged.pointer) return;
    const {index,start,x,y,pointer,moved}=dragged;
    const knob=controls[index].knob;
    knob.classList.remove('drag');
    dragged=null;
    if(knob.hasPointerCapture(pointer)) knob.releasePointerCapture(pointer);
    if(event.type==='pointercancel') {
      setDial(index,start,true);return;
    }
    let result=values[index];
    if(!moved) {
      const box=knob.getBoundingClientRect();
      const dx=x-(box.left+box.width*.5), dy=y-(box.top+box.height*.5);
      if(Math.hypot(dx,dy)>box.width*.17) {
        result=clamp(10+Math.atan2(dx,-dy)*20/(Math.PI*1.5));
      } else result=clamp(start+(dx>=0?1:-1));
    }
    const target=recordings[tape].goal[index];
    if(Math.abs(target-result)<=1) result=target;
    setDial(index,result,true);
  }
  function makeControls() {
    channels.forEach(({name},i)=>{
      const box=el('div','channel');
      box.innerHTML='<span class="knob-label"><i class="led"></i>'+name+'</span>'+
        '<div class="knob" tabindex="0" role="slider" aria-label="'+name+'" aria-valuemin="0" aria-valuemax="20">'+
        '<div class="dial"><i class="needle"></i></div></div>'+
        '<div class="reading"><button aria-label="Decrease '+name+'">−</button><span class="value"></span>'+
        '<button aria-label="Increase '+name+'">+</button></div><div class="hint"></div>';
      const knob=box.querySelector('.knob'), [less,more]=box.querySelectorAll('button');
      controls.push({box,knob,less,more,hint:box.querySelector('.hint'),value:box.querySelector('.value')});
      $('knobs').append(box);
      const bump=d=>{
        setDial(i,values[i]+d,true);
        if(locked[i]) knob.focus({preventScroll:true});
        else announce(name+' '+channels[i].read(values[i])+'. '+feedback(i)+' '+match()+' percent matched.');
      };
      less.onclick=()=>bump(-1);
      more.onclick=()=>bump(1);
      knob.onkeydown=e=>{
        if(mode!=='mix'||locked[i]||dragged) return;
        const delta={ArrowDown:-1,ArrowUp:1,ArrowLeft:-1,ArrowRight:1,PageUp:4,PageDown:-4,End:20,Home:-20}[e.key];
        if(delta) {e.preventDefault();setDial(i,values[i]+delta,true)}
      };
      knob.onpointerdown=e=>{
        if(locked[i]||mode!=='mix'||dragged||e.button!==0) return;
        knob.setPointerCapture(e.pointerId);
        knob.focus({preventScroll:true});
        knob.classList.add('drag');
        dragged={pointer:e.pointerId,x:e.clientX,y:e.clientY,start:values[i],index:i,moved:false};
      };
      knob.onpointermove=e=>{
        if(!dragged||dragged.pointer!==e.pointerId||i!==dragged.index) return;
        const dx=e.clientX-dragged.x,dy=dragged.y-e.clientY;
        if(Math.hypot(dx,dy)<4&&!dragged.moved) return;
        dragged.moved=true;
        const current=clamp(dragged.start+(dx+dy)/6);
        if(current!==values[i]) setDial(i,current,false);
      };
      knob.onpointerup=endDrag;
      knob.onpointercancel=endDrag;
      knob.onlostpointercapture=endDrag;
      knob.addEventListener('wheel',e=>{
        if(mode!=='mix'||locked[i]||dragged||!e.deltaY||e.ctrlKey) return;
        e.preventDefault();
        setDial(i,values[i]-Math.sign(e.deltaY),true);
      },{passive:false});
    });
  }

  // The guide and incoming trace share a waveform. Each physical dial changes a
  // separate component, so shape and match percentage agree even without audio.
  function waveform(x,nums) {
    const [frequency,phase,gain]=nums;
    const a=2*Math.PI*(x*(2.1+frequency*.21)+(phase-10)*.036);
    const amplitude=.25+gain*.037;
    const mod=.8+.2*Math.cos(x*Math.PI*4+tape);
    const harmonic=tape===0?.21*Math.sin(a*2.9):tape===1?.28*Math.sin(a*2+.6):.26*Math.sin(a*3+1.4);
    return (Math.sin(a)+harmonic)*amplitude*mod;
  }
  function drawScope() {
    if($('studio').hidden||!canvas.width||!canvas.height) return;
    const dpr=canvas.width/Math.max(1,canvas.clientWidth);
    const width=canvas.width/dpr, height=canvas.height/dpr;
    pen.setTransform(dpr,0,0,dpr,0,0);
    pen.clearRect(0,0,width,height);
    const mid=height*.525, amp=height*.31;
    const tuning=mode==='mix'||mode==='read';
    const noise=tuning?difference()/57:0;
    const live=mode==='route'||mode==='message';
    const color=live?'#ff9b72':'#70ffe0';
    function path(fn,col,size,glow,dash=[]) {
      pen.beginPath();
      pen.setLineDash(dash);pen.strokeStyle=col;pen.lineWidth=size;pen.lineJoin='round';
      for(let x=0;x<=width;x+=1.2) pen.lineTo(x,mid-fn(x/width)*amp);
      pen.shadowBlur=glow;pen.shadowColor=col;pen.stroke();pen.shadowBlur=0;pen.setLineDash([]);
    }
    path(()=>0,'#a9ecde40',.7,0);
    if(tuning) {
      const source=x=>waveform(x,values);
      const guide=x=>waveform(x,recordings[tape].goal);
      const jitter=x=>noise*(.26*Math.sin(x*833+scopeTime*8)+.15*Math.sin(x*511+scopeTime*4)+.14*Math.sin(x*1271+scopeTime*13));
      path(x=>source(x)+jitter(x)*1.4,'#67f0cd3b',1.8,0);
      if(!allSet()) path(guide,'#ffc177',2,2,[7,5]);
      path(x=>source(x)+jitter(x)*.5,color,2,6);
      if(allSet()) path(source,'#d7fff1',1,0);
    } else {
      const kick=Math.max(0,1-(scopeTime-waveKick)*1.6);
      const signal=x=>{
        const dt=scopeTime*.9;
        let envelope=.026+.014*Math.sin(x*37);
        if(mode==='patch') envelope+=.33*Math.exp(-Math.pow((x-.59)*29,2));
        if(live) envelope+=.74*Math.pow(Math.sin(x*8-1.6),6)*(.62+.37*Math.sin(x*60+dt));
        if(mode==='knock') {
          [...knocks].forEach((n,j)=>{
            envelope+=.75*Math.exp(-Math.pow((x-(j+1)*.25)*(n==='.'?43:16),2));
          });
        }
        return (envelope+kick*.32*Math.sin(x*Math.PI))*(Math.sin(x*203+dt)+.38*Math.sin(x*321-dt));
      };
      path(signal,color,1.9,5);
    }
  }
  function fitScope() {
    if(!canvas.clientWidth) return;
    const dpr=Math.min(devicePixelRatio,1.5);
    canvas.width=Math.round(canvas.clientWidth*dpr);canvas.height=Math.round(canvas.clientHeight*dpr);
    drawScope();
  }
  function tick(now) {
    if(now-lastFrame>90) {
      scopeTime+=Math.min(.13,(now-lastFrame)/1000);
      if(mode!=='read') drawScope();
      lastFrame=now;
    }
    animation=requestAnimationFrame(tick);
  }
  function animate() {
    cancelAnimationFrame(animation);
    if(document.hidden||$('studio').hidden||$('modal').open||reduced.matches||mode==='read') return;
    animation=requestAnimationFrame(tick);
  }
  new ResizeObserver(fitScope).observe(canvas);
  reduced.addEventListener('change',animate);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&audio&&effects) audio.suspend().catch(()=>{});
    if(!document.hidden&&audio&&effects) audio.resume().catch(()=>{});
    animate();
  });

  function slots() {
    $('slots').replaceChildren();
    for(let i=0;i<3;i++) {
      const button=el('button',i===tape?'active':'');
      const available=i<recovered;
      button.innerHTML=icon(available?'check':i===tape?'tape':'lock')+'<span>Tape</span> 0'+(i+1);
      button.disabled=!available;
      button.setAttribute('aria-label','Tape '+(i+1)+(available?', read transcript':i===tape?', loaded':', locked'));
      if(available) button.onclick=()=>openDialog('journal',i);
      $('slots').append(button);
    }
  }
  function load(index) {
    tape=index; mode='mix'; dragged=null;
    const rec=recordings[index];
    values=[...rec.start];locked=[false,false,false];knocks='';
    $('dateline').textContent='Mount Iver  /  13 Dec 1996';
    $('headline').textContent='Blind Frequency';
    $('model').textContent='Signal restorer';
    $('knobs').hidden=false; $('return').hidden=true;
    $('assist').hidden=false;
    $('signal').textContent='Signal';$('target').hidden=false;
    $('number').textContent='0'+(index+1);$('stamp').textContent=rec.stamp;
    document.querySelector('.cassette').style.setProperty('--stripe',rec.ink);
    $('advance').hidden=false;
    $('advance').disabled=false;
    $('advance').onclick=restore;
    mainPage('studio');
    slots(); refresh(); fitScope(); animate(); mountain.draw();
    tone(115,100,.045,0,'triangle');
    tone(175,70,.034,.1,'triangle');
    controls[0].knob.focus({preventScroll:true});
    announce('Loaded tape '+(index+1)+'. '+rec.instructions);
  }
  function restore() {
    if(mode!=='mix'||!allSet()) return;
    mode='read'; recovered=tape+1;
    const rec=recordings[tape];
    slots();
    $('note').textContent=rec.speaker+' · '+rec.stamp+' / 1978';
    $('words').textContent=rec.text;
    $('advance').innerHTML=(tape===2?'Check the return line':'Load tape 0'+(tape+2))+icon('arrow');
    $('advance').onclick=tape===2 ? patch : ()=>load(tape+1);
    $('assist').hidden=true;
    $('signal').textContent='Restored';$('target').hidden=true;
    $('percent').textContent=rec.stamp;
    mountain.pulse();tone(370,100);tone(555,320,.025,.11);
    if(tape===0) [0,.28,.59].forEach((at,i)=>tone(248,i===2?430:120,.033,at+.45,'triangle'));
    drawScope(); animate();
  }
  $('assist').onclick=()=>{
    hints=!hints;
    $('assist').textContent=hints?'Hints on':'Hints off';
    $('assist').setAttribute('aria-pressed',String(hints));
    refresh();
    announce(hints?controls.map((c,i)=>channels[i].name+' '+feedback(i)).join('. '):'Hints off');
  };

  function lineMode(name,signal,label,note,words) {
    mode=name;
    $('knobs').hidden=true; $('advance').hidden=true; $('return').hidden=false;
    $('model').textContent='Return circuit';
    $('signal').textContent=signal; $('percent').textContent=label;
    $('meter-fill').style.width=name==='patch'?'7%':name==='knock'?'31%':'100%';
    $('note').textContent=note; $('words').textContent=words;
    $('return').replaceChildren();
  }
  function present() {
    drawScope(); animate();
    const first=$('return').querySelector('button');
    if(first) first.focus({preventScroll:true});
    waveKick=scopeTime;mountain.pulse();
  }
  function patch() {
    lineMode('patch','Tape stopped','Return 07%','A signal under the tape',
      'The reels stop. The needle keeps moving. Something is coming back up the dead line. Switch from tape to return to reach it.');
    $('return').innerHTML='<div class="call-status">Source · tape</div><button class="switch" aria-label="Switch to return line"><span></span>Return '+icon('arrow')+'</button>';
    $('return').querySelector('button').onclick=connect;
    tone(99,220,.034,0,'triangle');present();
  }
  function connect() {
    lineMode('knock','Open wire','Awaiting call','A familiar rhythm',
      'Someone’s tapping on the other end. Answer with the knock your father would know. Tape 01 holds the rhythm.');
    $('return').innerHTML='<div class="knock-meter" aria-hidden="true"><span>_</span><span>_</span><span>_</span></div>'+
      '<div class="key-row"><button class="key" id="short" aria-label="Short knock"><b>·</b>Short</button>'+
      '<button class="key" id="long" aria-label="Long knock"><b>━</b>Long</button></div>'+
      '<button class="undo" id="erase">Clear knocks</button>';
    $('short').onclick=()=>knock('.');
    $('long').onclick=()=>knock('-');
    $('erase').onclick=()=>{
      knocks='';showKnocks(); announce('Knocks cleared.');
      $('note').textContent='Send your knock';
      $('words').textContent='Give the family knock from Tape 01. The speed between taps doesn’t matter.';
    };
    tone(235,170,.04,0,'triangle');present();
  }
  function showKnocks() {
    [...document.querySelectorAll('.knock-meter span')].forEach((span,i)=>{
      span.textContent=knocks[i]==='.'?'●':knocks[i]==='-'?'━':'_';
    });
    $('meter-fill').style.width=(22+knocks.length*24)+'%';
    drawScope();
  }
  function knock(kind) {
    if(mode!=='knock') return;
    if(knocks.length>=3) {
      knocks='';
      $('note').textContent='Trying again';
      $('words').textContent='Two short knocks, then one long knock. There is no time limit.';
    }
    knocks+=kind;
    tone(kind==='.'?390:290,kind==='.'?120:380,.049,0,'triangle');
    waveKick=scopeTime; mountain.pulse();showKnocks();
    announce([...knocks].map(k=>k==='.'?'short':'long').join(', '));
    if(knocks==='..-') route();
    else if(knocks.length===3) {
      $('note').textContent='No answer · Try again';
      $('words').textContent='A faint echo comes back. His knock was two short, one long. The next tap starts a new call.';
    }
  }
  function choices(title,items) {
    const status=el('div','call-status');status.textContent=title;
    const row=el('div','key-row');
    for(const [text,handler] of items) {
      const button=el('button','key destination');
      button.textContent=text;button.onclick=handler;row.append(button);
    }
    $('return').append(status,row);
  }
  function route() {
    document.body.dataset.sky='live';
    $('headline').textContent='Live return';
    $('dateline').textContent='Mount Iver  /  13 Dec 1978';
    lineMode('route','Live · 1978','02:17','The clock jumps back 18 years',
      '“Mara? Is that you?” You’re live on the night of the slide. A second voice breaks in. “Patrol here. Where do we dig?”');
    const failed=place=>{
      $('note').textContent='Patrol · Still searching';
      $('words').textContent=place==='east'?
        '“We’re already on the east ridge. There’s nothing here but drift.” Read Tape 03 again to locate your father.':
        '“Bus is clear. A girl in a red scarf says her dad’s still up there.” Read Tape 03 to find him.';
      tone(157,240,.025);
    };
    choices('Direct the search party',[
      ['East ridge',()=>failed('east')],['West stairs',rescue],['School bus',()=>failed('bus')]
    ]);
    mountain.draw();present();
    tone(145,550,.033);tone(435,710,.022,.1);tone(580,910,.018,.17);
  }
  function rescue() {
    lineMode('message','Patrol · 1978','02:23','West stairs · 02:23',
      '“We’ve got him! He’s breathing. I can put the receiver to his ear for a few seconds. What do you want him to hear?”');
    choices('One last message',[
      ['I got home safe.',()=>finish(false)],['I remember our knock.',()=>finish(true)]
    ]);
    tone(523,310);tone(659,420,.025,.12);tone(784,520,.022,.24);present();
  }
  function finish(windowKnock) {
    mode='end';
    document.body.dataset.sky='dawn';
    const paras=$('ending').querySelectorAll('p');
    paras[1].textContent=(windowKnock?'Two short knocks and a long one rattle the kitchen window. ':'A kettle whistles downstairs. ')+
      'For the first time, you hear your father’s voice grow old.';
    paras[2].textContent=windowKnock?'“Forgot my key again, Mara.”':'“Mara? Tea’s up.”';
    mainPage('ending');animate();
    $('end-title').focus({preventScroll:true});
    if(windowKnock) [0,.28,.59].forEach((at,i)=>tone(248,i===2?430:120,.036,at,'triangle'));
    else {tone(392,630);tone(587,810,.022,.24)}
  }
  function reset() {
    mode='intro';tape=0;recovered=0;knocks='';dragged=null;hints=false;
    $('assist').textContent='Hints off';$('assist').setAttribute('aria-pressed','false');
    document.body.dataset.sky='night';
    mainPage('intro');animate();
    $('begin').focus({preventScroll:true});
  }
  $('begin').onclick=()=>load(0);
  $('again').onclick=reset;

  function openDialog(which,index) {
    const content=$('modal-body');
    const dialog=$('modal');
    content.replaceChildren();
    if(which==='help') {
      $('modal-heading').textContent='How to play';
      content.innerHTML='<p><strong>Restore three tapes.</strong> Match the solid line to the dashed guide. Each dial controls one part of the wave. Higher match percentages mean you’re closer.</p>'+
        '<p><strong>Turn a dial.</strong> Drag up or right to increase, down or left to decrease. Tap a tick or use + and − for fine adjustments. A matched dial locks automatically.</p>'+
        '<p><strong>Keyboard.</strong> Tab to a dial and use the arrow keys. Page Up and Page Down take larger steps. Use Enter or Space on buttons. Escape closes this guide.</p>'+
        '<p><strong>Need a hand?</strong> Turn on Hints to see which way to turn each dial. Use the book button to read recovered words. No timing or sound is required.</p>';
    } else if(which==='restart') {
      $('modal-heading').textContent='Restart chapter?';
      content.innerHTML='<p>This clears your restored tapes and takes you back to the beginning.</p><button class="action" id="confirm">Restart chapter</button>';
      $('confirm').onclick=()=>{dialog.close();reset()};
    } else {
      $('modal-heading').textContent=index===undefined?'Recovered recordings':'Tape 0'+(index+1);
      if(recovered===0) content.innerHTML='<p>Restore the first tape to read it here.</p>';
      recordings.slice(0,recovered).forEach((rec,i)=>{
        if(index!==undefined&&index!==i) return;
        const p=el('p','');
        p.innerHTML='<strong>0'+(i+1)+' · '+rec.speaker+' / '+rec.stamp+'</strong><br>'+rec.text;
        content.append(p);
      });
    }
    dialog.showModal(); animate();
  }
  $('help').onclick=()=>openDialog('help');
  $('journal').onclick=()=>openDialog('journal');
  $('restart').onclick=()=>openDialog('restart');
  $('modal').querySelector('.close').onclick=()=>$('modal').close();
  $('modal').onclose=animate;
  $('modal').onclick=e=>{
    if(e.target!==$('modal')) return;
    const box=$('modal').getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) $('modal').close();
  };
  makeControls();
})();

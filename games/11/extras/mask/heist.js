'use strict';

(() => {
  const $ = id => document.getElementById(id);
  const surface=$('room'), panel=$('panel');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=matchMedia('(max-width: 560px)');
  const {sin, cos, PI, abs, round, min, max}=Math;
  const clamp=(v,a,b)=>min(b,max(a,v));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const format=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const directions = {
    ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],
    a:[-1,0],d:[1,0],w:[0,-1],s:[0,1]
  };
  const roles={
    Ivory:'Dance with a guest to trade masks.',
    Rose:'Your dance cover lasts longer.',
    Peacock:'You move faster in this mask.',
    Valet:'Take the brass key at the left table.'
  };
  const keys=new Set();
  const bar=1.6;
  let g, last=performance.now(), lastPaint=0, dialogMode='', relaxed=false;
  let pointer=null, toastTime=0, music=false, audio, lastNote=-1;
  let lastFocus=null;
  function person(index,role,style,hair,skin) {
    return {index,role,style,hair,skin,x:0,y:0,facing:1,moving:false,trust:false,dance:0,gesture:''};
  }
  function newGame() {
    keys.clear(); pointer=null; toastTime=0; $('toast').hidden=true;
    lastNote=-1;
    g={
      p:{...person(0,'Ivory',0,0,0),player:true},
      guests:[],guards:[person(1,'Guard',0,0,1),person(2,'Guard',0,0,2)],
      started:false,time:0,clock:0,beat:.5,onBeat:true,risk:0,peak:0,seen:false,
      key:false,stone:false,unlocked:false,route:'',lift:0,cover:0,queued:false,
      target:null,follow:null,partner:null,hover:null,fx:[],favors:0,perfect:0,trades:0,end:''
    };
    const pairs=[
      ['Rose',1,2,2],['Peacock',0,0,1],
      ['Peacock',2,3,2],['Rose',0,4,0],
      ['Rose',2,1,1],['Peacock',0,2,0],
      ['Peacock',1,0,1],['Rose',0,1,0],
      ['Rose',1,3,0],['Peacock',0,4,2],
      ['Valet',0,0,1],['Valet',0,1,2]
    ];
    g.guests = pairs.map((args,i)=>person(i+1,...args));
    resize(true);
    last=performance.now();
    refreshMask();
    present();
  }
  function resize(start=false) {
    const w=narrow.matches?352:544, h=narrow.matches?360:312;
    if (w===g.w && h===g.h) return;
    if(!start) {
      g.p.x*=w/g.w;
      g.p.y=113+(g.p.y-113)*(h-125)/(g.h-125);
      g.target=null; g.fx.length=0; pointer=null;
    } else { g.p.x=w/2; g.p.y=h-39; }
    g.w=w; g.h=h;
    g.gem={x:w/2,y:113}; g.exit={x:w/2,y:h-12};
    g.keySpot={x:w===352?22:34,y:round((h+94)/2)-14};
    Ballroom.setSize(w,h,g.keySpot);
    cast(); constrain(); findPartner();
    present();
  }
  function refreshMask() {
    $('maskName').textContent=g.p.role;
    Ballroom.drawPortrait(g.p);
  }
  function notice(message,duration=2,danger=false) {
    const toast=$('toast');
    toast.textContent=message;
    toast.classList.toggle('danger',danger);
    toast.hidden=false; toastTime=duration;
  }
  function sparkle(a,color,count=14) {
    if (reduced.matches) return;
    for(let i=0;i<count;i++) {
      const angle=Math.random()*2*PI, speed=12+Math.random()*40;
      g.fx.push({x:a.x,y:a.y-20,vx:speed*cos(angle),vy:speed*sin(angle)-27,life:.45+Math.random()*.55,big:i%5===0,color});
    }
  }
  // Partners trace small ellipses about shared centers. Dancers and staff
  // have predictable routes so the same crossing can be timed on a retry.
  function cast() {
    const w=g.w,h=g.h,t=g.clock, small=w===352;
    const centers=[
      [.265,.38,.35],[.48,.20,2.77],[.69,.75,.45],[.382,.845,2.9],[.798,.32,2.5]
    ];
    for(let i=0;i<g.guests.length;i++) {
      const a=g.guests[i];
      if(i<10) {
        const pair=Math.floor(i/2);
        const [u,v,phase]=centers[pair];
        const angle=phase+(i%2)*PI+(pair%2===0?1:-1)*t*(.52+.045*pair);
        const rx=small?19:24;
        a.x=u*w+cos(angle)*rx+sin(t*.46+pair)*5;
        a.y=121+v*(h-170)+sin(angle)*(small?16:12);
        a.facing=cos(angle)>0?-1:1;
      } else {
        const side=i===10?1:-1;
        a.x=w/2-side*w*(.365+.019*sin(t*.73+i));
        a.y=120+(h-162)*(.605+.22*sin(t*.48+(i===10?1.57:2.9)));
        a.facing=side;
      }
    }
    for (let i=0;i<g.guards.length;i++) {
      const guard=g.guards[i], side=i===0?1:-1;
      const speed=g.stone?1.22:1;
      if(i<2) {
        guard.x=w/2-side*w*(.201+.063*sin(t*.69+i*2.7));
        guard.y=123+5*sin(t*.78+i*1.72);
        const a=.87+.95*sin(t*.87*speed+i*1.35+.3);
        guard.angle=side===1?a:PI-a;
        guard.range=small?128:157;
        guard.spread=g.stone?.41:.345;
      } else {
        guard.x=w*.14; guard.y=h-69;
        guard.angle=.37*sin(t*1.26); guard.range=w*.66; guard.spread=.21;
      }
      guard.facing=cos(guard.angle)>0?1:-1;
      guard.moving=true;
    }
  }
  function constrain() {
    const p=g.p;
    p.x=clamp(p.x,17,g.w-17); p.y=clamp(p.y,111,g.h-14);
    if(abs(p.x-g.w/2)>30) p.y=min(p.y,g.h-25);
    for(const x of [g.keySpot.x,g.w-g.keySpot.x]) {
      const dx=p.x-x,dy=p.y-g.keySpot.y;
      if(abs(dx)<19 && dy>-9 && dy<6) p.y=g.keySpot.y+(dy<0?-9:6);
    }
  }
  const interactionRadius=40;
  function findPartner() {
    if(g.follow) {
      g.partner=dist(g.follow,g.p)<=interactionRadius?g.follow:null;
      return;
    }
    let candidate=null, gap=interactionRadius;
    for (const a of g.guests) {
      const d=dist(g.p,a);
      if (d<gap) { candidate=a; gap=d; }
    }
    g.partner=candidate;
  }
  function start() { g.started=true; }
  function walk(dt) {
    const p=g.p;
    let dx=0,dy=0;
    for(const key of keys) {
      dx+=directions[key][0]; dy+=directions[key][1];
    }
    let distance=Infinity;
    if(g.follow || g.target) {
      const to=g.follow || g.target;
      dx=to.x-p.x; dy=to.y-p.y;
      distance=max(0,Math.hypot(dx,dy)-(g.follow?26:0));
      if(distance<.5) { dx=0; dy=0; g.target=null; }
    }
    const length=Math.hypot(dx,dy);
    const step=min(distance,dt*(p.role==='Peacock'?111:83));
    const oldX=p.x,oldY=p.y;
    if(length>0) {
      p.x+=step*dx/length; p.y+=step*dy/length;
      if(abs(dx)>.01) p.facing=dx<0?-1:1;
      constrain();
    } else if (g.follow) p.facing=g.follow.x>p.x?1:-1;
    const traveled=Math.hypot(p.x-oldX,p.y-oldY);
    p.moving=traveled>0;
    // A sub-pixel frame remainder must not cancel a long walk. Stop only
    // at a genuine obstruction or when the destination is reached above.
    if(g.target && step>.01 && traveled===0) g.target=null;
    findPartner();
  }
  function expose(dt) {
    const p=g.p;
    let eyes=0;
    for(const guard of g.guards) {
      const dx=p.x-guard.x,dy=p.y-guard.y,d=Math.hypot(dx,dy);
      const inside=d<17 || (d<guard.range && (dx*cos(guard.angle)+dy*sin(guard.angle))>d*cos(guard.spread));
      guard.watching=inside && g.cover<=0 && !g.onBeat;
      if(guard.watching) eyes++;
    }
    g.seen=eyes>0;
    const rise=(g.stone?75:64)*(eyes>1?1.24:1)*(relaxed?.62:1);
    const fall=g.cover>0?24:g.onBeat?4:10;
    g.risk=clamp(g.risk+dt*(g.seen?rise:-fall),0,100);
    g.peak=max(g.peak,g.risk);
    if(g.risk>=100) finish('caught');
  }
  function dance() {
    if(panel.open || g.end || g.queued) return;
    const a=g.partner;
    if(!a && !g.follow) {
      notice('Move closer to a guest. Tap one to follow them.'); return;
    }
    start();
    if(g.onBeat && a && g.p.dance<=0) perform(a,true);
    else {
      g.queued=true;
      if(a) g.follow=a;
    }
    present();
  }
  function perform(a,perfect) {
    g.queued=false;
    const first=!a.trust;
    if(a.dance>0) return;
    if (first) { a.trust=true; g.favors++; }
    if(perfect) g.perfect++;
    g.p.gesture=a.gesture=a.role==='Valet'?'Bow':a.role==='Peacock'?'Spin':'Flourish';
    g.p.dance=a.dance=.83;
    g.p.facing=a.x>=g.p.x?1:-1;
    g.cover=(perfect?3.2:1.55)+(g.p.role==='Rose'?1.65:0);
    g.risk=max(0,g.risk-(perfect?22:10));
    sparkle(a,'#ffdb7f'); sparkle(g.p,'#88fce0');
    chime(perfect?[76,79,83]:[72,76]);
    if(g.favors>=3 && !g.unlocked) {
      g.unlocked=true; g.route='Favors';
      notice('Three favors! Take the Moonstone at the top.',2.6);
      sparkle(g.gem,'#85fff4',30);
    } else if(first && a.role==='Valet' && !g.unlocked) {
      notice('Valet befriended. Swap masks for the service key.',2.5);
    } else {
      const greeting=perfect?'Perfect '+a.gesture.toLowerCase()+'!':'In step!';
      notice(greeting+'  '+(first && !g.unlocked ? g.favors+' of 3 favors earned.' : 'You’re hidden for '+g.cover.toFixed(1)+'s.'),1.65);
    }
  }
  function exchange() {
    if(panel.open || g.end) return;
    const a=g.partner;
    if(!a || !a.trust) {
      notice(a?'Dance together before swapping masks.':'Move beside a guest with a gold star.'); return;
    }
    [a.role,g.p.role]=[g.p.role,a.role];
    g.trades++;
    refreshMask(); sparkle(g.p,'#efc1ff'); sparkle(a,'#ffffe2');
    chime([67,74]);
    notice(g.p.role+' mask. '+(g.p.role==='Valet' && g.unlocked?'The case is already open.':roles[g.p.role]),2.45);
    present();
  }
  function objectives(dt) {
    const p=g.p;
    if(!g.unlocked && dist(p,g.keySpot)<30 && p.role==='Valet') {
      g.key=true; g.unlocked=true; g.route='Service key';
      sparkle(g.keySpot,'#ffdf77',20);
      notice('Service key stolen. Take the Moonstone at the top.',2.5);
      chime([70,74,79]);
    }
    if (!g.stone && g.unlocked && dist(p,g.gem)<26) {
      g.lift=min(1,g.lift+dt/.82);
      if(g.lift>=1) {
        g.stone=true;
        g.guards.push(person(3,'Guard',0,0,0));
        cast();
        sparkle(g.gem,'#91ffdc',30); sparkle(p,'#eeffaf');
        chime([72,76,79,84]);
        notice('Moonstone lifted! Slip past the watch to the exit.',2.8);
      }
    } else g.lift=0;
    if(g.stone && abs(p.x-g.exit.x)<28 && p.y>g.h-30) finish('won');
  }
  function tick(dt) {
    if(panel.open || g.end) return;
    g.clock+=dt;
    g.beat=(g.clock/bar+.5)%1;
    g.onBeat=abs(g.beat-.5)<=(relaxed?.25:.19);
    if(toastTime>0 && (toastTime-=dt)<=0) $('toast').hidden=true;
    cast();
    if (music) waltz();
    if (!g.started) { findPartner(); return; }
    g.time+=dt;
    g.cover=max(0,g.cover-dt);
    for(const actor of [g.p,...g.guests]) actor.dance=max(0,actor.dance-dt);
    for(const f of g.fx) { f.life-=dt; f.x+=f.vx*dt; f.y+=f.vy*dt; f.vy+=62*dt; }
    g.fx=g.fx.filter(f=>f.life>0);
    walk(dt);
    if(g.queued && g.partner && g.onBeat && g.p.dance<=0 && g.partner===g.follow) perform(g.partner,false);
    expose(dt);
    if(!g.end) objectives(dt);
  }
  function finish(state) {
    g.end=state;
    g.seen=false;
    $('toast').hidden=true;
    show(state);
  }
  function hint() {
    if(g.seen) return 'In a spotlight! Step clear or dance for cover.';
    if(g.stone) return 'Head through the red carpet at the bottom.';
    if(g.lift) return 'Hold your position while the jewel comes free.';
    if(g.unlocked) return 'Stand by the open case at the top of the room.';
    if(g.queued) return 'Matching your partner on the next gold beat…';
    if(dist(g.p,g.gem)<33) return 'Locked. Earn 3 favors or get the service key.';
    if(g.p.role==='Valet') return 'Pick up the brass key at the left table.';
    if(dist(g.p,g.keySpot)<33) return 'Trade masks with a gold-hatted valet to take the key.';
    if(g.partner?.trust) return 'Swap for the '+g.partner.role+' mask, or meet a new guest.';
    if(g.partner) return 'Dance with this '+g.partner.role+' on gold for longer cover.';
    if(g.follow) return 'Tap Dance to mirror this guest on the next beat.';
    if(!g.started) return narrow.matches?'Tap a guest, then tap Dance on a gold beat.':'Approach a guest and dance on a gold beat.';
    return g.p.role==='Ivory'?'Gold beats hide you from the guards’ spotlights.':roles[g.p.role];
  }
  const put=(element,text)=>{ if(element.textContent!==text) element.textContent=text; };
  function present() {
    Ballroom.draw(g,g.clock);
    put($('objective'),g.stone?'Escape with the jewel':'Steal the Moonstone');
    put($('next'),g.stone?'Reach the south exit':g.unlocked?'Approach the open case':g.p.role==='Valet'?'Take the service key':'Dance with '+(3-g.favors)+(g.favors===2?' new guest':g.favors?' new guests':' guests'));
    const stars=$('favors');
    Array.from(stars.children).forEach((el,i)=>el.classList.toggle('lit',i<g.favors || g.key));
    stars.setAttribute('aria-label',g.key?'Unlocked with service key':min(g.favors,3)+' of 3 favors earned');
    const risk=round(g.risk);
    $('meter').firstElementChild.style.width=risk+'%';
    $('meter').setAttribute('aria-valuenow',risk);
    $('risk').classList.toggle('danger',g.seen || risk>70);
    $('risk').classList.toggle('safe',g.cover>0);
    put($('riskText'),g.cover>0?'Veil '+g.cover.toFixed(1)+'s':g.seen?'Spotted':'Suspicion');
    put($('percent'),risk+'%');
    put($('hint'),hint());
    put($('elapsed'),format(g.time));
    put($('beatHint'),g.queued?'Queued':g.onBeat?'On beat':'Get ready');
    $('needle').style.left=(100*g.beat).toFixed(1)+'%';
    $('rhythm').classList.toggle('on-beat',g.onBeat);
    $('exchange').classList.toggle('ready',Boolean(g.partner?.trust));
    $('dance').classList.toggle('queued',g.queued);
    put($('dance').querySelector('span'),g.queued?'Queued':'Dance');
  }
  function animate(now) {
    if(!panel.open && !g.end && !document.hidden && now-lastPaint>=1000/35) {
      let dt=min(.12,max(0,(now-last)/1000))*(relaxed?.72:1);
      last=now; lastPaint=now;
      while(dt>1e-7) {
        const step=min(dt,1/60);
        tick(step); dt-=step;
      }
      present();
    }
    requestAnimationFrame(animate);
  }
  function point(event) {
    const r=surface.getBoundingClientRect();
    return {x:(event.clientX-r.left)*g.w/r.width,y:(event.clientY-r.top)*g.h/r.height};
  }
  function atGuest(q) {
    let item=null, best=narrow.matches?24:20;
    for (const a of g.guests) {
      const d=Math.hypot(a.x-q.x,(a.y-15-q.y)*.8);
      if(d<best) { best=d; item=a; }
    }
    return item;
  }
  function go(event,drag=false) {
    const q=point(event);
    start();
    g.queued=false; g.follow=null; g.target=null;
    const guest=!drag && atGuest(q);
    const atGem=abs(q.x-g.gem.x)<25 && q.y<=g.gem.y+7;
    const atKey=abs(q.x-g.keySpot.x)<22 && q.y>g.keySpot.y-50 && q.y<=g.keySpot.y+9;
    if(atGem) g.target={...g.gem};
    else if(q.y>=g.h-31 && abs(q.x-g.exit.x)<34) g.target={...g.exit};
    else if(atKey) g.target={x:g.keySpot.x+10,y:g.keySpot.y+9};
    else if(guest) g.follow=guest;
    else if (dist(g.p,{x:q.x,y:q.y+12})>12 || drag) {
      g.target={x:clamp(q.x,17,g.w-17),y:clamp(q.y,111,g.h-14)};
    }
  }
  surface.addEventListener('pointerdown',event=>{
    if(event.button!==0 || !event.isPrimary || panel.open || g.end) return;
    event.preventDefault(); surface.focus({preventScroll:true});
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY};
    surface.setPointerCapture(event.pointerId);
    go(event);
  });
  surface.addEventListener('pointermove',event=>{
    if(panel.open || g.end) return;
    if(pointer && pointer.id===event.pointerId) {
      if(Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)>8) go(event,true);
    } else if(event.pointerType==='mouse') {
      g.hover=atGuest(point(event));
      surface.style.cursor=g.hover?'pointer':'crosshair';
    }
  });
  surface.addEventListener('pointerleave',()=>{ g.hover=null; });
  surface.addEventListener('lostpointercapture',()=>{ pointer=null; });
  function actKey(e) {
    if(e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    const k=e.key.length===1?e.key.toLowerCase():e.key;
    if(panel.open) {
      if((k==='p' && dialogMode==='pause') || (k==='?' && dialogMode==='help')) {
        e.preventDefault(); closeDialog();
      } else if(k==='r' && ['caught','won','restart','pause'].includes(dialogMode) && !e.repeat) {
        e.preventDefault(); reset();
      }
      return;
    }
    if(k in directions) {
      e.preventDefault(); start();
      if(!e.repeat) {
        surface.focus({preventScroll:true});
        g.target=null; g.follow=null; g.queued=false; pointer=null;
      }
      keys.add(k); return;
    }
    if(e.repeat) return;
    if(k===' ' && e.target.tagName==='BUTTON') return;
    const fn={' ':dance,e:exchange,p:()=>show('pause'),Escape:()=>show('pause'),
      r:()=>show('restart'),'?':()=>show('help'),h:()=>show('help'),m:toggleMusic}[k];
    if(fn) { e.preventDefault(); fn(); }
  }
  document.addEventListener('keydown',actKey);
  document.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
  function suspend() {
    keys.clear(); pointer=null; g.hover=null;
    if(!panel.open && !g.end) show('pause');
  }
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) suspend(); });
  window.addEventListener('blur',()=>{ keys.clear(); pointer=null; });
  window.addEventListener('pagehide',suspend);
  narrow.addEventListener('change',()=>resize());
  function closeDialog() {
    if(g.end) return;
    panel.close();
    last=performance.now(); lastPaint=0;
    if(lastFocus && lastFocus.isConnected) lastFocus.focus({preventScroll:true});
    else surface.focus({preventScroll:true});
    if(music && audio) audio.resume().catch(()=>{});
  }
  function reset() {
    panel.close(); newGame();
    surface.focus({preventScroll:true});
    if(music && audio) audio.resume().catch(()=>{});
  }
  const guide=`
    <p><b>Find a partner.</b> You wear the white cape. Tap or click a guest to follow them, drag to walk, or use WASD and the arrow keys.</p>
    <p><b>Copy their move.</b> Press Dance <kbd>Space</kbd> near a guest. Tap early to queue a dance, or hit the gold part of the waltz for twice the cover. Each new partner gives one favor.</p>
    <p><b>Open the case.</b> Earn three favors, or dance with a gold-hatted valet, Swap <kbd>E</kbd> and take the key at the left table. You can swap with any starred partner. Rose extends cover. Peacock walks faster.</p>
    <p><b>Make your escape.</b> Red spotlights raise suspicion to 100%. Gold beats and dance cover keep you safe. Linger at the top case to lift the Moonstone, then cross the red carpet at the bottom.</p>
    <label><input id="relaxed" type="checkbox">Relaxed pace and wider gold beats</label>`;
  function show(mode) {
    if(panel.open) return;
    keys.clear(); pointer=null; g.hover=null; dialogMode=mode;
    lastFocus=document.activeElement;
    if(audio) audio.suspend().catch(()=>{});
    const success=mode==='won', ended=success || mode==='caught';
    const stats='<div class="stats"><span>Time<b>'+format(g.time)+'</b></span><span>Favors<b>'+g.favors+'</b></span><span>Swaps<b>'+g.trades+'</b></span><span>Peak risk<b>'+round(g.peak)+'%</b></span></div>';
    const [tag,title,body,yes,no]={
      help:['The Ninth Thief','How to play',guide,'Back to the ball',''],
      pause:['Masquerade','The ball is paused','<p>'+hint()+'</p>'+stats,'Resume','Restart'],
      restart:['Masquerade','Restart the heist?','<p>Your current disguises, favors and suspicion will reset.</p>','Restart','Keep playing'],
      caught:['Heist interrupted','Unmasked','<p>The watch saw through your disguise. Dance before crossing a spotlight, or wait for the needle to reach gold.</p>'+stats,'Try again',''],
      won:[g.peak===0?'Flawless heist':'Heist complete','A clean getaway','<p>The Moonstone is yours. '+(g.route==='Favors'?'Three partners opened the case for you.':'The valet’s mask got you the service key.')+' You matched '+g.perfect+' perfect '+(g.perfect===1?'beat':'beats')+'.</p>'+stats,'Play again','']
    }[mode];
    put($('eyebrow'),tag); put($('modalHeading'),title); $('explanation').innerHTML=body;
    put($('confirm'),yes); put($('other'),no);
    $('close').hidden=ended; $('other').hidden=!no;
    $('confirm').onclick=ended || mode==='restart'?reset:closeDialog;
    $('other').onclick=mode==='pause'?reset:closeDialog;
    if(mode==='help') {
      $('relaxed').checked=relaxed;
      $('relaxed').onchange=e=>{
        relaxed=e.target.checked; put($('pace'),relaxed?'Relaxed':'');
        $('rhythm').querySelector('.bar span').style.inset=relaxed?'-3px 25%':'';
      };
    }
    panel.showModal();
    $('confirm').focus({preventScroll:true}); panel.scrollTop=0;
  }
  panel.addEventListener('cancel',e=>{ e.preventDefault(); if(!g.end) closeDialog(); });
  $('close').onclick=closeDialog;
  $('pauseGame').onclick=()=>show('pause');
  $('help').onclick=()=>show('help');
  $('restart').onclick=()=>show('restart');
  $('dance').onclick=dance; $('exchange').onclick=exchange;
  // A quiet, original three-beat accompaniment. No audio context exists
  // until the player explicitly switches music on.
  function tone(note,delay,length,volume) {
    if(!audio || !music || panel.open) return;
    const oscillator=audio.createOscillator(), gain=audio.createGain(), now=audio.currentTime+delay;
    oscillator.type='sine'; oscillator.frequency.value=440*2**((note-69)/12);
    gain.gain.setValueAtTime(.0001,now);
    gain.gain.exponentialRampToValueAtTime(volume,now+.017);
    gain.gain.exponentialRampToValueAtTime(.0001,now+length);
    oscillator.connect(gain); gain.connect(audio.destination);
    oscillator.start(now); oscillator.stop(now+length+.02);
  }
  function chime(notes) { notes.forEach((note,i)=>tone(note,.074*i,.36,.038)); }
  function waltz() {
    const n=Math.floor(g.clock*3/bar);
    if(n===lastNote) return;
    lastNote=n;
    const chord=[[45,60,64,76],[41,60,65,72],[38,57,65,74],[40,59,68,71],
      [45,60,64,76],[43,59,62,79],[41,57,65,77],[40,56,64,76]][Math.floor(n/3)%8];
    if(n%3===0) { tone(chord[0],0,.7,.066); tone(chord[3],.005,.9,.026); }
    else { tone(chord[1],0,.39,.029); tone(chord[2],.01,.36,.024); }
  }
  function toggleMusic() {
    try {
      if(!audio) audio=new (window.AudioContext || window.webkitAudioContext)();
      music=!music;
      if(music) audio.resume().catch(()=>{}); else audio.suspend().catch(()=>{});
      $('sound').setAttribute('aria-pressed',String(music));
      $('sound').querySelector('use').setAttribute('href',music?'#note':'#mute');
      const text=(music?'Mute':'Enable')+' music';
      $('sound').setAttribute('aria-label',text); $('sound').title=text+' (M)';
    } catch { notice('Music is unavailable in this browser.'); }
  }
  $('sound').onclick=toggleMusic;
  newGame();
  requestAnimationFrame(animate);
})();

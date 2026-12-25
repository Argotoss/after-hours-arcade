'use strict';
// This classic script plugs into game.js after all deferred scripts have loaded.
// Its instruments, physics, pausing and discovery panels use the same helm as Kestrel.
const abyss=(()=>{
  const key='brass-tides-blackwater-v1';
  const names=['Bellflower','Glasswing','Crown squid'];
  const inks=['#83ffe1','#bac1ff','#ffcd8b'];
  const notes=[
    'Each time the bell folds, a bead of cold fire runs down every thread. The few that miss the beat drift back up like sparks in a chimney.',
    'You can see the ridge through its wings. When the current turns it rolls onto one side. A whole blue horizon turns with it.',
    'A ring of lanterns, each on a swivelling joint. For a moment they all point at you. Then one by one they turn towards the wreck.'
  ];
  const cylinders=[
    ['The empty net','“Our first night here I dangled a bulb over the rail and heard nothing. When it went out, a fish made of glass took the whole sky for a wing. We have left the bulb out since.”'],
    ['A lantern for a lantern','“Lit a match to see the clock. Seven new flames sprang up in the water. Blew mine out. Seven went out with it. When a crown squid salutes, be polite.”'],
    ['The wrong way up','“The pressure at the door reads 131.5 bar. Outside, it rises and falls once per swell. Sound the bell while the two agree and the sea will turn the wheel for you.”']
  ];
  const gear=[
    ['Split hydrophone','Spend 4 power per pulse instead of 7. Increase listening range by 39%.'],
    ['Keel fins','Cut drift by two thirds and take 25% less damage.'],
    ['Oil-filled bell','Double the pressure window at the wreck and recover 25 hull.'],
    ['Pearl lens','Scan 35% farther and halve the lantern drain.']
  ];
  let stored=null,canStore=true,storageNote='';
  const sonarOnly=o=>hidden(o)||o.type==='animal'||o.type==='iris'||o.type==='echo';
  const customArt=o=>o.type==='iris'||o.type==='star'||o.type==='echo'&&!known(o);
  const having=i=>run.abyss.gear.includes(i);
  const completed=()=>run.abyss.stars===3;
  const iris=()=>objects.find(o=>o.type==='iris');
  const depth=()=>Math.round(980+run.y*.27);
  const balance=1315,span=120;
  const pressure=()=>Math.round(depth()+18*Math.sin(run.time*.81));
  const gauge=()=>clamp(.5+(pressure()-balance)/span,0,1);
  const tolerance=()=>having(2)?20:10;
  const aligned=()=>Math.abs(pressure()-balance)<=tolerance();
  const light=()=>run.abyss.stars/3;
  const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
  function focus(){
    const a=run.abyss;
    if(still||!a.stars)return 0;
    const rise=(a.stars-1+smooth((run.time-(a.wakeAt??-2))/1.8))/3;
    return rise*smooth((840-Math.hypot(run.x-1170,run.y-670))/325);
  }
  function afterTick(){
    const a=run.abyss;
    if(!a.open&&dist(iris(),run)<500&&$('bathymeter').classList.contains('aligned')!==aligned())updateHud();
    if(a.ending&&!a.readEnding&&run.time-a.finishTime>5)report();
  }
  const sonarRadius=()=>having(0)?1290:930;
  function validDive(data){
    const a=data?.abyss;
    const indices=(list,n)=>Array.isArray(list)&&new Set(list).size===list.length&&
      list.every(k=>Number.isInteger(k)&&k>=0&&k<n);
    return data?.v===1&&a?.v===1&&data.level===0&&
      [data.seed,data.x,data.y,data.time,data.hull,data.power,data.patches,data.shield,
        data.range,data.efficiency,data.tows,a.pings].every(Number.isFinite)&&
      data.x>=0&&data.x<=3120&&data.y>=0&&data.y<=1680&&
      Array.isArray(data.seen)&&Array.isArray(data.taken)&&Array.isArray(data.flags)&&
      indices(data.cells,364)&&indices(data.scans,3)&&indices(data.bond,3)&&indices(data.echoes,3)&&
      data.bond.every(i=>data.scans.includes(i))&&indices(a.gear,4)&&a.gear.length<=data.bond.length&&
      Number.isInteger(a.stars)&&a.stars>=0&&a.stars<=3&&
      (!a.open||data.bond.length===3)&&(!a.chart||a.open)&&(!a.stars||a.chart)&&
      (!a.contact||[a.contact.charted,a.contact.pings,a.contact.tows].every(Number.isFinite))&&
      (a.wakeAt==null||Number.isFinite(a.wakeAt))&&
      (!data.mark||[data.mark.x,data.mark.y].every(Number.isFinite))&&
      (!a.ending||(a.stars===3&&Number.isFinite(a.finishTime)&&['whisper','broadcast'].includes(a.ending)));
  }
  function read(){
    let raw;
    try{
      raw=localStorage.getItem(key);
      if(raw===null)return;
      const data=JSON.parse(raw);
      if(validDive(data)){stored=data;return}
    }catch{ /* Keep an unreadable slot intact. */ }
    canStore=false;
    storageNote=raw===undefined?'Browser storage unavailable.':'An unreadable Blackwater save was left untouched.';
  }
  read();
  function saveDive(){
    stored=JSON.parse(JSON.stringify(run));
    if(!canStore)return;
    try{localStorage.setItem(key,JSON.stringify(stored))}
    catch{canStore=false;storageNote='Blackwater could not write to browser storage.'}
  }
  function persistence(){
    return canStore?'Blackwater and Kestrel save separately.':storageNote+' New progress lasts until this page closes.';
  }
  function harbour(){
    document.body.classList.remove('in-trench');
    $('blackwaterStatus').textContent=!stored?'New expedition':stored.abyss.ending?'Revisit the trench':'Resume expedition';
    $('bathymeter').hidden=true;
    setSweep(1);
  }
  function freshDive(){
    return {...fresh(),x:260,y:565,level:0,abyss:{v:1,gear:[],open:false,chart:false,stars:0,ending:'',pings:0}};
  }
  function load(){
    document.body.classList.add('in-trench');
    setSweep(1);
    shapes=[
      [130,0,390,224],[900,-60,430,245],[1760,-40,385,262],[2680,0,590,216],
      [210,1720,505,360],[975,1655,440,243],[1720,1695,392,300],[2670,1750,704,304],
      [640,1020,180,132],[1400,1130,190,126],[3120,638,385,127]
    ];
    const rocks=$('rocks');rocks.hidden=false;rocks.width=W;rocks.height=H;
    window.AbyssTrench.reef(rocks.getContext('2d'),shapes);
    function put(type,x,y,i=0,w=0){
      objects.push({id:type+i,type,x,y,ax:x,ay:y,i,w,flash:0});
    }
    put('animal',696,490,0,200);put('animal',1130,1010,1,310);put('animal',2215,467,2,270);
    put('iris',2490,1240);
    put('echo',379,914,0);put('echo',1770,543,1);put('echo',2890,1230,2);
    put('star',805,700,0);put('star',1150,535,1);put('star',1550,680,2);
    put('kit',383,1200);put('kit',2800,340,1);
    put('vent',1605,393);put('vent',1932,1280,1);
    [[873,827],[1775,854],[2448,745],[1550,1438],[2784,966]].forEach(([x,y],i)=>put('mine',x,y,i));
    vessel(134);size();explore(340);updateHud();draw(0);save();
    announce('Blackwater  ·  Independent expedition','The Nocturne Trench');
    note(110,1.4,.05);note(329,.8,.034,.23);
  }
  function ready(){
    if(run.hull<=0)return wreck();
    if(run.bond.length>run.abyss.gear.length)return refit();
    if(run.time<1)toast('Space or Sonar  ·  Listen for a reply in the dark.',4.2);
  }
  function tow(){
    run.tows++;run.x=260;run.y=565;run.hull=75;run.power=75;
    closeSheet(false);loadCave();ready();
  }
  function hidden(o){
    return o.type==='star'&&(!run.abyss.chart||o.i!==Math.min(2,run.abyss.stars));
  }
  function goal(){
    if(run.abyss.tracking){
      const cylinder=objects.find(o=>o.type==='echo'&&!gone(o));
      if(cylinder)return cylinder;
    }
    const next=objects.find(o=>o.type==='animal'&&!run.bond.includes(o.i));
    if(next)return next;
    if(!run.abyss.chart)return iris();
    return objects.find(o=>o.type==='star'&&!hidden(o));
  }
  function reach(o){
    if(o.type==='echo'&&!known(o))return 0;
    return o.type==='iris'?180:o.type==='star'?190:153;
  }
  function flow(x,y,t){
    const jet=Math.exp(-(((x-1530)/245)**2));
    const tide=Math.cos(.57*t+.0014*y);
    const bend=Math.exp(-(((y-870-105*Math.sin(x*.003))/164)**2));
    const surge=Math.exp(-(((x-2480)/360)**2+((y-1240)/265)**2));
    // Each awakened star stills more of the jet in the shelter of the pilot.
    const calm=run.abyss.stars?1-.91*light()*Math.exp(-((x-1490)**2+(y-700)**2)/175000):1;
    return {x:calm*(bend*(95+28*Math.sin(.63*t))-surge*18),y:calm*(jet*140*tide+surge*35*Math.cos(t*.8))};
  }
  // Each recovered winding converts some of the flow along the keel to charge.
  function turbine(dx,dy){
    if(!run.echoes.length)return 0;
    const f=flow(run.x,run.y,run.time);
    return clamp((dx*f.x+dy*f.y-15)/82,0,1)*run.echoes.length*2.35;
  }
  function step(dt,drag){
    const f=flow(run.x,run.y,run.time),drift=drag*(having(1)?.33:1);
    vx+=f.x*drift;vy+=f.y*drift;
    for(const o of objects){
      o.flash=Math.max(0,o.flash-dt*.72);
      if(o.type==='animal'&&!still){
        o.x=o.ax+Math.sin(run.time*.51+o.i*2)*42;
        o.y=o.ay+Math.cos(run.time*.68+o.i*3)*31;
      }
    }
    if(!pulse)return;
    pulse.age+=dt;
    const r=pulse.age*pulse.speed;
    if(r<=pulse.radius+60){
      if(r>=pulse.sample){explore(Math.min(r,pulse.radius),pulse);pulse.sample+=78}
      for(const o of objects){
        if(gone(o)||pulse.hits.has(o.id)||dist(o,pulse)>Math.min(r,pulse.radius))continue;
        pulse.hits.add(o.id);reply(o);
      }
    }
    if(pulse.age-dt<1.6)setSweep(Math.min(1,pulse.age/1.6));
    if(pulse.age>2.05)pulse=null;
  }
  function sonar(){
    if(pulse&&pulse.age<1.6)return;
    const cost=having(0)?4:7;
    if(run.power<cost)return toast('Sonar needs '+cost+' power. Turn the lantern off to recharge.');
    run.power-=cost;run.abyss.pings++;
    pulse={x:run.x,y:run.y,age:0,speed:sonarRadius()/1.6,radius:sonarRadius(),sample:0,
      hits:new Set(),dark:!run.lamp,tuned:aligned(),star:run.abyss.stars};
    setSweep(0);feel(20);
    note(152,.31,.075);sweepTone(880,470,.78,.06);note(392,.72,.034,.18);
    if(dist(goal(),run)>pulse.radius)toast('No lead in range. Follow the gold needle.',1.8);
    updateHud();
  }
  function reply(o){
    const a=run.abyss,first=!known(o);
    o.flash=1;
    if(first&&o.type==='animal'&&o.i===1&&!pulse.dark){
      a.glassHint=true;
      sweepTone(425,192,.65,.045,o.x-pulse.x);
      if(goal()===o||dist(o,pulse)<330)toast('Glasswing shies from light. Turn off the lantern and ping again.',3.4);
      return;
    }
    if(first&&o.type==='animal'&&o.i===2&&pulse.dark){
      a.crownHint=true;
      sweepTone(196,480,.52,.045,o.x-pulse.x);
      if(goal()===o||dist(o,pulse)<330)toast('The crown is searching for a lamp. Turn yours on and ping.',3.4);
      return;
    }
    if(first)run.seen.push(o.id);
    if(o.type==='echo'&&first){
      sweepTone(512,640,.4,.04,o.x-pulse.x);
      save();
    }
    if(o.type==='animal'){
      const pitch=[294,392,494][o.i];
      sweepTone(pitch*.94,pitch,.95,.064,o.x-pulse.x);note(pitch*2,.5,.024,.1);
      if(first)feel([12,36,12]);
      if(first){toast(names[o.i]+'  ·  Echo received. Approach and scan.',2.6);save()}
    }
    if(o.type==='iris'){
      note(98,.9,.085);
      if(a.open||dist(o,pulse)>reach(o))return;
      if(run.bond.length<3)return toast('The seals carry three calls. Answer the drifters first.');
      if(!pulse.tuned)return toast('Pressure mismatch. Ping when the needle is in gold.');
      a.open=true;a.openAt=run.time;feel([28,52,55]);run.mark=null;announce('Three calls in harmony','The iris opens');
      note(196,1.35,.085,.12);note(294,1.25,.06,.36);note(392,1.35,.04,.55);save();
    }
    if(o.type==='star'&&dist(o,pulse)<=reach(o)&&pulse.star===o.i&&!completed()){
      if(!pulse.dark)return toast('The signal fades in lantern light. Switch it off and ping again.');
      a.stars++;a.wakeAt=run.time;run.mark=null;target=null;feel([12,35,22]);
      note([147,196,247][o.i],1.6,.1);note([294,392,494][o.i],1.3,.05,.22);
      announce('Star '+a.stars+' / 3',['A tail stirs','A wing unfolds','An eye opens'][o.i]);save();
    }
  }
  function setSweep(fraction){
    const button=q('[data-do=sonar]');
    if(fraction===0||fraction===1){
      button.classList.toggle('pinging',fraction<1);
      button.setAttribute('aria-disabled',String(fraction<1));
    }
    button.style.setProperty('--recovery',fraction);
  }
  function feel(pattern){
    if(!run.abyss.feedback||!navigator.vibrate)return;
    try{navigator.vibrate(pattern)}catch{run.abyss.feedback=false}
  }
  function sweepTone(from,to,duration,volume,offset=0){
    if(!audio||!sound)return;
    const at=sound.currentTime,osc=sound.createOscillator(),gain=sound.createGain();
    osc.frequency.setValueAtTime(from,at);
    osc.frequency.exponentialRampToValueAtTime(to,at+duration*.55);
    gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.018);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    osc.connect(gain);
    if(offset&&sound.createStereoPanner){
      const pan=sound.createStereoPanner();
      pan.pan.value=clamp(offset/720,-.88,.88);gain.connect(pan);pan.connect(sound.destination);
    }else gain.connect(sound.destination);
    osc.start(at);osc.stop(at+duration+.01);
  }
  function scope(c){
    if(!pulse)return;
    if(pulse.age<1.6){
      ring(c,140,140,132,'#ffcb73',4,-Math.PI/2,tau*pulse.age/1.6-Math.PI/2);
    }
    const r=pulse.age*pulse.speed*.15;
    if(r>0&&r<127){
      c.save();c.beginPath();c.arc(140,140,124,0,tau);c.clip();
      ring(c,140+(pulse.x-run.x)*.15,140+(pulse.y-run.y)*.15,r,'#9bffda98',3);c.restore();
    }
  }
  function needsLamp(o){
    return o.type==='animal'&&!known(o)&&
      ((o.i===1&&run.abyss.glassHint&&run.lamp)||(o.i===2&&run.abyss.crownHint&&!run.lamp));
  }
  function opening(){return !still&&run.abyss.open&&run.time-run.abyss.openAt<1.12}
  function prompt(o){
    if(o.type==='echo')return 'Recover wax cylinder';
    if(needsLamp(o))return run.lamp?'Dim the lantern':'Light the lantern';
    if(o.type==='animal')return lock?'Listening…':known(o)?run.scans.includes(o.i)?names[o.i]:'Scan '+names[o.i]:'Ping the silhouette';
    if(o.type==='iris')return opening()?'Iris opening…':run.abyss.open?'Read the star chart':run.bond.length<3?'Inspect the seals':aligned()?'Ping the iris':'Check pressure';
    if(o.type==='star')return run.abyss.ending?'Read the ending':completed()?'Meet the pilot':run.lamp?'Dim the lantern':'Sound the star';
    return 'Collect supplies';
  }
  function interact(o){
    if(!o){
      toast(run.mark?'Follow the violet needle or clear the waypoint on your chart.':'Follow the gold needle. Use Sonar, then Scan up close.');
      return true;
    }
    if(o.type==='echo'){
      run.echoes.push(o.i);target=null;
      if(run.echoes.length===3)run.abyss.tracking=false;
      note(523,.88);note(659,.7,.035,.15);save();
      sheet('cylinder','Meridian  ·  Cylinder '+run.echoes.length+' / 3',cylinders[o.i][0],
        prose(cylinders[o.i][1])+'<p class="fine">Turbine winding fitted. Steer with a current to generate up to '+
        (run.echoes.length*2.35).toFixed(1)+' power per second.</p>'+row(btn('close','Back to dive','primary')));
      return true;
    }
    if(needsLamp(o)){
      action('lamp');toast('Send a new pulse to catch the reply.');return true;
    }
    if(o.type==='animal'&&!known(o)){sonar();return true}
    if(o.type==='iris'){
      if(opening())return true;
      if(run.abyss.open)chartPage();
      else if(run.bond.length<3)toast('Three voices unlock Meridian. Follow the gold needle and echo each call.');
      else if(aligned())sonar();else toast(pressure()>balance?'Too deep. Rise into the gold band.':'Too shallow. Dive into the gold band.');
      return true;
    }
    if(o.type==='star'){
      if(completed())meeting();
      else if(run.lamp){action('lamp');toast('In darkness, send a sonar pulse.')}
      else sonar();
      return true;
    }
    return false;
  }
  function background(c,w,h){window.AbyssTrench.sea(c,w,h)}
  function visible(o,margin){
    return o.x+margin>=cx&&o.y+margin>=cy&&o.x-margin<=cx+width/scale&&o.y-margin<=cy+height/scale;
  }
  function viewport(){return {t:run.time,still,left:cx,top:cy,w:width/scale,h:height/scale}}
  function drawWorld(c){
    const t=run.time,a=run.abyss,hatch=iris();
    window.AbyssTraces.currents(c,{...viewport(),flow});
    if(visible(hatch,560)){
      window.AbyssWreck.draw(c,{x:hatch.x,y:hatch.y,t,still,signal:hatch.flash,
        pressure:gauge(),band:tolerance()/span,aligned:aligned()&&run.bond.length===3,open:a.open});
      for(let i=0;i<3;i++){
        const angle=(i-1)*.33-Math.PI/2,x=hatch.x+Math.cos(angle)*136,y=hatch.y+Math.sin(angle)*136;
        art.ellipse(c,x,y,14,14,'#071727');ring(c,x,y,13,'#c29d6f',2);
        if(run.bond.includes(i)){art.glow(c,x,y,44,inks[i],.8);art.ellipse(c,x,y,8,8,inks[i])}
        else ring(c,x,y,7,inks[i],2);
      }
    }
    if(a.chart&&visible({x:1020,y:680},845)){
      const stars=objects.filter(o=>o.type==='star');
      const rise=still||!a.stars?light():(a.stars-1+smooth((t-(a.wakeAt??-2))/1.18))/3;
      window.AbyssLeviathan.draw(c,{x:stars[2].x,y:stars[2].y,t,still,
        signal:Math.max(...stars.map(o=>o.flash)),rise,bonded:!!a.ending});
    }
    for(const o of objects){
      if(o.type!=='animal'||!visible(o,235))continue;
      const lit=run.lamp&&dist(o,run)<600&&Math.cos(Math.atan2(o.y-run.y,o.x-run.x)-angle)>.89;
      window.AbyssDrifters.draw(c,{i:o.i,x:o.x,y:o.y,t,still,signal:o.flash,
        found:known(o),bonded:run.bond.includes(o.i),lit:lit||o===lock});
    }
  }
  function drawGlass(g){
    const a=run.abyss,t=still?0:run.time;
    if(a.ending)afterglow(g,a);
    if(pulse){
      window.AbyssTraces.sonar(g,{...viewport(),pulse,objects:objects.filter(o=>!gone(o)||pulse.hits.has(o.id))});
    }
    for(const o of objects){
      if(o.type!=='star'||!a.chart||!visible(o,180)||completed())continue;
      if(o.i<a.stars){
        art.glow(g,o.x,o.y,40,inks[o.i],.4);art.ellipse(g,o.x,o.y,5,5,inks[o.i]);
        continue;
      }
      if(o.i>a.stars)continue;
      const k=16+2*Math.sin(t*2.7),col=run.lamp?'#f8c783':'#9afdec';
      g.save();g.translate(o.x,o.y);
      art.glow(g,0,0,82,col,.38);
      for(let i=0;i<4;i++){
        g.rotate(Math.PI/2);
        ring(g,0,0,34,col,1.8,.26,1.25);
        art.polygon(g,[[0,k+10],[6,0],[-6,0]],col);
      }
      art.ellipse(g,0,0,4,4,'#fffadc');g.restore();
    }
  }
  function afterglow(g,a){
    const t=still?6:run.time-a.finishTime;
    g.save();
    if(a.ending==='whisper'){
      // The private answer carries a single scale from the flank to the bow.
      const k=smooth((t-.3)/2.9),p=still?0:Math.sin(run.time*2.7);
      const x=1370+(run.x+facing*61-1370)*k,y=630+(run.y-4-630)*k-125*Math.sin(Math.PI*k);
      const r=10+p*2;
      art.glow(g,x,y,55,'#ffd476',.65);
      art.polygon(g,[[x,y-r],[x+2,y-2],[x+r,y],[x+2,y+2],[x,y+r],[x-2,y+2],[x-r,y],[x-2,y-2]],'#fff4b8');
      if(k<1)ring(g,x,y,13+7*k,'#ffe49aa0',1.5);
    }else if(visible({x:1520,y:500},730)){
      // The broadcast travels up through the shoal in three golden rings.
      if(t<5)for(let i=0;i<3;i++){
        const u=(t-i*.43)/3.7;
        if(u<=0||u>=1)continue;
        g.globalAlpha=.72*(1-u);
        ring(g,1550,680,u*1030,inks[i],3);
        ring(g,1550,680,u*1030+9,inks[i],1);
      }
      g.globalAlpha=1;
      for(let i=0;i<34;i++){
        const u=still?(i*.381)%1:(i*.381+run.time*.047)%1;
        const x=1100+u*1000,y=350+Math.sin(u*6+i*.24)*48+Math.cos(i*23)*22;
        g.globalAlpha=smooth(t/2)*Math.sin(Math.PI*u)*.76;
        art.fish(g,x,y,5+i%6,inks[i%3],1);
        art.ellipse(g,x+3,y,1.3,1.3,'#fff8df');
      }
    }
    g.restore();
  }
  function instructions(){
    const a=run.abyss,o=goal(),near=dist(o,run)<reach(o);
    if(o.type==='echo')return known(o)?'Recover the cylinder':dist(o,run)>sonarRadius()?'Track the cylinder':'Ping for the cylinder';
    if(o.type==='animal'){
      if(needsLamp(o))return run.lamp?'Dim the lantern for Glasswing':'Light the lantern for the squid';
      if(!known(o))return dist(o,run)>sonarRadius()?'Follow the gold needle':'Ping the dark water';
      return run.scans.includes(o.i)?'Answer the '+names[o.i]:'Scan the '+names[o.i];
    }
    if(!a.open){
      if(!near)return 'Find Meridian’s iris';
      if(aligned())return 'Ping the iris now';
      return pressure()<balance?'Dive into the gold band':'Rise into the gold band';
    }
    if(!a.chart)return opening()?'Iris opening…':near?'Read the star chart':'Return to the open iris';
    if(completed())return a.ending?'Revisit the pilot':'Meet the pilot';
    return !near?'Find the next star':run.lamp?'Switch the lantern off':'Ping in darkness';
  }
  function hud(){
    const a=run.abyss,f=flow(run.x,run.y,run.time),speed=Math.hypot(f.x,f.y);
    const arrow=['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(Math.atan2(f.y,f.x)*4/Math.PI)+8)%8];
    const near=dist(run,iris())<500&&!a.open;
    $('metres').textContent=depth();
    $('region').textContent=near?'Meridian':run.y>990?'The lower shelf':'Nocturne Trench';
    $('progress').textContent=a.tracking?'Cylinders  '+run.echoes.length+' / 3':a.ending?'Expedition complete':a.chart?'Stars  '+a.stars+' / 3':'Voices  '+run.bond.length+' / 3';
    $('objective').textContent=instructions();
    $('bathymeter').hidden=!near&&speed<35;
    const charging=turbine(...controls())>.35;
    $('currentText').textContent=charging?arrow+' Turbine on':speed<25?'Slack water':arrow+' '+(speed>94?'Strong current':'Drift');
    $('pressureText').textContent=near?(pressure()/10).toFixed(1)+' bar':'';
    $('pressureTrack').hidden=!near;
    $('pressureTrack').style.setProperty('--reading',gauge()*100+'%');
    $('pressureTrack').style.setProperty('--band',tolerance()*200/span+'%');
    $('bathymeter').classList.toggle('aligned',near&&aligned());
    $('pressureHint').textContent=near?(run.bond.length<3?'Three voices needed':aligned()?'Pressure matched':'Match 131.5 bar'):'';
  }
  function chartInk(c){
    c.save();
    for(let x=165;x<W;x+=180)for(let y=150;y<H;y+=170){
      const f=flow(x,y,run.time),speed=Math.hypot(f.x,f.y);
      if(speed<46)continue;
      c.save();c.translate(x,y);c.rotate(Math.atan2(f.y,f.x));
      art.polygon(c,[[-45,0],[35,0],[14,-18],[35,0],[14,18]],null,'#80bfce91',5);c.restore();
    }
    const o=goal();ring(c,o.x,o.y,56,'#ffcd72',7);
    if(known(iris())||run.bond.length===3){
      const h=iris();
      c.save();c.translate(h.x,h.y);c.rotate(-.067);
      art.polygon(c,[[-410,-63],[-160,-77],[-70,-87],[87,-80],[412,-110],[356,55],[196,112],[-296,151],[-398,46]],'#503f2a4f','#e3bc736e',6);
      ring(c,0,0,88,run.abyss.open?'#85ffdc':'#ffeeb590',6);
      c.restore();
    }
    if(run.abyss.chart){
      const stars=objects.filter(o=>o.type==='star');
      c.setLineDash([11,14]);art.polygon(c,stars.map(o=>[o.x,o.y]),null,'#d7adffb8',5);
      c.setLineDash([]);stars.forEach((s,i)=>art.ellipse(c,s.x,s.y,15,15,i<run.abyss.stars?inks[i]:'#c99dfa'));
    }
    c.restore();
  }
  function plate(i){
    return '<canvas id="drifterPlate" width="720" height="340" role="img" aria-label="'+names[i]+' field illustration"></canvas>';
  }
  function paintPlate(i,n=-1){
    const c=$('drifterPlate').getContext('2d');
    c.clearRect(0,0,c.canvas.width,c.canvas.height);
    c.save();c.translate(360,165);c.scale(1.13,1.13);
    for(const r of [92,130])ring(c,0,0,r,'#b0e8de25',1.5);
    for(let j=0;j<36;j++){
      c.rotate(tau/36);art.polygon(c,[[130,0],[j%3===0?144:136,0]],null,'#ffe7b064',2);
    }
    if(n>=0){
      art.glow(c,(n-1)*100,0,145,inks[n],.31);
      ring(c,0,0,124,inks[n],5,(n-1)*tau/3-2.37,(n-1)*tau/3-.77);
    }
    window.AbyssDrifters.draw(c,{i,x:0,y:0,t:.7,still:true,signal:n>=0?.64:0,found:true,bonded:run.bond.includes(i),lit:true});
    c.restore();
  }
  function callPanel(i){
    paintPlate(i);
    const text=$('songText');
    text.setAttribute('aria-live','polite');
    text.textContent='Watch '+song.pattern.length+' notes, then play them back.';
    const help=document.createElement('details');
    help.className='call-help';
    help.innerHTML='<summary>Show the pattern</summary><p>'+song.pattern.map(n=>n+1).join(' · ')+'</p>';
    $('sheet').appendChild(help);
  }
  function strike(n){
    const id=anim,which=song.i;
    paintPlate(which,n);
    feel(12);
    if(song.listening)$('songText').textContent='Listen  ·  '+(n+1);
    setTimeout(()=>{if(id===anim)paintPlate(which)},430);
  }
  function specimen(i){
    sheet('animal','Nocturne field plate  ·  0'+(i+1),names[i],plate(i)+prose(notes[i])+
      (run.bond.includes(i)?'<p class="fine">Call learned · Meridian seal lit</p>':choice('sing-'+i,'Answer its call','Repeat the notes to earn a refit and light one of Meridian’s seals.'))+
      row(btn('close','Back to dive')));
    paintPlate(i);
  }
  function award(i){
    run.mark=null;target=null;run.power=Math.min(100,run.power+16);save();
    note(392,.75,.064,.1);note(587,.8,.046,.26);note(784,1,.04,.45);
    refit(i);
  }
  function refit(i=run.bond[run.bond.length-1]){
    let options='';
    gear.forEach(([name,benefit],j)=>{if(!having(j))options+=choice('abyss-fit'+j,name,benefit)});
    sheet('refit',names[i]+'  ·  Call learned','Fit an upgrade',
      prose('A copper seal hums under the deck. There’s enough charge to wake one more instrument.')+
      '<div class="choices">'+options+'</div>');
  }
  function fit(i){
    if(panel!=='refit'||!gear[i]||having(i)||run.abyss.gear.length>=run.bond.length)return;
    run.abyss.gear.push(i);
    if(i===1)run.shield=25;
    if(i===2)run.hull=Math.min(100,run.hull+25);
    if(i===3){run.range=35;run.efficiency=50}
    save();closeSheet();note(196);note(392,.5,.055,.16);
    toast(gear[i][0]+' fitted  ·  '+(run.bond.length===3?'All seals lit. Find Meridian.':'Follow the gold needle.'));
  }
  function chartPage(){
    if(!run.abyss.chart){
      run.abyss.chart=true;run.mark=null;target=null;run.power=100;save();
    }
    sheet('starChart','Meridian  ·  Observatory log','A chart drawn from below',
      prose('Stars are pricked into the inside of the brass dome. A note on the rim reads, “They crossed our sky against the current. Three changed course when we sounded the bell.”')+
      '<div class="star-key" aria-hidden="true">✦ &nbsp; · &nbsp; · &nbsp; ✧ &nbsp; · &nbsp; · &nbsp; ✦</div>'+
      prose('The holes line up with three lights in the water. Go to each in turn. Extinguish the lantern and sound the star at close range.')+
      row(btn('chart','Open chart'),btn('close','Follow the lights','primary')));
  }
  function meeting(){
    if(run.abyss.ending)return report();
    sheet('pilot','Three stars alight','A sky that breathes',
      prose('A pupil the size of your cabin closes against the light. The stars are scales. Three calves slip out from under a great fin, each singing one of the calls you learned.')+
      prose('The pilot is waiting for an answer. One channel leads to the harbor. The other goes no farther than the glass.')+
      '<div class="choices">'+choice('abyss-broadcast','Send the lullaby ashore','Let the harbor hear the young and dim its lamps.')+
      choice('abyss-whisper','Answer through the glass','Keep the nursery’s song between you.')+'</div>');
  }
  function finish(ending){
    if(panel!=='pilot'||!completed()||run.abyss.ending)return;
    run.abyss.ending=ending;run.abyss.tracking=false;run.lamp=false;run.abyss.finishTime=run.time;
    run.abyss.contact={charted:run.cells.length,pings:run.abyss.pings,tows:run.tows};
    run.mark=null;target=null;save();closeSheet();
    const tune=ending==='broadcast'?[147,220,294,392,494,587]:[392,294,220,147];
    tune.forEach((n,i)=>note(n,1.8,.061,i*.29));
    announce('Expedition complete',ending==='whisper'?'A promise in the dark':'The night the lanterns slept');
    feel([12,42,12,42,38]);
  }
  function report(){
    const a=run.abyss,quiet=a.ending==='whisper',t=Math.round(a.finishTime);
    if(!a.readEnding){a.readEnding=true;save()}
    const log=a.contact||{charted:run.cells.length,pings:a.pings,tows:run.tows};
    sheet('trenchReport','Blackwater  ·  Expedition complete',quiet?'A promise in the dark':'The night the lanterns slept',
      '<canvas id="pilotPlate" width="1200" height="455" role="img" aria-label="The star-covered pilot sheltering her three calves"></canvas>'+
      prose(quiet?'You tap the three notes against the glass. The pilot rolls one pale eye towards you. A speck of light breaks from her flank and settles on the bow. You bring home a star and an empty roll of wax.':
        'For six minutes the harbor hears nothing but the thin voices of three calves. One by one the dock lights go out. Under a sky clear of glare, the pilot leads her young past the nets and into the Sound.')+
      '<p class="fine">Three voices answered · Three stars alight · '+Math.round(log.charted/3.64)+'% charted<br>'+log.pings+' pulses · '+log.tows+' tows · '+Math.floor(t/60)+'m '+t%60+'s to contact</p>'+
      row(btn('close','Keep exploring'),btn('home','Save and return','primary')),true);
    const c=$('pilotPlate').getContext('2d');
    window.AbyssTrench.sea(c,1200,455);
    c.scale(.765,.765);
    window.AbyssLeviathan.draw(c,{x:1350,y:300,t:2.5,still:true,rise:1,bonded:true});
  }
  function brief(){
    const a=stored?.abyss;
    const sub=a?stored.bond.length+' of 3 calls · '+a.stars+' of 3 stars · '+Math.ceil(stored.hull)+' hull':'';
    sheet('blackwater','Independent expedition  ·  1,130 m','Blackwater',
      '<canvas id="nightPlate" width="920" height="280" role="img" aria-label="Bellflower, Glasswing and a crown squid drift in the blue depths"></canvas>'+
      prose('Meridian was built to chart the stars. Last night, after eighty years on the seabed, her observatory sent back a new constellation.')+
      '<p>Steer with WASD, arrows or drag. Follow gold, send a <b>sonar</b> pulse and <b>scan</b> each voice at close range. Repeat its call to refit your boat.</p>'+
      '<p class="fine">'+(sub?sub+'<br>':'')+persistence()+'</p>'+
      row(btn('abyss-launch',a?a.ending?'Revisit the trench':'Resume Blackwater':'Begin Blackwater','primary'))+
      (a?row(btn('abyss-again','New Blackwater dive')):''));
    const c=$('nightPlate').getContext('2d');
    window.AbyssTrench.sea(c,920,280);
    for(const [i,x,y] of [[0,203,129],[1,483,143],[2,732,151]]){
      window.AbyssDrifters.draw(c,{i,x,y,t:0,still:true,signal:0,found:true,bonded:false,lit:true});
    }
  }
  function manual(){
    sheet('manual','Blackwater  ·  Pilot’s handbook','Field manual',
      '<dl><dt>Steer</dt><dd>WASD, arrows or drag. Shift boosts. Swim across current streaks to escape the drift.</dd>'+
      '<dt>Space · Sonar</dt><dd>Follow the gold needle and ping. When the rings touch a creature its light wakes. A reply marks it on your chart.</dd>'+
      '<dt>E · Scan</dt><dd>Stay close, then repeat the call with 1, 2, 3 or the lit keys. Learn three calls to power Meridian.</dd>'+
      '<dt>L · Lantern</dt><dd>Some creatures answer only in the dark, others by lamplight. Switch off to recharge and slip past red stingers. Vents refill power. R applies a patch.</dd>'+
      '<dt>Violet cylinders</dt><dd>Sonar uncovers three optional recordings. Each winding increases power gained when you steer with a current.</dd>'+
      '<dt>Pressure</dt><dd>Rise or dive at the iris until the dial meets the gold band. Ping at that instant. Pressure shifts with the tide.</dd>'+
      '<dt>M · Chart</dt><dd>Tap to set a waypoint. Clear it to recover the gold heading. J opens your log and fittings.</dd></dl>'+
      row(btn('close','Back to dive','primary')),true);
  }
  function pause(){
    save();
    sheet('pause','Blackwater  ·  '+run.bond.length+' / 3 voices','Dive paused',
      '<p>'+instructions()+'</p><div class="choices">'+btn('close','Resume dive','primary')+
      btn('manual','Field manual')+btn('log','Dive log and fittings')+
      (navigator.vibrate?btn('abyss-feedback','Sonar vibration · '+(run.abyss.feedback?'On':'Off')):'')+
      btn('home','Save and return to title')+
      btn('abyss-again','Restart Blackwater')+'</div><p class="fine">'+
      persistence()+'</p>');
  }
  function journal(){
    const a=run.abyss;
    let plates='';
    names.forEach((name,i)=>{
      plates+=run.scans.includes(i)?'<details><summary>'+name+(run.bond.includes(i)?'  ·  Call learned':'')+'</summary>'+prose(notes[i])+'</details>':
        '<p class="fine">0'+(i+1)+' · No field plate yet</p>';
    });
    const wax=run.echoes.map(i=>'<details><summary>'+cylinders[i][0]+'</summary>'+prose(cylinders[i][1])+'</details>').join('');
    const fittings=a.gear.map(i=>'<dt>'+gear[i][0]+'</dt><dd>'+gear[i][1]+'</dd>').join('');
    sheet('log','Blackwater  ·  Dive log','The Nocturne Trench',
      '<p class="fine">'+instructions()+' · '+a.pings+' pulses · '+run.tows+' tows</p>'+plates+
      '<h3>Wax cylinders · '+run.echoes.length+' / 3</h3>'+wax+
      '<p class="fine">'+(wax?'Steer with a current to gain up to '+(run.echoes.length*2.35).toFixed(1)+' power per second.':'Look for violet diamonds after a pulse. Each holds a turbine winding.')+'</p>'+
      (run.echoes.length<3?row(btn('abyss-track',a.tracking?'Resume main objective':'Track missing cylinders')):'')+
      '<h3>Fittings</h3>'+(fittings?'<dl>'+fittings+'</dl>':'<p>Answer a creature to choose your first upgrade.</p>')+
      (a.chart?row(btn('abyss-chart','Meridian’s chart')):'')+(a.ending?row(btn('abyss-report','Read your ending','primary')):'')+
      row(btn('manual','Field manual'),btn('close','Return to dive')),true);
  }
  function dispatch(cmd){
    if(!cmd)return brief();
    if(cmd==='launch'||cmd==='replace'){
      if(run)save();
      return start(cmd==='launch'&&stored?JSON.parse(JSON.stringify(stored)):freshDive());
    }
    if(cmd==='again')return sheet('abyssReset','Blackwater  ·  Start over','Replace this dive?',
      '<p>Only your Blackwater expedition will be replaced. The Kestrel voyage is kept separately.</p>'+
      row(btn('close','Keep dive'),btn('abyss-replace','Start over','primary')));
    if(!run?.abyss)return;
    if(cmd==='track'){
      run.abyss.tracking=!run.abyss.tracking;run.mark=null;save();closeSheet();
      return toast(run.abyss.tracking?'Gold points to a cylinder. Sonar reveals it.':'Main objective restored.');
    }
    if(cmd==='feedback'){
      run.abyss.feedback=!run.abyss.feedback;feel(30);return pause();
    }
    if(cmd.startsWith('fit'))return fit(Number(cmd.slice(3)));
    if(cmd==='chart')return chartPage();
    if(cmd==='report')return report();
    if(cmd==='whisper'||cmd==='broadcast')return finish(cmd);
  }
  return {
    saveDive,harbour,load,ready,tow,action:dispatch,
    sonarOnly,customArt,hidden,goal,reach,step,afterTick,turbine,sonar,interact,prompt,
    background,drawWorld,drawGlass,hud,chartInk,scope,focus,light,
    names,plate,callPanel,strike,specimen,award,manual,pause,journal
  };
})();

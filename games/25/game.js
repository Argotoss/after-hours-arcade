(() => {

  'use strict';
  const $ = id=>document.getElementById(id);
  const Y = window.Yard, shifts=window.YARD_SHIFTS, storm=window.Breakwater;
  const coast=Object.fromEntries(Y.chars.map(c=>[c,{...Y.ports[c],name:storm.names[c]}]));
  let P=Y.ports;
  const icons = {
    map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3ZM9 2v17M15 5v17',
    infinite:'M12 12C9 8 8 7 6 7a5 5 0 0 0 0 10c4 0 8-10 12-10a5 5 0 0 1 0 10c-2 0-3-1-6-5Z',
    storm:'M6 15a4 4 0 0 1-.7-7.9A6.6 6.6 0 0 1 18 8a3.5 3.5 0 0 1 0 7h-1M13 10l-4 6h5l-4 6',
    lamp:'M5 6q6 6 0 12a6 6 0 0 1 0-12ZM11 7l10-3m-9 8h10m-11 5 10 3',
    book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
    mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
    sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
    gear:'M10 2h4l.7 2.8 2.2 1.3 2.9-.8 2 3.5-2 2.1v2.3l2 2.1-2 3.5-2.9-.8-2.2 1.3L14 22h-4l-.7-2.7L7 18l-2.9.8-2-3.5 2-2.1v-2.3l-2-2.1 2-3.5 2.9.8 2.3-1.3ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    radar:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
    expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
    shrink:'M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6',
    play:'M6 4v16l14-8Z',pause:'M6 5h4v14H6zM14 5h4v14h-4z',
    back:'M4 3v6h6M4 9a9 9 0 1 1-.7 8M12 7v5l-3 2',
    restart:'M4 3v6h6M4 9a9 9 0 1 1-.7 8',
    sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
    moon:'M19 16A9 9 0 0 1 8 4a9 9 0 1 0 11 12Z',
    flag:'M5 22V3m0 1q4-3 8-1t7 0v11q-3 2-7 0t-8 1',
    down:'M6 9l6 6 6-6',right:'M9 6l6 6-6 6',next:'M4 12h16m-7-7 7 7-7 7',
    check:'M4 12l5 5L20 6',close:'M5 5l14 14m0-14L5 19',
    clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
    tip:'M8 17q0-2-2-4a7.5 7.5 0 1 1 12 0q-2 2-2 4ZM10 21h4',
    warn:'M12 3 1 21h22ZM12 9v5m0 3v.2',
    keyboard:'M2 5h20v14H2zM5 9h.5M9 9h.5M13 9h.5M17 9h.5M5 12h.5M9 12h.5M13 12h.5M17 12h.5M8 15h8',
    lock:'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3',
    star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
    save:'M6 19a5 5 0 0 1-.8-10 7 7 0 0 1 13.7 1 4.5 4.5 0 0 1-.9 9M9 16l2 2 4-5'
  };
  function icon(k){
    return `<svg class="icon i-${k}" viewBox="0 0 24 24" fill="${['play','pause','star'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
  }
  document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
  const text = (id,str)=>{ if($(id).textContent!==String(str)) $(id).textContent=str; };
  const set = (id,html)=>{if($(id).__content!==html) {$(id).innerHTML=html;$(id).__content=html;}};
  const pad = x=>String(x).padStart(2,'0');
  const limit = (x,lo,hi)=>Math.max(lo,Math.min(x,hi));
  const clone = obj=>JSON.parse(JSON.stringify(obj));
  const pressed = (el,on)=>el.setAttribute('aria-pressed',String(!!on));
  const key='signal-yard.local.1';
  const defaults=()=>({version:1,records:{},game:null,free:null,stormRecords:{},storm:null,lights:false,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches});
  const slots={campaign:'game',free:'free',storm:'storm'};
  let profile=defaults(), canSave=true, preserveSave=false, storageBlocked=false;
  let storedCopy=null, changedElsewhere=false;
  let mode='campaign', index=0, wave=1, seed=0, density=1, sheet, s, selected=0;
  let speed=1, playing=false, forecast=false, snapshots=[], lastTick=0, lastSaved=-1;
  let sound=false, audio, lastToast, wasPlaying=false, modalAction={}, mapStamp='', lastPaint=-1;
  let rescueAlert='';
  const schedule = district=>district==='storm'?storm.shifts:shifts;
  const records = district=>district==='storm'?profile.stormRecords:profile.records;
  function usableRun(slot,district) {
    const state=slot?.s;
    if(slot?.mode!==district || !Array.isArray(state?.trains) ||
      !Y.chars.every(c=>typeof state.switches?.[c]==='boolean') ||
      !Number.isFinite(state.now) || state.now<0 ||
      !['score','onTime','delivered','finished','streak','bestStreak'].every(k=>Number.isInteger(state[k])&&state[k]>=0))return false;
    let expected;
    if(district==='free'){
      if(![0,1,2].includes(slot.density)||!Number.isInteger(slot.wave)||slot.wave<1||!Number.isInteger(slot.seed))return false;
      expected=Y.freeSheet(slot.seed,slot.wave,slot.density);
    }else if(Number.isInteger(slot.index))expected=schedule(district)[slot.index];
    if(!expected?.trains || expected.trains.length!==state.trains.length)return false;
    if(state.finished!==state.trains.filter(t=>t?.result).length)return false;
    return state.trains.every((t,i)=>t && ['id','kind','from','to','at','due'].every(k=>t[k]===expected.trains[i][k]) &&
      [null,'clean','late','wrong'].includes(t.result) && typeof t.hold==='boolean' &&
      (t.actual===null?!t.result:[Y.ports[t.from].straight,Y.ports[t.from].across].includes(t.actual) &&
        [t.entered,t.cleared,t.end].every(Number.isFinite)));
  }
  try {
    try {storedCopy=localStorage.getItem(key);}catch {storageBlocked=true;}
    if(storedCopy!==null){
      const saved=JSON.parse(storedCopy);
      if(saved?.version===1 && saved.records && typeof saved.records==='object'){
        profile={...profile,...saved};
        if(!profile.stormRecords || typeof profile.stormRecords!=='object'){
          profile.stormRecords={};preserveSave=true;
        }
        // A stale or incomplete slot must not take down the other districts.
        // Keep the stored copy untouched if any run cannot be restored.
        for(const [district,field] of Object.entries(slots)){
          if(profile[field]!=null&&!usableRun(profile[field],district)){
            profile[field]=null;preserveSave=true;
          }
        }
      }else preserveSave=true;
    }
  } catch { profile=defaults();preserveSave=true; }
  function save() {
    const slot={mode,index,wave,seed,density,s,selected};
    profile[slots[mode]]=slot;
    profile.last=mode;
    try {
      if(!preserveSave&&!storageBlocked){
        // An older tab must not replace a more recent run on pagehide.
        if(localStorage.getItem(key)!==storedCopy){
          changedElsewhere=true;preserveSave=true;
        }else{
          const current=JSON.stringify(profile);
          if(current!==storedCopy)localStorage.setItem(key,current);
          storedCopy=current;
        }
      }
      canSave=!preserveSave&&!storageBlocked;
    }
    catch { canSave=false; }
    text('saveState',canSave?'Saved on this device':preserveSave?'Save protected · session only':'Storage unavailable · this session only');
  }
  function time(sec) {
    const [h,m]=sheet.start.split(':').map(Number);
    const t=Math.floor(h*3600+m*60+sec);
    return [Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60].map(pad).join(':');
  }
  function ring(type) {
    if(!sound||!audio)return;
    const notes={switch:[380],bell:[659,988],hold:[270,235],late:[220,165],win:[523,659,784,1047],go:[440,660]}[type];
    notes.forEach((f,i)=>{
      const o=audio.createOscillator(), gain=audio.createGain(), start=audio.currentTime+i*.11;
      o.type=type==='switch'?'triangle':'sine';o.frequency.value=f;
      gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.062,start+.009);
      gain.gain.exponentialRampToValueAtTime(.001,start+(type==='switch'?.08:.36));
      o.connect(gain);gain.connect(audio.destination);o.start(start);o.stop(start+.4);
    });
  }
  function toggleSound() {
    try {
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume();
      sound=!sound;
      pressed($('audio'),sound);
      set('audio',icon(sound?'sound':'mute'));
      $('audio').title=sound?'Mute sound':'Turn sound on';
      $('audio').setAttribute('aria-label',$('audio').title);ring('bell');
    }catch{toast('Sound is unavailable in this browser.');}
  }
  function toast(message,warn=false) {
    clearTimeout(lastToast);
    const el=$('toast');el.hidden=false;el.classList.toggle('warn',warn);
    el.textContent=message;
    lastToast=setTimeout(()=>{el.hidden=true;},3000);
  }
  function finished(){return s.finished===s.trains.length;}
  function isFree(){return mode==='free';}
  function isStorm(){return mode==='storm';}
  function load(slot) {
    playing=false;wasPlaying=false;speed=1;forecast=false;snapshots=[];
    mode=slot.mode;index=slot.index??0;wave=slot.wave||1;seed=slot.seed||0;density=slot.density??1;
    sheet=isFree()?Y.freeSheet(seed,wave,density):schedule(mode)[index];
    P=isStorm()?coast:Y.ports;
    s=slot.s||Y.create(sheet);selected=Number.isInteger(slot.selected)?limit(slot.selected,0,s.trains.length-1):0;
    // Keep the timetable authoritative when loading a run saved before storms.
    s.closures=sheet.closures||[];
    lastPaint=-1;lastSaved=-1;mapStamp='';rescueAlert='';$('toast').hidden=true;
    $('modal').close();
    pressed($('campaign'),mode==='campaign');pressed($('free'),isFree());pressed($('storm'),isStorm());
    pressed($('forecast'),false);
    document.body.dataset.theme=sheet.theme;
    document.body.dataset.mode=mode;
    $('yard').classList.remove('blackout','floodlit');
    $('stormWatch').hidden=!isStorm();
    Scene.district(isStorm()?storm.names:null);
    document.body.classList.toggle('reduced',!!profile.reduce);
    text('shiftNumber',isFree()?`Free play · Round ${pad(wave)}`:`${isStorm()?'Breakwater':'Shift'} ${pad(index+1)} / ${pad(schedule(mode).length)}`);
    text('shiftTitle',sheet.title);
    set('dayIcon',icon(sheet.theme==='night'?'moon':'sun'));
    set('flag',icon('flag'));set('switchSheet',icon('down'));set('noteArrow',icon('right'));
    $('services').innerHTML=s.trains.map((t,i)=>`
      <div class="service" id="row${i}">
        <button data-select="${i}" class="select" aria-label="Trace ${t.kind==='rescue'?'rescue ':''}${t.id} from ${P[t.from].name} to ${P[t.to].name}">
          <span class="service-first"><span class="mini"><svg viewBox="-42 -21 84 42" aria-hidden="true"><use href="#loc-${t.kind}"/></svg></span>
          <b>${t.id}</b>${t.kind==='rescue'?'<span class="priority">Rescue</span>':''}<span id="status${i}" class="status"></span></span>
          <span class="journey"><span>${P[t.from].name}</span>${icon('next')}<strong>${P[t.to].name}</strong></span>
          <span class="timing" id="timing${i}"></span>
        </button>
        <button class="hold" data-hold="${i}" id="hold${i}" aria-label="Hold ${t.id}">${icon('pause')}</button>
      </div>`).join('');
    $('services').scrollTop=0;
    $('vehicles').innerHTML=s.trains.map((t,i)=>`<g id="vehicle${i}" data-vehicle="${i}" style="display:none">
        ${isStorm()?`<use id="beam${i}" href="#storm-beam" pointer-events="none"/>`:''}
        <use id="tail${i}" href="#car-${t.kind}"/>
        <use id="engine${i}" href="#loc-${t.kind}"/>
        <g id="tag${i}"><rect x="-45" y="-13" width="90" height="27" rx="8" fill="${t.kind==='rescue'?'#9b361e':'#133f37'}" stroke="#fff4cc" stroke-width="2"/>
          <text y="6" text-anchor="middle" fill="#fff9df" font-size="17" font-weight="800">${t.id} → ${t.to}</text></g></g>`).join('');
    paint();save();
    if(finished())results();
  }
  function move() {
    const counts={A:0,B:0,C:0,D:0};
    s.trains.forEach((t,i)=>{
      const group=$('vehicle'+i);
      if(t.result||s.now<t.at) {group.style.display='none';return;}
      group.style.display='';
      const to=t.actual||Y.route(s,t.from);
      let d;
      if(!t.actual) {
        const pos=Math.min(1,(s.now-t.at)/6);
        d=Math.min(-198+pos*138,-60-counts[t.from]++*169);
      }else if(s.now<t.cleared){
        d=-60+647*(s.now-t.entered)/(t.cleared-t.entered);
      }else{
        d=587+(s.now-t.cleared)*85;
      }
      const pose=Scene.pose(t.from,to,d);
      if(isStorm())$('beam'+i).setAttribute('transform',pose);
      $('engine'+i).setAttribute('transform',pose);
      $('tail'+i).setAttribute('transform',Scene.pose(t.from,to,d-79));
      const p=Scene.point(t.from,to,d);
      const vertical=t.actual&&d>550?-P[to].turn:P[t.from].turn;
      const tagX=p.x-P[t.from].dir*limit((d+150)*.88,0,75)*limit((95-d)/105,0,1);
      $('tag'+i).setAttribute('transform',`translate(${tagX} ${p.y+vertical*44})`);
      $('tag'+i).style.display=d>580?'none':'';
    });
  }
  function drawRoutes(){
    const t=s.trains[selected];
    const stamp=JSON.stringify([selected,t?.actual,!!t?.result,s.switches]);
    if(stamp===mapStamp)return;
    mapStamp=stamp;
    let overlay='';
    if(t&&!t.result) {
      const current=t.actual||Y.route(s,t.from);
      if(current!==t.to)overlay+=Scene.routeLine(t.from,t.to,'#fff6ca',true);
      overlay+=Scene.routeLine(t.from,current,current===t.to?'#ffcd56':'#ff7755');
    }
    $('routes').innerHTML=overlay;
    Y.chars.forEach(c=>{
      const lever=$('lever'+c);
      lever.classList.toggle('turned',s.switches[c]);
      lever.classList.toggle('chosen',!!t&&!t.actual&&t.from===c);
      lever.setAttribute('aria-label',`${c}, ${P[c].name} to ${P[Y.route(s,c)].name}. Toggle switch`);
      pressed(lever,s.switches[c]);
      const point=$('touchPoints').querySelector('[data-point="'+c+'"]');
      point.textContent=c+' → '+Y.route(s,c);
      point.setAttribute('aria-label',lever.getAttribute('aria-label'));
      pressed(point,s.switches[c]);
    });
  }


  function paintWatch() {
    const active=s.closures.filter(c=>c.start<=s.now && s.now<c.end);
    $('yard').classList.toggle('blackout',active.some(c=>c.blackout));
    $('yard').classList.toggle('floodlit',profile.lights);
    const next=s.closures.find(c=>c.start>s.now);
    const count=t=>Math.ceil(t-s.now)+'s';
    const report=active.length?active.map(c=>storm.lineName(c.line)+' closed · '+count(c.end)).join(' / '):
      next?`${storm.lineName(next.line)} ${next.line==='X'?'close':'closes'} in ${count(next.start)}`:'All lines open';
    text('weatherReport',report);
    $('weatherLog').classList.toggle('closed',!!active.length);
    const rescues=s.trains.filter(t=>t.kind==='rescue');
    const missed=rescues.some(t=>t.result&&t.result!=='clean');
    const alert=rescues.find(t=>!t.result&&storm.rescueBlocked(s,t))?.id||'';
    if(alert && alert!==rescueAlert && playing){
      ring('late');toast(`${alert} will miss its deadline · Rewind now`,true);
    }
    rescueAlert=alert;
    $('rescueLog').classList.toggle('missed',missed||!!alert);
    text('rescueLog',alert?`${alert} at risk`:`Rescue ${rescues.filter(t=>t.result==='clean').length}/${rescues.length}${missed?' !':''}`);
    pressed($('lamps'),profile.lights);
    window.BreakwaterWeather({now:s.now,closures:s.closures,lights:profile.lights,reduced:profile.reduce});
  }
  function paint() {
    move();drawRoutes();
    if(isStorm())paintWatch();
    const predictions=forecast?Y.forecast(s):null;
    let risk=0, wait=0, nextRisk='', completed=0;
    for(const c of Y.chars) {
      const t=s.trains.find(t=>!t.actual&&t.from===c&&s.now>=t.at);
      const busy=t&&Y.blocker(s,t,Y.route(s,t.from));
      const closed=Y.closure(s,c,Y.route(s,c));
      $('signal'+c).setAttribute('fill',t?.hold||closed?'#ff6850':busy?'#ffbc47':'#91df8b');
    }
    s.trains.forEach((t,i)=>{
      const state=Y.phase(s,t), f=predictions?.[i];
      const row=$('row'+i), btn=$('hold'+i), mismatch=(t.actual||Y.route(s,t.from))!==t.to;
      const intro=Math.ceil(t.at-s.now), left=Math.ceil(t.due-s.now);
      const block=state==='waiting'&&Y.blocker(s,t,Y.route(s,t.from));
      let label, description='', tone='';
      if(t.result) {
        completed++;
        label=t.result==='wrong'?'Misrouted':t.result==='clean'?'On time':'Late';
        tone=t.result==='clean'?'good':'bad';
        description=`${P[t.actual].name} · ${time(t.end)} · +${t.gain}`;
      }else{
        if(state==='queued')label=`In ${intro}s`;
        if(state==='held'||t.hold){label='Held';tone='bad';}
        else if(state==='approach'){
          label=mismatch?'Wrong track':`Switch in ${Math.max(1,Math.ceil(t.at+6-s.now))}s`;tone=mismatch?'bad':'good';
        }else if(state==='waiting'){
          label=block?.closure?`Opens in ${Math.ceil(block.closure.end-s.now)}s`:block?`Behind ${block.id}`:'Ready';tone='warn';
        }
        else if(t.actual){label=mismatch?'Off route':state==='exit'?'Leaving':'En route';tone=mismatch?'bad':'good';}
        description=`${t.from} → ${t.to}  ·  Due ${time(t.due)}`;
        if(t.id===rescueAlert){
          label='Rescue at risk';tone='bad';
        }else if(t.kind==='rescue'&&!t.actual){
          description+=` · ${Math.max(0,Math.ceil(storm.enterBy(t)-s.now))}s left to enter`;
        }
        if(left<0) { description+=` · ${-left}s late`; tone='bad'; }
        if(f) {
          if(!f.actual){
            description=t.hold?'Held at signal':'Behind a held train';wait++;
            if(t.kind==='rescue'){risk++;tone='bad';if(!nextRisk)nextRisk=t.id;}
          }
          else if(f.actual!==t.to){description=`Switch ${t.from} leads to ${P[f.actual].name}`;risk++; tone='bad';}
          else if(f.end>t.due){description=`${Math.ceil(f.end-t.due)}s late${f.firstBlock?' behind '+f.firstBlock:''} · ETA ${time(f.end)}`; risk++;tone='bad';}
          else if(f.firstBlock){description=`Wait for ${f.firstBlock} · ETA ${time(f.end)}`;wait++;}
          else description=`Clear · ETA ${time(f.end)}`;
          if(!nextRisk&&tone==='bad'&&f.actual)nextRisk=t.id;
        }
      }
      row.className='service '+(t.kind==='rescue'?'rescue ':'')+(t.result?'past ':'')+(selected===i?'selected ':'')+tone;
      row.style.order=t.result?String(i+100):String(i);
      pressed(row.querySelector('.select'),selected===i);
      text('status'+i,label);text('timing'+i,description);
      btn.hidden=!!t.actual;
      btn.title=`${t.hold?'Release':'Hold'} ${t.id} at ${P[t.from].name}`;
      btn.setAttribute('aria-label',btn.title);pressed(btn,t.hold);
      set(btn.id,icon(t.hold?'play':'pause'));
    });
    text('done',`${completed} / ${s.trains.length}`);
    text('target',`${s.onTime} / ${sheet.target||s.trains.length}`);
    const count=sheet.target||s.trains.length;
    set('pips',Array.from({length:count},(_,i)=>`<i class="${i<s.onTime?'full':''}"></i>`).join(''));
    text('score',s.score.toLocaleString('en-US'));
    text('clock',time(s.now));
    text('clockLabel',playing?'Yard time':s.now>0?'Paused':'Yard time');
    set('play',icon(playing?'pause':'play')+(playing?'Pause':finished()?'Results':s.now>0?'Resume':isFree()?'Start round':'Start shift'));
    $('back').disabled=!snapshots.length;
    document.querySelectorAll('[data-speed]').forEach(b=>pressed(b,+b.dataset.speed===speed));
    const t=s.trains[selected];
    let title='Dispatch tip', note=sheet.tip, warning=false;
    if(!s.now&&index===0&&mode==='campaign'&&!s.switches.B)note='Leave A straight for L01. Tap B to send the next train across to Seaford.';
    if(t&&!t.actual&&(s.now>0||selected!==0||s.switches[t.from])){
      const to=Y.route(s,t.from), wrong=to!==t.to;
      warning=wrong;
      title=t.hold?`${t.id} is on hold`:wrong?`Check switch ${t.from}`:`${t.id} · Route set`;
      note=wrong?`Tap ${t.from} to send ${t.id} to ${P[t.to].name}. It currently leads to ${P[to].name}.`:t.hold?
        `Release ${t.id} from its timetable row when the line is clear.`:`${P[t.from].name} to ${P[t.to].name}. ${Y.crossing(t.from,to)?'Both lines must clear.':'The other straight can run alongside.'}`;
    }else if(t?.actual&&t.actual!==t.to){
      warning=true;title=`${t.id} took the wrong line`;note='Rewind to change the switch before the train enters.';
    }else if(t?.actual&&!t.result){title=`${t.id} is committed`;note=`Due at ${P[t.to].name} by ${time(t.due)}. You can now set ${t.from} for the next departure.`;}
    if(isStorm()&&t&&!t.actual&&!t.hold&&Y.route(s,t.from)===t.to){
      const c=Y.closure(s,t.from,t.to);
      if(c){
        title=`${storm.lineName(c.line)} closed · ${c.reason}`;
        note=`${t.id} waits automatically until ${time(c.end)}. Keep ${t.from} set for ${P[t.to].name}.`;
      }else if(t.kind==='rescue'){
        title=`${t.id} · Rescue priority`;
        note=`Enter by ${time(storm.enterBy(t))} to reach ${P[t.to].name} on time. Hold conflicting traffic until ${t.id} enters.`;
      }
    }
    text('noteTitle',title);text('hint',note);set('noteIcon',icon(warning?'warn':'tip'));$('note').classList.toggle('caution',warning);
    $('prediction').hidden=!forecast;
    if(forecast) {
      $('prediction').classList.toggle('risk',risk>0);
      set('prediction',`<strong>${risk?`${risk} at risk · Check ${nextRisk}`:'No missed arrivals forecast'}</strong><span>${wait} waiting · Current switches and holds</span>`);
    }
  }
  function toggleLever(c) {
    if(finished())return;
    s.switches[c]=!s.switches[c];ring('switch');
    const i=s.trains.findIndex(t=>t.from===c&&!t.actual);
    if(i>=0)select(i);else toast(`${c} → ${P[Y.route(s,c)].name}`);
    paint();save();
  }
  function select(i) {
    selected=i;paint();
    const row=$('row'+i), list=$('services');
    const diff=row.getBoundingClientRect().top-list.getBoundingClientRect().top;
    if(diff<0||diff+row.offsetHeight>list.clientHeight)list.scrollTop+=diff;
  }
  function hold(i) {
    const t=s.trains[i];
    if(!t||t.actual)return;
    t.hold=!t.hold;ring(t.hold?'hold':'switch');select(i);save();
  }
  function dispatch(type,t) {
    if(type==='enter') {
      if(t.actual!==t.to){ring('late');toast(`${t.id} took the wrong line · Rewind to retry`,true);}
      if(s.trains[selected]===t&&t.actual===t.to){
        const next=s.trains.findIndex(x=>!x.actual);
        if(next>=0)selected=next;
      }
    } else {
      if(t.result==='clean'){ring('bell');toast(`${t.id} · On time  +${t.gain}${s.streak>=3?'  ·  '+s.streak+' in a row':''}`);}
      else{ring('late');toast(`${t.id} · ${t.result==='late'?'Late arrival  +50':'Wrong destination'}`,true);}
      if(s.trains[selected]===t)selected=Math.max(0,s.trains.findIndex(x=>!x.result));
    }
  }
  function record() {
    if(isFree()) {
      profile.high=Math.max(profile.high||0,s.score);
    }else{
      const book=records(mode),stars=Y.stars(s,sheet), prev=book[index]||{};
      book[index]={stars:Math.max(prev.stars||0,stars),best:Math.max(prev.best||0,s.score)};
    }
  }
  let frame=0;
  function loop(now) {
    if(!playing)return;
    const dt=limit((now-lastTick)*.001,0,.25)*speed;
    lastTick=now;
    if(!snapshots.length||s.now-snapshots[snapshots.length-1].now>=.5){
      snapshots.push(clone(s));
      if(snapshots.length>20)snapshots.shift();
    }
    const prev=selected, completed=s.finished;
    Y.advance(s,dt,dispatch);
    if(finished()){
      playing=false;record();paint();save();results();return;
    }
    if(prev!==selected||s.finished!==completed){select(selected);}
    else if(now-lastPaint>180){paint();lastPaint=now;}
    else {
      move();
      if(isStorm()&&!profile.reduce)window.BreakwaterWeather.move(s.now);
    }
    if(s.now-lastSaved>=2){save();lastSaved=s.now;}
    frame=requestAnimationFrame(loop);
  }
  function run(yes) {
    if(finished()){results();return;}
    cancelAnimationFrame(frame);
    playing=yes;paint();
    if(playing){
      lastTick=performance.now();frame=requestAnimationFrame(loop);
    }else save();
  }
  function rewind() {
    if(!snapshots.length)return;
    playing=false;
    const target=Math.max(0,s.now-8);
    let at=snapshots.findIndex(x=>x.now>=target);
    if(at<0)at=0;
    s=snapshots[at]; snapshots.length=at; lastSaved=-1;
    selected=Math.max(0,s.trains.findIndex(t=>!t.actual));
    wasPlaying=false;$('modal').close();select(selected);save();toast('Rewound · Set your switches and resume');
  }
  function preview() { forecast=!forecast;pressed($('forecast'),forecast);paint(); }
  function newGame() {load({mode,index,density,seed,wave});}
  function popup(title,body,actions={},kicker='Signal Yard') {
    if(!$('modal').open){
      wasPlaying=playing;
      if(playing)run(false);
      $('modal').showModal();
    }
    modalAction=actions;
    $('paper').innerHTML=`<button class="dismiss plain square" data-act="dismiss" aria-label="Close">${icon('close')}</button><div class="eyebrow">${kicker}</div><h2 id="modalHeading">${title}</h2>${body}`;
    $('modal').scrollTop=0;
    $('paper').querySelector('[autofocus], .primary, .dismiss')?.focus({preventScroll:true});
  }
  function dismiss() {
    $('modal').close();
    if(wasPlaying&&!finished())run(true);
    wasPlaying=false;
  }
  const action=(id,label,primary=false)=>`<button class="action ${primary?'primary':''}" data-act="${id}">${label}</button>`;
  function confirmRestart(){
    popup('Restart this shift?',`<p>Return to ${sheet.start} with clear tracks. This run will be replaced. Your best scores and earned stars stay.</p><div class="actions">${action('cancel','Cancel')}${action('again','Restart',true)}</div>`,{cancel:dismiss,again:newGame});
  }
  const starsHTML = num=>`<span class="stars">${[1,2,3].map(i=>`<i class="${num>=i?'lit':''}">${icon('star')}</i>`).join('')}</span>`;
  function selectShift(district='campaign'){
    const coastal=district==='storm',tables=schedule(district),book=records(district);
    const slot=profile[slots[district]], saved=slot?.s;
    const underway=saved&&saved.finished<saved.trains.length&&
      (saved.now>0||saved.trains.some(t=>t.hold)||Object.values(saved.switches).some(Boolean));
    const actions={album:()=>album(district)};
    const list=tables.map((ss,i)=>{
      const r=book[i], unlocked=!i||book[i-1]?.stars;
      const returning=underway&&slot.index===i;
      actions['s'+i]=()=>{
        if(returning){
          if(district===mode&&index===i)dismiss();
          else load(slot);
        }else if(underway)
          popup('Switch timetables?',`<p>Starting ${ss.title} replaces your current ${coastal?'Breakwater':'campaign'} run. Earned stars and scores stay.</p><div class="actions">${action('cancel','Back')}${action('start','Start shift',true)}</div>`,{cancel:()=>selectShift(district),start:()=>load({mode:district,index:i})});
        else load({mode:district,index:i});
      };
      return `<button class="shift-tile" ${unlocked?'':'disabled'} data-act="s${i}"><span class="micro">${pad(i+1)} · ${ss.start}</span><b>${ss.title}</b><small>${returning?'Resume':ss.trains.length+' trains'} ${r?.best?' · '+r.best+' pts':''}</small>${unlocked?starsHTML(r?.stars||0):icon('lock')}</button>`;
    }).join('');
    const intro=coastal?'Waves close the tracks in both directions. Trains at a red signal wait automatically. Meet the target and get every rescue train home on time. Your other runs are saved separately.':'Meet the on-time target to unlock each new timetable.';
    const current=underway?slot.index:Math.max(0,tables.findIndex((_,i)=>!book[i]?.stars));
    const shortcut=coastal&&(!isStorm()||underway)?action('s'+current,underway?'Resume watch':'Open '+tables[current].title,true):'';
    popup(coastal?'Breakwater district':'Choose a shift',`<p>${intro}</p><div class="grid">${list}</div><div class="actions">${action('album','Postcard album')}${shortcut||action('dismiss','Back to yard',true)}</div>`,actions,coastal?'Storm timetable':'Campaign');
  }
  function freeMenu(){
    const buttons=['Scenic','Commuter','Rush hour'].map((name,i)=>`<button class="line-choice" data-act="free${i}"><span><b>${name}</b><small>${['Long gaps and forgiving deadlines','Mixed traffic and short connections','Tight deadlines and overlapping arrivals'][i]}</small></span>${icon('right')}</button>`).join('');
    const actions={resume:()=>load(profile.free)};
    [0,1,2].forEach(i=>{actions['free'+i]=()=>{
      const start=()=>load({mode:'free',density:i,wave:1,seed:Math.floor(Math.random()*4294967295)});
      if(profile.free?.s?.now>0&&!profile.free.s.trains.every(t=>t.result))
        popup('New free play run?',`<p>This replaces your current free play round. Campaign progress is saved separately.</p><div class="actions">${action('back','Back')}${action('start','New run',true)}</div>`,{back:freeMenu,start});
      else start();
    };});
    popup('Free play',`<p>Choose the traffic. Play endlessly across changing skies with a fresh timetable every round.</p>${buttons}<div class="actions">${profile.free?action('resume','Continue free play',true):''}${action('dismiss','Back')}</div>`,actions,`Best round · ${profile.high||0} pts`);
  }


  const cardsFor=district=>district==='storm'?window.BREAKWATER_CARDS:window.YARD_CARDS;
  function souvenir(i,district=mode) {
    const card=cardsFor(district)?.[i];
    return card?`<figure class="postcard">${card.art}<figcaption><b>${card.title}</b><span>${card.caption}</span></figcaption></figure>`:'';
  }
  function album(district='campaign'){
    const actions={back:()=>selectShift(district)};
    const cards=schedule(district).map((ss,i)=>{
      const collected=records(district)[i]?.stars, card=cardsFor(district)?.[i];
      actions['card'+i]=()=>popup(card.title,`${souvenir(i,district)}<div class="actions">${action('album','All postcards',true)}</div>`,{album:()=>album(district)},`Shift ${pad(i+1)} · ${ss.title}`);
      return `<button class="card-tile" ${collected&&card?'':'disabled'} data-act="card${i}">${collected&&card?card.art:icon('lock')}<b>${collected&&card?card.title:ss.title}</b></button>`;
    }).join('');
    popup('Postcard album',`<div class="grid">${cards}</div><div class="actions">${action('back','All shifts')}${action('dismiss','Back to yard',true)}</div>`,actions,district==='storm'?'Breakwater souvenirs':'Campaign souvenirs');
  }
  function results(){
    const stars=Y.stars(s,sheet);
    const tables=schedule(mode), finale=!isFree()&&index===tables.length-1&&stars;
    const missed=s.trains.filter(t=>t.kind==='rescue'&&t.result!=='clean').map(t=>t.id);
    const title=isFree()?'Round complete':!stars?'Try this shift again':finale?(isStorm()?'Safe in harbour':'Last train home'):stars===3?'Perfect dispatch!':'Shift complete';
    let copy;
    if(isFree())copy=`Your best free play round is ${profile.high} points. The next timetable is ready.`;
    else if(missed.length)copy=`Rescue deadline missed · ${missed.join(', ')}. Get every rescue train to its destination on time and meet the target of ${sheet.target}.`;
    else if(!stars)copy=`You needed ${sheet.target} on time. Try a different order or rewind the last few seconds.`;
    else if(finale)copy=isStorm()?'The last rescue crew is ashore. Every watch at Breakwater is complete.':'The last mail is aboard. All eight shifts are complete. Revisit any timetable to collect the remaining stars.';
    else copy=`${stars===3?'Every service made its connection.':isStorm()?'All rescue crews arrived on time.':'You met the target.'} ${tables[index+1].title} is unlocked.`;
    const next=()=>isFree()?load({mode:'free',seed,wave:wave+1,density}):finale?album(mode):load({mode,index:index+1});
    popup(title,`<div class="result-strip">${!isFree()?starsHTML(stars):''}<b>${s.onTime}/${s.trains.length} on time</b><b>${s.score} pts</b></div>
      <p>${copy}</p>${!isFree()&&stars?souvenir(index):''}
      <div class="actions">${action('log','Arrivals')}${snapshots.length&&!stars?action('undo','Rewind'):''}${action('again','Replay',!stars)}${stars||isFree()?action('next',finale?'See album':isFree()?'Next round':'Next shift',true):''}</div>`,
      {again:newGame,undo:rewind,log:arrivals,next},sheet.title);
    if(stars||isFree())ring('win');
  }
  function arrivals() {
    const rows=s.trains.map(t=>`<div class="log-row"><strong>${t.id}</strong><span>${t.from} → ${t.actual||t.to}</span><span>${t.result?time(t.end):'Due '+time(t.due)}</span><b>${t.result?({clean:'On time',wrong:'Wrong line',late:'Late'})[t.result]:'Pending'}</b></div>`).join('');
    popup('Arrivals',`<p>${s.delivered} delivered · ${s.onTime} on time · Best streak ${s.bestStreak}</p>${rows}<div class="actions">${action('back',finished()?'Results':'Back to yard',true)}</div>`,{back:finished()?results:dismiss},sheet.title);
  }
  function watchLog() {
    const notices=s.closures.map(c=>{
      const state=s.now>=c.end?'Cleared':s.now>=c.start?'Closed':'Due';
      return `<div class="notice"><div><strong>${storm.lineName(c.line)}</strong> · ${c.reason}</div><div><span>${time(c.start)} – ${time(c.end)}</span><b>${state}</b></div></div>`;
    }).join('');
    const rescue=s.trains.filter(t=>t.kind==='rescue').map(t=>{
      const state=t.result?({clean:'On time',wrong:'Wrong line',late:'Late'})[t.result]:t.hold?'Held':t.actual?'En route':'';
      return `<button class="line-choice" data-act="${t.id}"><span><b>${t.id} · ${P[t.from].name} → ${P[t.to].name}${state?' · '+state:''}</b><small>Appears ${time(t.at)} · Enter by ${time(storm.enterBy(t))} · Due ${time(t.due)}</small></span>${icon('right')}</button>`;
    }).join('');
    const actions={notes};
    s.trains.forEach((t,i)=>{if(t.kind==='rescue')actions[t.id]=()=>{dismiss();select(i);save();};});
    popup('Storm notices',`<p>Closed tracks stop new entries in both directions. Trains already past the signal finish safely. Keep the correct route set while waiting.</p>
      ${notices}<h3>Rescue runs</h3><p>Meet every rescue deadline to pass. Select a crew to trace its route.</p>${rescue}
      <div class="actions">${action('notes','Dispatch plans')}${action('dismiss','Back to yard',true)}</div>`,actions,`Breakwater · ${time(s.now)}`);
  }
  function toggleLights(){
    if(!isStorm())return;
    profile.lights=!profile.lights;ring('switch');paintWatch();save();
  }
  function notes(){
    popup(sheet.title,`<p>${sheet.briefing}</p><p><strong>${sheet.target?'Deliver '+sheet.target+' of '+s.trains.length+' trains on time.':'Try to deliver every train on time.'} ${isStorm()?'Every rescue must be on time.':''}</strong> ${sheet.tip}</p>${sheet.plans.map((p,i)=>`<details><summary>Reveal plan ${i+1}</summary><p>${p}</p></details>`).join('')}<div class="actions">${isStorm()?action('watchLog','Storm notices'):''}${action('guide','How to play')}${action('dismiss','Back to yard',true)}</div>`,{guide,watchLog},sheet.subtitle);
  }
  function guide(){
    popup('How to play',`<p>Get the scheduled trains to their destinations by the time shown. Set switches while paused, then start the clock.</p>
      <ol class="guide"><li><b>Trace a service.</b> Select a timetable row. Gold shows a correct route. Red shows a wrong turn, with the requested route dashed.</li>
      <li><b>Set the departure switch.</b> Tap A, B, C or D to go straight or cross. You have six seconds from the train’s appearance. The far switch is automatic.</li>
      <li><b>Choose who goes first.</b> Tap ${icon('pause')} beside a service to hold it at the signal. Tap ${icon('play')} there to release it. Opposing trains and crossings wait for clear track. Both straight lines can run together.</li>
      <li><b>Watch the clock.</b> A straight run takes 22 seconds. A crossing takes 24. Forecast simulates the current switches and holds. Rewind to correct a mistake.</li></ol>
      ${isStorm()?'<p><b>Breakwater.</b> Get every orange rescue train home on time for 100 extra points each and meet the on-time target. Tap the weather strip for all closures and rescue deadlines. Lines close to new entries in both directions. Set the correct switch and the train will wait. Use Lights for better visibility at no cost.</p>':''}
      <details><summary>Scoring and medals</summary><p>Earn 150 for an on-time delivery, plus 10 per consecutive arrival up to 50 extra. Late earns 50. A wrong destination earns zero. Reach the target${isStorm()?' and meet every rescue deadline':''} for one star, also deliver every train for two, or make every deadline for three.</p></details>
      <div class="actions">${action('keys','Shortcuts')}${action('notes','Shift briefing')}${action('dismiss','Got it',true)}</div>`,{keys:shortcuts,notes},'Dispatcher’s handbook');
  }
  function shortcuts(){
    popup('Shortcuts',[
      ['Space','Start, pause or resume'],['A B C D','Toggle a switch'],['↑ ↓','Trace previous or next service'],['H','Hold or release selected train'],['1 2 4','Set speed'],['F','Toggle forecast'],...(isStorm()?[['L','Toggle floodlights'],['W','Storm notices']]:[]),['Z','Rewind eight seconds'],['R','Restart shift'],['M','Toggle sound'],['?','Handbook'],['Esc','Close a panel or leave expanded view']
    ].map(([k,v])=>`<div class="shortcut"><kbd>${k}</kbd><span>${v}</span></div>`).join('')+`<div class="actions">${action('dismiss','Back to yard',true)}</div>`,{},'Keyboard controls');
  }
  const extensions=[
    ['lab1','Shunting Shed','Rearrange wagons to build the requested train.'],
    ['lab2','Summit Run','Tend a steam engine and keep your cargo safe on a mountain climb.'],
    ['lab3','Semaphore Sprint','Match signals before the approaching trains pass.'],
    ['postal','Mail Car','Balance two wagons and cushion fragile parcels.'],
    ['tickets','Ticket Punch','Match a punch pattern by toggling adjacent holes.'],
    ['lab4','Track Workshop','Build a railway from tiles and test-drive your train.'],
    ['match','Lost Property','Find matching pairs of objects left at the station.']
  ];
  function sideTrips(){
    save();
    const links=extensions.map(([slug,title,note])=>`<a href="extras/${slug}/index.html" class="line-choice" ${canSave?'':'target="_blank" rel="noopener"'}><span><b>${title}</b><small>${note}</small></span>${icon('right')}</a>`).join('');
    popup('Side trips',`<p>Leave the dispatch desk for a different railway challenge. ${canSave?'Your shift will be saved and paused.':'Keep this tab open to retain your shift.'}</p>${links}<div class="actions">${action('dismiss','Back to yard',true)}</div>`,{},'Signal Yard');
  }
  function settings(){
    const storage=canSave?'Progress saves automatically in this browser on this device.':changedElsewhere?
      'Another tab changed the save. This tab will keep its own progress only until it closes. Reopen the game to use the newer save.':preserveSave?
      'The previous save could not be read in full. It will stay untouched. New progress lasts until this page is closed.':
      'Storage is unavailable here. Progress lasts until this page is closed.';
    popup('Settings',`<p>${storage} Sound starts muted each visit.</p>
    <button class="line-choice" data-act="reduce">Reduce motion <b>${profile.reduce?'On':'Off'}</b></button>
    <button class="line-choice" data-act="album">Campaign postcards ${icon('right')}</button>
    <button class="line-choice" data-act="coast">Breakwater postcards ${icon('right')}</button>
    ${preserveSave?'':`<button class="line-choice danger" data-act="reset">Reset saved progress ${icon('right')}</button>`}
    <div class="actions">${action('dismiss','Back to yard',true)}</div>`,
    {album,coast:()=>album('storm'),reduce:()=>{profile.reduce=!profile.reduce;document.body.classList.toggle('reduced',profile.reduce);if(isStorm())paintWatch();save();settings();},
      reset:()=>popup('Erase all progress?',`<p>This clears campaign and Breakwater shifts, postcards, stars, scores and the current free play round. It cannot be undone.</p><div class="actions">${action('cancel','Cancel')}${action('erase','Erase progress',true)}</div>`,{cancel:settings,erase:()=>{profile=defaults();load({mode:'campaign',index:0});}})});
  }
  function expand() {
    const wide=document.body.classList.toggle('wide');
    set('expand',icon(wide?'shrink':'expand'));
    $('expand').title=wide?'Restore the yard':'Expand the yard';
    $('expand').setAttribute('aria-label',$('expand').title);
  }
  $('modal').addEventListener('cancel',e=>{e.preventDefault();dismiss();});
  $('modal').onclick=e=>{
    const button=e.target.closest('[data-act]');
    if(!button){if(e.target===$('modal'))dismiss();return;}
    const a=button.dataset.act;
    if(a==='dismiss')dismiss();else modalAction[a]?.();
  };
  $('yard').onclick=e=>{
    const lever=e.target.closest('[data-lever]'), train=e.target.closest('[data-vehicle]');
    if(lever)toggleLever(lever.dataset.lever);
    else if(train)select(+train.dataset.vehicle);
  };
  $('services').onclick=e=>{
    const pick=e.target.closest('[data-select]'), stop=e.target.closest('[data-hold]');
    if(pick)select(+pick.dataset.select);
    if(stop)hold(+stop.dataset.hold);
  };
  $('touchPoints').onclick=e=>{if(e.target.dataset.point)toggleLever(e.target.dataset.point);};
  const handlers={campaign:()=>selectShift(),storm:()=>selectShift('storm'),free:freeMenu,shift:()=>isFree()?freeMenu():selectShift(mode),audio:toggleSound,settings,
    lamps:toggleLights,weatherLog:watchLog,rescueLog:watchLog,
    guide,excursions:sideTrips,keys:shortcuts,showLog:arrivals,note:notes,play:()=>run(!playing),back:rewind,restart:confirmRestart,forecast:preview,expand};
  Object.entries(handlers).forEach(([id,fn])=>{$(id).onclick=fn;});
  document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>{speed=+b.dataset.speed;paint();});
  document.addEventListener('keydown',e=>{
    if($('modal').open||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    const k=e.key.toLowerCase(), c=k.toUpperCase();
    if(e.target.dataset.lever&&k==='enter'){toggleLever(e.target.dataset.lever);e.preventDefault();return;}
    if(Y.chars.includes(c))toggleLever(c);
    else if(['1','2','4'].includes(k)){speed=Number(k);paint();}
    else if(k===' ')run(!playing);
    else if(k==='h')hold(selected);
    else if(k==='z')rewind();
    else if(k==='r')confirmRestart();
    else if(k==='f')preview();
    else if(k==='l'&&isStorm())toggleLights();
    else if(k==='w'&&isStorm())watchLog();
    else if(k==='m')toggleSound();
    else if(k==='?')guide();
    else if(k==='escape'&&document.body.classList.contains('wide'))expand();
    else if(k==='arrowup'||k==='arrowdown')select((selected+(k==='arrowup'?-1:1)+s.trains.length)%s.trains.length);
    else return;
    e.preventDefault();
  });
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){wasPlaying=false;if(playing)run(false);}
  });
  window.addEventListener('pagehide',()=>{if(s)save();});
  Scene.render();
  const slot=profile.last==='storm'?profile.storm:profile.last==='free'?profile.free:profile.game;
  load(slot||profile.game||profile.storm||profile.free||{mode:'campaign',index:0});

})();


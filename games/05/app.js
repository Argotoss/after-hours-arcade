(function(){
  'use strict';
  const U=Universe, S=Stories, Store=SurveyStore;
  const $=id=>document.getElementById(id);
  const fmt=n=>Math.round(n).toLocaleString('en-US');
  const pad=(n,len=2)=>String(n).padStart(len,'0');
  const units=n=>n>=U.GY?(n/U.GY).toFixed(3)+' Gyr':n>=U.MY?Number((n/U.MY).toFixed(3))+' Myr':n>=1000?Number((n/1000).toFixed(2))+' kyr':n+' yr';
  const action=(key,label,klass='secondary',value='',extra='')=>'<button class="'+klass+'" data-action="'+key+'" data-value="'+value+'" '+extra+'>'+label+'</button>';
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  let data=Store.load()||Store.defaults();
  let model,baseline,view,archived=[],traces=[],playing=false,playFrame=0,lastTick=0,residue=0;
  let dossierKey='',objectiveKey='',lastCall='',toastTimer,autoTimer;
  let sound=false,storageOK=true;
  const atlas=Atlas.create({select:id=>select(id),observer:()=>panels.open('sight')});
  const isCase=()=>data.mode==='case';
  const inContact=()=>data.mode==='contact';
  let relay=null;
  const layers=()=>inContact()?view.muted:data.muted;
  const solution=()=>U.verdict(U.tally(model,U.EPOCH,true));
  const mask=()=>isCase()&&!view.solved;
  const system=()=>model.stars[view.selected];
  const stage=(s=system())=>U.stateAt(s,view.now,view.received);
  function save(immediate=false) {
    clearTimeout(autoTimer);
    const write=()=>{
      storageOK=Store.save(data);
      $('saves').classList.toggle('save-unsynced',!storageOK);
      $('saves').title=storageOK?'Save and restore':'Automatic saving paused · Open for recovery and export';
      $('saves').setAttribute('aria-label',$('saves').title);
    };
    if(immediate)write();else autoTimer=setTimeout(write,220);
  }
  function toast(msg) {
    clearTimeout(toastTimer);
    $('toast').textContent=msg;$('toast').hidden=false;
    toastTimer=setTimeout(()=>{$('toast').hidden=true;},3200);
  }
  function load(next=data,resetCamera=false){
    pause();data=next;
    view=isCase()?data.cases[data.caseId]:data[data.mode];
    const c=isCase()?U.CASES[data.caseId]:inContact()?Chorus.config:view;
    model=U.build(c.seed,c.params);
    baseline=U.tally(model,U.EPOCH,true);
    dossierKey=objectiveKey=lastCall='';
    if(resetCamera)atlas.fit();
    render();save(true);
  }
  function audioRefresh() {
    if(!sound)return;
    const s=system(),mind=relay&&view.now>=Chorus.start&&(Chorus.keyAt(s.id)||(s.id===1?'kiln':null));
    const round=relay?.nodes?.[mind]?.visible.length||0;
    const key=[s.id,s.texture,stage(),mind,round].join('/');
    if(lastCall!==key){
      window.RadioAudio?.listen({id:s.id,texture:s.texture,delay:s.delay,stage:stage(),mind,round});lastCall=key;
    }
  }
  function cue(name,val){if(sound)window.RadioAudio?.cue(name,val);}
  async function toggleSound() {
    if(sound){sound=false;window.RadioAudio?.disable();}
    else {
      const ok=await window.RadioAudio?.enable();
      if(!ok){toast('Audio is unavailable in this browser. All clues have a visual reading.');return;}
      sound=true;lastCall='';cue('select');audioRefresh();
    }
    $('sound').innerHTML=icon(sound?'sound':'mute');
    $('sound').title='Turn sound '+(sound?'off':'on');
    $('sound').setAttribute('aria-label',$('sound').title);
    $('sound').setAttribute('aria-pressed',String(sound));
    if(!$('dialog').open)toast(sound?'Sound on · Listen to broadcasting worlds':'Sound off');
  }
  function drawWave(s,active,encoded) {
    const canvas=$('signature');
    if(!canvas)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=w*dpr;canvas.height=h*dpr;
    const g=canvas.getContext('2d');g.scale(dpr,dpr);
    const mind=relay&&view.now>=Chorus.start&&Chorus.keyAt(s.id);
    if(mind&&MindPorts[mind]){Contact.draw(g,w,h,relay.nodes[mind]);return;}
    if(relay&&view.now>=Chorus.start&&s.id===1){KilnDesk.draw(g,w,h,relay.chamber);return;}
    const courier=relay?.couriers.find(c=>c.target.id===s.id);
    if(courier&&courier.accepted&&!courier.expired){
      Contact.draw(g,w,h,relay.nodes[courier.key]);return;
    }
    const rng=U.random(s.texture+'/signal');
    const ink=encoded?'#ffcd85':active?'#8eeecc':'#92abcb';
    g.lineWidth=1;g.strokeStyle=ink+'30';
    for(let i=0;i<5;i++){
      const y=Math.round(h*.5)+.5+(i-2)*Math.floor(h*.22);
      g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();
    }
    g.strokeStyle=ink+'1a';
    for(let x=0;x<w;x+=w/12){g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();}
    const mid=h/2,count=Math.floor(w/2.95);
    const peaks=[.18,.34,.55,.72,.84].map((p,i)=>[p+(rng()-.5)*.11,.018+rng()*.048,[.43,.93,.56,.82,.39][i]]);
    g.strokeStyle=ink;g.lineCap='round';g.lineWidth=1.38;
    for(let i=0;i<count;i++){
      const f=i/count,x=f*w+1.5;
      const envelope=peaks.reduce((sum,[p,d,a])=>sum+a*Math.exp(-(((f-p)/d)**2)),.065);
      const height=h*.49*envelope*(.28+.86*rng())*(active||encoded?1:.22);
      g.globalAlpha=.6+rng()*.4;g.beginPath();
      g.moveTo(x,mid-height*(.75+.46*rng()));g.lineTo(x,mid+height*(.73+.47*rng()));g.stroke();
    }
  }
  function eventsAt(s){
    const t=view.now-(view.received?s.delay:0);
    return s.events.filter(e=>e.at<=t).map(e=>{
      const hidden=mask()&&['veil','window'].includes(e.kind);
      return {...e,kind:hidden?'quiet':e.kind,peer:e.other===undefined?null:model.stars[e.other].name};
    });
  }
  function findCulture(s,events=eventsAt(s)){
    const {id,name,civ,type,texture}=s;
    return Cultures.read({id,name,civ,type,texture,stage:stage(s),events,masked:mask()});
  }
  function inspector(){
    const s=system(), state=stage(s), n=s.id;
    const read=archived.includes(n),found=traces.includes(n), encoded=found&&!read;
    const events=eventsAt(s);
    const key=[relay?.stamp,n===1&&relay?.chamber.id,model.seed,n,state,events.length,found,read,view.received,view.solved,data.mode,data.caseId].join('|');
    if(key===dossierKey)return;
    dossierKey=key;
    const signal=state==='active',before=state==='unformed';
    const story=found?S.traces[data.caseId][n]:null;
    const special=Contact.dossier(app,relay,s,signal);
    const lit=special?special.lit:signal;
    const status=special?special.status:encoded?'Trace found':read&&found?'Decoded':Atlas.statusNames[state];
    const cls=encoded?'trace':read&&found?'read':lit?'active':'';
    const glyph=encoded?'trace':read&&found?'check':lit?(special?.icon||'radio'):null;
    const label=special?special.label:encoded?'Encoded trace':read&&found?'Recovered trace':signal?'Live carrier':
      state==='ruins'?'Extinct source':state==='quiet'?'Carrier silent':state==='outpost'?'Settlement':
      state==='life'?'Biosignature':state==='minds'?'Toolmaking':before?'Awaiting light':'Surface scan';
    const frequency=(1.42+(s.id*17%29)*.08).toFixed(2);
    const tag=special?special.tag:encoded||signal?frequency+' GHz':view.received?'Received':'Actual';
    const wave=special?special.icon:encoded||signal?'wave':'light';
    const culture=!special&&findCulture(s,events);
    const instrument=!special&&Perception.available(state,events);
    const record=special?escape(special.body):encoded?story[1]:story?story[3]:culture?culture.lead:S.passage(s,state,view.now,model,mask());
    const primary=special?action(special.action,icon(special.icon)+' '+special.button,'primary',special.value):
      encoded?action('decode',icon('decode')+' Decode trace <kbd>D</kbd>','primary'):
      found?action('record',icon('book')+' Read field note','primary',n):
      instrument?action('perception',icon('star')+' '+instrument,'primary'):action('history',icon('history')+' System timeline','primary');
    const secondary=special||found||instrument?action('history',icon('history')+' System timeline','secondary'):
      isCase()?action('next-site',icon('target')+' '+(view.read.length===5?'Open casebook':'Locate next trace'),'secondary'):
      action('stats',icon('bars')+' Survey statistics','secondary');
    const currentFocus=document.activeElement?.closest('#inspector button')?.dataset.action;
    $('inspector').innerHTML='<div class="dossier">'+
      '<div class="inspector-top"><span class="kicker">'+icon('galaxy')+' System '+pad(n+1,3)+'</span><div class="neighbors">'+
        action('prev',icon('left'),'icon-button','','aria-label="Previous system" title="Previous system ([)"')+
        action('next',icon('right'),'icon-button','','aria-label="Next system" title="Next system (])"')+'</div></div>'+
      '<div class="portrait"><canvas id="portrait" role="img" aria-label="'+s.name+' · '+(before?'awaiting starlight':U.TYPES[s.type])+'"></canvas></div>'+
      '<div class="identification"><div class="name-line"><h2>'+s.name+'</h2><span class="status '+cls+'">'+(glyph?icon(glyph):'')+status+'</span></div>'+
      '<p>'+(before?'Catalog position':U.TYPES[s.type]+'<i class="sep"></i>'+U.STARS[s.spectrum])+'<i class="sep"></i>'+fmt(s.delay)+' ly</p></div>'+
      '<div class="intercept"><header><span class="kicker '+(encoded?'amber':'accent')+'">'+icon(wave)+label+'</span>'+
      '<span class="mono">'+tag+'</span></header>'+
      '<canvas class="signal-plot" id="signature" aria-hidden="true"></canvas><p>'+record+'</p></div>'+
      '<div class="dossier-actions">'+primary+secondary+'</div></div>';
    if(currentFocus)$('inspector').querySelector('[data-action="'+currentFocus+'"]')?.focus({preventScroll:true});
    $('inspector').scrollTop=0;
    paintDossier();
  }
  function paintDossier(){
    if(!$('portrait')||document.hidden)return;
    Portrait.paint($('portrait'),system(),stage()!=='unformed');
    const encoded=traces.includes(view.selected)&&!archived.includes(view.selected);
    drawWave(system(),stage()==='active',encoded);
  }
  function objective() {
    const key=[relay?.stamp,data.mode,data.caseId,archived.length,view.solved,view.received,layers().join(','),model.seed].join('|');
    if(key===objectiveKey)return;
    objectiveKey=key;
    const n=archived.length;
    const pips='<span class="pips" aria-hidden="true">'+[0,1,2].map(i=>'<i class="'+(i<n?'filled':'')+'"></i>').join('')+'</span>';
    for(const id of ['galaxy','contact']){
      const current=id===(relay?'contact':'galaxy');
      $(id).classList.toggle('current',current);
      if(current)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');
    }
    $('galaxy').title=relay?'Return to '+(view.previous==='case'?'investigation':'sandbox'):'Fit galaxy to view';
    $('objectives').innerHTML=relay?
      '<span class="kicker">Contact · Afterlight</span><h1>The listening sea</h1>'+
      action('contact-hub',icon('radio')+' '+(relay.unread.length?relay.unread.length+' unread':relay.returned+(relay.returned===1?' reply':' replies'))+' · '+relay.waiting.length+' in flight '+icon('arrow'),'objective-link'):
      isCase()?
      '<span class="kicker">Investigation '+pad(data.caseId+1)+'</span><h1>Why is the galaxy quiet?</h1>'+
      action('casebook',view.solved?icon('check')+' Case solved '+icon('arrow'):pips+(n>=3?'Make a deduction':n+' of 3 traces decoded')+icon('arrow'),'objective-link'):
      '<span class="kicker">Sandbox · '+model.seed+'</span><h1>A galaxy of your own</h1>'+action('stats',icon('bars')+' Survey statistics '+icon('arrow'),'objective-link');
    $('book-count').hidden=n===0;$('book-count').textContent=n;
    $('sight').innerHTML=icon(view.received?'light':'true')+'<span>'+(view.received?'Received light':'Actual events')+'</span>'+icon('down');
    $('sight').setAttribute('aria-label',(view.received?'Received light':'Actual events')+'. Change perspective');
    const entries=[['trace','Trace','trace'],['active','Broadcasting','radio'],['ruins','Ruins','close'],['outpost','Outpost','square'],['quiet','Other','dot']];
    $('legend').innerHTML=entries.filter(([g])=>isCase()||g!=='trace').map(([g,label,i])=>{
      const mark=i==='dot'?'<span class="dot"></span>':i==='square'?'<span class="square"></span>':icon(i);
      return action('layer','<span style="color:'+Atlas.colors[g]+'">'+mark+'</span>'+label,'',g,'aria-pressed="'+(!layers().includes(g))+'" title="Toggle '+label.toLowerCase()+' markers"');
    }).join('');
  }
  function clock() {
    const t=view.now;
    const exact=Store.speeds[view.speed]<1e6;
    $('age-readout').classList.toggle('exact',exact);
    $('age-readout').innerHTML=exact?fmt(t)+' <small>yr</small>':(t/U.GY).toFixed(3)+' <small>Gyr</small>';
    $('age').title='Jump to year · '+fmt(t)+' yr (J)';
    RelayClock.paint(model,inContact()?view:null,t);
    $('time').setAttribute('aria-valuetext',fmt(t)+' years');
    const speed=units(Store.speeds[view.speed]);
    $('speed-value').textContent=speed+'/s';
    $('back').disabled=t<=0;$('forward').disabled=t>=U.END;
    $('back').title='Step back '+speed+' (←)';$('forward').title='Step forward '+speed+' (→)';
    $('back').setAttribute('aria-label',$('back').title);$('forward').setAttribute('aria-label',$('forward').title);
  }
  function render() {
    archived=view.read||[];
    traces=isCase()?model.stars.slice(0,5).filter(s=>s.trace<=view.now).map(s=>s.id):[];
    relay=inContact()?Chorus.observe(model,view):null;
    if(relay){
      relay.letters=Kiln.visible(model,view);
      relay.chamber=KilnDesk.chamber(relay,view);
      relay.couriers=Couriers.observe(model,view);
      relay.stamp+='/'+relay.couriers.map(c=>c.key+':'+c.phase+':'+(c.order?.sent||0)+':'+(c.announced<=view.now)).join(',');
      relay.publicHomes=Kiln.publicNames(relay.letters,view.now,view.received);
      relay.stamp+='/'+relay.publicHomes.size+'/'+relay.letters.length+'/'+relay.letters.filter(e=>e.received<=view.now).length;
    }
    clock();objective();inspector();
    atlas.update({model,selected:view.selected,received:view.received,now:view.now,muted:layers(),traces,archived,pins:view.pins,relay});
    audioRefresh();
  }
  function pinStar(announce=true) {
    const id=view.selected, set=new Set(view.pins);
    if(set.has(id))set.delete(id);else set.add(id);
    view.pins=Array.from(set);render();save(true);
    if(announce)toast(system().name+(set.has(id)?' pinned · Find it in the catalog':' unpinned'));
  }
  function select(id,focus=false){
    if(!Number.isInteger(id)||!model.stars[id])return;
    view.selected=id;
    render();atlas.reveal(id,focus);save();cue('select');
  }
  function go(now,received=view.received,exact=false) {
    pause();
    view.now=Math.round(Math.max(0,Math.min(U.END,now)));
    view.received=received;
    if(exact&&Store.speeds[view.speed]>=1e6)view.speed=2;
    render();save();
  }
  function step(dir){go(view.now+Store.speeds[view.speed]*dir);}
  function pause(){
    if(!playing)return;
    playing=false;
    cancelAnimationFrame(playFrame);
    $('play').innerHTML=icon('play');$('play').setAttribute('aria-label',view.now===U.END?'Replay from year zero':'Play');
    save(true);
  }
  function tick(ts) {
    if(!playing||document.hidden)return;
    const dt=ts-lastTick;
    if(dt>=49){
      const advance=Store.speeds[view.speed]*Math.min(250,dt)/1000+residue;
      residue=advance-Math.floor(advance);
      const next=Math.min(U.END,view.now+Math.floor(advance));
      const stop=inContact()&&view.autoPause&&RelayClock.next(model,view,true);
      if(stop&&stop.at<=next){
        view.now=stop.at;pause();render();cue('select');
        toast(stop.title+' · Press M to open');return;
      }
      lastTick=ts;
      if(next!==view.now){view.now=next;render();}
      if(view.now>=U.END){pause();toast('End of the survey · 12 billion years');return;}
    }
    playFrame=requestAnimationFrame(tick);
  }
  function play(){
    if(playing){pause();return;}
    if(document.hidden)return;
    if(view.now>=U.END)go(0);
    playing=true;lastTick=performance.now();residue=0;
    $('play').innerHTML=icon('pause');$('play').setAttribute('aria-label','Pause');
    playFrame=requestAnimationFrame(tick);
  }
  function revealNext(){
    if(!isCase()||view.read.length>=5){panels.open('casebook');return;}
    let id=traces.find(n=>!view.read.includes(n));
    if(id===undefined){
      id=[0,1,2,3,4].find(n=>!view.read.includes(n));
      go(U.EPOCH);toast('Returned to the survey date for the next trace.');
    }
    select(id,true);
  }
  const app={$: $,U,S,Store,fmt,pad,units,escape,action,load,go,pause,toast,save,render,select,revealNext,cue,stage,system,mask,solution,isCase,
    pinStar,toggleSound,get audible(){return sound;},get data(){return data;},get model(){return model;},get view(){return view;},get baseline(){return baseline;},get traces(){return traces;},get storageOK(){return storageOK;},eventsAt,findCulture};
  const panels=window.createPanels(app);
  function perform(key,value,source) {
    switch(key){
      case 'pin-star':pinStar();break;
      case 'galaxy':if(inContact())panels.action('contact-exit');atlas.fit();atlas.focus();break;
      case 'zoom-in':atlas.zoom(1.38);break;
      case 'zoom-out':atlas.zoom(1/1.38);break;
      case 'fit':atlas.fit();break;
      case 'layer':
        if(layers().includes(value))layers().splice(layers().indexOf(value),1);
        else layers().push(value);
        render();save();$('legend').querySelector('[data-value="'+value+'"]')?.focus({preventScroll:true});break;
      case 'play':play();break;
      case 'back':step(-1);break;
      case 'forward':step(1);break;
      case 'prev':select((view.selected+U.COUNT-1)%U.COUNT);break;
      case 'next':select((view.selected+1)%U.COUNT);break;
      case 'next-site':revealNext();break;
      case 'sound':toggleSound();break;
      case 'decode':case 'casebook':case 'lab':case 'saves':case 'search':case 'guide':
      case 'sight':case 'jump':case 'speed':case 'history':case 'stats':case 'record':
        panels.open(key,value);break;
      default:panels.action(key,value,source);
    }
  }
  $('ticks').innerHTML='<i></i>'.repeat(61);
  $('time').addEventListener('input',e=>go(Number(e.target.value)));
  document.addEventListener('click',e=>{
    const button=e.target.closest('button[data-action]');
    if(!button||button.disabled)return;
    perform(button.dataset.action,button.dataset.value,button);
  });
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing)return;
    if($('dialog').open){panels.keyboard(e);return;}
    if(e.defaultPrevented)return;
    const tag=e.target.tagName;
    if(tag==='INPUT'&&e.target.type!=='range')return;
    if(tag==='INPUT'&&e.key.startsWith('Arrow')){
      e.preventDefault();step(e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:1);return;
    }
    if((e.key===' '||e.key==='Enter')&&tag==='BUTTON'&&e.target.matches(':focus-visible'))return;
    const k=e.key.toLowerCase();
    if(inContact()&&k==='n'){e.preventDefault();RelayClock.skip(app,e.shiftKey);return;}
    const keys={' ':'play',arrowleft:'back',arrowright:'forward','[':'prev',']':'next','+':'zoom-in','=':'zoom-in','-':'zoom-out','0':'fit',f:'search',j:'jump',h:'history',c:'casebook','?':'guide',b:'lab',d:'decode',s:'sight',p:'pin-star',m:'contact'};
    if(!keys[k]||(k===' '&&e.repeat))return;
    e.preventDefault();perform(keys[k]);
  });
  new ResizeObserver(paintDossier).observe($('inspector'));
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){pause();save(true);if(sound)window.RadioAudio?.suspend();}
    else{if(sound)window.RadioAudio?.resume();render();paintDossier();}
  });
  window.addEventListener('pagehide',()=>{pause();save(true);});
  load();
  if(Store.protectedCopy()!==null)toast('Original survey protected · Open Save to recover it');
})();

// Light Relay is a second, self-contained save inside the atlas. A stage is
// the same numeric stop as the underlying camera. 10 means the relay is done.
(() => {
'use strict';
const $=id=>document.getElementById(id);
const tones={460:['Blue','#7ec6ff'],550:['Green','#9ce9a3'],650:['Red','#ff8e78']};
const tint=nm=>tones[nm]?.[1]||tones[550][1];
const key='everything.relay.v1';
const spectrum=[460,550,650];
const fresh=()=>({nm:550,stage:1,records:{},seals:{},solves:{},runs:{},draft:null});
const clamp=(value,lo,hi)=>Math.max(lo,Math.min(hi,value));
const format=value=>value.toLocaleString('en-US',{maximumSignificantDigits:4});
const titles=['','Choose your light','The crossing','Through the air','Aim the beacon','Catch the light','A cell in waves','The twisted ladder','Inside carbon','A final measure','Light returned'];
const parts=['','source','ruler','air','harbor','palm','ruler','helix','atom','ruler','finish'];
const mark='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 16L13 5L21 18H9M5 11H11L20 14M13 11L21 9M12 12L19 17"/></svg>';
const action=(text,id='relayAdvance')=>'<button class="relay-action" id="'+id+'">'+text+'<svg><use href="#arrow"/></svg></button>';
function draftOf(value){
  if(!value||typeof value!=='object')return null;
  const draft={attempts:clamp(Math.round(Number(value.attempts)||0),0,9999)};
  for(const field of ['setting','lastMiss','x','y']){
    if(Number.isFinite(value[field]))draft[field]=clamp(value[field],-1e6,1e6);
  }
  for(const field of ['assisted','solved','guiding'])draft[field]=value[field]===true;
  return draft;
}
function checkpoint(route){
  if(!route||!Number.isInteger(route.stage)||route.stage<1||route.stage>10)return null;
  const solves={};
  for(let i=1;i<route.stage;i++){
    const s=route.solves?.[i];
    solves[i]={assisted:!!s?.assisted,attempts:clamp(Math.round(Number(s?.attempts)||1),1,9999)};
    if(typeof s?.reading==='number'&&Number.isFinite(s.reading))solves[i].reading=clamp(s.reading,0,1e9);
  }
  return {stage:route.stage,solves,draft:route.stage>1&&route.stage<10?draftOf(route.draft):null};
}
function restore(){
  const data=fresh();
  try{
    const fields=JSON.parse(localStorage.getItem(key));
    if(!fields||!spectrum.includes(fields.nm))return data;
    for(const n of spectrum){
      const score=fields.records?.[n];
      if(Number.isInteger(score)&&score>=0&&score<=9)data.records[n]=score;
      const seal=fields.seals?.[n];
      if(data.records[n]!=null&&Number.isFinite(seal?.altitude)&&Number.isFinite(seal?.angle)){
        data.seals[n]={altitude:clamp(seal.altitude,2,82),angle:clamp(seal.angle,0,60)};
      }
      const run=checkpoint(fields.runs?.[n]);
      if(run)data.runs[n]=run;
    }
    const route=data.runs[fields.nm]||checkpoint(fields);
    if(route)Object.assign(data,route,{nm:fields.nm});
  }catch{ /* Unavailable file storage leaves the in-memory route intact. */ }
  return data;
}
function problem(i,nm){
  if(i===2)return {prompt:'How many Earths would span the gap from the Sun to Earth?',left:'1 AU · 149.6 million km',right:'Earth · 12,742 km',answer:149600000/12742,unit:'times',fact:'This is one astronomical unit. Sunlight takes about eight minutes to cross it.',iconA:2,iconB:3};
  if(i===6)return {prompt:'How many lengths of your '+nm+' nm wave would fit across a skin cell?',left:'Cell · 20 µm',right:'Light · '+nm+' nm',answer:20000/nm,unit:'waves',fact:'Each micrometer holds 1,000 nanometers. A shorter wave fits more times.',iconA:6,iconB:'light'};
  if(i===9)return {prompt:'How many protons would fit across one carbon atom?',left:'Carbon · 140 pm',right:'Proton · 1.7 fm',answer:140000/1.7,unit:'times',fact:'A picometer contains a thousand femtometers. Even the whole nucleus is tiny compared with the atom.',iconA:8,iconB:9};
}
const prismAngle=nm=>({460:18,550:30,650:42})[nm];
function measure(i,nm){
  const values=[
    '',nm+' nm',format(149600000/12742)+' Earths',
    window.RelayOptics.halfLight(nm).toFixed(1)+'° solar altitude',
    prismAngle(nm)+'° prism tilt','Light absorbed',
    (20000/nm).toFixed(1)+' waves per cell',nm/2+' DNA widths per wave',
    format(nm*1000/140)+' atoms per wave',
    format(nm/1.7)+'M protons per wave'
  ];
  return values[i];
}
function archiveText(i){
  return [
    '',
    'Your filter selected one band of sunlight. Switch bands to see what the same journey would look like in another color.',
    'The Sun is about one astronomical unit away. Every visible color crosses this stretch of empty space in the same time.',
    'In this model, the low Sun takes a longer path through air. Blue scatters more, so its halfway mark comes higher in the sky.',
    'The prism steers each color differently. The numbers are settings on Port Aurora’s imaginary instrument.',
    'The receiver directed a spot of light onto the stargazer’s hand. From here on, only the measurement travels with you.',
    'A 20 µm cell spans 20,000 nanometers. Divide that distance by the original wavelength to count how many waves fit across it.',
    'A double helix is about 2 nm wide. Two widths of DNA always occupy 4 nm, whichever color you brought.',
    'About 14.3 of these 140 pm carbon atoms fit across a double helix. The number that fit in a wavelength depends on the light you chose.',
    'A proton measures about 1.7 femtometers across. A single nanometer contains a million femtometers.'
  ][i];
}
function settledValue(i,nm){
  return [null,nm,149600000/12742,window.RelayOptics.halfLight(nm),0,1,20000/nm,nm/2,2000/140,140000/1.7][i];
}

window.createLightRelay=atlas=>{
  let data=restore();
  let active=false,place=1,back=1,busy=false,choosing=false,suggested=null;
  let preview=null,spot=null,cleanup=null,snapshot=null,serial=0,storing=true;
  let comparing=null,motion=0,started=0,age=1,grab=null,model=null,modelBack=9;
  const entry=$('relayEnter'),box=$('relayBox'),host=$('relayHost'),heading=$('relayName');
  const track=$('relayMeter'),trace=$('relayTrace');
  const current=()=>Math.min(data.stage,9);
  const wavelength=()=>comparing??(place===1&&spectrum.includes(preview)?preview:data.nm);
  const end=()=>place===9&&data.stage===10&&!choosing&&!model;
  const reviewing=()=>place<data.stage&&!end()&&!choosing&&!model;
  const quiet=()=>atlas.reduce.matches||document.hidden;
  const unlocked=()=>model?9:choosing?1:current();
  const controls=window.createRelayControls(()=>!active||busy||grab||$('panel').open||document.hidden);

  function routeInfo(nm){
    const stage=data.runs[nm]?.stage??1;
    if(stage>1&&stage<10)return {badge:(stage-1)+'/9 done',action:'Resume at '+atlas.scenes[stage].short};
    if(data.records[nm]!=null)return {badge:data.records[nm]+'/9 best',action:'Replay '+tones[nm][0].toLowerCase()+' light'};
    return {badge:'New',action:'Send the light'};
  }
  function signal(nm){
    // Carry the actual readings, including a slightly off-center alignment,
    // through the fictional receiver. Comparisons default to an ideal aim.
    const solved=nm===data.nm?data.solves:data.runs[nm]?.solves;
    const ideal=window.RelayOptics.halfLight(nm);
    const altitude=clamp(solved?.[3]?.reading??ideal,2,82);
    const target=prismAngle(nm);
    const angle=clamp(solved?.[4]?.reading??target,target-3,target+3);
    const percent=Math.round(100*window.RelayOptics.transmission(nm,altitude));
    return {altitude,angle,target,percent};
  }

  function setColor(){
    const nm=wavelength();
    document.documentElement.style.setProperty('--beam',tint(nm));
    $('relayTone').textContent=tones[nm][0]+' · '+nm+' nm';
  }
  function stopMotion(){
    cancelAnimationFrame(motion);motion=0;started=0;age=1;
  }
  function refresh(t){
    motion=0;
    if(!active||busy||document.hidden||grab?.moving)return;
    age=started&&!quiet()?clamp((t-started)/625,0,1):1;
    atlas.draw();
    if(age<1)motion=requestAnimationFrame(refresh);
  }
  // Many input events may arrive during a single screen refresh. The next
  // frame uses the latest reading and the loop ends after the arrival pulse.
  function paint(pulse=false){
    if(pulse&&!quiet())started=performance.now();
    if(!motion&&active&&!busy&&!document.hidden)motion=requestAnimationFrame(refresh);
  }
  function entryLabel(){
    const finished=Object.keys(data.records).length;
    const label=data.stage===10?'Light Relay · '+finished+'/3':data.stage>1?'Resume relay':'Light Relay';
    entry.innerHTML=mark+'<span>'+label+'</span>';
    entry.setAttribute('aria-label',label+', a connected journey through nine scales');
  }
  function save(){
    if(data.stage>1)data.runs[data.nm]={stage:data.stage,solves:data.solves,draft:data.draft};
    try{
      localStorage.setItem(key,JSON.stringify({nm:data.nm,records:data.records,seals:data.seals,runs:data.runs}));
      storing=true;
    }catch{storing=false;}
    entryLabel();
  }
  // Only checkpoint the mounted challenge. A comparison view cannot overwrite
  // the live route. No storage writes are needed while a finger is moving.
  function park(){
    if(!active||!snapshot||data.stage!==place)return;
    data.draft=draftOf(snapshot());
    save();
  }
  function clear(){
    park();snapshot=null;
    stopMotion();serial++;
    if(typeof cleanup==='function')cleanup();
    controls.reset();
    cleanup=null;host.replaceChildren();
    preview=null;spot=null;comparing=null;
  }
  function enter(){
    if(active||$('panel').open)return;
    atlas.settle();atlas.hideClue();back=atlas.level();active=true;
    document.body.classList.add('relay-active');
    box.hidden=false;
    atlas.layout();move(current(),true);
    window.score?.cue('journal');
  }
  function leave(){
    if(!active)return;
    cancelScrub();
    atlas.settle();clear();active=false;busy=false;choosing=false;model=null;
    box.hidden=true;trace.hidden=true;
    document.body.classList.remove('relay-active','relay-travel','relay-final');
    atlas.returnTo(back);entry.focus({preventScroll:true});
  }
  function move(i,instant=false){
    if(!active||busy||grab)return;
    if(i>unlocked()){atlas.notice('Finish this step to open the next scale');return;}
    if(i<1){atlas.notice('The relay begins in the Milky Way');return;}
    clear();place=i;
    if(instant||i===atlas.level()){atlas.jump(i);show();return;}
    busy=true;trace.hidden=true;box.inert=true;
    document.body.classList.add('relay-travel');
    atlas.travel(i);
  }
  function arrived(i){
    if(!active||!busy||i!==place)return;
    busy=false;box.inert=false;
    document.body.classList.remove('relay-travel');
    show();
  }
  function complete(values={}){
    if(busy||!active||grab||(!choosing&&place!==data.stage))return;
    if(place===1){
      const nm=spectrum.includes(values.nm)?values.nm:wavelength();
      const saved=data.runs[nm];
      choosing=false;
      data.nm=nm;
      if(saved&&saved.stage>1&&saved.stage<10){
        data.stage=saved.stage;data.solves=saved.solves;data.draft=saved.draft;
        save();move(current());return;
      }
      data.stage=1;data.solves={};
    }
    const reading=values.nm??values.altitude??values.angle??values.guess??preview;
    data.solves[place]={assisted:!!values.assisted,attempts:Math.max(1,Number(values.attempts)||1)};
    if(Number.isFinite(reading))data.solves[place].reading=reading;
    data.stage++;data.draft=null;
    if(data.stage===10){
      const solved=Object.values(data.solves).filter(x=>!x.assisted).length;
      data.records[data.nm]=Math.max(solved,data.records[data.nm]||0);
      const {altitude,angle}=signal(data.nm);
      data.seals[data.nm]={altitude,angle};
      save();window.score?.cue('complete');show();
    }else{
      save();window.score?.cue('find');move(current());
    }
  }
  function overlay(c,p,unit,cx,cy){
    if(!active)return;
    const nm=wavelength(),i=Math.round(p),readings=signal(nm);
    const moving=busy||grab?.moving||i!==place;
    const visited=reviewing()||moving;
    const solved=i<data.stage&&!choosing;
    const live=i===place&&!reviewing();
    const target=window.stargazerPoints.target;
    window.paintRelay(c,p,unit,cx,cy,{
      nm,color:tint(nm),age,visited,signal:readings,
      value:solved?(i===3?readings.altitude:settledValue(i,nm)):live?preview:null,
      spot:solved?{x:target[0],y:target[1],hit:true}:live?spot:null,
      finished:end()&&!busy&&!grab?.moving&&i===9,
      records:data.records,seals:data.seals,model:model?.reading(p),
      span:p>=1&&!Number.isInteger(p)?window.relaySpan(p):null
    });
  }
  function scale(i){
    if(active&&model)return .81;
    if(!active||i!==8||i!==place||reviewing()||grab?.moving)return 1;
    return clamp((preview??data.draft?.setting??1)*140/2000,.07,1.5);
  }
  function show(){
    clear();
    const id=serial;
    document.body.classList.toggle('relay-final',end());
    heading.textContent=model?'Compare two scales':titles[end()?10:place];
    $('relayStop').textContent=String(place).padStart(2,'0')+' / 09  ·  '+atlas.scenes[place].short;
    $('relayBack').disabled=place===1&&!choosing&&!model;
    $('relayBack').textContent=model?'← Relay':choosing?'← Cancel':'← Back';
    $('relaySave').textContent=model?'Scale model':data.stage===1?'Nine scales':storing?'Checkpoint saved':'Temporary session';
    box.scrollTop=0;trace.hidden=true;
    drawStops(place);setColor();
    const api={
      camera:atlas.camera,signal:signal(data.nm),route:choosing?routeInfo:null,
      dial:controls.dial,lock:controls.lock,action:controls.action,
      saved:place===data.stage&&data.draft?data.draft:{},
      remember(read){if(id===serial)snapshot=read;},
      spot(value){if(id===serial){spot=value;paint();}},
      nm:data.nm,color:tint(data.nm),tint,glyph:atlas.glyph,problem:problem(place,data.nm),
      preview(value){
        if(id!==serial||!Number.isFinite(value))return;
        const changed=place===1&&preview!==value;preview=value;
        if(changed){setColor();window.score?.cue('band'+value);}
        paint(changed);
      },
      complete(values){if(id===serial)complete(values);}
    };
    if(model)cleanup=model.mount(host,place,api,move,paint,closeModel);
    else if(end())showEnd();
    else if(reviewing())showReading();
    else{
      if(choosing){
        api.nm=suggested??spectrum.find(n=>n!==data.nm&&data.records[n]==null)??spectrum.find(n=>n!==data.nm);
        api.color=tint(api.nm);preview=api.nm;setColor();
      }
      cleanup=window.RelayParts[parts[place]](host,api);
      if(choosing){
        host.insertAdjacentHTML('beforeend','<p class="relay-footnote">In-progress colors resume at their checkpoint. Finished colors start a new run and keep their best score.</p>');
      }
    }
    heading.focus({preventScroll:true});
    paint(true);
  }
  function chooseAgain(){
    if(busy||!active||grab)return;
    suggested=comparing!==data.nm?comparing:null;
    model=null;choosing=true;move(1);
  }
  function openModel(){
    if(!active||model||choosing||busy||grab||!Object.keys(data.records).length)return;
    modelBack=place;
    model=window.createScaleModel(atlas.scenes,atlas.glyph);
    move(8);
  }
  function closeModel(){
    if(!model||busy||grab)return;
    model=null;move(modelBack);
  }
  function navigate(i){
    if(!active||busy||grab||$('panel').open)return;
    if(choosing){if(i>1){choosing=false;move(current());}return;}
    if(i>unlocked()){atlas.notice('Complete this step first');return;}
    if(i!==place)move(i);
  }
  function choices(){
    return '<div class="relay-compare" role="group" aria-label="Compare a wavelength">'+spectrum.map(n=>
      '<button data-nm="'+n+'" aria-label="'+tones[n][0]+', '+n+' nanometers" style="--swatch:'+tint(n)+'"><i></i>'+n+' nm</button>'
    ).join('')+'</div>';
  }
  function bindColors(render){
    const choices=[...host.querySelectorAll('[data-nm]')];
    const select=nm=>{
      if(comparing!==null&&nm!==comparing)window.score?.cue('band'+nm);
      comparing=nm;
      choices.forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.nm)===nm)));
      setColor();render(nm);paint(true);
    };
    choices.forEach(button=>button.onclick=()=>select(Number(button.dataset.nm)));
    controls.compare(spectrum,wavelength,select,$('relayAdvance'));
    select(data.nm);
  }
  function showReading(){
    host.innerHTML='<div class="relay-readout" id="relayReading" role="status"></div>'+choices()+
      '<p class="relay-prompt" id="relayInsight"></p>'+
      '<p class="relay-footnote">Compare a color without changing your route. Drag the lit stops above to revisit another scale.</p>'+
      action(data.stage===10?'Return to the finish':'Resume at '+atlas.scenes[current()].short)+
      '<button class="relay-link" id="relayAlternate">Send another color</button>';
    bindColors(nm=>{
      const {altitude,angle,percent}=signal(nm);
      $('relayReading').textContent=place===3?altitude.toFixed(1)+'° · '+percent+'% received':
        place===4?angle+'° prism tilt':measure(place,nm);
      $('relayInsight').textContent=archiveText(place);
    });
    $('relayAdvance').onclick=()=>move(current());
    $('relayAlternate').onclick=chooseAgain;
  }
  function receipt(){
    const labels={2:'Earths to Sun',6:'Waves per cell',9:'Protons per atom'};
    return '<details class="relay-receipt"><summary>Your three estimates</summary>'+
      '<p class="relay-footnote">The center mark is the exact ratio. Both ends are 20% away.</p>'+
      [2,6,9].map(i=>{
        const answer=problem(i,data.nm).answer;
        const s=data.solves[i];
        const estimate=s?.reading;
        if(!Number.isFinite(estimate))return '';
        const delta=estimate/answer-1;
        const marker=clamp(50+delta*250,0,100);
        const detail=s.assisted?'Answer shown':Math.abs(delta)<.005?'Within 0.5%':
          Math.round(Math.abs(delta)*100)+'% '+(delta<0?'low':'high');
        return '<div class="relay-mark"><span>'+labels[i]+'</span><strong>'+detail+'</strong>'+
          '<div aria-hidden="true"><i style="left:'+marker+'%"></i></div>'+
          '<small>'+(s.assisted?'Answer ≈ '+format(answer):'Estimate '+format(estimate)+' · Answer ≈ '+format(answer))+'</small></div>';
      }).join('')+'</details>';
  }
  function showEnd(){
    const colors=Object.keys(data.records).length;
    const earned=Object.values(data.solves).filter(x=>!x.assisted).length;
    const attempts=[2,6,9].map(i=>data.solves[i]?.attempts||1).reduce((a,b)=>a+b,0);
    const all=colors===3;
    heading.textContent=all?'The whole spectrum':'Light returned';
    host.innerHTML='<p class="relay-prompt">'+(all?
      'Three colors have reached the same hand. Your Sun and prism angles shaped the three curves around the proton.':
      'Your Sun and prism angles shaped the curve around the proton. Send another color to add its trace.')+'</p>'+
      choices()+'<div class="relay-results" id="relayResults" role="status"></div>'+
      '<div class="relay-stat">'+earned+' / 9 unaided · '+attempts+' ruler '+(attempts===1?'try':'tries')+' · '+colors+' / 3 colors</div>'+receipt()+
      '<button class="relay-model-open" id="relayMeasure">'+atlas.glyph(8)+' Compare two scales <svg><use href="#arrow"/></svg></button>'+
      action(all?'Replay a color':'Send another color')+
      '<button class="relay-link" id="relayHome">Return to atlas</button>';
    bindColors(nm=>{
      const cells=(20000/nm).toFixed(1);
      const scores=data.records[nm];
      $('relayResults').innerHTML=
        '<div><span>Waves per cell</span><strong>'+cells+'</strong></div>'+
        '<div><span>DNA widths per wave</span><strong>'+nm/2+'</strong></div>'+
        '<div><span>Protons per wave</span><strong>'+format(nm/1.7)+' million</strong></div>'+
        '<div><span>'+tones[nm][0]+' route</span><strong>'+(scores==null?'Preview':scores+'/9 best')+'</strong></div>';
    });
    $('relayMeasure').onclick=openModel;
    $('relayAdvance').onclick=chooseAgain;$('relayHome').onclick=leave;
  }
  function guide(){
    if(!active||busy||grab)return;
    controls.clearPointers();
    const count=Object.keys(data.records).length;
    atlas.modal('Light Relay  ·  '+count+' of 3 colors','Along a beam',
      '<p>Choose sunlight in a single band. Cross the Solar System, catch it in Port Aurora and use that wavelength to measure a world too small to see.</p>'+
      '<p class="small">Drag right or up on the picture, spread two fingers or scroll down to increase the setting. Reverse to decrease. When a stop opens, use the arrows to adjust and Enter to confirm. Hold Shift with an arrow for a larger step on a dial or a smaller step toward the hand.</p>'+
      '<p class="small">Each color keeps its own checkpoint. Drag across the lit stops to retrace your path. Choose an earlier stop to compare all three colors. Comma and period step between unlocked scales.</p>'+
      '<p class="small">On the estimation ruler, get within 20% to pass. Use the big scale to jump, the upper drum to fine-tune and Enter to check. After two misses you can reveal the answer.</p>'+
      '<p class="small">Finish a color to unlock a scale model. Set a reference size and visit any lit stop. The spiral counts factors of ten between their real spans.</p>'+
      '<p class="small">Scattering and prism controls are simplified models. The beam ends at the skin. The later comparisons use the light’s original wavelength in vacuum. Drawings, wave heights and flight times are illustrative.</p>'+
      '<button class="dialog-action" id="guideResume">Keep exploring</button>'+
      (count&&!model&&!choosing?'<button class="secondary" id="guideModel">Compare two scales</button>':'')+
      '<button class="secondary" id="guideColors">Choose another color</button>'+
      '<button class="secondary" id="guideReset">Reset Light Relay</button>');
    $('guideResume').onclick=()=>$('panel').close();
    if($('guideModel'))$('guideModel').onclick=()=>{$('panel').close();openModel();};
    $('guideColors').onclick=()=>{$('panel').close();chooseAgain();};
    $('guideReset').onclick=()=>{
      atlas.modal('Light Relay only','Clear the relay?',
        '<p>Erase all three color checkpoints and best scores on this device. Your field journal, glints and atlas position will stay intact.</p>'+
        '<button class="dialog-action" id="keepRelay">Keep progress</button><button class="secondary" id="clearRelay">Erase all relay progress</button>');
      $('keepRelay').onclick=guide;
      $('clearRelay').onclick=()=>{
        $('panel').close();data=fresh();choosing=false;model=null;save();move(1,true);
      };
    };
  }

  // The meter is also a continuous camera control. While scrubbing, the
  // active instrument remains mounted so canceling cannot lose a partial move.
  track.innerHTML=atlas.scenes.slice(1).map((scene,index)=>
    '<button data-place="'+(index+1)+'" type="button" title="'+scene.short+'" aria-label="'+scene.short+'">'+atlas.glyph(index+1)+'</button>'
  ).join('');
  const stations=[...track.children];
  function drawStops(at){
    track.style.setProperty('--extent',((unlocked()-1)/8*100)+'%');
    stations.forEach((s,i)=>{
      const reached=i<unlocked(),selected=i+1===Math.round(at);
      s.setAttribute('aria-current',selected?'step':'false');
      s.setAttribute('aria-disabled',String(!reached));
      s.classList.toggle('earned',!!model||(!choosing&&i+1<data.stage));
      s.tabIndex=reached?0:-1;
    });
  }
  function scanPosition(e){
    const r=track.getBoundingClientRect();
    return clamp(9*(e.clientX-r.left)/r.width+.5,1,unlocked());
  }
  function scanFrame(){
    if(!grab||!grab.moving)return;
    grab.frame=0;
    const p=quiet()?Math.round(grab.at):grab.at;
    const at=Math.round(p);
    drawStops(at);
    atlas.scan(p);
    const between=Math.abs(p-at)>.055;
    $('traceName').textContent=between?
      atlas.scenes[Math.floor(p)].short+' → '+atlas.scenes[Math.ceil(p)].short:atlas.scenes[at].short;
    $('traceReading').textContent=model?model.reading(p).result+' in the model':
      between?'≈ '+window.relaySpan(p).text+' across':at<data.stage?measure(at,wavelength()):atlas.scenes[at].size;
  }
  function release(){
    const held=grab;grab=null;
    if(!held)return;
    if(held.frame)cancelAnimationFrame(held.frame);
    if(track.hasPointerCapture(held.id))track.releasePointerCapture(held.id);
    trace.hidden=true;box.classList.remove('scrubbing');host.inert=false;drawStops(place);
    return held;
  }
  function cancelScrub(){
    const held=release();
    if(held?.moving)atlas.snap();
  }
  track.addEventListener('pointerdown',e=>{
    if(!active||busy||grab||choosing||e.button!==0||!e.isPrimary)return;
    const item=e.target.closest('button');
    if(!item||Number(item.dataset.place)>unlocked())return;
    e.preventDefault();
    track.setPointerCapture(e.pointerId);
    controls.clearPointers();host.inert=true;
    grab={id:e.pointerId,x:e.clientX,at:Number(item.dataset.place),moving:false,frame:0};
  });
  track.addEventListener('pointermove',e=>{
    if(grab?.id!==e.pointerId||unlocked()===1)return;
    if(!grab.moving&&Math.abs(e.clientX-grab.x)<5)return;
    if(!grab.moving){
      grab.moving=true;stopMotion();trace.hidden=false;box.classList.add('scrubbing');
    }
    grab.at=scanPosition(e);
    if(!grab.frame)grab.frame=requestAnimationFrame(scanFrame);
  });
  track.addEventListener('pointerup',e=>{
    if(grab?.id!==e.pointerId)return;
    const held=release();
    const next=Math.round(held.moving?scanPosition(e):held.at);
    if(next===place){atlas.snap();return;}
    navigate(next);
  });
  track.addEventListener('lostpointercapture',e=>{if(grab?.id===e.pointerId)cancelScrub();});
  track.addEventListener('pointercancel',cancelScrub);
  stations.forEach((s,index)=>{
    s.onclick=e=>{
      if(index>=unlocked())atlas.notice(choosing?'Send a color or cancel to return':'Finish the current stop to continue');
      else if(!e.detail)navigate(index+1);
    };
  });
  document.addEventListener('visibilitychange',()=>{
    if(!active)return;
    if(document.hidden){stopMotion();cancelScrub();park();}
    else if(!busy)paint();
  });
  window.addEventListener('pagehide',park);
  entry.onclick=enter;
  $('relayExit').onclick=leave;
  $('relayInfo').onclick=guide;
  $('relayBack').onclick=()=>{
    if(model)closeModel();
    else if(choosing){choosing=false;move(current());}
    else navigate(place-1);
  };
  entryLabel();
  return {get active(){return active;},overlay,scale,enter,leave,arrived,navigate,guide,
    turn:controls.turn,key:controls.key};
};
})();

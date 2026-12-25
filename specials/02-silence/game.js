(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const labels = {kin:'Kinship', craft:'Insight', noise:'Signal', bond:'Accord'};
  const years = ['1520 BCE','1280 BCE','750 BCE','340 CE','1470 CE','1890 CE','2026 CE','2140 CE','2380 CE','3100 CE','7200 CE','18,900 CE'];
  const times = [-1520,-1280,-750,340,1470,1890,2026,2140,2380,3100,7200,18900];
  const eras = ['Bronze Age','Bronze Age','Iron Age','Age of Glass','Age of Sail','Age of Steam','Radio Age','First Orbit','Solar Age','First Passage','The Diaspora','The Great Filter'];
  const names = ['Nara','Tavi','Meret','Aru','Sena','Ilan','Suri','Mira','Oro','Alma','Eren','Yara'];
  const jobs = ['bronze caster','river pilot','potter','lens grinder','navigator','engineer','radio astronomer','orbital gardener','sailmaker','interpreter','memory diver','last keeper'];
  const places = ['The Reed Valley','The Salt Road','The Glass Ford','The Mirror Court','The Cape of Lamps','The Waterworks','The Listening Field','The Lift','The Solar Loom','The Near Sea','The Long Reach','The Outer Choir'];
  const clamp = (n,low=0,high=100) => Math.min(high,Math.max(low,n));
  const pad = n => String(n).padStart(2,'0');
  const houses=window.SilenceHouses;
  const storage = 'afterHours.silence.4';
  const fresh = seed => ({seed:seed || Math.floor(Math.random()*2147483645)+1, step:0, kin:55, craft:12, noise:6, bond:0,
    pop:43, houses:houses.starts.slice(), ward:-1, reach:1, settled:[0], target:null,
    history:[], signs:3, omens:[], flags:[], phase:'choice', ended:false, echoes:[], surveyed:[], runs:[]});
  let canSave = true;
  function recover() {
    try {
      const saved=localStorage.getItem(storage);
      if(!saved||saved.length>120000)return fresh();
      const raw=JSON.parse(saved);
      if(/[<>]/.test(JSON.stringify(raw)))return fresh();
      const validNumber=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
      const validList=(items,limit)=>Array.isArray(items)&&items.length<=limit;
      if(!raw||!validNumber(raw.step,0,11)||!validNumber(raw.seed,1,2147483645))return fresh();
      if(!['choice','result','end'].includes(raw.phase)||raw.ended!==(raw.phase==='end')||(raw.ended&&raw.step!==11))return fresh();
      if(!validList(raw.history,12)||raw.history.length!==raw.step+Number(raw.phase!=='choice')||
         !raw.history.every((e,i)=>e?.step===i&&e.diff&&e.report?.moves?.length&&e.report.start?.length===3&&
           e.checkpoint?.houses?.length===3&&validList(e.checkpoint.settled,6)))return fresh();
      if(!validList(raw.houses,3)||raw.houses.length!==3||!raw.houses.every(n=>validNumber(n,1,Number.MAX_SAFE_INTEGER))||
         raw.pop!==raw.houses.reduce((a,b)=>a+b,0))return fresh();
      if(!Object.keys(labels).every(k=>validNumber(raw[k],0,100))||!validNumber(raw.ward,-1,2)||!validNumber(raw.signs,0,3))return fresh();
      if(!validList(raw.settled,6)||!raw.settled.includes(0)||raw.reach!==raw.settled.length||
         !(raw.target===null||validNumber(raw.target,1,5))||!validList(raw.flags,12)||raw.flags.length!==raw.history.length||
         !validList(raw.runs,8)||!validList(raw.echoes,5)||!raw.echoes.every(e=>validNumber(e?.star,1,5)&&e.changes)||!validList(raw.surveyed,5)||
         !validList(raw.omens,3)||!raw.omens.every(o=>validNumber(o?.index,0,3)))return fresh();
      return {...fresh(raw.seed),...raw};
    } catch { canSave=false; }
    return fresh();
  }
  let s = recover(), view = s.step>=7?'stars':'valley', openSpot = null, timer;
  function save() {
    try { localStorage.setItem(storage, JSON.stringify(s)); canSave=true; }
    catch { canSave=false; }
  }
  function notify(message) {
    clearTimeout(timer);
    $('notice').textContent=message;
    $('notice').classList.add('show');
    timer=setTimeout(()=>$('notice').classList.remove('show'),2800);
  }
  function random(index) {
    let n=(s.seed+Math.imul(index,0x9e3779b9))|0;
    n = Math.imul(n^(n>>>16),0x7feb352d);
    n = Math.imul(n^(n>>>15),0x846ca68b);
    return ((n^(n>>>16))>>>0)/4294967296;
  }
  const moments=window.SilenceMoments;
  const stats=Object.keys(labels);
  const pretty=n=>n.toLocaleString('en-US');
  const fmt=n=>n<1e6?pretty(n):n<1e9?(n/1e6).toFixed(1)+'M':(n/1e9).toFixed(2)+'B';
  const signed=n=>n>0?'+'+n:String(n).replace('-','−');
  const current=()=>s.history[s.step];
  function effect(changes) {
    return Object.entries(changes).filter(([,n])=>n!==0).map(([k,n])=>signed(n)+' '+labels[k]).join('  ·  ');
  }
  function apply(changes) {
    for(const k of stats) s[k]=clamp(s[k]+(changes[k]||0));
  }
  function actual(changes){
    return Object.fromEntries(stats.map(k=>[k,clamp(s[k]+(changes[k]||0))-s[k]]));
  }
  function heirloom(flag){
    const heir=window.SilenceHeirlooms[s.flags[s.step-3]];
    return heir?.[0]===flag?heir:null;
  }
  function preview(delta,flag){
    const family=houses.bonus(s);
    const inheritance=heirloom(flag)?.[1]||{};
    return actual(Object.fromEntries(stats.map(k=>[k,(delta[k]||0)+(family[k]||0)+(inheritance[k]||0)])));
  }
  const canTravel=()=>s.step>=7&&s.step<=10;
  const range=(delta={})=>Math.floor(s.craft+(delta.craft||0)+.55*(s.bond+(delta.bond||0))+.25*(s.kin+(delta.kin||0)));
  function risk(delta={}){
    const noise=s.noise+(delta.noise||0), bond=s.bond+(delta.bond||0);
    return noise>55&&noise>1.3*bond+20?(noise-38)/75:0;
  }
  const distance=i=>[0,46,61,97,68,109][i]-(s.surveyed.includes(i)?15:0);
  const linked=i=>window.SilenceRoutes.some(([a,b])=>(a===i&&s.settled.includes(b))||(b===i&&s.settled.includes(a)));
  function destinations(){
    return [1,2,3,4,5].filter(i=>!s.settled.includes(i)&&linked(i)).sort((a,b)=>distance(a)-distance(b));
  }
  function voyage(){
    if(!canTravel())return '';
    const ports=[];
    for(let i=0;i<1+Number(s.step===8&&s.craft>=75);i++){
      const next=s.target??destinations()[0];
      if(next===undefined)break;
      if(range()<distance(next)){
        if(!ports.length)return 'Short of '+suns[next]+' by '+(distance(next)-range())+' range';
        break;
      }
      s.settled.push(next);
      ports.push(suns[next]);
      s.target=null;
    }
    s.reach=s.settled.length;
    return ports.length?'Settled '+ports.join(' and '):'';
  }
  function plotCourse(i){
    if(!canTravel()||s.phase!=='choice'||!destinations().includes(i))return;
    s.target=s.target===i?null:i;
    save(); render(); cue('view');
    notify(s.target?'Course set for '+suns[i]:'The family will choose a nearby sun.');
  }
  function choose(i) {
    if(s.phase!=='choice'||s.ended||!moments[s.step][i+2])return;
    const [title,description,delta,flag]=moments[s.step][i+2];
    const before={...s}, at=s.step;
    const checkpoint={kin:s.kin,craft:s.craft,bond:s.bond,noise:s.noise,pop:s.pop,reach:s.reach,
      houses:s.houses.slice(),settled:s.settled.slice(),ward:s.ward,target:s.target};
    const legacy=heirloom(flag)?.[2];
    apply(preview(delta,flag));
    s.flags.push(flag);
    const hazard=random(at+71)<risk();
    const span=at===11?100:times[at+1]-times[at]-(at===2?1:0);
    const report=houses.advance(s,delta,span,random,hazard);
    s.houses=report.finish;
    s.pop=report.pop;
    const passage=voyage();
    const diff=Object.fromEntries(stats.map(k=>[k,s[k]-before[k]]));
    s.history.push({step:at,title,description,flag,diff,hazard,pop:s.pop,reach:s.reach,report,legacy,passage,checkpoint});
    s.phase='result';
    save(); render(); cue('choice',i); focusStory();
  }
  function advance() {
    if(s.phase!=='result')return;
    if(s.step===11) {
      s.phase='end'; s.ended=true;
      const [title]=ending();
      if(!s.runs.includes(title))s.runs.push(title);
    }
    else { s.step++; s.ward=-1; s.target=null; s.phase='choice'; if(s.step===7)view='stars'; }
    save(); render(); cue(s.ended?'finish':'advance'); focusStory();
  }
  function focusStory(){
    const section=$('story');
    section.querySelector('h2').focus({preventScroll:true});
    const bounds=section.getBoundingClientRect();
    if(bounds.top<0||bounds.top>innerHeight*.47)section.scrollIntoView({block:'start'});
  }
  function ending() {
    const has=flag=>s.flags.includes(flag);
    if(s.noise>=74 && s.bond<46) return ['The glass horizon','A perfect copy needs only one specimen. Beyond the rim, Yara sees a billion valleys, each frozen on the same golden afternoon. The shard has archived every voice it could hear. The original river is dry.'];
    if(has('loop') && has('copy')) return ['The daughter’s voice','The word arrives twenty thousand years early. Nara hears it in the voice of her unborn daughter. For the first time, Yara knows who her mother was. Another river starts to turn.'];
    if(has('loop')) return ['The second dawn','This time Nara catches the shard before it hits the water. She can feel the shape of an entire family folded inside. She sets it on the bank and waits for her daughter to choose.'];
    if(has('join') && s.bond>=65) return ['A seat between stars','The reply comes from inside every empty chair. The silences in the sky were places kept for strangers. At supper Yara sets one extra bowl, and a galaxy sits down.'];
    if(has('join')) return ['Keepers of the echo','There are too few words in common. So the family takes turns listening. Once in ten thousand years, a new word comes through. The youngest child gets to name it.'];
    if(s.reach>=5&&s.kin>=65) return ['A thousand kitchens','The line breaks into a thousand households too different for the shard to predict. On worlds with no rivers, children still pour a little water on the ground before they eat.'];
    if(s.noise<=20) return ['A dark and living sea','Behind a veil of radio silence, the stars are crowded. They have all found the same way out. By the time your watcher looks again, the family has forgotten how to pray.'];
    return ['An unrecorded life','The last thing the shard sees is Yara opening a door. The family carries on beyond the reach of your sight. Somewhere in the valley, a new bell rings.'];
  }
  function show(title,contents) {
    $('sheet').innerHTML='<h2 id="modalHeading">'+title+'</h2>'+contents;
    if(!$('modal').open)$('modal').showModal();
    $('modal').scrollTop=0;
  }
  function journal(){
    let entries='';
    for(let i=s.step;i>=0;i--){
      const e=s.history[i], o=s.omens.find(item=>item.step===i), encounters=s.echoes.filter(item=>item.step===i);
      if(!e&&!o&&!encounters.length)continue;
      entries+='<article><small class="eyebrow">'+years[i]+' · '+names[i]+'</small>';
      if(e)entries+='<h3>'+e.title+'</h3><p>'+e.description+'</p>'+(e.legacy?'<p class="inheritance">'+e.legacy+'</p>':'')+'<p class="effect">'+effect(e.diff)+'</p>';
      if(o)entries+='<p><b>Omen</b> · '+omens[o.index][0]+'</p>';
      for(const encounter of encounters)entries+='<p><b>'+suns[encounter.star]+'</b> · '+encounter.text+'</p>';
      if(e)entries+='<p class="record">'+e.report.name+' · '+pretty(e.pop)+' descendants'+(e.passage?' · '+e.passage:'')+(e.hazard?' · Imitations detected':'')+'</p>'+
        (s.ended?'<button class="link" data-memory="'+i+'">Revisit this moment '+icon('arrow')+'</button>':'');
      entries+='</article>';
    }
    if(s.ended)entries='<h3>'+ending()[0]+'</h3><p>'+ending()[1]+'</p>'+entries;
    show('The family chronicle',entries||'<p>Each choice leaves an entry here. The first page awaits Nara’s decision.</p>');
  }
  function memory(i){
    const e=s.history[i];
    if(!e)return;
    show(names[i]+' · '+years[i],'<p class="eyebrow">'+eras[i]+'</p><p>'+moments[i][1]+'</p><article><h3>'+e.title+'</h3><p>'+e.description+'</p>'+
      (e.legacy?'<p class="inheritance">'+e.legacy+'</p>':'')+'<p class="effect">'+effect(e.diff)+'</p></article>'+
      (s.ended?'<article><p>Return to the moment before this choice. Later entries will be replaced. Discovered endings stay in your collection.</p><div class="options"><button data-rewind="'+i+'">Choose again as '+names[i]+'</button></div></article>':'')+
      '<button class="link" data-action="journal">Open the chronicle '+icon('book')+'</button>');
  }
  function rewind(i){
    const e=s.history[i];
    if(!s.ended||!e?.checkpoint)return;
    const echoes=s.echoes.filter(entry=>entry.step<=i);
    const omens=s.omens.filter(entry=>entry.step<=i);
    s={...s,...e.checkpoint,step:i,history:s.history.slice(0,i),flags:s.flags.slice(0,i),
      phase:'choice',ended:false,omens,signs:3-omens.length,echoes,surveyed:echoes.map(entry=>entry.star)};
    view=i>=7?'stars':'valley';
    $('modal').close(); save(); render(); cue('advance'); focusStory();
  }
  function choiceButton([title,,changes,flag],i){
    const change=preview(changes,flag), notes=[];
    if(heirloom(flag))notes.push('◆ '+names[s.step-3]+'’s legacy');
    if(canTravel()){
      const port=s.target??destinations()[0];
      if(port!==undefined)notes.push(range(change)>=distance(port)?'Reach '+suns[port]:'Fall short of '+suns[port]);
    }
    if(risk(change))notes.push(Math.round(100*risk(change))+'% risk of imitation');
    return '<button data-choice="'+i+'"><span class="key">'+(i+1)+'</span><span>'+title+
      '<small>'+(effect(change)||'Preserve the balance')+'</small>'+(notes.length?'<em>'+notes.join(' · ')+'</em>':'')+'</span>'+icon('arrow')+'</button>';
  }
  function renderStory(){
    const at=s.step, card=moments[at], e=current();
    const person='<div class="person"><canvas id="portrait" width="128" height="128" aria-hidden="true"></canvas><div><strong>'+names[at]+'</strong><span>'+jobs[at]+'</span></div><div class="number">'+pad(at+1)+' / 12<button class="up" data-action="up">↑ World</button></div></div>';
    let html=person;
    if(s.ended){
      const [heading,body]=ending();
      html+='<div class="eyebrow">The fate of the family</div><h2 tabindex="-1">'+heading+'</h2><p>'+body+'</p><p class="summary">'+pretty(s.pop)+' descendants · '+s.reach+' inhabited '+(s.reach===1?'sun':'suns')+'</p>'+
        '<button class="primary" data-action="journal">Read the chronicle '+icon('book')+'</button><button class="text" data-action="again">Play again · '+s.runs.length+' of 8 endings found</button>';
    } else if(s.phase==='result'){
      html+='<div class="eyebrow">What they inherit</div><h2 tabindex="-1">'+e.title+'</h2><p>'+e.description+'</p>'+
        (e.legacy?'<p class="inheritance">'+e.legacy+'</p>':'')+
        (e.hazard?'<p class="warning">Something heard you. A wave of perfect imitations displaces nearly half the new households.</p>':'')+
        '<p class="effect">'+(effect(e.diff)||'The family holds steady')+'</p><button class="summary report" data-action="census">'+pretty(e.pop)+' descendants'+(e.passage?' · '+e.passage:e.reach>1?' · '+e.reach+' inhabited suns':'')+icon('arrow')+'</button>'+
        '<button class="primary" data-action="next">'+(at===11?'Discover their fate':'Continue to '+years[at+1])+icon('arrow')+'</button>';
    } else {
      const spent=s.omens.find(o=>o.step===at);
      html+='<div class="eyebrow">'+eras[at]+' &nbsp; / &nbsp; '+years[at]+'</div><h2 tabindex="-1">'+card[0]+'</h2><p>'+card[1]+'</p>'+
        '<div class="choices">'+card.slice(2).map(choiceButton).join('')+'</div>'+
        '<button class="text" data-action="omen" '+(spent||!s.signs?'disabled':'')+'>'+icon('emblem')+' '+(spent?omens[spent.index][0]:s.signs?'Send an omen':'All omens spent')+' &nbsp;·&nbsp; '+s.signs+' left</button>';
    }
    $('story').innerHTML=html;
    const c=$('portrait');
    if(window.SilencePortrait)window.SilencePortrait(c.getContext('2d'),128,128,s,at);
    else c.hidden=true;
  }
  function render(){
    openSpot=null; $('detail').hidden=true;
    renderStory();
    $('census').innerHTML=icon('line')+'<span>'+fmt(s.pop)+' kin<small>'+(s.phase==='choice'?(s.ward<0?'Guide a branch':houses.names[s.ward]):'View census')+'</small>';
    $('age').textContent=years[s.step];
    $('timeline').innerHTML=years.map((y,i)=>'<button data-memory="'+i+'" class="'+(i===s.step?'now':i<s.step?'done':'')+'" '+
      (i===s.step?'aria-current="step" ':'')+(s.history[i]?'':'disabled ')+'aria-label="'+y+' · '+eras[i]+'" title="'+y+' · '+eras[i]+'"><i></i></button>').join('');
    $('status').innerHTML=stats.map((k,i)=>'<button class="stat" data-stat="'+k+'" style="--level:'+s[k]+'%;--color:'+['#e3bf83','#91c6c4','#ef9163','#c1b2e9'][i]+'"><span>'+labels[k]+(k==='noise'&&risk()?' !':'')+'</span><b>'+s[k]+'<small></small></b><i></i></button>').join('');
    draw();
  }
  const suns=['Hearth','Shallows','Tern','The Wake','Cinder','Choir'];
  const sites={star:'The fallen star',hearth:'The family hearth',river:'The double river'};
  function spotName(id) {
    return view==='valley'?sites[id]:view==='stars'?suns[Number(id)]:Number(id)<=s.step?names[Number(id)]:years[Number(id)];
  }
  function showForecast(btn){
    const choice=btn&&s.phase==='choice'?moments[s.step][Number(btn.dataset.choice)+2]:null;
    const change=choice?preview(choice[2],choice[3]):{};
    for(const button of $('status').children){
      const n=change[button.dataset.stat]||0;
      const hint=button.querySelector('small');
      hint.textContent=n?signed(n):'';
      hint.className=n<0?'negative':'';
    }
  }
  for(const name of ['focusin','pointerover'])$('story').addEventListener(name,e=>showForecast(e.target.closest('[data-choice]')));
  for(const name of ['focusout','pointerleave'])$('story').addEventListener(name,()=>showForecast(null));
  function shimmer(){
    const layer=$('light');
    if(layer.dataset.view===view&&layer.dataset.seed===String(s.seed))return;
    layer.dataset.view=view; layer.dataset.seed=s.seed;
    layer.innerHTML=view==='line'?'':Array.from({length:18},(_,i)=>{
      const sky=view==='stars',x=sky?random(6500+i)*100:i<9?30.7+(random(6500+i)-.5)*5:61.9+(random(6500+i)-.5)*8;
      const y=sky?random(6520+i)*96:i<9?67+random(6520+i)*2:50+random(6520+i)*4;
      return '<i style="left:'+x+'%;top:'+y+'%;animation-delay:-'+random(6540+i)*6+'s;animation-duration:'+(3+random(6560+i)*4)+'s"></i>';
    }).join('');
  }
  function draw(){
    if(sound)window.SilenceScore?.update(s,view);
    const scene=$('scene'),ctx=scene.getContext('2d');
    const w=scene.clientWidth,h=scene.clientHeight;
    if(!w||!h)return;
    const d=Math.min(2,window.devicePixelRatio||1);
    scene.width=Math.round(w*d); scene.height=Math.round(h*d);
    ctx.scale(d,d);
    const painter=({valley:window.SilenceValley, stars:window.SilenceAtlas,line:window.SilenceLineage})[view];
    const anchors=painter?painter(ctx,w,h,s,names,years):[];
    shimmer();
    $('place').innerHTML='<small>'+(
      view==='stars'?(s.reach+' inhabited '+(s.reach===1?'sun':'suns')+(canTravel()?' · Range '+range():'')):view==='line'?'The river family':years[s.step]+' &nbsp; / &nbsp; '+eras[s.step])+'</small><strong>'+
      (view==='stars'?(s.step<6?'The night sky':s.target?'To '+suns[s.target]:canTravel()&&s.phase==='choice'?'Plot a course':'The six suns'):view==='line'?fmt(s.pop)+' descendants':places[s.step])+'</strong>';
    document.querySelectorAll('.viewbar button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.view===view)));
    $('spots').innerHTML=(anchors||[]).map(({x,y,id})=>'<button data-spot="'+id+'" class="'+(view==='line'?'branch':'dot')+'" style="left:'+(100*x)+'%;top:'+(100*y)+'%" aria-label="Inspect '+spotName(id)+'"><span>'+spotName(id)+'</span></button>').join('');
  }
  function setView(next){
    view=next;
    openSpot=null; $('detail').hidden=true; draw(); cue('view');
  }
  const omens=[
    ['Shelter the hearth','Old disagreements dissolve in a shared dream.',{kin:15}],
    ['Open a hidden door','A new idea arrives years before its inventor.',{craft:13}],
    ['Fold the signal','For one night, light flies in small circles.',{noise:-18}],
    ['Lend another mind','The family wakes with memories from a distant shore.',{bond:12,noise:4}]
  ];
  function omen(){
    if(!s.signs||s.phase!=='choice'||s.omens.some(o=>o.step===s.step))return;
    show('Send an omen','<p>You can intervene three times across the family’s history. Choose one sign for this age before the decision.</p><div class="options">'+omens.map(([title,desc,delta],i)=>
      '<button data-omen="'+i+'" '+(effect(actual(delta))&&!(i===3&&s.bond===100)?'':'disabled')+'><strong>'+title+' · '+
      (i===3&&s.bond===100?'Accord at maximum':effect(actual(delta))||'At the limit')+'</strong><span>'+desc+'</span></button>').join('')+'</div>');
  }
  function useOmen(i){
    if(!s.signs||s.phase!=='choice'||s.omens.some(o=>o.step===s.step)||!omens[i])return;
    const [title,,delta]=omens[i];
    const change=actual(delta);
    if(!effect(change)||(i===3&&s.bond===100))return;
    apply(change); s.signs--; s.omens.push({step:s.step,index:i});
    $('modal').close(); save(); render(); cue('omen',i); notify(title+' · '+effect(change));
  }
  function census(){
    const r=current()?.report;
    const color=['#efc27e','#87d9cd','#c7b5ee'];
    const shares='<div class="shares">'+s.houses.map((count,i)=>'<i style="width:'+(count/s.pop*100)+'%;background:'+color[i]+'"></i>').join('')+'</div>';
    const counts=s.houses.map((count,i)=>'<div class="row"><i style="background:'+color[i]+'"></i><b>'+houses.names[i]+'</b><span>'+(r?pretty(r.start[i])+' → ':'')+pretty(count)+'</span></div>').join('');
    if(r){
      const points=[r.start.reduce((n,x)=>n+x,0),...r.moves];
      const peak=Math.max(...points);
      const graph='<div class="growth" role="img" aria-label="Family population at intervals, from '+pretty(points[0])+' to '+pretty(r.pop)+'">'+points.map(n=>'<i title="'+pretty(n)+' family members" style="height:'+(n/peak*100)+'%"></i>').join('')+'</div>';
      show('The family census','<p class="eyebrow">'+pretty(r.span)+' years · '+pretty(s.pop)+' descendants</p>'+graph+shares+counts+
        '<article><h3>'+r.name+'</h3><p>'+houses.names[r.target]+(r.lost?' lost '+pretty(r.lost)+(r.lost===1?' person. ':' people. '):' survived without losses. ')+(r.ward===r.target&&r.lost?'Your care sheltered the rest. ':r.fostered?(r.fostered===1?'One relative':pretty(r.fostered)+' relatives')+' moved in to help. ':'')+(r.imitations?pretty(r.imitations)+' people disappeared in the wave of imitations.':'')+'</p><p>'+r.custom+'</p></article>');
      return;
    }
    const f=houses.forecast(s,random);
    show('Three branches','<p class="eyebrow">'+pretty(s.pop)+' family members</p>'+shares+counts+
      '<article><h3>'+f.name+'</h3><p>'+houses.names[f.target]+' face danger. Guard one branch for this age to reduce losses and gain its gift, or divide your care equally. You can change this before choosing.</p></article>'+
      '<div class="options">'+[0,1,2,-1].map(i=>'<button data-ward="'+i+'" aria-pressed="'+(s.ward===i)+'">'+(i===-1?'Share care equally':houses.names[i]+' · +3 '+houses.work[i])+(s.ward===i?' ✓':'')+'</button>').join('')+'</div>');
  }
  function protect(i){
    if(s.phase!=='choice')return;
    s.ward=i; $('modal').close(); save(); render(); cue('inspect',i+1);
    notify(i===-1?'Care shared equally':houses.names[i]+' receive your protection');
  }
  const descriptions={
    kin:'A close family grows faster. In the space age, a united household helps distant settlements survive.',
    craft:'Knowledge feeds the valley and lets the family cross to distant suns. Reach 75 insight by the Solar Age for a second ship.',
    noise:'How far your voice carries. Above 55, a signal that outruns your accord can draw imitators. A loud family with few allies faces the Great Filter.',
    bond:'How well your descendants understand other minds. Accord protects them from imitation and makes travel easier. Visit the Stars to make contact.'
  };
  function help(){
    show('How to play','<p>You are the presence inside a fallen star. Guide one family through twelve decisions. Keep them alive and decide what the silence between stars means.</p>'+
      '<p>Choose an action or press <b>1–3</b>. Its effects are printed underneath. Read the result and continue with <b>Enter</b>. Spend your three omens when the family needs help.</p>'+
      '<p>Use <b>Guide a branch</b> to protect one part of the family from an approaching crisis. Check the census after a decision to see how each branch fared.</p>'+
      '<p>Inspect a glowing marker in the Valley, meet other minds in the Stars, or trace an ancestor in Lineage. Press <b>?</b> for this guide, <b>Esc</b> to close.</p>'+
      '<p>From First Orbit through the Diaspora, choose a linked sun or let the family take the shortest crossing. Each point of insight adds one unit of range. Kinship adds a quarter point and accord adds just over half. A solved echo shortens that route by 15.</p>'+
      '<p>A diamond marks a choice that uses an ancestor’s gift. Its bonus is included in the numbers. After an ending you can revisit any choice from the chronicle.</p>'+
      stats.map(k=>'<article><h3>'+labels[k]+'</h3><p>'+descriptions[k]+'</p></article>').join(''));
  }
  function menu(){
    show('The Children of Silence','<p>'+(canSave?'Your line is saved automatically in this browser.':'Browser storage is unavailable. Progress lasts until you close the page.')+'</p>'+
      '<div class="options"><button data-action="help">How to play</button><button data-action="journal">Family chronicle</button><button data-action="again">Begin another lineage</button></div>'+
      '<p class="eyebrow">World '+s.seed+' · '+s.history.length+' decisions</p>'+
      (s.runs.length?'<article><h3>'+s.runs.length+' of 8 endings found</h3><p>'+s.runs.join(' · ')+'</p></article>':''));
  }
  function again(){
    show('Begin another lineage?', '<p>A new history will replace this one. Your current progress will be lost.</p><div class="options"><button data-action="restart">Begin in a new valley</button><button data-action="repeat">Replay the same world</button><button data-action="close">Keep this family</button></div>');
  }
  function restart(repeat){
    $('modal').close(); s={...fresh(repeat?s.seed:0),runs:s.runs}; view='valley'; save(); render();
    window.scrollTo(0,0);
  }
  function inspect(id){
    if(openSpot===id){ hideDetail(); return; }
    openSpot=id;
    const i=Number(id);
    let title=spotName(id), body='',cta='';
    if(view==='valley'){
      body=({
        hearth:'The line has grown to '+pretty(s.pop)+' people. '+(s.kin>70?'No one eats alone.':s.kin>40?'They share a name and a handful of songs.':'Most cousins would pass as strangers.'),
        river:s.step<3?'An uphill current runs under the water. In its reflection, people are already leaving the valley.':s.step<7?'Each bridge casts two shadows. The older shadow still shows a path of stepping stones.':'The river is the only thing the family has never learned to copy. It flows through every map of home.',
        star:'Something fell here before the bell had a voice. In its black facets, five distant suns are still dreaming. Each offers a chance to learn an alien custom.'
      })[id];
      if(id==='star')cta='<button class="link" data-view="stars">Look through the shard '+icon('arrow')+'</button>';
      if(id==='hearth')cta='<button class="link" data-view="line">Trace the family '+icon('arrow')+'</button>';
    } else if(view==='line'){
      const e=s.history[i];
      title=i<=s.step?names[i]+' · '+years[i]:'A future branch';
      body=e?jobs[i]+' · '+e.title+'. '+e.description:i===s.step?names[i]+' is the family’s '+jobs[i]+'. This page of the chronicle is still unwritten.':'The shard will open this page in '+years[i]+'.';
      if(e)cta='<button class="link" data-memory="'+i+'">'+(s.ended?'Revisit this moment':'Read this entry')+' '+icon('arrow')+'</button>';
    } else {
      const known=s.echoes.find(e=>e.star===i);
      title=suns[i]+(s.settled.includes(i)?' · Inhabited':' · Distant');
      body=known?known.text:i===0?'The sun above the Reed Valley. The light that touches the river takes eight minutes to get there.':s.ended?'A voice the family never heard. Revisit an earlier decision to hear this echo.':'The shard holds an echo from this sun. Enter it to learn a custom and change the family’s future.';
      if(i===0)cta='<button class="link" data-view="valley">Return to the valley '+icon('arrow')+'</button>';
      else if(known)cta='<div class="effect">'+effect(known.changes)+'</div>';
      else if(window.SilenceContact&&s.phase==='choice')cta='<button class="link" data-contact="'+i+'">Enter the echo '+icon('arrow')+'</button>';
      else if(!s.ended)body+=' Echoes open before each decision.';
      if(canTravel()&&!s.settled.includes(i)&&s.phase==='choice'){
        if(linked(i)){
          body+=' Crossing needs '+distance(i)+' range. You have '+range()+' before this decision.';
          cta+='<button class="link" data-route="'+i+'">'+(s.target===i?'Clear course':'Plot course to '+suns[i])+' '+icon('arrow')+'</button>';
        }else body+=' Reach a neighboring sun to open this route.';
      }
    }
    $('detail').innerHTML='<button aria-label="Close detail" class="close" data-action="hide">'+icon('close')+'</button><h3>'+title+'</h3><p>'+body+'</p>'+cta;
    $('detail').hidden=false;
    cue('inspect',Number.isFinite(i)?i:0);
  }
  function hideDetail(){ openSpot=null; $('detail').hidden=true; }
  function contact(i){
    if(!window.SilenceContact||s.surveyed.includes(i)||s.phase!=='choice')return;
    show(suns[i],'<div id="encounter"></div>');
    window.SilenceContact($('encounter'),i,s,result=>{
      if(s.surveyed.includes(i))return;
      const changes=actual(result.changes);
      s.surveyed.push(i); s.echoes.push({...result,changes,star:i,step:s.step});
      apply(changes); save(); render();
      cue('contact',i);
      show(result.title,'<p>'+result.text+'</p><p class="effect">'+effect(changes)+'</p>'+(s.step<=10&&!s.settled.includes(i)?'<p>The route to '+suns[i]+' is now 15 units shorter.</p>':'')+'<div class="options"><button data-action="close">Return to the stars</button></div>');
    });
  }
  let sound=false;
  function cue(name,i=s.step){ if(sound)window.SilenceScore?.cue(name,i); }
  function toggleSound(){
    if(sound){ window.SilenceScore?.disable(); sound=false; }
    else { sound=!!window.SilenceScore?.enable(s,view); if(!sound)notify('Audio is unavailable in this browser.'); }
    const label=sound?'Mute sound':'Enable sound';
    $('audio').setAttribute('aria-label',label);
    $('audio').title=label;
    $('audio').setAttribute('aria-pressed',String(sound));
    $('audio').innerHTML=icon(sound?'sound':'quiet');
  }
  function toWorld(){
    window.scrollTo(0,0);
    document.querySelector('.viewbar [aria-pressed="true"]').focus({preventScroll:true});
  }
  const actions={next:advance,help,journal,menu,again,census,up:toWorld,repeat:()=>restart(true),restart:()=>restart(false),omen,hide:hideDetail,audio:toggleSound,close:()=>$('modal').close(),closeModal:()=>$('modal').close()};
  document.addEventListener('click',event=>{
    if(event.target.closest('#encounter'))return;
    const button=event.target.closest('button');
    if(!button){ if(event.target===$('modal'))$('modal').close(); return; }
    const d=button.dataset;
    if(d.choice!==undefined)choose(Number(d.choice));
    else if(d.view)setView(d.view);
    else if(d.spot!==undefined)inspect(d.spot);
    else if(d.omen!==undefined)useOmen(Number(d.omen));
    else if(d.ward!==undefined)protect(Number(d.ward));
    else if(d.contact!==undefined)contact(Number(d.contact));
    else if(d.route!==undefined)plotCourse(Number(d.route));
    else if(d.memory!==undefined)memory(Number(d.memory));
    else if(d.rewind!==undefined)rewind(Number(d.rewind));
    else if(d.stat)show(labels[d.stat]+' · '+s[d.stat],'<p>'+descriptions[d.stat]+'</p>');
    else if(d.action||button.id)actions[d.action||button.id]?.();
  });
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.metaKey||event.ctrlKey||event.repeat||$('modal').open)return;
    const k=event.key;
    if(k==='?')help();
    else if(k==='Escape')hideDetail();
    else if(['1','2','3'].includes(k))choose(Number(k)-1);
    else if(k==='Enter'&&s.phase==='result'&&event.target.tagName!=='BUTTON'){ event.preventDefault(); advance(); }
  });
  let frame=0;
  function resize(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw);}
  if(window.ResizeObserver)new ResizeObserver(resize).observe($('scene'));
  else window.addEventListener('resize',resize);
  render(); save();
})();

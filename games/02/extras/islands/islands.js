'use strict';

(() => {
  const $=id=>document.getElementById(id);
  const V=Voyage;
  const paths={
    people:'<circle cx="12" cy="7" r="3.3"/><path d="M6 21v-3a6 6 0 0 1 12 0v3H6ZM5 5a2.8 2.8 0 0 0 0 5.6M19 5a2.8 2.8 0 0 1 0 5.6M4 13q-3 .8-3 5v1h2M20 13q3 .8 3 5v1h-2"/>',
    person:'<circle cx="12" cy="6.8" r="4" fill="currentColor"/><path d="M5 22v-3a7 7 0 0 1 14 0v3Z" fill="currentColor"/>',
    flags:'<path d="M6 22 3 5M3 5Q6 1 10 3L13 5 10 9Q6 7 4 11M18 22l3-17M21 5q-5-3-8-1l-1 6q5-2 8 1M9 15h6M10 19h4"/><circle cx="3" cy="4" r="1" fill="currentColor"/><circle cx="21" cy="4" r="1" fill="currentColor"/>',
    chart:'<path d="M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3ZM8 2v17M16 5v17M5 10v3M11 8l2 3M19 13v2"/>',
    down:'<path d="m6 9 6 6 6-6"/>',
    right:'<path d="m9 5 7 7-7 7"/>',
    book:'<path d="M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15M5 8l4 1M5 12l4 1M15 9l4-1M15 13l4-1"/>',
    restart:'<path d="M3 3v6h6M3.3 8.5a9.3 9.3 0 1 1 .2 8"/>',
    undo:'<path d="m9 4-6 6 6 6M4 10h10q7 0 7 6v3"/>',
    quill:'<path d="M3 22 17 7M7 17Q5 8 15 4l7-2q0 7-4 10h-4l1 2q-3 4-8 3ZM10 22h11"/>',
    tide:'<path d="M2 12Q8 12 10 6q4-6 10-2-5 0-5 5t7 3M2 16q3 2 6 0t6 0 8 0M2 20q3 2 6 0t6 0 8 0"/><path d="M6 13q3 0 5-3"/>',
    danger:'<path d="M12 3 1.5 21h21ZM12 9v5M12 17v.5"/>',
    check:'<path d="m4 12 5 5L21 5"/>',
    close:'<path d="m5 5 14 14M5 19 19 5"/>',
    home:'<path d="M2 11 12 2l10 9M5 9v12h14V9M10 21v-7h4v7"/>',
    ferry:'<path d="M2 15q10 3 20 0l-3 4H5ZM11 15V2M11 3 3 13q4-1 8 0M14 5q5 3 6 8l-6-1ZM2 22q3 1 5 0t5 0 5 0 5 0"/>',
    build:'<path d="m1 11 8-8 5 5M3 10v9h12v-8M6 19v-5h4v5M14 9l5-6 4 6M16 9l-3 5h10l-3-5M19 14v5M1 22h21"/>',
    link:'<path d="M1 12q11-10 22 0M2 12V6m20 6V6M3 11v7m18-7v7M2 15q10-9 20 0M2 19q3 2 5 0t5 0 5 0 5 0M7 9v3m5-4v2m5-1v3"/>',
    rise:'<path d="M3 12h17M14 6l6 6-6 6"/>',
    shuffle:'<path d="M2 6h3c6 0 7 12 13 12h4M2 18h3q2 0 4-3M15 8q1-2 4-2h3M19 3l3 3-3 3M19 15l3 3-3 3"/>',
    minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
    star:'<path d="m12 1 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/><circle cx="12" cy="12" r="2"/>'
  };
  function icon(id,size=21) {
    return '<i aria-hidden="true"><svg viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+paths[id]+'</svg></i>';
  }
  $('seal').innerHTML='<svg viewBox="0 0 60 60" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="30" cy="30" r="27"/><circle cx="30" cy="30" r="24" stroke-width=".6"/><path d="M9 34q5-5 11 0t11 0 11 0 9 0M13 40q4-4 10 0t11 0 12 0M19 46q5 3 11 0t11 0M30 8v7M16 16l5 5M44 16l-5 5M10 26h6M44 26h6M23 12l2 5M37 12l-2 5"/><path d="M19 30a11 11 0 0 1 22 0q-4-3-10 0t-12 0" fill="currentColor" stroke="none"/><path d="M30 0l3 4-3 4-3-4ZM30 52l3 4-3 4-3-4Z" fill="currentColor"/></svg>';
  function arms(id,size=53){
    const c=V.cultures[id];
    const emblem=[
      '<circle cx="20" cy="20" r="6" fill="currentColor"/><path d="M20 10v-3m0 23v3M10 20H7m23 0h3M13 13l-2-2m16 2 2-2M13 27l-2 2m16-2 2 2"/>',
      '<path d="M20 33V14M20 24Q7 25 9 13Q18 14 20 24ZM20 28Q33 28 31 16Q22 17 20 28ZM20 17Q14 12 20 7Q26 12 20 17Z" fill="currentColor"/>',
      '<path d="M24 9a11 11 0 1 0 6 18A12 12 0 0 1 24 9Z" fill="currentColor"/><path d="M29 12v8m-4-4h8"/>'
    ][id];
    return '<svg aria-hidden="true" width="'+size+'" height="'+Math.round(size*1.14)+'" viewBox="0 0 40 46"><path d="M2 3Q20 0 38 3V23Q38 35 20 44Q2 35 2 23Z" fill="'+c.ink+'" stroke="#543e26" stroke-width="1.4"/><path d="M5 6Q20 3 35 6V23Q35 33 20 40Q5 33 5 23Z" fill="'+c.cloth+'" stroke="#ffdf91" stroke-width="1.4"/><path d="M20 5V40Q35 33 35 23V6Z" fill="#2c1f181a"/><g stroke="#ffedb5" stroke-width="1.9" color="#ffedb5" stroke-linecap="round" fill="none">'+emblem+'</g></svg>';
  }
  const sizes={people:34,flags:34,chart:22,book:23,restart:22,down:15,tide:34,right:15,undo:17,quill:22};
  document.querySelectorAll('[data-icon]').forEach(el=>{el.outerHTML=icon(el.dataset.icon,sizes[el.dataset.icon]);});
  document.documentElement.style.setProperty('--grain','url('+SeaChart.noisyPaper().toDataURL()+')');
  const goal='Save at least 30 settlers and link all 3 cultures by the eighth tide.';
  const tales=[
    'The last salt pans shine like mirrors. Families mark the steps of their doorways with charcoal.',
    'Children in the fir groves hang little bells in the trees. The fog carries their sound across the water.',
    'At low water the fishers tie their skiffs to the old market cross.',
    'From the citadel, watchkeepers send news by a chain of little fires.',
    'Boatbuilders are taking their sheds apart. Each plank will find a place in a new hull.',
    'The cliff granaries open their great doors. There is room for strangers by the hearths.',
    'The weavers unpick the awnings of the old bazaar. Tomorrow the cloth will be a sail.'
  ];
  const sinkTales=[
    'The last white salt pans vanish. A ferry bell rings across the shallows.',
    '', 'A market bell sounds once underwater, then falls quiet.', '',
    'The shipyard slips beneath the foam. Its last boats are already at sea.',
    '', 'Dyed wool streams from the drowned loom houses like ribbons of kelp.'
  ];
  let s,sel=0,mode=null,amount=1,hover=null,history=[],kind='',lastNote='',finished=false;
  const dialog=$('dialog');
  const number=(n,word)=>n+' '+word+(n===1?'':'s');
  const next=()=>Math.min(s.turn+1,V.tides);
  const dry=i=>V.cap(i,s.turn)>0;
  const muted=()=>document.hidden||dialog.open;
  const ann=str=>{$('live').textContent=str;};
  const pageSeed=new URLSearchParams(location.search).get('seed');
  const initialSeed=/^[1-9][0-9]{0,5}$/.test(pageSeed)?Number(pageSeed):1742;
  const randomSeed=()=>1+(crypto.getRandomValues(new Uint32Array(1))[0]%999999);
  function open(type,heading,body,eyebrow='The Broken Sea',wide=false,required=false){
    kind=type;
    dialog.classList.toggle('wide',wide);
    $('close').hidden=required;
    $('contents').innerHTML='<div class="overline">'+eyebrow+'</div><h2 id="heading">'+heading+'</h2>'+body;
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
    (dialog.querySelector('input')||dialog.querySelector('.choice,.primary')||$('close')).focus({preventScroll:true});
  }
  function close(){
    kind='';
    if(dialog.open)dialog.close();
  }
  function button(action,label,cls='primary') {
    return '<button class="'+cls+'" data-do="'+action+'">'+label+'</button>';
  }
  function newGame(seed){
    close();
    s=V.start(seed);
    history=[];mode=null;hover=null;sel=0;finished=false;lastNote=goal;
    render();
    ann('Chart '+seed+'. '+goal);
  }
  function panel(p){
    const i=s.islands[sel],c=V.cultures[i.culture],capacity=V.cap(i,s.turn),after=p.space[sel];
    const t=next();
    $('population').innerHTML=V.total(s)+' <small>/ 36</small>';
    const currentLinks=V.unity(s);
    $('unity').innerHTML=currentLinks+' <small>/ 3</small>'+(currentLinks>p.joined?' <span class="falling">→ '+p.joined+'</span>':'');
    $('unity').parentElement.parentElement.title='Cultures linked now and after this tide. Select for details.';
    $('seedText').innerHTML='<span class="chartWord">Chart </span>'+s.seed;
    $('seed').setAttribute('aria-label','Chart '+s.seed+'. Start another voyage');
    $('tideNum').innerHTML='Tide '+t+' <small>of 8</small>';
    $('progress').innerHTML=Array.from({length:8},(_,j)=>'<i class="'+(j<s.turn?'past':j===s.turn?'current':'')+'"></i>').join('');
    const danger=s.islands.filter(f=>p.losses[f.id]>0);
    const fragile=currentLinks>p.joined;
    const warning=p.lost>0||fragile;
    const alert=p.lost?p.lost+' at risk'+(danger.length===1?' at '+danger[0].name:' on '+danger.length+' islands'):
      fragile?'A cultural link will break':p.safe?p.safe+' will escape by passage':finished?'The sea has settled':'All settlers safe this tide';
    $('risks').classList.toggle('warning',warning);
    $('risks').innerHTML=icon(warning?'danger':'check',19)+'<span>'+alert+'</span>'+icon('right',14);
    $('risks').title='See the flood forecast and rescue routes';
    $('arms').innerHTML=arms(i.culture);
    $('region').textContent=c.name+' · '+(i.rock?'High island':'Low island');
    $('region').style.color=c.ink;
    $('name').textContent=i.name;
    let prediction=number(after,'home')+' after tide '+t;
    if(!after)prediction='Submerges this tide';
    if(p.losses[sel])prediction+=' · '+p.losses[sel]+' at risk';
    else if(p.rescued[sel])prediction+=' · '+p.rescued[sel]+' rescued';
    else if(i.rock)prediction+=' · '+i.refuges+'/4 refuges';
    else if(after)prediction+=' · Sinks at tide '+i.profile.indexOf(0);
    if(finished)prediction='The tide has turned.';
    $('homes').innerHTML='<div class="row"><span>'+icon('people',18)+'<b>'+i.residents+'</b> '+(i.residents===1?'settler':'settlers')+'</span><span>'+icon('home',17)+'<b>'+capacity+'</b> '+(capacity===1?'home':'homes')+'</span></div><p class="'+(p.losses[sel]?'hazard':p.rescued[sel]?'safe':'')+'">'+prediction+'</p>';
    $('ordersHead').innerHTML=number(s.orders,'order')+' left <span aria-hidden="true">'+Array.from({length:Math.max(s.orders+history.length,2)},(_,j)=>'<b class="'+(j<s.orders?'left':'')+'"></b>').join('')+'</span>';
    $('undo').disabled=!history.length||finished;
    const available=m=>s.islands.some(b=>V.allowed(s,m,sel,b.id));
    const build=i.rock&&i.refuges<V.maxBuild;
    function action(id,title,info,key,ok) {
      return '<button data-do="'+id+'" class="order" '+(ok&&s.orders&&!finished?'':'disabled')+'>'+icon(id,33)+'<span><strong>'+title+'</strong><small>'+info+'</small></span><kbd aria-hidden="true">'+key+'</kbd></button>';
    }
    const maxMove=Math.min(s.ferry,i.residents);
    if(!mode){
      $('actions').innerHTML=
        action('ferry','Ferry settlers',!i.residents?'No settlers here':s.orders&&!available('ferry')?'No homes free elsewhere':'Move up to '+s.ferry+' to another island','F',available('ferry'))+
        action('build','Build refuge',!i.rock?'Select a high island to build':!build?'All four refuges built':'+2 permanent homes here','B',build)+
        action('link','Open passage',s.orders&&!available('link')?'All passages open':'Link islands · rescue '+s.rescue+' per tide','P',available('link'));
    } else {
      const picker=mode==='ferry';
      $('actions').innerHTML='<div class="picker">'+icon(mode,36)+'<strong>'+(picker?'Ferry from ':'Passage from ')+i.name+'</strong>'+
        (picker?'<div class="amount"><button data-do="less" aria-label="Fewer settlers" '+(amount<=1?'disabled':'')+'>'+icon('minus',18)+'</button><output>'+number(amount,'settler')+'</output><button data-do="more" aria-label="More settlers" '+(amount>=maxMove?'disabled':'')+'>'+icon('plus',18)+'</button></div><p>Choose an island. Only settlers with room to land will sail.</p>':
        '<p>Choose a second island. Up to '+s.rescue+' can escape each tide if there is space. The passage closes when either shore sinks.</p>')+'</div>';
    }
    $('instruction').hidden=!mode;
    $('instruction').innerHTML=mode?'<span>'+(mode==='ferry'?'Choose where to land':'Choose a shore to link')+'</span><button data-do="cancel">Cancel '+icon('close',15)+'</button>':'';
    $('message').textContent=mode==='link'?'Connect the three high islands to keep the cultures united.':mode==='ferry'?'Choose a landing. The number on each island shows how many can sail.':lastNote;
    $('rise').dataset.do=finished?'result':mode?'cancel':'rise';
    $('rise').innerHTML=finished?'View outcome '+icon('right',18):mode?'Cancel order '+icon('close',18):'Advance tide '+icon('rise',22)+'<kbd aria-hidden="true">E</kbd>';
  }
  function draw(){
    return SeaChart.draw(s,sel,mode,hover);
  }
  function preview(id){
    const sample={...s,islands:s.islands.map(i=>({...i})),links:s.links.slice(),log:[]};
    V.order(sample,mode,sel,id,amount);
    const p=V.project(sample);
    const arrival=sample.islands[id].residents-s.islands[id].residents;
    const ends=Math.min(...[s.islands[sel],s.islands[id]].map(i=>i.rock?Infinity:i.profile.indexOf(0)));
    const moved=p.journeys.find(j=>(j.from===sel&&j.to===id)||(j.from===id&&j.to===sel))?.n||0;
    const risk=p.losses[id];
    let label,description;
    if(mode==='ferry'){
      label='+'+arrival+(risk?' · '+risk+' at risk':' here');
      description=number(arrival,'settler')+' will land. '+number(risk,'settler')+' at risk here after the tide.';
    }else{
      label=moved?'Rescue '+moved:ends===Infinity?'High passage':'Until tide '+ends;
      description=(ends===Infinity?'Permanent route. ':'Closes after tide '+ends+'. ')+moved+' will cross this tide.';
    }
    return {label,description:description+' '+p.lost+' at risk across all islands. '+p.joined+' cultures linked after the tide.'};
  }
  function markers(p){
    const rects=draw();
    const out=$('markers');
    for(const z of rects){
      const i=s.islands[z.id],id=i.id;
      let el=$('marker'+id);
      if(!el){
        el=document.createElement('button');el.id='marker'+id;el.dataset.island=id;out.append(el);
      }
      const here=id===sel,eligible=mode&&V.allowed(s,mode,sel,id);
      const full=V.cap(i,s.turn);
      const losses=p.losses[id];
      const outcome=eligible?preview(id):null;
      const count=eligible?outcome.label:icon('person',14)+i.residents+' / '+full+(losses?'<b>−'+losses+'</b>':p.rescued[id]?'<b>↗ '+p.rescued[id]+'</b>':'');
      const status=!full?'Submerged':number(i.residents,'settler')+', '+number(full,'home')+'. '+(losses?losses+' at risk. ':'')+(eligible?outcome.description:'');
      el.className='marker'+(!full?' ruin':eligible?' destination':mode&&!here?' faded':'');
      el.disabled=!full||!!(mode&&!eligible&&!here);
      el.style.top=z.anchor+'px';el.style.left=z.x+'px';
      el.setAttribute('aria-label',(id+1)+'. '+i.name+', '+V.cultures[i.culture].name+', '+(i.rock?'high':'low')+' island. '+status);
      el.dataset.key=id+1;
      el.title=(id+1)+' · '+i.name+' · '+(i.rock?'High island':'Low island')+' · '+status;
      el.setAttribute('aria-pressed',String(here));
      el.innerHTML='<span class="ribbon">'+(full?arms(i.culture,16):'')+i.name+'</span><span class="headcount">'+(full?count:'Submerged')+'</span>';
      const width=el.offsetWidth;
      el.style.left=Math.min(out.clientWidth-width/2-5,Math.max(width/2+5,z.x))+'px';
    }
  }
  function render(note,focusKey){
    if(note){lastNote=note;ann(note);}
    const p=V.project(s);
    panel(p);markers(p);
    if(focusKey){
      const target=document.querySelector('[data-do="'+focusKey+'"]:enabled')||$('marker'+sel);
      target.focus({preventScroll:true});
    }
  }
  function cancel(){
    if(!mode)return;
    const old=mode;mode=null;hover=null;render('',old);
  }
  function chooseIsland(id,keyboard=false){
    const i=s.islands[id];
    if(!i||!dry(i))return;
    if(mode){
      if(id===sel){cancel();return;}
      if(!V.allowed(s,mode,sel,id)){
        ann('Choose a highlighted destination.');
        return;
      }
      issue(mode,id);
      if(keyboard)$('marker'+sel).focus({preventScroll:true});
    }else{
      sel=id;hover=null;
      render();
      if(keyboard)$('marker'+sel).focus({preventScroll:true});
      ann($('marker'+sel).getAttribute('aria-label')+' '+$('homes').querySelector('p').textContent);
    }
  }
  function issue(kind,id){
    const snapshot={s:structuredClone(s),sel,lastNote};
    const message=V.order(s,kind,sel,id,amount);
    if(!message)return;
    history.push(snapshot);
    mode=null;hover=null;
    render(message,kind);
  }
  function startOrder(type) {
    if(mode||finished||!s.orders)return;
    const disabled=document.querySelector('[data-do="'+type+'"]').disabled;
    if(disabled){ann('That order is unavailable here.');return;}
    if(type==='build'){issue(type);return;}
    mode=type;
    amount=Math.min(s.ferry,s.islands[sel].residents);
    hover=null;
    render();
    ann('Choose a destination for '+(type==='ferry'?'the ferry.':'the passage.'));
    const first=s.islands.find(i=>V.allowed(s,type,sel,i.id));
    $('marker'+first.id).focus({preventScroll:true});
    const area=$('map').getBoundingClientRect();
    if(area.top<0&&area.height<innerHeight) $('map').scrollIntoView({block:'start'});
  }
  function undo(){
    if(!history.length||finished)return;
    mode=null;hover=null;
    const old=history.pop();
    s=old.s;sel=old.sel;lastNote=old.lastNote;
    render('',history.length?'undo':'');
    ann('Last order undone. '+number(s.orders,'order')+' left.');
  }
  function mostAtRisk(){
    const p=V.project(s);
    const ids=s.islands.filter(i=>p.losses[i.id]>0).sort((a,b)=>p.losses[b.id]-p.losses[a.id]).map(i=>i.id);
    return ids[0];
  }
  function advance(){
    if(mode||finished)return;
    const p=V.project(s);
    if(p.lost||p.joined<V.unity(s)||(p.t===V.tides&&p.joined<3)){
      const places=s.islands.filter(i=>p.losses[i.id]).map(i=>number(p.losses[i.id],'settler')+' at '+i.name).join(' and ');
      const fading=p.joined<V.unity(s);
      const divided=p.t===V.tides&&p.joined<3;
      const costs=p.lost?'<p class="goal">'+places+' will be lost when the tide rises.</p><p>'+number(V.total(s)-p.lost,'settler')+' will remain.</p>':'';
      const links=divided?'<p>The high islands will finish with '+p.joined+' of 3 cultures linked. The challenge requires all three.</p>':fading?'<p>A passage will disappear beneath the water. Only '+p.joined+' of 3 cultures will stay linked.</p>':'';
      const tip=s.orders?'You still have '+number(s.orders,'order')+'.':'You can undo this tide’s orders and try a different plan.';
      open('loss',p.lost?'Leave them behind?':'A broken passage',costs+links+'<p>'+tip+'</p>'+
        button('review','Review the islands')+button('commit',p.lost?'Accept losses and advance':'Advance anyway','secondary'),'Tide '+p.t+' · Flood warning');
    }else resolve();
  }
  function resolve(){
    close();mode=null;hover=null;
    const p=V.rise(s);history=[];
    if(p.sunk.length)s.log.push(...p.sunk.map(i=>sinkTales[i.id]));
    if(s.turn===V.tides)finished=true;
    sel=mostAtRisk()??(dry(s.islands[sel])?sel:V.high[0]);
    const note=s.log[s.log.length-1-p.sunk.length];
    render(note);
    if(finished)result();
    else if(V.meeting(s))council();
  }
  function council(){
    const event=V.meeting(s);
    const choices=event.choices.map(({title,text,icon:mark},k)=>button('vote'+k,icon(mark,32)+'<span><strong>'+title+'</strong><small>'+text+'</small></span>','choice')).join('');
    open('council',event.title,'<p class="goal">'+event.body+'</p>'+choices+'<p class="quiet">Choose one gift for the archipelago. This decision is final.</p>','Island council · After tide '+s.turn,false,true);
  }
  function vote(k){
    if(kind!=='council')return;
    const gift=V.choose(s,k);close();
    sel=mostAtRisk()??sel;
    render(gift);
  }
  function cultures(){
    const p=V.project(s);
    const lore=[
      'The potters keep a coal from the first kiln alive in a lidded jar. At a new hearth they break the jar together.',
      'Each crew plants a fir for the next generation of shipwrights. Tall trees on a bare ridge mark an old landing.',
      'Their pilots read the stars in bowls of black water. They give each new passage the name of a constellation.'
    ];
    const entries=V.cultures.map((c,id)=>{
      const home=s.islands.find(i=>i.rock&&i.culture===id);
      const connections=s.links.filter(link=>link.includes(home.id)).map(link=>s.islands[link.find(j=>j!==home.id)].name);
      const status=connections.length?'Passages to '+connections.join(', '):'No passages yet';
      return '<div class="culture">'+arms(id,42)+'<div><strong>'+c.name+' · '+home.name+'</strong><p>'+lore[id]+'</p><small>'+number(home.residents,'settler')+' · '+status+'</small></div></div>';
    }).join('');
    const summary=finished?V.unity(s)+' of 3 cultures linked.':V.unity(s)+' of 3 linked now. After this tide, '+p.joined+' of 3.';
    open('cultures','Three harbor fires','<p class="goal">'+summary+'</p><p>Each culture has one high island. Join all three inhabited high islands with passages by tide 8. Two routes are enough. Empty islands and sunken routes break the chain.</p>'+entries+button('close','Return to the chart'),'Peoples of the Broken Sea',true);
  }
  function forecast(){
    const p=V.project(s);
    let table='<table><thead><tr><th>Island</th><th>Now</th>'+Array.from({length:8},(_,j)=>'<th class="'+(p.t===j+1&&!finished?'next':'')+'">'+(j+1)+'</th>').join('')+'</tr></thead><tbody>';
    for(const i of s.islands) {
      table+='<tr><td>'+i.name+(i.rock?' ✦':'')+'</td><td>'+i.residents+'/'+V.cap(i,s.turn)+'</td>';
      for(let j=1;j<=8;j++){
        const capacity=V.cap(i,j);
        const cls=j<=s.turn?'past':j===p.t?p.losses[i.id]?'lost':'next':capacity?'':'sunk';
        table+='<td class="'+cls+'">'+(j<=s.turn?'·':capacity||'≈')+'</td>';
      }
      table+='</tr>';
    }
    table+='</tbody></table>';
    const routes=s.links.map(([a,b])=>{
      const j=p.journeys.find(z=>[a,b].includes(z.from)&&[a,b].includes(z.to));
      return j?s.islands[j.from].name+' → '+s.islands[j.to].name+' · '+j.n+' will cross':s.islands[a].name+' ↔ '+s.islands[b].name;
    });
    const threatened=s.islands.filter(i=>p.losses[i.id]).map(i=>p.losses[i.id]+' at '+i.name).join(' and ');
    const text=finished?'The eighth tide has passed.':p.lost?'At risk this tide · '+threatened:'Everyone has a place this tide.';
    const sinking=p.sunk.length?'<p class="warning">'+p.sunk.map(i=>i.name).join(' and ')+' will sink after the rescue boats leave. All passages there will close.</p>':'';
    open('forecast','The coming water','<p class="goal">'+text+'</p>'+sinking+'<p>Read each row as homes left after each tide. The current count shows settlers / homes.</p>'+table+
      '<p class="quiet">✦ High island · ≈ Submerged · The next tide is highlighted.<br>Only high islands can build refuges and stay above the sea through tide 8.</p>'+
      '<h3>Open passages</h3>'+(routes.length?'<ul>'+routes.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'<p>No passages yet. Open one to evacuate up to '+s.rescue+' settlers per tide.</p>')+
      button('close','Return to the chart'),'Tide tables · Chart '+s.seed,true);
  }
  function guide(){
    const tip=!s.turn&&!s.log.length?'<p><b>First move</b> · Open a passage from '+s.islands[0].name+' to '+s.islands[1].name+' to help the first families escape.</p>':'';
    open('guide','A haven on the heights','<p class="goal">'+goal+'</p><p>The tide waits for you. Pick an island and spend up to two orders before advancing. The numbers below each island show settlers / homes. A red number shows who will be lost.</p>'+
      '<ul><li><b>Ferry settlers</b> to any island with space. Set the size of the party before choosing a shore.</li>'+
      '<li><b>Build a refuge</b> for 2 permanent homes. Each high island can hold four refuges.</li>'+
      '<li><b>Open a passage</b> between two islands. At each tide it carries up to '+s.rescue+' people out of flooded homes if the other shore has room. Older passages go first. Boats sail even on the tide a shore sinks.</li></ul>'+
      '<p><b>Link the three cultures.</b> At the last tide the three inhabited high islands must be connected by passages. Two routes can join all three. Routes vanish with a sunken island.</p>'+
      tip+
      '<p class="quiet">'+$('keys').textContent+'</p>'+button('close','Return to the chart'),'Field guide',true);
  }
  function journal(){
    const i=s.islands[sel];
    const entries=s.log.slice().reverse().map(l=>'<li class="'+(l.startsWith('Tide ')?'report':'')+'">'+l+'</li>').join('');
    open('journal','The island chronicle','<p class="goal">'+goal+'</p><p><b>'+i.name+'</b> · '+tales[sel]+'</p><p class="quiet">Living settlers · '+V.total(s)+' of 36. Rescue crossings · '+s.saved+'.</p>'+
      (entries?'<ol class="chronicle">'+entries+'</ol>':'<p>Water has reached the first row of cottages. The council awaits your orders.</p>')+
      button('close','Return to the chart'),'Chart '+s.seed+' · Newest entries first');
  }
  function result(){
    const n=V.total(s),linked=V.unity(s),win=V.won(s);
    const title=win?n===36?'Every hearth rekindled':'A sea united':n<30?'The silent quays':'Three lonely shores';
    const story=win?(n===36?'At dusk, thirty-six lamps shine along the cliffs. Every family has carried its flame across the water.':'Three fleets meet at dawn. They lower their banners and lift a single lantern to the sky.'):
      n<30?'The highland bells ring for the missing. Too few families remain to tend all three harbors.':'The new villages endure. Their children still watch for sails from the other shores.';
    const tip=win?'The three cultures share a future.':(n<30?'Next time, build refuges early and give a sinking island a passage to high ground. ':'')+(linked<3?'Connect all three settled high islands before the last tide.':'');
    open('result',title,'<p class="goal">'+story+'</p><div class="results"><span><strong>'+n+'/36</strong>Settlers</span><span><strong>'+linked+'/3</strong>Cultures linked</span><span><strong>'+s.islands.reduce((a,i)=>a+i.refuges,0)+'</strong>Refuges</span></div><p>'+tip+'</p>'+
      button('replay','Replay chart '+s.seed)+button('new','Sail a new chart','secondary')+button('close','Inspect the final map','link'),'After tide 8 · '+(win?'Victory':'Challenge lost'));
  }
  function seedMenu(){
    open('seed','Chart a different sea','<p>Each chart has its own coastlines, cultures and flood schedule. The same number always brings you back to the same islands.</p>'+
      '<form class="seedform" id="seedForm"><label for="seedInput">Chart number from 1 to 999999</label><div><input id="seedInput" inputmode="numeric" autocomplete="off" type="number" step="1" min="1" max="999999" required value="'+s.seed+'"><button type="button" class="shuffle" data-do="shuffle" aria-label="Pick a random chart">'+icon('shuffle',22)+'</button></div><p class="quiet">Starting a chart replaces your current voyage.</p><button class="primary" type="submit">Begin voyage</button></form>','New voyage');
    $('seedInput').select();
    $('seedForm').addEventListener('submit',e=>{e.preventDefault();newGame(Number($('seedInput').value));});
  }
  function restart(){
    open('restart','Return to the first tide?','<p>Restart chart '+s.seed+' with all 36 settlers. Your current orders and history will be cleared.</p>'+button('close','Keep playing')+button('replay','Restart this chart','secondary'),'Restart voyage');
  }
  const commands={
    guide,forecast,cultures,journal,seed:seedMenu,restart,undo,close,cancel,result,
    ferry:()=>startOrder('ferry'),link:()=>startOrder('link'),build:()=>startOrder('build'),
    danger:forecast,
    rise:advance,commit:resolve,review:()=>{close();chooseIsland(mostAtRisk()??V.high[0],true);},
    vote0:()=>vote(0),vote1:()=>vote(1),replay:()=>newGame(s.seed),new:()=>newGame(randomSeed()),
    shuffle:()=>{$('seedInput').value=randomSeed();},
    more:()=>{amount=Math.min(amount+1,s.ferry,s.islands[sel].residents);render('','more');},
    less:()=>{amount=Math.max(1,amount-1);render('','less');}
  };
  document.addEventListener('click',e=>{
    if(document.hidden)return;
    const b=e.target.closest('button');
    if(b) {
      if(b.disabled)return;
      if(b.dataset.island!=null)chooseIsland(+b.dataset.island);
      else if(b.dataset.do)commands[b.dataset.do]?.();
      return;
    }
    if(dialog.open)return;
    if(e.target.closest('#map')){
      const id=mapHit(e);
      if(id!=null)chooseIsland(id);
    }
  });
  const mapHit=e=>{
    const rect=$('map').getBoundingClientRect();
    return SeaChart.hit(e.clientX-rect.left,e.clientY-rect.top);
  };
  $('map').addEventListener('pointermove',e=>{
    if(muted()||e.pointerType==='touch')return;
    const el=e.target.closest('[data-island]');
    const id=el?+el.dataset.island:e.target.closest('button')?null:mapHit(e);
    const over=id!=null&&dry(s.islands[id])&&(!mode||id===sel||V.allowed(s,mode,sel,id))?id:null;
    if(over!==hover){hover=over;$('map').style.cursor=hover==null?'default':'pointer';draw();}
  });
  $('map').addEventListener('pointerleave',()=>{if(hover!=null){hover=null;draw();}});
  document.addEventListener('pointerdown',()=>document.body.classList.remove('using-keys'));
  document.addEventListener('keydown',e=>{
    if(muted()||e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
    document.body.classList.add('using-keys');
    const k=e.key.toLowerCase();
    if(k==='escape'){cancel();return;}
    if(/^[1-7]$/.test(k)){chooseIsland(+k-1,true);return;}
    if(['arrowright','arrowdown','arrowup','arrowleft'].includes(k)){
      e.preventDefault();
      const direction=k==='arrowright'||k==='arrowdown'?1:-1;
      const current=mode?Number(document.activeElement.dataset.island??sel):sel;
      for(let n=1;n<=7;n++){
        const id=(current+n*direction+7)%7;
        if(!dry(s.islands[id]))continue;
        if(mode){
          if(!V.allowed(s,mode,sel,id))continue;
          $('marker'+id).focus({preventScroll:true});
          hover=id;draw();
        }else chooseIsland(id,true);
        break;
      }
      return;
    }
    if(mode==='ferry'&&['-','+','='].includes(k)){
      e.preventDefault();commands[k==='-'?'less':'more']();return;
    }
    const key={f:'ferry',b:'build',p:'link',u:'undo',e:'rise','?':'guide',g:'guide',t:'forecast',j:'journal',c:'cultures'}[k];
    if(key){e.preventDefault();commands[key]();}
  });
  dialog.addEventListener('cancel',e=>{if(kind==='council')e.preventDefault();else kind='';});
  document.addEventListener('visibilitychange',()=>{
    document.documentElement.classList.toggle('paused',document.hidden);
    if(!document.hidden)markers(V.project(s));
  });
  window.addEventListener('resize',()=>{if(!document.hidden)markers(V.project(s));});
  newGame(initialSeed);
})();

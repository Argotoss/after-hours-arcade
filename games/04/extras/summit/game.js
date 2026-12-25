const $ = id=>document.getElementById(id);
const desk=$('desk'), modal=$('modal');
$('brand').insertAdjacentHTML('afterbegin',icon('wave'));
let chapter, scenario, heard, picks, pledge, round, page, selected, report, outcome;
const btn=(a,t,c='')=>`<button data-a="${a}" class="${c}">${t}</button>`;
const count=()=>5-heard.size;
const tag=t=>`<div class="tag">${t}</div>`;
const known=(i,k)=>heard.has(i+'-'+k);
function reset(i){
 chapter=i; scenario=cases[i]; heard=new Set(); picks=[-1,-1,-1]; pledge=-1; round=1; page='meet'; selected=0; report=[]; outcome=null;
}
function clock(){
 return `<div class="clock">${tag(round===1?'Before dusk':'Final revision')}<span>${Array.from({length:5},(_,i)=>`<i class="${i<count()?'full':''}"></i>`).join('')} ${count()} question${count()===1?'':'s'} left</span></div>`;
}
const tiny=i=>`<span class="tiny">${portrait(i)} ${envoys[i][0]}</span>`;
const goDraft=()=>btn('draft',icon('quill')+(picks.some(x=>x>=0)?'Return to draft':'Draft treaty')+icon('arrow'),'primary');
const home=()=>btn('meet',icon('back')+' Envoys','back');
function meet(){
 return clock()+`<h1>${scenario.title}</h1><p class="lead">${scenario.brief}</p>`+
 tag('Choose an envoy to question')+
 envoys.map(([country,name],i)=>btn('envoy'+i,`${portrait(i)}<span><small>${country} · ${[0,1,2].filter(k=>known(i,k)).length}/3 heard</small><b>${name}</b><em>${scenario.people[i][0]}</em></span>${icon('arrow')}`,'envoy')).join('')+
 goDraft()+`<p class="tip">Each envoy has one red line and one request. You can return from the draft to ask more questions.</p>`;
}
function clue(i,k){
 const p=scenario.people[i];
 if(k===2)return 'You may now guarantee this envoy’s request.';
 const red=(k===0)!==!!p[8], [a,c]=p[red?6:7];
 return (red?'Red line':'Request')+' · Avoid “'+scenario.articles[a][c+1]+'”';
}
function audience(){
 const i=selected,p=scenario.people[i], [state,name,role]=envoys[i];
 return home()+clock()+`<div class="person">${portrait(i)}<div>${tag(state)}<h1>${name}</h1>${role}</div></div><p class="lead"><em>${p[0]}</em></p>`+
 ['Gift','Chart','History'].map((type,k)=>{
  const title=[p[1],p[3],'A private memory'][k];
  const head=(k===0?gift(chapter*3+i):icon(k===1?'map':'story'))+`<span><small>${type}</small><b>${title}</b></span>`;
  if(known(i,k))return `<article tabindex="-1" id="heard${k}"><div class="item">${head}</div><p>${[p[2],p[4],'“'+p[5]+'”'][k]}</p><strong>${clue(i,k)}</strong></article>`;
  return `<button class="item" data-a="ask${k}" ${count()?'':'disabled'}>${head}<small>${count()?'Ask · 1':'Closed'}</small></button>`;
 }).join('')+`<p class="tip">Gifts and charts reveal conditions. A history unlocks a personal guarantee.</p>`+goDraft();
}
function objections(i){
 const p=scenario.people[i];
 return [6,7].map(k=>{
  const [a,c]=p[k];
  return picks[a]===c && !(k===7 && pledge===i) ? (k===6?'Red line':'Request')+' · Avoid “'+scenario.articles[a][c+1]+'”':'';
 }).filter(Boolean);
}
function notes(i){
 const a=[0,1].filter(k=>known(i,k)).map(k=>clue(i,k));
 for(const objection of report[i]||[])if(!a.includes(objection))a.push(objection);
 return a.map(x=>`<div class="${picks.some((v,j)=>v>=0&&x.endsWith('“'+scenario.articles[j][v+1]+'”'))&&!(pledge===i&&x.startsWith('Request'))?'warn':''}">${x}</div>`).join('')||'Conditions unknown';
}
function draft(){
 return home()+clock()+`<h1>Draft treaty</h1><p>Choose one clause per article. A unanimous vote binds immediately. ${round===1?'One revision is allowed.':'This vote is final.'}</p>`+
 scenario.articles.map(([q,...opts],a)=>`<fieldset><legend>${['I','II','III'][a]} &nbsp; ${q}</legend><div class="opts">${opts.map((t,c)=>`<button aria-pressed="${picks[a]===c}" data-a="pick${a}${c}">${t}</button>`).join('')}</div></fieldset>`).join('')+
 tag('Chair’s notes')+envoys.map((e,i)=>`<div class="note">${tiny(i)}<div>${notes(i)}</div></div>`).join('')+
 `<p class="tip">One personal guarantee can cover a request for one season. Red lines always stand.</p><div class="opts guarantee">${[-1,0,1,2].map(i=>`<button data-a="promise${i}" aria-pressed="${pledge===i}" ${i>=0&&!known(i,2)?'disabled':''}>${i===-1?'No promise':envoys[i][0]+(known(i,2)?'':' · locked')}</button>`).join('')}</div>`+
 `<button data-a="vote" class="primary" ${picks.includes(-1)?'disabled':''}>Call ${round===1?'the':'final'} vote ${icon('arrow')}</button>`;
}
function vote(){
 report=envoys.map((e,i)=>objections(i));
 const n=report.filter(o=>!o.length).length;
 if(n===3){
  const request=pledge>=0 && scenario.people[pledge][7];
  const used=request && picks[request[0]]===request[1];
  outcome=used?'truce':'peace';
 }else if(round===2)outcome='loss';
 page='result';
}
function result(){
 const n=report.filter(o=>!o.length).length;
 return tag(n+' of 3 seals · '+scenario.title)+`<h1>${({peace:'A lasting peace',truce:'A season of peace',loss:'The talks fail'})[outcome]||'A divided table'}</h1>
 <p class="lead">${outcome==='loss'?scenario.loss:!outcome?'The envoys have named their objections. You have one chance to revise the treaty.':scenario.after}</p>
 ${outcome==='truce'?'<p>Your promise to '+envoys[pledge][0]+' runs out next season. For a permanent peace, satisfy every request in the text.</p>':''}
 <div class="paper">${picks.map((v,a)=>`<p>${['I','II','III'][a]} &nbsp; ${scenario.articles[a][v+1]}</p>`).join('')}</div>`+
 report.map((o,i)=>`<div class="note">${tiny(i)}<div class="${o.length?'warn':'signed'}">${o.join('<br>')||'✓ Signed'}</div></div>`).join('')+
 (outcome?btn('next','Next summit '+icon('arrow'),'primary')+btn('retry','Replay this summit','again'):btn('revise','Revise treaty '+icon('arrow'),'primary'));
}
function show(keep=false){
 $('pins').innerHTML=page==='result'?'':envoys.map(([country],i)=>btn('envoy'+i,country,'pin p'+i+(page==='envoy'&&selected===i?' active':''))).join('');
 desk.innerHTML=({meet,envoy:audience,draft,result})[page]();
 if(!keep){
  desk.focus({preventScroll:true});
  if(innerWidth<850 && page!=='meet')desk.scrollIntoView({block:'start'});
  else window.scrollTo(0,0);
 }
}
function popup(title,body){
 modal.innerHTML=btn('close',icon('close')+' Close','back')+'<h2 id="heading">'+title+'</h2>'+body;
 modal.showModal();
}
document.addEventListener('click',event=>{
 const el=event.target.closest('button');
 if(!el||el.disabled)return;
 const a=el.dataset.a;
 if(a==='help')return popup('Chair’s handbook',`<p>Get all three island states to sign before dusk. Select an envoy on the chart or at the table. You have five questions in total. Rereading is free.</p><p><b>Gifts and charts</b> each reveal one clause the envoy opposes. A red line is absolute. A request can be covered by your personal guarantee if you heard that envoy’s history.</p><p><b>Draft</b> whenever you like. Choose one answer per article. Known conflicts turn red in your notes. You can still ask unused questions.</p><p><b>Vote</b> to see every objection. If anyone refuses, revise once. Three signatures end the summit. For lasting peace, find the compromise that needs no guarantee.</p>`);
 if(a==='new')return popup('Choose a summit','<p>Starting a summit replaces the current negotiations.</p>'+cases.map((s,i)=>btn('start'+i,(i+1)+' · '+s.title,'again')).join(''));
 if(a==='close'){modal.close();return;}
 if(a.startsWith('start')){modal.close();reset(+a.at(-1));}
 else if(a==='next')reset((chapter+1)%cases.length);
 else if(a==='retry')reset(chapter);
 else if(a.startsWith('envoy')){selected=+a.at(-1);page='envoy';}
 else if(a.startsWith('ask')&&count())heard.add(selected+'-'+a.at(-1));
 else if(a.startsWith('pick'))picks[+a[4]]=+a[5];
 else if(a.startsWith('promise'))pledge=Number(a.slice(7));
 else if(a==='vote'&&!picks.includes(-1))vote();
 else if(a==='revise'){round=2;page='draft';}
 else if(a==='meet'||a==='draft')page=a;
 const stay=a.startsWith('pick')||a.startsWith('promise');
 show(stay||a.startsWith('ask'));
 if(a.startsWith('ask')){
  const entry=$('heard'+a.at(-1));
  entry.focus({preventScroll:true});
  entry.scrollIntoView({block:'nearest'});
 }
 if(stay)desk.querySelector('[data-a="'+a+'"]').focus({preventScroll:true});
});
reset(0);show();

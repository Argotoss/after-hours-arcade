(() => {
  'use strict';
  const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const {people,circles}=Cast, {kinds,goals,layout,stats,MAX}=World;
  const labels={echo:'Echo',remix:'Remix',misquote:'Misquote',belief:'Belief',seed:'Original'};
  const key='dead-internet.v1', modal=$('#modal'), input=$('#sentence'), stream=$('#stream'), stage=$('#stage');
  const esc=v=>String(v).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
  const pic=id=>id?Art.avatar(id):'skull.svg';
  const face=(id,alt='')=>`<img class="face" alt="${esc(alt)}" src="${pic(id)}">`;
  const num=n=>n<1000?String(n):Number((n/1000).toFixed(1))+'K';
  const action=(act,text,val='',cls='secondary')=>`<button class="${cls}" data-act="${act}" data-v="${val}">${text}</button>`;
  const sound=event=>globalThis.Sound?.play(event);
  const defaults=()=>({runs:[{...World.starter(),uid:1}],current:1,serial:1,earned:[],playing:true,speed:1,quiet:false,draft:''});
  let state,local=true;
  try {state=JSON.parse(localStorage.getItem(key));}catch{local=false;}
  if(!Archive.valid(state)) state=defaults();
  let run=state.runs.find(r=>r.uid===state.current),filter='',zoom=1,panX=0,panY=0,timer,toastTimer,unread=0,soundOn=false,drag;
  const done=()=>run.posts.length>MAX;
  function save() {
    try{localStorage.setItem(key,JSON.stringify(state));local=true;}catch{local=false;}
    $('#saved span').textContent=local?'Saved locally':'Session only';
    $('#saved').title=local?'Saved on this device':'Browser storage unavailable. See save options.';
  }
  function toast(text) {
    clearTimeout(toastTimer);
    $('#status').textContent=text;$('#status').classList.add('visible');
    toastTimer=setTimeout(()=>$('#status').classList.remove('visible'),3100);
  }
  function schedule(delay) {
    clearTimeout(timer);
    const active=!RumorControl.active&&state.playing&&!done()&&!document.hidden&&!modal.open&&!drag;
    document.body.classList.toggle('paused',!active);
    document.body.classList.toggle('background-tab',document.hidden);
    document.body.classList.toggle('still',state.quiet);
    globalThis.Sound?.session(active);
    if(active) timer=setTimeout(()=>next(),delay??(run.posts.length<6?1500:4700)/state.speed);
  }
  function heading() {
    const s=stats(run);
    $('#live').classList.toggle('stop',!state.playing||done());
    $('#live').textContent=done()?'DONE':state.playing?'LIVE':'PAUSED';
    $('#live').disabled=!done();
    $('#live').title=done()?'See results':'';
    $('#speed').disabled=done();
    $('#numbers').title='Total reach and posts so far. 32 replies per timeline.';
    $('#numbers').innerHTML=`<span><b>${num(s.reach)}</b> reach</span><span><b>${run.posts.length}</b> posts</span>`;
    const play=$('#play'), label=done()?'See results':state.playing?'Pause (Space)':'Play (Space)';
    play.title=label;play.setAttribute('aria-label',label);
    play.innerHTML=icon(done()?'trophy':state.playing?'pause':'play',16);
    $('#step').disabled=done();
    $('#speed').textContent=state.speed+'×';
    $('#seed').innerHTML=action('thread','“'+esc(run.seed)+'”',0,'');
    $('#award').textContent=state.earned.length||'';
    $('#legend').innerHTML=kinds.map(k=>action('choose',`<i class="swatch" style="--color:var(--${k})"></i>${labels[k]}`,k,k===filter?'chosen':'')).join('');
  }
  function coords(i) {
    const [x,y]=layout[i];
    return [x*stage.clientWidth/100,y*stage.clientHeight/100];
  }
  function pathFor(i) {
    const p=run.posts[i];
    const byId=id=>run.posts.findIndex(post=>post.id===id);
    const [x,y]=coords(byId(run.posts[p.parent].id)),[a,b]=coords(byId(p.id));
    const bend=(i%2?1:-1)*Math.min(i>20?76:40,Math.hypot(a-x,b-y)*(i>20?.27:.22));
    const angle=Math.atan2(b-y,a-x);
    const cx=(x+a)/2-bend*Math.sin(angle),cy=(y+b)/2+bend*Math.cos(angle);
    const curve=`M${x} ${y} Q${cx} ${cy} ${a} ${b}`;
    const px=x*.25+cx*.5+a*.25,py=y*.25+cy*.5+b*.25;
    const head=`<path class="tip" transform="translate(${px},${py}) rotate(${angle*180/Math.PI})" d="M-3 -3L1 0 -3 3"/>`;
    return `<g data-link="${i}" class="${i>20?'return':''}" stroke="var(--${p.kind})"><path class="wire" d="${curve}"/>${head}<path class="pulse" stroke="#fff" pathLength="100" style="animation-delay:-${i*.53}s" d="${curve}"/></g>`;
  }
  function lines() {
    // All first appearances stay in view. Dashed return arcs show new conversations.
    const n=run.posts.length;
    $('#edges').innerHTML=run.posts.map((_,i)=>i?pathFor(i):'').join('');
    for(const g of all('#edges .return'))g.classList.toggle('recent',Number(g.dataset.link)>=n-2);
    dimFiltered();
  }
  function dimFiltered(){
    const matches=(p,i)=>!filter||filter===p.kind||filter==='liked'&&run.likes.includes(i);
    for(const node of all('.node')) {
      const id=Number(node.dataset.v);
      node.classList.toggle('faint',!!id&&!run.posts.some((p,i)=>p.id===id&&matches(p,i)));
    }
    for(const g of all('#edges g')) {
      const i=Number(g.dataset.link);
      g.classList.toggle('faint',!matches(run.posts[i],i));
    }
  }
  function graph(){
    const s=stats(run);
    const focused=document.activeElement?.closest('.node')?.dataset.v;
    $('#nodes').innerHTML=run.posts.slice(0,layout.length).map((p,i)=>{
      const [x,y]=layout[i],name=people[p.id].name,top=s.star&&p.id===s.star;
      const count=run.posts.filter(child=>child.id===p.id).length;
      return `<button data-act="profile" data-v="${p.id}" data-index="${i}" class="node ${i?i<=5?'branch':'':'me'}" aria-label="${name}, ${labels[p.kind]}${top?', most famous':''}, ${count} posts" style="left:${x}%;top:${y}%;--ring:var(--${p.kind})">${face(p.id)}<span class="label">${name}</span>${top?'<span class="crown">'+icon('crown',20)+'</span>':''}${count>1?`<span class="repeat">${count}</span>`:''}</button>`;
    }).join('');
    if(focused) $(`.node[data-v="${focused}"]`)?.focus({preventScroll:true});
    lines();
  }
  function trace(i,preview=false) {
    const slots=new Set(), links=new Set();
    for(let n=i;n>=0;n=run.posts[n].parent){
      slots.add(run.posts[n].id);links.add(n);
    }
    $('#stage').classList.toggle('tracing',i>=0);
    all('#edges g').forEach(g=>g.classList.toggle('lit',links.has(Number(g.dataset.link))));
    all('.node').forEach(node=>node.classList.toggle('lit',slots.has(Number(node.dataset.v))));
    all('.post').forEach(post=>post.classList.toggle('hot',Number(post.dataset.post)===i));
    const tip=$('#tip');
    tip.hidden=!preview;
    if(!preview) return;
    const p=run.posts[i],u=people[p.id],node=$(`.node[data-v="${p.id}"]`);
    tip.innerHTML=`<div class="byline"><strong>${u.name}</strong>${tag(p)}</div><p>${esc(p.text)}</p><small>${i?circles[u.circle]+' · '+num(stats(run).fame[p.id])+' fame':'Select to fork your original post'}</small>`;
    const bounds=$('#viewport').getBoundingClientRect(),at=node.getBoundingClientRect();
    const x=at.left+at.width/2-bounds.left-tip.offsetWidth/2;
    const above=at.top-bounds.top-tip.offsetHeight-16,below=at.bottom-bounds.top+35;
    tip.style.left=Math.max(8,Math.min(x,bounds.width-tip.offsetWidth-8))+'px';
    tip.style.top=Math.min(bounds.height-tip.offsetHeight-4,above>3?above:below)+'px';
  }
  const tag=p=>`<span class="tag" style="--color:var(--${p.kind})">${icon(p.kind,15)}${labels[p.kind]}</span>`;
  function investigate(i) {
    const m=RumorEngine.records(run).find(record=>record.witness===i);
    const contained=m?.best!=null&&m.best<=RumorEngine.GOAL;
    const label=contained?'Contained · Best '+m.best:
      m?.moves.length===RumorEngine.LIMIT?'Review outcome':
      m?.moves.length?'Resume case · '+m.moves.length+'/'+RumorEngine.LIMIT:
      m?.verified?'Resume verified case':'Investigate rumor';
    return action('rumor',icon(contained?'tick':'pulse',15)+label,i,'rc-investigate'+(contained?' rc-contained':''));
  }
  function postHTML(p,i) {
    const time=run.posts.at(-1).time-p.time, liked=run.likes.includes(i), name=people[p.id].name;
    const replies=run.posts.filter(child=>child.parent===i).length;
    return `<article class="post" data-id="${p.id}" data-post="${i}"><button data-act="profile" data-v="${p.id}" aria-label="Inspect ${name}" class="portrait">${face(p.id)}</button>
      <div><div class="byline">${action('profile',name,p.id,'author')}<span class="when">· &nbsp;${time?time+'m':'now'}</span>${tag(p)}</div>
      <p dir="auto">${esc(p.text)}</p>
      ${p.kind==='misquote'?investigate(i):''}
      ${p.art&&globalThis.Art?`<button class="poster" data-act="art" data-v="${i}"><img alt="Pixel art by ${name} · ${p.art} · Enlarge" src="${Art.poster(p.art,p.variant)}"></button>`:''}
      <div class="actions">
      <button data-act="like" data-v="${i}" aria-label="${liked?'Remove heart from':'Like'} ${name}’s post" title="${liked?'Remove heart':(done()||!i?'Save to liked posts':'Give a heart · +250 fame')}" aria-pressed="${liked}" class="${liked?'liked':''}">${icon('heart',17)}${p.hearts+Number(liked)}</button>
      <button data-act="thread" data-v="${i}" aria-label="Read thread, ${replies} replies" title="Read thread">${icon('chat',17)}${replies}</button>
      <button data-act="thread" data-v="${i}" aria-label="View reach and source" title="View reach and source">${icon('eye',17)}${num(p.reach)}</button>
      <button data-act="focus" data-v="${p.id}" aria-label="Find ${name} on map" title="Find on map">${icon('focus',17)}</button>
      </div></div></article>`;
  }
  function feed(reset=false) {
    const scrolled=stream.scrollTop, oldHeight=stream.scrollHeight;
    const mobileAnchor=innerWidth<=800&&!reset&&window.scrollY>stream.offsetTop
      ?all('#stream article').find(item=>item.getBoundingClientRect().bottom>65):null;
    const top=mobileAnchor?.getBoundingClientRect().top;
    const selected=document.activeElement?.closest('#stream button');
    const positions=run.posts.map((p,i)=>i).filter(i=>!filter||run.posts[i].kind===filter||filter==='liked'&&run.likes.includes(i));
    stream.innerHTML=positions.reverse().map(i=>postHTML(run.posts[i],i)).join('')||`<div class="dialog-body"><p>${filter==='liked'?'Give a post a heart to save it here.':'No '+labels[filter].toLowerCase()+' posts yet.'}</p>${action('choose','Show all posts')}</div>`;
    if(reset||scrolled<12){stream.scrollTop=0;unread=0;}
    else if(stream.scrollHeight!==oldHeight){
      stream.scrollTop=scrolled+stream.scrollHeight-oldHeight;
      if(stream.scrollHeight>oldHeight) unread++;
    }
    if(selected&&!reset) $(`#stream [data-post="${selected.closest('.post')?.dataset.post}"] [data-act="${selected.dataset.act}"][data-v="${selected.dataset.v}"]`)?.focus({preventScroll:true});
    if(mobileAnchor) {
      const current=stream.querySelector('[data-post="'+mobileAnchor.dataset.post+'"]');
      if(current)window.scrollBy(0,current.getBoundingClientRect().top-top);
    }
    $('#unread').hidden=!unread;
    $('#unread').textContent='↑ '+unread+' new';
    $('#filter').innerHTML=(filter==='liked'?'Liked':labels[filter]||'All posts')+icon('down',15);
    $('#filters').innerHTML=['',...kinds,'liked'].map(k=>action('choose',k==='liked'?icon('heart',15)+'Liked':k?tag({kind:k}):'All posts',k,k===filter?'selected':'')).join('');
  }
  function render(reset=false,delay) {
    $('#tip').hidden=true;stage.classList.remove('tracing');heading();graph();feed(reset);save();schedule(delay);
  }
  function checkGoals(){
    if(run.demo) return;
    const won=goals.filter((g,i)=>!state.earned.includes(i)&&g.test(run));
    if(won.length){
      state.earned.push(...won.map(g=>goals.indexOf(g)));
      toast('Challenge complete  ·  '+won.map(g=>g.title).join(' + '));sound('win');
    }
  }
  function next(){
    const p=World.advance(run);
    if(!p) return;
    if(done()){state.playing=false;toast('Cascade complete · Open results with the trophy');sound('end');}
    else sound(p.kind);
    checkGoals();render();
    const node=$(`.node[data-v="${p.id}"]`);
    node.classList.add('arrived');
  }
  function move(scale=1,x=0,y=0) {
    zoom=Math.max(1,Math.min(2.5,scale));
    const dx=(zoom-1)*stage.clientWidth/2,dy=(zoom-1)*stage.clientHeight/2;
    panX=Math.min(dx,Math.max(-dx,x));panY=Math.min(dy,Math.max(-dy,y));
    stage.style.transform=`translate(${panX}px,${panY}px) scale(${zoom})`;
    $('#viewport').style.cursor=zoom>1?'grab':'';
    $('#viewport').style.touchAction=zoom>1?'none':'pan-y';
    $('[data-act="out"]').disabled=zoom===1;$('[data-act="in"]').disabled=zoom>=2.5;
  }
  function start(r){
    if(state.runs.length>=24){
      pendingRun=r;
      view('Your timeline archive is full',`<p>Replace the oldest timeline, #${state.runs.at(-1).uid}, to make room? You can also save a copy of the archive first.</p><div class="controls">${action('close','Cancel')}${action('download','Save to file')}${action('replace','Replace oldest','','secondary danger')}</div>`);
      return;
    }
    if(r.split==null) {input.value=state.draft='';input.blur();$('#remaining').textContent='';}
    r.uid=++state.serial;
    state.runs.unshift(r);
    activate(r);sound(r.split!=null?'fork':'seed');
  }
  function activate(r) {
    RumorControl.close();
    if(modal.open) modal.close();
    run=r;state.current=run.uid;state.playing=!done();filter='';move();
    render(true,1100);
    if(matchMedia('(max-width:800px)').matches) window.scrollTo(0,0);
  }
  $('#composer').addEventListener('submit',e=>{
    e.preventDefault();
    let seed=input.value.trim();
    if(!seed){input.focus();toast('Type a sentence or roll the dice.');return;}
    start(World.make(seed,World.hash(seed+state.serial)));
  });
  input.addEventListener('input',()=>{
    state.draft=input.value; $('#remaining').textContent=input.value.length>110?136-input.value.length:''; save();
  });
  function view(title,body,wide=false){
    trace(-1);
    $('#dialog-content').innerHTML=`<div class="row dialog-head"><h2 id="modal-title">${title}</h2><button class="icon" data-act="close" aria-label="Close">${icon('close',21)}</button></div><div class="dialog-body">${body}</div>`;
    modal.classList.toggle('wide',wide);
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;modal.querySelector('[data-act="close"]').focus({preventScroll:true});schedule();
  }
  function club(circle) {
    const s=stats(run);
    const members=people.map((p,id)=>({p,id})).filter(m=>m.p.circle===circle);
    const descriptions=[
      'The pond holds a press conference every time a leaf lands. One duck is the entire fact-checking department.',
      'After midnight the old pool turns into a radio studio. They record songs, confessions and the quiet between stations.',
      'They keep one very good cardboard box for things the city has misplaced. Last week it contained a whole afternoon.',
      'The grill stays on until everyone gets home. Nobody can agree whether a birthday wish counts as a side dish.'
    ];
    view(circles[circle],`<p>${descriptions[circle]}</p><div class="stack">${members.sort((a,b)=>s.fame[b.id]-s.fame[a.id]).map(({p,id})=>action('profile',face(id)+`<span><strong>${p.name}</strong><small>${s.fame[id].toLocaleString()} fame · ${labels[p.bias]}</small></span>`+icon('arrow',17),id,'inline box member')).join('')}</div>
    <div class="controls">${circles.map((name,i)=>circle===i?'':action('club',name,i)).join('')}</div>`);
  }
  function callCrown() {
    if(run.demo)return '<p>Start your own timeline to predict a winner.</p>';
    const winner=stats(run).star, pick=run.prediction;
    if(done())return pick?`<p>${pick===winner?'You called it!':'A surprise winner.'} You picked <b>${people[pick].name}</b>. ${people[winner].name} took the crown.</p>`:'<p>Try predicting the winner in a new timeline.</p>';
    if(run.posts.length>21)return pick?`<p>Your pick is locked in · ${people[pick].name}</p>`:'<p>Predictions have closed for this timeline.</p>';
    return `<p>${pick?'Your pick is <b>'+people[pick].name+'</b>. ':''}Guess who will take the crown before the first return visit. Change your pick until post 22.</p>${action('predict',pick?'Change pick':'Choose a favorite')}`;
  }
  function predict() {
    const s=stats(run);
    view('Call the crown',`<p>Pick one account to finish with the most fame. Your prediction stays private and doesn’t change the simulation.</p><div class="roster">${people.slice(1).map((p,i)=>action('pick',face(i+1)+`<span>${p.name}<small>${s.fame[i+1]} fame</small></span>`,i+1,'inline box '+(run.prediction===i+1?'selected':''))).join('')}</div>`);
  }
  function profile(id) {
    if(!id)return thread(0);
    const u=people[id],s=stats(run);
    const person=(n,role)=>action('profile',face(n)+`<span>${role}<strong>${people[n].name}</strong></span>`,n,'inline secondary');
    view('Profile',`<div class="inline intro">${face(id)}<div><strong>${u.name} ${s.star===id?'♛':''}</strong><span class="muted">@${u.handle} · ${circles[u.circle]}</span></div></div>
    <div class="controls">${action('club',icon('graph')+circles[u.circle],u.circle)}${!run.demo&&run.posts.length<=21?action('pick',icon('crown',16)+(run.prediction===id?'Your pick':'Predict winner'),id):''}</div>
    <h3>${s.fame[id].toLocaleString()} fame</h3><p>${esc(u.bio)}</p><div class="box"><small>Believes</small><p>“${esc(u.belief)}”</p></div>
    <p class="interests">${labels[u.bias]} specialist · Interested in ${u.likes.slice(0,4).join(', ')}</p>
    <div class="controls relations">${person(u.friend,'Friend')}${person(u.rival,'Rival')}</div>
    <h3>Posts in this timeline</h3><div class="stack">${run.posts.map((p,i)=>p.id===id?short(i):'').reverse().join('')||'<p>Hasn’t picked up this sentence yet.</p>'}</div>`);sound('inspect');
  }
  function short(i){
    const p=run.posts[i];
    return `<button class="box mini" data-act="thread" data-v="${i}"><span class="byline">${face(p.id)} <strong>${people[p.id].name}</strong>${tag(p)}</span><span class="quote">${esc(p.text)}</span></button>`;
  }
  function thread(i){
    const p=run.posts[i], lineage=[];
    for(let j=p.parent;j>=0;j=run.posts[j].parent)lineage.unshift(j);
    const replies=run.posts.map((c,j)=>c.parent===i?short(j):'').join('');
    const author=people[p.id], parent=run.posts[p.parent];
    const reason=!parent?'Your original post':parent.id===author.friend?'Responding to a friend':parent.id===author.rival?'Responding to a rival':parent.id&&people[parent.id].circle===author.circle?'From the same circle':'Picked up in '+circles[author.circle];
    view('Thread',`<div class="stack">${lineage.map(short).join('')}<div class="box selected">${action('profile',face(p.id)+people[p.id].name,p.id,'inline')}<p class="quote">${esc(p.text)}</p><small>${reason}<br>${p.reach.toLocaleString()} reached · Post ${i+1}</small>
      <div class="controls">${p.kind==='misquote'?action('rumor',icon('pulse')+'Investigate',i,'secondary'):''}${i<MAX?action('fork',icon('fork')+'Fork here',i,'primary'):''}${p.id?action('profile','Inspect author',p.id):''}</div></div></div>
      <h3>Direct replies</h3><div class="stack">${replies||'<p>No replies yet.</p>'}</div>`);
  }
  function perform(a,v='',el){
    const n=Number(v);
    if(a!=='filter')closeMenu();
    if(a==='rumor'){
      if(modal.open)modal.close();
      state.controlling=true;
      if(!RumorControl.active){
        const position={top:stream.scrollTop,y:window.scrollY,zoom,panX,panY};
        RumorControl.open({run,save,view,sound,quiet:()=>state.quiet,returned:()=>{
          state.controlling=false;
          move(position.zoom,position.panX,position.panY);render();
          stream.scrollTop=position.top;window.scrollTo(0,position.y);
          const origin=v!==''&&$('#stream [data-act="rumor"][data-v="'+n+'"]');
          (origin||$('[data-act="home"]')).focus({preventScroll:true});
        }},v===''?undefined:n);
      }
      schedule();return;
    }
    if(RumorControl.active&&a==='help'){document.querySelector('[data-rumor="help"]').click();return;}
    if(RumorControl.active&&a==='home'){RumorControl.close();return;}
    if(RumorControl.active&&['new-seed','goals','history'].includes(a))RumorControl.close();
    switch(a){
      case 'play':if(done()) return results();state.playing=!state.playing;heading();schedule();save();break;
      case 'step':if(!done()){state.playing=false;next();}break;
      case 'finish':
        while(!done())World.advance(run);
        state.playing=false;checkGoals();render(true);sound('end');results();break;
      case 'speed':state.speed=({1:2,2:4,4:1})[state.speed];heading();schedule();save();break;
      case 'dice':{
        const list=World.suggestions.filter(s=>s!==run.seed&&s!==input.value);
        input.value=list[Math.floor(Math.random()*list.length)];input.dispatchEvent(new Event('input'));input.focus();break;
      }
      case 'home':filter='';move();feed(true);heading();dimFiltered();break;
      case 'in':move(zoom+.25,panX,panY);break;
      case 'out':move(zoom-.25,panX,panY);break;
      case 'fit':move();break;
      case 'profile':profile(n);break;
      case 'thread':thread(n);break;
      case 'close':modal.close();break;
      case 'fork':{const branch=World.fork(run,n);branch.from=run.uid;branch.nonce=World.hash(branch.nonce+'-'+state.serial);start(branch);break;}
      case 'like':{
        const i=run.likes.indexOf(n);
        if(i>=0)run.likes.splice(i,1);else{run.likes.push(n);sound('like');}
        checkGoals();render();break;
      }
      case 'filter':$('#filters').hidden=!$('#filters').hidden;$('#filter').setAttribute('aria-expanded',!$('#filters').hidden);break;
      case 'choose':filter=filter===v?'':v;feed(true);heading();dimFiltered();if(innerWidth<=800&&el?.closest('.legend'))$('.feed').scrollIntoView();break;
      case 'new':feed(true);break;
      case 'focus':{
        move();const node=$(`.node[data-v="${n}"]`);node.focus({preventScroll:true});node.classList.add('hot');setTimeout(()=>node.classList.remove('hot'),2300);
        if(innerWidth<=800)window.scrollTo(0,0);break;
      }
      case 'art':{const p=run.posts[n];view('By '+people[p.id].name,`<img class="enlarged" alt="${p.art} pixel art" src="${Art.poster(p.art,p.variant)}"><p>${esc(p.text)}</p>${action('thread','Read thread',n)}`,true);break;}
      default:more(a,v,el);
    }
  }
  function closeMenu(){$('#filters').hidden=true;$('#filter').setAttribute('aria-expanded','false');}
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-act]');
    if(b)perform(b.dataset.act,b.dataset.v,b);
    else closeMenu();
  });
  const viewport=$('#viewport');
  viewport.addEventListener('pointerdown',e=>{
    if(zoom<=1||e.button!==0||e.target.closest('button'))return;
    drag={x:e.clientX-panX,y:e.clientY-panY,id:e.pointerId};
    viewport.setPointerCapture(e.pointerId);schedule();
  });
  viewport.addEventListener('pointermove',e=>{
    if(drag&&drag.id===e.pointerId)move(zoom,e.clientX-drag.x,e.clientY-drag.y);
  });
  viewport.addEventListener('lostpointercapture',()=>{drag=null;schedule();});
  viewport.addEventListener('dblclick',e=>{if(!e.target.closest('button'))move(zoom>1?1:1.5);});
  function highlight(e) {
    if(e.pointerType==='touch'||drag||modal.open)return;
    const item=e.target.closest('.node,.post');
    if(!item||item.contains(e.relatedTarget))return;
    if(e.type==='pointerout'){trace(-1);return;}
    const i=item.dataset.post!=null?Number(item.dataset.post):run.posts.findLastIndex(p=>p.id===Number(item.dataset.v));
    trace(i,item.classList.contains('node'));
  }
  document.addEventListener('pointerover',highlight);
  document.addEventListener('pointerout',highlight);
  modal.addEventListener('close',()=>schedule());
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
  document.addEventListener('visibilitychange',()=>schedule());
  window.addEventListener('resize',()=>{move(zoom,panX,panY);lines();});
  stream.addEventListener('scroll',()=>{if(stream.scrollTop<10){unread=0;$('#unread').hidden=true;}});
  document.addEventListener('keydown',e=>{
    if(modal.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(RumorControl.active){
      if(e.key==='Escape')RumorControl.close();
      else if(e.key==='?')perform('help');
      else RumorControl.shortcut(e);
      return;
    }
    if(e.key==='Escape'){input.blur();closeMenu();return;}
    if(e.target.matches('input,textarea,select'))return;
    if(e.key===' '&&e.target.closest('button')&&e.target.matches(':focus-visible'))return;
    if(e.key==='ArrowRight'&&e.shiftKey){e.preventDefault();perform('finish');return;}
    const act=({' ':'play',ArrowRight:'step','?':'help','+':'in','=':'in','-':'out','0':'fit','/':'type'})[e.key];
    if(act){e.preventDefault();if(act==='type')input.focus();else perform(act);}
  });
  input.value=state.draft||'';
  $('#remaining').textContent=input.value.length>110?136-input.value.length:'';
  move();render(true,run.demo?15000:2400);
  if(state.controlling===true)perform('rumor');
  function runLabel(r) {
    return `Timeline ${r.uid}${r.demo?' · Example':r.split!=null?' · Fork of #'+r.from:''}`;
  }
  function breakdown(r,limit=r.posts.length-1) {
    const s=stats(r);
    return `<div class="spectrum" aria-label="Reaction breakdown">${kinds.map(k=>`<span style="width:${s.counts[k]/Math.max(1,limit)*100}%;background:var(--${k})"></span>`).join('')}</div>
    <div class="counts">${kinds.map(k=>`<span><i class="swatch" style="--color:var(--${k})"></i>${labels[k]} <b>${s.counts[k]}</b></span>`).join('')}</div>`;
  }
  function leader(s) {
    return s.star?`<div class="inline leader">${face(s.star)}<div><strong>${people[s.star].name} ${icon('crown',15)}</strong><small>${s.fame[s.star].toLocaleString()} fame</small></div></div>`:'<div class="leader muted">No replies yet</div>';
  }
  function results(){
    const s=stats(run);
    const top=World.kinds.slice().sort((a,b)=>s.counts[b]-s.counts[a])[0];
    const why={
      belief:'The true believers took over. Somewhere, somebody is saving this as a fact.',
      remix:'The remixes took over. Your sentence belongs to the cover bands now.',
      echo:'The echoes took over. Your original line became the catchphrase.',
      misquote:'The misquotes took over. Your sentence is now a rumor about another rumor.'
    };
    const famous=run.posts.map((p,i)=>({p,i})).filter(({p})=>p.id===s.star).sort((a,b)=>b.p.reach-a.p.reach)[0];
    const previous=state.runs.find(r=>r.uid===run.from);
    view('Cascade complete',`<p class="eyebrow">${runLabel(run)}</p><p class="large">“${esc(run.seed)}”</p>
      <div class="box summary"><h2>${s.reach.toLocaleString()} reached</h2><p>${why[top]}</p>${breakdown(run)}</div>
      <h3>Most famous</h3><div class="row">${leader(s)}${action('profile','Profile',s.star)}</div>${short(famous.i)}<h3>Call the crown</h3>${callCrown()}
      <div class="controls">${action('fork',icon('fork')+'Fork halfway',16,'primary')}${previous?action('compare','Compare with #'+previous.uid,previous.uid):action('history','Timelines')}${action('new-seed','New post')}</div>`);
  }
  function history() {
    const ordered=[run,...state.runs.filter(r=>r!==run)];
    view('Timelines',`<p>Fork from any post to keep its past and reroll the future. Compare another timeline with the one on your map.</p>
    <div class="stack">${ordered.map(r=>{
      const s=stats(r),active=r===run;
      return `<section class="box timeline ${active?'selected':''}"><div class="row"><small class="${active?'accent':''}">${runLabel(r)}</small><small>${active?'On map':r.posts.length>MAX?'Complete':'Paused'}</small></div>
        <h3>“${esc(r.seed)}”</h3>
        <div class="inline muted">${s.star?face(s.star):''}${s.star?people[s.star].name+' leads · ':''}${r.posts.length} posts · ${num(s.reach)} reach</div>
        <div class="controls">${active?action('pick-fork',icon('fork')+'Fork timeline',r.uid,'primary')+ (done()?action('results','Results'):action('finish','Finish now')):action('compare','Compare',r.uid,'primary')+action('restore',r.posts.length>MAX?'Open':'Resume',r.uid)+action('remove','Delete',r.uid,'subtle danger')}</div></section>`;
    }).join('')}</div><div class="controls">${action('new-seed','New post') }${action('save','Save options')}</div>`);
  }
  function pickFork(){
    const stop=Math.min(MAX-1,run.posts.length-1);
    view('Fork a timeline',`<p>Choose the last post to keep. Both timelines will be saved. You can compare them under Timelines.</p>
      <div class="box"><div class="row"><strong id="fork-label"></strong><small>${run.posts.length} posts</small></div><input id="fork-pos" type="range" min="0" max="${stop}" value="${Math.floor(stop/2)}" aria-label="Last post to keep" ${stop?'':'disabled'}><div id="fork-preview"></div></div>
      <div class="controls">${action('fork',icon('fork')+'Fork here',0,'primary')}${action('history','Cancel')}</div>`);
    const slider=$('#fork-pos');
    function preview() {
      const i=Number(slider.value),p=run.posts[i];
      $('#fork-label').textContent=i===0?'Original post':'Through post '+(i+1);
      $('#fork-preview').innerHTML=`<div class="inline">${face(p.id)}<strong>${people[p.id].name}</strong>${tag(p)}</div><p class="quote">${esc(p.text)}</p>`;
      $('#modal [data-act="fork"]').dataset.v=i;
    }
    slider.addEventListener('input',preview);preview();
  }
  function compare(other) {
    const a=run,b=other;
    let common=0;
    while(a.posts[common]&&b.posts[common]&&JSON.stringify(a.posts[common])===JSON.stringify(b.posts[common])) common++;
    const shared=common?`${common} shared post${common===1?'':'s'}${common<Math.min(a.posts.length,b.posts.length)?' · They diverge at post '+(common+1):' · One history stops here'}`:'Different origins';
    const column=r=>{
      const s=stats(r);
      return `<section class="box result"><small class="eyebrow">${runLabel(r)}</small><h3>“${esc(r.seed)}”</h3>
        <div class="muted">${s.reach.toLocaleString()} reached · ${r.posts.length} posts</div>${breakdown(r)}${leader(s)}</section>`;
    };
    const last=Math.max(a.posts.length,b.posts.length)-1;
    view('Compare timelines',`<div class="duo">${column(a)}${column(b)}</div><div class="row inspector"><strong>${shared}</strong><span id="comp-label" class="muted"></span></div>
      <input id="comp-pos" type="range" min="0" max="${last}" value="${Math.min(last,common)}" aria-label="Compare post number">
      <div class="duo" id="pair"></div>
      <div class="controls">${action('history',icon('back')+'All timelines')}${action('restore','Open #'+b.uid,b.uid,'primary')}</div>`,true);
    const slider=$('#comp-pos');
    function preview(){
      const i=Number(slider.value);
      $('#comp-label').textContent='Post '+(i+1);
      $('#pair').innerHTML=[a,b].map(r=>{
        const p=r.posts[i];
        return `<div class="box">${p?`<div class="byline">${face(p.id)}<strong>${people[p.id].name}</strong>${tag(p)}</div><div class="quote">${esc(p.text)}</div>`:'<small>No post at this point yet.</small>'}</div>`;
      }).join('');
    }
    slider.addEventListener('input',preview);preview();
  }
  function challenges(){
    const s=stats(run);
    const values=[s.counts.misquote,Math.max(0,...run.likes.map(i=>run.posts.filter(p=>p.parent===i).length)),s.counts.echo,run.posts.filter(p=>p.art).length,Math.max(...s.fame),run.split==null?0:s.counts.belief];
    const totals=[5,3,10,3,3500,5];
    const honors=RumorEngine.records(run).reduce((mask,m)=>mask|(m.honors||0),0);
    view('Challenges',`<p class="accent">${state.earned.length} of ${goals.length} earned across your timelines</p>
    <p>${run.demo?'Post a sentence or fork the example to start earning challenges.':'Every challenge is active. Each one needs to happen within a single cascade.'}</p>
    <div class="stack"><div class="box"><h3>Call the crown</h3>${callCrown()}</div>${goals.map((g,i)=>{
      const won=state.earned.includes(i);
      return `<article class="box ${won?'selected':''}"><div class="row"><strong>${g.title}</strong><span class="${won?'accent':'muted'}">${won?'✓ Earned':(run.demo?0:Math.min(totals[i],values[i]))+' / '+totals[i]}</span></div><p>${g.description}</p>${won?'':`<details><summary>Hint</summary><small>${g.hint}</small></details>`}</article>`;
    }).join('')}</div><div class="controls">${action('new-seed','Write a post','','primary')}${action('pick-fork','Fork timeline')}</div>
    <h3>Rumor control · Timeline ${run.uid}</h3>
    <p>These stamps come from finishing eight rounds in a case on this timeline. Even the example can earn them.</p>
    ${RumorEdition.honors(honors,true)}
    <div class="controls">${action('rumor',icon('pulse',16)+'Open Rumor control')}</div>`);
  }
  let pendingRestore=null,pendingRun=null;
  function settings(){
    view('Settings',`<div class="stack"><div class="box">
      <div class="row preference"><div><strong>Music & effects</strong><small>Muted each time you open the game</small></div>${action('sound',soundOn?'On':'Off','',soundOn?'primary':'secondary')}</div>
      <div class="row preference"><div><strong>Map animation</strong><small>Follow your device or turn motion off</small></div>${action('quiet',state.quiet?'Off':'Auto')}</div></div>
      <div class="box"><h3>${local?'Saved on this device':'Session only'}</h3>
      <p>${local?'The current browser holds your timelines and draft. Keep a file if you move the game or clear browser data.':'Browser storage is unavailable. Download your progress before closing.'}</p>
      <div class="controls">${action('download','Save to file')}${action('import','Restore file')}<input type="file" id="restore-file" accept=".json,application/json" hidden></div></div>
      <div class="row"><small>${state.runs.length} of 24 timeline slots used</small>${action('reset','Reset game','','subtle danger')}</div></div>`);
    $('#restore-file').addEventListener('change',async e=>{
      const file=e.target.files[0];if(!file)return;
      try{
        pendingRestore=await Archive.read(file);
        if(!modal.open)return;
        view('Restore this save?',`<p>Replace your current game with ${pendingRestore.runs.length} saved timelines and ${pendingRestore.earned.length} completed challenges? This replaces your current draft, too.</p>
        <div class="controls">${action('settings','Cancel')}${action('download','Back up current game')}${action('apply','Restore save','','primary')}</div>`);
      }catch(err){
        view('Couldn’t restore',`<p>${esc(err.message)} Your current game is unchanged.</p>${action('settings','Back to settings')}`);
      }
    });
  }
  function loadGame(s){
    RumorControl.close();
    state=s;
    soundOn=false;globalThis.Sound?.enable(false);
    input.value=state.draft;
    $('#remaining').textContent=input.value.length>110?136-input.value.length:'';
    filter='';move();modal.close();
    run=s.runs.find(r=>r.uid===s.current);render(true);
    if(state.controlling===true)perform('rumor');
    toast('Game restored');
  }
  function more(a,v,el){
    const find=()=>state.runs.find(r=>r.uid===Number(v));
    switch(a){
      case 'history':history();break;
      case 'club':club(Number(v));break;
      case 'predict':predict();break;
      case 'pick':if(!run.demo&&run.posts.length<=21){run.prediction=Number(v);save();modal.close();toast('Your pick for the crown · '+people[run.prediction].name);}break;
      case 'results':results();break;
      case 'restore':activate(find());break;
      case 'pick-fork':pickFork();break;
      case 'compare':compare(find());break;
      case 'new-seed':modal.close();input.focus();break;
      case 'goals':challenges();break;
      case 'save':case 'settings':settings();break;
      case 'download':Archive.download(state);break;
      case 'import':$('#restore-file').click();break;
      case 'apply':if(pendingRestore){loadGame(pendingRestore);pendingRestore=null;}break;
      case 'sound':soundOn=!soundOn;globalThis.Sound?.enable(soundOn);settings();if(soundOn)sound('inspect');break;
      case 'quiet':state.quiet=!state.quiet;save();settings();if(RumorControl.active)RumorControl.render();break;
      case 'remove':view('Delete timeline #'+Number(v)+'?',`<p>“${esc(find().seed)}”</p><p>Its forks and your earned challenges will stay.</p><div class="controls">${action('history','Cancel')}${action('delete','Delete timeline',v,'secondary danger')}</div>`);break;
      case 'delete':state.runs=state.runs.filter(r=>r===run||r.uid!==Number(v));save();history();break;
      case 'replace':state.runs.pop();start(pendingRun);pendingRun=null;break;
      case 'reset':view('Reset everything?',`<p>This will erase your timelines, draft, preferences and challenge progress in this browser. You can save a backup first.</p><div class="controls">${action('settings','Cancel')}${action('download','Save to file')}${action('confirm','Delete everything','','secondary danger')}</div>`);break;
      case 'confirm':loadGame(defaults());toast('Game reset · Opening example restored');break;
      case 'help':help();break;
    }
  }
  function help(){
    view('How to play',`<p>Welcome to a tiny, entirely fictional internet. All 20 characters live in this tab. The moon post is a playable example.</p>
      <h3>Start a rumor</h3><p>Type one harmless sentence or roll the dice, then Post. The previous cascade stays in Timelines. Every run lasts 32 reactions. The minutes in the feed are fictional.</p>
      <div class="box stack">${kinds.map((kind,i)=>`<div class="inline definition">${tag({kind})}<span>${['Repeats a line.','Turns it into something new.','Gets the story wrong.','Takes it seriously.'][i]}</span></div>`).join('')}</div>
      <h3>Follow the trail</h3><p>Arrows point from the source to a reply. Dashed paths show recent return visits. Select a face to meet a character and see their friends and rivals. Select a color to filter the feed. Drag the map after zooming in.</p>
      <h3>Change what happens</h3><p>Heart a character’s post to add 250 fame and draw more replies. Fame freezes after the last post. Total reach and heart bonuses decide who wears the crown. Open a thread with the reply bubble, then fork it to reroll what happens next.</p>
      <h3>Rumor control</h3><p>Choose Investigate rumor on a misquote or open Rumor control from the navigation. Pause a repost, trace a headline and try to contain it in eight rounds. Your original cascade waits while you play.</p>
      <h3>Shortcuts</h3><p><kbd>Space</kbd> Play or pause &nbsp; <kbd>→</kbd> One post &nbsp; <kbd>/</kbd> Write<br><kbd>Shift + →</kbd> Finish now<br><kbd>+</kbd> <kbd>−</kbd> Zoom &nbsp; <kbd>0</kbd> Fit &nbsp; <kbd>?</kbd> Help &nbsp; <kbd>Esc</kbd> Close</p>
      <div class="controls">${action('new-seed','Write a post','','primary')}${action('rumor','Rumor control')}${action('goals','Challenges')}${action('settings','Settings')}</div>`);
  }
})();

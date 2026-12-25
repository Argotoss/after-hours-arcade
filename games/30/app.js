
'use strict';
const G=window.Tour,Story=window.BackstageStory,Art=window.BackstageArt,Sound=window.BackstageSound;
const $=q=>document.querySelector(q),app=$('#app'),bar=$('#bar'),dialog=$('#modal');
const key='backstage.tour.1';
const festival=window.Floodlight, stageDesk=window.FloodlightUI;
let rehearsal=null;
let s=G.fresh(),tab='Tour',sound=false,playing=null,slot=0,drag=null,storage=true,toastTimer,form;
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.version===1)s=saved;}catch{storage=false;}
const esc=x=>String(x??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nn=n=>String(n).padStart(2,'0'),duration=n=>Math.floor(n/60)+':'+nn(n%60);
const iconPaths={
  Tour:'M4 20V4m1 1c6-5 9 5 16 0v10c-7 5-10-5-16 0',
  Band:'M3 20v-2a6 6 0 0 1 12 0v2M5 7a4 4 0 1 1 8 0 4 4 0 0 1-8 0M16 4q6 3 0 7m1 2q5 1 5 7',
  Studio:'M2 12h1m3-5v10m4-14v18m4-15v12m4-9v6m4-4v2',
  Archive:'M4 3h16v18H4zM8 3v18m3-13h6m-6 4h4',
  sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  quiet:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  gear:'M9 3l1-2h4l1 3 3 1 3-1 2 4-2 2v4l2 2-2 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-2-4 2-2v-4L1 8l2-4 3 1zM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  heart:'M12 21 3 12C-3 3 8 0 12 7c4-7 15-4 9 5Z',
  bolt:'M14 2 3 14h8l-1 8 11-13h-8z',
  cash:'M2 5h20v14H2zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0M5 12h.2M19 12h.2',
  pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13M9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  edit:'M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20zm12-16 4 4',
  arrow:'M3 12h18m-8-8 8 8-8 8',swap:'M3 7h17l-4-4M21 17H4l4 4',
  close:'M5 5l14 14m0-14L5 19',play:'M7 4v16l13-8z',pause:'M8 5v14m8-14v14',
  poster:'M4 2h16v20H4zM8 6h8m-8 4h4m-4 8 4-5 4 5',
  star:'m12 2 2 7 8 3-8 2-2 8-2-8-8-2 8-3z',
  check:'m4 12 5 5L20 6',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
  book:'M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 0-5-2-10 0zM12 6v14'
};
function ic(name){return `<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" fill="${name==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${iconPaths[name]}"/></svg>`;}
function btn(action,children,cls='',title='',disabled=false){
  return `<button type="button" class="${cls}" data-action="${action}" ${title?`aria-label="${esc(title)}" title="${esc(title)}"`:''} ${disabled?'disabled':''}>${children}</button>`;
}
const primary=(a,t,d=false)=>btn(a,t+ic('arrow'),'primary','',d);
const member=id=>Story.members.find(m=>m.id===id);
const fx=effects=>Object.entries(effects).map(([k,v])=>`<em class="${v<0?'negative':''}">${v>=0?'+':''}${v} ${member(k)?.name.split(' ')[0]||({bond:'chemistry',cash:'cash'})[k]||k}</em>`).join(' ');
const meter=n=>`<span class="meter"><i style="width:${Math.min(100,n)}%"></i></span>`;
function toast(message){const t=$('#toast');t.textContent=message;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),2700);}
function save(){try{localStorage.setItem(key,JSON.stringify(s));storage=true;}catch{storage=false;}}
function header(){
  bar.innerHTML=`<div class="top wrap"><button class="logo" data-action="tab:Tour"><svg viewBox="0 0 44 44" aria-hidden="true"><path fill="currentColor" d="M17 0l6 13L36 3l-5 15 13 3-14 6 8 13-15-8-6 12-1-15L1 34l11-12L0 13l16 2Z"/><circle cx="22" cy="22" r="5" fill="#141414"/></svg>${lettering('BACKSTAGE')}</button>
  <nav>${['Tour','Band','Studio','Archive'].map(n=>btn('tab:'+n,ic(n)+n,tab===n?'selected':'')).join('')}</nav>
  <div class="tools">${btn('sound',ic(sound?'sound':'quiet')+`<span>Sound ${sound?'on':'off'}</span>`,sound?'active':'','Toggle sound')}${btn('settings',ic('gear'),'','Settings and save')}</div></div>`;
}
function stats(){
  const stats=[['cash','Cash','$'+s.cash],['Band','Fans',s.fans.toLocaleString()],['heart','Chemistry',s.bond+'%'],['bolt','Energy',s.energy+'%']];
  return `<section class="summary"><div class="identity"><small>${s.phase==='ending'?'Tour complete':'Your band'}</small><h1>${esc(s.band)} ${btn('rename',ic('edit'),'mini','Rename band')}</h1></div><div class="stats">${stats.map(([icon,name,value])=>`<div>${ic(icon)}<div><small>${name}</small><strong>${value}</strong></div></div>`).join('')}</div></section>`;
}
function preview(id){
  return btn('preview:'+id,ic(playing===id?'pause':'play'),'play'+(playing===id?' on':''),playing===id?'Stop preview':'Listen to '+G.songs[id].title);
}
function row(id,i,edit=false){
  const t=G.songs[id];
  return `<div class="track" data-index="${i}" draggable="true"><span class="serial">${nn(i+1)}</span>${preview(id)}<div class="trackname"><b>${t.title}</b><small><span class="tag ${t.style}">${t.style}</span> ${duration(t.seconds)}</small></div>
  ${edit?`<div class="order">${btn('move:'+i+':-1',ic('up'),'mini','Move earlier',i===0)}${btn('move:'+i+':1',ic('down'),'mini','Move later',i===2)}</div>`:`<span class="bars" aria-label="Intensity ${t.power} of 5">${[1,2,3,4,5].map(n=>`<i class="${n<=t.power?'full':''}"></i>`).join('')}</span>`}
  ${btn('edit:'+i,ic('swap'),'mini','Replace '+t.title)}</div>`;
}
function itinerary(){
  return `<div class="route"><div class="spread"><small>Tour progress</small><span>Floodlight Festival ${ic('Tour')}</span></div><div class="timeline">${G.dates.map((date,i)=>`<span class="${i<s.history.length?'done':i===s.gig-1?'now':''}" title="Gig ${i+1} · ${date}">${i<s.history.length?'✓':i+1}</span>`).join('')}</div></div>`;
}
function prep(v){
  return `<div class="board"><div class="left"><div class="bill"><div class="hero">${stagePrint(v)}
    <div class="badge"><b>Gig ${nn(s.gig)} / 08</b><span>${v.date}</span></div>
    <div class="location">${ic('pin')}${v.district} <i></i> ${s.gig===8?'Festival':G.sceneData(v.scene).name}</div>
    ${btn('poster',ic('poster')+'<span>View poster</span>','posterbtn','View gig poster')}</div>
    <div class="facts">${[['Capacity',v.cap+' people'],['Guarantee','$'+v.pay],['Crowd loves',v.style],['Target',v.goal+' pts']].map(([l,x])=>`<div><small>${l}</small><b>${x}</b></div>`).join('')}</div></div>${stageDesk.invite()}${itinerary()}</div>
    <div class="right"><section class="paper"><div class="tape"></div><div class="spread paperhead">${lettering('SETLIST')}<small>3 tracks / ${duration(s.set.reduce((n,id)=>n+G.songs[id].seconds,0))}</small></div>
    ${s.set.map((id,i)=>row(id,i)).join('')}
    <div class="paperfoot">${btn('edit:0',ic('edit')+'Edit setlist','outline')}${btn('score',`Set score <b>${G.estimate(s)}</b> <u>?</u>`,'pred')}</div></section>
    ${btn('day',ic(s.day?'check':'star')+`<span>${esc(s.day||'Plan a day off')}</span>`+ic('arrow'),'subaction')}
    ${btn('start',`<span>${ic('play')}${s.gig===8?'Play Floodlight':'Play gig'}</span><small>${ic('bolt')} −${G.trackCost(s)} energy</small>`,'primary start')}</div></div>`;
}
function live(v){
  if(s.live?.festival)return stageDesk.screen(s);
  const l=s.live,t=G.songs[s.set[l.step]],m=G.moment(s);
  return `<div class="board live"><div><div class="hero">${stagePrint(v,true)}<div class="broadcast"><small>● Live / Track ${nn(l.step+1)} of 03</small><h2>${t.title}</h2><p>${v.venue}</p>${ic('Studio')}</div></div>
    <section class="panel"><div class="spread"><b>Crowd response</b><b>${Math.min(100,l.score)} / ${v.goal}</b></div>${meter(l.score)}
    <p>${esc(l.feedback||v.brief)}</p></section></div>
    <section class="panel"><small>${m.member?esc(member(m.member)?.name)+' · Band decision':'On stage'}</small><h2>${esc(m.title)}</h2><p>${esc(m.body)}</p>
    ${m.choices.map((c,i)=>btn('choice:'+i,`<b>${esc(c.label)}</b><span>${esc(c.detail)}</span><div>${fx(c.effects||{})}</div>`,'choice')).join('')}</section></div>`;
}
function reviewContent(r){
  return `<div class="spread"><small>${esc(r.review.byline)}</small><strong class="grade">${r.grade}</strong></div><h2>${esc(r.review.headline)}</h2><p>${esc(r.review.body)}</p><p><b>${r.score} pts</b> / ${r.goal} target · ${r.count} in the room</p><div>${fx(r.net)}</div><p>${esc(r.moves[2].result)}</p>${stageDesk.recap(r)}
  ${r.unlocked?`<strong class="unlock">New song · ${r.unlocked}</strong>`:''}<details><summary>Show breakdown</summary>${scoreList(r.parts)}<p>$${r.guarantee} guarantee + $${r.merch} merch + $${r.royalties} royalties</p>${r.moves.map(m=>`<p><b>${esc(m.label)}</b> · ${esc(m.result)}</p>`).join('')}</details>`;
}
function review(){
  const r=s.history.at(-1);
  return `<div class="board recap"><div class="print">${Art.poster(r)}</div><section class="panel">${reviewContent(r)}${primary('next',s.gig===8?'Read your ending':'Book the next gig')}</section></div>`;
}
function booking(){
  return `<div class="title"><small>Gig ${nn(s.gig+1)} / 08 · ${G.dates[s.gig]}</small><h2>${s.gig===7?'Pick a festival stage':'Book your next gig'}</h2><p>The ride restores 18 energy. Each return visit adds $8 to the guarantee.</p></div><div class="grid">${G.ids.map((id,i)=>{
    const v=G.venue(s,i,s.gig+1);
    return `<section class="panel"><div class="print">${Art.poster(v)}</div><h3>${v.gig===8?v.district:v.venue}</h3><b>${v.style} · $${v.pay} · ${v.goal} pts</b><p>${v.bonus} · ${v.cap} capacity</p>${primary('book:'+i,'Book gig')}</section>`;
  }).join('')}</div>`;
}
function ending(){
  const e=Story.ending(s);
  return `<div class="board"><div class="panel"><small>After Floodlight · Eight shows</small><h2>${esc(e.title)}</h2><p>${esc(e.body)}</p><div class="van">${Art.van(G.venue(s))}</div>${primary('reset','Start another tour')}${stageDesk.invite()}</div><div class="panel"><h3>Where they went</h3>${e.epilogues.map(p=>`<p>${esc(p)}</p>`).join('')}${btn('tab:Archive','See the archive','outline')}</div></div>`;
}
function band(){
  return `<div class="title"><small>The lineup</small><h2>Inside the band</h2></div><div class="grid four">${Story.members.map((m,i)=>`<article class="panel"><small>${esc(m.role)}</small><h3>${esc(m.name)}</h3><p>${esc(m.bio)}</p><b>Trust · ${s.trust[m.id]}%</b>${meter(s.trust[m.id])}<p>${esc(m.goal)}</p></article>`).join('')}</div><h2>Local scene · ${s.scene}%</h2><div class="grid">${Story.scenes.map(x=>{const r=Story.rivals.find(y=>y.scene===x.id);return `<article class="panel"><small>${s.affinity[x.id]} shows</small><h3>${x.name}</h3><p>${x.description}</p><b>${r.name}</b><p>${r.bio}</p></article>`;}).join('')}</div>`;
}
function studio(){
  return `<div class="title"><small>Discography / ${s.records.length} releases</small><h2>Record studio</h2><p>Spend your free day on a release. Earn royalties at every show and gain two points per recorded track on the setlist.</p></div><div class="grid">${G.formats.map((f,i)=>`<section class="panel"><small>$${f.cost} / ${f.qty} track${i===2?'s':''}</small><h3>${f.name}</h3><p>${f.tag}</p><p>$${f.royalty} per show · +${f.scene} scene</p>${primary('record:'+i,s.phase!=='prep'?'Between shows only':s.day?'Day already spent':s.cash<f.cost?'Need $'+(f.cost-s.cash):'Make a '+f.name,!!s.day||s.phase!=='prep'||s.cash<f.cost)}</section>`).join('')}</div>
  <div class="grid">${s.records.map(r=>`<section class="panel"><div class="cover">${Art.cover(r)}</div><h3>${esc(r.title)}</h3>${r.tracks.map(i=>`<p>${preview(i)} ${G.songs[i].title}</p>`).join('')}</section>`).join('')}</div>`;
}
function archive(){
  return `<div class="title"><small>Tour archive</small><h2>Posters & press</h2><p>Open a print to read its review and see how the night went.</p></div><div class="grid four">${s.history.map((r,i)=>btn('history:'+i,Art.poster(r)+`<b>${esc(r.venue)} · ${r.grade}</b>`,'print')).join('')}${s.phase==='prep'||s.phase==='live'?btn('poster',Art.poster(G.venue(s))+'<b>Tonight</b>','print'):''}</div>`;
}
function render(){
  header();
  const view=({Band:band,Studio:studio,Archive:archive})[tab]||({prep,live,booking,review,ending})[s.phase];
  app.innerHTML=(rehearsal?stageDesk.screen(rehearsal):stats()+view(G.venue(s)))+`<footer>${btn('help',ic('book')+'How to play')}${btn('extras','Side gigs')}${btn('settings',ic(storage?'check':'gear')+(rehearsal?'Rehearsal only':storage?'Autosaved locally':'Session only'))}</footer>`;
}
function modal(title,html,cls=''){
  dialog.className=cls;
  dialog.innerHTML=`<div class="spread modalhead"><h2 id="modal-heading">${esc(title)}</h2>${btn('close',ic('close'),'mini','Close')}</div>${html}`;
  if(!dialog.open)dialog.showModal();
}
const scoreList=parts=>parts.map(([k,v])=>`<div class="spread line"><span>${k}</span><b>${v>0?'+':''}${v}</b></div>`).join('');
const sideGigs = [
  ['beat-keeper','Beat Keeper','Keep time in the dark.'],
  ['encore','Encore','Find the secret lineup.'],
  ['gate-check','Gate Check','Inspect tickets at the door.'],
  ['pedals','Blackout','Switch off the pedalboard.'],
  ['vinyl-flip','Vinyl Flip','Match the record sleeves.'],
  ['lab1','Patch Bay','Route the stage cables.'],
  ['lab2','Midnight Merch','Run the merch table.'],
  ['lab3','Curtain Call','Follow the spotlight cues.'],
  ['lab4','Breakbeat Workshop','Program a 16-step groove.'],
  ['load-out','Load Out','Fit the gear in the van.'],
];
function sideMenu(){
  const target=storage?'':'target="_blank" rel="noopener"';
  const links=sideGigs.map(([slug,name,description],i)=>
    `<a href="extras/${slug}/index.html" ${target} class="sidegig"><small>${nn(i+1)}</small><span><b>${name}</b><span>${description}</span></span>${ic('arrow')}</a>`
  ).join('');
  const note=storage?'Your tour is saved. These games have separate progress.':'Each game opens in a new tab. Keep this tab open to protect your tour.';
  modal('Side gigs',`<p>${note}</p><div class="sidelineup">${links}</div>`,'sidepanel');
}
function editor(){
  modal('Edit setlist',`<p>${G.venue(s).brief}</p><div class="editrows">${s.set.map((id,i)=>`<div class="${slot===i?'focus':''}">${row(id,i,true)}</div>`).join('')}</div><h3>Replace track ${slot+1}</h3>${s.catalog.filter(i=>!s.set.includes(i)).map(id=>{const t=G.songs[id];return `<div class="option">${preview(id)}${btn('replace:'+id,`<b>${t.title}</b><small>${t.style} · Power ${t.power} · ${member(t.lead).name.split(' ')[0]}</small>`)}</div>`;}).join('')}${primary('close','Done · '+G.estimate(s)+' pts')}`);
}
function recordForm(){
  const f=G.formats[form.format];
  modal('Release a '+f.name,`<div class="cover">${Art.cover({...G.venue(s),...form})}</div><label>Record title<input id="recordname" maxlength="30" value="${esc(form.title)}"></label>${f.qty===1?`<label>Track<select id="song">${s.catalog.map(i=>`<option value="${i}" ${i===form.id?'selected':''}>${G.songs[i].title}</option>`).join('')}</select></label>`:`<p>${s.set.map(i=>G.songs[i].title).join(' · ')}</p>`}${btn('art','Change cover','outline')}${primary('release','Release for $'+f.cost)}`);
}
function music(id){
  stageDesk.sync(null,false);
  Sound.stop();playing=null;
  if(sound&&id!=null&&!document.hidden){
    playing=id;Sound.play(G.songs[id],{live:s.phase==='live',scene:G.venue(s).scene,score:s.live?.score||G.estimate(s),step:s.live?.step||0});
  }
}
function sync(){
  if(rehearsal||s.live?.festival){
    Sound.stop();playing=null;
    stageDesk.sync(rehearsal||s,sound&&tab==='Tour',(s.volume??55)/100);
  }else music(s.phase==='live'?s.set[s.live.step]:null);
}
function festivalAction(action,arg,button){
  const wasPick=button.hasAttribute('aria-pressed');
  const songScroll=app.querySelector('.fl-songs')?.scrollTop;
  if(action==='rehearse'&&['prep','ending'].includes(s.phase))rehearsal=festival.rehearse(s);
  else if(action==='stage'&&rehearsal?.live?.festival?.log.length===0&&G.ids[Number(arg)]){
    const {selected,light}=rehearsal.live.festival;
    rehearsal=festival.rehearse(s,Number(arg));
    Object.assign(rehearsal.live.festival,{selected,light});
  }else if(action==='leave')rehearsal=null;
  else festival.act(rehearsal||s,action,arg);
  sync();
  const top=action==='rehearse'||action==='leave'||(rehearsal||s).phase==='review';
  change(top);
  const songs=app.querySelector('.fl-songs');
  if(wasPick&&songs&&songScroll)songs.scrollTop=songScroll;
  const focus=wasPick?app.querySelector(`[data-action="${button.dataset.action}"]`):app.querySelector('.fl-controls,.fl-demo-review');
  focus?.focus({preventScroll:true});
  if(!top)focus?.scrollIntoView({block:'nearest'});
}
function change(top=false){dialog.close();if(!rehearsal)save();render();if(top)window.scrollTo(0,0);}
function swap(a,b){if(a===null||b<0||b>2||s.phase!=='prep')return;[s.set[a],s.set[b]]=[s.set[b],s.set[a]];slot=b;save();render();if(dialog.open)editor();}
document.addEventListener('click',event=>{
  const button=event.target.closest('button[data-action]');if(!button)return;
  const [a,x,y]=button.dataset.action.split(':'),i=Number(x);
  switch(a){
    case 'extras':sideMenu();break;
    case 'flood':festivalAction(x,y,button);break;
    case 'tab':{
      const onStage=!!(rehearsal||s.live?.festival);
      rehearsal=null;tab=x;if(onStage)sync();change(true);break;
    }
    case 'close':dialog.close();break;
    case 'sound':
      if(sound){Sound.disable();stageDesk.sync(null,false);sound=false;playing=null;}
      else {sound=Sound.enable();if(sound){if(rehearsal||s.live?.festival)sync();else music(s.set[s.live?.step||0]);}else toast('Audio unavailable in this browser.');}
      render();break;
    case 'preview':
      if(!sound){modal('Turn on sound?',`<p>Preview ${G.songs[i].title} and hear the band live. Use the speaker button to mute anytime.</p>${primary('listen:'+i,'Turn on and listen')}`);break;}
      music(playing===i?null:i);render();if(dialog.open)editor();break;
    case 'listen':sound=Sound.enable();if(sound)music(i);else toast('Audio unavailable.');change();break;
    case 'rename':modal('Band name',`<input id="name" maxlength="22" value="${esc(s.band)}">${primary('name','Save name')}`);$('#name').select();break;
    case 'name':s.band=$('#name').value.trim()||s.band;change();break;
    case 'poster':modal(G.venue(s).venue,`<div class="print">${Art.poster(G.venue(s))}</div>`);break;
    case 'history':{const r=s.history[i];modal(r.venue,`<div class="print">${Art.poster(r)}</div>`+reviewContent(r));break;}
    case 'edit':slot=i;editor();break;
    case 'move':swap(i,i+Number(y));break;
    case 'replace':s.set[slot]=i;save();render();editor();break;
    case 'score':modal('Set score',`<p>${G.venue(s).brief} A shift of two power levels adds dynamics. ${s.gig===8?'Your live order, crowd mood and band decisions finish the score.':'Your three live decisions finish the score.'}</p>${scoreList(G.breakdown(s))}<h3>${G.estimate(s)} pts · Target ${G.venue(s).goal}</h3>`);break;
    case 'day':modal('Day off',s.day?`<p>Already spent this week · ${esc(s.day)}</p>`:`<p>Pick one activity before the show or head straight to the stage.</p>${G.days.map(d=>btn('activity:'+d.id,`<b>${d.label}</b><span>${d.desc}</span><div>${fx(d.effects)}</div>`,'choice','',s.cash<-(d.effects.cash||0))).join('')}${btn('tab:Studio','Visit the record studio','outline')}`);break;
    case 'activity':G.downtime(s,x);change();break;
    case 'start':if(s.gig===8)festival.start(s);else G.start(s);sync();change(true);break;
    case 'choice':G.choose(s,i);sync();change(true);break;
    case 'next':G.advance(s);change(true);break;
    case 'book':G.book(s,i);change(true);break;
    case 'record':form={id:s.set[0],format:i,title:G.songs[s.set[0]].title,variant:s.gig-1};recordForm();break;
    case 'art':form.variant=(form.variant+1)%8;recordForm();break;
    case 'release':if(G.release(s,form)){change(true);toast('Released! Find your record in the studio.');}else modal('Already released','<p>Try a different track or change the songs in your setlist.</p>');break;
    case 'settings':modal('Settings',`<p>${storage?'Your tour autosaves on this device.':'Storage unavailable. Leave this page open to keep playing.'}</p><label>Music volume<input type="range" min="0" max="100" value="${s.volume??55}" id="volume"></label>${btn('save','Save tour now','outline')}${btn('help','How to play','outline')}${btn('reset','Restart tour','outline')}`);break;
    case 'save':save();dialog.close();toast(storage?'Tour saved.':'Storage unavailable.');break;
    case 'reset':modal('Start over?',`<p>This replaces your current tour, releases and archive.</p>${primary('restart','Start a new tour')}${btn('close','Keep playing','outline')}`);break;
    case 'restart':rehearsal=null;stageDesk.sync(null,false);s=G.fresh();Sound.disable();sound=false;playing=null;tab='Tour';change(true);break;
    case 'help':modal('How to play',`<p>Manage eight gigs, from a basement to Floodlight Festival. Rename your band with the pencil.</p><h3>Before doors</h3><p>Drag songs into order or edit your setlist. Match the crowd’s favorite style, vary the intensity and finish big. Open Set score for details.</p><p>Spend one free day on an activity or a record. This is optional. Records earn money at each gig.</p><h3>Showtime</h3><p>Play three songs and make a choice on each. Beat the target to build chemistry. Trust helps handoffs, energy powers risky moves and scene support can win a headline slot.</p><h3>Floodlight Festival</h3><p>Try a headline rehearsal before any gig without spending tour resources. On night eight, call the songs in any order, match the lights to the style and choose how to link each pair. Repair the gear when it fails. Reach 70 crowd mood with 8 energy left for an encore.</p><p>After the review, book your next show. The archive keeps your posters. There’s no timer and sound is optional.</p>`);break;
  }
});
document.addEventListener('input',e=>{
  if(e.target.id==='volume'){s.volume=+e.target.value;Sound.volume(s.volume/100);window.FloodlightSound.volume(s.volume/100);save();}
  if(e.target.id==='recordname'){form.title=e.target.value;dialog.querySelector('.cover').innerHTML=Art.cover({...G.venue(s),...form});}
  if(e.target.id==='song')form.id=+e.target.value;
});
document.addEventListener('dragstart',e=>{const item=e.target.closest('.track');if(item){drag=+item.dataset.index;e.dataTransfer.setData('text/plain',String(drag));}});
document.addEventListener('dragover',e=>{if(drag!==null&&e.target.closest('.track'))e.preventDefault();});
document.addEventListener('drop',e=>{const item=e.target.closest('.track');if(item&&drag!==null){e.preventDefault();swap(drag,+item.dataset.index);}drag=null;});
document.addEventListener('dragend',()=>drag=null);
document.addEventListener('visibilitychange',()=>{sync();render();});
dialog.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='name')dialog.querySelector('[data-action="name"]').click();});
Sound.volume((s.volume??55)/100);
save();render();


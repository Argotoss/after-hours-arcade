'use strict'
;(()=>{
const $=id=>document.getElementById(id)
const {people,all,media,scoreNames,compile,shot}=Night
const key='thecut.afterhours.409.v1'
const pink=['#71e6c1','#94beff','#ff9ec5','#ffd487']
const audio=NightAudio
const sets=NightSets, wardrobe=NightWardrobe
const duration=t=>(t/10).toFixed(1)+'s'
const label=c=>c.who<0?'Insert':people[c.who]
const colors=c=>pink[c.who]||'#b9afe8'
const evidenceText={
  card:['Gold keycard marked Room 409','The reverse reads Production · Audio Suite'],
  invoice:['Studio receipt for Cleo · 5,000','Staged entrance · paid by production'],
  clock:['Hall camera at 23:16','A slate enters the frame marked Take 03']
}
const describe=(c,p)=>c.kind==='proof'?evidenceText[c.id][p.index]:label(c)+' · '+c.title
const pad=n=>String(n).padStart(2,'0')
const clock=t=>pad(Math.floor(t/600))+':'+pad(Math.floor(t/10)%60)+'.'+Math.floor(t%10)
const draftCopy=x=>JSON.parse(JSON.stringify(x))
const toScene=c=>({who:c.who,mood:c.mood,base:c.length/10,line:c.kind==='look'?'':'dialogue'})
document.body.insertAdjacentHTML('afterbegin',Art.definitions()+sets.definitions()+wardrobe.definitions())
function scene(c,tiny=false,seconds=0){
  if(c.kind==='proof')return NightProps.scene(c.id,tiny,seconds)
  if(c.kind==='dinner')return Art.scene(c.original,tiny)
  return Art.scene(toScene(c),tiny,{background:sets.background(c.spot),body:wardrobe.body(c.who,c.spot),front:wardrobe.gesture(c.who,c.spot)+sets.foreground(c.spot)})
}
function animate(parent,c,t,rest=false){
  const svg=parent.querySelector('svg.scene')
  if(c.kind==='proof'){NightProps.frame(svg,c.id,t);return}
  if(c.kind==='dinner'){Art.frame(parent,rest?{...c.original,base:0}:c.original,t);return}
  const actor=toScene(c)
  if(rest)actor.base=0
  Art.frame(parent,actor,t)
  sets.animate(svg,c.spot,t)
  wardrobe.animate(svg,c.who,c.spot,t,c.mood)
}
const endingCount=18
function recordOf(entry){
  if(typeof entry?.choice!=='string')return null
  const cut=Night.normalize(entry.draft)
  if(!cut?.cut.length)return null
  const report=Night.report(cut),first=NightFallout.first(report)
  const decision=first.choices.find(x=>x.id===entry.choice)
  if(!decision)return null
  const story=NightFallout.later(report,decision.id)
  return {draft:cut,choice:decision.id,report,first,decision,story}
}
let draft=Night.fresh(),library=[],pending=null,records=[]
let reels=Night.dinner(new URLSearchParams(location.hash.slice(1)).get('dinner'))
try{
  const saved=JSON.parse(localStorage.getItem(key))
  if(saved){
    if(!reels.length)reels=Night.dinner(saved.reels)
    const restored=Night.normalize(saved.draft)
    if(restored)draft=restored
    library=Array.isArray(saved.library)?saved.library.slice(0,6).map(x=>Night.normalize(x)).filter(x=>x&&x.cut.length):[]
    if(Array.isArray(saved.records)){
      for(const entry of saved.records.slice(0,endingCount)){
        const record=recordOf(entry)
        if(record&&!records.some(x=>x.story.ending===record.story.ending))records.push(record)
      }
    }
    if(saved.pending&&restored?.cut.length)pending={choice:typeof saved.pending.choice==='string'?saved.pending.choice:'',seen:saved.pending.seen===true}
  }
}catch{}
const footage=[...all,...reels]
$('fromDinner').hidden=!reels.length
if(reels.length)$('fromDinner').title='Closing shots from your dinner season'
function save(){
  const endings=records.map(({draft,choice})=>({draft,choice}))
  const tape=reels.at(-1)?.id.slice(4)||''
  try{localStorage.setItem(key,JSON.stringify({draft,library,pending,records:endings,reels:tape}));$('saveState').textContent='✓ Saved locally'}
  catch{$('saveState').textContent='Session only'}
}
let selection=Math.min(1,draft.cut.length-1),sourceId='',plan=compile(draft),view=plan
if(!draft.cut.length){sourceId='deny';view=compile({cut:[shot(sourceId)]})}
let pos=view.shots[selection]?.start||0,filter='all',undo=[],redo=[],playing=false,audible=false,frame=0,lastPaint=0,startTime=0,painted='',noticeId
// The playhead belongs to this tab. A tab closing on an older version must
// never overwrite a newer cut or reopen a source from another season.
try{
  const mark=JSON.parse(sessionStorage.getItem(key+'.playhead'))
  if(mark&&mark.cut===JSON.stringify(draft)&&!pending){
    if(['all','booth','look','proof'].includes(mark.filter)||(mark.filter==='dinner'&&reels.length))filter=mark.filter
    if(Number.isInteger(mark.selection)&&plan.shots[mark.selection])selection=mark.selection
    if(footage.some(c=>c.id===mark.sourceId)){
      sourceId=mark.sourceId
      view=compile({cut:[shot(sourceId)]})
    }
    if(mark.sourceId===sourceId&&Number.isFinite(mark.pos))pos=Math.max(0,Math.min(view.ticks,mark.pos))
    else pos=view.shots[selection]?.start||0
  }
}catch{}
function rememberPlayhead(){
  try{sessionStorage.setItem(key+'.playhead',JSON.stringify({cut:JSON.stringify(draft),filter,selection,sourceId,pos}))}catch{}
}
const current=()=>plan.shots[selection]
function notice(str){
  $('notice').textContent=str;$('notice').classList.add('visible')
  clearTimeout(noticeId);noticeId=setTimeout(()=>$('notice').classList.remove('visible'),2200)
}
function highlight(){
  document.querySelectorAll('.cutShot').forEach((el,i)=>el.classList.toggle('picked',i===selection&&!sourceId))
  document.querySelectorAll('.sourceItem').forEach(el=>el.classList.toggle('chosen',el.dataset.id===sourceId))
  $('earlier').disabled=selection<1||!!sourceId
  $('later').disabled=selection<0||selection>=plan.shots.length-1||!!sourceId
  $('remove').disabled=selection<0||!!sourceId
  const quiet=current()?.quiet,accent=current()?.accent
  $('sting').disabled=$('remove').disabled||draft.score==='none'
  $('sting').classList.toggle('hot',!!(accent||quiet)&&!$('sting').disabled)
  $('sting').textContent=$('sting').disabled?'Cue ↗':quiet?'Silent ↗':accent?'♪ Sting ↗':'Cue ↗'
  $('sting').title=draft.score==='none'?'Choose music to add cues':'Place a sting or drop the music on this shot'
}
function controls(){
  $('play').textContent=playing?'Ⅱ':'▶'
  $('playCut').textContent=playing&&!sourceId?'Ⅱ Pause cut':'▶ Play cut'
  $('playCut').disabled=$('send').disabled=$('script').disabled=!draft.cut.length
}
function draw(){
  const item=Night.at(view,pos)
  if(!item)return
  const {s,p,local,rest,picture:look,pictureTime,caption}=item
  const c=s.src
  if(!sourceId&&selection!==s.index){selection=s.index;inspect();highlight();showSelected()}
  if(painted!==c.id+'-'+look.id){
    painted=c.id+'-'+look.id
    $('film').innerHTML=scene(look)
  }
  const track=c.kind==='dinner'?'PREVIOUSLY · '+c.time:Night.kinds[c.kind].toUpperCase()
  $('sourceLabel').textContent=(sourceId?'RAW':'CUT '+pad(s.index+1))+' / '+(p.covered?'VOICEOVER':track)
  $('screen').classList.toggle('flashback',c.kind==='dinner')
  $('film').setAttribute('aria-label',describe(look,p))
  $('speaker').textContent=rest?'':c.who<0?'':people[c.who]+(p.covered?' · VO':'')
  $('caption').textContent=caption
  animate($('film'),look,pictureTime,rest)
  $('elapsed').textContent=clock(pos);$('total').textContent=clock(view.ticks)
  $('scrub').max=view.ticks;$('scrub').value=pos
  $('scrub').setAttribute('aria-valuetext',clock(pos)+' of '+clock(view.ticks))
  $('scrub').style.setProperty('--v',100*pos/view.ticks+'%')
  const active=$('timeline').querySelector('.picked')
  if(active)active.style.setProperty('--at',Math.min(99,100*local/s.duration)+'%')
  document.querySelectorAll('#inspector [data-part]').forEach(el=>el.classList.toggle('now',!rest&&+el.dataset.part===p.index))
}
function stop(){
  playing=false;cancelAnimationFrame(frame);audio.stop();controls()
}
function run(t){
  if(!playing)return
  if(t-lastPaint>41){
    lastPaint=t;pos=Math.min(view.ticks,Math.max(0,(t-startTime)/100))
    draw()
    if(pos>=view.ticks){stop();return}
  }
  frame=requestAnimationFrame(run)
}
function start(){
  if(!view.ticks||document.hidden)return
  stop()
  if(pos>=view.ticks-.01)pos=0
  if(innerWidth<900&&$('screen').getBoundingClientRect().top<0)$('screen').scrollIntoView()
  playing=true;startTime=performance.now()-100*pos;controls();draw()
  if(!sourceId)audio.play(draft.score,pos/10,view.ticks/10,view.marks)
  frame=requestAnimationFrame(run)
}
function seek(t){
  const was=playing;stop();pos=Math.min(view.ticks,Math.max(0,t));draw();if(was&&pos<view.ticks)start()
}
function preview(id,auto=true){
  stop();sourceId=id;view=compile({cut:[shot(id)]});pos=0
  inspect();highlight();draw();if(auto)start()
}
function showSelected(){
  const b=$('timeline').querySelector('.picked'),r=$('rail')
  if(b&&(b.offsetLeft<r.scrollLeft||b.offsetLeft+b.offsetWidth>r.scrollLeft+r.clientWidth))r.scrollLeft=Math.max(0,b.offsetLeft-30)
}
function select(index,auto=false,fraction=0){
  if(!plan.shots.length)return preview(sourceId||'deny',false)
  stop();selection=Math.min(plan.shots.length-1,Math.max(0,index));sourceId=''
  view=plan;pos=current().start+Math.min(current().duration-.01,Math.max(0,current().duration*fraction))
  inspect();highlight();draw();showSelected()
  if(auto)start()
}
function picker(){
  const list=filter==='all'?footage:footage.filter(c=>c.kind===filter)
  $('sources').innerHTML=list.map(c=>'<div class="sourceItem" data-id="'+c.id+'"><button class="raw" draggable="true" aria-label="Preview '+c.title+'"><span class="thumb">'+scene(c,true)+'</span><span class="sourceCopy"><strong>'+(c.kind==='dinner'?c.time+' · ':'')+c.title+'</strong><small><b style="color:'+colors(c)+'">'+label(c)+'</b> · '+duration(c.length+shot(c.id).hold)+'</small></span></button><button class="append" title="Add after selected shot" aria-label="Add '+c.title+'">+</button></div>').join('')
  document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.kind===filter))
  highlight()
}
function cells(s){
  // Sample the retained frames. A two-sided card or a cut to another face
  // should look different on the timeline as soon as the edit is applied.
  const count=s.cover||s.src.kind==='proof'?s.parts.length:Math.max(2,Math.min(4,Math.ceil(s.duration/15)))
  const byPart=s.cover||s.src.kind==='proof'
  return Array.from({length:count},(_,i)=>{
    const part=s.parts[i]
    const t=byPart?part.at+part.duration*.55:s.start+s.spoken*(i+.48)/count
    const {picture,pictureTime,p}=Night.at(plan,t)
    const flex=byPart?part.duration+(i===count-1?s.hold:0):1
    return '<span class="sample'+(p.covered?' voiced':'')+'" data-still="'+picture.id+'" data-pose="'+pictureTime+'" style="flex:'+flex+'">'+scene(picture,true)+'</span>'
  }).join('')
}
function strip(){
  $('summary').textContent=plan.shots.length+' / '+Night.limit+' · '+duration(plan.ticks)
  $('timeline').innerHTML=plan.shots.map(s=>{
    const c=s.src
    const accent=draft.score!=='none'&&s.accent,quiet=draft.score!=='none'&&s.quiet
    const cue=accent?'<i class="cueTick" style="left:'+100*(s.hitAt-s.start)/s.duration+'%"></i>':''
    const caption=pad(s.index+1)+' · '+c.title+' · '+duration(s.duration)+(accent?' · Sting at '+duration(s.hitAt-s.start):quiet?' · Silent':'')
    return '<button class="cutShot" draggable="true" data-i="'+s.index+'" title="'+caption+' · Click an image to seek, drag to move" aria-label="'+caption+'" style="--tint:'+colors(c)+';flex:'+s.duration+' 0 '+Math.max(132,Math.min(265,s.duration*3))+'px"><span class="roll">'+cells(s)+cue+'<span class="num">'+(s.incoming?'↳ ':'')+pad(s.index+1)+(accent?' ♪':quiet?' —':'')+(s.cover?' VO':'')+'</span></span><span class="stripLabel"><b>'+c.title+'</b><small>'+duration(s.duration)+'</small></span></button>'
  }).join('')+(draft.cut.length<Night.limit?'<button id="insert">+ Add shot</button>':'')
  for(const sample of $('timeline').querySelectorAll('[data-still]')){
    animate(sample,media[sample.dataset.still],+sample.dataset.pose)
  }
  $('tracks').innerHTML=Object.entries(scoreNames).map(([v,n])=>'<button aria-pressed="'+(draft.score===v)+'" data-score="'+v+'">'+n+'</button>').join('')
  $('undo').disabled=!undo.length;$('redo').disabled=!redo.length
  controls();highlight()
}
function inspect(){
  const s=sourceId?view.shots[0]:current()
  if(!s)return
  const c=s.src
  const tokens=c.parts.map((p,i)=>{
    const kept=Night.has(s,i),voiced=kept&&!!(s.coverMask&(1<<i))
    const title=(kept?'Remove':'Keep')+' · '+duration(p.size)+(voiced?' · Over '+label(media[s.cover]):'')
    return '<button data-part="'+i+'" aria-pressed="'+kept+'" title="'+title+'" class="'+(voiced?'voiced':'')+'" '+(c.parts.length===1?'disabled':'')+'>'+p.words+'</button>'
  }).join('')
  const instruction=c.kind==='dinner'?'Flashback · '+Game.titles[c.episode]:c.kind==='look'?'Adjust the silence.':c.kind==='proof'?Night.diagnose(s):c.id==='deny'&&Night.has(s,0)&&Night.has(s,2)?(Night.has(s,1)?'Try cutting “never”.':'Tap “never” to restore the denial.'):'Tap a phrase to cut or restore it.'
  const divide=s.parts.length>1&&draft.cut.length<Night.limit?'<button id="divide" title="Split at a phrase boundary (S)">Split</button>':''
  const join=Night.otherTake(s)&&!sourceId?'<button id="joinTakes" title="Join two answers from the confessional (J)">Join takes</button>':''
  const top='<div class="editorTop"><h3>'+label(c)+' · '+c.title+'</h3><span class="spacer"></span>'+join+(!sourceId?'<button id="compare" title="Compare with the raw take (C)">Compare</button>':'')+'<span class="time">'+duration(s.duration)+'</span></div>'
  $('inspector').innerHTML=top+(sourceId?
    '<div class="context"><span class="mono">RAW '+c.time+'</span> '+c.context+'</div><div class="row"><button id="appendHere" class="primary">+ Add to cut</button>'+(draft.cut.length?'<button id="backEdit">Return to edit</button>':'')+'</div>':
    '<div class="bits">'+tokens+'</div><div class="fine"><span>'+instruction+'</span><div class="spacer"></div>'+(c.kind==='booth'?'<button id="cover">'+(s.cover?'VO · '+label(media[s.cover]):'Overlay look')+'</button>':'')+divide+'<button id="trimNight">Trim ↗</button></div>')
}
function redraw(i){
  plan=compile(draft);selection=draft.cut.length?Math.max(0,Math.min(i,draft.cut.length-1)):-1
  painted='';strip();select(selection);save()
}
function commit(next,i=selection,cue='trim'){
  const clean=Night.normalize(next)
  if(!clean)return notice('That edit is outside the available footage.')
  if(Night.equals(clean,draft))return
  undo.push({draft,selection});if(undo.length>60)undo.shift()
  redo=[];draft=clean;redraw(i);audio.cue(cue)
}
function change(data){
  if(sourceId||!current())return
  commit({...draft,cut:draft.cut.map((s,i)=>i===selection?{...s,...data}:s)})
}
function add(id,index=selection+1){
  if(draft.cut.length>=Night.limit)return notice('Ten shots maximum. Remove a shot first.')
  const cut=draft.cut.slice();cut.splice(index,0,shot(id))
  commit({...draft,cut},index,'add')
}
function move(from,to){
  if(from<0||to<0||to>=draft.cut.length||from===to)return
  const cut=draft.cut.slice();cut.splice(to,0,cut.splice(from,1)[0]);commit({...draft,cut},to)
}
function travel(a,b){
  if(!a.length)return
  b.push({draft,selection});const h=a.pop();draft=h.draft;redraw(h.selection);audio.cue('undo')
}
$('filters').onclick=e=>{const b=e.target.closest('button');if(b){filter=b.dataset.kind;picker();$('sources').scrollTop=0}}
$('sources').onclick=e=>{
  const row=e.target.closest('.sourceItem')
  if(!row)return
  if(e.target.closest('.append'))add(row.dataset.id)
  else preview(row.dataset.id)
}
$('timeline').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.id==='insert')return insert()
  const rect=b.querySelector('.roll').getBoundingClientRect()
  const fraction=e.detail&&e.clientY<=rect.bottom?(e.clientX-rect.left)/rect.width:0
  select(+b.dataset.i,false,fraction)
}
$('inspector').onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  if(b.hasAttribute('data-part')){
    const s=current(),index=+b.dataset.part,next=s.mask^(1<<index)
    if(!next)return notice('Keep one beat or remove the whole shot.')
    const parts=s.src.parts.filter(p=>next&(1<<p.index))
    const lead=parts[0].index===s.parts[0].index?s.lead:0
    const tail=parts.at(-1).index===s.parts.at(-1).index?s.tail:0
    change({mask:next,lead,tail})
    const restored=current().parts.find(p=>p.index===index)
    if(restored)seek(restored.at+Math.min(4,restored.duration/2))
    if(!e.detail)$('inspector').querySelector('[data-part="'+index+'"]').focus({preventScroll:true})
    notice(Night.diagnose(current()))
  }
  if(b.id==='appendHere')add(sourceId)
  if(b.id==='backEdit')select(selection)
  if(b.id==='trimNight')trim()
  if(b.id==='cover')cover()
  if(b.id==='divide')divide()
  if(b.id==='compare')compare()
  if(b.id==='joinTakes')joinTakes()
}
$('earlier').onclick=()=>move(selection,selection-1)
$('later').onclick=()=>move(selection,selection+1)
$('remove').onclick=()=>commit({...draft,cut:draft.cut.filter((_,i)=>i!==selection)},selection,'remove')
$('undo').onclick=()=>travel(undo,redo);$('redo').onclick=()=>travel(redo,undo)
$('sting').onclick=mixCue
$('tracks').onclick=e=>{
  const score=e.target.dataset.score
  if(!score)return
  if(playing&&score===draft.score)return
  commit({...draft,score});if(audible)audio.preview(score)
}
$('play').onclick=$('screenPlay').onclick=()=>playing?stop():start()
$('playCut').onclick=()=>playing&&!sourceId?stop():select(0,true)
$('scrub').oninput=e=>seek(+e.target.value)
function toggleSound(){
  audible=audio.enable(!audible)
  $('sound').textContent=audible?'Sound on':'Sound off'
  $('sound').setAttribute('aria-pressed',audible)
  $('sound').setAttribute('aria-label',audible?'Mute sound':'Enable sound')
  if(audible&&playing&&!sourceId)audio.play(draft.score,pos/10,view.ticks/10,view.marks)
  else if(audible)audio.cue('next')
  else notice('Sound off')
}
$('sound').onclick=toggleSound
$('full').onclick=()=>{
  const expanded=document.body.classList.toggle('cinema')
  $('full').setAttribute('aria-label',expanded?'Exit expanded view':'Enlarge monitor')
  $('full').setAttribute('aria-pressed',expanded)
  document.querySelectorAll('header,.rushes,.inspector,.timeline,footer').forEach(el=>el.inert=expanded)
  $('full').focus({preventScroll:true})
}
picker();strip();inspect();draw();showSelected();save()

const modal=$('modal')
let stopMovie=()=>{}
function close(){stopMovie();stopMovie=()=>{};stop();modal.close()}
function dialog(title,content,locked=false,wide=false){
  stopMovie();stopMovie=()=>{};stop()
  modal.className=wide?'wide':''
  modal.dataset.locked=locked?'1':''
  $('content').innerHTML=(!locked?'<button class="dismiss" aria-label="Close">✕</button>':'')+'<h2 class="dialogTitle" id="dlgTitle">'+title+'</h2>'+content
  modal.setAttribute('aria-labelledby','dlgTitle')
  modal.querySelectorAll('.dismiss,.cancel').forEach(b=>b.onclick=close)
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
  $('dlgTitle').tabIndex=-1
  $('dlgTitle').focus({preventScroll:true})
}
modal.addEventListener('cancel',e=>{if(modal.dataset.locked)e.preventDefault();else {stopMovie();stopMovie=()=>{};stop()}})
modal.onclick=e=>{if(e.target===modal&&!modal.dataset.locked)close()}
function insert(){
  dialog('Append a shot','<div class="picker">'+footage.map(c=>'<button data-add="'+c.id+'"><span class="mini">'+scene(c,true)+'</span><span>'+(c.kind==='dinner'?c.time+' · ':'')+c.title+'<small>'+label(c)+' · '+duration(c.length+shot(c.id).hold)+'</small></span></button>').join('')+'</div>',false,true)
  modal.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{close();add(b.dataset.add,draft.cut.length)})
}
function transcript(){
  const rows=plan.shots.map(s=>{
    const source=s.src
    const beats=s.parts.map(p=>{
      const words=source.kind==='proof'?describe(source,p):p.words
      return '<button data-line="'+s.index+'" data-point="'+p.at+'"><span>'+clock(p.at)+'</span><span>'+words+
        (p.covered?'<small>Picture · '+describe(media[s.cover],p)+'</small>':'')+'</span>'+
        (s.accent&&s.hitAt===p.at&&draft.score!=='none'?'<b>♪ Sting</b>':'')+'</button>'
    }).join('')
    const rest=s.hold?'<small>Hold '+duration(s.hold)+'</small>':''
    return '<section><h3 style="color:'+colors(source)+'">'+pad(s.index+1)+' · '+label(source)+' / '+source.title+'</h3>'+beats+
      '<div>'+(s.quiet&&draft.score!=='none'?'<small>Music drops out</small>':'')+rest+'</div></section>'
  }).join('')
  dialog('The air script','<p>'+duration(plan.ticks)+' · '+scoreNames[draft.score]+'. Choose a line to go to its first frame.</p><div class="cueSheet">'+rows+'</div><div class="actions"><button class="primary cancel">Back to edit</button></div>',false,true)
  modal.querySelectorAll('[data-line]').forEach(el=>el.onclick=()=>{
    close()
    select(+el.dataset.line)
    seek(+el.dataset.point)
    $('play').focus({preventScroll:true})
    if(innerWidth<900)$('screen').scrollIntoView()
  })
}
$('script').onclick=transcript
function joinTakes(){
  const s=current()
  if(sourceId||!s||!Night.otherTake(s))return
  const index=s.incoming?selection-1:selection
  const first=draft.cut[index],other=Night.otherTake(first)
  const replace=draft.cut[index+1]?.id===other
  if(!replace&&draft.cut.length>=Night.limit)return notice('Make room for Cleo’s second take first.')
  const pairs=[{...first},{...(replace?draft.cut[index+1]:shot(other))}]
  function line(n){
    const take=pairs[n],c=media[take.id]
    return '<div class="take"><span class="mini">'+scene(c,true)+'</span><div><h3>'+c.title+' <small>'+c.time+'</small></h3>'+
      '<div class="bits">'+c.parts.map(p=>'<button data-take="'+n+'" data-bit="'+p.index+'">'+p.words+'</button>').join('')+'</div></div></div>'
  }
  dialog('Two questions, one answer',
    '<p>Cleo recorded these answers six minutes apart. Tap the words to keep or cut. The join removes the pause and resets both edge trims.</p>'+
    '<div id="takes"></div><button id="switchTakes" class="subtle">⇅ Swap takes</button>'+
    '<section class="joinedLine"><span class="eyebrow">On air · Cleo</span><p id="quote" aria-live="polite"></p><small id="joinNote"></small></section>'+
    '<div class="actions"><button class="subtle cancel">Cancel</button><button id="stitch" class="primary">'+(replace?'Update both':'Join takes')+' & play</button></div>',false,true)
  const assemble=()=>Night.normalize({score:draft.score,cut:pairs.map((take,i)=>({...take,lead:0,tail:0,hold:i?take.hold:0}))})
  function update(){
    modal.querySelectorAll('[data-take]').forEach(b=>{
      const take=pairs[+b.dataset.take],bit=+b.dataset.bit
      b.setAttribute('aria-pressed',Night.has(take,bit))
      b.disabled=take.mask===(1<<bit)
    })
    const seq=compile(assemble()),link=seq.shots[1].incoming
    const phrases=seq.shots.flatMap(s=>s.parts.map(p=>p.caption))
    $('quote').textContent='“'+phrases.filter((v,i)=>!i||phrases[i-1]!==v).join(' ')+'”'
    $('joinNote').textContent=link==='price'?'The payment now sounds like the price of a kiss.':
      link==='walk'||link==='staged'?'The fee is tied to the staged walk.':
      link==='amount'?'The amount is there. The reason is missing.':
      pairs[0].id==='deny'?'Try ending on “They paid me” and starting on “five thousand”.':
      'Try ending on “five thousand” and starting on “to walk in.”'
  }
  function show(){
    $('takes').innerHTML=line(0)+line(1)
    modal.querySelectorAll('[data-take]').forEach(b=>b.onclick=()=>{
      const take=pairs[+b.dataset.take]
      take.mask^=1<<+b.dataset.bit
      update()
    })
    update()
  }
  $('switchTakes').onclick=()=>{pairs.reverse();show()}
  $('stitch').onclick=()=>{
    const cut=draft.cut.slice()
    cut.splice(index,replace?2:1,...assemble().cut)
    close();commit({...draft,cut},index,'add');select(index,true)
  }
  show()
}
function mixCue(){
  const s=current()
  if(!s||sourceId||draft.score==='none')return
  let mode=s.quiet?'quiet':s.accent?'accent':'normal',hit=s.hit
  const notes=audio.roll(draft.score,s.start/10,s.end/10)
  const bars=notes.map(n=>'<rect x="'+(n.left*600)+'" y="'+(69-n.lane*4)+'" width="'+Math.max(2,n.width*600-1)+'" height="'+(n.drum?5:3)+'" rx="1" fill="'+(n.drum?'#ffd89c':'#d6aaff')+'"/>').join('')
  const points=s.parts.map((p,i)=>'<button data-hit="'+p.index+'"><b>'+p.words+'</b><small>'+(i?'+'+duration(p.at-s.start):'Shot start')+'</small></button>').join('')
  dialog('Score · '+s.src.title,
    '<div class="cueSummary"><b>'+scoreNames[draft.score]+'</b><span>'+clock(s.start)+' – '+clock(s.end)+'</span></div>'+
    '<div id="piano"><svg viewBox="0 0 600 78" preserveAspectRatio="none" aria-hidden="true">'+bars+'</svg><i id="scoreHit"></i><i id="scorePos"></i></div>'+
    '<div class="syncModes"><button data-mix="normal">Score only</button><button data-mix="accent">Sting</button><button data-mix="quiet">Drop music</button></div>'+
    '<p id="cueNote"></p><div id="cuePoints">'+points+'</div>'+
    '<div class="actions"><button id="auditionCue" class="subtle"></button><button class="subtle cancel">Cancel</button><button id="setCue" class="primary">Apply cue</button></div>',false,true)
  let job=0,live=false
  const value=()=>({quiet:mode==='quiet',accent:mode==='accent',hit:mode==='accent'?hit:-1})
  const cueAt=()=>s.parts.find(p=>p.index===hit)?.at??s.start
  stopMovie=()=>{
    live=false;cancelAnimationFrame(job);audio.stop()
    $('scorePos').hidden=true
    $('auditionCue').textContent=audible?'▶ Listen':'Enable sound & listen'
  }
  function show(){
    stopMovie()
    modal.querySelectorAll('[data-mix]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mix===mode))
    modal.querySelectorAll('[data-hit]').forEach(b=>b.setAttribute('aria-pressed',mode==='accent'&&+b.dataset.hit===(hit<0?s.parts[0].index:hit)))
    $('scoreHit').style.left=100*(cueAt()-s.start)/s.duration+'%'
    $('scoreHit').hidden=mode!=='accent'
    $('piano').classList.toggle('quiet',mode==='quiet')
    $('cuePoints').hidden=mode!=='accent'
    $('cueNote').textContent=mode==='quiet'?'The music falls away for this shot. It returns on the same beat at the next cut.':
      mode==='normal'?'Let the music run straight through this shot.':'Choose the phrase or picture that gets the accent. The cue moves with the footage.'
  }
  modal.querySelectorAll('[data-mix]').forEach(el=>el.onclick=()=>{mode=el.dataset.mix;show()})
  modal.querySelectorAll('[data-hit]').forEach(el=>el.onclick=()=>{hit=+el.dataset.hit;show()})
  $('setCue').onclick=()=>{close();change(value())}
  $('auditionCue').onclick=()=>{
    if(live)return stopMovie()
    if(document.hidden)return
    if(!audible)toggleSound()
    if(!audible){$('cueNote').textContent='Sound is unavailable in this browser.';return}
    audio.stop()
    const marks=plan.marks.map((mark,i)=>i===selection?{...mark,...value(),at:cueAt()/10}:mark)
    const left=Math.max(0,s.start-8),right=Math.min(plan.ticks,s.end+8)
    audio.play(draft.score,left/10,right/10,marks)
    const start=performance.now()
    live=true;$('auditionCue').textContent='Ⅱ Stop'
    function advance(now){
      if(!live)return
      const t=left+(now-start)/100
      if(t>=right){stopMovie();return}
      $('scorePos').hidden=t<s.start||t>s.end
      $('scorePos').style.left=100*(t-s.start)/s.duration+'%'
      job=requestAnimationFrame(advance)
    }
    job=requestAnimationFrame(advance)
  }
  show()
}
function compare(){
  if(sourceId||!current())return
  const original=current(),c=original.src
  const raw=compile({cut:[shot(c.id,c.full,0)]})
  const edited=compile({cut:[draft.cut[selection]]})
  const kept=edited.shots[0].parts
  const picture=(side,name)=>'<section><div class="syncTitle"><b>'+name+'</b><span id="'+side+'Time"></span></div><div class="syncPicture" id="'+side+'Picture"></div><div id="'+side+'Text" class="syncText"></div></section>'
  const chips=c.parts.map(bit=>{
    const piece=kept.find(p=>p.index===bit.index)
    const status=!piece?'Out':piece.covered?'VO':piece.duration<bit.size?'Trim':'Kept'
    const bar=piece?'<i style="left:'+100*(piece.in-bit.start)/bit.size+'%;width:'+100*piece.duration/bit.size+'%"></i>':''
    return '<button data-beat="'+bit.index+'" class="'+status+'">'+bit.words+'<small>'+status+'</small>'+bar+'</button>'
  }).join('')
  const altered=original.mask!==c.full||original.cover||original.lead||original.tail
  dialog('Compare · '+c.title,
    '<div class="syncPair">'+picture('raw','Camera · '+c.time)+picture('cut','Your shot · '+pad(selection+1))+'</div>'+
    '<div class="syncStrip">'+chips+'</div>'+
    '<div class="row archiveControls"><button id="roll" aria-label="Play or pause comparison">▶</button><input id="syncSlider" aria-label="Comparison playhead" type="range" min="0" max="'+raw.ticks+'" step="0.1" value="0"><span class="time" id="syncTime"></span></div>'+
    '<div class="syncModes"><button data-mode="raw">Run camera</button><button data-mode="edit">Run edit</button></div>'+
    '<p class="syncHelp">Run the camera to see what’s missing. Run the edit to skip the gaps. Both pictures follow the same source frame.</p>'+
    '<div class="actions">'+(altered?'<button class="subtle" id="restoreTake">Restore full take</button>':'')+'<button class="primary cancel">Back to edit</button></div>',false,true)
  let mode='raw',t=0,live=false,epoch=0,lastPaint=0,job=0
  const slider=$('syncSlider')
  const total=()=>mode==='raw'?raw.ticks:edited.ticks
  const sides={raw:$('rawPicture'),cut:$('cutPicture')}
  function screen(side,frame){
    const el=sides[side],id=frame?.picture.id||''
    if(el.dataset.id!==id){
      el.dataset.id=id
      el.innerHTML=frame?scene(frame.picture):'<span class="missing">Cut from this shot</span>'
    }
    if(frame)animate(el,frame.picture,frame.pictureTime,frame.rest)
    $(side+'Time').textContent=frame?clock(frame.local):'—'
    $(side+'Text').textContent=!frame?'':frame.rest?'Hold':(frame.p.covered?'VO · ':'')+(frame.caption||frame.p.words)
  }
  function paint(){
    let a,b
    if(mode==='raw'){
      const stamp=Math.min(raw.ticks-.01,t)
      a=Night.at(raw,stamp)
      const part=kept.find(p=>stamp>=p.in&&stamp<p.out)
      if(part)b=Night.at(edited,part.at+stamp-part.in)
    }else{
      b=Night.at(edited,t)
      a=Night.at(raw,b.sourceTime*10)
    }
    screen('raw',a);screen('cut',b)
    modal.querySelectorAll('[data-beat]').forEach(el=>el.classList.toggle('here',+el.dataset.beat===a.p.index))
    modal.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',mode===el.dataset.mode))
    slider.max=total();slider.value=t
    slider.style.setProperty('--v',(100*t/total())+'%')
    $('syncTime').textContent=duration(t)+' / '+duration(total())
  }
  stopMovie=()=>{live=false;cancelAnimationFrame(job);audio.stop();$('roll').textContent='▶'}
  function loop(now){
    if(!live)return
    if(now-lastPaint>41){
      lastPaint=now;t=Math.min(total(),Math.max(0,(now-epoch)/100));paint()
      if(t>=total()){stopMovie();return}
    }
    job=requestAnimationFrame(loop)
  }
  function play(){
    if(document.hidden)return
    if(t>=total())t=0
    live=true;epoch=performance.now()-100*t
    $('roll').textContent='Ⅱ';paint()
    if(mode==='edit')audio.play(draft.score,(original.start+t)/10,original.end/10,plan.marks)
    job=requestAnimationFrame(loop)
  }
  $('roll').onclick=()=>live?stopMovie():play()
  slider.oninput=()=>{const was=live;stopMovie();t=+slider.value;paint();if(was&&t<total())play()}
  modal.querySelectorAll('[data-beat]').forEach(el=>el.onclick=()=>{
    stopMovie();mode='raw'
    const p=c.parts[+el.dataset.beat]
    t=p.start+p.size/2;paint()
  })
  modal.querySelectorAll('[data-mode]').forEach(el=>el.onclick=()=>{stopMovie();mode=el.dataset.mode;t=0;play()})
  if($('restoreTake'))$('restoreTake').onclick=()=>{
    close();change({mask:c.full,lead:0,tail:0,cover:'',coverMask:0})
    notice('Original picture and words restored. Music and hold kept.')
  }
  paint()
}
function cover(){
  const s=current()
  let face=s.cover||(['blink','stare','blink','smile'][s.src.who])
  let mask=s.cover?s.coverMask:s.src.full
  const looks=all.filter(c=>c.kind==='look')
  const words=s.parts.map(p=>'<button data-word="'+p.index+'">'+p.words+'</button>').join('')
  dialog('Cover the splice',
    '<p>Keep '+label(s.src)+'’s voice. Choose a picture filmed earlier, then highlight the words it should cover.</p>'+
    '<div class="picker looks">'+looks.map(c=>'<button data-cover="'+c.id+'"><span class="mini">'+scene(c,true)+'</span><span>'+label(c)+'<small>'+c.title+' · '+c.time+'</small></span></button>').join('')+'</div>'+
    '<p class="borrow" id="borrow"></p><div class="bits overlayBits">'+words+'</div>'+
    '<div class="overlayLine"><button id="whole">Cover all words</button><span id="overTime"></span></div>'+
    '<div class="actions">'+(s.cover?'<button id="uncover" class="subtle">Remove overlay</button>':'')+'<button class="subtle cancel">Cancel</button><button id="applyVO" class="primary">Apply & play</button></div>',false,true)
  function show(){
    modal.querySelectorAll('[data-cover]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.cover===face))
    modal.querySelectorAll('[data-word]').forEach(el=>el.setAttribute('aria-pressed',!!(mask&(1<<+el.dataset.word))))
    $('borrow').textContent=media[face].context
    const time=s.parts.reduce((n,p)=>n+((mask&(1<<p.index))?p.duration:0),0)
    $('overTime').textContent=time?duration(time)+' of dialogue over '+label(media[face]):'Highlight at least one phrase'
    $('applyVO').disabled=!time
    $('whole').disabled=(mask&s.mask)===s.mask
  }
  modal.querySelectorAll('[data-cover]').forEach(el=>el.onclick=()=>{face=el.dataset.cover;show()})
  modal.querySelectorAll('[data-word]').forEach(el=>el.onclick=()=>{mask^=1<<+el.dataset.word;show()})
  $('whole').onclick=()=>{mask=s.src.full;show()}
  if($('uncover'))$('uncover').onclick=()=>{close();change({cover:'',coverMask:0})}
  $('applyVO').onclick=()=>{close();change({cover:face,coverMask:mask});select(selection,true)}
  show()
}
function divide(){
  const s=current()
  if(!s||sourceId||s.parts.length<2)return
  if(draft.cut.length>=Night.limit)return notice('Make room for another shot before splitting.')
  const boundaries=s.parts.slice(1).map((part,i)=>{
    const left=s.parts.slice(0,i+1).map(p=>p.words).join(' ')
    const right=s.parts.slice(i+1).map(p=>p.words).join(' ')
    return '<button data-boundary="'+part.index+'"><span>'+left+'</span><b>✂</b><span>'+right+'</span><small>'+duration(part.at-s.start)+'</small></button>'
  }).join('')
  dialog('Split · '+s.src.title,'<p>Choose the cut point. You can move the pieces independently or drop a reaction between them. The timing stays intact.</p><div class="boundaries">'+boundaries+'</div><div class="actions"><button class="cancel subtle">Cancel</button></div>',false,true)
  modal.querySelectorAll('[data-boundary]').forEach(el=>el.onclick=()=>{
    const next=Night.split(draft,selection,+el.dataset.boundary)
    close()
    if(!next)return
    commit(next)
    filter='look';picker();$('sources').scrollTop=0
    notice('Split in two. Use + on a look to put it in the gap.')
  })
}
function trim(){
  const s=current()
  const row=(id,label,max)=>'<label class="row">'+label+' <input type="range" min="0" max="'+max+'" step="1" value="'+s[id]+'" id="'+id+'"><output id="'+id+'Value"></output></label>'
  const picture=(id,title)=>'<section><div class="syncTitle"><b>'+title+'</b><span id="'+id+'Time"></span></div><div class="syncPicture" id="'+id+'View"></div></section>'
  dialog('Trim · '+s.src.title,
    '<div class="syncPair">'+picture('first','First frame')+picture('last','Last frame')+'</div>'+
    '<p class="trimNote" id="trimNote"></p>'+
    row('lead','Trim start',s.parts[0].size-3)+row('tail','Trim end',s.parts.at(-1).size-3)+row('hold','Hold end',s.src.kind==='dinner'?30:25)+
    '<div class="actions"><button class="subtle cancel">Cancel</button><button class="primary" id="apply">Apply</button></div>',false,true)
  const edits=()=>({lead:+$('lead').value,tail:+$('tail').value,hold:+$('hold').value})
  function still(id,frame){
    const el=$(id+'View')
    if(el.dataset.id!==frame.picture.id){
      el.dataset.id=frame.picture.id
      el.innerHTML=scene(frame.picture)
    }
    $(id+'Time').textContent=frame.p.covered?'VO · '+label(frame.picture):clock(frame.sourceTime*10)
    animate(el,frame.picture,frame.pictureTime,frame.rest)
  }
  function update(){
    if(s.parts.length===1){$('tail').max=s.parts[0].size-3-+$('lead').value;$('lead').max=s.parts[0].size-3-+$('tail').value}
    for(const n of ['lead','tail','hold']){
      const node=$(n);$(n+'Value').value=duration(+node.value)
      node.style.setProperty('--v',(100*node.value/Math.max(1,node.max))+'%')
    }
    const preview=compile({cut:[{...draft.cut[selection],...edits()}]})
    const item=preview.shots[0],end=Night.at(preview,preview.ticks-.01)
    still('first',Night.at(preview,0));still('last',end)
    const edge=s.id==='card'&&end.sourceTime>=1.45&&end.sourceTime<1.6
    $('trimNote').textContent=edge?'The keycard ends on its edge. Trim a little more to freeze the number.':
      s.src.kind==='proof'?Night.diagnose(item):'Adjust the first and last beats in tenths of a second. The hold keeps the final picture in silence.'
    $('apply').textContent='Apply · '+duration(preview.ticks)
  }
  modal.querySelectorAll('input').forEach(el=>el.oninput=update);update()
  $('apply').onclick=()=>{const values=edits();close();change(values)}
}
const angleName={doubt:'Unanswered questions',fabricate:'An invented affair',clear:'The alibi',expose:'Production exposed',price:'A price on a kiss'}
const bonds=['Mara + Leo','Mara + Cleo','Cleo + Dev']
function metrics(current,prior=null){
  return '<div class="bonds">'+current.map((n,i)=>{
    const delta=prior?n-prior[i]:0
    return '<div><div class="bondLabel"><span>'+bonds[i]+'</span><b>'+n+'</b></div><div class="meter" role="meter" aria-label="'+bonds[i]+' trust" aria-valuenow="'+n+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+n+'%;background:'+pink[[0,2,3][i]]+'"></span>'+(prior?'<i style="left:'+prior[i]+'%"></i>':'')+'</div>'+(prior?'<small class="'+(delta>0?'gain':delta<0?'loss':'')+'">'+(delta>0?'+':'')+delta+' since air</small>':'')+'</div>'
  }).join('')+'</div>'
}
function messages(items){
  return items.map(m=>'<div class="direct"><b style="color:'+pink[m.who]+'">'+people[m.who]+'</b><p>'+m.text+'</p></div>').join('')
}
function summary(d){
  const seq=compile(d)
  return '<div class="miniCut">'+seq.shots.map(s=>{
    const beat=s.parts.find(p=>p.covered)||s.parts.at(-1)
    const item=Night.at(seq,beat.at+beat.duration/2)
    return '<div class="miniShot" style="border-color:'+colors(s.src)+'" title="'+s.src.title+'">'+scene(item.picture,true,item.pictureTime)+'</div>'
  }).join('')+'</div><p class="cutStats">'+d.cut.length+' shots · '+duration(seq.ticks)+' · '+scoreNames[d.score]+'</p>'
}
function storeCut(){
  if(!draft.cut.length)return
  library=[draftCopy(draft),...library.filter(v=>!Night.equals(v,draft))].slice(0,6)
  save()
}
function loadVersion(version){
  close()
  if(!Night.equals(version,draft))commit(draftCopy(version),0,'next')
  select(0,true)
}
function shelf(){
  const cards=library.map((d,i)=>'<div class="vaultItem"><h3>'+pad(library.length-i)+' · '+angleName[Night.report(d).angle]+'</h3>'+summary(d)+'<button class="subtle" data-load="'+i+'">'+(Night.equals(draft,d)?'Play this cut':'Load this cut')+'</button></div>').join('')
  dialog('Saved cuts','<p>Save alternate edits before experimenting. Your six most recent versions stay in this browser. Airing also saves a copy.</p><div class="actions"><button class="subtle" id="endings">Endings · '+records.length+' / '+endingCount+'</button><button id="saveVersion" class="primary" '+(!draft.cut.length?'disabled':'')+'>Save current cut</button><button class="cancel subtle">Return</button></div>'+(cards?'<div class="vault">'+cards+'</div>':'<p>No versions saved yet.</p>'),false,true)
  $('saveVersion').onclick=()=>{storeCut();shelf()}
  $('endings').onclick=archive
  modal.querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>loadVersion(library[+b.dataset.load]))
}
function archive(){
  const rows=records.map(({report,decision,story},i)=>{
    const portrait={...story.scene[0],spot:'roof',kind:'talk',length:32}
    return '<button data-record="'+i+'"><span class="mini">'+scene(portrait,true)+'</span><span class="storyInfo"><small>'+angleName[report.angle]+'</small><b>'+story.ending+'</b><span>'+decision.label+'</span></span><span class="spacer"></span><span>↗</span></button>'
  }).join('')
  dialog('Reunion archive · '+records.length+' / '+endingCount,
    '<p>Each ending keeps the latest cut that led to it. Watch the reunion or bring that version back into the editor.</p>'+
    (rows?'<div class="endingRows">'+rows+'</div>':'<p>Air a cut and follow the story through to its ending to save your first reunion.</p>')+
    '<div class="actions"><button class="subtle" id="versions">Saved cuts</button><button class="primary cancel">Back to edit</button></div>',false,true)
  $('versions').onclick=shelf
  modal.querySelectorAll('[data-record]').forEach(el=>el.onclick=()=>revisit(records[+el.dataset.record]))
}
function revisit(item){
  const {report,first,decision,story}=item
  dialog(story.ending,
    '<div class="resultTop"><span class="eyebrow">'+angleName[report.angle]+'</span><b>'+report.heat+' / 100 buzz</b></div>'+
    summary(item.draft)+'<div class="epilogue"><span class="mono">'+decision.label+'</span><h3>'+story.headline+'</h3><p>'+story.body+'</p></div>'+
    '<div class="bondTitle">Trust after the reunion</div>'+metrics(story.bonds,first.bonds)+
    '<div class="actions"><button class="subtle" id="endings">All endings</button><button class="subtle" id="restoreEdit">Load cut</button><button class="subtle" id="partyAgain">Watch with viewers</button><button class="primary" id="screenStory">Replay reunion</button></div>',false,true)
  $('screenStory').onclick=()=>reunion(true,item)
  $('partyAgain').onclick=()=>watchParty(item)
  $('restoreEdit').onclick=()=>loadVersion(item.draft)
  $('endings').onclick=archive
}
$('shelf').onclick=shelf
$('new').onclick=()=>{
  dialog('Reset After Hours?','<p>Start from an empty timeline or restore the four-shot rough cut. Saved cuts, reunion endings and the dinner season stay intact. You can undo either change.</p><div class="actions"><button class="cancel subtle">Keep editing</button><button class="subtle" id="blankSpecial">Empty timeline</button><button class="primary" id="resetSpecial">Restore rough cut</button></div>',false,true)
  $('resetSpecial').onclick=()=>{close();commit(Night.fresh(),1);select(1);filter='all';picker();$('sources').scrollTop=0}
  $('blankSpecial').onclick=()=>{
    close();commit({...draft,cut:[]},-1);filter='all';picker();$('sources').scrollTop=0
    preview('deny',false)
    notice('Choose your first shot with +.')
  }
}
function help(){
  dialog('Edit the wedding night',
    '<p>Leo and Cleo were seen going into Room 409. You decide how much of the story makes it to air.</p>'+
    '<ol><li><b>Try a one-word cut.</b> In Cleo’s “Under oath” shot, tap “never” to cut it. Tap again to restore it. Compare runs the full take and your version side by side.</li>'+
    '<li><b>Watch the sources.</b> Select a thumbnail to preview it. Use + to insert it after your selected shot. Drag shots to reorder, or use the arrows. Enter from The Cut after airing a dinner episode to get its last shot.</li>'+
    '<li><b>Build a sentence.</b> Join takes combines Cleo’s two answers. Split opens a gap for a reaction. For a confessional, Overlay look lets you put a different face under just the highlighted words.</li>'+
    '<li><b>Follow the evidence.</b> Keep the second half of an insert for at least 0.9 seconds so viewers can read it. Script lets you read the entire cut and jump to a line.</li>'+
    '<li><b>Score the cut.</b> Enable sound to hear music. Open Cue to drop the score for one shot or place a sting on a phrase. Dialogue is captioned.</li>'+
    '<li><b>Air the special.</b> Watch the edit with viewers, choose a follow-up and see how trust changes after the reunion. Find earlier endings in Saved cuts.</li></ol>'+
    '<div class="keys"><kbd>Space</kbd> Play / pause <kbd>P</kbd> Play cut <kbd>← →</kbd> Select <kbd>Shift + ← →</kbd> Move <kbd>C</kbd> Compare <kbd>J</kbd> Join <kbd>S</kbd> Split <kbd>T</kbd> Trim <kbd>M</kbd> Sound <kbd>F</kbd> Expand <kbd>⌘ / Ctrl Z</kbd> Undo</div>'+
    '<div class="actions"><button id="openFacts" class="subtle">Case notes</button><button class="primary cancel">Back to work</button></div>',false,true)
  $('openFacts').onclick=facts
}
function facts(){
  const faces=[media.door,media.song,media.deny,media.takes]
  const evidence=all.filter(c=>c.kind==='proof')
  dialog('The Room 409 file','<p>The lift opened at 23:16. Leo went into a hotel room with Cleo. Mara saw a keycard. Your cameras kept running.</p><div class="castGrid">'+faces.map(c=>'<div><div class="castPhoto">'+scene(c,true)+'</div><h3>'+label(c)+'</h3><p>'+Night.notes[c.who]+'</p></div>').join('')+'</div><h3>Evidence log</h3><p>Preview a full insert to see what the camera caught after the first cut.</p><div class="log">'+evidence.map(c=>'<button data-proof="'+c.id+'"><span class="mini">'+scene(c,true)+'</span><span><b>'+c.title+'</b><small>'+c.time+' · Play source</small></span></button>').join('')+'</div><div class="actions"><button class="cancel primary">Back to edit</button></div>',false,true)
  modal.querySelectorAll('[data-proof]').forEach(b=>b.onclick=()=>{close();filter='proof';picker();preview(b.dataset.proof)})
}
$('story').onclick=$('facts').onclick=facts
$('guide').onclick=help
$('send').onclick=()=>{
  if(!draft.cut.length)return
  const dropped=Night.omitted(plan)
  const covers=draft.cut.filter(s=>s.cover).length
  dialog('Air Room 409?',summary(draft)+'<p>'+dropped+' omitted beats · '+covers+' borrowed reactions</p><p>The cast will see your version tonight. You’ll decide how to follow up before the reunion. This is a fictional broadcast on this device.</p><div class="actions"><button class="cancel subtle">Keep editing</button><button id="confirmAir" class="primary">Air special ↗</button></div>',false,true)
  $('confirmAir').onclick=()=>{
    pending={choice:'',seen:false};storeCut()
    aftermath();audio.cue('air')
  }
}
function returnToEdit(){
  pending=null;save();close();redraw(selection)
}
function aftermath(){
  const r=Night.report(draft), first=NightFallout.first(r)
  const labels=['On the sofa','Night desk','One more replay','Day one viewer']
  dialog(first.headline,
    '<div class="resultTop"><span class="eyebrow">On air · '+angleName[r.angle]+'</span><b>'+r.heat+' / 100 buzz</b></div>'+
    '<button class="watchLink" id="watchParty"><span class="watchPhoto">'+NightWatch.sofa()+'</span><span><b>Watch with viewers</b><small>See which cuts got a reaction</small></span><span class="spacer"></span><span>▶ '+duration(plan.ticks)+'</span></button>'+
    '<div class="response"><section><h3>Viewer feed</h3>'+first.comments.map((v,i)=>'<p><b>'+labels[i]+'</b>'+v+'</p>').join('')+'</section><section><h3>Cast messages</h3>'+messages(first.messages)+'</section></div>'+
    '<div class="bondTitle">Trust after the broadcast</div>'+metrics(first.bonds)+
    '<details><summary>What the cut showed</summary><ul>'+r.reasons.map(t=>'<li>'+t+'</li>').join('')+'</ul></details>'+
    '<div class="decision"><span class="eyebrow">The next morning</span><h3>What goes out next?</h3><div class="choiceGrid">'+first.choices.map(ch=>'<button data-decision="'+ch.id+'"><strong>'+ch.label+'</strong><span>'+ch.hint+'</span></button>').join('')+'</div></div>'+
    '<div class="actions"><button class="subtle" id="backNight">Re-edit this cut</button></div>',true,true)
  $('backNight').onclick=returnToEdit
  $('watchParty').onclick=()=>watchParty()
  modal.querySelectorAll('[data-decision]').forEach(b=>b.onclick=()=>{
    pending={choice:b.dataset.decision,seen:false};save()
    reunion(true)
  })
}
function conclude(){
  const r=Night.report(draft), first=NightFallout.first(r), story=NightFallout.later(r,pending.choice)
  const entry=recordOf({draft,choice:pending.choice})
  if(entry)records=[entry,...records.filter(x=>x.story.ending!==story.ending)].slice(0,endingCount)
  pending.seen=true;save()
  const choice=first.choices.find(x=>x.id===pending.choice)||first.choices[0]
  dialog(story.ending,'<div class="resultTop"><span class="eyebrow">After the reunion</span><b>'+angleName[r.angle]+'</b></div><div class="epilogue"><span class="mono">Your follow-up · '+choice.label+'</span><h3>'+story.headline+'</h3><p>'+story.body+'</p></div><div class="bondTitle">Trust several days later</div>'+metrics(story.bonds,first.bonds)+'<div class="response finalDM">'+messages(story.messages)+'</div><div class="actions endingActions"><button id="watchAgain" class="subtle">Replay reunion</button><button id="another" class="subtle">Change follow-up</button><button id="backNight" class="primary">Re-edit cut</button></div><div class="dinnerLink"><a href="index.html">Return to The Cut ↗</a></div>',true,true)
  $('watchAgain').onclick=()=>reunion(true)
  modal.querySelector('.dinnerLink').insertAdjacentHTML('afterbegin','<span>'+records.length+' / '+endingCount+' endings in Saved cuts</span>')
  $('another').onclick=()=>{pending={choice:'',seen:false};save();aftermath()}
  $('backNight').onclick=returnToEdit
  audio.cue('next')
}
function controlsForMovie(total){
  return '<div class="row archiveControls"><button id="roll" aria-label="Play or pause">▶</button><input id="meter" aria-label="Movie playhead" type="range" min="0" max="'+total+'" value="0" step=".1"><span class="time" id="counter"></span><button id="movieMute">'+(audible?'Sound on':'Sound off')+'</button></div>'
}
function watchParty(record=null){
  const edit=record?.draft||draft
  const seq=compile(edit),events=NightWatch.feed(seq,edit.score)
  let latest=-2,lastFrame='',currentShot=0
  dialog('The watch party',
    '<div class="screen reunion"><div id="reel"></div><div class="stamp"><span class="rec"></span><span id="partyShot"></span></div><div class="movieSub"><b id="castName"></b><span id="words"></span></div></div>'+
    controlsForMovie(seq.ticks)+
    '<section class="party"><div id="sofa">'+NightWatch.sofa()+'</div><div><b class="eyebrow" id="fanName"></b><p id="fanCaption"></p></div></section>'+
    '<div class="actions partyActions">'+(!record?'<button class="subtle" id="editHere">Re-edit this shot</button>':'')+'<button class="subtle" id="advance">Next reaction →</button><button class="primary" id="outcome">'+(record?'Back to ending':'Back to fallout')+'</button></div>'+
    '<details class="reactionLog"><summary>Read all reactions or jump to a moment</summary>'+events.map((event,i)=>'<button data-event="'+i+'"><span style="color:'+NightWatch.colors[event.who]+'">'+clock(event.at)+'<br>'+NightWatch.names[event.who]+'</span><span>'+event.words+'</span></button>').join('')+'</details>',true,true)
  const reel=$('reel')
  function paint(t){
    const {s,picture,pictureTime,p,caption,rest}=Night.at(seq,t)
    if(lastFrame!==picture.id){reel.innerHTML=scene(picture);lastFrame=picture.id}
    currentShot=s.index
    $('castName').textContent=caption?label(s.src)+(p.covered?' · VO':''):''
    $('partyShot').textContent=s.src.kind==='dinner'?'PREVIOUSLY · '+s.src.time:'ON AIR · '+pad(s.index+1)
    $('words').textContent=caption
    animate(reel,picture,pictureTime,rest)
    const i=events.findLastIndex(event=>event.at<=t)
    const comment=events[i]
    if(i!==latest){
      latest=i
      $('fanName').textContent=comment?NightWatch.names[comment.who]:'On the sofa'
      $('fanName').style.color=comment?NightWatch.colors[comment.who]:'#ffc579'
      $('fanCaption').textContent=comment?.words||'Shh. It’s starting.'
      $('advance').textContent=i===events.length-1?'Replay from start':'Next reaction →'
    }
    NightWatch.react($('sofa'),comment?.who??-1,comment?(t-comment.at)/10:0)
  }
  $('outcome').onclick=record?()=>revisit(record):aftermath
  if(!record)$('editHere').onclick=()=>{
    selection=currentShot
    returnToEdit()
    if(innerWidth<900)$('screen').scrollIntoView()
  }
  const seekTo=playMovie(seq.ticks,paint,()=>events[latest+1]?.at??0,edit.score,seq.marks,true)
  modal.querySelectorAll('[data-event]').forEach(el=>el.onclick=()=>{
    seekTo(events[+el.dataset.event].at)
    modal.scrollTop=0
    $('roll').focus({preventScroll:true})
  })
}
function reunion(autoplay,record=null){
  const r=record?.report||Night.report(draft),story=record?.story||NightFallout.later(r,pending.choice)
  let total=0
  const sequence=story.scene.map((v,i)=>{
    const length=Math.max(24,Math.ceil(v.line.length*.62)+11)
    const s={...v,id:'reunion'+i,kind:'talk',spot:'roof',start:total,length}
    total+=length
    return s
  })
  dialog('The rooftop reunion',
    '<div class="screen reunion"><div id="reel"></div><div class="stamp"><span class="rec"></span>DAYS LATER</div><div class="movieSub"><b id="castName"></b><span id="words"></span></div></div>'+
    controlsForMovie(total)+
    '<details><summary>Read the transcript</summary>'+sequence.map(s=>'<p><b style="color:'+colors(s)+'">'+label(s)+'</b> '+s.line+'</p>').join('')+'</details><div class="actions"><button class="subtle" id="advance">Next line →</button><button class="primary" id="outcome">See fallout ↗</button></div>',true,true)
  const reel=$('reel')
  let previous=-1
  function sceneAt(clockAt){
    let i=sequence.findIndex(x=>clockAt<x.start+x.length)
    if(i<0)i=sequence.length-1
    const c=sequence[i],t=clockAt-c.start
    if(i!==previous){
      reel.innerHTML=scene(c);$('castName').textContent=label(c);$('words').textContent=c.line
      $('advance').textContent=i===sequence.length-1?'Replay from start':'Next line →'
      previous=i
    }
    animate(reel,c,t/10,t>=c.length-5)
  }
  if(record)$('outcome').textContent='Back to ending'
  $('outcome').onclick=record?()=>revisit(record):conclude
  const score=['fabricate','price'].includes(r.angle)?'tension':r.angle==='doubt'?'none':'romance'
  playMovie(total,sceneAt,()=>sequence[(previous+1)%sequence.length].start,score,[],autoplay)
}
function playMovie(total,sceneAt,next,score,marks,autoplay){
  const slider=$('meter')
  let clockAt=0,live=false,epoch=0,last=0,job=0
  function paint(){
    sceneAt(clockAt)
    slider.value=clockAt;slider.style.setProperty('--v',(100*clockAt/total)+'%')
    $('counter').textContent=clock(clockAt)
  }
  function rewindScore(){
    audio.play(score,clockAt/10,total/10,marks)
  }
  function roll(now){
    if(!live)return
    if(now-last>42){
      last=now;clockAt=Math.max(0,Math.min(total,(now-epoch)/100));paint()
      if(clockAt>=total){stopMovie();$('outcome').focus({preventScroll:true});return}
    }
    job=requestAnimationFrame(roll)
  }
  stopMovie=()=>{live=false;cancelAnimationFrame(job);audio.stop();$('roll').textContent='▶'}
  function resume(){
    if(document.hidden)return
    if(clockAt>=total)clockAt=0
    live=true;epoch=performance.now()-100*clockAt
    $('roll').textContent='Ⅱ';paint();rewindScore();job=requestAnimationFrame(roll)
  }
  function jump(t){
    const was=live;stopMovie();clockAt=t;paint();if(was&&t<total)resume()
  }
  $('roll').onclick=()=>live?stopMovie():resume()
  $('movieMute').onclick=()=>{toggleSound();$('movieMute').textContent=audible?'Sound on':'Sound off';if(audible&&live)rewindScore()}
  slider.oninput=()=>jump(+slider.value)
  $('advance').onclick=()=>jump(next())
  paint();if(autoplay)resume()
  return t=>{stopMovie();jump(t)}
}
let drag=null
document.addEventListener('dragstart',e=>{
  const src=e.target.closest('.sourceItem'),el=e.target.closest('.cutShot')
  if(!src&&!el)return
  stop()
  drag=src?{id:src.dataset.id}:{from:+el.dataset.i}
  e.dataTransfer.effectAllowed=src?'copy':'move'
  e.dataTransfer.setData('text/plain',src?'After Hours source':'After Hours cut')
})
function clearDrag(){
  document.querySelectorAll('.dropTarget').forEach(el=>el.classList.remove('dropTarget'))
}
$('timeline').ondragover=e=>{
  if(!drag)return
  e.preventDefault();clearDrag()
  const b=e.target.closest('button')
  b?.classList.add('dropTarget')
  const rail=$('rail'),rect=rail.getBoundingClientRect()
  if(e.clientX<rect.left+30)rail.scrollLeft-=12
  if(e.clientX>rect.right-30)rail.scrollLeft+=12
}
$('timeline').ondrop=e=>{
  if(!drag)return
  e.preventDefault()
  const el=e.target.closest('.cutShot'),to=el?+el.dataset.i:draft.cut.length
  if('id' in drag)add(drag.id,to)
  else move(drag.from,Math.min(to,draft.cut.length-1))
  drag=null;clearDrag()
}
document.addEventListener('dragend',()=>{drag=null;clearDrag()})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!modal.open&&document.body.classList.contains('cinema')){
    e.preventDefault();$('full').click();return
  }
  if(e.altKey||e.target.matches('input,select,textarea'))return
  const k=e.key.toLowerCase(),modifier=e.metaKey||e.ctrlKey
  if(modal.open){
    if(k===' '&&$('roll')&&!e.target.matches('button:focus-visible')){e.preventDefault();$('roll').click()}
    return
  }
  if(modifier&&k!=='z')return
  if(k===' '&&e.target.matches('button:focus-visible'))return
  const expanded=document.body.classList.contains('cinema')
  if(expanded&&!['f','escape',' ','p','m','arrowleft','arrowright'].includes(k))return
  const direction=k==='arrowleft'?-1:1
  const actions={
    ' ':()=>$('play').click(),
    p:()=>select(0,true),
    escape:()=>{if(expanded)$('full').click()},
    f:()=>$('full').click(),
    m:()=>$('sound').click(),
    '?':help,
    t:()=>{if(!sourceId&&current())trim()},
    s:divide,
    c:compare,
    j:joinTakes,
    delete:()=>$('remove').click(),
    backspace:()=>$('remove').click(),
    z:()=>{if(modifier)$(e.shiftKey?'redo':'undo').click()}
  }
  if(k==='arrowleft'||k==='arrowright'){
    e.preventDefault()
    if(e.shiftKey){if(!sourceId&&!expanded)move(selection,selection+direction)}
    else select(selection+direction,playing)
  }else if(Object.hasOwn(actions,k)){e.preventDefault();if(!e.repeat)actions[k]()}
})
function pauseEverything(){stop();stopMovie();rememberPlayhead()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseEverything()})
window.addEventListener('pagehide',pauseEverything)
if(pending){
  const valid=NightFallout.first(Night.report(draft)).choices.some(x=>x.id===pending.choice)
  if(!valid)aftermath()
  else if(pending.seen)conclude()
  else reunion(false)
}
})()

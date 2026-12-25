'use strict'
const $=id=>document.getElementById(id)
const paths={
  air:'M8 8a6 6 0 0 0 0 8M16 8a6 6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14M12 10a2 2 0 1 0 .01 0M12 14v7',
  check:'M3 12l6 6L21 6',help:'M12 2a10 10 0 1 0 .01 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2M12 17h.01',
  down:'M6 9l6 6 6-6',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',
  play:'M6 4v16l13-8Z',pause:'M6 4h3v16H6zM15 4h3v16h-3z',
  previous:'M18 5v14L8 12zM5 5v14',next:'M6 5v14l10-7zM19 5v14',
  expand:'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6',
  shrink:'M9 3v6H3M15 3v6h6M3 15h6v6M15 21v-6h6',
  sound:'M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6M19 5q6 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6M16 15l6-6',
  film:'M3 3h18v18H3zM7 3v18M17 3v18M3 8h4M17 8h4M3 16h4M17 16h4M7 12h10',
  scissors:'M6 3a3 3 0 1 0 .01 0M6 15a3 3 0 1 0 .01 0M8 8l13 12M8 16L21 4',
  undo:'M9 5L3 11l6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6M21 11H10q-7 0-7 8',
  reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
  trim:'M8 4H4v16h4M16 4h4v16h-4M9 12h6M12 9v6',plus:'M4 12h16M12 4v16',
  music:'M9 17V6l12-3v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M9 10l12-3',
  eye:'M2 12Q12 -3 22 12Q12 27 2 12ZM12 9a3 3 0 1 0 .01 0',chat:'M4 4h16v13H9l-5 4zM8 9h8M8 12h5',
  close:'M5 5l14 14M19 5L5 19',grip:'M8 5h.1M15 5h.1M8 12h.1M15 12h.1M8 19h.1M15 19h.1'
}
const icon=n=>'<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause','previous','next'].includes(n)?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(n==='grip'?3:1.9)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon))
document.body.insertAdjacentHTML('afterbegin',Art.definitions())
const key='thecut.supper.v1'
const mobilePreview=()=>{if(innerWidth<=880&&$('screen').getBoundingClientRect().top<0)$('screen').scrollIntoView({block:'start'})}
const styles={tension:'Tension',romance:'Romance',comedy:'Comedy',none:'No score'}
const colors=['#ff9479','#8cbcf8','#e4a6ee','#67d9c3']
const pad=n=>String(n).padStart(2,'0')
const time=n=>pad(Math.floor(n/60))+':'+pad(Math.floor(n%60))+'.'+Math.floor(n*10+.0001)%10
const secs=n=>n.toFixed(1)+'s'
const len=c=>+(c.base+c.pause).toFixed(3)
let state=Game.fresh(), saved=true
try{state=Game.restore(localStorage.getItem(key))}catch{saved=false}
let haltArchive=()=>{}
let undo=[],redo=[],source,seq,selected=0,id=0,mode='source',cursor=0,playing=false,stamp=0,raf,lastFrame=0,current='',filter='all',page=0,muted=true,drag=null,noticeTimer
// A local file may have its own storage origin. Only carry the fictional
// closing shots, their pauses and the two cast cues needed to redraw them.
function specialLink(){
  const reels=state.history.map(h=>{
    const last=h.cut.at(-1)
    return [last.id,Game.angles.indexOf(h.angle),h.target,pad(Math.round(last.pause*10))].join('')
  }).join('')
  return 'after-hours.html'+(reels?'#dinner='+reels:'')
}
function save(){
  document.querySelector('.nightLink').href=specialLink()
  try {localStorage.setItem(key,JSON.stringify(state));saved=true}catch{saved=false}
  $('saved').innerHTML=saved?icon('check')+' Saved locally':'Session only'
}
function notify(text){
  $('notice').textContent=text
  $('notice').classList.add('visible')
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>$('notice').classList.remove('visible'),2700)
}
function render(){
  source=Game.clips(state);seq=Game.sequence(state)
  selected=Math.max(0,Math.min(selected,seq.length-1))
  if(!seq.length)mode='source'
  $('epnum').textContent='EP '+pad(state.episode+1)
  $('epname').textContent=Game.titles[state.episode]
  current=''
  renderCards();renderTimeline();draw();controls()
}
function visible(){return source.filter(c=>filter==='all'||(filter==='lines'?c.line:!c.line))}
function renderCards(){
  const list=visible()
  page=Math.min(page,Math.floor((list.length-1)/6))
  const group=list.slice(page*6,page*6+6)
  $('cards').innerHTML=group.map(c=>{
    const alt=Game.people[c.who]+' · '+c.title
    return '<div class="card" data-id="'+c.id+'"><button class="art" draggable="true" title="'+alt+' — '+c.context+'" aria-label="Preview '+alt+'">'+Art.scene(c,true)+'<span class="label"><b>'+c.title+'</b><small>'+secs(len(c))+'</small></span>'+(!c.line?'<span class="kind" title="Reaction">'+icon('eye')+'</span>':'')+'</button><button class="add" aria-label="Add '+c.title+' to cut" title="Add to cut">'+icon('plus')+'</button></div>'
  }).join('')
  $('range').textContent=(page*6+1)+'–'+(page*6+group.length)+' of '+list.length+' clips'
  $('prevPage').disabled=!page;$('nextPage').disabled=page*6+6>=list.length
  document.querySelectorAll('[data-filter]').forEach(b=>{b.classList.toggle('active',b.dataset.filter===filter);b.setAttribute('aria-pressed',b.dataset.filter===filter)})
  highlight()
}
function highlight(){
  document.querySelectorAll('.card').forEach(b=>b.classList.toggle('active',mode==='source'&&+b.dataset.id===id))
  document.querySelectorAll('.shot').forEach(b=>{b.classList.toggle('selected',+b.dataset.index===selected);b.setAttribute('aria-pressed',+b.dataset.index===selected)})
  $('earlier').disabled=!selected;$('later').disabled=selected>=seq.length-1
  $('sourceMode').classList.toggle('active',mode==='source')
  $('cutMode').classList.toggle('active',mode==='cut')
  for(const n of ['cut','source'])$(n+'Mode').setAttribute('aria-pressed',mode===n)
}
function wave(){
  const style=state.score
  let d=''
  for(let i=0;i<460;i++){
    const scale=style==='tension'?13:style==='romance'?7:9
    const a=style==='none'?.35:1+Math.abs(Math.sin(i/scale)*Math.cos(i*.063)*Math.sin(i*37.27))*12
    d+='M'+(i*3)+' '+(14-a).toFixed(1)+'v'+(a*2).toFixed(1)
  }
  return '<svg viewBox="0 0 1380 28" aria-hidden="true" preserveAspectRatio="none"><path d="'+d+'" stroke="#b09ce9" stroke-width="1.6"/></svg>'
}
function total(){return seq.reduce((n,c)=>n+len(c),0)}
function start(i){return seq.slice(0,i).reduce((n,c)=>n+len(c),0)}
function renderTimeline(){
  const duration=total(), space=duration<14?15:Math.ceil(duration+1)
  $('summary').textContent=seq.length+' clip'+(seq.length===1?'':'s')+' · '+time(duration)
  $('lanes').style.minWidth=Math.max(370,seq.length*145+116)+'px'
  const unit=Math.min(100/space,seq.length<8?84/Math.max(duration,1):100/duration)
  $('track').innerHTML=seq.map((c,i)=>{
    const pct=len(c)*unit
    return '<button class="shot" draggable="true" data-index="'+i+'" title="'+Game.people[c.who]+' · '+c.title+' — drag to move, double-click to trim" aria-label="Shot '+(i+1)+', '+c.title+', '+secs(len(c))+'" style="--color:'+colors[c.who]+';flex:'+len(c)+' 0 0"><span class="strip">'+Array.from({length:Math.max(1,Math.round(pct/8))},()=>'<span class="still">'+Art.scene(c,true)+'</span>').join('')+'</span><span class="desc">'+icon('grip')+'<span>'+c.title+'</span><small>'+secs(len(c))+'</small></span></button>'
  }).join('')+(seq.length<8?'<button id="addSlot" style="flex:'+Math.max(1.7,Math.min(4.5,space-duration))+' 0 0" title="Choose a clip and insertion point">'+icon('plus')+' Add clip</button>':'')
  $('scoreName').textContent=styles[state.score]
  $('wave').innerHTML=wave()
  $('undo').disabled=!undo.length;$('redo').disabled=!redo.length
  for(const k of ['remove','trim','playCut','cutMode','air'])$(k).disabled=!seq.length
  highlight()
  ruler()
}
function ruler(){
  const width=$('track').clientWidth
  const last=$('track').querySelector('.shot:last-of-type')||[...document.querySelectorAll('.shot')].at(-1)
  const fraction=last?(last.offsetLeft+last.offsetWidth-3)/width:1
  const seconds=total()?total()/fraction:15
  const step=seconds>24?5:seconds>12?2:1
  const tick=100/seconds
  $('ruler').style.setProperty('--tick',tick*step/10+'%')
  $('ruler').innerHTML=Array.from({length:Math.ceil(seconds*.962/step)},(_,i)=>'<span class="tick" style="left:'+tick*i*step+'%">00:'+pad(i*step)+'</span>').join('')
  $('ruler').dataset.seconds=seconds
}
function length(){return mode==='cut'?total():len(source[id])}
function draw(){
  const cut=mode==='cut', {index,local}=cut?Game.locate(state,cursor):{index:selected,local:cursor}
  const c=cut?seq[index]:source[id]
  if(!c)return
  if(cut&&index!==selected){selected=index;highlight();ensureShot()}
  const cache=mode+':'+c.id+':'+index
  if(cache!==current){
    current=cache
    $('film').innerHTML=Art.scene(c)
    $('sourceLabel').textContent=(cut?'CUT  /  '+pad(index+1):'CAM '+String.fromCharCode(65+c.who))
    $('speaker').textContent=Game.people[c.who]
    $('caption').textContent=c.line||'['+c.title+']'
    $('hint').innerHTML=icon(cut?'film':'eye')+'<span>'+(cut?'Drag shots to reorder. Select a shot to trim its pause or remove it.':c.context)+'</span>'
    highlight()
  }
  Art.frame($('film'),c,local)
  $('sub').classList.toggle('silent',local>c.base+.08)
  $('elapsed').textContent=time(cursor)
  $('total').textContent=time(length())
  $('scrub').max=length();$('scrub').value=cursor
  $('scrub').style.setProperty('--v',(cursor/length()*100)+'%')
  const active=$('track').querySelector('.selected')
  $('head').style.left=((active?active.offsetLeft:3)+(cut?active.offsetWidth*local/len(c):0))+'px'
}
function controls(){
  const action=playing?'Pause':'Play'
  $('play').innerHTML=icon(playing?'pause':'play')
  $('play').setAttribute('aria-label',action)
  $('screenPlay').setAttribute('aria-label',action+' preview')
  $('playCut').innerHTML=playing&&mode==='cut'?icon('pause')+'Pause cut':icon('play')+'Play cut'
}
function stop(){
  playing=false;cancelAnimationFrame(raf);Score.stop();controls()
}
function tick(t){
  if(!playing)return
  if(t-lastFrame>=1000/24){
    lastFrame=t;cursor=Math.min(length(),Math.max(0,(t-stamp)/1000))
    draw()
    if(cursor>=length()){stop();return}
  }
  raf=requestAnimationFrame(tick)
}
function play(){
  if(!length()||document.hidden)return
  if(cursor>=length()-.015)cursor=0
  mobilePreview()
  stamp=performance.now()-cursor*1000
  playing=true;controls();draw()
  if(mode==='cut')Score.play(state.score,cursor,total())
  raf=requestAnimationFrame(tick)
}
function toggle(){if(playing)stop();else play()}
function seek(n){
  const was=playing;stop();cursor=Math.min(length(),Math.max(0,n));draw()
  if(was&&cursor<length())play()
}
function ensureShot(){
  const active=$('track').querySelector('.selected'),wrap=$('trackScroll')
  if(!active)return
  if(active.offsetLeft<wrap.scrollLeft||active.offsetLeft+active.offsetWidth>wrap.scrollLeft+wrap.clientWidth)wrap.scrollLeft=Math.max(0,active.offsetLeft-30)
}
function preview(n,auto=false){
  stop();id=n;mode='source';cursor=0;draw()
  if(auto)play()
}
function choose(n,auto=false){
  if(!seq.length)return
  stop();mode='cut';selected=Math.max(0,Math.min(seq.length-1,n))
  cursor=start(selected);draw();highlight();ensureShot()
  if(auto)play()
}
function skip(delta){
  if(mode==='cut')return choose((selected+delta+seq.length)%seq.length,playing)
  const list=visible(),i=list.findIndex(c=>c.id===id)
  const j=(i+delta+list.length)%list.length
  page=Math.floor(j/6);preview(list[j].id,playing);renderCards()
}
function change(cut,idx,score=state.score,cue='add'){
  stop()
  undo.push({state,selected});if(undo.length>60)undo.shift()
  redo=[];state={...state,cut,score};selected=idx
  mode=cut.length?'cut':'source'
  seq=Game.sequence(state);cursor=cut.length?start(idx):0
  save();render();ensureShot();Score.cue(cue)
}
function historyStep(from,to){
  if(!from.length)return
  stop();to.push({state,selected})
  const step=from.pop()
  state=step.state;selected=step.selected
  seq=Game.sequence(state);cursor=start(selected);mode=seq.length?'cut':'source'
  save();render();ensureShot();Score.cue('undo')
}
function add(n,pos=seq.length){
  if(seq.length>=8)return notify('Eight shots maximum. Remove one to make space.')
  const cut=[...state.cut];cut.splice(pos,0,{id:n,pause:source[n].pause})
  id=n;change(cut,pos);notify('Added “'+source[n].title+'”')
}
function move(from,to){
  if(to<0||to>=seq.length||from===to)return
  const cut=[...state.cut];cut.splice(to,0,cut.splice(from,1)[0])
  change(cut,to)
}
function remove(){
  if(!seq.length)return
  id=seq[selected].id
  change(state.cut.filter((_,i)=>i!==selected),Math.max(0,Math.min(selected,seq.length-2)),state.score,'remove')
}
function sound(){
  muted=!Score.enable(muted)
  $('sound').innerHTML=icon(muted?'mute':'sound')
  $('sound').setAttribute('aria-pressed',!muted)
  $('sound').title=muted?'Enable sound (M)':'Mute (M)'
  $('sound').setAttribute('aria-label',muted?'Enable sound':'Mute sound')
  if(!muted&&playing&&mode==='cut')Score.play(state.score,cursor,total())
  else if(!muted)Score.cue('next')
}
function expand(){
  const on=document.body.classList.toggle('cinema')
  $('expand').innerHTML=icon(on?'shrink':'expand')
  $('expand').title=on?'Exit expanded preview':'Expand preview (F)'
  $('expand').setAttribute('aria-label',$('expand').title)
}
$('play').onclick=$('screenPlay').onclick=toggle
$('playCut').onclick=()=>mode==='cut'&&playing?stop():choose(0,true)
$('previous').onclick=()=>skip(-1);$('next').onclick=()=>skip(1)
$('sourceMode').onclick=()=>preview(mode==='cut'?seq[selected].id:id)
$('cutMode').onclick=()=>choose(selected)
$('scrub').oninput=e=>seek(+e.target.value)
$('sound').onclick=sound;$('expand').onclick=expand
$('cards').onclick=e=>{
  const card=e.target.closest('.card')
  if(card)e.target.closest('.add')?add(+card.dataset.id):preview(+card.dataset.id,true)
}
$('prevPage').onclick=()=>{page--;renderCards()}
$('nextPage').onclick=()=>{page++;renderCards()}
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;page=0;renderCards()})
$('track').onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.id==='addSlot')picker()
  else choose(+b.dataset.index)
}
$('track').ondblclick=e=>{if(e.target.closest('.shot'))trim()}
$('ruler').onclick=e=>{
  if(!seq.length)return
  const r=$('ruler').getBoundingClientRect()
  mode='cut';seek((e.clientX-r.left)/r.width*+$('ruler').dataset.seconds)
}
$('undo').onclick=()=>historyStep(undo,redo);$('redo').onclick=()=>historyStep(redo,undo)
$('remove').onclick=remove;$('earlier').onclick=()=>move(selected,selected-1);$('later').onclick=()=>move(selected,selected+1)
document.addEventListener('dragstart',e=>{
  const card=e.target.closest('.card'),shot=e.target.closest('.shot')
  if(!card&&!shot)return
  drag=card?{source:+card.dataset.id}:{from:+shot.dataset.index}
  e.dataTransfer.effectAllowed=card?'copy':'move'
  e.dataTransfer.setData('text/plain',card?'Source clip':'Timeline clip')
})
function clearDrag(){document.querySelectorAll('.target').forEach(b=>b.classList.remove('target'))}
$('track').ondragover=e=>{
  if(!drag)return
  e.preventDefault();clearDrag();e.target.closest('button')?.classList.add('target')
}
$('track').ondrop=e=>{
  e.preventDefault();if(!drag)return
  const b=e.target.closest('.shot'),to=b?+b.dataset.index:seq.length
  if('source' in drag)add(drag.source,to)
  else move(drag.from,Math.min(to,seq.length-1))
  clearDrag();drag=null
}
document.addEventListener('dragend',()=>{clearDrag();drag=null})
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();haltArchive()}})
window.addEventListener('pagehide',()=>{stop();haltArchive()})
window.addEventListener('resize',()=>{if(seq){ruler();draw()}})
const modal=$('modal')
function close(){haltArchive();modal.close();Score.stop()}
function dialog(title,body,wide=false,locked=false){
  stop();haltArchive()
  modal.className=wide?'wide':''
  modal.dataset.locked=String(locked)
  $('content').innerHTML=(!locked?'<button class="dismiss" aria-label="Close dialog">'+icon('close')+'</button>':'')+'<h2 class="dialogTitle" id="dialogTitle">'+title+'</h2>'+body
  modal.setAttribute('aria-labelledby','dialogTitle')
  modal.querySelectorAll('.dismiss,.cancel').forEach(b=>b.onclick=close)
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
}
modal.addEventListener('cancel',e=>{if(modal.dataset.locked==='true')e.preventDefault();else {haltArchive();Score.stop()}})
modal.onclick=e=>{if(e.target===modal&&modal.dataset.locked!=='true')close()}
function actions(label){return '<div class="actions"><button class="cancel subtle">Cancel</button><button class="primary" id="confirm">'+label+'</button></div>'}
function picker(){
  const place=seq.map((c,i)=>'<option value="'+i+'">Before '+(i+1)+' · '+c.title+'</option>').join('')
  dialog('Add a clip','<label class="row">Insert <select id="where">'+place+'<option selected value="'+seq.length+'">At the end</option></select></label><div class="picker">'+source.map(c=>'<button data-pick="'+c.id+'"><span class="mini">'+Art.scene(c,true)+'</span><span><b>'+c.title+'</b><small>'+Game.people[c.who]+' · '+secs(len(c))+'</small></span>'+icon('plus')+'</button>').join('')+'</div>',true)
  modal.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{
    const pos=+$('where').value
    close();add(+b.dataset.pick,pos)
  })
}
function trim(){
  if(!seq.length)return
  const c=seq[selected]
  dialog('Trim pause','<div class="row"><div class="portrait">'+Art.scene(c,true)+'</div><div><h3>'+c.title+'</h3><p>'+Game.people[c.who]+' · '+secs(c.base)+' of footage</p></div></div><p>Choose how long the camera lingers after the '+(c.line?'line.':'reaction.')+'</p><div class="row"><input type="range" min="0" max="3" step=".1" aria-label="Pause length" id="pause" value="'+c.pause+'"><strong id="seconds"></strong></div><div class="row ends"><span>Quick cut</span><span>Long silence</span></div>'+actions('Apply trim'))
  const range=$('pause')
  range.oninput=()=>{$('seconds').textContent=secs(+range.value);range.style.setProperty('--v',(+range.value/3*100)+'%')}
  range.oninput()
  $('confirm').onclick=()=>{
    const pause=+range.value;close()
    if(pause!==c.pause)change(state.cut.map((x,i)=>i===selected?{...x,pause}:x),selected,state.score,'trim')
  }
}
$('trim').onclick=trim
$('score').onclick=()=>{
  const text=['Suspicious strings and a ticking pulse','A soft, slow bossa with flute','Swinging keys and a cheeky reed','Let the silence do the work']
  dialog('Choose a score','<p>Music changes how viewers read the same footage.</p><div class="choices">'+Game.styles.map((k,i)=>'<div class="choice"><button data-style="'+k+'" class="'+(k===state.score?'chosen':'')+'">'+icon(k===state.score?'check':'music')+'<span><b>'+styles[k]+'</b><small>'+text[i]+'</small></span></button>'+(k!=='none'?'<button class="audition" aria-label="Listen to '+styles[k]+'" data-listen="'+k+'">'+icon('play')+'</button>':'')+'</div>').join('')+'</div><p id="auditionText">The play buttons enable sound for a three-second preview.</p>')
  modal.querySelectorAll('[data-listen]').forEach(b=>b.onclick=()=>{if(muted)sound();Score.preview(b.dataset.listen);$('auditionText').textContent=muted?'Audio unavailable in this browser.':'Previewing '+styles[b.dataset.listen]+' · Sound on'})
  modal.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>{close();if(b.dataset.style!==state.score)change(state.cut,selected,b.dataset.style,'trim')})
}
function brief(){
  dialog('Episode '+pad(state.episode+1)+' · '+Game.titles[state.episode],'<p>'+Game.note[state.episode]+'</p><div class="castGrid">'+Game.people.map((p,n)=>'<div><div class="castPhoto">'+Art.scene({who:n,line:'x',mood:['shock','cool','laugh','side'][n]},true)+'</div><h3>'+p+'</h3><p>'+Game.roles[n]+'</p></div>').join('')+'</div>'+(state.history.length?'<h3>Previously aired</h3>'+state.history.map((h,i)=>'<p>'+pad(i+1)+' · '+Game.titles[i]+' — '+Game.labels[h.angle]+' · '+h.reach+'M viewers <button class="watch" data-replay="'+i+'">'+icon('play')+' Replay</button></p>').join(''):'')+'<button class="primary cancel">Back to the edit</button>',true)
  linksForReplay(brief)
}
$('brief').onclick=brief
function help(){
  dialog('How to play','<p class="lead">You’re editing a reality show. The cast will see your episode before the next dinner.</p><ol><li><b>Find the story.</b> Click a thumbnail to preview it. An eye marks a reaction shot. Read what actually happened below the timeline.</li><li><b>Make your cut.</b> Press + to append a shot, or drag it onto the timeline to insert it. Use up to eight shots, including repeats.</li><li><b>Set the timing.</b> Drag a shot or select it and use the arrows. Trim its pause, then choose a score on the purple track.</li><li><b>Play the cut, then air it.</b> The order, music and silences shape the fallout. Airing locks that episode locally. Finish three to see your ending.</li></ol><h3>Shortcuts</h3><div class="keys"><kbd>Space</kbd> Play / pause <kbd>P</kbd> Play cut <kbd>F</kbd> Expand <kbd>M</kbd> Sound <kbd>← →</kbd> Skip shot <kbd>Shift + ← →</kbd> Move shot <kbd>Del</kbd> Remove <kbd>T</kbd> Trim <kbd>⌘ / Ctrl Z</kbd> Undo <kbd>?</kbd> Help</div><p class="bonus">Bonus game · <a href="extras/foley/index.html">The Foley Room</a></p><div class="actions"><button id="meet" class="subtle">Meet the cast</button><button class="primary cancel">Got it</button></div>',true)
  $('meet').onclick=brief
}
$('help').onclick=help
function reset(){
  const finished=state.history.length===3
  dialog('Reset this season?','<p>The current cut and all aired episodes on this device will be erased. This cannot be undone.</p>'+actions('Reset season'),false,finished)
  if(finished)modal.querySelector('.cancel').onclick=()=>results(2)
  $('confirm').onclick=()=>{
    state=Game.fresh();save();close();newEpisode();notify('Started a fresh season')
  }
}
$('reset').onclick=reset
function newEpisode(){
  stop();undo=[];redo=[];id=0;selected=0;page=0;filter='all';cursor=0;mode='source';render()
  $('trackScroll').scrollLeft=0;window.scrollTo(0,0)
}
$('air').onclick=()=>{
  if(!seq.length)return
  dialog('Air “'+Game.titles[state.episode]+'”?','<p>'+seq.length+' shots · '+secs(total())+' · '+styles[state.score]+'</p><p>This locks your edit and reveals the audience and cast reactions. The broadcast is fictional and stays on this device.</p>'+actions(icon('air')+'Air episode'))
  $('confirm').onclick=()=>{
    const ep=state.episode
    state=Game.air(state);save();results(ep);Score.cue('air')
  }
}
function ending(){
  const votes=state.history.map(h=>h.angle), finale=votes[2]
  const many=kind=>votes.filter(x=>x===kind).length>=2
  if(many('scandal'))return ['The runaway newlyweds','Mara and Leo slipped out through the kitchen and married at city hall. Your crew got forty minutes of Dev explaining a napkin fold. It won an award.']
  if(many('honest'))return ['A seat at the table','They married on the terrace. For once the cameras stayed outside. The next morning you found a slice of cake on your desk and an invitation to dinner.']
  if(many('comic'))return ['Til laughs do us part','The vows aired uncut. Nobody remembers them. Cleo and Dev now host a late-night show from the dessert trolley.']
  if(many('mystery'))return ['The missing reel','The honeymoon began without a single photo. Each anniversary a new envelope arrives with one frame from the ceremony.']
  return ({honest:['Off the record','Mara signed the register. Leo switched off the camera. Your last shot was two empty chairs in the sun.'],scandal:['The price of admission','Your reunion special sold out. Mara and Leo sent their place cards instead. The cards got separate dressing rooms.'],comic:['The wedding roast','The couple let their friends write the vows. The registrar made everyone start again twice.'],mystery:['To be continued','A ring rolls under the table. The tape ends. Three years later people still pause the frame to see whose hand caught it.']})[finale]
}
function results(ep){
  const h=state.history[ep], before={episode:ep,history:state.history.slice(0,ep),score:h.score,cut:h.cut}
  const marked=Game.sequence(before)
  const data=Reactions.write({...h,episode:ep,cut:marked})
  const next=ep<2?Game.clips(state)[0]:null
  const [endTitle,endText]=next?[]:ending()
  const labels=['Table for Two','The Velvet Rope','On Rewind']
  dialog(data.headline,'<div class="banner">'+Interludes.art(ep,h.angle)+'</div><div class="resultTop"><span class="eyebrow">EP '+pad(ep+1)+' · '+Game.labels[h.angle]+'</span><b>'+h.reach.toFixed(1)+'M viewers</b></div><div class="response"><section><h3>Viewer feed</h3>'+data.comments.map((v,i)=>'<p><b>'+labels[i]+'</b>'+v+'</p>').join('')+'</section><section><h3>Cast messages</h3>'+data.cast.map(v=>'<p><b style="color:'+colors[v.who]+'">'+Game.people[v.who]+'</b>'+v.text+'</p>').join('')+'</section></div><div class="next"><span class="eyebrow">'+(next?'On the next shoot':'Season finale')+'</span><h3>'+(next?Game.people[next.who]+' · “'+next.line+'”':endTitle)+'</h3><p>'+(next?next.context:endText)+'</p></div><div class="actions">'+(!next?'<button class="subtle" id="recap">Season recap</button>':'')+'<button id="proceed" class="primary">'+(next?'Edit episode '+pad(ep+2)+' '+icon('right'):'Start a new season')+'</button></div>',true,true)
  $('proceed').onclick=next?()=>{close();newEpisode();Score.cue('next')}:reset
  if(!next){
    $('recap').onclick=recap
    $('recap').parentElement.insertAdjacentHTML('beforebegin','<a class="nightLink finaleLink" href="'+specialLink()+'">✦ After Hours · Edit the wedding night ↗</a>')
  }
}
function recap(){
  dialog('Your season','<p>Three nights at the supper club.</p>'+state.history.map((h,i)=>'<div class="next"><span class="eyebrow">EP '+pad(i+1)+' · '+Game.titles[i]+'</span><h3>'+Game.labels[h.angle]+'</h3><p>'+Game.people[h.target]+' took the spotlight · '+h.reach+'M viewers · '+styles[h.score]+' <button class="watch" data-replay="'+i+'">'+icon('play')+' Replay</button></p></div>').join('')+'<button id="return" class="primary">Back to finale</button>',false,true)
  linksForReplay(recap)
  $('return').onclick=()=>results(2)
}
document.addEventListener('keydown',e=>{
  if(modal.open||e.altKey||e.target.matches('input'))return
  const k=e.key.toLowerCase(),cmd=e.metaKey||e.ctrlKey
  if(document.body.classList.contains('cinema')&& !['escape',' ','m','p','f','arrowleft','arrowright'].includes(k))return
  if(cmd&&k!=='z')return
  if(k===' '&&e.target.matches('button:focus-visible'))return
  const keys={
    ' ':toggle,p:()=>choose(0,true),m:sound,f:expand,'?':help,t:trim,
    arrowleft:()=>e.shiftKey?move(selected,selected-1):skip(-1),arrowright:()=>e.shiftKey?move(selected,selected+1):skip(1),
    delete:remove,backspace:remove,escape:()=>{if(document.body.classList.contains('cinema'))expand()},
    z:()=>{if(cmd)e.shiftKey?historyStep(redo,undo):historyStep(undo,redo)}
  }
  if(Object.hasOwn(keys,k)){e.preventDefault();keys[k]()}
})
save();render()
if(state.history.length===3)results(2)

// Aired cuts replay from immutable edit decisions. The working timeline stays untouched.
function linksForReplay(back){
  modal.querySelectorAll('[data-replay]').forEach(b=>b.onclick=()=>archive(+b.dataset.replay,back))
}
function archive(ep,back){
  const h=state.history[ep], record={...h,episode:ep,history:state.history.slice(0,ep)}
  const cuts=Game.sequence(record), duration=Game.duration(record)
  dialog('EP '+pad(ep+1)+' · '+Game.titles[ep],
    '<div class="screen archive"><div id="archiveFilm"></div><div class="archiveSub"></div></div><div class="row archiveControls"><button id="archivePlay" aria-label="Play or pause"></button><input id="archiveSeek" type="range" min="0" max="'+duration+'" step=".01" value="0" aria-label="Scrub aired episode"><span id="archiveTime" class="time"></span><button id="archiveSound" aria-label="Toggle sound">'+icon(muted?'mute':'sound')+'</button></div><div class="actions"><button id="back" class="primary">Back</button></div>',true,true)
  let elapsed=0,base=0,last=-1,frame=0,lastDraw=0,running=false
  const range=$('archiveSeek'),control=$('archivePlay')
  function show(){
    const {index,local}=Game.locate(record,elapsed), c=cuts[index]
    if(last!==index){
      $('archiveFilm').innerHTML=Art.scene(c)
      last=index
      modal.querySelector('.archiveSub').textContent=Game.people[c.who]+' · '+(c.line||'['+c.title+']')
    }
    modal.querySelector('.archiveSub').style.opacity=local>c.base+.08?'0':'1'
    Art.frame($('archiveFilm'),c,local)
    $('archiveTime').textContent=time(elapsed)
    range.value=elapsed;range.style.setProperty('--v',100*elapsed/duration+'%')
  }
  haltArchive=()=>{running=false;cancelAnimationFrame(frame);Score.stop();control.innerHTML=icon('play')}
  function step(now){
    if(!running)return
    if(now-lastDraw>42){
      lastDraw=now;elapsed=Math.min(duration,Math.max(0,(now-base)/1000));show()
      if(elapsed>=duration){haltArchive();return}
    }
    frame=requestAnimationFrame(step)
  }
  function resume(){
    if(elapsed>=duration)elapsed=0
    base=performance.now()-elapsed*1000;running=true;show()
    Score.play(h.score,elapsed,duration)
    control.innerHTML=icon('pause');frame=requestAnimationFrame(step)
  }
  control.onclick=()=>running?haltArchive():resume()
  range.oninput=()=>{
    const active=running
    haltArchive();elapsed=+range.value;show()
    if(active&&elapsed<duration)resume()
  }
  $('archiveSound').onclick=()=>{
    sound();$('archiveSound').innerHTML=icon(muted?'mute':'sound')
    if(!muted&&running)Score.play(h.score,elapsed,duration)
  }
  $('back').onclick=()=>{haltArchive();haltArchive=()=>{};back()}
  resume()
}

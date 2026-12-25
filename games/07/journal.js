'use strict'

// Keep the original version-one keys. Snapshots are strings so that moving a
// worker or turning a switch can never change a checkpoint through shared state.
const Journal=(()=>{
  const root='the-last-train-v1'
  const keys={current:root,manual:root+'-slot',fork:root+'-pre-rescue',previous:root+'-previous'}
  const labels={manual:'Manual checkpoint',fork:'Before the distress call',previous:'Before the last restart or restore'}
  const session=new Map(),protectedSlots=new Set(),temporary=new Set()
  let warned=false
  const plain=x=>x&&typeof x==='object'&&!Array.isArray(x)
  const validText=v=>typeof v==='string'&&!v.includes('<')
  function valid(x){
    if(!plain(x)||x.version!==1||!Number.isInteger(x.step)||x.step<0||x.step>12)return false
    if(!Array.isArray(x.cars)||x.cars.length<5||x.cars.length>8||new Set(x.cars).size!==x.cars.length)return false
    if(!x.cars.includes(x.car)||!x.cars.every(c=>typeof c==='string'&&Object.hasOwn(types,c))||x.cars.at(-1)!=='engine')return false
    if(!['berth','garden','boiler','still'].every(c=>x.cars.includes(c)))return false
    if(!Array.isArray(x.crew)||x.crew.length!==people.length||!x.crew.every(p=>plain(p)&&x.cars.includes(p.car)&&Number.isInteger(p.tired)&&p.tired>=0&&p.tired<=6))return false
    if(!x.cars.every(c=>staff(x,c).length<=types[c].slots))return false
    if(!plain(x.stock)||!stores.every(k=>Number.isInteger(x.stock[k])&&x.stock[k]>=0&&x.stock[k]<=100))return false
    if(!Number.isInteger(x.seed)||x.seed<1||x.seed>=2147483647||!Array.isArray(x.records)||!x.records.every(validText))return false
    if(!['levels','wear','bonds','flags'].every(k=>plain(x[k])))return false
    if(!x.cars.every(c=>Number.isInteger(condition(x,c))&&condition(x,c)>=0&&condition(x,c)<=100&&[0,1,2].includes(x.levels[c]??0)))return false
    if(x.ending!==null&&(!Object.hasOwn(endings,x.ending)||x.event!==null))return false
    if(x.event!==null&&(x.step===0||x.event!==(x.step===12?'final':x.step%2?'story':'station')))return false
    if(x.step===12&&!x.event&&!x.ending)return false
    if(!Array.isArray(x.log)||!x.log.length||!x.log.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(validText)))return false
    return Lifeline.valid(x)
  }
  function load(slot='current'){
    if(!Object.hasOwn(keys,slot))return null
    let raw=session.get(slot)
    if(raw===undefined){
      try{raw=localStorage.getItem(keys[slot])}
      catch{temporary.add(slot);return null}
    }
    if(raw===null)return null
    try{
      const data=JSON.parse(raw)
      if(valid(data))return data
    }catch{}
    // Never overwrite an unreadable or newer on-disk journey on first render.
    protectedSlots.add(slot)
    return null
  }
  function write(slot='current',state=s){
    if(!Object.hasOwn(keys,slot))return false
    if(!session.has(slot)&&slot!=='current')load(slot)
    const raw=JSON.stringify(state)
    session.set(slot,raw)
    if(!protectedSlots.has(slot)){
      try{
        localStorage.setItem(keys[slot],raw)
        temporary.delete(slot)
        return true
      }catch{temporary.add(slot)}
    }
    if(!warned){
      warned=true
      toast(protectedSlots.has(slot)?'An unreadable save was kept intact. New progress stays in this tab.':'Storage unavailable. Progress stays in this tab until it closes.')
    }
    return false
  }
  const inTab=slot=>temporary.has(slot)||protectedSlots.has(slot)
  const describe=(x,slot)=>x.step*40+' km · '+(x.ending?endings[x.ending][0]:
    x.lifeline?(x.lifeline.active?capital(x.lifeline.lane):'Main line')+' · '+x.lifeline.survivors+' rescued':route[Lifeline.at(x)].land)+
    (inTab(slot)?' · This tab only':'')
  function menu(){
    const note=protectedSlots.has('current')?'The unreadable autosave is untouched. This journey lasts until you close this tab.':
      inTab('current')?'Storage is unavailable. Progress lasts until you close this tab.':'Autosaves on this device.'
    modal('The Last Train','Journey menu',
      '<p>'+s.step*40+' km · '+note+'</p>'+choice('close','Resume')+
      choice('motion',paused?'Resume animation':'Pause animation')+
      choice('journal:list','Checkpoints','Save, restore or undo a restart')+
      choice('help','Field guide')+choice('extras','Side journeys','Independent games on the winter railway')+
      choice('reset','New journey','Your checkpoints stay saved.'))
  }
  function list(){
    const manual=load('manual')
    const rows=Object.entries(labels).map(([slot,title])=>{
      const x=load(slot)
      if(!x&&!protectedSlots.has(slot))return ''
      return choice('journal:ask:'+slot,title,x?describe(x,slot):'Unreadable save preserved on disk',!x)
    }).join('')
    modal('Journey menu','Checkpoints',
      choice('journal:backup',manual?'Update manual checkpoint':'Save manual checkpoint',describe(s,'current'))+
      (rows?'<h4>Restore a journey</h4>'+rows:'<p class="fine">A separate checkpoint is made when you answer No. 7.</p>')+
      choice('menu','← Journey menu'))
  }
  function act(action,slot){
    if(action==='list')return list()
    if(action==='backup'&&load('manual')){
      return modal('Confirm change','Replace checkpoint?',
        '<p>The manual checkpoint at '+describe(load('manual'),'manual')+' will be replaced.</p>'+
        choice('journal:write','Save at '+s.step*40+' km')+choice('journal:list','Cancel'))
    }
    if(action==='write'||action==='backup'){
      const stored=write('manual')
      closeBox();toast(stored?'Checkpoint saved':'Checkpoint saved for this tab only')
      return
    }
    const reset=slot==='new'
    if(!reset&&!Object.hasOwn(labels,slot))return
    const target=reset?newGame():load(slot)
    if(!target)return list()
    if(action==='ask'){
      const question=reset?'Start over?':'Restore checkpoint?'
      const detail=reset?'Start again with six crew and five carriages.':'Go back to '+describe(target,slot)+'.'
      return modal('Confirm change',question,'<p>'+detail+' You can undo this change in Checkpoints. Your manual checkpoint stays saved.</p>'+
        choice('journal:go:'+slot,reset?'Start again':'Restore')+choice(reset?'menu':'journal:list','Cancel'))
    }
    if(action!=='go')return
    // Read first, then swap. "Previous" can undo a restore of "Previous" too.
    write('previous')
    s=target;tab='Train'
    closeBox();render()
    if(s.event||s.ending)eventBox()
  }
  return {load,write,menu,act}
})()
const save=()=>Journal.write()

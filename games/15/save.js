'use strict';
const checkpoint='theAwayEnd.checkpoint',undo='theAwayEnd.beforeReset';
const beforeCup='theAwayEnd.beforeCup';
let unreadable=false,legacyProtected=false;
function validCup(x){
  const pair=a=>Array.isArray(a)&&a.length===2;
  const id=i=>Number.isInteger(i)&&i>=0&&i<F.clubs.length;
  const round=i=>Number.isInteger(i)&&i>=0&&i<4;
  const num=n=>Number.isInteger(n)&&n>=0;
  const tie=t=>t&&id(t.opp)&&t.opp!==0&&round(t.round)&&num(t.season)&&num(t.us)&&num(t.them)
    &&(!t.pens||pair(t.pens))&&(!t.clip||typeof t.clip.text==='string')
    &&(!t.spot||t.pens&&typeof t.spot.caption==='string')
    &&(!t.photo||Array.isArray(t.photo)&&t.photo.length>=11&&t.photo.length<=14&&
       t.photo.every(p=>p&&num(p.id)&&num(p.face)&&typeof p.name==='string'&&Array.isArray(p.goals)));
  if(x.cupHistory!==undefined&&(!Array.isArray(x.cupHistory)||!x.cupHistory.every(tie)))return false;
  const town=x.cupTown;
  if(town&&(!round(town.level)||!town.stitches||typeof town.stitches!=='object'))return false;
  const c=x.cup;
  if(!c)return !x.match?.cup&&!x.summary?.cup;
  if(c.season!==x.season||!round(c.round)||!num(c.seed)||![0,1,2].includes(c.plan)
    ||!['alive','out','champions'].includes(c.phase)||!Array.isArray(c.ties)||!c.ties.every(tie)
    ||!Array.isArray(c.rounds)||!c.rounds[c.round]||c.rounds.length>4)return false;
  for(const team of [c.cupXI,c.returnXI]){
    if(team&&(!F.shapes.includes(team.shape)||!F.tactics[team.tactic]||
       !Array.isArray(team.order)||team.order.length<11||!team.order.every(num)))return false;
  }
  for(const [i,games] of c.rounds.entries()){
    if(!Array.isArray(games)||games.length!==(8>>i))return false;
    for(const g of games){
      if(!g||!id(g.home)||!id(g.away)||g.home===g.away||
         (g.winner!==undefined&&g.winner!==g.home&&g.winner!==g.away)||
         (g.pens&&!pair(g.pens)))return false;
    }
  }
  const fixture=c.rounds[c.round].find(g=>!g.home||!g.away);
  if(c.phase==='alive'?!fixture:!c.ties.length)return false;
  if(x.summary?.cup&&!tie(x.summary.tie))return false;
  if(x.match?.cup&&(!fixture||fixture.home!==x.match.home||fixture.away!==x.match.away||
    !x.match.startFit.every(pair)||x.match.round!==c.round||c.phase!=='alive'))return false;
  const p=x.match?.pens;
  if(!p)return true;
  if(!x.match.cup||x.match.step!==8||x.match.us!==x.match.them||!num(p.us)||!num(p.them)||
     !Array.isArray(p.order)||p.order.length!==11||new Set(p.order).size!==11||
     !p.order.every(i=>num(i)&&i<11)||!Array.isArray(p.kicks)||
     !p.kicks.every(k=>k&&num(k.index)&&k.index<11&&num(k.round)&&k.round>0))return false;
  return p.turn?!p.done&&Array.isArray(p.turn.odds)&&p.turn.odds.length===3:p.kicks.length>0;
}
function validSave(x){
  const list=(a,n)=>Array.isArray(a)&&a.length===n;
  const finite=a=>typeof a==='number'&&Number.isFinite(a);
  if(!x||x.version!==1||/[<>]/.test(JSON.stringify(x)))return false;
  if(!Number.isInteger(x.week)||x.week<0||x.week>13||!Number.isInteger(x.season)||x.season<1)return false;
  if(!list(x.groups,3)||x.groups.some(g=>!list(g,8))||new Set(x.groups.flat()).size!==24||x.groups.flat().some(i=>!F.clubs[i])||!x.groups[x.div]?.includes(0))return false;
  if(!list(x.ground,4)||!x.ground.every(i=>Number.isInteger(i)&&i>=0&&i<=3)||!list(x.table,24)||!list(x.ratings,24))return false;
  if(!F.shapes.includes(x.shape)||!F.tactics[x.tactic]||!x.career||![x.money,x.fans,x.morale,x.seed,x.uid,x.ticket].every(finite))return false;
  if(![x.log,x.ledger,x.players,x.history,x.market,x.results].every(Array.isArray)||x.players.length<14||x.players.length>23)return false;
  if(!x.players.concat(x.market).every(p=>p&&typeof p.name==='string'&&F.roles[p.role]&&[p.id,p.rating,p.fit,p.wage,p.age,p.goals,p.apps,p.potential,p.face].every(finite)))return false;
  if(!x.table.every((t,id)=>t?.id===id&&Array.isArray(t.form)))return false;
  if(x.match&&x.summary)return false;
  if(!x.players.every(p=>Number.isInteger(p.id))||new Set(x.players.map(p=>p.id)).size!==x.players.length)return false;
  for(const m of [x.match,x.summary]){
    if(!m)continue;
    if(![m.events,m.played,m.subs,m.shots].every(Array.isArray)||!Number.isInteger(m.step)||
       m.step<0||m.step>8||m.events.length!==m.step||m.played.length<11||m.played.length>14||
       !m.events.every(e=>e&&typeof e.text==='string'&&(!e.shape||F.shapes.includes(e.shape))))return false;
    if(m.cup){
      if(!x.cup||!F.clubs[m.opp]||!Array.isArray(m.startFit))return false;
      if(x.match&&!m.played.every(id=>x.players.some(p=>p.id===id)))return false;
    }else if(m.opp!==F.fixture(x).opp)return false;
  }
  if(!validCup(x))return false;
  if(x.story&&(!list(x.story.a,2)||!list(x.story.b,2)||typeof x.story.key!=='string'))return false;
  if(x.press&&(!Array.isArray(x.press.clips)||!Number.isInteger(x.press.index)))return false;
  return true;
}
function readSlot(key){
  try{
    const raw=localStorage.getItem(key);
    if(raw===null)return null;
    const state=JSON.parse(raw);
    if(validSave(state)){
      // Preserve the original file verbatim before adding the optional cup tables.
      if(key===saveKey&&!state.cup){
        try{
          if(localStorage.getItem(beforeCup)===null)localStorage.setItem(beforeCup,raw);
        }catch{legacyProtected=true}
      }
      return state;
    }
    if(key===saveKey)unreadable=true;
  }catch{if(key===saveKey)unreadable=true}
  return null;
}
function writeSlot(key,state){
  try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}
}
function save(){
  const previous=stored;
  stored=!unreadable&&!legacyProtected&&writeSlot(saveKey,s);
  if(previous&&!stored)toast('Autosave stopped. See Save & settings.');
}
function hasSlot(key){
  try{return localStorage.getItem(key)!==null}catch{return false}
}
function switchCareer(target){
  if(!target)return false;
  try{
    // Do not discard an unreadable or still-unprotected autosave to make room
    // for the restored game. Keep both the raw data and the normal undo slot.
    if(unreadable||legacyProtected){
      const raw=localStorage.getItem(saveKey);
      if(raw!==null){
        const copy=legacyProtected?beforeCup:'theAwayEnd.unreadable';
        if(localStorage.getItem(copy)===null)localStorage.setItem(copy,raw);
        if(localStorage.getItem(copy)!==raw)return false;
      }
    }
    const previous=localStorage.getItem(undo);
    if(!writeSlot(undo,s))return false;
    if(writeSlot(saveKey,target))return true;
    if(previous===null)localStorage.removeItem(undo);
    else localStorage.setItem(undo,previous);
  }catch{return false}
  return false;
}
function slotDesc(x){return 'Season '+x.season+' · Week '+(x.week+1)+(x.match?.cup||x.summary?.cup?' · Cup':'')+(x.match?.pens?' · Pens '+x.match.pens.us+'–'+x.match.pens.them:x.match?' · '+x.match.minute+'′':x.summary?' · Full time':'')+' · '+money(x.money)}
function settings(){
  const b=readSlot(checkpoint),u=readSlot(undo),legacy=readSlot(beforeCup);
  dialog('Save & settings',`<small>${stored?'Autosaved on this device':'Autosave unavailable'}</small><h3>${slotDesc(s)}</h3>
    <p>${stored?'Progress saves after each action in this browser. Keep this folder in place.':'The browser blocked storage or the previous save could not be read. Progress may be lost on reload.'}</p>
    ${legacyProtected?'<p>The pre-cup career is protected in its original slot. Free up browser storage to save this session as a checkpoint.</p>':''}
    ${btn('motion',s.instant?'Match highlights · Instant':'Match highlights · Animated','wide')}
    <p class="settings-hint">Switch between animation and instant results. Reduced motion on this device always starts clips paused. Replays are available either way.</p>
    ${btn('backup',hasSlot(checkpoint)?'Replace checkpoint':'Save checkpoint','wide')}
    ${b?btn('restore','Restore checkpoint · '+slotDesc(b),'wide'):''}
    ${u?btn('undo','Return to previous game · '+slotDesc(u),'wide'):''}
    ${legacy?btn('legacy','Restore pre-cup career · '+slotDesc(legacy),'wide'):''}
    <hr>${btn('reset','Start a new career','wide danger')}`)
}
function saveAction(a){
  if(a==='settings'){settings();return true}
  if(a==='motion'){
    s.instant=!s.instant;save();settings();
    modal.querySelector('[data-act="motion"]').focus({preventScroll:true});
    return true;
  }
  if(a==='backup'){
    if(hasSlot(checkpoint))dialog('Replace checkpoint?',`<p>The checkpoint will be replaced by ${slotDesc(s)}. Your current career continues.</p>${btn('saveok','Replace checkpoint','primary wide')}`);
    else saveAction('saveok');
    return true;
  }
  if(a==='saveok'){modal.close();toast(writeSlot(checkpoint,s)?'Checkpoint saved':'Storage unavailable');return true}
  if(['restore','undo','reset','legacy'].includes(a)){
    const start=a==='reset',data=readSlot(a==='undo'?undo:a==='legacy'?beforeCup:checkpoint);
    dialog(start?'Start again?':'Restore career?',`<p>${start?'Return to the first Saturday at Rookery Lane.':data?'Return to '+slotDesc(data)+'.':'Save unavailable.'} Your current game will be kept as the previous game. Any older previous game will be replaced.</p>${btn(a+'ok',start?'Start new career':'Restore this game','primary wide',!start&&!data)}${btn('close','Cancel','wide')}`);
    return true
  }
  if(['restoreok','undook','resetok','legacyok'].includes(a)){
    const target=a==='resetok'?F.newGame(Math.floor(Math.random()*4294967296)):readSlot(a==='undook'?undo:a==='legacyok'?beforeCup:checkpoint);
    if(!switchCareer(target)){dialog('Couldn’t switch careers','Your current game is still open. The selected save is unavailable or there’s too little room for a backup.');return true}
    s=target;unreadable=false;legacyProtected=false;tab=s.cup?.returnXI&&!s.match&&!s.summary?'Cup':views[0];selected=-1;leagueIndex=null;squadForCup=false;goAfter=false;modal.close();render();scrollTo(0,0);toast('Career loaded');return true
  }
  return false
}

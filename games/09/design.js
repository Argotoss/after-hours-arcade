(() => {
  'use strict'
  const E=Engineering, S=Sim, I=icon, L=line, money=S.currency
  const txt=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const button=(act,body,c='',off=false,atts='')=>'<button type="button" class="'+c+'" data-a="'+act+'" '+(off?'disabled ':'')+atts+'>'+body+'</button>'
  const artwork=['chip','ram','display','research','box','console']
  const choice=(p,k)=>{const i=E.sockets.indexOf(k);return i<3?p.parts[i]:E.board(p)[k]}
  function label(s,p,k,n=choice(p,k)){
    const i=E.sockets.indexOf(k)
    return i<3?S.partName(s,p,i,n):E.kit[k][n][0]
  }
  function clone(p){return {...p,parts:[...p.parts],board:E.board(p)}}
  const capacity=(name,v,max)=>'<div class="bd-limit '+(v>max?'over':'')+'"><div><b>'+name+'</b><strong>'+v+' / '+max+' W</strong></div><i><span style="width:'+Math.min(100,v/max*100)+'%"></span></i></div>'
  const diff=(a,b,cost=false)=>{
    if(a===b)return ''
    return '<small class="bd-diff '+((a>b)!==cost?'up':'down')+'">'+(a>b?'+':'−')+(cost?money(Math.abs(a-b)):Math.abs(a-b))+'</small>'
  }
  function bench(m,old=m){
    return '<div class="bd-bench">'+Object.entries(E.scores).map(([k,name])=>'<div><span>'+name+'</span><b>'+m[k]+'</b>'+diff(m[k],old[k])+'<i><span style="width:'+m[k]+'%"></span></i></div>').join('')+'</div>'
  }
  function choiceList(s,p,slot,metrics){
    const i=E.sockets.indexOf(slot),items=i<3?S.components[i]:E.kit[slot]
    return items.map((item,n)=>{
      const current=choice(p,slot)===n
      const locked=i<3&&n>S.tier(s)
      const next=clone(p);E.set(next,slot,n)
      const info=S.info(s,next)
      const price=Math.round(item[1]*S.types[p.type][3])
      const more=locked?'Requires '+S.tech[['','','silicon','digital','optics'][n]][0]:i<3?item[2]+' base quality · '+info.bench.watts+' W system draw':item[4]
      const status=!locked&&!current&&info.bench.issues.length?'Needs adjustment':''
      const forecast=info.compatible?info.demand+' orders · '+money(info.margin)+' margin':status
      return button('fit:'+slot+':'+n,'<span class="bd-tag">'+(current?L('check',16):String(n+1).padStart(2,'0'))+'</span><span class="bd-description"><b>'+label(s,p,slot,n)+'</b><span>'+more+'</span>'+(!locked&&forecast?'<small class="'+(status?'negative':'')+'">'+forecast+'</small>':'')+'</span><b class="bd-partprice">'+(i>2&&price>0?'+':'')+(price?money(price):'Base')+'</b>','bd-option '+(current?'installed':''),locked,'aria-pressed="'+current+'"')
    }).join('')
  }
  function insight(s,desk,info){
    const m=info.bench,problem=m.issues[0]
    const client=desk.client
    let guidance=''
    if(client!=null){
      const o=Pilots.inspect(s,s.draft,client,m)
      const next=o.checks.find(item=>!item[2])
      const shortcut=o.prior||!next?'letter:'+client:'socket:'+next[0]
      const text=o.prior?Pilots.status(s,o.prior):next?next[1]:o.signed?'Ready to sign':'Plan the preview'
      guidance=button(shortcut,txt(o.buyer.name)+' · '+txt(text)+L('right',13),'bd-guidance')
    }
    const status=problem?button('socket:'+problem.slot,txt(problem.msg)+L('right',15),'bd-tray-error'):
      '<div class="bd-match"><b>'+txt(m.niche)+' · '+m.specialty+'% fit</b><span>'+info.ordinary.toLocaleString('en-US')+' dealer orders · '+info.direct.toLocaleString('en-US')+' direct</span></div>'
    return '<div class="bd-insight" aria-live="polite"><div class="bd-sample"><canvas width="224" height="158" data-id="draft" role="img" aria-label="Current hardware"></canvas>'+status+'</div>'+guidance+'</div>'
  }
  function boardNote(p,info){
    const focus={pc:'computation',console:'graphics',phone:'connectivity',wearable:'ergonomics',neural:'computation and ergonomics'}
    const e=info.effect
    return '<p class="bd-advice">Buyers here favor '+focus[p.type]+'. '+(info.compatible?'Your speed trial scores <b>'+e.trial+'</b> against a target of <b>'+e.target+'</b>.':'Fix the conflicts before presenting at the show.')+'</p>'
  }
  function view(s,desk){
    const {selected,initial,undo,redo}=desk
    const p=s.draft, info=S.info(s,p), m=info.bench, old=S.info(s,initial)
    const problems=m.issues.map(v=>v.slot),index=E.sockets.indexOf(selected)
    const board=globalThis.BoardArt?.render({spec:{...p,board:E.board(p)},selected,year:S.year(s),issues:problems,metrics:m})||''
    const locked=s.products[0]?.turn===s.turn
    const chipList=E.sockets.map((k,i)=>button('socket:'+k,I(artwork[i],27)+'<span><small>'+E.labels[i]+'</small><b>'+label(s,p,k)+'</b></span>','bd-slot '+(k===selected?'selected ':'')+(problems.includes(k)?'fail':''),false,'aria-pressed="'+(k===selected)+'"')).join('')
    const diagnosis=m.issues.map(issue=>button('socket:'+issue.slot,txt(issue.msg)+L('right',14),'bd-alert')).join('')
    return '<div class="desk"><div class="bd-head"><div class="bd-head-title">'+button('backdesk',L('left',17)+' Workshop','secondary')+'<div><div class="eyebrow">Design desk · '+S.types[p.type][0]+'</div><h1>'+txt(p.name)+'</h1></div></div><div class="bd-buttons">'+button('letters',I('note',18)+'Buyer requests','secondary mail-open')+button('compare','Compare','secondary')+button('undo','Undo','secondary',!undo.length)+button('redo','Redo','secondary',!redo.length)+button('revert','Revert','secondary',!undo.length)+'</div></div>'+
      '<div class="bd-layout"><div class="bd-left"><section class="panel bd-board">'+
        (board?'<div class="board-graphic">'+board+'</div>':'')+
        '<div class="bd-slots">'+chipList+'</div>'+
        '<div class="bd-meters">'+capacity('Power',m.watts,m.limit)+capacity('Heat',m.heat,m.cooling)+'</div>'+
        (diagnosis?'<div class="bd-errors">'+diagnosis+button('fixboard','Fit compatible parts '+L('arrow',17),'secondary')+'</div>':'')+
      '</section><section class="panel bd-result"><div class="paneltitle"><h2>Benchmarks</h2>'+(globalThis.Instrument?button('instrument','Run diagnostics '+L('right',16),'link',false,'title="Run diagnostics (B)"'):'')+'</div>'+bench(m,old.bench)+boardNote(p,info)+
        '<div class="bd-niche"><span>'+I('star',21)+'<b>'+txt(m.niche)+'</b></span><strong>'+m.specialty+' / 100 fit</strong></div></section>'+BuyerMail.dock(s,desk)+'</div>'+
      '<section class="panel bd-tray"><div class="bd-tray-head"><div><div class="eyebrow">Socket '+(index+1)+' of 6</div><h2>'+E.labels[index]+'</h2></div>'+button('topboard',L('left',14)+' Board','link bd-to-board')+I(artwork[index],38)+'</div>'+insight(s,desk,info)+
        '<div class="bd-choices">'+choiceList(s,p,selected,m)+'</div>'+
        '<div class="bd-economy"><div><span>Unit cost</span><strong>'+money(info.cost)+diff(info.cost,old.cost,true)+'</strong></div><div><span>Retail price</span>'+button('setprice:d',money(p.price)+L('edit',15),'link')+'</div><div><span>Forecast</span><strong>'+(info.compatible?info.demand+' / Q'+diff(info.demand,old.demand):'Blocked')+'</strong></div></div>'+
        button(!info.compatible?'fixboard':locked?'backdesk':'build',!info.compatible?'Review repairs':locked?'Apply & return':'Build & launch '+L('arrow',18),'primary full')+'</section></div></div>'
  }
  globalThis.Desk={view,clone,label,choice,bench}
})()

'use strict'
const Inspector=(()=>{
  function figure(n){return '<b class="'+(n>0?'plus':n<0?'minus':'')+'">'+sign(n)+'</b>'}
  function line(label,amount,action){
    const row='<span>'+label+'</span>'+figure(amount)
    return action?btn(action,row,'bill-row jump'):'<div class="bill-row">'+row+'</div>'
  }
  function stock(key){
    const {balance,rows}=budget(s)
    const available=s.stock[key],net=balance[key],end=clamp(available+net,0,key==='spirit'?100:99)
    const breakdown=rows[key].map(row=>line(row.label,row.amount,row.car?'output:'+row.car:null)).join('')
    const warning=key==='spirit'?
      (end<=0?'The journey ends on this watch.':end<30?'Below 30 spirit, every staffed car loses 1 output.':''):
      (available+net<0?'This shortage costs 12 spirit.':end===0&&net<0?'This watch uses the last of the reserve.':'')
    const summary='<div class="supply-count">'+pic(key,42)+'<strong>'+available+'</strong><span>now</span><em>→</em><strong>'+end+'</strong><span>after travel</span></div>'
    const ledger='<div class="bill">'+(breakdown||'<p>No changes forecast.</p>')+'<div class="bill-row total"><b>Net per watch</b>'+figure(net)+'</div></div>'
    const ration=key==='food'&&!s.ending?choice('ration',s.flags.rations?'End rationing':'Ration food','Save 2 food per watch at a cost of 2 spirit.'):''
    const foot=s.event?'<p class="fine">Projected before the pending decision. Its outcome can change your supplies.</p>':''
    const terminal=s.ending||s.step>=12
    modal(terminal?'Journey stores':'Supply forecast · Watch '+(s.step+1),stockNames[key],
      (terminal?'<div class="supply-count">'+pic(key,42)+'<strong>'+available+'</strong><span>remaining</span></div>':summary+ledger+foot+
        (warning?'<p class="warning">'+warning+'</p>':'')+ration)+choice('close','Back to the train'))
  }
  function car(id){
    const {parts,total}=production(s,id),k=types[id].product
    const passive=id==='infirmary'||id==='winch'
    const conditionText=condition(s,id)<=50?'Repair for 2 scrap to recover 2 output.':'Carriages lose 10% condition on each staffed watch.'
    const staffNote=passive?'<p class="fine">Staff this carriage on the last watch before a station to secure its rescue bonus.</p>':''
    const details=parts.length?parts.map(([label,amount])=>line(label,amount)).join(''):'<p>Assign a crew member to begin production.</p>'
    modal('Production · '+condition(s,id)+'% condition',types[id].name,
      '<p>'+types[id].detail+'</p><div class="bill">'+details+
      '<div class="bill-row total"><b>'+stockNames[k]+' per watch</b>'+figure(total)+'</div></div>'+staffNote+
      '<p class="fine">'+conditionText+' Each upgrade adds 2 output while staffed.</p>'+
      choice('car:'+id,'Inspect '+types[id].name)+choice('stock:'+k,'View '+k+' forecast'))
  }
  function delta(i,car,j){
    const copy={...s,crew:s.crew.map(p=>({...p}))}
    if(j===undefined)assign(copy,i,car)
    else swap(copy,i,j)
    const start=forecast(s),end=forecast(copy)
    const diff=Object.fromEntries(stores.filter(k=>start[k]!==end[k]).map(k=>[k,end[k]-start[k]]))
    const result=price(diff)||'No output change'
    const rest=car==='berth'?' · Rest 3 fatigue':''
    return result+rest
  }
  return {stock,car,delta}
})()

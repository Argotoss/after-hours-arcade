(() => {
  'use strict';
  const C=Caravan;
  const {towns,goods,seasons,capacity,months,goal,sum,gold,season,links}=C;
  const $=id=>document.getElementById(id);
  const name=id=>towns[id].name;
  const commodity=i=>goods[i].toLowerCase();
  const signed=n=>n>0?'+'+gold(n):n<0?'−'+gold(-n):'0';
  const amount=n=>gold(n)+' gold';
  const modal=$('dialog');
  const monthName=t=>seasons[season(t)]+' · Month '+(t+1);
  let state=C.create(),motion=null,report='';
  const last=()=>state.turn===months-1;
  const prices=()=>state.quotes[state.turn][state.here];
  const stalls=()=>state.stock[state.turn][state.here];
  const next=()=>state.quotes[state.turn+1][state.to];
  const load=()=>sum(state.held);
  const icon=Art.icon;
  const speak=s=>{$('live').textContent=s};
  const stories={
    'First bloom':'Bellora’s hills turn green. Across the bay, Talis opens its granaries to clear room for seed.',
    'The rose banquet':'The guilds lay tables the length of the square. A red from the west will fetch a fine price.',
    'Guild wedding':'Two trading houses tie the knot. The clothiers are buying silk by the bolt.',
    'Glassmakers’ week':'The furnaces have run all night. Even the apprentices have glass to sell.',
    'The fleet returns':'The first ships make port with holds full of pepper and saffron.',
    'Midsummer feast':'Every inn has guests sleeping in the yard. The bakers need grain.',
    'New vintages':'Fresh casks roll down from the vineyards. Last year’s wine goes cheap.',
    'Festival of lamps':'The lamplighters plan a thousand lights along the walls. Glass is scarce.',
    'Coronation':'The old banners come down. The court has ordered a sea of silk.',
    'The winter court':'The palace kitchens will pay dearly for cinnamon and cloves.',
    'The wool convoy':'The wool merchants bring cheap silk tucked among their fleeces.',
    'The last ball':'One last dance before the gates close. The cellars are running dry.'
  };
  function eventTitle(event) {
    return event[0]+' in '+name(event[1]);
  }
  function deltaText(event) {
    return goods[event[2]]+' '+signed(event[3])+' gold';
  }
  function orderText(k) {
    const o=state.contracts[k];
    if(state.fulfilled.includes(k))return seasons[k]+' order filled · '+amount(o.pay)+' earned';
    if(state.turn>=(k+1)*3-1)return seasons[k]+' order closed · No delivery to '+name(o.city);
    return 'Bring '+o.qty+' '+commodity(o.good)+' to '+name(o.city)+' by month '+(k+1)*3+' for '+signed(o.pay)+' gold';
  }
  function setup() {
    document.querySelectorAll('[data-art]').forEach(n=>n.innerHTML=icon(n.dataset.art));
    $('goal').textContent=gold(goal);
    $('goods').innerHTML=goods.map((item,i)=>`<tr>
      <th scope="row"><span class="item">${icon(item)}<span>${item}<small id="stock${i}"></small></span></span></th>
      <td id="price${i}"></td><td class="quote" id="future${i}"></td>
      <td><button class="adjust sell" data-act="sell" data-good="${i}" title="Sell ${item.toLowerCase()} (Shift + ${i+1})" aria-label="Sell one crate of ${item.toLowerCase()}">−</button></td>
      <td id="held${i}" class="held">0</td>
      <td><button class="adjust buy" data-act="buy" data-good="${i}" title="Buy ${item.toLowerCase()} (${i+1})" aria-label="Buy one crate of ${item.toLowerCase()}">+</button></td>
    </tr>`).join('');
    $('towns').innerHTML=towns.map((town,i)=>`<button data-act="city" data-town="${i}" class="town" style="left:${town.x/10}%;top:${town.y/7.5}%"><span>${town.name}</span></button>`).join('');
    Atlas.init();
    render();
  }
  function updateMap() {
    Atlas.paintMap(state);
    const nearby=links(state.here);
    for(const n of $('towns').children) {
      const i=+n.dataset.town;
      const current=i===state.here,selected=i===state.to,available=!last()&&nearby.includes(i);
      n.className='town '+(current?'home':selected?'chosen':available?'near':'far');
      n.setAttribute('aria-label',name(i)+(current?', current market. Read market report':selected?', selected destination':available?', choose destination':', view market and routes'));
      n.title=current?name(i)+' · Current market':available?'Travel to '+name(i)+' · Select road':'View '+name(i)+' market report';
      n.setAttribute('aria-pressed',String(selected));
    }
  }
  function bulletin() {
    const turn=state.turn,when=last()?turn:turn+1;
    const event=state.events[when],k=season(when);
    $('bulletin').innerHTML=`<div class="small">${last()?'This month':'Next month'} · ${when+1} of ${months}</div>
      <div class="headline">${eventTitle(event)} <span>${deltaText(event)}</span></div>
      <div class="order">${last()?(state.fulfilled.includes(k)?orderText(k):'The trade year ends here. Settle your accounts at local prices.'):orderText(k)}</div>`;
  }
  function render() {
    const k=season(state.turn);
    $('seasonIcon').innerHTML=icon(seasons[k]);
    $('season').textContent=seasons[k];
    $('month').innerHTML='Month '+(state.turn+1)+' <small>/ '+months+'</small>';
    $('seal').innerHTML=Art.seal(towns[state.here]);
    $('locationLabel').textContent=last()?'Final market':'Current market';
    $('market').textContent=name(state.here);
    $('journey').hidden=last();
    $('settle').hidden=!last();
    if(!last()) {
      $('destination').innerHTML=links(state.here).map(id=>'<option value="'+id+'">'+name(id)+'</option>').join('');
      $('destination').value=String(state.to);
    }
    bulletin();
    updateMap();
    ledger();
  }
  function advice() {
    if(state.settled) return 'The books are closed. Your caravan finished with '+amount(state.money)+'.';
    if(last()) return (report?report+' ':'')+'Settle to sell your remaining crates here.';
    if(report)return report;
    if(state.planned!==null)return 'Bound for '+name(state.planned)+' via '+name(state.to)+'. The second road will be selected on arrival.';
    const o=C.orderDue(state);
    if(o)return 'Guild order · Arrive with '+o.qty+' '+commodity(o.good)+' for an extra '+amount(o.pay)+'. The guild buys those crates on arrival.';
    const a=prices(),b=next();
    const best=b.map((n,i)=>n-a[i]).reduce((idx,d,i)=>d>b[idx]-a[idx]?i:idx,0);
    if(state.turn===0&&load()===0) return 'Buy '+commodity(best)+' here and sell it in '+name(state.to)+' next month. Reach '+amount(goal)+' in twelve months.';
    if(load()===0) return towns[state.here].trade+' · '+(b[best]>a[best]?goods[best]+' earns '+amount(b[best]-a[best])+' a crate on this road.':'Try another market for a better price.');
    const hereEvent=state.events[state.turn];
    if(hereEvent[1]===state.here)return hereEvent[0]+' · '+stories[hereEvent[0]];
    return C.climate[season(state.turn)].text+' All prices are per crate.';
  }
  function ledger() {
    const count=load(),a=prices(),b=last()?a:next();
    $('purse').textContent=gold(state.money);
    $('load').innerHTML=count+' <small>/ '+capacity+'</small>';
    $('advice').textContent=advice();
    $('destPrice').textContent=last()?'Total':name(state.to);
    $('destPrice').title=last()?'Value of your holdings':'Sale price next month in '+name(state.to);
    goods.forEach((g,i)=>{
      const held=state.held[i],change=b[i]-a[i];
      $('held'+i).textContent=held;
      $('stock'+i).textContent=last()?'':stalls()[i]?stalls()[i]+' left':'Sold out';
      $('held'+i).classList.toggle('empty',!held);
      $('price'+i).textContent=a[i];
      const q=$('future'+i);
      q.className='quote '+(last()?'':change>0?'higher':change<0?'lower':'');
      q.innerHTML=last()?gold(held*a[i]):b[i]+'<span aria-hidden="true">'+(change>0?'↗':change<0?'↘':'–')+'</span>';
      q.title=last()?amount(held*a[i]):signed(change)+' gold per crate';
      const row=$('goods').children[i];
      row.classList.toggle('loaded',held>0);
      row.querySelector('.sell').disabled=state.settled||held===0;
      row.querySelector('.buy').disabled=last()||!stalls()[i]||count>=capacity||state.money<a[i];
    });
    $('unload').disabled=!count||state.settled;
    $('valuation').innerHTML=icon('coin')+'Cargo value <b>'+gold(C.value(state)-state.money)+'</b>';
    if(last()){
      $('settle').innerHTML=`<div class="small">Year-end fortune</div>
      <div class="total">${amount(C.value(state))}</div>
      <p>${C.value(state)>=goal?'The guild charter is yours.':'Your charter called for '+amount(goal)+'.'}</p>
      <button class="primary" data-act="${state.settled?'results':'settle'}">${state.settled?'View results':'Settle accounts'} ${icon('arrow')}</button>`;
      return;
    }
    const {fee,risk}=C.fare(state),safe=state.escorted,afford=state.money>=fee;
    $('fee').textContent=amount(fee);
    $('safe').setAttribute('aria-pressed',String(safe));
    $('risk').setAttribute('aria-pressed',String(!safe));
    const o=C.orderDue(state);
    const bonus=o&&state.held[o.good]>=o.qty?o.pay:0;
    const gain=C.value(state,state.to,state.turn+1)-C.value(state)+bonus-(safe?fee:0);
    const protection=safe?'No theft':count?risk+'% risk of losing one crate':'No cargo at risk';
    const note=$('routeNote');
    note.classList.toggle('warning',safe&&!afford);
    note.textContent=safe&&!afford?'Short by '+amount(fee-state.money)+'. Sell a crate or go alone.':
      protection+' · '+(count?'Forecast '+signed(gain)+' gold':safe?'Fare '+amount(fee):'Free passage')+(bonus?' with bonus':'');
    $('travel').innerHTML='Travel to '+name(state.to)+' '+icon('arrow');
    $('travel').disabled=safe&&!afford;
    $('travel').title='Travel one month (T)';
  }
  function changeGood(i,amount) {
    if(!C.trade(state,i,amount)){
      if(state.settled||last()&&amount>0)return;
      speak(amount<0?'No '+commodity(i)+' to sell.':!stalls()[i]?'That stall is sold out.':load()===capacity?'Your caravan is full.':'You need more gold.');
      return;
    }
    report='';
    ledger();
    speak((amount>0?'Bought ':'Sold ')+commodity(i)+'. '+state.held[i]+' held. '+gold(state.money)+' gold left. '+(last()?'':$('routeNote').textContent));
  }
  function unload() {
    const count=load();
    if(!count||state.settled)return;
    const revenue=C.value(state)-state.money;
    state.held.forEach((n,i)=>{stalls()[i]+=n});
    state.money+=revenue;
    state.held.fill(0);
    const descriptions=['The cellars are open for business.','The pass is clear for now.','The looms are already humming.','Pepper scents the air.','The pearl fleet is in port.','Millers queue at the weighbridge.','The guild gates stand open.'];
    report='Sold '+count+' '+(count===1?'crate':'crates')+' for '+amount(revenue)+'. '+(last()?'':descriptions[state.here]);
    ledger();speak(report);
  }
  function pick(id,via=null) {
    if(!C.choose(state,id,via))return;
    if(modal.open)modal.close();
    if(via!==null)report='';
    $('destination').value=String(id);
    updateMap();ledger();
    speak(name(id)+' selected. '+$('routeNote').textContent+'. '+advice());
  }
  function option(safe) {
    if(last())return;
    state.escorted=safe;
    ledger();
    speak((safe?'Escorted. ':'Traveling alone. ')+$('routeNote').textContent);
  }
  function depart() {
    if(last()||motion||state.settled)return;
    if(state.escorted&&state.money<C.fare(state).fee){speak($('routeNote').textContent);return}
    const route=C.road(state.here,state.to);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){arrive();return}
    const rider=document.createElement('span');
    rider.className='rider';rider.innerHTML=icon('camel');
    $('map').append(rider);
    const backwards=route[0]!==state.here;
    const facing=towns[state.to].x<towns[state.here].x?-1:1;
    motion={rider,route,backwards,facing,elapsed:0,time:null};
    document.body.classList.add('enroute');
    $('travel').textContent='On the road…';
    proceed();
  }
  function proceed(time) {
    if(!motion||document.hidden)return;
    const m=motion;
    if(m.time!=null&&time!==undefined)m.elapsed+=Math.min(90,time-m.time);
    m.time=time??null;
    const t=Math.min(1,m.elapsed/780);
    const eased=t*t*(3-2*t);
    const [x,y]=Atlas.at(m.route,m.backwards?1-eased:eased);
    Object.assign(m.rider.style,{left:x/10+'%',top:y/7.5+'%',transform:'translate(-50%, -90%) scaleX('+m.facing+')'});
    if(t<1)m.frame=requestAnimationFrame(proceed);
    else {m.rider.remove();motion=null;document.body.classList.remove('enroute');arrive()}
  }
  function arrive() {
    const record=C.travel(state);
    if(!record)return;
    const what=record.lost!==null?'Bandits took one crate of '+commodity(record.lost)+'.':
      record.load===0?'Traveled empty.':record.fee?'Your escort delivered every crate.':'You passed safely.';
    const reward=record.bonus?' Guild paid '+signed(record.bonus)+' for '+record.delivered+'.':'';
    report=what+reward+' Net '+signed(record.change)+' gold.';
    render();
    speak('Arrived in '+name(state.here)+'. '+monthName(state.turn)+'. '+advice());
    if(last()) $('settle').querySelector('button').focus({preventScroll:true});
  }
  document.addEventListener('visibilitychange',()=>{
    if(!motion)return;
    cancelAnimationFrame(motion.frame);motion.time=null;
    if(!document.hidden)proceed();
  });
  function dialog(kind,kicker,title,html) {
    modal.dataset.page=kind;
    $('content').innerHTML='<div class="small">'+kicker+'</div><h2 id="heading" tabindex="-1">'+title+'</h2>'+html;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    $('heading').focus({preventScroll:true});
  }
  function guide() {
    dialog('guide','The merchant’s charter','How to play',`
      <p class="lead">Start with 120 gold in Bellora. Finish month twelve with ${amount(goal)} to earn a trading charter.</p>
      <ol class="steps">
        <li><b>Read the road.</b> Choose a city on the map or in Next stop. Each trip takes one month. Distant markets show routes through a neighboring city.</li>
        <li><b>Trade by the crate.</b> Here is the local price to buy or sell. The next column shows exactly what your destination will pay on arrival. Use + to buy and − to sell. Each stall shows its remaining stock. You can carry eight crates.</li>
        <li><b>Choose protection.</b> An escort guarantees delivery. Go alone for free and thieves may take one random crate. The forecast assumes a safe arrival and includes fees and eligible bonuses.</li>
        <li><b>Sell and repeat.</b> Gains include the value of goods still on your camels. Use Sell all to turn them into gold. Settle accounts in month twelve to sell any cargo left.</li>
      </ol>
      <p>The almanac lists fairs and guild orders. Bring the required cargo during that season. The guild buys the requested crates on arrival at market price and pays the bonus once. In winter, escorts cost 2 more gold and theft risk rises by 10 percentage points.</p>
      <h3>Keyboard</h3>
      <dl class="keys">
        <dt>Tab · Enter</dt><dd>Move and choose</dd>
        <dt>1 to 5</dt><dd>Buy goods in table order</dd>
        <dt>Shift + 1 to 5</dt><dd>Sell a crate</dd>
        <dt>← →</dt><dd>Change road</dd>
        <dt>E · T · S</dt><dd>Toggle escort, travel, sell all</dd>
        <dt>A · J</dt><dd>Almanac and journal</dd>
        <dt>? · Esc</dt><dd>Open guide and close pages</dd>
      </dl>
      <button class="primary" data-act="close">Back to market ${icon('arrow')}</button>`);
  }
  function tabs(active) {
    return '<div class="tabs">'+['Almanac','Journal'].map((t,i)=>'<button data-act="'+t.toLowerCase()+'" aria-pressed="'+(i===active)+'">'+t+'</button>').join('')+'</div>';
  }
  function almanac() {
    const k=season(state.turn);
    let list='';
    for(let i=k;i<seasons.length;i++){
      const contract=state.contracts[i];
      list+=`<section class="season"><h3>${icon(seasons[i])}${seasons[i]} <small>Months ${i*3+1}–${i*3+3}</small></h3>
        <p>${C.climate[i].text}${i===3?' Winter roads add 2 gold to escorts and 10 points to theft risk.':''}</p>
        <div class="contract"><b>${orderText(i)}</b><p>${contract.why}</p></div>`;
      for(let j=i*3;j<i*3+3;j++){
        const event=state.events[j];
        list+=`<div class="fair ${j===state.turn?'now':j<state.turn?'past':''}">
          <span>${j+1}</span><div><b>${eventTitle(event)}</b><em>${deltaText(event)}</em><p>${stories[event[0]]}</p></div>
        </div>`;
      }
      list+='</section>';
    }
    dialog('almanac',monthName(state.turn),'The trade year',tabs(0)+
      '<p>Forecast prices include fairs and seasonal changes. Orders sell the requested crates on arrival and pay a bonus once per season.</p>'+list);
  }
  function journal() {
    const entries=[...state.log].reverse().map(r=>{
      const road=r.fee?'Escort cost '+amount(r.fee):r.lost!==null?'Lost one '+commodity(r.lost)+' crate':'Safe passage';
      return `<div class="fair"><span>${r.turn+1}</span><div><b>${name(r.from)} to ${name(r.to)}</b>
        <em>${signed(r.change)} gold</em><p>${road}${r.bonus?' · '+r.delivered+' delivered for '+signed(r.bonus)+' gold':''}</p></div></div>`;
    }).join('');
    dialog('journal',monthName(state.turn),'Travel journal',tabs(1)+`
      <p class="lead">Your purse and cargo are worth ${amount(C.value(state))} toward the ${gold(goal)} gold charter.</p>
      <p>Changes include the local value of cargo, any escort fees, thefts and order bonuses.</p>
      <div class="contract">${summary()}</div>${entries||'<p>Your first road awaits. Try taking Bellora’s wine to the rose banquet in Meridia.</p>'}`);
  }
  function summary() {
    return `<dl class="keys"><dt>Markets visited</dt><dd>${new Set([0,...state.log.map(r=>r.to)]).size} of ${towns.length}</dd>
      <dt>Orders filled</dt><dd>${state.fulfilled.length} of 4</dd><dt>Escort fees</dt><dd>${amount(state.fees)}</dd>
      <dt>Crates stolen</dt><dd>${state.losses}</dd></dl>`;
  }
  function city(id) {
    if(!last()&&links(state.here).includes(id)){pick(id);return}
    const here=id===state.here,arrival=here?state.turn:state.turn+2;
    const canReach=!here&&arrival<months;
    const when=canReach?arrival:state.turn;
    const prices=state.quotes[when][id];
    const via=canReach?links(state.here).filter(i=>links(id).includes(i)):[];
    const event=state.events[when];
    const info=here?'Your caravan is here.':canReach?'Two months away. Choose an intermediate stop and the second road will be marked on arrival.':'There is too little time left to reach this market.';
    dialog('city',towns[id].trade,name(id),`<p class="lead">${info}</p>
      <h3>Prices in month ${when+1}</h3>
      <div class="reportPrices">${goods.map((g,i)=>'<div>'+icon(g)+g+'<b>'+prices[i]+'</b></div>').join('')}</div>
      <p>${event[1]===id?eventTitle(event)+' · '+deltaText(event)+'. ':''}${C.climate[season(when)].text}</p>
      ${via.map(i=>'<button class="primary" data-act="via" data-town="'+i+'" data-final="'+id+'">Go via '+name(i)+' '+icon('arrow')+'</button>').join('')}
      <button class="secondary" data-act="close">Back to market</button>`);
  }
  function restart() {
    dialog('restart','A new charter','Restart the year?',`
      <p class="lead">Your current journey will be lost. Replay these markets or begin a different year with new prices, fairs and guild orders.</p>
      <button class="primary" data-act="replay">Replay this year</button>
      <button class="secondary" data-act="new">Start a different year</button>
      <button class="secondary" data-act="close">Keep playing</button>`);
  }
  function results() {
    const total=state.money, won=total>=goal;
    const title=total>=1800?'Master of the sea':won?'Charter earned':'A year on the road';
    const tale=won?'The harbor bells ring as the guild seals your charter. Next spring, caravans will travel under your flag.':
      'The guild asks for '+amount(goal-total)+' more. The road is still yours when the spring markets open again.';
    const suggestion=state.losses>1?'An escort can protect high-value cargo when a deadline is close.':
      state.fulfilled.length<4?'Visit the guild’s markets with a full order for extra gold.':'Compare the distant markets before taking the first road.';
    dialog('results','Year’s end · '+name(state.here),title,`
      <div class="fortune">${icon('coin')}${amount(total)}</div><p class="lead">${tale}</p>${summary()}
      <p>${suggestion}</p>
      <button class="primary" data-act="new">Start a different year ${icon('arrow')}</button>
      <button class="secondary" data-act="replay">Replay this year</button>
      <button class="secondary" data-act="journal">Read the journal</button>`);
  }
  function reset(newYear) {
    state=C.create(newYear?state.seed+1:state.seed);
    report='';modal.close();render();
    $('goods').querySelector('.buy').focus({preventScroll:true});
    window.scrollTo(0,0);
    speak('A new caravan in Bellora. '+advice());
  }
  const actions={
    guide,almanac,journal,restart,unload,results,
    close:()=>modal.close(),new:()=>reset(true),replay:()=>reset(false),
    escort:()=>option(true),risk:()=>option(false),travel:depart,
    buy:n=>changeGood(+n.dataset.good,1),sell:n=>changeGood(+n.dataset.good,-1),
    city:n=>city(+n.dataset.town),via:n=>pick(+n.dataset.town,+n.dataset.final),
    settle:()=>{if(C.settle(state)){report='';ledger();results()}}
  };
  document.addEventListener('click',e=>{
    const n=e.target.closest('button[data-act]');
    if(n&&!motion&&!n.disabled) actions[n.dataset.act]?.(n);
    if(e.target===modal) {
      const r=modal.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
    }
  });
  $('destination').addEventListener('change',e=>{if(!motion)pick(+e.target.value)});
  document.addEventListener('keydown',e=>{
    if(modal.open||motion||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
    if(e.target.tagName==='SELECT')return;
    let act;
    const digit=/^(?:Digit|Numpad)([1-5])$/.exec(e.code);
    if(digit)act=()=>changeGood(+digit[1]-1,e.shiftKey?-1:1);
    else if(!last()&&['ArrowLeft','ArrowRight'].includes(e.key)) {
      const adjacent=links(state.here);
      act=()=>pick(adjacent[(adjacent.indexOf(state.to)+(e.key==='ArrowRight'?1:-1)+adjacent.length)%adjacent.length]);
    } else act=({'?':guide,h:guide,a:almanac,j:journal,t:depart,e:()=>option(!state.escorted),s:unload})[e.key.toLowerCase()];
    if(act){e.preventDefault();if(!e.repeat||digit)act()}
  });
  setup();
})();

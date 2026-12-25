/* The chart and ship's desk are two views of the same voyage orders. */
(() => {
  'use strict';
  const G=window.Sea, M=window.Monsoon, {ports:P,captains:C,goods:W}=G, {icon:I,token:T}=window.Ink;
  const $=id=>document.getElementById(id);
  const esc=t=>String(t??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
  const label=(n,unit)=>n+' '+(n===1?unit:unit==='delivery'?'deliveries':unit+'s');
  const signed=n=>n>0?'+'+n:String(n).replace('-','−');
  const num=n=>n.toLocaleString('en-US');
  const slot='salt-and-silk:the-sable-sea:v1';
  let canSave=true, uid=0;
  function recover(){
    try{
      const data=JSON.parse(localStorage.getItem(slot));
      if(data?.version===1 && data.ships?.length && data.turn>=1 && data.turn<=G.maxTurn &&
        data.ships.every(v=>C[v.id]&&P[v.port]&&Array.isArray(v.cargo)))return data;
    }catch{canSave=false;}
    return G.create();
  }
  let s=recover();
  function save(){
    try{localStorage.setItem(slot,JSON.stringify(s));canSave=true;}
    catch{canSave=false;}
  }
  let active=s.ships[0].id,tab='sail',to='',jobID='',mode='steady',journal='day',zoom=1,panX=0,panY=0;
  let playing=false,audio,toastTimer,dialogMode='',lastFocus=null,skipClick=false;
  const ship=()=>s.ships.find(v=>v.id===active)||s.ships[0];
  const jobs=()=>G.contracts(s,ship().port);
  const chosen=()=>jobs().find(j=>j.id===jobID);
  const passage=()=>ship().voyage||G.route(s,ship(),to,mode);
  const free=v=>C[v.id].cap-v.cargo.length-(v.voyage?.job?.size||0);
  const unique=()=>'ss'+(++uid);
  const boat=(type)=>window.SilkFleet?.ship(type,unique())||I('sail',60);
  const portrait=id=>window.SilkArt?.portrait(id,unique())||I('anchor',55);
  const cargo=id=>window.SilkArt?.cargo(id,unique())||I(id==='letter'?'mail':'box',42);
  const cash=n=>`<span class="cash">${T('coin',20)}${num(n)}</span>`;
  const button=(act,body,cls='',attrs='')=>`<button type="button" class="${cls}" data-act="${act}" ${attrs}>${body}</button>`;
  const disable=(cond,why='')=>cond?'disabled title="'+esc(why)+'"':'';
  const tip=t=>'title="'+esc(t)+'" aria-label="'+esc(t)+'"';
  const sym=(act,icon,name,cls='',n=20)=>button(act,I(icon,n),'symbol '+cls,tip(name));
  const title=(name,after='')=>`<div class="section-title"><h3>${name}</h3><span></span>${after}</div>`;
  const term=n=>G.season(n)+', 1487';
  const effectsText=e=>{
    const bits=[];
    if(e?.gold)bits.push(signed(e.gold)+' ducats');
    if(e?.renown)bits.push(signed(e.renown)+' renown');
    if(e?.intel)bits.push(signed(e.intel)+' intel');
    for(const [id,n] of Object.entries(e?.favor||{}))if(n)bits.push(signed(n)+' '+P[id].name+' favor');
    return bits.join(' · ');
  };
  function choose(job,destination){
    const v=ship();
    jobID=job?.id||''; to=v.voyage?.to||job?.to||destination||G.links(v.port)[0]; mode='steady';
  }
  function defaultOrder(){
    const v=ship(), board=jobs();
    choose(board.find(j=>j.size<=free(v)&&s.turn+G.route(s,v,j.to).duration-1<=G.maxTurn),board[0]?.to);
  }
  function toast(message){
    clearTimeout(toastTimer);
    $('toast').textContent=message;$('toast').classList.add('show');
    toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3700);
  }
  function chime(kind='select'){
    if(!playing||!audio)return;
    const tones=({select:[523.25],sail:[293.66,440,587.33],bell:[392,493.88,587.33,784],coin:[880,1174.66],win:[293.66,369.99,440,587.33,739.99,880]})[kind];
    tones.forEach((f,i)=>{
      const o=audio.createOscillator(),a=audio.createGain(),time=audio.currentTime+i*.095;
      o.type=kind==='sail'?'triangle':'sine';o.frequency.value=f;
      a.gain.setValueAtTime(.0001,time);a.gain.exponentialRampToValueAtTime(.05,time+.015);
      a.gain.exponentialRampToValueAtTime(.0001,time+(kind==='select'?.14:.72));
      o.connect(a);a.connect(audio.destination);o.start(time);o.stop(time+.8);
    });
  }
  async function toggleSound(){
    try{
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
      if(playing){playing=false;await audio.suspend();}
      else{await audio.resume();playing=true;chime('sail');}
      drawHeader();toast(playing?'Sound on':'Sound off');
    }catch{toast('This browser does not support ship bells.');}
  }
  function drawHeader(){
    const stat=(act,id,amount,name,hint)=>button(act,`${T(id)}<span><small>${name}</small><b>${amount}</b></span>`,'stat',tip(hint));
    $('masthead').innerHTML=`<div class="brand"><img src="seal.svg" alt=""><h1>Salt <i>&amp;</i> Silk</h1></div>
      <div class="resources">
        ${stat('tab:market','coin',num(s.gold),'Ducats','Treasury · Open the market')}
        ${stat('goals','seal',s.renown,'Renown','Renown · View election progress')}
        ${stat('weather','eye',s.intel,'Intel','Intelligence · View sea report')}
      </div>
      ${button('goals',`${T('hour',30)}<span><b>${term(s.turn)}</b><small>Turn ${s.turn} <i>/</i> ${G.maxTurn}</small></span>`,'date',tip('Election after turn 18 · View your goals'))}
      <div class="utilities">${sym('audio',playing?'sound':'mute',playing?'Turn sound off':'Turn sound on')}${sym('guide','help','How to play')}${sym('settings','settings','Save and settings')}</div>`;
  }
  const pos=(x,y)=>`left:${x/10}%;top:${y/7.6}%`;
  const mark=(x,y,inside,cls,act,hint)=>`<button type="button" style="${pos(x,y)}" class="on-map ${cls}" data-act="${act}" ${tip(hint)}>${inside}</button>`;
  function pathD(index){
    const [a,b]=G.lanes[index],p=P[a],q=P[b],mid=G.point(index,.5);
    const cx=2*mid[0]-(p.x+q.x)/2,cy=2*mid[1]-(p.y+q.y)/2;
    return `M${p.x} ${p.y}Q${cx} ${cy} ${q.x} ${q.y}`;
  }
  function drawMap(){
    const v=ship(),r=passage(),storms=G.winds(s);
    const selected=r?.current?[M.path(r.current)]:r?r.path.slice(1).map((p,i)=>pathD(G.lane(r.path[i],p))):[];
    const phase=M.phase(s.turn),weather=M.phases[phase];
    const flows=M.currents(s.turn).map(c=>({d:M.path(c),name:c.name,reverse:c.reverse,active:!v.voyage&&(v.port===c.a||v.port===c.b)}));
    const blue=v.voyage||M.route(s,v);
    const islands=Object.entries(P).map(([id,p])=>`<ellipse cx="${p.x}" cy="${p.y-6}" rx="76" ry="48" fill="black"/>`).join('');
    $('routes').innerHTML=`<defs><mask id="coasts"><rect width="1000" height="760" fill="white"/>${islands}</mask>
      <path id="sablename" d="M92 310Q222 352 251 464"/>
      <path id="veilename" d="M471 548 Q554 589 622 544"/></defs>
      <g mask="url(#coasts)">${G.lanes.map((_,i)=>`<path d="${pathD(i)}" class="lane ${storms.includes(i)?'bad':''}"/>`).join('')}
      ${flows.map(c=>`<g class="ms-current ${c.active?'local':''} ${c.reverse?'reverse':''}">
        <path class="ms-water" d="${c.d}"/><path class="ms-hit" data-flow="${c.active?'monsoon':'malmanac'}" d="${c.d}"><title>${c.name} · ${c.active?'Review sailing orders':'See the tide table'}</title></path></g>`).join('')}
      ${window.MonsoonCurrents(phase,flows)}
      ${selected.map(d=>`<path d="${d}" class="underway"/><path d="${d}" class="course"/>`).join('')}</g>
      <g class="sea-words"><text><textPath href="#sablename" startOffset="50%" text-anchor="middle">SABLE SEA</textPath></text>
      <text class="minor"><textPath href="#veilename" startOffset="50%" text-anchor="middle">MIRROR BAY</textPath></text></g>`;
    let items=storms.map(i=>{
      const [x,y]=G.point(i,.50);
      return mark(x,y,Ink.storm,'squall','weather','Storm between '+P[G.lanes[i][0]].name+' and '+P[G.lanes[i][1]].name);
    }).join('');
    items+=G.ids.map(id=>{
      const p=P[id],home=!v.voyage&&id===v.port,target=id===r?.to;
      const text=`<span class="town-hit"></span><span class="placard">${home?I('anchor',16):target?I('flag',15):''}${p.name}${s.favor[id]>=3?'<i>✦</i>':''}</span>`;
      return mark(p.x,p.y+56,text,'port '+(home?'home':target?'dest':''),'port:'+id,p.name+' · '+signed(s.favor[id])+' favor · Exports '+W[p.export].name);
    }).join('');
    const occupied={};
    const sorted=s.ships.slice().sort((a,b)=>Number(b.id===active)-Number(a.id===active));
    for(const f of sorted){
      const p=P[f.port],j=occupied[f.port]||0;
      let x=p.x+p.dx,y=p.y+p.dy;
      if(f.voyage){
        const a=f.voyage,k=a.path.length===3&&a.left<a.duration?1:0;
        if(a.current){
          [x,y]=M.position(a,.38);
        }else{
          const edge=G.lane(a.path[k],a.path[k+1]);
          const t=G.lanes[edge][0]===a.path[k]?0.38:0.62;
          [x,y]=G.point(edge,t);
        }
        y-=20;
      }else{
        occupied[f.port]=j+1;
        if(j){x=p.x+(j===1?-p.dx:0);y=p.y+(j===1?10:-73);}
      }
      items+=mark(x,y,`<span class="wave-shadow"></span><span class="ship-art">${boat(C[f.id].type)}</span>`,'vessel '+(f.id===active?'selected':''),'ship:'+f.id,C[f.id].ship+' · '+(f.voyage?'Bound for '+P[f.voyage.to].name:'At '+p.name));
    }
    const rivalP=P[s.rival];
    const rivalX=rivalP.x+(s.rival==='cinder'?82:s.rival==='bell'?-98:s.rival==='salt'?-94:s.rival==='rose'?-83:s.rival==='jade'?-99:-104);
    items+=mark(rivalX,rivalP.y+23,`<span class="ship-art">${boat('rival')}</span>`,'vessel rival','weather','Rival fleet at '+rivalP.name);
    if(s.discovery){
      const [x,y]=[[540,248],[821,474],[320,490],[341,109],[548,492]][[3,7,11,15,17].indexOf(s.turn)]||[537,241];
      items+=mark(x,y,I('star',28),'discovery','discovery','Explore '+s.discovery.title);
    }
    $('map-items').innerHTML=items;
    $('weather').innerHTML=button('weather',`<span class="wind-rose">${I('wind',24)}</span><span><b>${s.turn>14?'Winter gales':s.turn>9?'High swell':'Trade winds'}</b><small>${label(storms.length,'storm front')}</small></span>${I('right',13)}`,'weather-plate')
      +(s.discovery?button('discovery',I('star',17)+' Discovery','explore'):'')
      +(s.report?.length?button('report',I('book',16)+' Voyage report','report-link'):'');
    $('monsoon-entry').innerHTML=button('monsoon',I(weather.icon,21)+'<span><b>Monsoon</b><small>'+weather.name+'</small></span>'+I('right',13),'weather-plate',tip('Monsoon · '+weather.name+' · '+(v.voyage?'At sea':blue.current.name+' to '+P[blue.to].name)+' · M'));
    $('tools').innerHTML=sym('zoom:in','plus','Zoom in')+sym('zoom:out','minus','Zoom out')+(zoom!==1?sym('zoom:home','target','Reset chart'):'')+sym('goals','scales','Election goals');
    $('fleet').innerHTML=s.ships.map(f=>button('ship:'+f.id,`<span class="fleet-art">${boat(C[f.id].type)}</span><span><b>${C[f.id].ship}</b><small>${f.voyage?label(f.voyage.left,'turn')+' at sea':P[f.port].name}</small></span>`,'fleet-chip '+(active===f.id?'active':''),tip('Select '+C[f.id].ship))).join('')+
      (s.ships.length<3?sym('hire','plus','Hire a captain and ship','add-ship',22):'');
    $('fleet').dataset.count=s.ships.length;
    $('end-turn').innerHTML=button('next',I('hour',20)+'<span>'+(s.done?'Election':s.turn===18?'Call vote':'End turn')+'</span>'+I('arrow',20),'brass '+(s.ships.every(f=>f.voyage)?'ready':''),tip(s.done?'View election':'Advance one fortnight'));
    layoutChart();
  }
  function layoutChart(){
    const region=$('chart'),w=region.clientWidth,h=region.clientHeight;
    if(!w||!h)return;
    // Keep every harbour in reach at the initial zoom, including tall tablet windows.
    const mw=Math.min(w*1.08,Math.max(w,h*1.08))*zoom,mh=Math.min(h*1.06,Math.max(h,w*.655))*zoom;
    panX=G.clamp(panX,-(mw-w)/2,(mw-w)/2);
    panY=G.clamp(panY,-(mh-h)/2,(mh-h)/2);
    Object.assign($('map').style,{width:mw+'px',height:mh+'px',left:((w-mw)/2+panX)+'px',top:((h-mh)/2+panY)+'px'});
    $('map').style.setProperty('--map-w',mw+'px');
    $('chart').classList.toggle('zoomed',zoom>1);
  }
  function shipSummary(v){
    const c=C[v.id],cap=c.cap,used=cap-free(v);
    const hold=Array.from({length:cap},(_,i)=>`<i class="${i<used?'filled':''}"></i>`).join('');
    return `<section class="ship-summary">
      ${button('captain',`<span class="portrait">${portrait(v.id)}</span><span class="profile"><small>${I(v.voyage?'sail':'anchor',14)} ${v.voyage?'Bound for '+P[v.voyage.to].name:'Docked in '+P[v.port].name}</small><b>${c.ship}</b><span>Capt. ${c.name}</span></span>${I('right',19)}`,'captain',tip('Inspect '+c.ship+' and captain'))}
      <div class="gauges">
        ${button('repair',`${I('hull',17)}Hull <i class="hull-bar"><i style="width:${v.hull}%"></i></i><b>${v.hull}%</b>`,'gauge '+(v.hull<45?'warn':''),tip('Hull condition and repairs'))}
        ${button('tab:market',`${I('box',17)}Hold <span class="hold">${hold}</span><b>${used}/${cap}</b>`,'gauge',tip('Cargo hold and market'))}
      </div></section>`;
  }
  function card(j,v){
    const active=j.id===jobID,route=G.route(s,v,j.to),e=G.reward(s,v,j);
    return button('job:'+j.id,`<span class="cargo-art">${cargo(j.type)}</span>
      <span class="job-text"><b>${esc(j.name)}</b><span>${I('arrow',14)} ${P[j.to].name}</span></span>
      <span class="job-pay"><b>${T('coin',20)}+${e.gold}</b><span>${label(route.duration,'turn')}</span></span>
      ${active?'<span class="tick">'+I('check',12)+'</span>':''}`,
      'job '+(active?'active':''),`aria-pressed="${active}" title="${esc(j.desc)} · ${label(j.size,'slot')} · ${esc(effectsText(e))}"`);
  }
  function sailSheet(v){
    if(v.voyage){
      const a=v.voyage, c=C[v.id],next=s.ships.find(f=>!f.voyage);
      return shipSummary(v)+`<div class="voyage"><div class="at-sea">${boat(c.type)}</div>
        <small>${a.hit?'Sheltering from a storm':'Under sail'}</small><h2>${P[a.to].name}</h2>
        <p>${label(a.left,'turn')} until landfall · ${a.pact?esc(a.pact.name):a.job?a.job.name:'Independent passage'}</p>
        <div class="route-track">${a.path.map(k=>'<span>'+P[k].name+'</span>').join(I('arrow',16))}</div>
        ${a.current?button('monsoon',I('wind',16)+' '+esc(a.current.name)+' · '+(a.premium?'Insured':'Uninsured')+' '+I('right',13),'ms-link'):''}
        <p>${a.hit?'The crew will sail on the next tide.':a.mode==='safe'?'Your pilot has charted a safe passage.':a.risk+'% chance of a storm delay at departure.'+(a.current&&v.cargo.length?' '+a.raid+'% chance of a pirate raid.':'')}</p>
        </div><div class="order">${next?button('ship:'+next.id,'Select '+C[next.id].ship+I('arrow'),'primary'):button('next','End turn '+I('arrow'),'primary')}
        ${a.started===s.turn?button('recall','Recall ship to '+P[v.port].name,'text-link'):''}</div>`;
    }
    const job=chosen(),r=passage(),bad=G.blocker(s,v,r,job),e=G.reward(s,v,job);
    let extra=job?effectsText({...e,gold:0}).replace(' '+P[job.to].name+' favor',' favor'):'Trade your own cargo';
    return shipSummary(v)+`<div class="contracts">
      ${title('Contracts',button('independent','Free sail '+I('right',13),'plain-link '+(!job?'strong':''),tip('Choose a trading passage without a contract')))}
      <div class="cards">${jobs().map(j=>card(j,v)).join('')||'<p>The port has no more work this turn. Carry goods from the market or sail independently.</p>'}</div>
      ${job?button('jobinfo',`${I('box',15)} ${label(job.size,'slot')} <i>·</i> ${extra} ${I('info',15)}`,'job-info'):button('independent',I('compass',16)+' '+extra+' · Change port','job-info')}
    </div>
    <div class="order">
      ${button('navigation',`<span>${I('compass',18)}<b>${mode==='safe'?'Guided':mode==='fast'?'Press sail':'Standard'}</b>${I('down',13)}</span>
        <span class="risk ${r.risk>=30?'warn':''}">${I(r.risk>=30?'storm':'wind',17)} ${r.risk}% risk</span><span>${I('clock',15)} ${label(r.duration,'turn')}</span>`,'route-mode',tip('Change sailing speed or spend intel for a safe route'))}
      ${bad?button(v.hull<25?'repair':bad.startsWith('Make')?'tab:market':'navigation',bad+I('right',18),'primary warning'):
      button('sail',`${I('sail',23)} Sail to ${P[r.to].name} ${I('arrow',22)}`,'primary')}
    </div>`;
  }
  function cargoList(v){
    if(!v.cargo.length)return '<p class="muted">No private goods aboard.</p>';
    return Object.keys(W).map(k=>{
      const lots=v.cargo.filter(l=>l.g===k);
      if(!lots.length)return '';
      const avg=Math.round(lots.reduce((a,l)=>a+l.paid,0)/lots.length);
      const freshness=k==='fruit'?' · spoils in '+label((s.works.ice?5:3)-(s.turn-lots[0].turn),'turn'):'';
      return `<div class="item-line"><b>${lots.length} × ${W[k].name}</b><span>${avg} each${freshness}</span></div>`;
    }).join('');
  }
  const shift=percent=>percent?`<small class="ms-shift ${percent>0?'rise':'fall'}">${signed(percent)}%</small>`:'';
  function marketSheet(v){
    const id=v.port,p=P[id];
    return `<div class="inner">
      <small class="eyebrow">${v.voyage?'Manifest':'Local exchange'} · ${C[v.id].ship}</small>
      <h2>${v.voyage?'At sea':p.name}</h2>
      ${v.voyage?'<p>Trading resumes at '+P[v.voyage.to].name+'. Your cargo remains in the hold.</p>':
        `<p>Exports <b>${W[p.export].name.toLowerCase()}</b>. High demand for <b>${W[p.need].name.toLowerCase()}</b>. ${s.rival===id?'The red fleet has cut demand prices.':''}</p>
        ${button('monsoon',I(M.phases[M.phase(s.turn)].icon,17)+' '+M.phases[M.phase(s.turn)].name+' · Monsoon routes '+I('right',14),'ms-link')}
        <div class="market-grid"><div class="goods-head"><small>Goods</small><small>Hold</small><small>Buy</small><small>Sell</small></div>
        ${[p.export,p.need,...Object.keys(W).filter(k=>k!==p.export&&k!==p.need)].map(k=>{
          const {buy,sell,percent,reason}=G.prices(s,id,k),held=v.cargo.filter(c=>c.g===k).length;
          return `<div class="goods-row">
            ${button('quotes:'+k,'<span class="goods-art">'+cargo(k)+'</span><span>'+W[k].name+(p.export===k?'<small>Export</small>':p.need===k?'<small>In demand</small>':'')+shift(percent)+'</span>','goods-key',reason?'title="'+esc(reason)+'"':'')}
            <b>${held}</b>
            ${button('buy:'+k,'+'+buy,'price buy',disable(free(v)<1||s.gold<buy,'Full hold or too few ducats')+' aria-label="Buy '+W[k].name+' for '+buy+' ducats"')}
            ${button('sell:'+k,sell,'price sell',disable(held<1,'None aboard')+' aria-label="Sell '+W[k].name+' for '+sell+' ducats"')}
          </div>`;
        }).join('')}</div>
        <p class="fine">Tap a good for prices across the sea. Percentages show weather and supply changes before fees. Oranges keep for ${s.works.ice?5:3} turns. Contracts also need space.</p>`}
      ${title('Cargo hold','<b>'+free(v)+' free</b>')}${cargoList(v)}
      ${v.voyage?.job?'<p>Chartered · '+v.voyage.job.name+'</p>':''}
      ${v.voyage?.pact?button('monsoon','Pledged to '+esc(v.voyage.pact.name)+' '+I('right',14),'ms-link'):''}
      ${button('tab:sail','Return to ship '+I('arrow'),'outline wide')}
    </div>`;
  }
  function planCard(act,icon,name,desc,price,disabled=false){
    return button(act,`<span class="plan-icon">${I(icon,22)}</span><span><b>${name}</b><span>${desc}</span></span><strong>${typeof price==='number'?cash(price):price}</strong>`,'plan',disable(disabled,'Unavailable'));
  }
  function houseSheet(v){
    return `<div class="inner"><small class="eyebrow">The merchant republic</small><h2>House affairs</h2>
      ${button('goals',`<span>${I('scales',27)}</span><span><b>Election in ${label(19-s.turn,'turn')}</b><small>${G.seals(s)} port seals · ${G.charters(s).filter(c=>c.open).length} charters ready</small></span>${I('right')}`,'goal-card')}
      ${title('Fleet',button('hire','Recruit '+I('plus',14),'plain-link'))}
      ${s.ships.map(f=>button('manage:'+f.id,`<span class="mini-portrait">${portrait(f.id)}</span><span><b>${C[f.id].ship}</b><span>${C[f.id].name} · ${f.hull}% hull</span></span>${I('right',16)}`,'plan')).join('')}
      ${window.MonsoonLog.record(s)}
      ${button('malmanac',I('book',16)+' Pilot’s tide table '+I('right',13),'ms-link')}
      ${title('At the quay')}
      ${planCard('invest:intel','eye','Buy intelligence','Gain up to 2 intel once per turn.',s.boughtIntel?'Bought':40,s.boughtIntel||s.gold<40||s.intel===9)}
      ${planCard('invest:patron','anchor','Sponsor a pier',v.voyage?'Requires a ship in port.':'+1 renown and +1 '+P[v.port].name+' favor.',s.patron?'Built':85,v.voyage||s.patron||s.gold<85||s.favor[v.port]>=5)}
      ${title('Investments')}
      ${Object.entries(G.works).map(([k,a])=>planCard('invest:'+k,a.icon,a.name,a.desc,s.works[k]?'Owned':a.cost,s.works[k]||s.gold<a.cost)).join('')}
    </div>`;
  }
  function journalSheet(){
    return `<div class="inner"><small class="eyebrow">${label(s.delivered,'contract')} delivered</small><h2>Ship’s log</h2>
      <div class="segmented">${[['day','Events'],['mail','Letters'],['cast','People']].map(([k,n])=>button('journal:'+k,n,journal===k?'active':'')).join('')}</div>
      ${journal==='day'?s.log.map(l=>`<article class="record"><small>Turn ${l.turn}</small><h4>${esc(l.title)}</h4><p>${esc(l.text)}</p></article>`).join(''):
        journal==='mail'?s.letters.map((l,i)=>planCard('read:'+i,l.discovery?'star':'mail',esc(l.title),'Turn '+l.turn+' · '+esc(l.choices[l.choice].label),I('right',15))).join('')||'<p>Your first letter arrives on turn two.</p>':
        (window.SilkLetters?.cast||[]).map(m=>`<article class="record"><small>${esc(P[m.port]?.name)} · ${esc(m.role)}</small><h4>${esc(m.name)}</h4><p>“${esc(m.quote)}”</p></article>`).join('')}
    </div>`;
  }
  function drawDesk(keep=false){
    const scroll=$('sheet').scrollTop,v=ship();
    const tabs=[['sail','sail','Dispatch'],['market','shop','Market'],['house','house','House'],['log','book','Logbook']];
    $('tabs').innerHTML=tabs.map(([id,icon,name])=>button('tab:'+id,I(icon,21)+'<span>'+name+'</span>',id===tab?'active':'',id===tab?'aria-current="page"':'')).join('');
    $('sheet').className=tab;
    $('sheet').innerHTML=({sail:sailSheet,market:marketSheet,house:houseSheet,log:journalSheet})[tab](v);
    $('sheet').scrollTop=keep?scroll:0;
  }
  function render(keep=false){
    drawHeader();drawMap();drawDesk(keep);save();
  }
  function popup(key,kicker,heading,body,locked=false){
    const d=$('dialog');
    if(!d.open)lastFocus=document.activeElement;
    dialogMode=key;d.dataset.mode=key;d.dataset.locked=String(locked);
    d.innerHTML=`<div class="fold">${locked?'':sym('close','close','Close','close')}
      <small class="eyebrow">${kicker}</small><h2 id="dialog-title">${heading}</h2>${body}</div>`;
    if(!d.open)d.showModal();
    d.scrollTop=0;
    d.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
  }
  function close(force=false){
    const d=$('dialog');
    if(d.open&&(force||d.dataset.locked!=='true')){
      d.close();dialogMode='';
      if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
    }
  }
  function captainDialog(v){
    const c=C[v.id];
    popup('captain',c.type+' · '+label(v.jobs,'contract')+' delivered',c.ship,
      `<div class="crew"><span class="portrait">${portrait(v.id)}</span><div><h3>Capt. ${c.name}</h3><p>“${c.line}”</p></div></div>
        <div class="note"><b>${c.trait}</b> · ${c.desc}</div>
        ${title('Manifest',free(v)+' slots free')}${cargoList(v)}
        ${v.voyage?.job?'<p>'+v.voyage.job.name+' · '+label(v.voyage.job.size,'slot')+'</p>':''}
        ${title('Repairs',v.hull+'% hull')}
        <p>Each leg wears the hull. Below 25%, a ship must repair before sailing.</p>
        ${v.voyage?'<p>Repairs available on arrival.</p>':v.hull===100?'<div class="note">The ship is in perfect condition.</div>':
        button('fix:full','Repair the hull · '+cash(100-v.hull),'primary',disable(s.gold<100-v.hull,'Too few ducats'))+
        (v.hull<25?button('fix:rescue','Guild rescue to 35% · −3 renown','text-link'):'')}
        ${button('close','Return to the chart','text-link')}`);
  }
  function showHire(){
    const available=Object.keys(C).filter(k=>!s.ships.some(v=>v.id===k));
    popup('hire','Bellhaven · '+num(s.gold)+' ducats','Recruit a captain',
      `<p>Each captain comes with a ship ready to sail from Bellhaven. Your house has three berths.</p>
      ${s.ships.length>=3?'<div class="note">All berths are occupied.</div>':available.map(id=>{
        const c=C[id];
        return `<article class="recruit"><div class="crew"><span class="portrait">${portrait(id)}</span><div><h3>${c.name}</h3><small>${c.ship} · ${c.type} · ${c.cap} slots</small><p>${c.desc}</p></div></div>${button('hire:'+id,'Hire for '+cash(c.cost),'outline wide',disable(s.gold<c.cost,'Too few ducats'))}</article>`;
      }).join('')}`);
  }
  function showJobs(){
    const j=chosen();if(!j)return;
    const desc=j.type==='secret'?'A storm washes out the ink, costing 2 renown and the intel reward unless the captain is a smuggler.':j.type==='fruit'?'Ice houses protect the full fee.':'The packet office doubles the favor award.';
    popup('job','Contract · '+label(j.size,'slot'),j.name,`<div class="crew"><span class="big-art">${cargo(j.type)}</span><p>${j.desc}</p></div>
      <div class="note">${effectsText(G.reward(s,ship(),j))}</div><p>${desc}</p>
      ${button('close','Keep this contract','primary')}${button('free:'+j.to,'Sail without a contract','text-link')}`);
  }
  function navigation(){
    const v=ship(),r=passage();
    if(v.voyage||!r)return;
    const blue=M.route(s,v);
    const options=[
      ['steady','compass','Standard','Follow established sea lanes.'],
      ['safe','eye','Guided','Spend 1 intel to avoid all storms.'],
      ['fast','wind','Press sail',v.id==='lin'?'Your navigator avoids the extra risk.':'Cross two lanes in one turn at +22% risk.']
    ];
    popup('navigation','Sailing orders · '+s.intel+' intel',P[r.from].name+' to '+P[r.to].name,
      `<p>${r.path.map(k=>P[k].name).join(' → ')}. Risk is fixed at departure. A squall costs one turn and damages the hull.</p>
      ${options.map(([id,ic,n,d])=>{
        const a=G.route(s,v,r.to,id);
        return planCard('mode:'+id,ic,n+(mode===id?' ✓':''),d,label(a.duration,'turn')+' · '+a.risk+'%',id==='safe'&&!s.intel||id==='fast'&&a.path.length===2);
      }).join('')}
      ${blue.to===r.to?planCard('monsoon','wind',blue.current.name,'Replace this order with a guild pact or independent passage.','1 turn'):''}
      ${r.path.length===2?'<p class="fine">Press sail is available on two-leg passages only.</p>':''}
      ${r.duration+s.turn-1>18?'<p class="warn">This route would arrive after the election.</p>':''}
      ${button('close','Back to orders','outline wide')}`);
  }
  function freeSail(){
    const v=ship();if(v.voyage)return;
    const blue=M.route(s,v);
    popup('free','Independent passage','Choose a port',`<p>Carry your own goods, or reposition the ship. You can also choose any port directly on the chart.</p>
    ${planCard('mfree','wind',blue.current.name+' to '+P[blue.to].name,'Monsoon · '+blue.risk+'% delay · '+(v.cargo.length?blue.raid:0)+'% raid','1 turn')}
    ${title('Coastal routes')}${G.ids.filter(k=>k!==v.port).map(k=>{
      const r=G.route(s,v,k);return planCard('free:'+k,'anchor',P[k].name,'Buys '+W[P[k].need].name.toLowerCase(),label(r.duration,'turn')+' · '+r.risk+'%');
    }).join('')}`);
  }
  function portDialog(id){
    const v=ship(),p=P[id],home=id===v.port&&!v.voyage,j=jobs().find(a=>a.to===id),r=home||v.voyage?null:G.route(s,v,id);
    const blue=r&&M.route(s,v);
    popup('port','Port of call · '+signed(s.favor[id])+' favor'+(s.favor[id]>=3?' · Seal held':''),p.name,
      `<p>${p.note}</p>
      <div class="note">${s.rival===id?'The red fleet has undercut local demand. ':''}Exports ${W[p.export].name.toLowerCase()} at ${G.prices(s,id,p.export).buy} ducats. Buys ${W[p.need].name.toLowerCase()} at ${G.prices(s,id,p.need).sell}.</div>
      ${v.cargo.length?title('Your cargo here')+Array.from(new Set(v.cargo.map(l=>l.g))).map(g=>`<div class="item-line"><b>${W[g].name}</b><span>Sell at ${G.prices(s,id,g).sell} each</span></div>`).join(''):''}
      ${blue?.to===id?button('monsoon',I('wind',17)+' '+blue.current.name+' · Monsoon passage '+I('right',14),'ms-link'):''}
      ${home?button('tab:market','Trade here '+I('arrow'),'primary'):r?`<p>${label(r.duration,'turn')} · ${r.risk}% storm risk · ${r.path.map(k=>P[k].name).join(' → ')}</p>
      ${j?button('job:'+j.id,j.name+' · '+cash(G.reward(s,v,j).gold),'primary'):''}${button('free:'+id,'Plot independent passage '+I('arrow'),'outline wide')}`:'<p>Finish your current passage to set new orders.</p>'}`);
  }
  function quotes(g){
    const forecast=s.turn<G.maxTurn&&s.works.charts;
    const changes=G.ids.map(k=>{
      const {percent,reason}=G.prices(s,k,g);
      return percent?`<li><b>${P[k].name} ${signed(percent)}%</b> · ${esc(reason)}</li>`:'';
    }).join('');
    popup('quotes','Exchange · current prices',W[g].name,
      `<div class="note">${g==='fruit'?'Sell within '+(s.works.ice?5:3)+' turns of purchase. ':''}Nearer friends charge smaller fees. Prices change every turn.</div>
      <div class="quote-table"><div><b>Port</b><b>Buy</b><b>Sell</b>${forecast?'<b>Next sell*</b>':''}</div>
      ${G.ids.map(k=>{const p=G.prices(s,k,g);return `<div><span>${P[k].name}</span><b>${p.buy}</b><b>${p.sell}</b>${forecast?'<b>'+G.prices(s,k,g,s.turn+1).sell+'</b>':''}</div>`;}).join('')}</div>
      ${changes?'<ul class="ms-changes">'+changes+'</ul>':''}
      ${s.turn===G.maxTurn?'<p class="fine">Final market before the election.</p>':forecast?'<p class="fine">* Before changes in favor, deliveries or rival activity.</p>':'<p class="fine">Signal towers forecast next turn’s prices.</p>'}${button('close','Return to market','primary')}`);
  }
  let monsoonOrder;
  function monsoonDialog(refresh=false){
    const d=$('dialog'),scroll=d.scrollTop,focus=document.activeElement?.dataset.act;
    const ui={button,disable,esc,unique,cash,signed,popup};
    if(monsoonOrder.day)window.MonsoonLog.table(s,ship(),monsoonOrder.day,ui);
    else window.MonsoonDesk(s,ship(),monsoonOrder,ui);
    if(refresh){
      d.scrollTop=scroll;
      Array.from(d.querySelectorAll('button')).find(b=>b.dataset.act===focus)?.focus({preventScroll:true});
    }
  }
  function weatherDialog(){
    const fronts=G.winds(s).map(i=>P[G.lanes[i][0]].name+' – '+P[G.lanes[i][1]].name);
    popup('weather','Admiralty report · turn '+s.turn,'Winds & intelligence',
      `<div class="crew"><span class="big-art">${Ink.storm}</span><div><h3>Storm fronts</h3><p>${fronts.join('<br>')}</p></div></div>
      <p>Each storm on a coastal route adds 33 points of risk. A guided coastal passage costs 1 intel and avoids all storms. Monsoon passages have separate risks.</p>
      ${planCard('monsoon','wind','Monsoon passages','Seasonal routes, guild pacts and pirate insurance.',I('right',16))}
      ${planCard('invest:intel','eye','Buy intelligence','You hold '+s.intel+' of 9. Gain up to 2.',s.boughtIntel?'Bought':40,s.boughtIntel||s.gold<40||s.intel===9)}
      <div class="crew"><span class="big-art">${boat('rival')}</span><div><h3>The red fleet</h3><p>At ${P[s.rival].name}, fetching a lower price for ${W[P[s.rival].need].name.toLowerCase()}. Every fourth turn they contest 1 favor at their new port.</p></div></div>
      ${button('close','Return to chart','outline wide')}`);
  }
  function showGoals(){
    popup('goals','Election after turn 18','Win the republic',
      `<p>Meet any one of these conditions at the final count. If several are within reach, choose which charter will shape the republic.</p>
      ${G.charters(s).map(c=>`<div class="goal"><div class="item-line"><b>${I(c.icon,19)} ${c.name}</b><strong>${c.open?'Ready':num(c.value)+' / '+num(c.target)}</strong></div>
        <div class="meter"><i style="width:${Math.min(100,c.value/c.target*100)}%"></i></div><p>${c.desc}${c.id==='night'?' You hold '+s.intel+' intel.':''}</p></div>`).join('')}
      ${title('Port favor')}<div class="favors">${G.ids.map(k=>button('port:'+k,P[k].name+' <b>'+signed(s.favor[k])+(s.favor[k]>=3?' ✦':'')+'</b>')).join('')}</div>
      ${needleForecast()}
      ${button('close','Return to chart','outline wide')}`);
  }
  function needleForecast(){
    if(s.turn<2)return '';
    const heading=title('The Needle light');
    if(s.flags.needleCharter){
      return heading+'<p>On turn 16, '+s.flags.needleCount+' of six ports voted for free passage. '+
        (s.flags.needleCharter==='free'?'The beacon will shine for everyone.':'House Venn holds the winter lease.')+'</p>';
    }
    const roll=G.ids.map(id=>{
      const side=s.flags['needleVote_'+id],bound=side==='venn'||side==='free';
      return {id,bound,free:bound?side==='free':s.favor[id]>0};
    });
    const tally=roll.filter(r=>r.free).length;
    return heading+'<p>A separate vote on turn 16 decides the winter toll. Four ports keep passage free. Unpledged ports support free passage if your favor there is positive.</p>'+
      '<div class="note"><b>Forecast · '+tally+' for free passage, '+(6-tally)+' for Venn</b>'+
      roll.map(r=>'<div class="item-line"><span>'+P[r.id].name+'</span><span>'+(r.bound?'Pledged':'Leaning')+' · '+(r.free?'Free':'Venn')+'</span></div>').join('')+'</div>';
  }
  function letter(msg,archive=false){
    if(!msg)return;
    const person=window.SilkLetters?.cast.find(m=>m.id===msg.from);
    const who=person?`<div class="sender"><span>${esc(person.initials)}</span><div><b>${esc(person.name)}</b><small>${esc(person.role)} · ${P[person.port]?.name||''}</small></div></div>`:'';
    const art=msg.discovery&&window.SilkDiscoveries?'<div class="landscape">'+window.SilkDiscoveries.picture(msg.id,unique())+'</div>':'';
    const actions=msg.choices.map((c,i)=>{
      const e=c.effects||{},cost=G.costOK(s,e);
      return button((msg.discovery?'discover:':'answer:')+i,`<b>${esc(c.label)}</b>${c.hint?'<span>'+esc(c.hint)+'</span>':''}<small>${esc(effectsText(e))||'No immediate change'}${cost?'':' · Unaffordable'}</small>`,'decision',disable(!cost,'Insufficient funds or intel'));
    }).join('');
    const decision=msg.choices[msg.choice];
    popup('letter',msg.discovery?'Sea discovery · turn '+(msg.turn||s.turn):'Correspondence · turn '+(msg.turn||s.turn),esc(msg.title),
      `${art}${who}<p class="letter-body">${esc(msg.body)}</p>${archive?'<div class="note"><b>'+esc(decision.label)+'</b><p>'+esc(decision.reply)+'</p>'+esc(effectsText(decision.effects))+'</div>':
        '<div class="letter-assets">'+cash(s.gold)+'<span>'+I('eye',16)+' '+s.intel+' intel</span><span>'+I('seal',16)+' '+s.renown+' renown</span></div>'+actions}`,!archive&&!msg.discovery);
  }
  function showReply(){
    const l=s.reply;
    popup('reply',l.discovery?'Discovery · outcome':'The reply · turn '+s.turn,esc(l.title),
      `<p class="letter-body">${esc(l.reply)}</p>${effectsText(l.effects)?'<div class="note">'+esc(effectsText(l.effects))+'</div>':''}
       ${button('continue','Return to chart '+I('arrow'),'primary')}`,true);
  }
  function ending(){
    const choices=G.charters(s).filter(c=>c.open),end=choices.find(c=>c.id===s.ending)||G.defeat;
    if(!s.ending){
      const picks=choices.length?choices:[G.defeat];
      popup('election','The eighteenth bell · 1487',choices.length?'Your house has the floor':'The count is in',
        `<p>${choices.length?'The votes are sealed. Choose the charter your house will sign.':'No charter has enough support. The rival house takes the chair.'}</p>
         ${picks.map(c=>button('elect:'+c.id,'<b>'+c.name+'</b><span>'+esc(c.desc||'Hear the verdict of the assembly.')+'</span>','decision')).join('')}
         <p>${num(s.gold)} ducats · ${s.renown} renown · ${G.seals(s)} seals · ${s.secrets} secrets · ${s.intel} intel</p>`,true);
      return;
    }
    const epilogue=window.SilkLetters?.epilogue(s)||[];
    popup('end','The republic · '+(s.ending==='defeat'?'Defeat':'Victory'),end.name,
      `<div class="end-art">${boat(s.ending==='defeat'?'rival':'galleon')}</div><p class="letter-body">${end.ending}</p>
        <div class="note">${num(s.gold)} ducats · ${s.renown} renown · ${G.seals(s)} seals<br>${label(s.delivered,'delivery')} · ${label(s.storms,'storm')} survived · ${signed(s.traded)} on cargo trades and raids</div>
        ${window.MonsoonLog.ending(s)}
        ${epilogue.map(t=>'<p>'+esc(t)+'</p>').join('')}
        ${button('restart','Play a new season '+I('arrow'),'primary')}${button('review','Read the ship’s log','text-link')}`,true);
  }
  function guide(){
    popup('guide','A shipowner’s guide','How to play',
      `<p>You have <b>18 turns</b> to win a merchant republic. Each turn is a fortnight. Your first ship, the Kestrel, is ready in Bellhaven.</p>
      <ol class="guide"><li><b>Choose a contract.</b> Pick a card, then use the green Sail button. A letter earns renown, a fruit delivery pays well, and a dry secret yields intel.</li>
        <li><b>Fill the hold.</b> Before sailing, buy local exports in Market. Tap a good for prices. Sell at your destination. Free sail lets you trade without a contract.</li>
        <li><b>Chart a passage.</b> Tap Standard to spend intel for safety or press sail on long trips. A storm costs one turn and hull. Repair by tapping the hull gauge.</li>
        <li><b>Ride the monsoon.</b> Open Monsoon on the chart to see this turn’s one-turn passage. A guild pact buys missing cargo for you. Insurance replaces a stolen lot, but a delay breaks a rush pact. The tide table previews the next routes.</li>
        <li><b>End the turn.</b> Send as many ships as you own. End turn advances all of them. Read your mail and look for golden discoveries on the sea.</li>
        <li><b>Win the vote.</b> Earn four port seals, 70 renown, 2,400 ducats or six dry secrets with 6 intel. Check progress by tapping the date.</li></ol>
        <p class="fine">1–4 change desk sections. M opens Monsoon. E ends a turn. + / − zoom. Drag a magnified chart. Esc closes optional panels. Sound starts off.</p>
        ${button('goals','View election goals '+I('scales'),'outline wide')}${button('close','Return to the chart','primary')}`);
  }
  function settings(){
    popup('settings','Salt &amp; Silk · chart № '+s.seed,'Game settings',
      `<p>${canSave?'Changes are saved automatically in this browser on this device.':'Browser storage is unavailable. Keep this page open to continue playing.'}</p>
      ${planCard('save','save','Save now','Turn '+s.turn+' · '+num(s.gold)+' ducats',I('right',16))}
      ${planCard('audio','sound','Ship bells','Play soft tones for orders and arrivals.',playing?'On':'Off')}
      ${planCard('guide','book','How to play','Rules, controls and winning conditions.',I('right',16))}
      ${planCard('arcade','compass','Side voyages','Standalone challenges from the six ports.',I('right',16))}
      ${planCard('restart','reset','New season','Replace this campaign with a fresh chart.',I('right',16))}`);
  }
  function sideVoyages(){
    const list=[
      ['lab1','The Stevedore’s Table','Pack a cargo hold and balance the ship.','box'],
      ['lab2','The Lantern Strait','Turn mirrors to light eight sea charts.','sun'],
      ['lab3','Tempest Run','Steer through squalls and rescue castaways.','storm'],
      ['lab4','Tidemaker','Chart your own currents and set a skiff adrift.','map'],
      ['soundings','Pearl Soundings','Locate a hidden pearl bed before the air runs out.','target'],
      ['auction','Hammerfall Auction','Outbid your rivals and collect valuable lots.','hammer'],
      ['sails','Sailmaker','Work the cloth to match a sail pattern.','sail']
    ];
    popup('arcade','Salt &amp; Silk','Side voyages',
      '<p>These independent games open in their own tabs. Your shipping house stays here.</p>'+
      list.map(([path,name,desc,icon])=>'<a class="plan side-game" target="_blank" rel="noopener" href="extras/'+path+'/index.html"><span class="plan-icon">'+I(icon,23)+'</span><span><b>'+name+'</b><span>'+desc+'</span></span>'+I('arrow',18)+'</a>').join('')+
      button('settings','Back to settings','text-link'));
  }
  function advance(){
    close(true);
    const before=s.log[0];G.next(s);active=(s.ships.find(f=>!f.voyage)||ship()).id;
    const stop=s.log.indexOf(before);
    s.report=s.log.slice(0,stop<0?6:stop);
    tab='sail';defaultOrder();render();chime('bell');
    if(s.done){ending();return;}
    if(s.pending){letter(s.pending);return;}
    if(before!==s.log[0])toast(s.log[0].title+' · '+s.log[0].text);
    else toast('Turn '+s.turn+' · New markets and sea lanes');
  }
  function changeZoom(value){
    const was=zoom;zoom=value==='home'?1:G.clamp(zoom+(value==='in'?.25:-.25),1,2.25);
    panX*=zoom/was;panY*=zoom/was;
    if(zoom===1)panX=panY=0;
    drawMap();
  }
  function action(key){
    const [act,arg]=key.split(':'),v=ship();
    if(s.done&&!['review','elect','restart','reset','read','journal','close','next','settings','arcade','save','audio','guide','zoom','goals','tab','back-end'].includes(act)){ending();return;}
    switch(act){
      case 'close':close();return;
      case 'audio':toggleSound().then(()=>{if(dialogMode==='settings')settings();});return;
      case 'save':save();close();toast(canSave?'Campaign saved on this device.':'Storage unavailable. Keep this page open.');return;
      case 'settings':settings();return;
      case 'arcade':sideVoyages();return;
      case 'goals':showGoals();return;
      case 'guide':guide();return;
      case 'weather':weatherDialog();return;
      case 'monsoon':case 'mfree':case 'malmanac':
        if(monsoonOrder?.ship!==v||monsoonOrder.turn!==s.turn){
          monsoonOrder={ship:v,turn:s.turn,offer:'supply',insured:false};
        }
        if(act==='mfree')monsoonOrder.offer='free';
        monsoonOrder.day=act==='malmanac'?s.turn:0;
        monsoonDialog();return;
      case 'mday':{
        const browsing=!!monsoonOrder.day;
        monsoonOrder.day=Number(arg);monsoonDialog(browsing);return;
      }
      case 'morders':monsoonOrder.day=0;monsoonDialog();return;
      case 'mpact':monsoonOrder.offer=arg;monsoonDialog(true);return;
      case 'mcover':monsoonOrder.insured=!monsoonOrder.insured;monsoonDialog(true);return;
      case 'msail':
        if(M.depart(s,v,monsoonOrder.offer,monsoonOrder.insured)){
          close();tab='sail';chime('sail');render();toast(C[v.id].ship+' is on the '+v.voyage.current.name+'. End turn to advance.');
        }else monsoonDialog(true);
        return;
      case 'report':
        popup('report','Reports from the fleet','Last fortnight',
          (s.report||[]).map(l=>'<article class="record"><h4>'+esc(l.title)+'</h4><p>'+esc(l.text)+'</p></article>').join('')+
          button('close','Return to chart','outline wide'));
        return;
      case 'zoom':changeZoom(arg);return;
      case 'tab':close();if(s.done&&arg!=='log'){ending();return;}tab=arg;drawDesk();return;
      case 'ship':
      case 'manage':
        close();active=arg;tab='sail';defaultOrder();render();
        if(act==='manage')captainDialog(ship());return;
      case 'port':portDialog(arg);return;
      case 'job':{
        const job=jobs().find(j=>j.id===arg);
        if(!job||v.voyage)return;
        if(arg===jobID&&!$('dialog').open){showJobs();return;}
        close();tab='sail';choose(job);drawMap();drawDesk(true);chime();return;
      }
      case 'jobinfo':showJobs();return;
      case 'independent':freeSail();return;
      case 'free':close();tab='sail';choose(null,arg);drawMap();drawDesk();return;
      case 'navigation':navigation();return;
      case 'mode':mode=arg;close();drawDesk(true);drawMap();return;
      case 'sail':
        if(G.depart(s,v,to,mode,jobID)){
          chime('sail');render();toast(C[v.id].ship+' is under sail. End turn to advance.');
        }return;
      case 'recall':
        if(v.voyage?.started===s.turn){
          const a=v.voyage;
          close();
          if(a.current){
            M.refund(s,v);
            monsoonOrder={ship:v,turn:s.turn,offer:a.pact?.id||'free',insured:!!a.premium,day:0};
          }
          if(a.mode==='safe')s.intel=Math.min(9,s.intel+1);
          s.taken=s.taken.filter(k=>k!==a.job?.id);v.voyage=null;
          const i=s.log.findIndex(l=>l.turn===s.turn&&l.title===C[v.id].ship+' set sail');
          if(i>=0)s.log.splice(i,1);
          choose(a.job,a.to);render();
          if(a.current)toast('Order recalled. '+a.total+' ducats returned and the original hold restored.');
        }return;
      case 'next':
        if(s.done){ending();return;}
        if(!arg&&s.ships.some(f=>!f.voyage)){
          const docked=s.ships.filter(f=>!f.voyage).map(f=>C[f.id].ship);
          popup('idle','Turn '+s.turn+' of 18','Leave ships in port?',
            `<p>${docked.join(', ')} will remain in port this turn. Contracts and prices will change.</p>${button('next:yes','End turn anyway','primary')}${button('close','Back to orders','text-link')}`);return;
        }
        advance();return;
      case 'captain':case 'repair':captainDialog(v);return;
      case 'fix':G.repair(s,v,arg==='rescue');close();render(true);chime('coin');return;
      case 'quotes':quotes(arg);return;
      case 'sell':case 'buy':
        G.trade(s,v,arg,act==='buy');drawHeader();drawDesk(true);save();chime('coin');return;
      case 'invest':G.invest(s,arg,v);close();render(true);chime('coin');return;
      case 'hire':
        if(!arg){showHire();return;}
        if(G.hire(s,arg)){active=arg;close();defaultOrder();tab='sail';render();chime('sail');toast(C[arg].ship+' is ready at Bellhaven.');}return;
      case 'journal':journal=arg;drawDesk();return;
      case 'read':letter(s.letters[Number(arg)],true);return;
      case 'discovery':letter(s.discovery);return;
      case 'answer':case 'discover':
        G.answer(s,Number(arg),act==='discover');
        if(s.reply){render(true);showReply();chime();}return;
      case 'continue':s.reply=null;save();close(true);
        if(s.log[1]?.turn===s.turn-1)toast(s.log[1].title+' · '+s.log[1].text);
        return;
      case 'elect':G.elect(s,arg);save();ending();chime('win');return;
      case 'review':close(true);tab='log';journal='day';drawDesk();return;
      case 'restart':
        popup('restart','New campaign','Start a new season?',`<p>This replaces your current campaign and its saved progress on this device.</p>
        ${button('reset:fresh','New chart &amp; contracts','primary')}${button('reset:same','Replay the same seed','outline wide')}${button(s.done?'back-end':'close','Keep current campaign','text-link')}`,s.done);return;
      case 'back-end':ending();return;
      case 'reset':
        close(true);s=G.create(arg==='same'?s.seed:undefined);tab='sail';active='ada';zoom=1;panX=panY=0;defaultOrder();render();toast('A fresh season begins in Bellhaven.');return;
    }
  }
  document.addEventListener('click',event=>{
    if(skipClick){skipClick=false;return;}
    const flow=event.target.closest('path[data-flow]');
    if(flow){action(flow.dataset.flow);return;}
    const b=event.target.closest('button[data-act]');
    if(b&&!b.disabled){action(b.dataset.act);return;}
    if(event.target===$('dialog')){
      const r=$('dialog').getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();
    }
  });
  $('dialog').addEventListener('cancel',e=>{e.preventDefault();close();});
  document.addEventListener('keydown',e=>{
    if($('dialog').open||e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
    const k=({'1':'tab:sail','2':'tab:market','3':'tab:house','4':'tab:log','m':'monsoon','e':'next','?':'guide','+':'zoom:in','=':'zoom:in','-':'zoom:out','0':'zoom:home'})[e.key.toLowerCase()];
    if(k){e.preventDefault();action(k);}
  });
  let drag=null;
  $('map').addEventListener('pointerdown',e=>{
    if(zoom<=1||e.button!==0)return;
    drag={x:e.clientX,y:e.clientY,ox:panX,oy:panY,id:e.pointerId};
  });
  $('map').addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(Math.hypot(x,y)<5&&!drag.moved)return;
    if(!drag.moved)$('map').setPointerCapture(e.pointerId);
    drag.moved=true;panX=drag.ox+x;panY=drag.oy+y;layoutChart();
  });
  function drop(){
    if(drag?.moved){skipClick=true;setTimeout(()=>{skipClick=false;},100);}
    drag=null;
  }
  window.addEventListener('pointerup',drop);window.addEventListener('pointercancel',drop);
  window.addEventListener('resize',layoutChart);
  defaultOrder();render();
  if(s.done)ending();else if(s.pending)letter(s.pending);else if(s.reply)showReply();
  if(!canSave)toast('Local saving is unavailable in this browser.');
})();

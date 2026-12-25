'use strict';

(() => {
  const D=Dynasty, A=Art, $=selector=>document.querySelector(selector);
  const {icon,miniature}=A;
  const dialog=$('dialog');
  const meterIcons=['unity','coin','tower'];
  const meterLore=[
    'Public trust holds the valleys together. At zero Unity the realm breaks into independent valleys.',
    'Silver pays for the court and its treaties. At zero Treasury the guilds buy the crown.',
    'The royal guard holds the mountain passes. At zero Guard the citadel falls to invaders.'
  ];
  let state=D.create(), people=[], offerList=[], lastButton=null;
  const sigil=(name,n=20)=>`<span class="sigil">${icon(name,n)}</span>`;
  const ornament=()=>'<div class="rule" aria-hidden="true"><b></b></div>';
  const label=(title)=>`<div class="label">${title}</div>`;
  const subtitle=(title)=>`<h3>${title}</h3>`;
  const deltaText=n=>n>0?`+${n}`:n===0?'0':`−${Math.abs(n)}`;
  const deltaClass=n=>n===0?'same':n>0?'plus':'minus';
  const displayDeltas=delta=>delta.map((n,i)=>`<span class="${deltaClass(n)}" title="${D.pillars[i]} ${deltaText(n)}">${icon(meterIcons[i],18)}<span class="sr">${D.pillars[i]} </span>${deltaText(n)}</span>`).join('');
  const danger=choice=>choice.delta.findIndex((n,i)=>n+state.meters[i]<=0);
  const house=p=>D.houses[p.house];
  const kinship=['Firstborn','Second child','Youngest'];
  function group() {
    const s=state;
    if(s.phase===1) return [
      {p:s.ruler,title:D.monarch(s.ruler),sub:`Crowned · ${s.ruler.age+1}`,role:'ruler',age:s.ruler.age+1},
      {p:null,title:'Royal consort',sub:'Choose a match',role:'pending'},
      ...s.suitors.map(p=>({p,title:p.name,sub:`House ${house(p).name}`,line:D.relationship(s.relations[p.house]),role:'suitor',age:p.age}))
    ];
    const prev=s.phase===0;
    const a=prev?s.parents[0]:s.ruler,b=prev?s.parents[1]:s.spouse;
    const ageA=prev?a.age:a.age+29,ageB=prev?b.age:b.age+28;
    return [
      {p:a,title:D.monarch(a),role:'ruler',sub:prev?`Died at ${ageA}`:`Sovereign · ${ageA}`,age:ageA},
      {p:b,title:D.partner(b),role:'consort',sub:`House ${house(b).name} · ${ageB}`,age:ageB},
      ...(prev?s.children:s.offspring).map(p=>({
        p,title:p.name,role:'child',sub:D.traits[p.trait].name,
        line:s.appointed===p.id?`Pledged · ${p.claim}`:`Claim ${p.claim}`,age:p.age-(prev?0:1)
      }))
    ];
  }
  function portrait(item,index) {
    const {p,age,title,sub,role,line}=item;
    const vacant=!p;
    const child=index>=2;
    const holder=p?{...p,age}:null;
    const color=p?(role==='suitor'?house(p).color:child?D.traits[p.trait].cloak:house(p).color):null;
    const emblem=child?(role==='suitor'?house(p).mark:D.traits[p.trait].icon):'crown';
    const match=index-2;
    const name=vacant?'div':'button';
    const pledged=p&&state.appointed===p.id;
    return `<${name} class="relative ${role} ${pledged?'pledged':''}" ${vacant?'':`data-go="portrait" data-index="${index}" aria-label="Inspect ${title}, ${sub}${line?', '+line:''}"`} ${child?`data-person="${match}"`:''}>
      <span class="roundel">
        ${miniature(holder,role,role==='suitor'?color:null)}
        ${child?`<span class="badge" style="--enamel:${color}">${icon(emblem,20)}</span>`:''}
      </span>
      <span class="person-name">${title}</span>
      <span class="person-sub">${sub}</span>
      ${line?`<span class="person-line">${line}</span>`:''}
    </${name}>`;
  }
  function renderTree() {
    const s=state;
    people=group();
    $('#banners').innerHTML=A.banner(4)+A.banner((s.phase===2?s.spouse:s.parents[1]).house);
    const title=s.phase===1?'The marriage pact':'House Veyr';
    $('#tree').innerHTML=`<div class="tree-title">${A.flourish()}<h2>${title}</h2>${A.flourish()}</div>
      <div class="parents">${portrait(people[0],0)}
        <div class="knot ${s.phase===1?'courtship':''}">${icon('rings',32)}</div>
        ${portrait(people[1],1)}
      </div>
      <div class="branches ${s.phase===1?'courtship':''}" aria-hidden="true"><span></span><i></i><b></b></div>
      <div class="children">${people.slice(2).map((p,i)=>portrait(p,i+2)).join('')}</div>`;
  }
  function renderMeters(change=null) {
    const readings=D.pillars.map((name,i)=>{
      const current=state.meters[i];
      const next=change?Math.min(100,Math.max(0,current+change[i])):current;
      return name+' '+current+(change?' becoming '+next:'');
    });
    $('#meters').setAttribute('aria-label',readings.join(', ')+'. Inspect the realm and alliances.');
    $('#meters').innerHTML=state.meters.map((n,i)=>{
      const value=change?Math.max(0,Math.min(100,n+change[i])):n;
      return `<span class="meter ${value<=20?'low':''}">
        <span class="insignia">${icon(meterIcons[i],31)}</span>
        <span class="meter-body"><span class="meter-top"><span>${D.pillars[i]}</span><b>${n}${change?`<small class="${deltaClass(value-n)}">→${value}</small>`:''}</b></span>
        <span class="gauge"><span style="width:${value}%"></span></span></span>
      </span>`;
    }).join('');
  }
  function heading() {
    const s=state;
    const ruler=s.phase===0?s.parents[0]:s.ruler;
    if(s.phase===0) {
      const back=s.logs.at(-1);
      const council=back?.heir;
      return {
        title:s.turn===0?'The vacant throne':[
          'The bell of Ashkeep','A divided council','The crown returns','After the vigil',
          'Blood and law','Three at the gate','A name in gold','The oldest oath',
          'A seal in wax','Beneath the elm','The last succession'
        ][s.turn-1],
        text:s.turn===0?`${D.monarch(ruler)} is dead. Three heirs claim the throne. Choose a ruler and keep all three pillars above zero for twelve reigns.`:
          `${D.monarch(ruler)} is dead. The council pledged its votes to ${council}. Honour that pledge for 6 Unity or break it at a cost of 4.`,
        hint:s.turn===0?'Inspect a portrait to see the rival claim.':'The strongest rival left behind will challenge your rule.'
      };
    }
    if(s.phase===1) {
      return {
        title:['A royal match','Vows at Ashkeep','The marriage feast','Envoys at the gate'][s.turn%4],
        text:`${D.monarch(ruler)} holds the throne. ${s.rival.name} challenges it with a claim of ${s.rival.claim}. Choose a spouse and bind an outside house to your side.`,
        hint:'One rejected house will back your rival. Inspect a suitor to see the terms.'
      };
    }
    const event=D.incidents[s.event],backer=D.houses[s.backer];
    return {title:event.title,text:`House ${backer.name} backs your rival. ${s.rival.name} ${event.hook} Which heir will speak for the crown?`,
      hint:s.turn===D.REIGNS-1?'Your last decree will decide the fate of House Veyr.':'Your envoy gains 15 claim and the council’s pledge next reign.'};
  }
  function choiceCard(choice,i) {
    const risk=danger(choice);
    return `<button class="choice ${risk>=0?'risk':''}" data-go="choose" data-index="${i}">
      <span class="number">${i+1}</span>
      <span class="wording"><strong>${choice.title}</strong><span class="choice-description">${choice.text}</span>
      <span class="effects">${displayDeltas(choice.delta)}</span>
      ${risk>=0?`<span class="warning">Ends the dynasty · ${D.pillars[risk]} falls</span>`:''}
      </span>${icon('arrow',18)}</button>`;
  }
  function bottomButton(action,text,primary=false) {
    return `<button class="action ${primary?'primary':''}" data-go="${action}">${text}</button>`;
  }
  function renderEdict() {
    const s=state;
    const edict=$('#edict');
    if(s.ending) {
      const e=s.ending;
      edict.innerHTML=`<div class="decision end">
        <div class="wax">${icon(e.mark,46)}</div>
        ${label(e.failed?'A dynasty falls':'Twelve reigns complete')}
        <h2 tabindex="-1">${e.title}</h2><p class="story">${e.story}</p>
        ${ornament()}
        <p class="epilogue">${D.year(s)-D.START} years · ${s.logs.filter(x=>x.phase===0).length} sovereigns<br>${new Set(s.houses).size} allied houses · ${s.usurpations} junior heirs crowned</p>
        <div class="end-actions">${bottomButton('chronicle','Read the chronicle')}${bottomButton('replay','Replay this line')}${bottomButton('new','Begin a new line',true)}</div>
      </div>`;
      return;
    }
    const head=heading();
    edict.innerHTML=`<div class="decision">
        <div class="wax">${icon(['crown','rings','quill'][s.phase],42)}</div>
        <div class="phase">${label(`${D.actNames[s.phase]} &nbsp;·&nbsp; ${s.phase+1} / 3`)}</div>
        <h2 tabindex="-1">${head.title}</h2>
        <p class="story">${head.text}</p>
        <div class="choices">${offerList.map(choiceCard).join('')}</div>
        <p class="hint">${head.hint}</p>
      </div>`;
  }
  function render(announce=false) {
    const s=state;
    offerList=D.choices(s);
    const n=Math.min(s.turn+1,D.REIGNS);
    $('#time').innerHTML=`<span class="year">Year ${D.year(s)}</span>
      <span class="reign">Reign ${n} of ${D.REIGNS}</span>
      <span class="progress" aria-hidden="true">${A.many(D.REIGNS,i=>`<b class="${i<s.turn?'done':i===s.turn?'current':''}"></b>`)}</span>`;
    renderTree();
    renderMeters();
    renderEdict();
    if(announce) {
      const h=$('#edict h2');
      h.focus({preventScroll:true});
      const latest=s.logs.at(-1);
      $('#announcement').textContent=`${latest?latest.story:''} ${s.meters.map((v,i)=>D.pillars[i]+' '+v).join(', ')}. Year ${D.year(s)}. ${h.textContent}. ${s.ending?s.ending.story:heading().text}`;
      $('#edict').scrollTop=0;
      if(window.innerWidth<=800 || window.scrollY>0) window.scrollTo(0,0);
    }
  }
  function show(title,contents,wide=false) {
    if(!dialog.open) lastButton=document.activeElement;
    dialog.classList.toggle('wide',wide);
    $('#contents').innerHTML=`<h2 id="modalHeading">${title}</h2>${ornament()}${contents}`;
    if(!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
    $('.close').focus({preventScroll:true});
  }
  function close() {
    if(dialog.open) dialog.close();
    if(lastButton?.isConnected) lastButton.focus({preventScroll:true});
  }
  function profile(i) {
    const item=people[i],p=item.p;
    const s=state, current=i>=2?offerList[i-2]:null;
    const status=i>=2?(item.role==='suitor'?`House ${house(p).name} · ${house(p).seat}`:
      `${kinship[p.rank]} · Claim ${p.claim}`):(i===0?item.sub:`Consort of ${people[0].title}`);
    const description= i<2?(i===0?`The royal line of Veyr rules from Ashkeep. ${s.phase===0?'The three children below the linked rings share this bloodline.':`The court faces a challenge from ${s.rival.name}.`}`:
      `This union secured ${house(p).gift} from ${house(p).seat}.`):
      item.role==='suitor'?`House ${house(p).name} is ${D.relationship(s.relations[p.house]).toLowerCase()}. ${house(p).pact}`:
      `${p.name} is the ${kinship[p.rank].toLowerCase()} of ${people[0].title} and ${people[1].title}.`;
    show(item.title,`<div class="dossier">
      ${miniature({...p,age:item.age},item.role,item.role==='suitor'?house(p).color:null)}
      ${label(`${D.traits[p.trait].name} · Age ${item.age}`)}
      ${subtitle(status)}
      <p>${description}</p>
      ${item.role==='child'?`<p class="voice">${D.voices[p.trait]}</p>`:''}
      ${p.id===s.appointed?`<p>The council’s record reads “${s.logs.at(-1).deed}” The pledge raised this claim by 15.</p>`:''}
      ${current?`<p>${current.detail}</p>${choiceCard(current,i-2)}`:''}
    </div>`);
  }
  function allianceList() {
    return `<div class="allies">${D.houses.slice(0,4).map((h,i)=>`<div><span style="color:${h.color}">${icon(h.mark,20)}</span><b>${h.name}</b><span>${D.relationship(state.relations[i])}</span></div>`).join('')}</div>`;
  }
  function realm() {
    const s=state;
    show('The realm',`<p>Each pillar can hold up to 100. A single empty pillar ends the dynasty.</p>
      ${s.meters.map((v,i)=>`<div class="pillar">${sigil(meterIcons[i],28)}<div><b>${D.pillars[i]} · ${v} / 100</b><p>${meterLore[i]}</p></div></div>`).join('')}
      ${subtitle('The neighbouring houses')}${allianceList()}
      <p>Each rank above neutral adds 3 to the dowry’s main benefit. Each rank below neutral costs 3. Your last consort’s house sits out the next marriage.</p>
      ${bottomButton('close','Return to court',true)}`);
  }
  function chronicle() {
    const s=state;
    let logs='';
    for(let i=0;i<s.logs.length;i+=3) {
      const entries=s.logs.slice(i,i+3);
      const king=entries[0].chosen;
      const spouse=entries[1]?.spouse;
      logs=`<article class="record"><div class="pair">
        ${miniature(king,'ruler')}<div>${label(`Reign ${i/3+1} · ${entries[0].year}`)}
        ${subtitle(D.monarch(king)+(spouse?' & '+spouse.name:''))}
        <p>Children of ${entries[0].parents.map(p=>p.name).join(' and ')} · ${entries[0].children.map(p=>p.name).join(', ')}</p>
        </div></div>
        ${entries.map(e=>`<div class="entry"><b>${e.year}</b><div>${e.event?`<strong>${e.event}</strong>`:''}<p>${e.story}</p><div class="effects">${displayDeltas(e.delta)}</div></div></div>`).join('')}</article>`+logs;
    }
    show('Royal chronicle',`
      <div class="summary">${s.ending?`<h3>${s.ending.title}</h3><p>${s.ending.story}</p>`:''}
      ${allianceList()}</div>
      ${logs}
      <article class="record">${label('The founding line · 842')}
        ${subtitle(`${D.monarch((s.logs[0]?.parents||s.parents)[0])} & ${(s.logs[0]?.parents||s.parents)[1].name}`)}
        <p>A fire in the hall of Ashkeep leaves the throne empty. The surviving court meets under an elm and vows to hold the valleys together for twelve reigns.</p></article>
      ${bottomButton('close','Return to court',true)}`,true);
  }
  function help() {
    show('How to play',`<p>Guide House Veyr from 842 to 1202. Keep Unity, Treasury and Guard above zero through twelve 30-year reigns. Time moves only when you decide.</p>
      <div class="instruction">${sigil('crown',28)}<div>${subtitle('1. Choose a sovereign')}<p>The rings join spouses. Solid branches lead to their children. A higher claim brings more Unity. The strongest unchosen heir becomes your rival.</p></div></div>
      <div class="instruction">${sigil('rings',28)}<div>${subtitle('2. Arrange a marriage')}<p>Dotted branches show three possible spouses. Your match sends aid. The least friendly rejected house backs your rival.</p></div></div>
      <div class="instruction">${sigil('quill',28)}<div>${subtitle('3. Settle the dispute')}<p>After 28 years of marriage, send an adult child to negotiate. Your envoy gains 15 claim and the council’s pledge. Next reign, honouring it gives 6 Unity. Breaking it costs 4.</p></div></div>
      <p>Inspect a portrait for details. Select the pillars to see your alliances. Point to or focus a decision to preview its effects. All bonuses are included. Each pillar stops at 100.</p>
      <p class="keys"><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> Decide &nbsp; <kbd>C</kbd> Chronicle &nbsp; <kbd>R</kbd> Restart &nbsp; <kbd>?</kbd> Help &nbsp; <kbd>Esc</kbd> Close</p>
      ${bottomButton('close','Return to court',true)}`);
  }
  function restart() {
    show('Restart the dynasty?',`<p>This will erase the current chronicle. Replay the same families and disputes with the same choices, or begin with new faces and rivalries.</p>
      <div class="restart-actions">${bottomButton('replay','Replay this line',true)}${bottomButton('new','Begin a new line')}${bottomButton('close','Keep playing')}</div>`);
  }
  function select(index,confirmed=false) {
    const choice=offerList[index];
    if(!choice) return;
    const risk=danger(choice);
    if(risk>=0&&!confirmed) {
      show('The last decree',`<p>${choice.title} will bring ${D.pillars[risk]} to zero. ${meterLore[risk]}</p>
        <button class="action primary" data-go="confirm" data-index="${index}">Accept this ending</button>${bottomButton('close','Reconsider')}`);
      return;
    }
    close();
    D.apply(state,index);
    render(true);
  }
  function act(go,i) {
    if(document.hidden) return;
    switch(go) {
      case 'portrait': profile(i); break;
      case 'chronicle': chronicle(); break;
      case 'help': help(); break;
      case 'realm': realm(); break;
      case 'restart': restart(); break;
      case 'replay':
      case 'new':
        close();
        state=D.create(go==='new'?((Date.now()^Math.floor(Math.random()*4294967296))>>>0):state.initial);
        render(true);
        break;
      case 'close': close(); break;
      case 'choose': select(i); break;
      case 'confirm': select(i,true); break;
    }
  }
  function preview(index) {
    if(dialog.open) return;
    document.querySelectorAll('[data-person]').forEach(el=>el.classList.toggle('highlight',Number(el.dataset.person)===index));
    renderMeters(offerList[index]?.delta);
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('button[data-go]');
    if(!button) return;
    if(event.detail>1 && button.dataset.go==='choose') return;
    act(button.dataset.go,Number(button.dataset.index));
  });
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.metaKey||event.ctrlKey||dialog.open||event.repeat||document.hidden) return;
    const key=event.key.toLowerCase();
    if(['1','2','3'].includes(key)) select(Number(key)-1);
    else if(key==='?'||key==='h') help();
    else if(key==='r') restart();
    else if(key==='c') chronicle();
    else return;
    event.preventDefault();
  });
  $('#edict').addEventListener('pointerover',e=>{
    if(e.pointerType==='touch') return;
    const card=e.target.closest('.choice');
    if(card&&!card.contains(e.relatedTarget)) preview(Number(card.dataset.index));
  });
  $('#edict').addEventListener('pointerout',e=>{
    const card=e.target.closest('.choice');
    if(card&&!card.contains(e.relatedTarget)) preview(-1);
  });
  $('#edict').addEventListener('focusin',e=>{if(e.target.matches('.choice')) preview(Number(e.target.dataset.index));});
  $('#edict').addEventListener('focusout',e=>{if(e.target.matches('.choice')) preview(-1);});
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog) return;
    const box=dialog.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) close();
  });
  document.addEventListener('visibilitychange',()=>{
    document.body.classList.toggle('sleeping',document.hidden);
    if(document.hidden) preview(-1);
  });
  $('#brandMark').innerHTML=A.mark();
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  $('#scenery').innerHTML=landscape();
  paperGrain();
  render();
})();

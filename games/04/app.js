'use strict';
const $=id=>document.getElementById(id);
const E=Republic, saveKey='orsena.president.1';
let s=E.fresh(), audio=false, panel='', choice=0, timer, saved=true, fromSummons=false, heldSave=null;
const dlg=$('dialog');
try {
  const raw=localStorage.getItem(saveKey);
  if(raw!==null){
    const restored=E.restore(raw);
    if(restored)s=restored;
    else {heldSave=raw;saved=false;}
  }
} catch {saved=false;}
const labels={cash:'Treasury',growth:'Growth',inflation:'Inflation',house:'Parliament',press:'Press trust',tension:'Tension',workers:'Workers',growers:'Farmers',families:'Families',traders:'Merchants',finance:'Finance',interior:'Interior',foreign:'Foreign affairs'};
const names={finance:'Seda Renn',foreign:'Tala Vor',interior:'Iven Cor'};
const date=t=>['Spring','Summer','Autumn','Winter'][t%4]+' '+(1961+Math.floor(t/4));
const num=n=>String(n).padStart(2,'0');
const sign=n=>n>0?'+'+n:String(n).replace('-','−');
const money=n=>(n<0?'−':'')+'₭'+Math.abs(n)+'B';
const act=(id,text,cls='',attrs='')=>`<button type="button" class="${cls}" data-act="${id}" ${attrs}>${text}</button>`;
const ico=(id,i,label)=>act(id,icon(i,22),'round',`aria-label="${label}" title="${label}"`);
const cue=k=>{if(audio) window.OfficeAudio?.cue(k)};
function toast(text){$('toast').textContent=text;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2900)}
function save(){
  if(heldSave!==null)return;
  try{localStorage.setItem(saveKey,JSON.stringify(s));saved=true;}
  catch{saved=false;toast('Storage unavailable. Use Menu to export your term.');}
}
function downloadSave(data,name){
  const url=URL.createObjectURL(new Blob([data],{type:'application/json'})),link=document.createElement('a');
  link.href=url;link.download=name+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function effects(e){
  return `<div class="effects">${Object.entries(e).filter(([,n])=>n).map(([k,n])=>`<span class="${(n>0)!==['inflation','tension'].includes(k)?'good':'bad'}">${labels[k]} <b>${sign(n)}${k==='cash'?'B':''}</b></span>`).join('')}</div>`;
}
function midnightEdition(){
  const r=s.sitting;
  return r&&s.phase!=='end'&&r.after===s.history.length?Midnight.context(r):null;
}
function sessionJournal(h){
  const r=s.sitting;
  if(!r||r.after!==h.turn+1)return '';
  const count=Chamber.tally(r);
  return `<div class="sit-journal"><small>Special sitting · ${date(h.turn)}</small><h3>${r.outcome?Chamber.names[r.outcome]:'Negotiations in progress'}</h3>
    <p>${count.seats} pledged + ${count.swing} swing votes${count.absent?' · '+count.absent+' abstentions':''}</p>
    ${r.outcome?effects(r.delta):''}${sessionLink()}</div>`;
}
function render(){
  const issue=E.brief(s), h=s.history.at(-1), done=s.phase==='end';
  window.OfficeAudio?.setTension(s.tension);
  const stats=[['opinion','people','Approval',E.approval(s)+'%'],['budget','coin','Treasury',money(s.cash)],['budget','chart','Growth',sign(s.growth)+'%'],['house','bank','Parliament',s.house+'<small>/100</small>'],['map','flag','Tension',s.tension+'%']];
  $('mast').innerHTML=`<div class="mast-inner"><div class="brand">${crest()}<div>The President<small>Republic of Orsena</small></div></div><div class="stats">${stats.map(([a,i,l,v])=>act(a,`${icon(i,25)}<span><small>${l}</small>${v}</span>`,'stat')).join('')}</div><div class="actions">${ico('audio',audio?'sound':'mute',audio?'Mute audio':'Enable audio')}${ico('help','help','How to play')}${ico('menu','menu','Game menu')}</div></div>`;
  const top=`<div class="folio"><span>${icon('calendar',17)} ${date(s.turn)}</span><span>${done?'Election night':`Brief ${num(s.turn+1)} <em>/ 12</em>`}</span></div>`;
  let page='';
  if(s.phase==='desk'){
    page=`<h1>${issue.title}</h1><div class="illustration">${scene(issue.art)}</div><p class="lead">${issue.body}</p>
    <div class="rule">Your decision</div><div class="choices">${issue.choices.map((c,i)=>act('pick'+i,`<kbd>${'ABC'[i]}</kbd><strong>${c.label}</strong><span class="cost">${c.votes!=null?icon('bank',16):''}${c.effects.cash?sign(c.effects.cash)+'B':''}</span>${icon('chev',18)}`,'choice')).join('')}</div>`;
  }else if(!done){
    page=`<div class="result"><div class="stamp ${h.ok?'':'failed'}">${!h.ok?'Defeated':h.tally!=null?'Passed':'Signed'}</div><div class="eyebrow">Dispatch from Bellor</div><h1>${h.headline}</h1><p class="lead">${h.result}</p>
    <div class="rule">Season in review</div><div class="approval"><span>${midnightEdition()?.outcome?'Before the sitting':'Public approval'}</span><strong>${h.approval}% <em>(${sign(h.swing)})</em></strong></div>${effects(h.delta)}
    ${h.tally!=null?`<p>Parliament voted ${h.tally} in favor and ${100-h.tally} against.</p>${Midnight.voteRecord(h)}`:''}
    ${h.ledgers.filter(x=>x.text.includes(' · ')).map(x=>`<p class="echo">${x.text}</p>`).join('')}
    ${act('details','See how these figures changed '+icon('arrow',17),'link')}</div>
    ${midnightEdition()?.outcome?`<p class="echo">${Chamber.names[s.sitting.outcome]} · Approval after the sitting <b>${E.approval(s)}%</b></p>`:''}
    ${(s.history.length===1&&!s.sitting)||E.pending(s)?sessionLink():''}
    ${s.turn===11&&E.pending(s)?'<p>Finish the parliamentary division before the election count.</p>':act('next',(s.turn===11?'Count the votes':'Continue to '+date(s.turn+1))+' '+icon('arrow'),'primary wide')}`;
  }else{
    const r=E.election(s);
    page=`<div class="result"><div class="eyebrow">The final count</div><h1>${r.won?'A second mandate':r.share===50?'A tied election':'Voss takes the palace'}</h1>
    <div class="illustration">${scene('assembly')}</div><div class="approval"><strong>You · ${r.share}%</strong><strong>${E.round(100-r.share)}% · Voss</strong></div><div class="meter election"><i style="width:${r.share}%"></i></div>
    <p class="lead">${r.won?'The palace porter puts your brass nameplate back on the gate. You have won another three years.':r.share===50?'Neither candidate has won a majority. The caretaker council will preside over a new ballot.':'The brass nameplate comes off the palace gate before breakfast. You leave a letter in the top drawer for your successor.'}</p>
    ${act('count','Inspect the returns '+icon('arrow',18),'link')}
    ${s.sitting?.outcome?act('other-count','Did the Midnight Session change the election? '+icon('arrow',18),'link'):''}</div>${act('reset','Play a new term '+icon('arrow'),'primary wide')}`;
  }
  const storageNote=heldSave!==null?act('menu','Unrecognized save protected · Open menu to manage saves','storage-warning'):'';
  $('dossier').innerHTML=`<div class="clip"></div>${top}${storageNote}${page}`;
  const special=midnightEdition();
  const news=special?ChamberPress.editions(special).post[0]:done?(E.election(s).won?'President wins a second term':'Election ends a turbulent term'):h?.headline||'A new hand at the helm';
  const edition=special?'Midnight extra':done?'Election special':h?date(h.turn):'Inaugural edition';
  $('side').innerHTML=act('map',`<img src="atlas.svg" alt="Political map of Orsena and the Veyran strait"><span class="expand">${icon('expand',19)}</span><span class="tape"></span>`,'map paper','aria-label="Explore the national map"')+
    act('press',`<div class="masthead">The Bellor Post</div><div class="edition"><span>Vol. ${61+Math.floor(s.turn/4)} · No. ${num(s.turn+1)}</span><span>${edition}</span><span>5 copper</span></div><div class="story"><div class="print">${scene('assembly')}</div><div><h2>${news}</h2><span class="read">Read the press ${icon('arrow',16)}</span></div></div>`,'newspaper paper');
  if(s.phase!=='end'||s.sitting)$('side').insertAdjacentHTML('beforeend',sessionLink());
  const tabs=[['desk','pen','Briefing'],['budget','coin','Budget'],['house','bank','Parliament'],['cabinet','case','Cabinet'],['opinion','people','Public'],['journal','book','Journal']];
  if(!done||s.sitting)tabs.splice(1,0,['sitting','ballot',s.sitting?.outcome?'Record':'Crisis']);
  $('tools').innerHTML='<nav aria-label="Desk files">'+tabs.map(([a,i,l])=>act(a,icon(i,22)+`<span>${l}</span>`,'tab '+(a==='desk'?'active':''))).join('')+'</nav>';
}
function close(){dlg.close();panel=''}
function show(id,title,html,soft=false){
  const scroll=dlg.scrollTop, focus=document.activeElement?.dataset.act;
  panel=id;
  dlg.innerHTML=`<div class="modal-top"><span>Office of the President</span>${ico('close','close','Close')}</div><h2 id="modal-heading">${title}</h2>${html}`;
  if(!dlg.open)dlg.showModal();
  dlg.scrollTop=soft?scroll:0;
  if(soft&&focus)dlg.querySelector('[data-act="'+focus+'"]')?.focus({preventScroll:true});
  else dlg.querySelector('button').focus({preventScroll:true});
}
const meter=n=>`<div class="meter"><i style="width:${n}%"></i></div>`;
const row=(a,b)=>`<div class="line"><strong>${a}</strong><b>${b}</b></div>`;
function detail(h){return `<p>${h.result}</p>${Midnight.voteRecord(h)}${h.ledgers.map(l=>`<div class="entry">${l.text}${effects(l.effects)}</div>`).join('')}`}
function openFile(id,soft=false){
  const b=E.balance(s), issue=E.brief(s), h=s.history.at(-1), locked=s.phase!=='desk';
  const display=(title,html)=>show(id,title,html,soft);
  const note=locked?'<p class="note">This season is closed. Review the signed record below.</p>':'';
  switch(id){
    case 'preview':{
      const c=issue.choices[choice],t=E.votes(s,c),bill=c.votes!=null;
      display(c.label,`<p class="lead">${c.detail}</p><div class="rule">Expected direct effects</div>${effects(c.effects)}
      ${bill?`<div class="note">${row('Parliament · 51 needed',t+' votes')}${meter(t)}${t<51?'This bill will fail. A lost vote costs public support, press trust and three seats.':'The whip expects this bill to pass.'}</div>`:''}
      ${Midnight.partnerAdvice(c)}
      ${c.later?`<p class="hint">${icon('clock',18)} Further consequences expected in ${date(s.turn+c.later.after)}.</p>`:''}
      <p class="hint">Budget balance ${sign(b.net)}B${s.whip?' · Grants −4B, press −2':''}${s.consult?' · Favor from '+names[s.consult]:''}</p>
      ${E.pending(s)?'<p class="note">The House is still in emergency session. Finish the division before signing another order.</p>'+sessionLink():
        `<div class="bottom">${act(fromSummons?'sitting':'close','Back','secondary')}${bill?act('lobby',s.whip?'Cancel grants':'Lobby +9 · 4B','secondary'):''}${act('sign',bill?'Call vote':'Sign order','primary')}</div>`}`);break;}
    case 'details':display(h.label,detail(h));break;
    case 'budget':display('National budget',`${row('Treasury',money(s.cash))}${row('Growth / inflation',sign(s.growth)+'% / '+s.inflation+'%')}${row('Tax revenue',money(b.taxes))}${row('Services & interest','−'+(b.spend+b.interest)+'B')}${row('Quarterly balance',sign(b.net)+'B')}${note}
      <p>Each step costs 2B per season. Your allocations carry forward. Borrowing below zero costs 1B interest per 10B of debt, rounded up.</p>
      ${[['Clinics','Families, workers and Interior loyalty'],['Public works','Jobs, growth and inflation'],['Diplomacy','Lower tension and Foreign Affairs loyalty']].map(([l,d],i)=>`<div class="entry"><strong>${l}</strong><p>${d}</p><div class="segment">${['Cut','Standard','Expand'].map((v,j)=>act('fund'+i+j,v,s.budget[i]===j?'chosen':'',`aria-pressed="${s.budget[i]===j}" ${locked?'disabled':''}`)).join('')}</div></div>`).join('')}${act('close','Return to desk','primary wide')}`);break;
    case 'house':display('Parliament',`${sessionLink()}${row('Government support',s.house+' / 100')}${meter(s.house)}<p>Bills need 51 votes. Support shifts with your choices, the economy and cabinet loyalty. A successful vote brings two more deputies to your side.</p>${note}
      ${locked?(h.tally==null?'Last order required no vote.':row(h.label,h.tally+' votes')):issue.choices.filter(c=>c.votes!=null).map(c=>row(c.label,E.votes(s,c)+' votes')).join('')||'<p>This brief needs no parliamentary vote.</p>'}
      ${!locked&&issue.choices.some(c=>c.votes!=null)?`<p>District grants secure nine votes this season. They cost 4B and two points of press trust even if you sign an executive order.</p>${act('lobby',s.whip?'Withdraw district grants':'Promise district grants','primary')}`:''}
      ${Midnight.partners()}`);break;
    case 'cabinet':display('The cabinet',`<p>A minister with at least 40 loyalty can grant one favor per term. One favor per season, at a cost of 10 loyalty. Below 30, dissent leaks to the press.</p>${note}`+E.ministers.map((m,i)=>`<div class="entry">${row(names[m]+' · '+labels[m],s[m]+'%')}${meter(s[m])}<p><i>${cabinetAdvice(m)}</i></p><p>${['Bring five extra deputies to a vote.','Recover 5B in outstanding tax receipts.','Open a quiet channel to Veyra. Tension falls by 14.'][i]}</p>${act('favor'+m,s.used.includes(m)?'Favor used':s[m]<40?'Too little loyalty':s.consult===m?'Cancel favor':'Call in favor','secondary',locked||s.used.includes(m)||s[m]<40?'disabled':'')}</div>`).join(''));break;
    case 'opinion':display('Public opinion',`${row('National approval',E.approval(s)+'%')}${row(s.phase==='end'?'Final vote':'If polling closed today',E.election(s).share+'%')}<p>Groups remember large swings in support. A recent grievance deepens the next loss or blunts a recovery for three seasons.</p>`+E.groups.map((g,i)=>`<div class="entry">${row(labels[g]+' · '+E.weights[i]+'% of voters',s[g]+'%')}${meter(s[g])}<p>${s.memory[g].slice(-3).map(m=>m.title+' ('+sign(m.swing)+')').join(' · ')||'No major changes on record.'}</p></div>`).join(''));break;
    case 'map':display('Republic of Orsena',`<img class="atlas" src="atlas.svg" alt="Orsena, its towns and the coast of Veyra">${row('Tension with Veyra',s.tension+'%')}${meter(s.tension)}<p>${s.tension>=70?'Inspections at sea are costing us 3B a season.':s.tension>=60?'War insurance is driving up prices and squeezing growth.':'Merchant ships are crossing the strait without a military escort.'} Tension above 59 damages trade. At 70 the Veyran navy begins inspections.</p>${act('opinion','View the electorate '+icon('arrow',16),'link')}`);break;
    case 'press':{
      const ctx=midnightEdition();
      if(ctx){
        display('Midnight extra',ChamberPress.render({...ctx,readOnly:true})+sessionLink()+row('Press trust',s.press+'%')+meter(s.press)+act('journal','Browse past editions '+icon('arrow',16),'link'));
        break;
      }
      display('The Bellor Post',`<div class="eyebrow">The independent morning paper</div><h3>${h?.headline||'A new hand at the helm'}</h3><p>${h?.result||'Yesterday, under a fine rain, Orsena swore in its new president. The crowd on Palace Street was thinner than expected. Half of it, we learned, was waiting for the bakery to open.'}</p><div class="rule">From the editorial desk</div><p><i>${editorial(h)}</i></p>${row('Press trust',s.press+'%')}${meter(s.press)}<p>${s.press<35?'Our editorial board demands an inquiry. Every season of mistrust costs you families and parliamentary support.':s.press>=65?'The editorial board has backed the government, bringing more deputies and families onside.':'Our editors reserve judgment. At 65, favorable coverage wins support. Below 35, hostile editorials cost it.'}</p>${act('journal','Browse past editions '+icon('arrow',16),'link')}`);break;
    }
    case 'journal':display('Presidential journal',`<p>${s.history.length} of 12 briefs resolved. ${s.queue.length?'Further consequences expected in '+s.queue.map(q=>date(q.turn)+' ('+q.from+')').join(', ')+'.':''}</p>`+s.history.slice().reverse().map(x=>sessionJournal(x)+`<details><summary>${date(x.turn)} · ${x.title}</summary><h3>${x.headline}</h3>${detail(x)}</details>`).join(''));break;
    case 'other-count':{
      if(s.phase==='end'&&s.sitting?.outcome)display('The other count',Midnight.electionFile());
      break;}
    case 'count':{
      const r=E.election(s);
      display('Election returns',r.rows.map(a=>row(labels[a.g]+' · turnout '+a.turnout+'%',a.support+'%')).join('')+row('Turnout-weighted base',r.base+'%')+row('Press',sign(r.press))+row('Economy',sign(r.economy))+row('Debt',sign(r.debt))+row('Foreign relations',sign(r.peace))+row('Challenger’s advantage','−3')+row('Your share',r.share+'%')+
        (s.sitting?.outcome?act('other-count','Compare without the sitting '+icon('arrow',17),'secondary wide'):''));break;}
    case 'help':display('How to play',`<p>Keep the presidency through twelve seasons. Win more than half the vote against Nera Voss in winter 1963.</p><h3>One decision per season</h3><p>Choose A, B or C to review a proposal. Nothing takes effect until you sign or call a vote. Bills marked ${icon('bank',16)} need 51 deputies. Review your budget and cabinet before signing.</p><h3>The Midnight Session</h3><p>Press <kbd>M</kbd> or open Crisis to investigate a disputed dissolution. You can play once between the first order and the election. Choose a three-minute sitting or negotiate without the timer. Your earlier bread policy determines which witness you can call.</p><h3>What voters remember</h3><p>Approval reflects four groups. Their memories affect turnout. The economy, debt, tension and press trust also count. Voss starts with a three-point advantage.</p><p>Money is in billions of Orsenan crowns. Growth and inflation are annual rates. The journal tracks delayed consequences.</p><p><kbd>A</kbd> <kbd>B</kbd> <kbd>C</kbd> Review options · <kbd>Enter</kbd> Continue a report · <kbd>Esc</kbd> Close · <kbd>?</kbd> Help</p>`);break;
    case 'menu':{
      const protectedFile=heldSave!==null;
      const status=protectedFile?'The existing save could not be read. It is still in this browser. Autosave is paused to protect it. Export your current term before leaving.':
        saved?'Your term saves automatically in this browser.':'Browser storage is unavailable. Export to keep your progress.';
      display('Game menu',`<p>${status}</p>
        <div class="menu">
          ${act('export','Export current term','secondary')}
          ${s.sitting?act('checkpoint','Export before the sitting · '+date(s.sitting.turn),'secondary'):''}
          ${act('import','Restore from file','secondary')}
          ${protectedFile?act('original','Download unrecognized save','secondary')+act('replace','Replace protected save with current term','secondary danger'):''}
          ${act('help','How to play','secondary')}
          <a class="secondary" href="extras/archive/index.html">Compare alternate terms · load an export</a>
          <a class="secondary" href="extras/summit/index.html">Play The Summit · companion game</a>
          ${act('reset','Start a new term','secondary danger')}
        </div>
        ${s.sitting?'<p class="hint">The earlier export ends with the last seasonal report before the crisis. Restore it to try different negotiations.</p>':''}`);
      break;}
    case 'reset':display('Start a new term?',`<p>This replaces your current term and its journal. Export your save first if you want to keep it.</p><div class="bottom">${act('close','Cancel','secondary')}${act('export','Export save','secondary')}${act('confirm','Start over','primary')}</div>`);break;
  }
}
function perform(a,viaSummons=false){
  if(a==='sitting'||(E.pending(s)&&(a==='sign'||(a==='next'&&s.turn===11)))){
    if(dlg.open)close();
    Midnight.open();return;
  }
  if(a.startsWith('pick')&&s.phase==='desk'){fromSummons=viaSummons;choice=Number(a.slice(-1));cue('select');openFile('preview');return}
  if(a==='audio'){audio=!audio;window.OfficeAudio?.enable(audio);render();return}
  if(a==='close'||a==='desk'){close();window.scrollTo(0,0);return}
  if(a==='export'||a==='checkpoint'){
    const copy=a==='export'?s:E.beforeSession(s);
    if(copy)downloadSave(JSON.stringify(copy),'Orsena-'+(copy.turn+1)+(a==='checkpoint'?'-before-midnight':''));
    return;
  }
  if(a==='original'&&heldSave!==null){downloadSave(heldSave,'Orsena-original');return}
  if(a==='replace'&&heldSave!==null){
    if(confirm('Overwrite the unrecognized save in this browser? Download it first if you want to keep it.')){
      const original=heldSave;
      heldSave=null;save();
      if(!saved)heldSave=original;
      render();openFile('menu');
    }
    return;
  }
  if(a==='import'){
    const f=document.createElement('input');f.type='file';f.accept='.json';
    f.onchange=async()=>{const file=f.files[0];if(!file)return;
      let data;
      try{data=file.size<=400000&&E.restore(await file.text());}
      catch{alert('The save could not be read. Your term is unchanged.');return;}
      if(data&&confirm('Replace this term with the save from '+date(data.turn)+'?')){s=data;close();save();render();}
      if(!data)alert('That file is not a valid Orsena save. Your term is unchanged.');
    };f.click();return;
  }
  if(a==='lobby'||a.startsWith('fund')||a.startsWith('favor')){
    if(s.phase!=='desk')return;
    if(a==='lobby')s.whip=!s.whip;
    if(a.startsWith('fund'))s.budget[+a[4]]=+a[5];
    if(a.startsWith('favor'))s.consult=s.consult===a.slice(5)?null:a.slice(5);
    save();cue('select');openFile(panel,true);return;
  }
  if(['sign','next','confirm'].includes(a)){
    if(a==='sign'){if(!E.sign(s,choice))return;cue('stamp')}
    if(a==='next'){if(!E.next(s))return;cue(s.phase==='end'?(E.election(s).won?'win':'lose'):'advance')}
    if(a==='confirm'){s=E.fresh();cue('paper')}
    close();save();render();window.scrollTo(0,0);$('dossier').setAttribute('tabindex','-1');$('dossier').focus({preventScroll:true});
    const convene=a==='sign'&&fromSummons;
    fromSummons=false;
    if(convene)Midnight.open();
    return;
  }
  cue('paper');openFile(a);
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(el&&!el.disabled)perform(el.dataset.act);else if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||dlg.open||$('sitting').open)return;
  const i='abc'.indexOf(e.key.toLowerCase());
  if(i>=0&&s.phase==='desk'){e.preventDefault();perform('pick'+i)}
  if(e.key.toLowerCase()==='m'&&(s.phase!=='end'||s.sitting)){e.preventDefault();perform('sitting')}
  if(e.key==='?')perform('help');
  if(e.key==='Enter'&&s.phase==='report'&&e.target.tagName!=='BUTTON'){e.preventDefault();perform('next')}
});
render();
function editorial(h){
  if(!h)return 'The oath takes eleven seconds. The bread queue takes three hours. Which clock will the new government watch?';
  if(!h.ok)return 'A majority is a number, not a mood. Somewhere between the cabinet table and the division bell, the palace lost count.';
  if(s.cash<0)return 'The Treasury calls it a bridge loan. The public deserves to know what is on the other bank.';
  if(s.tension>=60)return 'An insurer on the quay now charges more for the crossing than a sailor earns on it. We would like the Foreign Ministry to explain the arithmetic.';
  return [
    ['Open silos make splendid photographs. We sent a reporter back the next morning to count the sacks left for seed.',
    'Our first loaf from across the strait came wrapped in a customs notice. Who gets to set the price of the next one?',
    'An official price is easy enough to print. We tried to buy six loaves at that price yesterday. We came home with two.'],
    ['A rigger can now stop a crane. Can he stop it twice and keep his job?','If the public owns the hoists, perhaps it might be allowed to see the yard’s books.','The port is working. We will print the first interview with a dockworker as soon as the guards let us through.'],
    ['The crews are home. The guns are still trained on the bank. We would like to know when they, too, will come home.',
    'Our correspondent counted fourteen plates at supper and fourteen idle boats in the morning.','Two surveyors, two flags, one tape measure. For once the arrangements make sense.'],
    ['A minister now holds a key once kept in the palace. Who has the spare?','Two signatures on paper will be a comfort to the families of a man who needed help yesterday.','An office open all night is hardly a constitution. What happens when the president sleeps?'],
    ['Our transport editor took the coach to the ceremony. He missed the first speech by a day.','The railway now runs where the freight pays best. There is a name for the people left on the platform. Voters.','We suggest the minister ride the last bus down the pass before signing the next maintenance estimate.'],
    ['The city owes the valley more than the assessed value of a field.','A small announcement in this edition lists the names of the boatmen who brought our staff to work.','The foreign engineers have gone home. We understand their pumps have stayed behind.'],
    ['There are two versions of the agreement at sea. We have asked both ministries for a chart.','The strait is quiet. No one at the fish auction believes quiet is free.','A maritime agreement looks formidable in a frame. We are sending a copy to the smallest boat in Lume.'],
    ['The flood families have at last been given a microphone. We intend to keep ours switched on.','A minister has taken responsibility. A photographer has supplied us with a rather longer list of guests.','Our legal desk finds no clause in the settlement that prevents this newspaper from asking questions.'],
    ['It will take more than one turbine to light the villages whose river has been diverted.','We traded a fishing ground for heat. A fisherman at Lume asks what he is meant to put on his stove.','The power minister recommends candles. Our reporter found the ministry blazing with light at half past nine.'],
    ['School walls are an excellent start. The next order should concern teachers.','A child in the afternoon shift asked whether the morning pupils get the other half of the lesson.','A factory can teach a trade. We hope it will leave a little time for history.'],
    ['The photograph is finally in print. The most interesting detail is the part the official photographer cut away.','We have received the secretary’s resignation. The question we asked was who signed the order.','The president answered the question on air. We have asked for the papers all the same.'],
    ['The accounts are public. In this edition we publish a blank column beside them for your own calculations.','The dividend appears to have arrived just in time for the ballot. The bill will follow it.','Three minutes of unscripted radio have revealed more about the provinces than a year of official tours.']
  ][h.turn][h.index];
}
function cabinetAdvice(m){
  if(m==='finance')return s.cash<8?'“If we borrow now, interest comes out of every budget that follows.”':s.inflation>=5?'“Higher prices are erasing pay rises. Let the works program cool.”':'“Keep a reserve. Every billion we spend now is a choice we lose next winter.”';
  if(m==='foreign')return s.tension>=45?'“Open a channel before the underwriters close the strait.”':'“A calm crossing leaves room for a bargain. A gunboat leaves room for one mistake.”';
  const g=E.groups.reduce((a,b)=>s[b]<s[a]?b:a);
  return '“'+labels[g]+' are our weakest constituency at '+s[g]+'%. Pay attention to what they remember.”';
}

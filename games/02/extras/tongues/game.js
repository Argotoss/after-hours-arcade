(() => {
  'use strict';
  const {meanings,clans,families,initial,apply}=Tongues;
  const {icon,write}=Marks;
  const byId=id=>document.getElementById(id);
  const title=text=>text[0].toUpperCase()+text.slice(1);
  const roman=['I','II','III','IV'];
  const labels=['Origins','Drift','Trade','Translate'];
  const scenes=['One hearth','Three clans','Open roads','The accord','A shared record'];
  const panel=byId('paper'),modal=byId('modal');
  let s=initial(), artworkSplit, bookTab='words', priorFocus;
  const drafts=new Map();
  const compact='(max-width: 760px), (max-aspect-ratio: 1/1) and (max-width: 1220px)';
  const lastChangeCount=()=>{
    const last=s.history[s.history.length-1];
    return last?last.before.reduce((n,words,i)=>n+words.filter((w,j)=>w!==last.after[i][j]).length,0):0;
  };
  const home=()=>families[s.index].name;
  const complete=()=>s.results.length>s.round;
  const status=text=>{byId('live').textContent=text;};
  const action=(act,label,content,cls='',attrs='')=>
    `<button type="button" class="${cls}" data-action="${act}" aria-label="${label}" ${attrs}>${content}</button>`;
  const button=(act,content,cls='',attrs='')=>
    `<button type="button" class="${cls}" data-action="${act}" ${attrs}>${content}</button>`;
  const chip=i=>`<span class="chip" style="--clan:${clans[i].color}">${icon(clans[i].icon,21)}</span>`;
  const form=(word,i=0)=>`<span class="form">${write(word,i)}<b>${word}</b></span>`;
  const foot=(label,act,ico='next',disabled=false,extra='')=>
    `<footer>${extra}${button(act,`<span>${label}</span>${icon(ico,21)}`,'primary',disabled?'disabled':'')}</footer>`;
  const chapter=(kicker,heading,blurb)=>`<div class="opening"><div class="kicker"><i></i>${kicker}<i></i></div>
    <h2 tabindex="-1">${heading}</h2><p>${blurb}</p></div>`;
  const label=(first,last='')=>`<div class="label"><strong>${first}</strong>${last}</div>`;
  const pressed=on=>'aria-pressed="'+on+'"';
  const law=rule=>`${rule[0]} <span aria-hidden="true">→</span><span class="sr">becomes</span> ${rule[1]}`;
  function texture() {
    const tile=document.createElement('canvas');
    tile.width=tile.height=116;
    const c=tile.getContext('2d'),img=c.createImageData(116,116);
    let z=493;
    for(let i=0;i<img.data.length;i+=4){
      z=Math.imul(z,16807)>>>0;
      const col=z%2?255:12;
      img.data[i]=img.data[i+1]=img.data[i+2]=col;img.data[i+3]=(z>>>24)%17;
    }
    c.putImageData(img,0,0);
    document.documentElement.style.setProperty('--grain','url('+tile.toDataURL()+')');
  }
  function top() {
    byId('journey').innerHTML=labels.map((n,i)=>
      `<li class="${s.phase>i?'done':s.phase===i?'current':''}" ${s.phase===i?'aria-current="step"':''}><span>${s.phase>i?icon('check',14):roman[i]}</span>${n}</li>`).join('');
    byId('year').innerHTML=`<b>Year ${s.years}</b><span>${scenes[s.phase]}</span>`;
  }
  function paint() {
    if(artworkSplit!==!!s.phase) {
      artworkSplit=!!s.phase;
      Basin.paint(byId('land'),artworkSplit);
    }
    const current=s.phase===3?s.puzzles[s.round].clan:-1;
    const labels=Basin.sites.map(([x,y],j)=>{
      const i=j-1, origin=!j, locked=!s.phase&&!origin;
      const place=origin?'Hearthvale':clans[i].home;
      const phrase=origin?s.roots[s.focus]:s.phase?s.dialects[i][s.focus]:'';
      const text=origin?home():clans[i].name;
      const color=origin?'#79481a':clans[i].color;
      const selected=s.phase===2&&(i===s.trade.from||i===s.trade.to)||s.phase===3&&current===i;
      return action('settlement',locked?'Explore '+place:place+', '+text+' for '+meanings[s.focus]+' is '+phrase,
        `${icon(origin?'sun':clans[i].icon,17)}<span>${locked?place:origin?'Old '+text:text}</span>${locked?'':'<b>'+phrase+'</b>'}`,
        `place ${locked?'camp':''} ${selected?'active':''} ${origin?'origin':''}`,
        `data-id="${j}" style="left:${x/12}%;top:${(y+(j===2?30:37))/8.5}%;--clan:${color}"`);
    });
    byId('captions').innerHTML=labels.join('');
    const route=(a,b,cls)=>{
      const key=Tongues.pair(a,b);
      const d=Basin.routes[key];
      return `<g class="${cls}"><path class="under" d="${d}"/><path class="line" d="${d}"/></g>`;
    };
    byId('trails').innerHTML=(s.phase===1?[1,2,3].map(i=>route(0,i,'trail')).join(''):'')
      +s.paths.map(t=>route(t.from+1,t.to+1,'linked')).join('')
      +(s.phase===2?route(s.trade.from+1,s.trade.to+1,'future'):'');
  }
  function lens() {
    const key=meanings[s.focus],first=s.roots[s.focus];
    const focus=`<div class="word-skip">
      ${action('prev','Previous word',icon('left',18),'skip','title="Previous word (←)"')}
      ${action('pickWord','Choose a word to trace, now '+key,icon(key,27)+'<span>'+title(key)+'</span>','chosen')}
      ${action('next','Next word',icon('right',18),'skip','title="Next word (→)"')}
      </div>`;
    const detail=s.phase===0
      ?action('edit','Edit the first word for '+key,
        `<div><small>Old ${home()}</small><b>${first}</b></div>${write(first)}${icon('pen',16)}`,'founder')
      :clans.map((clan,i)=>{
        const word=s.dialects[i][s.focus];
        const last=s.history[s.history.length-1];
        const loan=s.paths.find(t=>t.to===i&&t.word===s.focus);
        const old=loan?loan.old:last&&s.phase===1?last.before[i][s.focus]:word;
        const diff=old!==word?'<span class="was">'+old+' → </span>':'';
        return action('trace',clan.name+' word history for '+key,
          `<small>${clan.name}</small>${write(word,i+1)}<b>${diff}${word}</b>`,'reading');
      }).join('');
    byId('lens').innerHTML=focus+`<div class="readings">${detail}</div>`+
      action('trace','Word history',icon('scroll',22)+'<span>History</span>','history','title="Word history (H)"');
  }
  function origins() {
    const familyButtons=families.map((f,i)=>button('family',f.name,'',`data-id="${i}" ${pressed(s.index===i)}`)).join('');
    const words=meanings.map((w,i)=>action('root','Edit '+w+', '+s.roots[i],
      icon(w,23)+`<span><small>${title(w)}</small><b>${s.roots[i]}</b></span>${icon('pen',13)}`,
      'root',`data-id="${i}" ${pressed(s.focus===i)}`)).join('');
    return chapter('Chapter I · Origins','A common tongue',
      'Three clans share a valley and twelve words. Shape their language before they travel apart.')
      +`<div class="canvas-block">${label('Founding language',action('shuffle','Generate twelve new roots',icon('shuffle',16)+'New words','text-button'))}
      <div class="tabs families">${familyButtons}</div></div>
      <div class="roots">${label('First words','<span>Tap a word to edit</span>')}<div class="root-grid">${words}</div></div>`
      +foot('Split the clans','split','fork');
  }
  const driftTitles=['Beyond the pass','A century apart','The last winter'];
  const driftIntro=[
    'Each clan has found a way to write. Choose one sound change per clan. Every matching word will shift.',
    'The first changes have taken hold. Choose the sounds that the next generation will inherit.',
    'Smoke rises across the water. Choose one last set of changes before the traders sail.'
  ];
  function marked(word,rule) {
    return Array.from(word,ch=>ch===rule[0]?'<em>'+rule[1]+'</em>':ch).join('');
  }
  function drift() {
    const age=s.history.length;
    const cards=clans.map((clan,i)=>{
      const choice=s.draft[i][s.selected[i]], rule=choice.rule;
      const example=choice.examples.includes(s.focus)?s.focus:choice.examples[0];
      const word=s.dialects[i][example];
      const controls=s.draft[i].map((o,j)=>button('law',law(o.rule),'law',`data-id="${i}" data-index="${j}" ${pressed(s.selected[i]===j)}`)).join('');
      return `<section class="clan-card" style="--accent:${clan.color}">
        <div class="clan-title">${chip(i)}<div><h3>${clan.name}</h3><span>${clan.script}</span></div>
          <div class="laws" role="group" aria-label="${clan.name} sound change">${controls}</div></div>
        <div class="example">
          ${action('focus','Trace '+meanings[example],icon(meanings[example],17)+title(meanings[example]),'example-link',`data-id="${example}"`)}
          <span>${word} → <b>${marked(word,rule)}</b></span>
          <small>${choice.examples.length} word${choice.examples.length===1?'':'s'}</small>
        </div></section>`;
    }).join('');
    return chapter('Drift · '+(age+1)+' of 3',driftTitles[age],driftIntro[age])+
      `<div class="cards">${cards}</div>`+foot('Pass 100 years','advance','next',false,
        `<div class="footnote">${age?button('log',icon('scroll',16)+lastChangeCount()+' words changed · Review history','text-button'):'Tap a settlement to study its script.'}</div>`);
  }
  function trade() {
    const offers=Tongues.availableTrades(s),t=s.trade;
    const routes=[];
    for(const o of offers){
      if(!routes.some(r=>r.from===o.from&&r.to===o.to))routes.push(o);
    }
    routes.sort((a,b)=>a.from-b.from||a.to-b.to);
    const current=offers.filter(o=>o.from===t.from&&o.to===t.to);
    const routeChoices=routes.map(o=>button('route',
      `${clans[o.from].name} ${icon('next',16)} ${clans[o.to].name}`,'route',
      `data-id="${o.from}" data-index="${o.to}" ${pressed(o.from===t.from&&o.to===t.to)}`)).join('');
    const gifts=current.map(o=>button('gift',icon(meanings[o.word],16)+title(meanings[o.word]),
      'gift',`data-id="${o.word}" ${pressed(t.word===o.word)}`)).join('');
    const last=s.paths[0],source=clans[t.from],dest=clans[t.to];
    const intro=last?`${clans[last.to].name} now says <b>${last.loan}</b> for ${meanings[last.word]}. Connect the third clan to unlock the trade tablets.`
      :lastChangeCount()+' words changed this century. Open a route and lend a word. The receiver writes the new sound in its own script.';
    return chapter('Trade · '+(s.paths.length+1)+' of 2',last?'One last crossing':'The traders return',intro)
      +`<section>${label('Sender → Receiver')}<div class="route-grid">${routeChoices}</div></section>
        <section>${label('Choose a loanword')}<div class="gift-grid">${gifts}</div></section>
        <div class="preview">${label(dest.name+' · '+meanings[t.word],'<span>From '+source.name+'</span>')}
          <div class="loan">${form(t.old,t.to+1)}${icon('next',25)}${form(t.loan,t.to+1)}</div>
          ${t.ending?'<p class="footnote">To keep the words distinct, '+source.name+' adds the trade ending −'+t.ending+'.</p>':''}</div>`
      +foot(last?'Send & unlock tablets':'Send the traders','trade','boat');
  }
  const stories=[
    ['A line in the rock','A mason has scratched a meeting place onto a broken lintel. The first line catches the dawn.'],
    ['A curl of bark','A sealed reed case floats downstream. Inside, a strip of bark names a gift for the gathering.'],
    ['A shell in wax','A skiff arrives at low tide. Three tiny stamps on its cargo tell the crew where to meet.']
  ];
  const phrases=[
    ['Beneath the','leave','at the'],
    ['Under the','share','by the'],
    ['Follow the','and carry','to the']
  ];
  function sentence(keys,clan) {
    const [sky,gift,place]=keys.map(k=>meanings[k]);
    const [a,b,c]=phrases[clan];
    return a+' '+sky+(clan===2?' ':', ')+b+' '+gift+' '+c+' '+place+'.';
  }
  function puzzle() {
    const {clan,keys}=s.puzzles[s.round], words=s.dialects[clan];
    const solved=complete(), all=s.answers.every(k=>k!==-1);
    const letters=s.shown||solved||s.round===0;
    const parts=keys.map((k,i)=>{
      const correct=s.correct[i];
      const feedback=correct?'right':s.checked?'wrong':'';
      const choice=Array.from({length:4},(_,j)=>{
        const id=i*4+j;
        return button('answer',icon(meanings[id],19)+title(meanings[id]),'answer',
          `data-id="${id}" ${pressed(s.answers[i]===id)} ${correct?'disabled':''}`);
      }).join('');
      return `<section class="inscription ${feedback}">
        <div class="signs"><span>${phrases[clan][i]}</span>
        ${write(words[k],clan+1)}${letters?'<b>'+words[k]+'</b>':'<span class="sr">Word '+(i+1)+' in '+clans[clan].script+'. Use Show sounds to read.</span>'}
        ${feedback?'<span class="result">'+icon(correct?'check':'close',17)+'<span class="sr">'+(correct?'Correct':'Try again')+'</span></span>':''}</div>
        <div class="options" role="group" aria-label="${phrases[clan][i]}">${choice}</div>
      </section>`;
    }).join('');
    const info=solved?sentence(keys,clan):s.checked?'Matching words stay locked. Check the remaining signs against the '+clans[clan].name+' column in your lexicon.':stories[clan][1];
    return chapter('Tablet '+(s.round+1)+' of 3 · '+clans[clan].name,solved?'A message read':stories[clan][0],info)
      +`<div class="clues">${button('book',icon('book',17)+'Lexicon','text-button')}
      ${s.round&&!solved?button('reveal',icon('eye',17)+(s.shown?'Hide sounds':'Show sounds'),'text-button'):'<span>Read from top to bottom</span>'}</div>
      <div class="parts">${parts}</div>`+
      (solved?foot(s.round===2?'Seal the accord':'Next tablet','continue','seal'):
        foot('Check translation','check','check',!all||s.checked,
          '<div class="footnote">'+(s.round?'Use the lexicon to match each sign.':'Match the sounds to the '+clans[clan].name+' column in the lexicon.')+'</div>'));
  }
  function finale() {
    const clean=s.results.filter(r=>r.attempts===1).length;
    const messages=s.puzzles.map(({clan,keys},i)=>`<div class="message">${chip(clan)}<div><h3>${clans[clan].name}<small>${s.results[i].attempts===1?'First reading':s.results[i].attempts+' readings'}</small></h3><p>${sentence(keys,clan)}</p></div></div>`).join('');
    const n=s.dialects.flat().filter((w,j)=>w!==s.roots[j%12]).length;
    return chapter('The accord · Year 300','Three voices, one pact',
      'The clans keep their own scripts. Every market now opens with all three messages read aloud.')
      +`<div class="messages">${messages}</div>
      <div class="summary"><div><b>${n}/36</b>changed forms</div><div><b>${s.paths.length}</b>loanwords</div><div><b>${clean}/3</b>first tries</div></div>
      ${button('log',icon('scroll',18)+'Read the full history','text-button')}`
      +foot('Begin a new family','again','replay',false,button('retry','Replay these roots','subtle'));
  }
  function render(change=false) {
    const old=document.activeElement;
    const dataset=old?.dataset||{};
    const match=dataset.action&&[dataset.action,dataset.id,dataset.index];
    top();paint();lens();
    byId('chapter').innerHTML=[origins,drift,trade,puzzle,finale][s.phase]();
    panel.dataset.phase=s.phase;
    if(change){
      panel.scrollTop=0;
      panel.querySelector('h2').focus({preventScroll:true});
      if(matchMedia(compact).matches) {
        const y=panel.getBoundingClientRect().top;
        if(y<0||y>innerHeight*.45) panel.scrollIntoView({block:'start'});
      }
    } else if(match&&!old.isConnected) {
      const replacement=[...document.querySelectorAll('[data-action]')].find(e=>
        e.dataset.action===match[0]&&e.dataset.id===match[1]&&e.dataset.index===match[2]);
      if(replacement) replacement.focus({preventScroll:true});
    }
  }
  function chooseWord(i) {
    s.focus=(i+12)%12;
    render();
    status(title(meanings[s.focus])+' in Old '+home()+' is '+s.roots[s.focus]+'.');
  }
  function newGame(index,words) {
    drafts.clear();s=initial(index,words);
    render(true);
    window.scrollTo(0,0);
  }
  function dialog(titleText,body,wide=false) {
    const shown=modal.open;
    if(!shown)priorFocus=document.activeElement;
    modal.classList.toggle('wide',wide);
    byId('dialogBody').innerHTML=`<div class="modal-head"><h2 id="modalHeading">${titleText}</h2>
      ${action('close','Close',icon('close',23),'close')}</div>`+body;
    if(!shown) modal.showModal();
    else modal.querySelector('.close').focus({preventScroll:true});
    modal.scrollTop=0;
  }
  function close() {
    modal.close();
    if(priorFocus?.isConnected)priorFocus.focus({preventScroll:true});
  }
  function edit(i) {
    s.focus=i;
    render();
    dialog('The word for '+meanings[i],
      `<div class="edit-sign" id="sample">${write(s.roots[i])}</div>
      <div class="editor"><label for="newWord">Old ${home()} spelling</label>
      <input id="newWord" value="${s.roots[i]}" type="text" autocomplete="off" spellcheck="false" maxlength="7" autocapitalize="off" aria-describedby="reason">
      <p id="reason" role="status">Use 2 to 7 letters from A to Z, including a vowel.</p>
      ${button('save','Keep this word','primary')}</div>`);
    byId('newWord').select();
  }
  function validate() {
    const value=byId('newWord').value.trim().toLowerCase();
    const duplicate=s.roots.indexOf(value);
    const error=!/^[a-z]{2,7}$/.test(value)||!/[aeiou]/.test(value)
      ?'Use 2 to 7 letters from A to Z, including a vowel.'
      :duplicate!==-1&&duplicate!==s.focus?'That already means '+meanings[duplicate]+'. Choose a different word.':'';
    byId('sample').innerHTML=/^[a-z]{1,7}$/.test(value)?write(value):'';
    byId('reason').textContent=error||'This word will travel with all three clans.';
    byId('newWord').setAttribute('aria-invalid',!!error);
    modal.querySelector('[data-action=save]').disabled=!!error;
    return error?'':value;
  }
  function guide() {
    dialog('A short field guide',`<div class="guide">
      <p>Follow twelve words from a shared hearth to the first treaty. A game takes a few minutes. The valley waits for your next decision.</p>
      <h3>1 · Speak</h3><p>Pick a founding language or write your own roots. Tap a word to change its spelling. Split the clans when you are ready.</p>
      <h3>2 · Listen</h3><p>Choose one rule for each clan in each century. If <b>k → g</b>, every k in every word becomes g. The map shows the present. The examples on the page preview the next century.</p>
      <h3>3 · Trade</h3><p>Send a word across each of two routes. The receiver keeps its alphabet and borrows the visiting sound. Identical words and confusing matches are left out.</p>
      <h3>4 · Read</h3><p>Each trade tablet has a sky sign, a gift and a destination. Correct choices stay locked after you check. Compare all three with the sender’s column in the lexicon. You can reveal the sounds at any time.</p>
      <h3>Keys</h3><p>Use Tab and Enter to choose. Left and right arrows change the word on the map. L opens the lexicon, H shows word history, ? opens this guide and Escape closes a page.</p>
      <p class="fine">This fictional world runs offline. A run lives in this tab until you restart or reload.</p></div>
      ${button('close','Return to the valley','primary')}`);
  }
  function book(tab='words') {
    bookTab=tab;
    let body;
    if(tab==='words') {
      const th=['Old '+home(),...(s.phase?clans.map(c=>c.name):[])];
      const rows=meanings.map((w,i)=>{
        const words=[s.roots[i],...s.dialects.map(row=>row[i])];
        const cells=words.map((word,j)=>`<td class="${s.phase===3&&s.puzzles[s.round].clan===j-1?'column':''}">
          ${form(word,j)}${s.paths.some(t=>t.to===j-1&&t.word===i)?'<small>Borrowed</small>':''}</td>`).join('');
        return `<tr class="${s.focus===i?'seen':''}"><th scope="row">${button('wordRow',icon(w,16)+title(w),'',`data-id="${i}"`)}</th>${cells}</tr>`;
      }).join('');
      const info=s.phase===3?'Read the highlighted '+clans[s.puzzles[s.round].clan].name+' column for this tablet.':'Choose an English meaning to follow the word across time.';
      body=`<p class="intro">${info}</p><div class="word-table"><table><thead><tr><th>Word</th>${th.map((text,j)=>'<th class="'+(s.phase===3&&s.puzzles[s.round].clan===j-1?'column':'')+'">'+text+'</th>').join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
    } else if(tab==='timeline') {
      const periods=s.history.map(event=>{
        const lines=event.rules.map((rule,i)=>{
          const n=event.before[i].filter((w,j)=>w!==event.after[i][j]).length;
          const j=event.before[i].findIndex((w,k)=>w!==event.after[i][k]);
          return `<div class="log-row"><strong>${clans[i].name}</strong><b>${law(rule)}</b><span>${event.before[i][j]} → ${event.after[i][j]}</span><small>${n} words</small></div>`;
        }).join('');
        return `<section class="record"><h3>Year ${event.years}</h3>${lines}</section>`;
      }).join('');
      const deals=s.paths.map(t=>`<p><b>${clans[t.from].name} → ${clans[t.to].name}</b> &nbsp; ${title(meanings[t.word])} changed from <i>${t.old}</i> to <b>${t.loan}</b>.</p>`).join('');
      body=`<div class="guide"><h3>Year 0 · The first hearth</h3>
        <p>The twelve words of Old ${home()} fill a single wooden tablet.${s.phase?' Its readers take three paths out of the valley.':''}</p>
        ${periods}${deals?'<h3>Trade across the basin</h3>'+deals:''}</div>`;
    } else {
      const alphabet=Array.from(new Set([...s.roots,...s.dialects.flat()].join(''))).sort();
      const alphabets=[{name:'Old '+home(),script:'Hearth signs',craft:'Charcoal and soft wood preserve the first sounds in the valley.'},...(s.phase?clans:[])];
      body=`<div class="guide"><p>One mark stands for one sound. Read each line from left to right.</p>${alphabets.map((c,i)=>
        `<h3>${c.name} · ${c.script}</h3><p>${c.craft}</p>
        <div class="alphabet">${alphabet.map(a=>form(a,i)).join('')}</div>`).join('')}</div>`;
    }
    const sections=[['words','Words'],['scripts','Scripts'],['timeline','Chronicle']];
    dialog('The lexicon',`<div class="tabs book-tabs">${sections.map(([key,name])=>button('bookTab',name,'',`data-tab="${key}" ${pressed(key===tab)}`)).join('')}</div>${body}`,true);
  }
  function trace(i=s.focus) {
    const cards=s.dialects.map((words,j)=>{
      const changes=s.history.map(h=>{
        const before=h.before[j][i],after=h.after[j][i];
        return `<div class="step"><small>${h.years}</small><span>${before===after?'unchanged':law(h.rules[j])}</span><b>${after}</b></div>`;
      }).join('');
      const loans=s.paths.filter(t=>t.word===i&&t.to===j).map(t=>
        `<div class="step"><small>Trade</small><span>from ${clans[t.from].name}</span><b>${t.loan}</b></div>`).join('');
      return `<section class="branch"><h3>${chip(j)}${clans[j].name} ${form(words[i],j+1)}</h3>${changes}${loans}</section>`;
    }).join('');
    dialog('The story of '+meanings[i],`<div class="baseword">${icon(meanings[i],30)} Old ${home()} ${form(s.roots[i])}</div>
      ${cards||'<p class="intro">The clans still share this word. Each century will add a new line to its history.</p>'}
      <div class="links">${button('book',icon('book')+'Lexicon','text-button')}${button('showWord','Show on map '+icon('next',17),'text-button',`data-id="${i}"`)}</div>`);
  }
  function settlement(id) {
    if(!id) {trace();return;}
    const j=id-1,c=clans[j];
    const place=[
      'Beyond the northern pines, a seam of red stone splits into thin sheets. A child can carry a whole winter’s stories in a satchel.',
      'At a bend in the southern river, reeds grow taller than houses. Every spring the children cut new pens from the first green shoots.',
      'In a cove to the east, crews collect spiral shells from the dark sand. Each ship keeps a box of them beside the tiller.'
    ][j];
    const word=s.phase?s.dialects[j][s.focus]:s.roots[s.focus];
    dialog(c.home,`<div class="guide"><p>${place}</p><h3>${c.script}</h3><p>${c.craft}</p></div>
      <div class="baseword">${icon(meanings[s.focus],22)} ${title(meanings[s.focus])} ${form(word,j+1)}</div>
      ${button(s.phase?'scripts':'close',s.phase?'Compare scripts':'Return to the valley','primary')}`);
  }
  function restart() {
    dialog('Return to year zero?',`<p class="intro">Restarting clears this family’s words and history. You can also keep the same roots and try a different path.</p>
      <div class="restart-buttons">${button('again','Start fresh','primary')}${button('retry','Replay these roots','subtle')}${button('close','Keep playing','text-button')}</div>`);
  }
  function act(btn) {
    const name=btn.dataset.action, i=Number(btn.dataset.id), j=Number(btn.dataset.index);
    switch(name) {
      case 'prev': chooseWord(s.focus-1);break;
      case 'next': chooseWord(s.focus+1);break;
      case 'root': edit(i);break;
      case 'edit': edit(s.focus);break;
      case 'save': {
        const word=validate(); if(!word)return;
        s.roots[s.focus]=word;close();render();status('Word saved.');break;
      }
      case 'shuffle': s.roots=Tongues.randomRoots();render();status('Twelve new words.');break;
      case 'family':
        if(s.index===i)break;
        drafts.set(s.index,[...s.roots]);s.index=i;
        s.roots=drafts.get(i)||families[i].words.split(' ');render();status('Selected Old '+home()+'.');break;
      case 'split': Tongues.split(s);render(true);status('Three clans have settled the basin.');break;
      case 'focus': chooseWord(i);break;
      case 'law': {
        s.selected[i]=j;
        const chosen=s.draft[i][j];
        if(!chosen.examples.includes(s.focus))s.focus=chosen.examples[0];
        render();status(clans[i].name+' will change '+chosen.examples.length+' words.');break;
      }
      case 'advance': {
        const changed=s.draft.map((d,i)=>d[s.selected[i]].examples).flat();
        if(!changed.includes(s.focus))s.focus=changed[0];
        Tongues.advance(s);
        
        render(true);
        status('Year '+s.years+'. '+changed.length+' words changed.');break;
      }
      case 'route': {
        const available=Tongues.availableTrades(s).filter(o=>o.from===i&&o.to===j);
        s.trade=available.find(o=>o.word===s.trade.word)||available[0];
        s.focus=s.trade.word;render();break;
      }
      case 'gift':
        s.trade=Tongues.availableTrades(s).find(o=>o.from===s.trade.from&&o.to===s.trade.to&&o.word===i);
        s.focus=i;render();break;
      case 'trade': {
        const t=s.trade;
        if(Tongues.trade(s)){render(true);status(clans[t.to].name+' adopted '+t.loan+' for '+meanings[t.word]+'.');}
        break;
      }
      case 'answer':if(!complete()&&!s.correct[Math.floor(i/4)]){s.answers[Math.floor(i/4)]=i;s.checked=false;render();}break;
      case 'check':{
        if(!complete()&&!s.answers.includes(-1)){
          const solved=Tongues.check(s);render(true);
          status(solved?'Correct. '+sentence(s.puzzles[s.round].keys,s.puzzles[s.round].clan):'Some signs need another look.');
        }break;
      }
      case 'reveal':s.shown=!s.shown;render();break;
      case 'continue':if(complete()){Tongues.next(s);render(true);}break;
      case 'guide':guide();break;
      case 'restart':restart();break;
      case 'close':close();break;
      case 'book':case 'pickWord':book();break;
      case 'wordRow':trace(i);break;
      case 'trace':trace();break;
      case 'showWord':close();chooseWord(i);if(matchMedia(compact).matches)window.scrollTo(0,0);break;
      case 'bookTab':if(bookTab!==btn.dataset.tab)book(btn.dataset.tab);break;
      case 'scripts':book('scripts');break;
      case 'log':book('timeline');break;
      case 'settlement':settlement(i);break;
      case 'again':if(modal.open)close();newGame((s.index+1)%families.length);break;
      case 'retry':if(modal.open)close();newGame(s.index,s.roots);break;
    }
  }
  byId('tools').innerHTML=action('book','Lexicon',icon('book',21)+'<span>Lexicon</span>','tool','title="Lexicon (L)"')
    +action('guide','Field guide',icon('help',21)+'<span>Guide</span>','tool','title="Field guide (?)"')
    +action('restart','Restart',icon('replay',21),'tool reset','title="Restart"');
  document.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(btn&&!btn.disabled)act(btn);
    if(e.target===modal){
      const b=modal.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)close();
    }
  });
  document.addEventListener('input',e=>{if(e.target.id==='newWord')validate();});
  document.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
    if(modal.open) {
      if(e.target.id==='newWord'&&e.key==='Enter'){e.preventDefault();act(modal.querySelector('[data-action=save]'));}
      return;
    }
    if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
      e.preventDefault();chooseWord(s.focus+(e.key==='ArrowLeft'?-1:1));
    } else if(e.key==='?')guide();
    else if(e.key.toLowerCase()==='l')book();
    else if(e.key.toLowerCase()==='h')trace();
  });
  // Simulation time advances exclusively on a decision. Freeze visual transitions offscreen, too.
  document.addEventListener('visibilitychange',()=>document.body.classList.toggle('paused',document.hidden));
  texture();render();
})();

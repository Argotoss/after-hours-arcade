/* A turn applies one regular substitution to every matching sound in a clan.
   Only non-merging changes are offered, so a tablet always has one reading. */
const Tongues = (() => {
  'use strict';
  const meanings = ['sun','moon','star','cloud','salt','grain','water','fire','tree','gate','tower','boat'];
  const families = [
    {name:'Aru', words:'sala neri tika moku pira talu sena kuru pali tora kima savu'},
    {name:'Ketra', words:'keth imra perak duma tista keru mara tori neka patu saku delu'},
    {name:'Omi', words:'ora sulan lumi meka fira nalo sira tevi walo moti luma paru'}
  ];
  const clans = [
    {name:'Koru', home:'Koru Ridge', icon:'hill', color:'#9a3e2a', script:'Stone cuts',
      craft:'On the ridge, masons cut deep, straight lines into tablets of red stone.',
      taste:'kg td pb sz fv rl ae ie ua mn ch nb wm sh'},
    {name:'Miri', home:'Miri Fen', icon:'leaf', color:'#3c6444', script:'Reed hand',
      craft:'Writers in the fen draw a wet reed across bark, linking the letters in a single stroke.',
      taste:'sl ph kh th pf mv nr rl ai eu oe yi ih wl'},
    {name:'Sela', home:'Sela Isles', icon:'boat', color:'#12606e', script:'Shell stamps',
      craft:'Island sailors press curved shells into warm sealing wax before the tide turns.',
      taste:'ts pv kw sv nm lr rh fk ui ao ei dl bm wf'}
  ];
  const sounds = {
    a:'oei', b:'pvf', c:'ksg', d:'tzr', e:'iau', f:'vpw',g:'khj',
    h:'ksf', i:'eya', j:'yzh', k:'ghq', l:'rnw', m:'nbv', n:'mld',
    o:'uae', p:'bfv', q:'kgh', r:'lzd', s:'zht', t:'dsk', u:'oia',
    v:'wfb', w:'vuf', x:'ksh', y:'ijw', z:'sjd'
  };
  const filter = (items,predicate)=>items.filter((x,i)=>items.indexOf(x)===i && predicate(x));
  const distinct = words=>new Set(words).size===words.length;
  const apply = (word,rule)=>word.split(rule[0]).join(rule[1]);
  function hash(text) {
    let n=2166136261;
    for (const ch of text) n=Math.imul(n^ch.charCodeAt(0),16777619);
    return n>>>0;
  }
  function randomRoots() {
    const pool='ptksmlrnv', ends='aeiou', get=s=>s[Math.floor(s.length*Math.random())];
    const words=Array.from({length:12},(_,i)=>pool[i%pool.length]+get(ends)+get(pool)+get(ends));
    for(let i=0;i<words.length;i++) if(words.indexOf(words[i])!==i) words[i]+='n';
    return words;
  }
  function initial(index=0,roots=families[index].words.split(' ')) {
    return {index,roots:[...roots],focus:0,phase:0,years:0,history:[],paths:[],dialects:[],draft:[],
      selected:[0,0,0],trade:{from:0,to:1,word:4},puzzles:[],round:0,answers:[-1,-1,-1],
      checks:0,shown:false,results:[],checked:false,correct:[false,false,false]};
  }
  function choices(state,clan,reserved) {
    const list=state.dialects[clan], age=state.history.length;
    const used=state.history.map(h=>h.rules[clan]);
    const prefs=clans[clan].taste.split(' ');
    const others=Object.entries(sounds).flatMap(([a,ds])=>[...ds].map(b=>a+b));
    const forms=filter(prefs.concat(others),key=>list.some(w=>w.includes(key[0])));
    const options=[];
    forms.forEach((key,i)=>{
      const changed=list.map(w=>apply(w,key));
      if(!distinct(changed))return;
      const examples=list.map((w,j)=>j).filter(j=>list[j]!==changed[j]);
      const vowel='aeiou'.includes(key[0]);
      const n=examples.length;
      const score=(n<2?-17:0) + (n>=3 && n<=6?9:0) - Math.max(0,n-7)*4
        + (vowel===(age===1)?18:0) + (prefs.includes(key)?25-prefs.indexOf(key):0)
        - (reserved.has(key)?47:0) - (used.some(rule=>rule.includes(key[0]))?36:0)
        - (used.some(rule=>rule[0]===key[1])?50:0)
        + (hash(key+list[0]+age+clan+i)%8);
      options.push({rule:key,examples,score});
    });
    // A hand-written family may already contain every near neighbour.
    // In that case introduce a new sound without merging any two words.
    if(options.length<2) {
      for(const src of new Set(list.join(''))) {
        for(const target of 'aeiouywlrnhmksfgdtpbvzjcqx') {
          if(src===target||options.some(o=>o.rule===src+target)) continue;
          if(!distinct(list.map(w=>apply(w,src+target))))continue;
          const examples=list.map((w,j)=>j).filter(j=>list[j].includes(src));
          options.push({rule:src+target,examples,score:-100});
          if(options.length>=2)break;
        }
        if(options.length>=2)break;
      }
    }
    options.sort((a,b)=>b.score-a.score);
    // Always give two possible futures, even with an all-vowel custom lexicon.
    const first=options[0];
    const second=options.find(o=>o.rule[0]!==first.rule[0])||options[1];
    return [first,second].filter(Boolean);
  }
  function prepare(state) {
    const reserved=new Set();
    state.draft=clans.map((_,i)=>{
      const rows=choices(state,i,reserved);
      rows.forEach(o=>reserved.add(o.rule));
      return rows;
    });
    state.selected=[0,0,0];
  }
  function split(state) {
    state.phase=1;
    state.dialects=clans.map(()=>[...state.roots]);
    prepare(state);
  }
  function advance(state) {
    const rules=state.draft.map((d,i)=>d[state.selected[i]].rule);
    const before=state.dialects;
    const after=before.map((words,i)=>words.map(w=>apply(w,rules[i])));
    state.years+=100;
    state.history.push({years:state.years,rules,before,after});
    state.dialects=after;
    if(state.history.length<3) prepare(state);
    else {
      state.phase=2;
      state.trade=availableTrades(state)[0];
      state.focus=state.trade.word;
    }
  }
  function pair(a,b) {return [a,b].sort().join('');}
  function availableTrades(state) {
    const offers=[];
    for(const word of [4,5,6,7,0,1,2,3,8,9,10,11]){
      if(state.paths.some(t=>t.word===word))continue;
      for(let from=0;from<3;from++)for(let to=0;to<3;to++){
        if(from===to||state.paths.some(t=>pair(t.from,t.to)===pair(from,to)))continue;
        const loan=state.dialects[from][word], old=state.dialects[to][word];
        if(state.dialects[to].includes(loan))continue;
        offers.push({from,to,word,loan,old});
      }
    }
    // On a route where every possible import would be ambiguous, the
    // sender adds its own trade ending. The preview records the full form.
    for(let from=0;from<3;from++)for(let to=0;to<3;to++){
      if(from===to||state.paths.some(t=>pair(t.from,t.to)===pair(from,to)))continue;
      if(offers.some(o=>o.from===from&&o.to===to))continue;
      for(const word of [4,5,6,7]) {
        if(state.paths.some(t=>t.word===word))continue;
        const old=state.dialects[to][word];
        const ending=['k','m','s'][from];
        const source=state.dialects[from][word];
        const loan=source+ending;
        if(!state.dialects[to].includes(loan))offers.push({from,to,word,loan,old,ending});
      }
    }
    return offers;
  }
  function trade(state) {
    const {from,to,word}=state.trade;
    const pick=availableTrades(state).find(o=>o.from===from&&o.to===to&&o.word===word);
    if(!pick)return false;
    state.dialects=state.dialects.map(row=>[...row]);
    state.dialects[to][word]=pick.loan;
    state.paths.push(pick);
    state.focus=word;
    if(state.paths.length<2) {
      const offers=availableTrades(state);
      state.trade=offers.find(o=>o.from===to)||offers[0];
      if(state.trade){state.focus=state.trade.word;return true;}
    }
    inscriptions(state);
    return true;
  }
  function inscriptions(state) {
    state.phase=3;
    const last=state.paths[state.paths.length-1];
    const order=[0,1,2].filter(i=>i!==last.to).concat(last.to);
    const h=hash(state.dialects.flat().join('|')+JSON.stringify(state.paths));
    const previous=[];
    state.puzzles=order.map((clan,i)=>{
      const keys=[0,4,8].map((start,j)=>start+((h>>>(i*6+j*2))&3));
      const borrowed=state.paths.filter(p=>p.to===clan);
      const known=new Set();
      for(const p of borrowed.reverse()) {
        const pos=Math.floor(p.word/4);
        if(!known.has(pos)){keys[pos]=p.word;known.add(pos);}
      }
      // A repeated loan in the same slot can still appear on its donor's tablet.
      for(const p of state.paths) {
        const pos=Math.floor(p.word/4);
        if(p.from===clan&&!known.has(pos)&&state.paths.some(q=>q!==p&&q.to===p.to&&Math.floor(q.word/4)===pos)) {
          keys[pos]=p.word;known.add(pos);
        }
      }
      keys.forEach((key,pos)=>{
        if(known.has(pos))return;
        while(previous.some(row=>row[pos]===keys[pos]))keys[pos]=pos*4+(keys[pos]+1)%4;
      });
      previous.push(keys);
      return {clan,keys};
    });
  }
  function check(state) {
    const {keys}=state.puzzles[state.round];
    state.checks++;
    state.checked=true;
    state.correct=keys.map((k,i)=>state.answers[i]===k);
    const solved=state.correct.every(Boolean);
    if(solved)state.results.push({attempts:state.checks,shown:state.shown});
    return solved;
  }
  function next(state) {
    state.round++;
    state.answers=[-1,-1,-1];state.correct=[false,false,false];state.checks=0;state.shown=false;state.checked=false;
    if(state.round===3)state.phase=4;
  }
  return {meanings,families,clans,initial,randomRoots,split,advance,availableTrades,trade,apply,check,next,pair,inscriptions};
})();

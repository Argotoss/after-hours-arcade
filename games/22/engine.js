/* Each save is a set of editorial decisions. Replaying them reconstructs the
   actual editions, accounts and people, without trusting imported HTML. */
window.Press = (() => {
  'use strict';
  const beats = {dock:'Waterfront',rook:'The Rookery',life:'City life',council:'Politics',wire:'Late wire'};
  const keys = Object.keys(beats);
  const slots = ['lead','second','third'];
  const editions = [
    ['September 3','Fair','62°','The shipyards close at noon. Dockers will buy anything about the waterfront.','dock'],
    ['September 10','Drizzle','58°','Meeting halls are full. The tenements want their side of the story told.','rook'],
    ['September 17','Bright','67°','The West Line opens new stands. Street news travels well this week.','life'],
    ['September 24','Windy','60°','Both parties have ordered bundles for their Saturday meetings.','council'],
    ['October 1','Gales','54°','A break in the telegraph gives our late wire a clear run.','wire'],
    ['October 8','Overcast','55°','A fair brings three boatloads of visitors to the waterfront.','dock'],
    ['October 15','Cold','49°','Neighbours are pooling their pennies for news from the Rookery.','rook'],
    ['October 22','Fog','47°','The polls close tonight. City Hall is buying up election editions.','council']
  ];
  const ads = [
    {name:'Classifieds',cash:22,trust:0,care:0,reform:0,note:'Independent notices. No strings attached.'},
    {name:'Vale & Co.',cash:65,trust:-3,care:0,reform:-2,note:'The mayor’s backers buy the foot of the page. −3 trust. Vale gains most where the paper sells well.'},
    {name:'Mutual aid',cash:0,trust:1,care:3,reform:0,note:'Free space for local needs. +1 trust and +3 welfare.'}
  ];
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const clone = obj=>JSON.parse(JSON.stringify(obj));
  function blank(seed,legacy=0) {
    return {seed,legacy,week:1,copies:8400,trust:62,cash:180,poll:46,care:50,issues:[],stage:'desk',counted:0};
  }
  function firstDraft(week) {
    const lead = editions[week-1][4];
    // The opening proof puts the campaign beside the week's high-demand beat.
    // Restored drafts always replace this layout with the editor's saved page.
    const page = week===1?[lead,'council','rook']:[lead,...keys.filter(k=>k!==lead)].slice(0,3);
    return {page,checks:[],picks:{},price:2,ad:0,extra:false};
  }
  function history(s,key) { return s.issues.map(issue=>issue.records[key]); }
  function stories(s) {
    const w=s.week, h=key=>history(s,key);
    const all={
      dock:Dispatches.harbor(w,h('dock')),
      rook:Rookery.story(w,h('rook')),
      life:Dispatches.life(w,h('life')),
      council:CityHall.story(w,h('council'),s.poll),
      wire:Dispatches.wire(w,s.seed)
    };
    for (const key of keys) {
      const o=all[key];
      o.key=key;
      o.beat=beats[key];
    }
    return all;
  }
  function openEdition(s) {
    s.stories=stories(s);
    s.draft=firstDraft(s.week);
    if(s.week>s.legacy) {
      Object.assign(s.draft,Campaign.empty());
      Campaign.investigate(s.stories.council,s.week);
    }
    s.stage='desk';
  }
  function start(seed=Math.floor(Math.random()*65536)) {
    const s=blank(seed);
    openEdition(s);
    return s;
  }
  function checkLeft(d) {return 2 + Number(d.extra) - d.checks.length;}
  function unlocked(d,key,o) {
    return (!o.exclusive||d.verified) && o.requires.every(i=>d.checks.includes(key+'-'+i));
  }
  function copyFor(s,key,d=s.draft) {
    const story=s.stories[key];
    const choice=story.options[d.picks[key]||0];
    return {...story,...choice,body:choice.body||story.body};
  }
  function check(s,key,n) {
    const d=s.draft,story=s.stories[key],id=key+'-'+n;
    if(s.stage!=='desk'||!story?.checks[n]||checkLeft(d)<=0||d.checks.includes(id))return;
    const prior=story.options[d.picks[key]||0];
    d.checks.push(id);
    // Let an additional source extend the same line of reporting. A rival
    // interpretation always remains a separate choice for the editor.
    if(prior.exclusive)return;
    let best=prior;
    for(const o of story.options){
      if(o.requires.length>best.requires.length&&o.requires.includes(n)&&
          prior.requires.every(i=>o.requires.includes(i))&&unlocked(d,key,o))best=o;
    }
    if(best!==prior)d.picks[key]=story.options.indexOf(best);
  }
  function move(d,key,n) {
    const prev=d.page.indexOf(key);
    if(prev>=0) d.page[prev]=d.page[n];
    d.page[n]=key;
  }
  function ledger(s,actual=false,d=s.draft) {
    const items=d.page.map(k=>copyFor(s,k,d)), ad=ads[d.ad];
    const local=Number.isInteger(d.route);
    const market=local && {
      week:s.week,previous:s.issues.at(-1)?.result.wards,items,ad:d.ad,
      route:d.route,price:d.price,trust:s.trust,care:s.care,poll:s.poll
    };
    const interest=editions[s.week-1][4];
    const pick = d.page.indexOf(interest);
    const buzz=pick===0?950:pick>0?420:0;
    const sum=prop=>items.reduce((a,item,i)=>a+item[prop]*(local?Wards.weights[i]:i===0?1.5:1),0);
    const priceImpact=[0,2150,0,-2030][d.price];
    const loyalty=(s.trust-55)*45 + (s.care-50)*15;
    const draw=sum('sales')*235;
    const fatigue=s.issues.length && s.issues.at(-1).draft.page[0]===d.page[0] ? 580:0;
    // Keep street conditions fixed between layouts in a campaign edition.
    const legacyEvent=local?0:(keys.indexOf(d.page[0])+1)*71;
    const surprise = ((s.seed*23+s.week*113+legacyEvent)%17-8)*55;
    const demand=s.copies*.58+3000+loyalty+draw+priceImpact+buzz-fatigue+(actual?surprise:0);
    const run=n=>clamp(Math.round(n/50)*50,2300,35000);
    const copies=run(demand+(local?Wards.draw(market):0));
    const routeDraw=copies-run(demand);
    const revenue=Math.round(d.price*copies/100);
    const printing=90+Math.round(.0075*copies);
    const extra=d.extra?26:0;
    const debt=s.cash<0?15:0;
    const net=revenue+ad.cash-printing-extra-debt;
    const cash=s.cash+net;
    const trust=clamp(s.trust+Math.round(sum('trust'))+ad.trust-(d.price===3?1:0)-(cash<0?2:0),0,100);
    const care=clamp(s.care+Math.round(sum('care'))+ad.care+(d.price===1?2:d.price===3?-1:0),0,100);
    const wards=local?Wards.resolve({...market,copies}):null;
    const poll=wards?Wards.tally(wards).poll:clamp(s.poll+Math.round(sum('reform')*(.55+s.trust/125))+ad.reform,5,95);
    return {copies,revenue,printing,extra,debt,net,cash,trust,care,poll,buzz,fatigue,surprise,ad:ad.cash,wards,routeDraw};
  }
  function publish(s) {
    if(s.stage!=='desk') return;
    const d=clone(s.draft), result=ledger(s,true);
    if(result.wards) {
      // Reprice and redistribute on the *same* morning for the comparison.
      // Never use the published totals as the baseline for the alternate run.
      result.alternate=ledger(s,true,{...d,page:[...d.page].reverse()}).wards;
    }
    const before={},records={};
    for (const field of ['copies','cash','trust','care','poll']) {
      before[field]=s[field];
      s[field]=result[field];
    }
    for (const key of keys) {
      const pos=d.page.indexOf(key);
      records[key]={week:s.week,choice:pos<0?'held':copyFor(s,key).id,slot:slots[pos]||'held'};
    }
    const items=d.page.map(key=>copyFor(s,key));
    s.issues.push({week:s.week,draft:d,records,before,result,items});
    s.stage='result';
  }
  function advance(s) {
    if(s.stage!=='result')return;
    if(s.week===8){s.stage='end';s.counted=0;return;}
    s.week++;openEdition(s);
  }
  function ending(s) {
    const wards=s.issues.at(-1)?.result.wards;
    const winner=wards?Wards.tally(wards).winner:s.poll>50?'Reed':'Vale';
    const count=k=>s.issues.filter(i=>i.draft.page[0]===k).length;
    const ranks=[
      [s.cash<0,'The bank takes the keys','At dawn a bank clerk changes the lock on the counting room. The compositors buy back the type by the pound and start a small paper of their own.'],
      [s.trust<35,'The loudest voice in town','Boys shout your headlines from every platform. At the courthouse a witness asks for a second paper before she believes the first.'],
      [s.trust>=80&&s.care>=76,'A paper of the people','The subscription book no longer has room for street names. Entire houses subscribe together. A brass plate appears on your door, paid for in copper.'],
      [s.cash>=610,'The newspaper baron','You buy the disused sail loft across the road. They knock down the partition on Monday to make room for a second press.'],
      [s.copies>=13500,'King of the newsstands','At the ferry stairs, the last bundle goes before the first boat lands. Your rivals send a man to count the carts.'],
      [s.trust>=82,'The paper of record','The city library orders two copies. One goes in the reading room. The other, wrapped in blue cloth, is set aside for the next century.'],
      [count('rook')>=4,'The Rookery’s own','A thin line of string runs from one tenement window to the next. On it, with wooden pegs, your neighbours hang the Saturday news.'],
      [true,'A fixture on the corner','Your account at the paper mill is renewed for winter. The boy at the corner now folds each copy just so, with the name on the outside.']
    ];
    const [,title,story]=ranks.find(([ok])=>ok);
    const goals=[
      ['A solvent press',s.cash>=250,'Finish with $250'],
      ['Paper of record',s.trust>=80,'Reach 80 trust'],
      ['The city reads',s.copies>=13000,'Sell 13,000 in the final week'],
      ['A place to live',s.care>=75,'Reach 75 welfare'],
      ['Five beats',keys.every(k=>count(k)>0),'Lead with every desk'],
      ['Independent',s.issues.every(i=>i.draft.ad!==1),'Refuse every political ad']
    ];
    return {title,story,winner,goals,local:Rookery.ending(history(s,'rook')),election:CityHall.ending(history(s,'council'),winner),harbor:Dispatches.ending(history(s,'dock'))};
  }
  function dump(s) {
    return JSON.stringify({edition:2,legacy:s.legacy,seed:s.seed,orders:s.issues.map(i=>i.draft),stage:s.stage,
      counted:s.counted,draft:s.stage==='desk'?s.draft:null});
  }
  function checked(s,raw,migrate=false) {
    const valid=(yes)=>{if(!yes)throw Error('Invalid edition');};
    valid(raw && Array.isArray(raw.page)&&raw.page.length===3&&new Set(raw.page).size===3&&raw.page.every(k=>keys.includes(k)));
    valid([1,2,3].includes(raw.price)&&[0,1,2].includes(raw.ad)&&typeof raw.extra==='boolean'&&(!raw.extra||s.cash>=26));
    valid(Array.isArray(raw.checks)&&checkLeft(raw)>=0&&new Set(raw.checks).size===raw.checks.length);
    valid(raw.checks.every(c=>keys.some(k=>s.stories[k].checks.some((_,i)=>c===k+'-'+i))));
    valid(raw.picks && typeof raw.picks==='object' && !Array.isArray(raw.picks));
    const d={page:[...raw.page],price:raw.price,ad:raw.ad,checks:[...raw.checks],picks:{},extra:raw.extra};
    if(s.week>s.legacy)Object.assign(d,migrate?Campaign.empty():Campaign.restore(s.week,raw));
    for(const k of keys) {
      const i=raw.picks[k]??0;
      valid(Number.isInteger(i)&&s.stories[k].options[i]&&unlocked(d,k,s.stories[k].options[i]));
      d.picks[k]=i;
    }
    return d;
  }
  function load(json) {
    const data=JSON.parse(json);
    if(!data||![1,2].includes(data.edition)||!Number.isInteger(data.seed)||data.seed<0||data.seed>65535||!Array.isArray(data.orders)||data.orders.length>8)throw Error('Bad save');
    // A printed issue must retain its receipts, right down to the last cent.
    // Only the open desk and subsequent editions use the new campaign rules.
    const legacy=data.edition===1?data.orders.length:data.legacy;
    if(!Number.isInteger(legacy)||legacy<0||legacy>data.orders.length)throw Error('Bad archive');
    const s=blank(data.seed,legacy);
    openEdition(s);
    for(const raw of data.orders) {
      if(s.stage==='result')advance(s);
      s.draft=checked(s,raw);
      publish(s);
    }
    if(data.stage==='desk'&&s.issues.length<8) {
      if(s.stage==='result')advance(s);
      s.draft=checked(s,data.draft,data.edition===1);
    }else if(data.stage==='end'&&s.issues.length===8)advance(s);
    else if(data.stage!=='result'||!s.issues.length)throw Error('Bad stage');
    if(s.week===8&&s.stage==='result'&&s.issues.at(-1).result.wards) {
      const read=data.counted??0;
      if(!Number.isInteger(read)||read<0||read>Wards.districts.length)throw Error('Bad count');
      s.counted=read;
    }
    return s;
  }
  return {beats,keys,slots,editions,ads,start,openEdition,checkLeft,check,unlocked,copyFor,move,ledger,publish,advance,ending,dump,load};
})();

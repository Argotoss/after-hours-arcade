'use strict';
// A single optional sitting fits between any two resolved orders. Only a
// recorded division can affect a presidency. Negotiations remain reversible.
const Chamber = (() => {
  const members = [
    ['core','Presidential Bench','Cabinet',24,'#24554d','Mira Vale','The Constitution has no page for two orders carrying the same seal. Find out who was in the building when the second one was served.'],
    ['labor','Harbor Labor','Labor',19,'#9b4231','Oren Bell','We unloaded the flour. We can close the quay before the ink dries. Put our people where they can see the count.'],
    ['field','Valley Union','Valley',17,'#99671f','Una Merr','The capital wants a legal opinion. My villages want their seed back before the thaw.'],
    ['port','Mercantile League','Trade',15,'#3b617a','Daro Kell','A warehouse receipt is only worth the law behind it. Tell me whose signature will still be good tomorrow.'],
    ['law','Charter Society','Charter',14,'#75486b','Tess Arven','Show me the register of service. A writ delivered to a sitting house is wastepaper.'],
    ['guard','Frontier List','Frontier',11,'#546137','Brenn Yar','There are two guards at the doors and a thousand people on the steps. Do not make those two men interpret the charter.']
  ].map(([id,name,short,seats,color,leader,quote])=>({id,name,short,seats,color,leader,quote}));
  const deal=(label,cost,effects,exclude,reply)=>({label,cost,effects,exclude,reply});
  const terms={
    labor:[
      deal('Seat union observers',1,{workers:5,traders:-4},'port','Six dockers take the public benches. The merchants close their books.'),
      deal('Guarantee a paid night shift',3,{cash:-4,workers:4},null,'The night crews get their pay. Their deputies stay for the count.')
    ],
    field:[
      deal('Release seed at state cost',2,{cash:-5,growers:6,finance:-4},null,'A sack is weighed on the chamber floor. The delegation puts its names to the motion.'),
      deal('Put villages first in the flour queue',1,{growers:5,families:-4},'labor','The valley signs. Harbor Labor refuses to move a single sack past the city.')
    ],
    port:[
      deal('Protect the import monopoly',1,{cash:3,traders:5,workers:-3},'law','A trade seal falls beside yours. The Charter Society objects to the private clause.'),
      deal('Open the warehouse accounts',3,{press:4,traders:-3,house:1},null,'Kell hands the clerk the heavy ledger. A cashier in the gallery starts taking notes.')
    ],
    law:[
      deal('Submit the palace to an audit',2,{press:6,interior:-7},'guard','The clerk unlocks the state archives. The Frontier List calls its deputies outside.'),
      deal('Fund an independent court',3,{cash:-4,press:5,families:2},null,'A retired judge is sent for. The court will sit in the library at first light.')
    ],
    guard:[
      deal('Put sentries on the press doors',1,{press:-7,interior:5},'law','Yar nods to the guards. The press gallery goes very quiet.'),
      deal('Recall the guards to barracks',2,{tension:4,interior:-4,press:3},null,'The sentries hand over their keys. The galleries stay open.')
    ]
  };
  const names={restored:'The writ is void',accord:'The chamber stands',truce:'A thirty-day reprieve',dissolved:'The lights go out',decree:'The doors are barred'};
  const endings={
    restored:['The witness gives the time. The clerk points to the minutes already on the table. The House was sitting. One by one the guards step away from the doors.',{house:6,press:8,families:4,workers:3}],
    accord:['Two thirds of the House vote to sit through the night. The order is withdrawn without a name on the retraction. Nobody learns who took the second seal.',{house:5,press:3,families:2}],
    truce:['A bare majority buys a month. The deputies leave their coats on the benches so no one can claim they have gone home.',{house:-1,press:-2,finance:-3}],
    dissolved:['At midnight the clerks bind the minutes in black ribbon. By dawn a caretaker committee has recalled Parliament on terms the palace did not write.',{house:-8,press:-6,families:-5,traders:-4,growth:-.4}],
    decree:['The guard locks the doors with the deputies inside. The House survives by decree. The first newspaper in the morning has a blank front page.',{house:2,press:-15,workers:-6,interior:6,foreign:-8}]
  };
  const media={
    open:{votes:2,label:'Open the gallery',effects:{press:6,house:-1}},
    embargo:{votes:6,label:'Hold the edition',effects:{press:-5,house:3}},
    radio:{votes:4,label:'Speak on the radio',effects:{press:2,workers:2}}
  };
  // Two signed delegations bring the disputed order before the chair. A
  // verified witness can defeat the objection without a separate concession.
  const objections={
    0:{
      title:'The grain that went missing',
      text:'The release warrants count more sacks than the night trains carried. Your own deputies refuse to defend a second order until the clerk accounts for the first.',
      offers:[
        {label:'Read out the dispatch sheets',effects:{press:4,interior:-6,finance:-3}},
        {label:'Compensate the grain cooperative',effects:{cash:-4,growers:3,press:-3}}
      ]
    },
    1:{
      title:'A clause in a foreign hand',
      text:'In the margin of the wheat contract someone promised Veyra first refusal on the summer catch. Deputies from Lume have left the bench demanding the original.',
      offers:[
        {label:'Publish the signed translation',effects:{foreign:-7,tension:6,press:4}},
        {label:'Buy out the fishing clause',effects:{cash:-5,traders:-3,workers:4}}
      ]
    },
    2:{
      title:'A second set of fines',
      text:'Millers have produced two different receipts for the same price offense. Your deputies leave the floor to meet them in the lobby.',
      offers:[
        {label:'Name the collectors on the record',effects:{press:4,interior:-8,house:-1}},
        {label:'Refund the disputed fines',effects:{cash:-3,traders:5,workers:-3}}
      ]
    },
    '-1':{
      title:'A missing division list',
      text:'The only printed list of votes on your defeated price bill is missing a column. Several of your own deputies demand a recount.',
      offers:[
        {label:'Read the clerk’s private minutes',effects:{press:4,house:-3}},
        {label:'Commission an independent count',effects:{cash:-4,finance:-4,workers:2}}
      ]
    }
  };
  const objection=r=>objections[r.bread];
  // Keep the procedure number on the signed record. Ordinary v1 saves do
  // not acquire a sitting just by being opened or exported.
  function create(s,timed=true,procedure=3){
    if(!s.history.length||s.phase==='end'||s.sitting||typeof timed!=='boolean')return null;
    if(![1,2,3].includes(procedure))return null;
    const capacity=6+(s.house>=60?1:0)-(s.house<42?1:0);
    const discount={labor:s.workers>=60,field:s.growers>=56,port:s.traders>=60,law:s.press>=58,guard:s.interior>=70};
    const r={after:s.history.length,turn:s.history.length-1,bread:s.picks[0],timed,remaining:180,
      capacity,discount,events:[],deals:{},attempts:[],media:null,evidence:false,outcome:null};
    if(procedure>=2){
      r.procedure=procedure;
      r.dissent=s.press<35?10:s.press>=65?6:8;
      r.walkout=false;
      r.ruling=null;
    }
    return r;
  }
  const offer=(r,id,n)=>{
    const t=terms[id]?.[n];
    return t&&{...t,cost:Math.max(1,t.cost-(r.discount[id]?1:0))};
  };
  const member=id=>members.find(m=>m.id===id);
  function tally(r){
    const blocs=members.map(b=>({...b,support:b.id==='core'||r.deals[b.id]!=null?b.seats:0}));
    const absent=r.walkout&&!r.evidence&&r.ruling===null?r.dissent:0;
    blocs[0].support-=absent;
    const seats=blocs.reduce((a,b)=>a+b.support,0);
    const swing=Math.min(100-seats-absent,media[r.media]?.votes||0);
    // Swing votes have a physical seat on the floor, but are still
    // reported separately from the written promises in the division list.
    let remaining=swing;
    for(const b of blocs){
      b.swing=b.id==='core'?0:Math.min(remaining,b.seats-b.support);
      remaining-=b.swing;
    }
    const yes=seats+swing,threshold=r.evidence?51:67;
    const spent=Object.entries(r.deals).reduce((a,[id,n])=>a+offer(r,id,n).cost,0);
    const projected=r.evidence&&yes>=51?'restored':yes>=67?'accord':yes>=51?'truce':'dissolved';
    return {blocs,yes,seats,swing,absent,threshold,spent,available:r.capacity-spent,projected,actions:r.events.length,left:6-r.events.length};
  }
  function block(r,id,n){
    const t=offer(r,id,n);
    if(!t||r.outcome)return 'The sitting is closed.';
    if(r.events.length>=6)return 'No meetings left.';
    if(r.deals[id]!=null)return 'Withdraw the existing offer first.';
    for(const [a,i] of Object.entries(r.deals)){
      if(a===t.exclude||offer(r,a,i).exclude===id)return 'Conflicts with '+member(a).short+'.';
    }
    if(t.cost>tally(r).available)return 'Need '+t.cost+' influence.';
    return '';
  }
  function attempt(r,action){
    if(!r||r.outcome||r.events.length>=6||typeof action!=='string')return false;
    const values=action.split('/'),[kind,id,arg]=values;
    if(kind==='deal'&&values.length===3&&member(id)&&id!=='core'&&['0','1'].includes(arg)&&!block(r,id,+arg)){
      r.deals[id]=+arg;
      if(r.procedure>=2&&Object.keys(r.deals).length>=2)r.walkout=true;
    }else if(kind==='drop'&&values.length===2&&member(id)&&r.deals[id]!=null)delete r.deals[id];
    else if(kind==='media'&&values.length===2&&!r.media&&Object.hasOwn(media,id))r.media=id;
    else if(kind==='rule'&&values.length===2&&['0','1'].includes(id)&&tally(r).absent)r.ruling=+id;
    else if(kind==='proof'&&values.length===2&&!r.evidence&&['0','1','2'].includes(id)&&!r.attempts.includes(+id)){
      const library=typeof module!=='undefined'?require('./chamber-evidence.js'):window.ChamberEvidence;
      if(!library?.answer)return false;
      r.attempts.push(+id);r.evidence=+id===library.answer(r.bread);
    }else return false;
    r.events.push(action);
    return true;
  }
  function describe(r,a){
    const [kind,id,arg]=a.split('/');
    if(kind==='deal')return member(id).short+' · '+offer(r,id,+arg).label;
    if(kind==='drop')return 'Withdrew the '+member(id).short+' pledge';
    if(kind==='media')return media[id].label;
    if(kind==='rule')return objection(r).offers[id].label;
    return 'Exhibit '+(+id+1)+(r.evidence&&r.attempts.at(-1)===+id?' verified':' challenged');
  }
  const duplicate=r=>({...r,events:[...r.events],attempts:[...r.attempts],deals:{...r.deals}});
  function preview(r,action){
    const copy=duplicate(r);
    return attempt(copy,action)?tally(copy):null;
  }
  // The minutes rebuild the floor as it stood after each meeting. Reuse
  // the original resources, independent of today's budget and loyalties.
  function minutes(r){
    const opening={...r,events:[],deals:{},attempts:[],media:null,evidence:false,outcome:null};
    delete opening.method;
    delete opening.delta;
    if(r.procedure>=2){opening.walkout=false;opening.ruling=null;}
    const record=[opening];
    for(const action of r.events){
      const step=duplicate(record.at(-1));
      if(!attempt(step,action))break;
      record.push(step);
    }
    return record;
  }
  function challenged(r){
    return r.procedure>=3?r.attempts.length-Number(r.evidence):0;
  }
  function settlement(r,method='vote'){
    const result=tally(r);
    const outcome=method==='decree'?'decree':result.projected;
    const effects={},lines=[];
    const append=(label,e)=>{
      lines.push({label,effects:e});
      for(const [k,v] of Object.entries(e))effects[k]=(effects[k]||0)+v;
    };
    append(names[outcome],endings[outcome][1]);
    if(outcome!=='dissolved'&&outcome!=='decree'){
      for(const [id,n] of Object.entries(r.deals)){
        const t=offer(r,id,n);append(t.label,t.effects);
      }
    }
    if(r.media)append(media[r.media].label,media[r.media].effects);
    const rejected=challenged(r);
    if(rejected)append('Retractions in the morning papers · '+rejected,{press:-2*rejected});
    if(r.ruling!=null){
      const ruling=objection(r).offers[r.ruling];
      append(ruling.label,ruling.effects);
    }
    return {outcome,title:names[outcome],text:endings[outcome][0],effects,lines};
  }
  function aftermath(r){
    if(!r.outcome||!(r.procedure>=2)||r.after>=12)return null;
    const reactions={
      restored:[
        'The clerk posts the original minutes in every station. The next crowd at the gates comes to read.',
        {press:3,families:2}
      ],
      accord:[
        'The new register needs a clerk in every district. Rural deputies vote to keep the office public.',
        {cash:-2,growers:3,house:1}
      ],
      truce:[
        'The truce expires. To secure a second month, the whip gives the opposition the accounts committee.',
        {house:-4,press:3,finance:-4}
      ],
      dissolved:[
        'The caretaker committee returns the budget with one page missing. District offices wait for their wages.',
        {growth:-.3,workers:-3,interior:-3}
      ],
      decree:[
        'Every paper in Lume prints the name of a deputy who was locked inside. The opposition boycotts the next division.',
        {house:-6,press:-3,traders:-3}
      ]
    };
    const [text,effects]=reactions[r.outcome];
    return {turn:r.after,from:'The Midnight Session',text,effects};
  }
  // Coalition discipline follows the explicit text of each subsequent
  // measure. A bad harvest or a queued effect cannot break an unrelated pact.
  const causes={labor:'workers',field:'growers',port:'traders',law:'press',guard:'interior'};
  const duration={restored:3,accord:2,truce:1};
  function agreement(r,outcome=r?.outcome){
    if(r?.procedure!==3||!duration[outcome]||r.after>=12)return null;
    return {start:r.after,end:Math.min(11,r.after+duration[outcome]-1)};
  }
  function caucuses(s,c){
    const r=s.sitting,period=agreement(r);
    if(!period)return null;
    const current=s.history.length,expired=current>period.end;
    const partners=Object.keys(r.deals).map(id=>{
      const priority=causes[id];
      const left=s.history.find(h=>h.compact?.defections.includes(id));
      const change=c?.effects[priority]||0;
      const atRisk=!left&&!expired&&change<=-3;
      const shift=left||expired||!Number.isFinite(c?.votes)?0:atRisk?-3:change>=3?2:0;
      return {id,priority,left:left?.turn,atRisk,shift};
    });
    const votes=partners.reduce((total,x)=>total+x.shift,0);
    return {...period,expired,partners,votes};
  }
  function resolve(s,method,change){
    const r=s.sitting;
    if(!r||r.outcome||r.after!==s.history.length||!['vote','decree','timeout'].includes(method))return false;
    if((method==='timeout')!==Boolean(r.timed&&r.remaining===0))return false;
    const bill=settlement(r,method);
    r.method=method;r.outcome=bill.outcome;r.delta={};
    for(const [k,v] of Object.entries(bill.effects)){
      const old=s[k];change(s,k,v);
      if(old!==s[k])r.delta[k]=Math.round((s[k]-old)*10)/10;
      if(r.procedure>=2&&s.memory[k]&&Math.abs(r.delta[k])>=4){
        s.memory[k].push({title:'The Midnight Session',turn:r.turn,swing:r.delta[k]});
      }
    }
    const later=aftermath(r);
    if(later)s.queue.push(later);
    return true;
  }
  function replay(s,record,change){
    if(!record||record.after!==s.history.length||!Array.isArray(record.events)||record.events.length>6)return false;
    const r=create(s,record.timed,record.procedure??1);
    if(!r||!Number.isInteger(record.remaining)||record.remaining<0||record.remaining>180||(!r.timed&&record.remaining!==180))return false;
    for(const a of record.events)if(!attempt(r,a))return false;
    r.remaining=record.remaining;
    s.sitting=r;
    if(record.outcome&&!resolve(s,record.method,change))return false;
    if(!record.outcome&&r.remaining===0)return false;
    return JSON.stringify(r)===JSON.stringify(record);
  }
  return {create,tally,attempt,preview,minutes,settlement,resolve,replay,member,offer,block,describe,names,media,objection,aftermath,agreement,caucuses,causes,challenged};
})();
if(typeof module!=='undefined')module.exports=Chamber;

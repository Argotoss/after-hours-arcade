'use strict';
const Republic = (() => {
  const brief = typeof module !== 'undefined' ? require('./policies.js') : policy;
  const chamber = typeof module !== 'undefined' ? require('./session.js') : Chamber;
  const pending = s=>Boolean(s.sitting&&!s.sitting.outcome);
  function decideSession(s,method){
    if(!chamber.resolve(s,method,change))return false;
    // A favor pencilled in for the next order is void if its sponsor walks out.
    if(s.phase==='desk'&&s.consult&&s[s.consult]<40) s.consult=null;
    return true;
  }
  // Use the same settlement and caps as the final vote. This separate copy
  // keeps forecasts out of constituency memories and the delayed event queue.
  function forecastSession(s,method){
    if(!pending(s))return null;
    const projection=JSON.parse(JSON.stringify(s));
    return decideSession(projection,method)?projection:null;
  }
  const replaySession = (s,r)=>chamber.replay(s,r,change);
  const groups = ['workers','growers','traders','families'];
  const ministers = ['interior','finance','foreign'];
  const keys = ['cash','growth','inflation','tension','house','press',...groups,...ministers];
  const weights = [30,22,18,30];
  const clamp = (x,lo=0,hi=100) => Math.min(hi,Math.max(lo,x));
  const round = x => Math.round(x*10)/10;
  const fresh = () => ({
    version:1, turn:0, phase:'desk', cash:36, growth:1.8, inflation:4.2, tension:32, press:51, house:54,
    workers:55,growers:49,traders:52,families:56, interior:64,finance:59,foreign:62,
    budget:[1,1,1], whip:false, consult:null, used:[], picks:[], history:[], queue:[],
    memory:{workers:[],growers:[],traders:[],families:[]}
  });
  const approval = s => Math.round(groups.reduce((a,g,i)=>a+s[g]*weights[i]/100,0));
  const votes = (s,c) => clamp(s.house+(c.votes||0)+(s.whip?9:0)+(s.consult==='interior'?5:0)+(chamber.caucuses(s,c)?.votes||0));
  function balance(s){
    const taxes = 8+Math.round(s.growth*.65), spend = s.budget.reduce((a,b)=>a+b*2,0);
    const interest = Math.ceil(Math.max(0,-s.cash)/10);
    return {taxes,spend,interest,net:taxes-spend-interest};
  }
  function change(s,k,v){
    const limits = k==='cash'?[-999,999]:k==='growth'?[-6,9]:k==='inflation'?[0,22]:[0,100];
    s[k]=clamp(round(s[k]+v),...limits);
  }
  function sign(s,index){
    if(pending(s)||s.phase!=='desk'||![0,1,2].includes(index)) return false;
    const issue=brief(s), c=issue.choices[index], bill=Number.isFinite(c.votes);
    const tally=bill?votes(s,c):null, ok=!bill||tally>=51;
    const partners=chamber.caucuses(s,c)?.partners||[];
    const shifts=partners.filter(x=>x.shift).map(x=>({id:x.id,votes:x.shift}));
    const defections=partners.filter(x=>ok&&x.atRisk).map(x=>x.id);
    const before={...s}, ledgers=[], net=balance(s), oldApproval=approval(s);
    function apply(text,effects) {
      const actual={};
      for(const [k,v] of Object.entries(effects)){
        if(!keys.includes(k)||!Number.isFinite(v)) throw Error('Unknown effect '+k);
        const was=s[k]; change(s,k,v);
        if(s[k]!==was) actual[k]=round(s[k]-was);
      }
      if(Object.keys(actual).length) ledgers.push({text,effects:actual});
    }
    const headline=ok?c.headline:'Palace loses the floor, '+tally+' to '+(100-tally);
    const result=ok?c.result:'The clerk draws a line through the bill. The old rules stay in force. By supper, even your own benches are asking who counted the votes.';
    if (s.whip) apply('District grants promised to the swing benches',{cash:-4,press:-2});
    if (s.consult) {
      s.used.push(s.consult);
      apply('A minister calls in a personal favor',{[s.consult]:-10,...({finance:{cash:5},foreign:{tension:-14},interior:{}}[s.consult])});
    }
    if(ok){
      apply(c.label,c.effects);
      if(c.later&&s.turn+c.later.after<12) s.queue.push({turn:s.turn+c.later.after,from:issue.title,text:c.later.text,effects:c.later.effects});
      if(bill) apply('A win on the floor',{house:2});
      for(const id of defections)apply('Midnight compact · '+chamber.member(id).name+' leaves the coalition.',{house:-1});
    } else apply('A lost vote damages confidence',{house:-3,press:-5,workers:-3,families:-4,finance:-4});
    for(const ev of s.queue.filter(e=>e.turn===s.turn)) apply(ev.from+' · '+ev.text,ev.effects);
    s.queue=s.queue.filter(e=>e.turn>s.turn);
    const [health,works,diplomacy]=s.budget.map(x=>x-1);
    apply('Quarterly balance after services and interest',{cash:net.net});
    apply('Clinic funding',{families:health*2,workers:health,interior:health*2});
    apply('Public works',{growth:works*.4,inflation:works*.3,workers:works,traders:works});
    apply('Foreign mission funding',{tension:-diplomacy*5,foreign:diplomacy*3});
    apply('Demand and the price of imports',{
      growth:round((1.7-s.growth)*.2)+(s.tension>=60?-.6:0)+(s.inflation>=6?-.4:0),
      inflation:round((3.5-s.inflation)*.15)+(s.tension>=60?.6:0)+(s.growth>3?.3:0)+(s.cash<0?.3:0)
    });
    if(s.cash<0) apply('Borrowing costs unsettle the chamber',{finance:-5,house:-2,traders:-3,press:-2});
    if(s.inflation>=5) apply('High prices bite into pay packets',{workers:-3,families:-4,growers:1});
    if(s.growth<1) apply('Hiring slows in the towns',{workers:-3,traders:-3,house:-1});
    if(s.growth>=3) apply('New orders bring new jobs',{workers:2,traders:2});
    if(s.tension>=70) apply('Veyran inspections choke the strait',{traders:-4,families:-2,foreign:-3,cash:-3});
    if(s.press<35) apply('A hostile press leads the evening bulletin',{families:-2,house:-2});
    if(s.press>=65) apply('A favorable editorial wins over the center',{house:1,families:1});
    for (const m of ministers) if(s[m]<30) apply('Dissent in '+m+' spills into Parliament',{house:-1,press:-1});
    for(const g of groups){
      const swing=s[g]-before[g], mem=s.memory[g], prev=mem[mem.length-1];
      if(Math.abs(swing)>=4){
        if(prev && prev.turn>=s.turn-3 && prev.swing<0) {
          if(swing<0) apply('Old grievance renewed · '+prev.title,{[g]:-3});
          else apply('Lingering doubts after '+prev.title,{[g]:-2});
        }
        mem.push({title:issue.title,turn:s.turn,swing:s[g]-before[g]});
      }
    }
    const delta={};
    for (const k of keys) if(s[k]!==before[k]) delta[k]=round(s[k]-before[k]);
    s.picks.push(ok?index:-1);
    const report={turn:s.turn,title:issue.title,index,label:c.label,ok,tally,headline,result,delta,ledgers,
      budget:[...s.budget],whip:s.whip,consult:s.consult,approval:approval(s),swing:approval(s)-oldApproval};
    if(shifts.length||defections.length)report.compact={shifts,defections};
    s.history.push(report);
    s.phase='report';return true;
  }
  function next(s){
    if((pending(s)&&s.turn===11)||s.phase!=='report') return false;
    s.whip=false;s.consult=null;
    if(s.turn===11) s.phase='end';
    else {s.phase='desk';s.turn++;}
    return true;
  }
  function election(s){
    const rows=groups.map((g,i)=>{
      const memories=s.memory[g];
      const turnout=clamp(72+Math.min(12,memories.length*2)+Math.round(Math.abs(s[g]-50)/4),60,96);
      return {g,turnout,weight:weights[i]*turnout,support:s[g]};
    });
    const base=rows.reduce((a,r)=>a+r.weight*r.support,0)/rows.reduce((a,r)=>a+r.weight,0);
    const press=round((s.press-50)*.1), debt=round(Math.min(0,s.cash)*.2);
    const peace= s.tension>=65?-4:s.tension<20?1:0;
    const economy=round((s.growth-1.8)*.9-(s.inflation-3.5)*.8);
    const share=clamp(round(base+press+debt+peace+economy-3));
    return {share,won:share>50,base:round(base),press,debt,peace,economy,rows};
  }
  // Rebuild an export at the last signed report before the summons. Start
  // from the original decisions so delayed effects and unused favors return
  // as they were, even when the current term has reached election night.
  function beforeSession(s){
    if(!s.sitting)return null;
    const copy=fresh();
    for(const order of s.history.slice(0,s.sitting.after)){
      copy.budget=[...order.budget];
      copy.whip=order.whip;
      copy.consult=order.consult;
      if(!sign(copy,order.index))return null;
      if(copy.history.length<s.sitting.after&&!next(copy))return null;
    }
    return copy;
  }
  // Election-night counterfactual. Keep the filed choices (A/B/C) even if
  // an earlier change leads to a different cabinet crisis. Report such a
  // substitution explicitly along with any unavailable ministerial favor.
  function withoutSession(s){
    if(s.phase!=='end'||!s.sitting?.outcome)return null;
    const copy=beforeSession(s);
    if(!copy||!next(copy))return null;
    const bills=[],exceptions=[];
    for(const order of s.history.slice(s.sitting.after)){
      copy.budget=[...order.budget];
      copy.whip=order.whip;
      const sponsor=order.consult;
      copy.consult=sponsor&&copy[sponsor]>=40&&!copy.used.includes(sponsor)?sponsor:null;
      const missing=sponsor&&!copy.consult;
      if(!sign(copy,order.index))return null;
      const replayed=copy.history.at(-1);
      const substitute=order.title!==replayed.title||order.label!==replayed.label;
      if(substitute||missing)exceptions.push({turn:order.turn,missing:missing?sponsor:null,
        substitute:substitute?{from:order.label,to:replayed.label}:null});
      if(order.tally!=null||replayed.tally!=null){
        bills.push({turn:order.turn,label:order.label,actual:order.tally,alternate:replayed.tally,
          changed:order.ok!==replayed.ok});
      }
      if(!next(copy))return null;
    }
    return {actual:election(s),alternate:election(copy),bills,exceptions};
  }
  // Saves are replayed from the orders. Never render untrusted story text from a file.
  function restore(json){
    try{
      if(typeof json!=='string'||json.length>400000) return null;
      const data=JSON.parse(json), s=fresh();
      if(data.version!==1||!Array.isArray(data.history)||data.history.length>12) return null;
      function settings(input){
        if(!Array.isArray(input.budget)||input.budget.length!==3||!input.budget.every(x=>[0,1,2].includes(x))) throw Error();
        if(typeof input.whip!=='boolean'||(input.consult!==null&&(!ministers.includes(input.consult)||s.used.includes(input.consult)||s[input.consult]<40))) throw Error();
        s.budget=[...input.budget];s.whip=input.whip;s.consult=input.consult;
      }
      for(const h of data.history){
        settings(h);
        if(!sign(s,h.index)) return null;
        if(data.sitting?.after===s.history.length&&!replaySession(s,data.sitting))return null;
        if(s.history.length<data.history.length||data.phase!=='report') next(s);
      }
      if(s.phase==='desk') settings(data);
      return JSON.stringify(s)===JSON.stringify(data)?s:null;
    } catch {return null;}
  }
  return {fresh,brief,sign,next,decideSession,forecastSession,replaySession,pending,approval,votes,balance,election,restore,beforeSession,withoutSession,groups,ministers,weights,keys,round};
})();
if(typeof module!=='undefined') module.exports=Republic;

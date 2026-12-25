/* Blue-water passages use their own curves. They never alter the coastal graph,
   old save paths, contract draws or the red fleet's choice of neighbours. */
(() => {
  'use strict';
  const G=window.Sea;
  const phases=[
    {name:'Morning calm',icon:'sun',risk:8,raid:18,story:'A line of glass runs east across the sea. The fruit boats slip out before the bells.'},
    {name:'Rising wind',icon:'wind',risk:18,raid:23,story:'The windsocks lift together. Fast dhows are running between the reef lights.'},
    {name:'Black rain',icon:'storm',risk:33,raid:12,story:'A wall of rain conceals the cutters. Even the best pilots give the shoals a wide berth.'},
    {name:'Clearing skies',icon:'compass',risk:11,raid:28,story:'High water drains out of the bays. Lookouts count black sails in its wake.'}
  ];
  const passages={
    orchard:['bell','cinder',-132,'Orchard Run'],
    mill:['bell','salt',106,'Mill Race'],
    glass:['bell','veil',148,'Glasswater'],
    pennant:['bell','jade',114,'Pennant Reach'],
    pearl:['veil','salt',260,'Pearl Drift'],
    needle:['rose','jade',-246,'Needle Cut'],
    ash:['cinder','rose',-243,'Ash Channel'],
    loom:['jade','veil',-116,'Loom Strait'],
    furnace:['salt','cinder',80,'Furnace Run']
  };
  const sets=[
    ['orchard','pearl','needle'],['mill','ash','loom'],
    ['glass','needle','furnace'],['pennant','pearl','ash']
  ];
  const phase=t=>(t-1)%phases.length;
  function currents(t){
    const i=phase(t);
    return sets[i].map((id,n)=>{
      const [a,b,bend,name]=passages[id];
      const reverse=(Math.floor((t-1)/4)+n)%2===1;
      return {id,a,b,bend,name,reverse,from:reverse?b:a,to:reverse?a:b};
    });
  }
  function point(current,t){
    const p=G.ports[current.a],q=G.ports[current.b];
    const x=q.x-p.x,y=q.y-p.y,k=2*t*(1-t)*current.bend/Math.hypot(x,y);
    return [p.x+t*x-k*y,p.y+t*y+k*x];
  }
  function path(current){
    const p=G.ports[current.a],q=G.ports[current.b],[x,y]=point(current,.5);
    return 'M'+p.x+' '+p.y+'Q'+(2*x-(p.x+q.x)/2)+' '+(2*y-(p.y+q.y)/2)+' '+q.x+' '+q.y;
  }
  function ledger(s){
    return s.monsoon??={crossings:0,honored:0,broken:0,raids:0,claims:0,premiums:0,shocks:[],ports:[]};
  }
  function route(s,v,t=s.turn){
    const current=currents(t).find(c=>c.a===v.port||c.b===v.port);
    const from=v.port,withWind=current.from===from,to=withWind?current.to:current.from;
    const weather=phases[phase(t)];
    const hull=v.hull<45?14:0,navigator=v.id==='lin'?7:0,smuggler=v.id==='noor'?8:0;
    const risk=G.clamp(weather.risk+(withWind?0:14)+hull-navigator,1,90);
    const raid=weather.raid+(withWind?0:6)-smuggler;
    const modifiers=[hull&&'Worn hull +'+hull+'% delay',navigator&&'Navigator −'+navigator+'% delay',
      smuggler&&'Smuggler −'+smuggler+'% raid'].filter(Boolean).join(' · ');
    return {from,to,path:[from,to],mode:'monsoon',current,withWind,risk,raid,duration:1,modifiers};
  }
  function market(s,id,g,t=s.turn){
    return window.MonsoonMarket.quote(s,id,g,t,phase(t));
  }
  function position(voyage,t){
    const c=voyage.current;
    return point(c,c.a===voyage.from?t:1-t);
  }
  // Orders are quoted from the live manifest and recomputed at confirmation.
  // The added lots are always appended, so recall can reverse the exact purchase.
  function quote(s,v,offer='free',insured=false){
    const r=route(s,v);
    const offers=window.MonsoonPacts(s,v,r);
    const pact=offers.find(p=>p.id===offer)||null;
    const g=G.ports[r.from].export;
    const buy=G.prices(s,r.from,g).buy;
    const held=v.cargo.filter(l=>l.g===g);
    const added=pact?Math.max(0,pact.lots-held.length):0;
    const cost=added*buy;
    const stake=pact?.bond||0;
    const value=Math.max(added?buy:0,...v.cargo.map(l=>l.paid));
    const premium=value?Math.max(4,Math.ceil((value+stake+(pact?25:0))*r.raid/100)):0;
    const cover=!!(insured&&premium);
    const total=cost+stake+(cover?premium:0);
    const margin=pact?pact.pay-cost-held.slice(0,pact.lots).reduce((sum,l)=>sum+l.paid,0)-(cover?premium:0):0;
    const bad=G.blocker(s,v,r,null)||(s.reply?'Read your mail':
      offer!=='free'&&!pact?'Choose a pact':
      added+v.cargo.length>G.captains[v.id].cap?'Make room in the hold':
      total>s.gold?'Need '+(total-s.gold)+' more ducats':'');
    return {r,offers,pact,g,buy,added,cost,stake,premium,cover,total,margin,bad};
  }
  function depart(s,v,offer,insured){
    const q=quote(s,v,offer,insured);
    if(q.bad)return false;
    const {r,pact,added,g,buy,total,cover,premium}=q;
    for(let i=0;i<added;i++)v.cargo.push({g,paid:buy,turn:s.turn});
    s.gold-=total;
    v.voyage={...r,job:null,left:1,hit:false,started:s.turn,pact,added,total,premium:cover?premium:0};
    G.entry(s,G.captains[v.id].ship+' set sail',r.current.name+' to '+G.ports[r.to].name+' · '+
      (pact?pact.name+' · '+pact.lots+' × '+G.goods[g].name:'Independent passage')+
      (cover?' · Pirate insurance':'')+(total?' · Paid '+total+' ducats.':'.'));
    return true;
  }
  function refund(s,v){
    const a=v.voyage;
    if(!a?.current||a.started!==s.turn)return;
    s.gold+=a.total;
    if(a.added)v.cargo.splice(-a.added);
  }
  function intercept(s,v){
    const a=v.voyage,book=ledger(s);
    if(a.raidChecked)return;
    a.raidChecked=true;
    // Raid and weather are independent. The usual squall roll remains untouched.
    book.premiums+=a.premium;
    if(!v.cargo.length||G.number(s.seed,'pirates',a.started,v.id,a.current.id)*100>=a.raid)return;
    const i=Math.floor(G.number(s.seed,'plunder',a.started,v.id,a.current.id)*v.cargo.length);
    const lot=v.cargo[i],goods=G.goods[lot.g].name;
    book.raids++;
    if(a.premium){
      book.claims++;
      a.replaced=lot.g;
      G.entry(s,'The underwriters deliver',G.captains[v.id].ship+' was boarded. A bonded cutter replaced one lot of '+goods.toLowerCase()+' at sea.');
    }else{
      v.cargo.splice(i,1);
      s.traded-=lot.paid;
      a.stolen=lot.g;
      G.entry(s,'Black sails on '+a.current.name,G.captains[v.id].ship+' lost one lot of '+goods.toLowerCase()+' worth '+lot.paid+' ducats.'+(s.turn<G.maxTurn?' A shortage is expected at '+G.ports[a.to].name+'.':''));
      window.MonsoonMarket.record(s,a.to,lot.g,'raid');
    }
  }
  function settle(s,v,a,missed=false){
    const book=ledger(s),p=a.pact;
    if(!missed)book.crossings++;
    if(!p)return;
    const destination=G.ports[a.to].name;
    const cargo=v.cargo.filter(l=>l.g===p.g).slice(0,p.lots);
    const failure=missed?'The docks closed before landfall.':a.hit&&!p.grace?'The rush deadline passed.':
      cargo.length<p.lots?'The order arrived short.':'';
    if(failure){
      book.broken++;
      s.favor[a.to]=G.clamp(s.favor[a.to]-1,-5,5);
      if(a.stolen!==p.g)window.MonsoonMarket.record(s,a.to,p.g,'default');
      G.entry(s,p.name+' · Pact broken',failure+' Bond of '+p.bond+' ducats forfeited. −1 favor in '+destination+'. Surviving goods stay aboard.');
      return;
    }
    const paid=cargo.reduce((sum,l)=>sum+l.paid,0);
    v.cargo=v.cargo.filter(l=>!cargo.includes(l));
    s.gold+=p.pay+p.bond;
    s.traded+=p.pay-paid;
    s.earned+=p.pay;
    s.renown=G.clamp(s.renown+p.renown,0,100);
    s.favor[a.to]=G.clamp(s.favor[a.to]+p.favor,-5,5);
    v.jobs++;s.delivered++;book.honored++;
    window.MonsoonMarket.record(s,a.to,p.g,'delivery');
    const stamps=book.ports??=[];
    if(!stamps.includes(a.to)){
      stamps.push(a.to);
      if(stamps.length===4){
        s.renown=G.clamp(s.renown+3,0,100);
        s.intel=G.clamp(s.intel+1,0,9);
        G.entry(s,'The Rain Pennant','Four guilds hoist the blue pennant for your house. Their pilots share a map. +3 renown and +1 intel.');
      }
    }
    G.entry(s,p.name+' · Pact kept','Sold '+p.lots+' × '+G.goods[p.g].name+' for '+p.pay+' ducats. Bond of '+p.bond+' returned. +'+p.favor+' '+destination+' favor'+(p.renown?' · +'+p.renown+' renown':'')+'.');
  }
  window.Monsoon={phases,phase,currents,route,market,path,position,ledger,quote,depart,refund,intercept,settle};
})();

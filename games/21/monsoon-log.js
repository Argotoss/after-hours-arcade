/* The pilot's almanac is read-only. Browsing future tides never advances the dice. */
(() => {
  'use strict';
  const G=window.Sea,M=window.Monsoon,{ports:P,captains:C,goods:W}=G;
  const {icon:I}=window.Ink;

  function record(s){
    const b=s.monsoon,ports=b?.ports||[],won=ports.length>=4;
    return `<section class="ms-record">
      <div class="ms-buyer"><b>${I('flag',19)} The Rain Pennant</b><strong>${won?'Earned':ports.length+' / 4 ports'}</strong></div>
      <p>${won?'The pilots fly your colours. Your house earned 3 renown and 1 intel.':'Keep a guild pact in four different ports for 3 renown and 1 intel.'}</p>
      <div class="ms-stamps">${G.ids.map(id=>`<span class="${ports.includes(id)?'kept':''}">${ports.includes(id)?I('check',14):I('anchor',14)} ${P[id].name}</span>`).join('')}</div>
      ${b?`<p class="fine">${b.crossings} crossings · ${b.honored} pacts kept · ${b.broken} broken<br>${b.raids} raids · ${b.claims} insured replacements · ${b.premiums} ducats in premiums</p>`:''}
    </section>`;
  }

  function table(s,v,day,ui){
    const {popup,button,unique,signed,esc}=ui;
    const phase=M.phase(day),sky=M.phases[phase],now=day===s.turn;
    const origin=v.voyage?.to||v.port;
    const days=Array.from({length:Math.min(4,G.maxTurn-s.turn+1)},(_,i)=>s.turn+i);
    const line=M.route(s,{...v,port:origin},day);
    const tabs=days.map(t=>button('mday:'+t,I(M.phases[M.phase(t)].icon,17)+' '+(t===s.turn?'Now':'Turn '+t),
      'ms-day','aria-pressed="'+(t===day)+'"')).join('');
    const lanes=M.currents(day).sort((a,b)=>Number(b.id===line.current.id)-Number(a.id===line.current.id));
    const routes=lanes.map(c=>{
      const home=c.id===line.current.id;
      const wind=home?(line.withWind?'With current':'Against current'):'';
      return `<div class="ms-route ${home?'here':''}">
        <div><b>${c.name}</b><span>${P[c.from].name} → ${P[c.to].name}</span></div>
        <div>${home?'<b>'+wind+'</b><span>'+line.risk+'% delay · '+line.raid+'% raid</span>':I('wind',21)}</div></div>`;
    }).join('');
    const changes=G.ids.flatMap(id=>Object.keys(W).map(g=>{
      const {percent,reason}=M.market(s,id,g,day);
      return percent?{id,g,percent,reason}:null;
    })).filter(Boolean).sort((a,b)=>Math.abs(b.percent)-Math.abs(a.percent));
    const news=changes.map(({id,g,percent,reason})=>
      `<li><b>${P[id].name} · ${W[g].name} ${signed(percent)}%</b><br>${esc(reason)}</li>`).join('');
    popup('monsoon','Monsoon · Turn '+day+' of '+G.maxTurn,'Pilot’s tide table',
      `<div class="ms-days" role="group" aria-label="Forecast turn">${tabs}</div>
      <div class="ms-sky">${window.MonsoonSky(phase,unique())}</div>
      <div class="ms-tide"><strong>${I(sky.icon,18)} ${sky.name}</strong><span>${now?'Current tide':'Forecast'}</span></div>
      <p class="ms-story">${sky.story}</p>
      <p class="fine">Arrows show the current. Both ways take one turn. Going against it adds 14 points of storm risk and 6 of raid risk.</p>
      ${routes}
      <p class="fine">Highlighted for ${C[v.id].ship} from ${P[origin].name}${v.voyage?' after landfall':''}, using today’s hull condition. Raid risk applies to loaded ships. Odds lock at departure.</p>
      ${button('morders',I('back',17)+(v.voyage?' Return to voyage':' Return to today’s orders'),'outline wide')}
      <details class="ms-details"><summary>${now?'Market shifts':'Expected market shifts'} · ${changes.length} quotes</summary>
      <p class="fine">Adjustments before fees. New arrivals, defaults and raids can change the forecast.</p><ul class="ms-changes">${news}</ul></details>
      ${record(s)}`);
  }

  function ending(s){
    const b=s.monsoon;
    if(!b)return '';
    const line=b.ports?.length>=4?'Four harbours dip their blue pennants as your ships pass the breakwater.':
      b.broken>b.honored?'The guilds ask for coin in hand before they write another order.':
      b.honored?'The guilds leave a berth open for your ships, even in the black rain.':
      'Your pilots leave a new set of soundings in the chart room.';
    return '<p>'+line+'</p><p class="fine">Monsoon · '+b.crossings+' crossings · '+b.honored+' pacts kept · '+b.broken+' broken · '+b.claims+' insured replacements</p>';
  }
  window.MonsoonLog={record,table,ending};
})();

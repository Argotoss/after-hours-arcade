'use strict';
(() => {
 // The last mark is the following morning. Keep wall hours on the slips,
 // but work in positions on the open dial so midnight never splits a turn.
 const hours = [19,20,21,22,23,0,1,2,3,4,5,6,7];
 const digits = hour => String(hour).padStart(2,'0');
 const time = i => digits(hours[i])+':00';
 const range = (i,end) => time(i)+'–'+time(end);
 const people = [
  {id:'milo',name:'Milo',place:'4C',mark:'M',ink:'#23536d',length:3,at:21,
   note:'I’ll take over from 4B. I can hold a mug in the other hand.',
   hint:'Start when the neighbour turns in. His nine o’clock tram is the evening one.'},
  {id:'baker',name:'Night baker',place:'Cinder Mill',mark:'B',ink:'#824621',length:4,at:0,
   note:'I’m free while the dough rises. At four in the morning I need both hands.',
   hint:'The baker must finish at 04:00. Count back four hours to find the start.'},
  {id:'four',name:'Neighbour',place:'4B',mark:'4B',ink:'#4d495e',length:2,at:19,
   note:'I’m off to bed when the nine o’clock tram rattles my teacup.',
   hint:'Bedtime is 21:00. Only two hours of the watch come before it.'},
  {id:'nell',name:'Nell',place:'Washhouse Six',mark:'N',ink:'#22534f',length:3,at:4,
   note:'I’ll hold until breakfast. I promised the little ones eggs at seven.',
   hint:'Breakfast is the end of the watch. Trace three hours back from 07:00.'}
 ];
 const person = id => people.find(p => p.id===id);
 const selected = state => person(state.selected)||people[0];
 function start(state,p){
  const i=hours.indexOf(state.starts?.[p.id]);
  return i>=0 && i+p.length<=12 ? i : -1;
 }
 const right = (state,p) => start(state,p)===hours.indexOf(p.at);
 function change(fn,source,moveToDial=false){
  const h=view('house');
  if(h.solved?.watch)return;
  const state=h.watch;
  const keyboard=source?.matches(':focus-visible');
  fn(state);
  const done=people.every(p=>right(state,p));
  window.housePart('watch',done);
  // The host replaces its scroll element on every edit. Reacquire the new
  // control when a key disappears or the player moves from a slip to the dial.
  if(!source)return;
  const panel=winEl('house')?.querySelector('.hw');
  if(!panel)return;
  const next=panel.querySelector(done?'[data-do="house-review"]':
   source.dataset.do==='hw-help'?'[data-do="hw-fit"], [data-do="hw-help"]':
   '.hw-key[aria-pressed=true]')||panel.querySelector('button.hw-key:enabled');
  if(keyboard&&(done||moveToDial||!panel.contains(document.activeElement)))next?.focus({preventScroll:true});
  if(keyboard&&panel.contains(document.activeElement)&&document.activeElement.matches('button.hw-key')){
   dialFocus(document.activeElement);
  }
  if(done||source.dataset.do==='hw-help')next?.scrollIntoView({block:'nearest'});
  else if(moveToDial)panel.querySelector('.hw-wheel')?.scrollIntoView({block:'nearest'});
 }
 function place(state,p,hour){
  state.starts={...state.starts,[p.id]:hour};
  state.selected=(people.find(q=>start(state,q)<0)||p).id;
  state.help=0;
 }
 Object.assign(actions,{
  'hw-select'(id,el){
   if(person(id))change(s=>{s.selected=id;s.help=0},el,true);
  },
  'hw-hour'(value,el){
   const i=hours.indexOf(Number(value));
   if(i<0||i+selected(view('house').watch).length>12)return;
   change(s=>place(s,selected(s),hours[i]),el);
  },
  'hw-lift'(_,el){change(s=>{if(s.starts)delete s.starts[selected(s).id];s.help=0},el,true)},
  'hw-help'(_,el){change(s=>{s.help=s.help===1?2:1},el)},
  'hw-fit'(_,el){change(s=>{const p=selected(s);place(s,p,p.at)},el,true)},
  'hw-tram'(_,el){change(s=>{
   place(s,person('four'),person('four').at);
   place(s,person('milo'),person('milo').at);
  },el,true)}
 });
 // One tab stop for the whole dial. The arrows explore without writing a shift.
 function dialFocus(key){
  for(const other of key.closest('.hw-wheel').querySelectorAll('button.hw-key:enabled')){
   other.tabIndex=other===key?0:-1;
  }
 }
 window.document?.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||!e.target.matches?.('.hw button.hw-key'))return;
  const keys=[...e.target.closest('.hw-wheel').querySelectorAll('button.hw-key:enabled')];
  const i=keys.indexOf(e.target);
  const n={ArrowLeft:i-1,ArrowDown:i-1,ArrowRight:i+1,ArrowUp:i+1,Home:0,End:keys.length-1}[e.key];
  if(typeof n!=='number')return;
  e.preventDefault();
  const next=keys[(n+keys.length)%keys.length];
  dialFocus(next);
  next.focus();
 });
 const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
 function point(pos,r){
  const a=(pos*25-150)*Math.PI/180;
  return [(180+r*Math.sin(a)).toFixed(2),(180-r*Math.cos(a)).toFixed(2)];
 }
 const arc=(from,to,r)=>`M${point(from,r)} A${r} ${r} 0 ${to-from>7.2?1:0} 1 ${point(to,r)}`;
 const metals=`<defs>
  <linearGradient id="hw-brass" x1=".1" y1="0" x2=".8" y2="1">
   <stop stop-color="#815133"/><stop offset=".14" stop-color="#ffd991"/><stop offset=".23" stop-color="#fff3ba"/>
   <stop offset=".4" stop-color="#b17c42"/><stop offset=".58" stop-color="#784b2a"/><stop offset=".72" stop-color="#d89c51"/>
   <stop offset=".87" stop-color="#ffeba4"/><stop offset=".95" stop-color="#bb8448"/><stop offset="1" stop-color="#f8cb7b"/>
  </linearGradient>
  <radialGradient id="hw-ivory" cx=".46" cy=".41" r=".59">
   <stop stop-color="#fffbea"/><stop offset=".72" stop-color="#fbebc5"/><stop offset=".91" stop-color="#ecd9ae"/><stop offset=".965" stop-color="#c1ab80"/><stop offset="1" stop-color="#8f744c"/>
  </radialGradient>
  <linearGradient id="hw-window" x2="0" y2="1">
   <stop stop-color="#060f19"/><stop offset=".52" stop-color="#2a4852"/><stop offset="1" stop-color="#0e1e2d"/>
  </linearGradient>
  <linearGradient id="hw-night" x2="0" y2="1">
   <stop stop-color="#0d2947"/><stop offset=".56" stop-color="#326789"/><stop offset="1" stop-color="#fdc68d"/>
  </linearGradient>
  <linearGradient id="hw-dawn" x2=".3" y2="1">
   <stop stop-color="#466684"/><stop offset=".5" stop-color="#f29e73"/><stop offset="1" stop-color="#fff2b0"/>
  </linearGradient>
  <linearGradient id="hw-glass" x2=".5" y2="1">
   <stop stop-color="#fffce1" stop-opacity=".33"/><stop offset=".6" stop-color="#d3fbff" stop-opacity=".06"/><stop offset="1" stop-color="#d3fbff" stop-opacity="0"/>
  </linearGradient>
  <clipPath id="hw-lens"><circle cx="180" cy="180" r="87"/></clipPath>
 </defs>`;
 // A hand-cut view across the basin. One little set of windows lights up
 // with each slip, from the two flats on the left out to the laundry.
 function skyline(state,solved){
  const light=id=>solved||start(state,person(id))>=0?'#ffe593':'#35546b';
  const panes=(id,x,y,n)=>repeat(n,i=>`<path d="M${x+i*6} ${y}v5" stroke="${light(id)}" stroke-width="3"/>`);
  return `<g clip-path="url(#hw-lens)">
   <path d="M89 89h182v87H89z" fill="url(#hw-${solved?'dawn':'night'})"/>
   ${solved?'<circle cx="160" cy="146" r="19" fill="#fff5c3"/>':`
    ${repeat(20,i=>`<circle cx="${106+i*37%146}" cy="${95+i*17%44}" r="${i%3===0?1.15:.65}" fill="#fff5ce"/>`)}
    <path d="M157 111a14 14 0 1 0 14 20 15 15 0 0 1-14-20" fill="#ffefb0"/>
    <path d="M184 111l1 4 4 1-4 1-1 4-1-4-4-1 4-1zM124 127v6m-3-3h6" fill="#fff" stroke="#fff4cc" stroke-width=".8"/>`}
   <path d="M86 147q27-16 51-6l10 4 35-8 12 4 35-7 47 10v27H86z" fill="#40617a" opacity=".8"/>
   <path d="M93 133q53 30 109-5m0 0q31 14 64-7" fill="none" stroke="#142d42" stroke-width="1.25"/>
   <path d="M200 128h4v33h-4zM194 127h16v2h-16zM90 140h14v-5h15v6h6v-8h6v8h6v25H90zM135 152l13-8 12 8v14h-25zM158 154h9v-9l12 5 10-5v7h6v14h-37zM208 141h27v6h10v-14h6v14h11v18h-54z" fill="#112d41"/>
   ${panes('four',108,146,2)}${panes('milo',123,146,2)}${panes('baker',143,154,2)}${panes('nell',215,147,3)}
   <g stroke="#0c253a" stroke-linecap="round" fill="none">
    <path d="M216 141l-1-8m5 8-2-8m-7 1q-3-5-7-6c8-1 13 0 17 4q-3 5-10 2" fill="#0c253a"/>
    <path d="M219 132q5-1 1-6t1-6" stroke-width="2.4"/><path d="M219 120l11 1-8-3z" fill="#0c253a"/>
   </g>
   <path d="M89 164h182v17H89z" fill="#28536a"/>
   ${repeat(26,i=>`<path d="M${96+i*43%164} ${165+i*7%14}h${3+i%9}" stroke="${i%3?'#90b5bd':'#ffe19f'}" stroke-linecap="round" opacity=".72"/>`)}
   <path d="M87 178h186v98H87z" fill="#122f43"/>
   <path d="M93 179h174" stroke="#cda96c" stroke-width="2"/>
   <path d="M90 171Q183 172 234 95H90z" fill="url(#hw-glass)"/>
  </g>`;
 }
 const bezel=`
  ${[[11,12,24],[348,12,-50],[11,347,70],[348,347,-16]].map(([x,y,a])=>`
   <g transform="translate(${x} ${y}) rotate(${a})">
    <circle r="8" fill="#132638"/><circle r="6.5" fill="url(#hw-brass)" stroke="#ffe0a2" stroke-width=".6"/>
    <path d="M-5 1h10" stroke="#fff1c8"/><path d="M-5 0h10" stroke="#674222" stroke-width="2"/>
   </g>`).join('')}
  <circle cx="180" cy="182" r="177" fill="#0c1a28"/>
  <circle cx="180" cy="180" r="176" fill="url(#hw-brass)" stroke="#452e1e" stroke-width="1.5"/>
  <circle cx="180" cy="180" r="174.5" stroke="#fff0b0" stroke-opacity=".78" fill="none"/>
  <g stroke="#4e321b" opacity=".6">${repeat(144,i=>`<path d="M180 6v4" transform="rotate(${i*2.5} 180 180)"/>`)}</g>
  <circle cx="180" cy="180" r="168" fill="url(#hw-ivory)" stroke="#5b452d" stroke-width="2.5"/>
  <circle cx="180" cy="180" r="164" fill="none" stroke="#8b714b" stroke-width=".9"/>
  <path d="${arc(0,12,107)}" fill="none" stroke="#847250" stroke-width="26"/>
  <g stroke="#6b593e" fill="none">
   ${repeat(61,i=>`<path d="M${point(i/5,120)} L${point(i/5,i%5?123:127)}" stroke-width="${i%5 ? .9 : 2}"/>`)}
  </g>
  <circle cx="180" cy="180" r="92" fill="url(#hw-brass)" stroke="#755134" stroke-width="2"/>
  <circle cx="180" cy="180" r="88" fill="#101d26" stroke="#3b2b1f" stroke-width="1.5"/>
  <path d="M47 98a156 156 0 0 1 94-69" fill="none" stroke="#fffde1" stroke-width="4" opacity=".56"/>
  <path d="M140 283h80l8 8v24l-8 8h-80l-8-8v-24z" fill="url(#hw-brass)" stroke="#735636"/>
  <rect x="137" y="287" width="86" height="31" rx="4" fill="url(#hw-window)" stroke="#5e472b" stroke-width="2"/>
  <path d="M156 328h18m12 0h18m-24-3 3 3-3 3-3-3z" stroke="#6a4d29" fill="#6a4d29"/>`;
 function dial(state,lanes,solved){
  const active=selected(state),set=start(state,active),count=lanes.filter(l=>l.length).length;
  const cells=lanes.map((owners,i)=>{
   const [x,y]=point(i+.5,107);
   const from=i+.028,to=i+.972;
   return `<path d="${arc(from,to,107)}" stroke="${owners.length>1?'#8f3227':owners[0]?.ink||'#cdbf9f'}" fill="none" stroke-width="24"/>
    <path d="${arc(from,to,118)}" stroke="#fff1ce" stroke-opacity=".7" fill="none"/>
    <path d="${arc(from,to,97)}" stroke="#21180d" stroke-opacity=".4" fill="none"/>
    <text x="${x}" y="${y}" dy=".35em" fill="${owners.length?'#fff5d5':'#574832'}">${owners.length>1?'×'+owners.length:owners[0]?.mark||'·'}</text>`;
  }).join('');
  const keys=hours.map((hour,i)=>{
   const [x,y]=point(i,143),style=`style="left:${x/3.6}%;top:${y/3.6}%"`;
   if(solved||i===12)return `<span class="hw-key hw-fixed" ${style} aria-hidden="true">${digits(hour)}</span>`;
   const available=i+active.length<=12;
   const label=available?'Set '+active.name+' from '+time(i)+' to '+time(i+active.length):time(i)+' · too late to finish by 07:00';
   return button('hw-hour',hour,digits(hour),'hw-key',
    `${style} tabindex="${i===Math.max(0,set)?0:-1}" aria-pressed="${set===i}" aria-label="${label}" title="${label}" ${available?'':'disabled'}`);
  }).join('');
  const guides=solved?'':repeat(13-active.length,i=>{
   const end=i+active.length;
   return `<g class="hw-guide hw-at-${hours[i]}${set===i?' hw-current':''}" fill="none" stroke="#ef9a37">
    <path d="${arc(i,end,107)}" stroke="#fff2b5" stroke-width="23" opacity=".23"/>
    <path d="${arc(i,end,94)} L${point(end,120)} M${point(i,120)} L${point(i,94)}" stroke="#653419" stroke-width="5"/>
    <path d="${arc(i,end,94)} L${point(end,120)} M${point(i,120)} L${point(i,94)}" stroke="#ffc366" stroke-width="3"/>
    <path d="M${point(i-.13,122)} L${point(i+.13,122)} L${point(i,109)}Z" fill="#ffd170" stroke="#6b3924" stroke-width="1.5"/>
   </g>`;
  });
  return `<div class="hw-wheel" role="${solved?'group':'toolbar'}" aria-label="${solved?'Night watch complete':'Choose a starting hour for '+active.name+'. Use arrow keys to explore and Enter to set.'}" ${solved?'':'aria-describedby="hw-note-'+active.id+'"'}>
   <svg viewBox="0 0 360 360" aria-hidden="true" font-family="var(--mono)" text-anchor="middle" font-weight="600" font-size="15">
    ${metals}${bezel}${cells}${skyline(state,solved)}${guides}
    <g fill="#fff2cf"><text x="180" y="202" font-size="18" font-family="var(--sans)">${solved?'All four bells':active.name+' · '+active.length+' h'}</text>
    <text x="180" y="224" font-size="17">${solved?'19:00–07:00':set<0?'Pick hour':range(set,set+active.length)}</text>
    <text x="180" y="308" font-size="16">${count}/12 h</text></g>
    <g transform="translate(180 243)" stroke="#d7b57d" fill="none">
     <path d="M-25 0h15m20 0h15M-7 2q2-1 2-6t5-5 5 5 2 6z" stroke-width="1.5"/>
     <circle cy="5" r="1.8" fill="#ffda86"/>
    </g>
   </svg>${keys}</div>`;
 }
 // Small transfer prints on the four drop-in name plates.
 const prints={
  milo:`<path d="M26 16c10-4 9 10 0 9M6 14h21q0 14-6 15h-9q-5-1-6-15z" fill="#fff1cd"/>
   <ellipse cx="16.5" cy="14" rx="10" ry="3" fill="#c47b36"/>
   <path d="M19 15l7-12" stroke-width="2.6"/><path d="M11 9Q7 7 11 3M16 8Q13 6 16 2M4 29q12 4 25 0M10 19q6 3 13 0"/>`,
  baker:`<g transform="rotate(-23 19 18)">
   <path d="M3 21C3 6 32 4 35 20q0 6-16 6T3 21z" fill="#e1a653"/>
   <path d="M4 21q15 4 30 0M10 12l4 5m3-7 4 6m3-5 4 5" stroke-width="2"/>
   <path d="M9 17l1 1m10 1h1m8-1 1 1" stroke="#fff1c8"/></g>`,
  four:`<path d="M12 3h14m-7 0v5M3 6h32M11 28l-3 4m19-4 3 4M8 27h22" />
   <rect x="7" y="9" width="24" height="19" rx="4" fill="#ffefc7"/>
   <path d="M10 12h18v8H10z" fill="#577884"/><path d="M19 12v8M10 23h18"/>
   <circle cx="19" cy="24" r="2.5" fill="#ffc461"/>`,
  nell:`<path d="M3 8q16 5 32 0M10 9l-3 17q8 5 22 1l1-18q-8 3-20 0z" fill="#fff5da"/>
   <path d="M12 6l-1 6m16-6-1 6" stroke-width="3"/>
   <path d="M15 13l-1 10m9-10-1 12M9 22q6 4 19 2" stroke="#527b78"/>`
 };
 function stamp(p){
  return `<svg class="hw-stamp" viewBox="0 0 38 53" aria-hidden="true">
   <g fill="none" stroke="${p.ink}" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${prints[p.id]}</g>
   <rect x="2" y="35" width="34" height="17" rx="4" fill="${p.ink}"/>
   <text x="19" y="48" text-anchor="middle" fill="#fff6d8" font-family="var(--mono)" font-weight="600" font-size="14">${p.mark}</text>
  </svg>`;
 }
 function slip(state,p,solved){
  const i=solved?hours.indexOf(p.at):start(state,p);
  const body=`${stamp(p)}<span class="hw-label">
   <span class="hw-title"><b>${p.name} · ${p.place}</b> <span>${p.length} h</span></span>
   <span class="hw-range">${i<0?'Unassigned':range(i,i+p.length)}</span></span>
   ${solved?'':'<span class="hw-note" id="hw-note-'+p.id+'">“'+p.note+'”</span>'}`;
  return solved?'<li class="hw-slip">'+body+'</li>':button('hw-select',p.id,body,'hw-slip','aria-pressed="'+(selected(state)===p)+'"');
 }
 function report(state,lanes){
  const clash=lanes.findIndex(l=>l.length>1);
  const gap=lanes.findIndex(l=>!l.length);
  if(gap<0){
   const wrong=people.find(p=>!right(state,p));
   return wrong?'No gaps, but check '+wrong.name+'’s slip. '+wrong.hint:'Every hour covered.';
  }
  const end=lanes.findIndex((l,i)=>i>gap&&l.length);
  const open='Open from '+time(gap)+' to '+time(end<0?12:end)+'.';
  return clash<0?open:lanes[clash].map(p=>p.name).join(' &amp; ')+' overlap at '+time(clash)+'. '+open;
 }
 const styles=`<style>
 .hw{container:watch / inline-size;max-width:820px;margin:auto;padding:clamp(8px,1.55cqw,13px);color:#fff4d8}
 .hw h2{font:normal 1.8em/1.1 Georgia,serif;display:flex;align-items:center;flex-wrap:wrap;gap:4px 13px}
 .hw h2 span{font:550 .59em var(--mono);letter-spacing:.02em;color:#ffcf94}
 .hw p{line-height:1.4;margin:5px 0 8px;user-select:text}
 .hw .hw-case{display:grid;grid-template-columns:43% minmax(0,1fr);align-items:center;gap:13px;
  background:radial-gradient(ellipse at 9% 0%,#6ca4bf4a,transparent 58%),linear-gradient(151deg,#437795,#204a67 46%,#143850);
  border:1px solid #6596ad;border-radius:21px;padding:12px 13px 15px;
  box-shadow:inset 0 2px 0 #b5dceb88,inset 0 -4px 1px #0e2c43,inset 0 0 0 4px #83abc228,0 4px 6px #040a14b3}
 .hw .hw-wheel{position:relative;width:100%;max-width:370px;margin:auto;aspect-ratio:1}
 .hw .hw-wheel>svg{display:block;width:100%;height:auto;filter:drop-shadow(0 3px 2px #00111f70)}
 .hw .hw-key{position:absolute;display:grid;place-items:center;transform:translate(-50%,-50%);border-radius:50%;width:11%;aspect-ratio:1;font:bold 1.05em/1 var(--mono);color:#142d40;background:radial-gradient(ellipse at 42% 32%,#fffced,#f3e5c4 58%,#c9ac76);border:1px solid #795836;box-shadow:inset 0 2px #fffbee,0 2px #865e36,0 4px 3px #32190582}
 .hw .hw-key:disabled,.hw .hw-fixed{background:none;box-shadow:none;border:1px solid transparent;color:#5a503e;opacity:1}
 .hw .hw-key:disabled{border:1px dashed #aa926a}
 .hw .hw-fixed{font-size:1.1em;color:#473420}
 .hw button.hw-key:enabled:hover{background:#ffdf91}
 .hw .hw-key[aria-pressed=true],.hw button.hw-key:enabled:active{color:white;background:#19435c;box-shadow:inset 0 3px 5px #071521;transform:translate(-50%,-45%)}
 .hw .hw-key[aria-pressed=true]:enabled:hover{background:#214d62}
 .hw .hw-guide{display:none}
 .hw .hw-wheel:not(:has(.hw-key:enabled:is(:hover,:focus-visible))) .hw-current{display:block}
 ${hours.slice(0,-2).map(h=>`.hw .hw-wheel:has(.hw-key[data-arg="${h}"]:enabled:is(:hover,:focus-visible)) .hw-at-${h}{display:block}`).join('')}
 .hw .hw-roster{display:grid;min-width:0;gap:8px;padding:0;margin:0;list-style:none}
 .hw .hw-slip{display:grid;position:relative;grid-template-columns:34px minmax(0,1fr);align-items:center;gap:2px 9px;padding:7px 10px 7px 8px;width:100%;min-height:68px;border-radius:6px;border-left:5px solid #bfac87;color:#142d40;
  background:linear-gradient(101deg,#f9eacc,#fffae8 43%,#f2e4c3);box-shadow:inset 0 1px #fff9e6,0 2px #927658,0 4px 3px #091c2aa8}
 .hw .hw-slip:enabled:hover{background:#fff7d9}
 .hw .hw-slip:enabled:active{transform:translateY(2px)}
 .hw .hw-slip[aria-pressed=true]{border-color:#9f3a19;box-shadow:0 0 0 2px #ffc16f,0 3px 6px #0b1821;background:#fff8df}
 .hw .hw-slip[aria-pressed=true]::before{content:"";position:absolute;left:-5px;top:calc(50% - 7px);border:7px solid transparent;border-left:9px solid #9f3a19}
 .hw .hw-stamp{display:block;grid-row:1/3;width:100%;height:auto}
 .hw .hw-label{display:flex;align-items:baseline;justify-content:space-between;gap:3px 5px;flex-wrap:wrap}
 .hw .hw-title{font-size:.98em;line-height:1.3}
 .hw .hw-title b{font-weight:650}
 .hw .hw-title span{white-space:nowrap;font:600 .95em var(--mono);color:#59472e}
 .hw .hw-range{font:600 .92em var(--mono);color:#78361b;white-space:nowrap;letter-spacing:-.03em}
 .hw .hw-note{grid-column:2;font-size:.96em;line-height:1.3;color:#263842}
 .hw ol.hw-roster .hw-label{display:grid;gap:5px}
 .hw ol.hw-roster .hw-stamp{grid-row:1}
 .hw ol.hw-roster .hw-range{font-size:1.12em}
 .hw .hw-foot{display:flex;gap:7px;align-items:center;flex-wrap:wrap;margin-top:9px}
 .hw .hw-foot .soft,.hw .hw-foot .primary{font-size:.96em;min-height:36px}
 .hw .hw-foot [data-do=house-back]{margin-left:auto}
 .hw .hw-status{margin-top:11px;color:#e6eeef;line-height:1.4;user-select:text}
 .hw .hw-status b{color:#ffd39e}
 .hw .hw-status p{margin:4px 0}
 .hw .hw-key-tip{display:none}
 .hw:has(.hw-key:focus-visible) .hw-key-tip{display:inline}
 .hw button:enabled:focus-visible{outline:3px solid #fff;outline-offset:1px;box-shadow:0 0 0 6px #122c43;z-index:1}
 body.contrast .hw .hw-slip,body.contrast .hw .hw-note{color:#081627}
 @container watch (max-width:682px){.hw .hw-case{grid-template-columns:minmax(0,1fr);padding:11px 11px 14px}.hw .hw-wheel{max-width:318px}.hw .hw-slip{min-height:64px}}
 @container watch (min-width:683px) and (max-width:746px){.hw .hw-slip{gap:3px 6px;padding-inline:6px;grid-template-columns:31px minmax(0,1fr)}.hw .hw-title{font-size:.94em}}
 @container watch (max-width:380px){.hw .hw-key{font-size:.95em;width:12.4%}.hw .hw-slip{grid-template-columns:32px minmax(0,1fr);padding-inline:7px}.hw .hw-label{display:grid}.hw .hw-note{grid-column:1/-1}.hw .hw-stamp{grid-row:1}.hw .hw-foot [data-do=house-back]{margin-left:0}}
 @media(forced-colors:active){.hw .hw-wheel svg,.hw .hw-stamp{forced-color-adjust:none}.hw .hw-key,.hw .hw-slip{border:1px solid ButtonText}.hw [aria-pressed=true]{outline:3px solid Highlight}}
 </style>`;
 function render({state={},known=false,solved=false}){
  const p=selected(state);
  const shortcut=known&&!solved&&!(right(state,person('four'))&&right(state,person('milo')));
  const order=solved?[...people].sort((a,b)=>hours.indexOf(a.at)-hours.indexOf(b.at)):people;
  const lanes=hours.slice(0,-1).map((_,i)=>people.filter(q=>{
   const n=solved?hours.indexOf(q.at):start(state,q);
   return n>=0&&n<=i&&i<n+q.length;
  }));
  const help=state.help===1?p.hint:state.help===2?p.name+' takes '+range(hours.indexOf(p.at),hours.indexOf(p.at)+p.length)+'.':'';
  const count=lanes.filter(l=>l.length).length;
  return `<section class="hw" aria-label="Night watch">${styles}
   <h2>The night watch <span>19:00–07:00</span></h2>
   <p>${solved?'All 12 hours covered. Each hand stays on its bell until the next takes over.':'Take turns holding the flood stop. Pick a slip, then its start hour. Leave no gaps. <span class="hw-key-tip">← → then Enter</span>'}</p>
   <div class="hw-case">${dial(state,lanes,solved)}
    <${solved?'ol':'div role="group"'} class="hw-roster" aria-label="House bells">${order.map(q=>slip(state,q,solved)).join('')}</${solved?'ol':'div'}>
   </div>
   ${solved?'':`<div class="hw-status" role="status" aria-atomic="true"><b>Setting ${p.name} · ${p.length} h</b> &nbsp; ${count} of 12 hours covered. ${report(state,lanes)}
    ${help?'<p><b>Pip</b> · '+help+'</p>':''}
    ${shortcut?'<p><b>Pip</b> · The roof heron copies the request bell at the tram stop. Only the real tram shakes both flats at nine.</p>':''}</div>`}
   <div class="hw-foot">${solved?button('house-review','','Review the last call','primary'):
    (state.help===2?button('hw-fit','','Set this shift','primary'):button('hw-help','',state.help?'Show start':'Ask Pip','soft'))+
    (shortcut?button('hw-tram','','Use Pip’s tram stop · set both flats','soft'):'')+
    (start(state,p)>=0?button('hw-lift','','Lift '+p.name+'’s shift','soft'):'')}
    ${button('house-back','','Back to housephone','soft')}</div>
  </section>`;
 }
 window.HouseWatch={render};
})();

'use strict';
(() => {
 const names = {K:'Knock', B:'Ring'};
 const pressed = {K:'scale(1.05,.74)', B:'translateY(6px) scale(.96)'};
 const marks = {
  K:'<path d="M8 6a7.5 7.5 0 1 0 8 0M8 3h8v5H8z"/><path d="M10 20h4" stroke-width="3.5"/>',
  B:'<path d="M4.5 17c4-3 0-12 7.5-12s3.5 9 7.5 12zM12 3v2m-2 15q2 2 4 0"/>'
 };
 const icon = (path, size) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
 const repeat = (count, draw) => Array.from({length:count}, (_,i) => draw(i)).join('');

 // The plate has a single light source above the left shoulder of the visitor.
 const metal = (id, colors, axis = 'x2="0" y2="1"') =>
  `<linearGradient id="hp87-${id}" ${axis}>${colors.split(' ').map((color,i,all) =>
   `<stop offset="${i/(all.length-1)}" stop-color="#${color}"/>`).join('')}</linearGradient>`;
 const diagonal = 'x2=".68" y2="1"';
 const screw = (x, y, angle) => `<g transform="translate(${x} ${y})">
  <circle cy=".6" r="3.6" fill="#332114"/><circle r="3" fill="url(#hp87-screw)"/>
  <g transform="rotate(${angle})"><path d="M-2 0H2" stroke="#382114" stroke-width="1.1"/><path d="M-2 .7H2" stroke="#ffecab" stroke-width=".45"/></g></g>`;

 const hoop = 'M55 27C35 32 24 47 24 67c0 25 19 41 44 41s44-16 44-41c0-20-11-35-31-40';
 const knocker = `<svg class="hp87-art" viewBox="0 0 136 128" aria-hidden="true">
  <defs>
   ${metal('screw','fff1b7 d79a54 754529',diagonal)}
   ${metal('cast','fff0b5 b77b38 6c4021 d29754 56331d',diagonal)}
   ${metal('groove','163431 31544e 0b2223')}
   ${metal('barrel','674321 e6ac5a fff3b4 ecc47c ab672e 623319 8a542b f6b562 674023')}
   ${metal('loop','865025 f4c379 fff2b0 d49542 8e4f23 d69041 ffdb88 9a5c2c f8c06e',diagonal)}
   ${metal('gleam','ffefac 895529 fff9d3 eab153 673511 ffd694 fff6c2','x2=".88" y2=".38"')}
   <radialGradient id="hp87-ball" cx=".35" cy=".24" r=".79">
    <stop stop-color="#fffad5"/><stop offset=".23" stop-color="#ffdc8a"/><stop offset=".52" stop-color="#bc792f"/>
    <stop offset=".78" stop-color="#693913"/><stop offset=".96" stop-color="#e4a95c"/><stop offset="1" stop-color="#653819"/>
   </radialGradient>
  </defs>
  <path d="M68 4Q81 5 88 17L101 26V43Q89 54 89 73L84 96Q83 116 68 122Q53 116 52 96L47 73Q47 54 35 43V26L48 17Q55 5 68 4Z" fill="url(#hp87-cast)" stroke="#071a1a" stroke-width="3"/>
  <path d="M68 9Q80 11 84 21L96 29V40Q83 54 84 73L79 95Q79 110 68 116Q57 110 57 95L52 73Q53 54 40 40V29L52 21Q56 11 68 9Z" fill="url(#hp87-groove)" stroke="#613b1b" stroke-width="1.3"/>
  <path d="M56 48Q62 55 56 74L68 86L80 74Q74 55 80 48" stroke="#bf9559" stroke-width=".9" fill="none" opacity=".65"/>
  <g stroke="#e8c788" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" fill="none">
   <path d="m60 62 8-7 8 7m-13-2v7h10v-7m-5 4v3M59 72q3-2 6 0t6 0t6 0m-16 4q2-2 5 0t5 0t4 0"/>
  </g>
  ${screw(68,14,-23)}
  <circle cx="68" cy="102" r="15" fill="url(#hp87-cast)" stroke="#261d13" stroke-width="1.7"/>
  <circle cx="68" cy="102" r="11.5" fill="#78502c" stroke="#ffe0a2"/>
  <g class="hp87-moving">
   <path d="${hoop}" transform="translate(2 5)" fill="none" stroke="#031011" stroke-width="19" opacity=".55"/>
   <g fill="none" stroke-linecap="round">
    <path d="${hoop}" stroke="#422312" stroke-width="18" transform="translate(0 1)"/>
    <path d="${hoop}" stroke="url(#hp87-cast)" stroke-width="16"/>
    <path d="${hoop}" stroke="url(#hp87-loop)" stroke-width="13" transform="translate(-.6 -1.1)"/>
    <path d="${hoop}" stroke="url(#hp87-gleam)" stroke-width="5.4" transform="translate(-1.6 -3.2)" opacity=".8"/>
    <path d="M18 65q0-20 19-33M38 94q7 6 15 7m37-64q15 9 15 27m-6 34q12-9 16-23" stroke="#fff5c3" stroke-width="1.5"/>
    <path d="M26 76q3 15 17 24m39 12q14-3 24-16m1-45q-4-8-12-13" stroke="#603010" stroke-width="1.1" opacity=".65"/>
   </g>
   ${[[-1,53],[1,83]].map(([side,x]) => `<g transform="translate(${x} 106) rotate(${side*-15})">
    <rect x="-3.8" y="-9.5" width="7.6" height="19" rx="2.6" fill="url(#hp87-barrel)" stroke="#6b3b19"/>
    <path d="M-1.6-8V8" stroke="#ffedb2" opacity=".7"/></g>`).join('')}
   <circle cx="68" cy="107" r="12" fill="url(#hp87-ball)" stroke="#734519"/>
   <path d="M60 104q2-6 9-6" fill="none" stroke="#fff6d2" stroke-width="1.8" stroke-linecap="round"/>
  </g>
  <rect x="36" y="21" width="64" height="20" rx="7" fill="#081311" opacity=".65"/>
  <rect x="36" y="18" width="64" height="19" rx="6" fill="url(#hp87-barrel)" stroke="#41230e" stroke-width="1.3"/>
  ${[43,49,56,80,87,93].map(x => `<rect x="${x-2}" y="16.5" width="4" height="22" rx="1.6" fill="url(#hp87-barrel)" stroke="#74441c" stroke-width=".9"/>`).join('')}
  ${screw(68,27.5,26)}
 </svg>`;

 const bell = `<svg class="hp87-art" viewBox="0 0 136 128" aria-hidden="true">
  <defs>
   ${metal('bezel','ffe69c c38b51 784d27 f9ce7a 915326 553119',diagonal)}
   ${metal('socket','0c1e1e 27453e 7b886c')}
   ${metal('lip','d6ba88 fffee4 c9ac7e b99666 855e3e','x2=".87" y2=".32"')}
   <radialGradient id="hp87-ivory" cx=".33" cy=".19" r=".84">
    <stop stop-color="#fffef0"/><stop offset=".54" stop-color="#f8eaca"/>
    <stop offset=".88" stop-color="#ead3a6"/><stop offset="1" stop-color="#c59f6f"/>
   </radialGradient>
  </defs>
  <g transform="translate(68 63)">
   <circle cy="3" r="54" fill="#06191a" stroke="#78a094" stroke-width=".9"/>
   <circle r="54" fill="url(#hp87-bezel)" stroke="#192320" stroke-width="2"/>
   <circle r="50" fill="url(#hp87-socket)" stroke="#56371d" stroke-width="1.4"/>
   <circle r="47" fill="none" stroke="#f4d396" stroke-width="2.6" stroke-dasharray=".9 3.2" opacity=".65"/>
   <circle r="43.5" fill="#0b1312" stroke="url(#hp87-bezel)" stroke-width="3.8"/>
   <circle r="40" fill="#392f23" stroke="#070f10" stroke-width="2.5"/>
   <path d="M-51 -7A52 52 0 0 1-13-50m25 100a52 52 0 0 0 28-17" stroke="#ffefbb" stroke-width="1.5" fill="none"/>
   <circle cy="3" r="37" fill="url(#hp87-lip)" stroke="#7d5834"/>
  </g>
  <g class="hp87-moving">
   <circle cx="68" cy="59" r="37" fill="url(#hp87-ivory)" stroke="#f7e4ba" stroke-width="1.1"/>
   <circle cx="68" cy="59" r="31" fill="none" stroke="#fffbea" stroke-width="1.2"/>
   <circle cx="68" cy="58" r="31" fill="none" stroke="#b48b5e" stroke-width="1" opacity=".64"/>
   <path d="M37 49q6-19 26-22" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" opacity=".9"/>
   <g transform="translate(47 39) scale(1.75)" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55">
    <g transform="translate(0 .9)" stroke="#fffbea">${marks.B}</g>
    <g stroke="#866438">${marks.B}<path d="M3 10q0-3 2-5m16 5q0-3-2-5" stroke-width="1.1"/></g>
   </g>
  </g>
 </svg>`;

 function key(symbol, art) {
  const label = names[symbol];
  return button('house-tap', symbol, art+`<span class="hp87-caption">${label}<kbd aria-hidden="true">${symbol}</kbd></span>`,
   'hp87-key', `data-house-key="${symbol}" aria-label="${label}" aria-keyshortcuts="${symbol}" title="${label} (${symbol})"`);
 }

 function switches(c,selected) {
  const choice=(symbol,art)=>button('ha-try',symbol,
   art+`<span class="hp87-caption">${esc(c[symbol].label)}<kbd aria-hidden="true">${symbol}</kbd></span>`,
   'hp87-key',`data-house-key="${symbol}" aria-keyshortcuts="${symbol}" aria-pressed="${selected===symbol}"`);
  return `<div class="hp-plate ha-plate" data-house-plate data-lit="${!!selected}" role="group" aria-label="Pip’s local switch">
   <div class="hp87-fasteners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
   <div class="hp87-works">
    ${choice('K',knocker)}
    <div class="hp87-speaker" aria-hidden="true"><span class="hp87-lamp"></span><span class="hp87-grille">${repeat(7,()=>'<i></i>')}</span></div>
    ${choice('B',bell)}
   </div>
  </div>`;
 }

 function strip(label, sequence, slots) {
  const spoken = [...sequence].map(s => names[s]).join(', ') || 'empty';
  return `<div class="hp87-row" role="img" aria-label="${label}, ${spoken}. ${sequence.length} of ${slots}.">
   <span>${label}</span><span class="hp87-cells">${repeat(slots, i => {
    const symbol = sequence[i];
    return symbol ? `<span data-house-mark="${symbol}">${icon(marks[symbol],20)}</span>` : '<span></span>';
   })}</span><span>${sequence.length}/${slots}</span>
  </div>`;
 }

 function render({pattern = '', limit = 6, station = '', lit = false, reply = '',from='Reply'} = {}) {
  const slots = Number.isInteger(limit) ? Math.min(6, Math.max(1, limit)) : 6;
  const symbols = value => String(value).replace(/[^KB]/g, '').slice(0, 6);
  const entry = symbols(pattern).slice(0, slots), incoming = symbols(reply);
  return `<div class="hp-plate" data-house-plate data-lit="${!!lit}" role="group" aria-label="Housephone">
   <div class="hp87-fasteners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
   <div class="hp87-station"><span title="${esc(station)}">${esc(station)}</span></div>
   <div class="hp87-works">
    ${key('K', knocker)}
    <div class="hp87-speaker">
     <span class="hp87-lamp" role="img" aria-label="Line lamp ${lit ? 'on' : 'off'}"></span>
     <span class="hp87-grille" aria-hidden="true">${repeat(9, () => '<i></i>')}</span>
    </div>
    ${key('B', bell)}
   </div>
   <div class="hp87-glass" role="status" aria-atomic="true">
    ${incoming ? strip(esc(from), incoming, incoming.length) : ''}${strip('Yours', entry, slots)}
   </div>
   <div class="hp87-actions">
    ${button('house-erase', '', icon('<path d="m9 4-6 8 6 8h12V4zM12 9l5 6m0-6-5 6"/>',16)+'Undo', 'hp87-tool', 'title="Undo the last tap"'+(entry?'':' disabled'))}
    ${button('house-clear', '', 'Clear', 'hp87-tool', 'title="Clear all taps"'+(entry?'':' disabled'))}
    ${button('house-send', '', 'Send'+icon('<path d="M3 12h17m-6-6 6 6-6 6"/>',17), 'hp87-tool hp87-send')}
   </div>
  </div>`;
 }

 // Ordinary taps only advance the strip. Keep the physical buttons, their
 // focus, and the large street illustration mounted until a station changes.
 function write(plate,entry,limit) {
  const row=plate.querySelector('.hp87-row:last-child');
  row.outerHTML=strip('Yours',entry,limit);
  const tools=plate.querySelectorAll('[data-do="house-erase"],[data-do="house-clear"]');
  for(const tool of tools){
   if(!entry&&document.activeElement===tool)plate.querySelector('[data-house-key]')?.focus({preventScroll:true});
   tool.disabled=!entry;
  }
 }

 function flash(symbol) {
  if (document.hidden || (symbol !== 'K' && symbol !== 'B')) return;
  const plate = document.querySelector('[data-house-plate]');
  if (!plate || plate.closest('[hidden],.quiet,.asleep') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const key = plate.querySelector(`[data-house-key="${symbol}"]`);
  if (!key?.animate || !key.getClientRects().length) return;
  const moving=key.querySelector('.hp87-moving');
  for(const a of moving.getAnimations?.()||[])a.cancel();
  moving.animate([
   {transform:pressed[symbol]}, {transform:pressed[symbol], offset:.15, easing:symbol === 'K' ? 'ease-in' : 'ease-out'},
   {transform:'none', offset:.55, easing:'ease-out'},
   {transform:symbol === 'K' ? 'scale(1,.95)' : 'translateY(1px)', offset:.74, easing:'ease-in'}, {transform:'none'}
  ], symbol === 'K' ? 265 : 210);
  key.animate([{filter:'brightness(1.32)'}, {filter:'none'}], 280);
  plate.querySelector('.hp87-lamp').animate([
   {background:'#fff9bf', boxShadow:'0 0 6px #fff3a7, 0 0 22px 5px #ffae46'}, {}
  ], 320);
 }

 const style = document.createElement('style');
 style.textContent = `
 .hp-plate{
  position:relative;isolation:isolate;container:hp87 / inline-size;flex:none;width:100%;max-width:560px;min-width:0;margin-inline:auto;
  display:grid;grid-template-columns:minmax(0,1fr);gap:7px;padding:13px clamp(13px,5%,24px) 16px;
  border:2px solid #132828;border-radius:23px;color:#fff4d6;text-align:center;
  background:
   radial-gradient(ellipse at 12% 0%,#d0fff124,transparent 58%),
   repeating-linear-gradient(174deg,#fff8c905,transparent 1.3px,transparent 4px,#001a1b09 5px),
   linear-gradient(147deg,#406f6c 3%,#275552 40%,#1d4544 70%,#1a3839);
  box-shadow:inset 0 1px 1px #ecffe094,inset 2px 3px 5px #c0fbde30,inset -2px -3px 2px #0519199e,
   inset 0 -6px 14px #061e2060,0 3px 0 #0b2123,0 5px 0 #071819,0 9px 16px -5px #030e16a6
 }
 .hp-plate::before{content:'';position:absolute;inset:6px;pointer-events:none;border-radius:16px;border:1px solid #efd69561;box-shadow:0 1px #06191a66,inset 0 1px #06191a66}
 .hp-plate .hp87-fasteners{pointer-events:none;position:absolute;inset:13px 10px;display:grid;grid-template-columns:auto auto;justify-content:space-between;align-content:space-between}
 .hp-plate .hp87-fasteners i{
  width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 34% 26%,#fff5b9,#be9156 43%,#725335 79%,#eee09f);
  box-shadow:0 0 0 1px #091c1a,0 1px 1px 1.5px #cadeae5c,inset 0 0 0 1px #33271780
 }
 .hp-plate .hp87-fasteners i::before{content:'';display:block;width:7px;height:1.6px;margin:4px auto;background:#412b17;box-shadow:0 1px #fff1bb85;transform:rotate(-33deg)}
 .hp-plate .hp87-fasteners i:nth-child(2)::before{transform:rotate(51deg)}
 .hp-plate .hp87-fasteners i:nth-child(3)::before{transform:rotate(17deg)}
 .hp-plate .hp87-fasteners i:nth-child(4)::before{transform:rotate(-68deg)}
 .hp-plate .hp87-station{display:flex;align-items:center;justify-content:center;gap:8px;height:31px;min-width:0;margin-inline:16px}
 .hp-plate .hp87-station::before,.hp-plate .hp87-station::after{content:'';flex:1;height:5px;border-block:1px solid #e4ce8d91;box-shadow:0 1px #0d29276b,inset 0 1px #0d29276b}
 .hp-plate .hp87-station span{
  position:relative;min-width:min(80%,190px);max-width:100%;height:28px;padding:0 15px;
  overflow:hidden;white-space:nowrap;text-overflow:ellipsis;letter-spacing:.015em;
  font:600 clamp(14px,4cqw,16px)/26px Georgia,serif;color:#263632;text-shadow:0 1px #ffffeb;
  background:linear-gradient(99deg,#dbbf8f,#f4e3bf 19%,#f6e8cd 60%,#dfcba2);border:1px solid #493923;border-radius:4px;
  box-shadow:0 0 0 1px #102828,0 2px 1px #092525a6,inset 0 2px 3px #5f381e75,inset 0 -1px #fffadc
 }
 .hp-plate .hp87-station span::before,.hp-plate .hp87-station span::after{
  position:absolute;content:'';inset:0 auto 0 0;width:6px;box-shadow:0 0 3px #412a14;
  background:linear-gradient(#aa7437,#ffe6a1 13%,#d09d55 32%,#8d592b 72%,#daa057 94%,#6e391c)
 }
 .hp-plate .hp87-station span::after{left:auto;right:0}

 .hp-plate .hp87-works{width:min(100%,452px);margin-inline:auto;display:grid;grid-template-columns:minmax(0,1fr) clamp(27px,11cqw,51px) minmax(0,1fr)}
 .hp-plate .hp87-key{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;border-radius:16px;padding:0;background:none;color:inherit}
 .hp-plate .hp87-art{display:block;width:100%;height:clamp(100px,32cqw,119px);pointer-events:none;filter:drop-shadow(1px 3px 2px #02181987)}
 .hp-plate .hp87-caption{display:flex;align-items:center;justify-content:center;gap:7px;height:24px;font:600 1em/1 var(--sans);letter-spacing:.03em;text-shadow:0 1px 1px #001010}
 .hp-plate kbd{font:500 11px/15px var(--mono);width:17px;border-radius:4px;color:#ecedd6;background:#0a25256e;border:1px solid #afccaf82;box-shadow:0 1px #061b1b94}
 .hp-plate .hp87-speaker{display:flex;flex-direction:column;align-items:center;justify-content:center;padding-bottom:24px;gap:13px}
 .hp-plate .hp87-lamp{
  width:13px;height:13px;border-radius:50%;background:radial-gradient(circle at 32% 26%,#ffe8b6,#a05d2e 23%,#542c15 61%,#bb6931);
  box-shadow:0 0 0 1px #241d11,0 0 0 3px #bd965a,0 1px 0 4px #102323,0 2px 1px 4px #d1e8bf5e
 }
 .hp-plate[data-lit=true] .hp87-lamp{
  background:radial-gradient(circle at 41% 32%,#fffde6,#ffe291 28%,#ffb343 60%,#b4480a 91%);
  box-shadow:0 0 0 1px #87421c,0 0 0 3px #e6b76c,0 1px 0 4px #142525,0 0 12px 4px #ffae46b0,0 0 25px 6px #ffae464d
 }
 .hp-plate .hp87-grille{display:grid;gap:3px;justify-items:center;width:92%}
 .hp-plate .hp87-grille i{display:block;width:100%;height:4px;border-radius:6px;background:#0b2424;box-shadow:inset 0 2px 1px #021012,0 1px #bfdfbf69}
 .hp-plate .hp87-grille i:is(:nth-child(2),:nth-last-child(2)){width:84%}
 .hp-plate .hp87-grille i:is(:first-child,:last-child){width:56%}

 .hp-plate .hp87-glass{
  position:relative;padding:6px 9px;border-radius:8px;background:linear-gradient(120deg,#0d1d1b,#192922 54%,#121c1b);
  color:#ffd18c;font:600 11px/1 var(--mono);text-shadow:0 0 5px #ffb74355;
  box-shadow:0 1px 1px #dce5bc78,0 -1px 1px #081915,inset 0 0 0 2px #10241f,inset 0 3px 8px #020908
 }
 .hp-plate .hp87-glass::after{content:'';position:absolute;pointer-events:none;inset:2px;border-radius:6px;background:linear-gradient(117deg,transparent 16%,#eeeeb509 16.3%,#fffff00c 39%,transparent 39.4%),linear-gradient(#ddefd30e,transparent 45%)}
 .hp-plate .hp87-row{display:grid;grid-template-columns:max(39px,12%) minmax(0,1fr) max(26px,9%);gap:5px;align-items:center;height:23px;text-transform:uppercase}
 .hp-plate .hp87-row:not(:last-child){color:#a7f2db;text-shadow:0 0 5px #79efd470;margin-bottom:2px}
 .hp-plate .hp87-cells{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:3px}
 .hp-plate .hp87-cells span{display:grid;place-items:center;height:22px;border-radius:4px;background:#020b0b47;box-shadow:inset 0 1px 2px #0005,0 1px #a0bb8824}
 .hp-plate .hp87-cells span:empty::after{content:'';width:5px;height:5px;border-radius:50%;background:#6b7561;box-shadow:inset 0 1px #293e32,0 -1px 2px #0006}
 .hp-plate .hp87-cells [data-house-mark]{background:radial-gradient(ellipse,#ffad4033,#e7a14f0d)}
 .hp-plate .hp87-row:not(:last-child) [data-house-mark]{background:radial-gradient(ellipse,#6fe6c931,#6fe6c909)}
 .hp-plate .hp87-cells svg{max-width:100%;filter:drop-shadow(0 0 3px currentColor)}

 .hp-plate .hp87-actions{display:grid;grid-template-columns:1fr 1fr 1.4fr;gap:7px;height:34px;margin-inline:13px}
 .hp-plate .hp87-tool{
  display:flex;align-items:center;justify-content:center;gap:5px;min-width:0;font:550 .95em/1 var(--sans);
  border:1px solid #102220;border-radius:8px;background:linear-gradient(#47716a,#274d49);text-shadow:0 1px #152b2a;
  box-shadow:inset 0 1px #d2e8c762,inset 0 -2px #193635,0 2px 0 #081e1e,0 3px 4px #001a1c99
 }
 .hp-plate .hp87-send{font-weight:650;background:linear-gradient(#ffe4aa,#e0a756);color:#32220f;text-shadow:0 1px #fff0be88;box-shadow:inset 0 1px #fff9db,inset 0 -2px #a06831,0 2px 0 #15201b,0 3px 4px #001a1c99}
 .hp-plate button:focus-visible{outline:2px solid #ffecad;outline-offset:1px}
 .hp-plate .hp87-key:is(:hover,:focus-visible) .hp87-art{filter:drop-shadow(1px 4px 3px #02181999) brightness(1.1)}
 .hp-plate .hp87-tool:hover{filter:brightness(1.14)}
 .hp-plate .hp87-tool:active{box-shadow:inset 0 2px 4px #061a1a61,0 1px #091a19}
 .hp-plate .hp87-key:active:not(:disabled){filter:brightness(1.16)}
 .hp-plate [data-house-key=K] .hp87-moving{transform-origin:68px 27px}
 .hp-plate [data-house-key=B] .hp87-moving{transform-origin:68px 59px}
 @media(prefers-reduced-motion:no-preference){
  .hp-plate .hp87-moving{transition:transform .19s cubic-bezier(.15,.83,.3,1.42)}
  .hp-plate .hp87-art,.hp-plate .hp87-tool{transition:filter .14s,transform .09s,box-shadow .09s}
  body:not(.quiet) .hp-plate .hp87-tool:active{transform:translateY(2px)}
  body:not(.quiet) .hp-plate .hp87-key:active .hp87-moving{transition-duration:.065s;transition-timing-function:ease-out}
  body:not(.quiet) .hp-plate [data-house-key=K]:active .hp87-moving{transform:${pressed.K}}
  body:not(.quiet) .hp-plate [data-house-key=B]:active .hp87-moving{transform:${pressed.B}}
 }
 @container hp87 (max-width:280px){
  .hp-plate .hp87-actions{margin-inline:10px;gap:5px}
  .hp-plate .hp87-tool:not(.hp87-send) svg{display:none}
  .hp-plate .hp87-station{gap:3px}
 }
 body.contrast .hp-plate .hp87-tool:not(.hp87-send){color:white;background:#103332;border-color:#e4eed0}
 body.contrast .hp-plate .hp87-glass{background:#061010;color:#ffe7ab}
 `;
 document.head.append(style);
 window.HousePlate = {render, flash, switches, write};
})();

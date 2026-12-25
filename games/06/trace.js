'use strict';
(() => {
 // A bookmark can filter the timeline, but can never add a discovery to it.
 const opened = () => S.seen.map(byId).filter(Boolean).filter(r => !r.mine);
 const pairFor = (v, rows) => uniq(Array.isArray(v.pair) ? v.pair : [])
  .map(id => rows.find(r => r.id === id)).filter(Boolean).slice(0, 2);

 // Compare the desk's wall-clock stamps independently of the player's time zone.
 const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
 function minutes(r) {
  const [day, month, , time] = r.date.split(' ');
  const [h, m] = time.split(':');
  return Date.UTC(2087, months.indexOf(month), +day, +h, +m) / 60000;
 }
 function distance(a, b) {
  const delta = minutes(b) - minutes(a), n = Math.abs(delta);
  if (!n) return 'Same minute';
  const days = Math.floor(n / 1440), hrs = Math.floor(n / 60) % 24, mins = n % 60;
  const span = [days && days+'d', hrs && hrs+'h', mins && mins+'m'].filter(Boolean).join(' ');
  return 'B is '+span+(delta > 0 ? ' later' : ' earlier');
 }

 // These details come from the two selected sources alone, in either order.
 const observations = {
  'last/offer':'The Office wants the flat closed. Nell asks Milo to keep it open.',
  'order/panel':'The time on the order appears down to the second in the line test.',
  'panel/test':'A minute on the calendar. A return just two seconds into it.',
  'drying/hold':'The Post mentions lit laundry windows. Here’s one from inside.',
  'count/drying':'A child’s voice on the tape. A child’s red coat in the loft.',
  'favor/tickets':'The fares were paid before Iona wrote about moving the benches.',
  'equipment/radio':'The shop ate the plums. The receipt counts them towards labour.',
  'flat/letter':'The inventory can’t explain the lower hook. Nell’s letter can.',
  'bellBook/flat':'The clerk only listed the hooks. The back of the lower one holds a route to the laundry.',
  'bellBook/letter':'The hook was low enough for a kiss. And for hiding things from a small boy.',
  'bellSeal/panel':'Both counters stopped at 11:40. The desk receipt describes a second path that stayed open.',
  'bellMargin/bellSeal':'The signed slip proves the cut. The extra twenty-three seconds belong to a different clock.',
  'bellMargin/roll':'A domestic latch and a city microphone. Both give a person exactly one minute.',
  'bellSeal/test':'The line went down twenty minutes before the one minute when everybody had to speak.',
  'bellReturn/bellSeal':'The city disconnected the uplink. More than seven hours later, people answer through the house bells.',
  'bellReturn/last':'First the room, then the line. The same two falling bells, fourteen minutes apart.',
  'bellReturn/tone':'Two falling bells and a slipped catch. The private line reaches the linen hoist.',
  'bellBread/bread':'A half loaf every morning. Three people finding ways to feed each other.',
  'heron/reed':'A heron stopped three trams. Nell took half a fan apart.',
  'kitchen/recipe':'Mum says to listen for a whisper. Milo likes the black bits.',
  'boat/paint':'One letter on the stencil. One backwards letter on the boat.',
  'ksBangle/ksSeats':'Iona’s bangle against her watch becomes “brass on glass” in B4.'
 };

 const badge = letter => `<span aria-hidden="true" class="tr-badge">${esc(letter)}</span>`;
 function witnessPair(pair){
  if(S.signal.ending||S.signal.witness)return '';
  const cut=pair.find(row=>row.proof==='cut'),life=pair.find(row=>row.proof==='life');
  if(!cut||!life)return '';
  return `<aside class="tr-witness"><b>Two different kinds of evidence</b>
   <p>One record shows a line failure. The other puts people there after noon. Bring both to Witness and choose the building. Nothing has been filed.</p>
   ${button('trace-witness','',ico('signal',16)+' Prepare Witness','soft')}</aside>`;
 }
 function card(r, letter, fixed = false) {
  const title = recordTitle(r), app = APPS[r.app][0];
  const open = button('record', r.id, '<b>'+esc(title)+'</b>'+ico('right', 14), 'tr-open',
   `title="${esc(title)}" aria-label="Open ${esc(title)} in ${esc(app)}"`);
  const remove = fixed ? '' : iconButton('trace-drop', r.id, 'close', 'Remove '+title+' from comparison', '', 15);
  const photo = r.image ? `<img alt="${esc(r.alt)}" src="${esc(photoPath(r.image))}" draggable="false">` : '';
  return `<article class="tr-card tr-${esc(letter)}" aria-label="Record ${esc(letter)}">
   <header>${badge(letter)}<time>${esc(r.date)}</time>
    <span class="tr-source">${ico(esc(r.app), 14)}<span>${esc(app)}</span></span>
    ${kept(r.id) ? ico('saved', 14) : ''}${remove}
   </header>
   ${open}
   <div class="tr-by">${esc(r.by)}</div>
   <div class="tr-excerpt">${photo}<p>${esc(r.body.replace(/\s+/g, ' ').trim())}</p></div>
  </article>`;
 }
 function compare(pair) {
  const [a, b] = pair;
  if (!a) return `<div class="tr-intro">
   <div class="tr-diagram" aria-hidden="true"><span class="tr-A">${badge('A')}</span><i></i><span class="tr-B">${badge('B')}</span></div>
   <h2>Compare two records</h2>
   <p>Choose two entries to see their details and the time between them. Your comparison stays on this desk.</p>
  </div>`;
  const note = b && observations[[a.id, b.id].sort().join('/')];
  const second = b ? `<div class="tr-gap">${esc(distance(a, b))}</div>${card(b, 'B')}
   <p class="tr-caption">${note ? ico('link', 16)+esc(note) : 'Choose another entry to replace B.'}</p>${witnessPair(pair)}`
   : `<div class="tr-next tr-B">${badge('B')} Choose another entry to compare.</div>`;
  return `<div class="tr-heading"><h2>Compare</h2>${button('trace-clear', '', 'Clear', 'micro')}</div>${card(a, 'A')}${second}`;
 }

 function timeline(rows, pair, v) {
  const saved = rows.filter(r => kept(r.id));
  const filter = (key, title, count, on) => button('trace-filter', key, esc(title)+' '+esc(count),
   'tr-filter', `aria-pressed="${on}"`);
  const order = v.newest ? 'Newest first' : 'Oldest first';
  const items = (v.saved ? saved : rows).slice().sort((a, b) =>
   (minutes(a)-minutes(b))*(v.newest ? -1 : 1) || a.id.localeCompare(b.id));
  let prev;
  const list = items.map(r => {
   const [day, time] = r.date.split(' · '), title = recordTitle(r);
   const head = day === prev ? '' : `<h3 class="tr-day">${esc(day)} 2087</h3>`;
   prev = day;
   const index = pair.indexOf(r), letter = 'AB'[index], pinned = kept(r.id);
   const label = [letter, title, r.date, APPS[r.app][0], r.by, pinned && 'Saved'].filter(Boolean).join(', ');
   const hint = letter ? 'Remove '+letter : pair.length === 2 ? 'Replace B' : 'Select '+(pair.length ? 'B' : 'A');
   return head + button('trace-pick', r.id,
    `${letter ? badge(letter) : '<span class="tr-dot"></span>'}
     <span class="tr-entry"><b>${esc(title)}</b>
      <small><time>${esc(time)}</time>${ico(esc(r.app), 14)}<span>${esc(r.by)}</span></small></span>
     ${pinned ? ico('saved', 14) : ''}`,
    'tr-row'+(letter ? ' tr-'+letter : ''),
    `aria-pressed="${index !== -1}" aria-label="${esc(label)}" title="${esc(hint)} · ${esc(title)}"`);
  }).join('');
  return `<section class="tr-timeline" aria-label="Opened records">
   <header class="tr-toolbar">
    ${filter('all', 'All', rows.length, !v.saved)}${filter('saved', 'Saved', saved.length, !!v.saved)}
    ${button('trace-sort', '', esc(order)+ico('up', 13), 'tr-sort'+(v.newest ? ' tr-desc' : ''),
     `aria-label="${esc(order)}. Switch to ${v.newest ? 'oldest' : 'newest'} first"`)}
   </header>
   <div class="tr-list" data-scroll>${list || `<div class="empty">Bookmark a record to see it here.
    ${button('trace-filter', 'all', 'Show all records', 'soft')}</div>`}</div>
  </section>`;
 }
 renderers.trace = v => {
  const rows = opened();
  if (rows.length < 2) {
   const single = rows[0], title = single ? 'One record so far' : 'Your timeline is empty';
   const text = single ? 'Open one more record to compare the two.' : 'Open records to put them in date order here. Your own notes stay in Notes.';
   return `<div class="tr-space"><div class="tr-start scroll">
    ${single ? card(single, 'A', true) : obj('trace', 58)}
    <h2>${esc(title)}</h2><p>${esc(text)}</p>${button('folder', 'home', 'Browse Files', 'soft')}
   </div></div>`;
  }
  const pair = pairFor(v, rows);
  return `<div class="tr-space"><div class="tr-layout">
   ${timeline(rows, pair, v)}
   <section class="tr-compare" aria-label="Private comparison" aria-live="polite">${compare(pair)}</section>
  </div></div>`;
 };

 // Keep the list in place while trying different partners for A.
 function redraw(el, reset = false) {
  const root = winEl('trace'), y = $('.trace-window .tr-list')?.scrollTop || 0;
  const keyboard = el?.matches(':focus-visible');
  drawWindow('trace');
  save();
  if (!root || !el) return;
  const list = $('.tr-list', root);
  if (list && !reset) list.scrollTop = y;
  const target = $$('button', root).find(b => b.dataset.do === el.dataset.do && b.dataset.arg === el.dataset.arg)
   || $('.tr-row[aria-pressed=true]', root) || $('.tr-row', root) || $('.tr-filter', root) || root;
  target.focus({preventScroll:true});
  if ((keyboard || el.matches('.tr-row')) && target.matches('.tr-row')) target.scrollIntoView({block:'nearest'});
 }
 function pick(id, el) {
  const rows = opened(), v = view('trace'), ids = pairFor(v, rows).map(r => r.id);
  if (!rows.some(r => r.id === id)) return;
  if (ids.includes(id)) v.pair = ids.filter(k => k !== id);
  else v.pair = [...ids.slice(0, 1), id];
  redraw(el);
 }
 Object.assign(actions, {
  'trace-witness'(){
   const pair=pairFor(view('trace'),opened());
   if(!witnessPair(pair))return;
   const s=S.signal;
   s.line=pair.find(r=>r.proof==='cut').id;
   s.life=pair.find(r=>r.proof==='life').id;
   s.notice='Records from Timeline · Check the building, then check evidence.';
   setChannel('witness');
  },
  'trace-pick': pick,
  'trace-drop': pick,
  'trace-clear'(id, el) { view('trace').pair = []; redraw(el); },
  'trace-filter'(key, el) { view('trace').saved = key === 'saved'; redraw(el, true); },
  'trace-sort'(id, el) { const v = view('trace'); v.newest = !v.newest; redraw(el, true); }
 });

 // Let a keyboard user cross a long timeline without tabbing through every record.
 document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || !e.target.matches?.('.trace-window .tr-row')) return;
  if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return;
  e.preventDefault();
  const rows = $$('.tr-row', e.target.parentElement), i = rows.indexOf(e.target);
  const next = {ArrowUp:i-1, ArrowDown:i+1, Home:0, End:rows.length-1}[e.key];
  const row = rows[clamp(next, 0, rows.length-1)];
  row.focus({preventScroll:true});
  row.scrollIntoView({block:'nearest'});
 });

 const style = document.createElement('style');
 style.textContent = `
 .trace-window .title>.i {color:#9edfdc}
 .trace-window .tr-space {container:timeline / size;height:100%;background:linear-gradient(130deg,#33436222,#0a142c39)}
 .trace-window .tr-layout {height:100%;display:grid;grid-template-columns:clamp(265px,40%,410px) minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
 .trace-window .tr-A {--mark:var(--accent);--wash:#ffb67e14}
 .trace-window .tr-B {--mark:#94e6dd;--wash:#7ee9e216}
 .trace-window .tr-badge {position:relative;display:grid;place-items:center;flex:none;width:20px;height:20px;border-radius:50%;background:var(--mark);color:#152136;font:650 12px var(--mono)}
 .trace-window .i-saved {color:var(--accent)}
 .trace-window .tr-timeline {display:flex;flex-direction:column;min-height:0;background:#0a122738;border-right:1px solid var(--line)}
 .trace-window .tr-toolbar,.trace-window .tr-heading {display:flex;align-items:center;gap:4px;height:51px;flex:none}
 .trace-window .tr-toolbar {border-bottom:1px solid var(--line);padding:0 10px}
 .trace-window .tr-filter,.trace-window .tr-sort {display:flex;align-items:center;justify-content:center;gap:4px;min-height:32px;padding:4px 8px;color:var(--muted);font-size:.89em;white-space:nowrap;border-radius:8px}
 .trace-window .tr-sort {margin-left:auto;padding-inline:5px}
 .trace-window .tr-desc .i {transform:rotate(180deg)}
 .trace-window .tr-filter:hover,.trace-window .tr-sort:hover,.trace-window .tr-row:hover {background:var(--tint)}
 .trace-window .tr-filter[aria-pressed=true] {background:var(--select);color:var(--text)}
 .trace-window .tr-list,.trace-window .tr-compare {overflow:auto;overscroll-behavior:contain}
 .trace-window .tr-list {min-height:0;flex:1;padding:0 7px 12px;scroll-padding-top:32px}
 .trace-window .tr-list .soft {display:flex;margin:12px auto}
 .trace-window .tr-day {position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:10px;padding:10px 11px 6px;background:#1a2336;color:var(--muted);font:500 11.5px/16px var(--mono);letter-spacing:.055em;text-transform:uppercase}
 .trace-window .tr-day::after {content:'';flex:1;height:1px;background:var(--line)}
 .trace-window .tr-row {display:grid;align-items:center;width:100%;grid-template-columns:20px minmax(0,1fr) auto;gap:10px;position:relative;padding:9px;border-radius:10px;scroll-margin-block:2px}
 .trace-window .tr-row::before {content:'';position:absolute;left:18.5px;top:0;bottom:0;width:1px;background:var(--rim)}
 .trace-window .tr-dot {position:relative;justify-self:center;width:8px;height:8px;border-radius:50%;background:#a2aec6;box-shadow:0 0 0 3px #202a3d}
 .trace-window .tr-row:hover .tr-dot {background:var(--accent)}
 .trace-window .tr-row[aria-pressed=true] {background:var(--wash);box-shadow:inset 0 0 0 1px var(--line)}
 .trace-window .tr-entry {min-width:0}
 .trace-window .tr-entry b,.trace-window .tr-entry small span,.trace-window .tr-open b,.trace-window .tr-by,.trace-window .tr-source {display:block;min-width:0;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
 .trace-window .tr-entry b {font-size:1em;line-height:1.35}
 .trace-window .tr-entry small {display:flex;align-items:center;gap:7px;font-size:.86em;color:var(--muted);margin-top:3px}
 .trace-window .tr-entry time {font:1em var(--mono);color:var(--mark,#d3d9e8)}
 .trace-window .tr-start,.trace-window .tr-intro {display:flex;flex-direction:column;align-items:center;text-align:center;padding:20px;margin:auto;gap:12px;max-width:440px}
 .trace-window .tr-start>*,.trace-window .tr-intro>* {flex:none}
 .trace-window .tr-start>:first-child,.trace-window .tr-intro>:first-child {margin-top:auto}
 .trace-window .tr-start>:last-child,.trace-window .tr-intro>:last-child {margin-bottom:auto}
 .trace-window .tr-intro {height:100%}
 .trace-window .tr-start h2,.trace-window .tr-intro h2 {font-size:1.38em;font-weight:550;letter-spacing:-.03em}
 .trace-window .tr-start>p,.trace-window .tr-intro>p {line-height:1.55;max-width:32ch;color:var(--muted)}
 .trace-window .tr-diagram {display:flex;align-items:center;gap:6px;padding:15px 0}
 .trace-window .tr-diagram .tr-badge {width:32px;height:32px;font-size:15px;box-shadow:0 0 0 6px var(--wash),0 0 0 13px var(--wash)}
 .trace-window .tr-diagram i {width:78px;border-top:1px dashed var(--muted)}
 .trace-window .tr-compare {min-width:0;width:100%;padding:0 clamp(12px,2.4cqw,26px) 14px;max-width:800px;margin-inline:auto;--lines:3}
 .trace-window .tr-heading {justify-content:space-between}
 .trace-window .tr-heading h2 {font-size:1.2em;letter-spacing:-.02em;font-weight:550}
 .trace-window .tr-card {width:100%;padding:5px 13px 12px;background:linear-gradient(118deg,var(--wash),#ccd6fa06);border-radius:13px;border:1px solid var(--rim);text-align:left}
 .trace-window .tr-card header,.trace-window .tr-open,.trace-window .tr-gap,.trace-window .tr-next {display:flex;align-items:center;gap:9px}
 .trace-window .tr-card header {height:30px}
 .trace-window .tr-card time {color:var(--mark);font:500 .9em var(--mono);white-space:nowrap}
 .trace-window .tr-source {display:flex;align-items:center;gap:5px;margin-left:auto;color:var(--muted);font-size:.86em}
 .trace-window .tr-source span {overflow:hidden;text-overflow:ellipsis}
 .trace-window .tr-card .icon-btn {margin-right:-6px;color:var(--muted)}
 .trace-window .tr-open {max-width:100%;min-height:28px;font-size:1.11em;letter-spacing:-.015em;border-radius:6px}
 .trace-window .tr-open:hover,.trace-window .tr-open .i {color:var(--mark)}
 .trace-window .tr-by {color:var(--muted);font-size:.89em;line-height:1.4}
 .trace-window .tr-excerpt {display:flex;align-items:flex-start;gap:10px;margin-top:6px}
 .trace-window .tr-excerpt img {width:24%;height:4em;border-radius:6px}
 .trace-window .tr-excerpt p {display:-webkit-box;-webkit-line-clamp:var(--lines,4);-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;line-height:1.42;user-select:text}
 .trace-window .tr-gap {justify-content:center;color:#e3e7f2;font:500 .9em var(--mono);padding:10px 0}
 .trace-window .tr-gap::before,.trace-window .tr-gap::after {content:'';flex:1;height:1px;background:var(--rim)}
 .trace-window .tr-next {padding:15px 13px;margin-top:15px;line-height:1.4;color:var(--muted);border:1px dashed var(--rim);border-radius:13px}
 .trace-window .tr-caption {margin:11px 3px 0;color:var(--muted);font-size:.95em;line-height:1.45;user-select:text}
 .trace-window .tr-caption .i {color:var(--accent);margin:0 7px 2px 0}
 @container timeline (min-height:590px) {
  .trace-window .tr-compare {--lines:5}
  .trace-window .tr-card {padding:9px 16px 15px}
  .trace-window .tr-excerpt img {height:6em}
 }
 @container timeline (max-height:480px) {
  .trace-window .tr-compare {--lines:2}
  .trace-window .tr-card {padding:3px 10px 8px}
  .trace-window .tr-excerpt img {height:2.8em}
  .trace-window .tr-heading,.trace-window .tr-toolbar {height:43px}
 }
 @container timeline (max-width:620px) {
  .trace-window .tr-layout {grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}
  .trace-window .tr-timeline {grid-row:2;border-top:1px solid var(--line);border-right:none}
  .trace-window .tr-compare {grid-row:1;max-height:64cqh;padding:0 10px 9px;--lines:2}
  .trace-window .tr-toolbar {height:44px}
  .trace-window .tr-heading {height:39px}
  .trace-window .tr-heading h2 {font-size:1.08em}
  .trace-window .tr-intro {height:auto;padding:15px 5px 4px;gap:5px}
  .trace-window .tr-intro h2 {font-size:1.16em}
  .trace-window .tr-intro>p {max-width:42ch;font-size:.94em;line-height:1.4}
  .trace-window .tr-diagram,.trace-window .tr-compare .tr-by,.trace-window .tr-compare .tr-excerpt img {display:none}
  .trace-window .tr-compare .tr-card {padding:1px 9px 7px;border-radius:10px}
  .trace-window .tr-card header {gap:6px}
  .trace-window .tr-compare .tr-open {font-size:1em;min-height:23px}
  .trace-window .tr-compare .tr-excerpt {margin-top:1px;font-size:.93em}
  .trace-window .tr-gap {padding:5px 0}
  .trace-window .tr-next {margin-top:6px;padding:9px;font-size:.93em}
  .trace-window .tr-caption {font-size:.91em;line-height:1.35;margin-top:6px}
 }
 @container timeline (max-width:620px) and (max-height:555px) {
  .trace-window .tr-compare {--lines:1}
 }
 @container timeline (max-width:360px) {
  .trace-window .tr-source span {display:none}
  .trace-window .tr-filter,.trace-window .tr-sort {padding-inline:6px}
 }
 @container timeline (max-height:420px) {
  .trace-window .tr-compare .tr-excerpt,.trace-window .tr-compare .tr-by {display:none}
  .trace-window .tr-gap {padding:5px 0}
 }
 @container timeline (max-width:620px) and (max-height:390px) {
  .trace-window .tr-intro>p,.trace-window .tr-caption,.trace-window .tr-compare .tr-source {display:none}
  .trace-window .tr-heading {height:34px}
  .trace-window .tr-compare .tr-card {display:flex;align-items:center;gap:6px;padding:1px 6px}
  .trace-window .tr-compare .tr-card .icon-btn,.trace-window .tr-compare .tr-card .i-saved {display:none}
  .trace-window .tr-compare .tr-open {min-width:0}
  .trace-window .tr-compare .tr-card time {font-size:.8em}
 }
 @container timeline (max-width:620px) and (max-height:260px) {
  .trace-window .tr-layout {grid-template-rows:auto auto;overflow:auto}
  .trace-window .tr-compare {max-height:none}
  .trace-window .tr-list {overflow:visible;flex:none}
 }
 `;
 document.head.append(style);
})();

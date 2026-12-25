'use strict';
(() => {
 const CITY = 60, DOOR = 83, MAX = 120, DEGREES = 2.1;
 const limit = n => Math.max(0, Math.min(MAX, n));
 const seconds = state => Number.isInteger(state.seconds) ? limit(state.seconds) : CITY;
 const angle = n => (n - CITY) * DEGREES;
 const units = n => n === 1 ? '1 second' : n + ' seconds';
 const contact = (n, marked) => marked && n === DOOR ? 'rotate(0)' : 'rotate(-17 114 130)';
 const repeat = (count, draw) => Array.from({length:count}, (_, i) => draw(i)).join('');

 // The city setting sits at twelve o’clock. The two end stops leave room for the counter.
 function point(n,radius) {
  const rad = angle(n) * Math.PI / 180;
  return [(130 + radius * Math.sin(rad)).toFixed(1), (105 - radius * Math.cos(rad)).toFixed(1)];
 }
 function ticks(interval, inside, weight) {
  const marks = repeat(MAX / interval + 1, i => `M${point(i*interval,91)}L${point(i*interval,inside)}`);
  return `<path d="${marks}" stroke="#423c31" stroke-width="${weight}"/>`;
 }
 const scale = ticks(1,86,.9) + ticks(5,82,1.1) + ticks(10,78,1.8) + repeat(MAX / 10 + 1, i => {
  const n = i * 10, [x,y] = point(n,68);
  return `<text x="${x}" y="${y}" dy=".35em" fill="${n === CITY ? '#9a3924' : '#38342e'}">${n}</text>`;
 });
 function screw(x, y, turn) {
  return `<g transform="translate(${x} ${y})">
   <circle cy="1" r="6" fill="#101819"/><circle r="5" fill="#b9ad91" stroke="#f4e5be" stroke-width=".7"/>
   <path d="M-4 0h8" stroke="#514b3c" stroke-width="1.7" transform="rotate(${turn})"/></g>`;
 }
 function dial(n, marked) {
  return `<div class="hd-wheel" tabindex="0" role="slider" aria-label="Contact cam"
    aria-valuemin="0" aria-valuemax="${MAX}" aria-valuenow="${n}" aria-valuetext="${units(n)}"
    aria-describedby="hd-instructions hd-status">
   <svg class="hd-face" aria-hidden="true" viewBox="0 0 260 210" xmlns="http://www.w3.org/2000/svg">
   <defs>
    <linearGradient id="hd-rim" x2=".28" y2="1">
     <stop stop-color="#fff0b9"/><stop offset=".24" stop-color="#b48348"/><stop offset=".55" stop-color="#714d32"/><stop offset=".85" stop-color="#daaa62"/><stop offset="1" stop-color="#ffe2a1"/>
    </linearGradient>
    <radialGradient id="hd-ivory" cy=".58" r=".6">
     <stop stop-color="#fff4d9"/><stop offset=".75" stop-color="#eddfb6"/><stop offset=".9" stop-color="#d4c49d"/><stop offset="1" stop-color="#948363"/>
    </radialGradient>
    <linearGradient id="hd-drums" x2="0" y2="1">
     <stop stop-color="#070d0e"/><stop offset=".5" stop-color="#34403d"/><stop offset="1" stop-color="#0d1314"/>
    </linearGradient>
   </defs>
   ${screw(13,15,28)}${screw(247,15,-42)}${screw(13,195,77)}${screw(247,195,12)}
   ${repeat(6, i => `<g transform="translate(0 ${84 + i*8})" stroke-width="3" stroke-linecap="round">
     <path d="M8 1h11M241 1h11" stroke="#88a99a" opacity=".66"/>
     <path d="M8 0h11M241 0h11" stroke="#152928"/></g>`)}
   <g transform="translate(130 105)">
    <circle cy="2" r="102" fill="#111918"/><circle r="101" fill="url(#hd-rim)" stroke="#433528"/>
    <circle r="97" fill="url(#hd-ivory)" stroke="#67472f" stroke-width="3"/>
    <circle r="93" fill="none" stroke="#7e6a51" stroke-width=".7"/>
    <circle r="52" fill="none" stroke="#998558" stroke-width=".7"/>
    <path d="M-78-47A91 91 0 0 1 32-85" fill="none" stroke="#fffbeb" opacity=".24" stroke-width="6"/>
   </g>
   <g text-anchor="middle" font-family="var(--mono)" font-size="12" font-weight="600">
    ${scale}
    <text x="130" y="78" fill="#715f45" font-size="10" letter-spacing="3">4B</text>
    <rect x="98" y="139" width="64" height="28" rx="4" fill="url(#hd-drums)" stroke="#ab8d5c" stroke-width="2"/>
    <path d="M119.5 141v24m21-24v24" stroke="#000" opacity=".8"/>
    ${repeat(3, i => `<text class="hd-digit" x="${109 + 21*i}" y="161" fill="#ffebba" font-size="21">${String(n).padStart(3,'0')[i]}</text>`)}
    <text x="130" y="182" fill="#574b37" font-size="9" letter-spacing="1.4">SECONDS</text>
   </g>
   <g stroke="#594d38" fill="#bd9148" stroke-linecap="round" stroke-width="1.5">
    <path d="M100 130h14m32 0h14"/>
    <path class="hd-contact" d="M114 130h32" transform="${contact(n,marked)}" stroke="#73603e" stroke-width="2.5"/>
    <circle cx="114" cy="130" r="2.6"/><circle cx="146" cy="130" r="2.6"/>
   </g>
   ${marked ? `<g transform="rotate(${angle(DOOR)} 130 105)" fill="#137366"><path d="M123 4h14l-7 12z"/><path d="M128 14h4v17h-4z"/></g>` : ''}
   <g class="hd-needle" transform="rotate(${angle(n)} 130 105)">
    <path d="M128 123l3-107 4 107z" fill="#452720" opacity=".23" transform="translate(2 2)"/>
    <path d="M126 124l4-108 4 108z" fill="#b83d25" stroke="#73291c" stroke-width=".8"/>
    <path d="M130 26v83" stroke="#ff9a61" stroke-width=".8"/>
   </g>
   <circle cx="130" cy="106" r="12" fill="#44322b"/><circle cx="130" cy="105" r="11" fill="url(#hd-rim)"/>${screw(130,105,angle(n) + 35)}
  </svg></div>`;
 }

 function keys(n) {
  return `<div class="hd-keys" role="group" aria-label="Adjust the cam in seconds">${[-10,-1,1,10].map(step => {
   const label = (step < 0 ? 'Subtract ' : 'Add ') + units(Math.abs(step));
   return button('hd-step',step,(step < 0 ? '−' : '+') + Math.abs(step),'hd-key',
    `aria-label="${label}" aria-describedby="hd-setting hd-status" ${limit(n + step) !== n + step ? 'disabled' : ''}`);
  }).join('')}</div>`;
 }

 const where = t => 6 + 2 * t;
 const pulse = (t,y) => `M0 ${y}H${where(t)-2}l2-13 2 13H252`;
 function trace(n, marked) {
  return `<div class="hd-trace">
   <div class="hd-row" id="hd-setting"><span>Cam contact</span><strong>${n} s</strong></div>
   <svg viewBox="0 0 252 53" aria-hidden="true" preserveAspectRatio="none" fill="none" stroke-linejoin="round">
    <path stroke="#c4ebe2" opacity=".17" stroke-width=".7" d="${repeat(25,i=>`M${where(i*5)} 0V53`)}M0 20H252M0 45H252"/>
    ${marked ? `<path d="M${where(DOOR)} 0V53" stroke="#8ee4cc" stroke-width="1.5" stroke-dasharray="2 2"/>
      <path d="${pulse(DOOR,45)}" stroke="#8ee4cc" stroke-width="2"/>` : '<path d="M0 45H252" stroke="#89a59f" stroke-dasharray="3 4"/>'}
    <path class="hd-pulse" d="${pulse(n,20)}" stroke="#ffc18a" stroke-width="2"/>
   </svg>
   <div class="hd-row"><span>Door latch</span><strong>${marked ? DOOR + ' s' : '—'}</strong></div>
  </div>`;
 }

 function status(n, marked, solved, tested) {
  const diff = n - DOOR;
  if (solved) return 'Cam locked. The circuit closes at 83 seconds, just as he turns the latch.';
  if (!marked) return 'Try a dry run against Pip’s recording. It won’t ring 4B.';
  if (!diff) return 'The marks line up. Press Dry run to lock the cam.';
  if (tested) return `The cam closed ${units(Math.abs(diff))} ${diff < 0 ? 'before' : 'after'} he turned the latch.`;
  return `${units(Math.abs(diff))} ${diff < 0 ? 'early. Turn the cam forward.' : 'late. Turn the cam back.'}`;
 }
 function pip(known, hint) {
  const ready = known || hint === 2;
  const line = ready ? '“I timed him for Nell. With both sticks, eighty-three seconds from his chair to the latch.”'
   : hint === 1 ? '“Nell put a buzzer beside his chair. She had me count from the buzz to the click of the latch.”' : '';
  return `<div class="hd-pip">${line ? `<p id="hd-memory"><b>Pip</b> ${line}</p>` : ''}
   ${ready ? button('hd-set','','Set to 83 s','soft','aria-describedby="hd-memory"')
    : button('hd-hint','',hint ? 'How long did it take?' : 'Ask Pip for a clue','soft',hint ? 'aria-describedby="hd-memory"' : '')}
  </div>`;
 }
 function underside() {
  return `<div class="hd-plate" role="img" tabindex="-1" aria-label="Cam locked at 83 seconds. Scratched underneath, B K K. Ring, Knock, Knock.">
   <svg class="hd-bolts" viewBox="0 0 260 210" preserveAspectRatio="none" aria-hidden="true">
    <path d="M26 10H234l16 16V184l-16 16H26L10 184V26Z" stroke="#5b452f" stroke-opacity=".56" fill="none"/>
    <path d="M28 34l26-11m-17 8 8-2m156 144 32-8M14 136l18-29m-8 9 2-6m197-52 15-14m-27 21 9-7M69 188l18-2"
      stroke="#fff9db" stroke-width="1.2" stroke-linecap="round" opacity=".52"/>
    ${screw(15,15,12)}${screw(245,15,77)}${screw(15,195,-42)}${screw(245,195,28)}
    <g fill="none" stroke="#473c2b" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" opacity=".87">
     <path d="M88 31h30l3 3h18l3-3h30m-76 4h15m38 0h15"/>
     <circle cx="130" cy="29" r="2"/>
     <path d="M53 187H207M61 176l-1-14q1-6 10-6h10q6 0 7 6l-1 14M64 172h18m-18 7h17
      M60 183l-3-13q0-5 5-3l3 10h16l2-9q5-4 6 1l-2 14zM64 183v4m19-4v4
      M91 185l6-24q1-4 5-1m-4 25 6-24q1-3 5-1M53 165v22m-4-24h8v4h-8z
      M173 186v-31h23v32m-19-1v-27h15v27m-13-13h4"/>
     <path d="M110 179q15-9 29-3t28-2" stroke-dasharray="2 5"/>
    </g>
   </svg>
   <span>4B · Underside</span><strong>BKK</strong><b>Ring · Knock · Knock</b>
  </div>`;
 }
 function render({state, known, solved}) {
  const n = solved ? DOOR : seconds(state);
  const marked = solved || Number.isInteger(state.lastRun);
  return `<section class="hd" aria-label="Flat 4B service timer">
   <div class="hd-head"><h2>4B · Service timer</h2>${button('house-back','','Back to housephone','soft')}</div>
   <p class="hd-intro">${solved ? 'Nell fitted a buzzer beside his chair. Under the timer she scratched their knock into the metal.'
    : 'The city reset the cam to 60 seconds. With both sticks, Nell’s neighbour needs longer. Close the circuit just as he reaches the door.'}</p>
   <div class="hd-bench">
    <div class="hd-case">${solved ? underside() : dial(n,marked) + keys(n) +
     '<p id="hd-instructions">Drag or use arrows · Enter to test</p>'}</div>
    <div class="hd-read">
     ${trace(n,marked)}
     <p id="hd-status" role="status">${status(n,marked,solved,n === state.lastRun)}</p>
     ${solved ? button('house-use','four','Put on the line','primary') + '<p class="hd-after"><b>Pip</b> “He asked if he ought to walk faster. Nell went for her screwdriver.”</p>'
       : button('hd-run','','Dry run','primary','aria-describedby="hd-setting hd-status"') + pip(known,state.hint)}
    </div>
   </div>
  </section>`;
 }

 // Housephone owns persistence and replaces the window, including the active key.
 function update(changes, solved, el) {
  const top = el?.closest('[data-scroll]')?.scrollTop;
  Object.assign(view('house').delay, changes);
  window.housePart('delay', solved);
  if (!el) return;
  const root = document.querySelector('.hd');
  if (!root) return;
  const scroll = root.closest('[data-scroll]');
  if (scroll && !solved && top != null) scroll.scrollTop = top;
  const same = Array.from(root.querySelectorAll('button:enabled')).find(b =>
   b.dataset.do === el.dataset.do && b.dataset.arg === el.dataset.arg);
  let next = same;
  if (solved) next = root.querySelector('.hd-plate');
  else if (el.matches('.hd-wheel') || (!same && el.dataset.do === 'hd-step')) next = root.querySelector('.hd-wheel');
  else if (el.dataset.do === 'hd-set') next = root.querySelector('[data-do="hd-run"]');
  else if (!same) next = root.querySelector('[data-do="hd-set"]');
  next?.focus({preventScroll:true});
  next?.scrollIntoView({block:'nearest'});
 }
 Object.assign(actions, {
  'hd-step'(arg, el) {
   const step = Number(arg);
   if (![-10,-1,1,10].includes(step)) return;
   const n = seconds(view('house').delay) + step;
   if (limit(n) === n) update({seconds:n},false,el);
  },
  'hd-turn'(arg, el) {
   const n = Number(arg);
   if (Number.isInteger(n) && n === limit(n)) update({seconds:n},false,el);
  },
  'hd-run'(arg, el) {
   const n = seconds(view('house').delay);
   update({seconds:n, lastRun:n}, n === DOOR, el);
  },
  'hd-hint'(arg, el) {
   update({hint:view('house').delay.hint === 1 ? 2 : 1},false,el);
  },
  'hd-set'(arg, el) { update({seconds:DOOR},false,el); }
 });

 document.addEventListener('keydown', e => {
  const wheel = e.target.closest?.('.hd-wheel');
  if (!wheel || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Enter') {
   e.preventDefault();
   if (!e.repeat) actions['hd-run']('',wheel);
   return;
  }
  const n = Number(wheel.getAttribute('aria-valuenow'));
  const step = e.shiftKey ? 10 : 1;
  const values = {ArrowUp:n+step, ArrowRight:n+step, ArrowDown:n-step, ArrowLeft:n-step,
   PageUp:n+10, PageDown:n-10, Home:0, End:MAX};
  if (!Object.hasOwn(values,e.key)) return;
  e.preventDefault();
  const next = limit(values[e.key]);
  if (next !== n) actions['hd-turn'](next,wheel);
 });

 // Preview the turn on the instrument. Saving during the drag would replace the
 // captured element before the hand lets go. A cancelled gesture leaves no mark.
 document.addEventListener('pointerdown', e => {
  const wheel = e.target.closest?.('.hd-wheel');
  if (!wheel || e.button !== 0 || !e.isPrimary || e.defaultPrevented) return;
  const root = wheel.closest('.hd'), box = wheel.getBoundingClientRect();
  const state = view('house').delay;
  const initial = seconds(state), marked = Number.isInteger(state.lastRun);
  let current = initial;
  function show(n) {
   if (n === current) return;
   current = n;
   wheel.setAttribute('aria-valuenow', n);
   wheel.setAttribute('aria-valuetext', units(n));
   wheel.querySelector('.hd-needle').setAttribute('transform',`rotate(${angle(n)} 130 105)`);
   wheel.querySelector('.hd-contact').setAttribute('transform',contact(n,marked));
   const digits = String(n).padStart(3,'0');
   wheel.querySelectorAll('.hd-digit').forEach((digit,i) => digit.textContent = digits[i]);
   root.querySelector('#hd-setting strong').textContent = n + ' s';
   root.querySelector('.hd-pulse').setAttribute('d',pulse(n,20));
   root.querySelector('#hd-status').textContent = status(n,marked,false,n === state.lastRun);
  }
  function turn(event) {
   if (event.pointerId !== e.pointerId) return;
   const dx = event.clientX - box.left - box.width / 2;
   const dy = event.clientY - box.top - box.height / 2;
   if (Math.hypot(dx,dy) < box.width * .08) return;
   const degrees = Math.atan2(dx,-dy) * 180 / Math.PI;
   if (Math.abs(degrees) > 143) return;
   show(limit(Math.round(CITY + degrees / DEGREES)));
  }
  const controller = new AbortController();
  function finish(event) {
   if (event.pointerId !== e.pointerId) return;
   controller.abort();
   if (event.type !== 'pointerup') return show(initial);
   turn(event);
   if (current !== initial && wheel.isConnected) actions['hd-turn'](current,wheel);
  }
  e.preventDefault();
  wheel.focus({preventScroll:true});
  wheel.setPointerCapture(e.pointerId);
  wheel.addEventListener('pointermove',turn,{signal:controller.signal});
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
   wheel.addEventListener(type,finish,{signal:controller.signal});
  }
  turn(e);
 });

 const style = document.createElement('style');
 style.textContent = `
 .hd{container:hd / inline-size;width:100%;max-width:755px;margin:auto;color:var(--text);text-align:left;line-height:1.43}
 .hd .hd-head,.hd .hd-row{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}
 .hd h2{font-size:1.28em;letter-spacing:-.03em;font-weight:560}
 .hd .hd-intro{margin:8px 0 13px;color:var(--text)}
 .hd .hd-bench{display:grid;grid-template-columns:minmax(232px,44%) minmax(0,1fr);align-items:start;gap:clamp(12px,3cqw,26px)}
 .hd .hd-case{width:100%;max-width:320px;justify-self:center;border-radius:20px;padding:8px 9px 13px;background:repeating-linear-gradient(175deg,#e1fadb06 0 1px,transparent 1px 5px),linear-gradient(130deg,#54817b,#28534f 45%,#18393a);border:1px solid #718981;box-shadow:inset 0 2px 2px #e4fff938,inset 0 -2px 3px #011b1d88,0 4px #0e1e21,0 8px 15px #080f1c66}
 .hd .hd-face,.hd .hd-trace svg{display:block;width:100%;height:auto}
 .hd .hd-wheel{touch-action:none;cursor:grab;border-radius:12px}
 .hd .hd-wheel:active{cursor:grabbing}
 .hd .hd-wheel:focus-visible,.hd .hd-plate:focus-visible{outline:2px solid #ffdc9c;outline-offset:2px}
 .hd #hd-instructions{margin:11px 0 0;text-align:center;color:#e3f3eb;font-size:.84em}
 .hd .hd-keys{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:5px 3px 0}
 .hd .hd-key{min-height:44px;background:linear-gradient(#fff0cc,#d1bc92);color:#322a23;border:1px solid #392e23;border-radius:7px;box-shadow:inset 0 2px #fffa,0 3px #756142,0 4px #15211d;text-align:center;font:700 1.06em var(--mono)}
 .hd .hd-key:hover:enabled{filter:brightness(1.09)}
 .hd .hd-key:active:enabled{transform:translateY(3px);box-shadow:0 1px #15211d}
 .hd .hd-key:focus-visible,.hd .primary:focus-visible{outline:2px solid #372615;outline-offset:-4px}
 .hd .hd-read{display:grid;grid-template-columns:minmax(0,1fr);gap:9px;min-width:0}
 .hd .hd-trace{border-radius:11px;padding:9px 13px;background:linear-gradient(120deg,#102126,#162b2e);box-shadow:inset 0 2px 7px #04080899,0 1px #fff3;color:#ffc18a;font:600 .93em/1.26 var(--mono)}
 .hd .hd-trace .hd-row:last-child{color:#8ee4cc}
 .hd .hd-trace svg{margin:4px 0;max-height:72px}
 .hd .hd-read .primary,.hd .hd-read .soft{min-height:42px;width:100%}
 .hd .hd-pip,.hd .hd-after{color:var(--muted);font-size:.96em}
 .hd .hd-pip p{margin:0 0 7px}
 .hd .hd-pip b,.hd .hd-after b{color:var(--text);margin-right:4px}
 .hd .hd-after{border-left:2px solid #e4b7798c;padding-left:11px;margin-top:3px;line-height:1.5}
 .hd .hd-plate{position:relative;display:grid;place-content:center;text-align:center;gap:6px;width:100%;min-height:14.5em;padding-bottom:6px;aspect-ratio:260/210;border-radius:13px;border:2px solid #504733;background:repeating-linear-gradient(#46341812 0 1px,transparent 1px 3px),linear-gradient(115deg,#807b67,#e5d7ac 37%,#ad9d7b 74%,#eee5c8);box-shadow:inset 0 2px #fff9,0 2px #101e1c;color:#312e25;font:600 .94em var(--mono);text-shadow:0 1px #fff8}
 .hd .hd-plate span{letter-spacing:.1em;text-transform:uppercase;font-size:.86em}
 .hd .hd-plate strong{font:700 3.3em var(--mono);letter-spacing:.2em;text-indent:.2em;transform:rotate(-4deg);text-shadow:0 2px #fff9,-1px -1px #362a1c}
 .hd .hd-bolts{position:absolute;inset:0;width:100%;height:100%}
 @container hd (max-width:500px){
  .hd .hd-bench{grid-template-columns:minmax(0,1fr);gap:17px}
  .hd .hd-case{max-width:277px}
  .hd .hd-trace svg{max-height:58px}
 }
 @container hd (max-width:328px){
  .hd .hd-head{flex-wrap:nowrap}
  .hd .hd-head h2{font-size:1.12em}
  .hd .hd-head .soft{padding:7px 10px;max-width:45%}
 }
 `;
 document.head.append(style);
 window.HouseDelay = {render};
})();

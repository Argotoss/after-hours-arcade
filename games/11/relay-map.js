/* Natural History wing. The panel owns the pause and supplies a fresh snapshot. */
(function () {
'use strict';

// Six enamel badges on a 24-pixel grid. Only these static paths enter the SVG.
const art = {
  dodo: [
    ['#bf7736', 'M4 3h7v4H8v5H6V7H3V3z'],
    ['#ffd477', 'M3 2h3v1h2V2h3v4H8V5H6v1H3zM6 6h2v5H6zM8 18h2v3h2v1H7v-1h1zM14 18h2v3h2v1h-5v-1h1z'],
    ['#302338', 'M4 3h1v2H4zM9 3h1v2H9z'],
    ['#a7a4be', 'M1 10h3v1h3V9h6V6h1V4h5v2h1v5h-2v5h-2v2h-2v1H7v-1H5v-2H4v-3H2z'],
    ['#fff0c7', 'M1 9h2v1h2v2H2v-1H1zM13 6h1V4h4v1h1v4h-2v5h-1v2h-2v1H9v-1h3v-3h1z'],
    ['#656589', 'M5 12h2v-1h4v1h1v2h-2v1H6v-1H5z'],
    ['#222336', 'M16 6h2v2h-2z'],
    ['#ea853c', 'M18 8h4v1h1v4h-2v-2h-3z'],
    ['#ffda79', 'M18 8h4v1h-4z']
  ],
  plate: [
    ['#67536a', 'M2 14h20v5H2zM5 19h14v1H5z'],
    ['#b77844', 'M5 10h14v2h2v2h2v3H1v-3h2v-2h2z'],
    ['#ffda87', 'M5 10h14v2h2v2h2v1H1v-1h2v-2h2z'],
    ['#915139', 'M7 11h10v1h2v2H5v-2h2z'],
    ['#ffefc3', 'M4 15h4v1H4zM16 15h4v1h-4z'],
    ['#82e5d2', 'M10 2h4v4h3v1h-2v1h-2v1h-2V8H9V7H7V6h3zM9 17h6v2H9z']
  ],
  fossil: [
    ['#8c5845', 'M3 13h18v7h2v2H1v-2h2z'],
    ['#e8ac63', 'M2 13h20v2H2zM1 20h22v1H1z'],
    ['#bfa17e', 'M3 8h3v6H3zM7 5h3v9H7zM11 2h3v12h-3zM15 5h3v9h-3zM19 8h3v6h-3z'],
    ['#fff1c6', 'M2 7h2v1h1V7h2v3H5v3H3v-3H2zM6 4h2v1h1V4h2v3H9v6H7V7H6zM10 1h2v1h1V1h2v3h-2v9h-2V4h-1zM14 4h2v1h1V4h2v3h-2v6h-2V7h-1zM18 7h2v1h1V7h2v3h-2v3h-2v-3h-1z'],
    ['#41354a', 'M5 15h14v4H5zM3 10h2v1H3zM7 7h2v1H7zM11 4h2v1h-2zM15 7h2v1h-2zM19 10h2v1h-2z'],
    ['#ffe2a6', 'M5 16h2v3H5zM8 16h2v3H8zM11 16h2v3h-2zM14 16h2v3h-2zM17 16h2v3h-2z']
  ],
  power: [
    ['#61657f', 'M4 4h16v16h-2v2h-3v-2H9v2H6v-2H4z'],
    ['#86dacc', 'M5 2h14v1h1v14H4V3h1z'],
    ['#285056', 'M6 4h12v11H6z'],
    ['#ffdc76', 'M12 5h4v1h-1v1h-1v2h2v1h-2v1h-1v1h-1v1h-2v1H9v-1h1v-3H8V9h1V8h1V7h1V6h1z'],
    ['#ffefc9', 'M5 2h10v1H5zM6 18h2v1H6zM9 18h2v1H9z'],
    ['#74efd8', 'M15 18h3v1h-3z']
  ],
  door: [
    ['#937553', 'M2 21V8h2V5h3V3h10v2h3v3h2v13z'],
    ['#ffda8b', 'M2 10V8h2V5h3V3h10v2h3v3h2v2h-3V8h-2V6H7v2H5v2zM1 20h22v2H1z'],
    ['#181b30', 'M6 20V9h2V7h8v2h2v11z'],
    ['#a3aec9', 'M7 9h2v11H7zM11 7h2v13h-2zM15 9h2v11h-2zM6 12h12v2H6z'],
    ['#d29954', 'M2 11h3v4H2zM19 11h3v4h-3zM9 11h6v6H9z'],
    ['#fff0bc', 'M10 2h4v4h-4zM9 11h6v2H9z'],
    ['#533749', 'M11 13h2v3h-2z']
  ],
  laser: [
    ['#777c9e', 'M1 4h4v16H1zM19 4h4v16h-4z'],
    ['#c5c6e0', 'M1 4h4v2H1zM19 4h4v2h-4zM1 18h4v2H1zM19 18h4v2h-4z'],
    ['#59273f', 'M3 6h18v3H3zM3 11h18v3H3zM3 16h18v2H3z'],
    ['#ff6569', 'M3 7h18v1H3zM3 12h18v1H3zM3 16h18v1H3z'],
    ['#ffddd3', 'M4 7h3v1H4zM17 12h3v1h-3zM4 16h3v1H4z']
  ]
};

function badge(icon) {
  const paths = Object.hasOwn(art, icon) ? art[icon] : [];
  return '<svg class="rm-art" viewBox="0 0 24 24" aria-hidden="true" shape-rendering="crispEdges">' +
    paths.map(([color, d]) => '<path fill="' + color + '" d="' + d + '"/>').join('') + '</svg>';
}

const styles = `
.nt-relay {
  --rm-ink: #f5eedb;
  --rm-live: #86ead9;
  --rm-gold: #f6c26c;
  --rm-dim: #b6bad3;
  --rm-type: "SFMono-Regular", Menlo, Consolas, monospace;
  container-type: inline-size;
  color: var(--rm-ink);
  text-align: left;
}
.nt-relay *, .nt-relay *::before { box-sizing: border-box }
.nt-relay .rm-panel {
  background: radial-gradient(circle, #888eb522 1px, transparent 1.2px) center / 12px 12px, #101224;
  border: 1px solid #474962;
  border-radius: 9px;
  box-shadow: inset 0 2px 6px #060813aa;
  padding: 0 12px;
}
.nt-relay .rm-strip, .nt-relay .rm-key, .nt-relay .rm-clock, .nt-relay .rm-status {
  display: flex;
  align-items: center;
  gap: 7px;
  font: 600 11px/1.35 var(--rm-type);
  font-variant-numeric: tabular-nums;
}
.nt-relay .rm-strip {
  flex-wrap: wrap;
  gap: 6px 15px;
  color: var(--rm-dim);
  border-bottom: 1px solid #37394f;
  padding: 10px 0;
}
.nt-relay .rm-clock { color: var(--rm-ink); margin-right: auto; font-size: 13px }
.nt-relay .rm-clock::before { content: ""; width: 7px; height: 10px; border-inline: 2px solid var(--rm-gold) }
.nt-relay .rm-key::before { content: ""; width: 18px; border-top: 2px dashed #9196b6 }
.nt-relay .rm-key.rm-live { color: var(--rm-live) }
.nt-relay .rm-key.rm-live::before { border-top: 2px solid currentColor; box-shadow: 0 0 5px #86ead966 }
.nt-relay .rm-board {
  position: relative;
  display: grid;
  grid-template-columns: 42% 42%;
  justify-content: space-between;
  grid-template-rows: repeat(3, 1fr);
}
.nt-relay .rm-wires {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  fill: none;
  pointer-events: none;
}
.nt-relay .rm-wires path {
  vector-effect: non-scaling-stroke;
  stroke-linejoin: round;
  stroke-linecap: round;
}
.nt-relay .rm-wire { color: #777e9f }
.nt-relay .rm-wire .rm-sleeve { stroke: #101224; stroke-width: 7 }
.nt-relay .rm-wire .rm-trace { stroke: currentColor; stroke-width: 1.6; stroke-dasharray: 4 4 }
.nt-relay .rm-wire .rm-arrow { stroke: currentColor; stroke-width: 2.2 }
.nt-relay .rm-wire.rm-live { color: var(--rm-live) }
.nt-relay .rm-wire.rm-live .rm-trace { stroke-width: 2.6; stroke-dasharray: none }
.nt-relay .rm-wire.rm-live .rm-sleeve { stroke: #234346 }
.nt-relay .rm-wire.rm-follow:not(.rm-live) { color: #e6b974 }
.nt-relay .rm-wire.rm-follow.rm-live { color: #bcfff0; filter: drop-shadow(0 0 3px #54dcc585) }
.nt-relay .rm-node {
  position: relative;
  min-width: 0;
  min-height: 65px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  margin: 14px 0;
  padding: 9px 10px;
  gap: 10px;
  border: 1px solid #50516c;
  border-radius: 6px;
  box-shadow: inset 0 1px #ffffff0b, 0 2px 0 #070815;
  background: linear-gradient(125deg,#2c2d45,#1b1d32);
  color: var(--rm-ink);
  text-align: left;
  cursor: pointer;
  font: 600 14px/1.2 -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
  touch-action: manipulation;
}
.nt-relay .rm-art { width: 38px; height: 38px; flex: none; stroke: none; filter: drop-shadow(0 2px #090a16) }
.nt-relay .rm-copy { min-width: 0; overflow-wrap: anywhere }
.nt-relay .rm-status { color: var(--rm-dim); margin-top: 5px; gap: 6px }
.nt-relay .rm-status::before {
  content: "";
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  border: 1px solid currentColor;
}
.nt-relay .rm-node.rm-live { border-color: #4a928b; background: linear-gradient(125deg,#1d3d44,#192536) }
.nt-relay .rm-live .rm-status { color: var(--rm-live) }
.nt-relay .rm-live .rm-status::before { background: currentColor; box-shadow: 0 0 7px #86ead999 }
.nt-relay .rm-node[aria-pressed="true"] {
  border-color: var(--rm-gold);
  box-shadow: inset 0 0 0 1px var(--rm-gold), 0 0 13px #faab2d1f;
  background: linear-gradient(125deg,#4a3633,#282236);
  color: #ffe4ab;
}
.nt-relay .rm-node:hover { border-color: #f6dfac }
.nt-relay .rm-node:focus-visible, .nt-relay .rm-walk:focus-visible {
  outline: 2px solid #fff3a7;
  outline-offset: 3px;
}
.nt-relay .rm-reader {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 13px;
}
.nt-relay .rm-readout { flex: 1; min-width: 0; overflow-wrap: anywhere; color: #cbcbe0; font-size: 14px; line-height: 1.45 }
.nt-relay .rm-name { color: #fff0cc; font-weight: 650; font-size: 16px; margin-bottom: 3px }
.nt-relay .rm-square { font: bold 12px var(--rm-type); color: var(--rm-gold); margin-left: 9px }
.nt-relay .rm-walk {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 44px;
  padding: 0 13px;
  line-height: 1.2;
  font-family: inherit;
  font-weight: 650;
  font-size: 14px;
  border: 1px solid #ffe6a3;
  border-radius: 7px;
  background: linear-gradient(#ffda85,#f4b856);
  box-shadow: inset 0 -3px #cf8429, 0 3px 5px #03041069;
  color: #291d1b;
  cursor: pointer;
  touch-action: manipulation;
}
.nt-relay .rm-walk svg { width: 17px; height: 17px; stroke: currentColor; stroke-width: 2; fill: none }
.nt-relay .rm-walk:hover:not(:disabled) { background: #ffda8b; color: #211629 }
.nt-relay .rm-walk:disabled { background: #292a40; border-color: #474962; color: var(--rm-dim); opacity: 1; box-shadow: none; cursor: default }
@container (max-width: 425px) {
  .nt-relay .rm-panel { padding: 0 8px }
  .nt-relay .rm-node { flex-direction: column; justify-content: center; text-align: center; padding: 7px 3px; gap: 5px; font-size: 13px }
  .nt-relay .rm-art { width: 30px; height: 30px }
  .nt-relay .rm-status { justify-content: center; margin-top: 3px; gap: 4px }
  .nt-relay .rm-reader { flex-direction: column; align-items: stretch; gap: 10px }
}
@container (max-width: 300px) {
  .nt-relay .rm-panel { padding: 0 6px }
  .nt-relay .rm-node { font-size: 12px; letter-spacing: -.015em }
  .nt-relay .rm-strip { gap: 6px }
  .nt-relay .rm-clock { font-size: 12px }
  .nt-relay .rm-key { gap: 4px }
  .nt-relay .rm-key::before { width: 11px }
}
`;

// The board has a 500 × 300 viewBox. Card centres stay at (105|395, 50|150|250)
// as the grid grows. Run traces under the cards so no layout reads are needed.
function trace(a, b) {
  const x = i => i % 2 ? 395 : 105;
  const y = i => 50 + 100 * Math.floor(i / 2);
  const sx = Math.sign(x(b) - x(a)), sy = Math.sign(y(b) - y(a));
  const across = (cx, cy) => `M${cx - 8*sx} ${cy - 6}l${8*sx} 6 ${-8*sx} 6`;
  const down = (cx, cy) => `M${cx - 7} ${cy - 4*sy}l7 ${7*sy} 7 ${-7*sy}`;
  if (!sy) return {line: `M${x(a)} ${y(a)}H${x(b)}`, arrow: across(250, y(a))};
  if (!sx) return {line: `M${x(a)} ${y(a)}V${y(b)}`, arrow: down(x(a), (y(a) + y(b)) / 2)};

  const start = x(a) + 60*sx, end = x(b) - 60*sx;
  const gap = y(a) + 50*sy;
  const bend = `l${8*sx} ${8*sy}`;
  const lead = `M${start} ${y(a)}V${gap - 8*sy}${bend}`;
  if (Math.abs(y(b) - y(a)) === 200) {
    // The plate's return wire runs down the spine, clear of the console.
    return {
      line: `${lead}H${250 - 8*sx}${bend}V${y(b) - 8*sy}${bend}H${x(b)}`,
      arrow: down(250, 150)
    };
  }
  // The organ's second output bridges the spine without joining it.
  return {
    line: `${lead}H${250 - 10*sx}q${10*sx} -15 ${20*sx} 0H${end - 8*sx}${bend}V${y(b)}`,
    arrow: across(250 + 49*sx, gap),
    bridge: true
  };
}

function clock(seconds) {
  const pad = n => String(n).padStart(2, '0');
  const ticks = Math.round(seconds * 100);
  return pad(Math.floor(ticks / 6000)) + ':' + pad(Math.floor(ticks / 100) % 60) +
    '.' + pad(ticks % 100).replace(/0$/, '');
}

function mount(element, {t, nodes, links}, onWalk) {
  const root = document.createElement('div');
  root.className = 'nt-relay';
  root.innerHTML = `
    <style>${styles}</style>
    <div class="rm-panel">
      <div class="rm-strip">
        <span class="rm-clock" role="timer"></span>
        <span class="rm-key rm-live">Live</span>
        <span class="rm-key">Idle</span>
      </div>
      <div class="rm-board" role="group" aria-label="Select a device to inspect">
        <svg class="rm-wires" viewBox="0 0 500 300" preserveAspectRatio="none" aria-hidden="true"></svg>
      </div>
    </div>
    <div class="rm-reader">
      <div class="rm-readout" role="status" aria-atomic="true">
        <div class="rm-name"></div>
        <div class="rm-detail"></div>
      </div>
      <button type="button" class="rm-walk">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 18C7 14 4 11 4 7a6 6 0 1 1 12 0c0 4-3 7-6 11Z"/><circle cx="10" cy="7" r="2"/></svg>
        <span class="rm-verb">Walk here</span>
      </button>
    </div>`;
  const find = name => root.querySelector('.rm-' + name);
  const board = find('board'), wires = find('wires'), walk = find('walk');
  find('clock').textContent = clock(t);
  find('clock').setAttribute('aria-label', 'Paused at ' + t + ' seconds');

  const index = new Map(nodes.map((node, i) => [node.id, i]));
  const connections = nodes.map(() => []);
  const edges = [];
  for (const [from, to, lit] of links) {
    const a = index.get(from), b = index.get(to);
    if (a == null || b == null || a === b) continue;
    const {line, arrow, bridge} = trace(a, b);
    const wire = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    wire.setAttribute('class', lit ? 'rm-wire rm-live' : 'rm-wire');
    wire.innerHTML = `<path class="rm-sleeve" d="${line}"/><path class="rm-trace" d="${line}"/><path class="rm-arrow" d="${arrow}"/>`;
    // Draw the crossover last, regardless of the model's link order.
    if (bridge) wires.append(wire);
    else wires.prepend(wire);
    edges.push({a, b, wire});
    const state = lit ? 'Live' : 'Idle';
    connections[a].push(state + ' link to ' + nodes[b].label);
    connections[b].push(state + ' link from ' + nodes[a].label);
  }

  const buttons = nodes.map((node, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = node.active ? 'rm-node rm-live' : 'rm-node';
    button.innerHTML = badge(node.icon) +
      '<span class="rm-copy"><span class="rm-label"></span><span class="rm-status"></span></span>';
    button.querySelector('.rm-label').textContent = node.label;
    button.querySelector('.rm-status').textContent = node.status;
    button.setAttribute('aria-description', connections[i].join('. '));
    button.onclick = () => inspect(i);
    button.onkeydown = event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const next = {
        ArrowLeft: i % 2 ? i - 1 : i, ArrowRight: i % 2 ? i : i + 1,
        ArrowUp: i - 2, ArrowDown: i + 2, Home: 0, End: nodes.length - 1
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      if (buttons[next]) {
        buttons[next].focus();
        inspect(next);
      }
    };
    board.append(button);
    return button;
  });

  function inspect(i) {
    const node = nodes[i];
    buttons.forEach((button, j) => button.setAttribute('aria-pressed', String(i === j)));
    for (const {a, b, wire} of edges) wire.classList.toggle('rm-follow', a === i || b === i);
    const name = find('name');
    name.textContent = node.label;
    find('detail').textContent = node.detail;
    if (node.target) {
      const [x, y] = node.target;
      const square = document.createElement('span');
      square.className = 'rm-square';
      square.textContent = String.fromCharCode(65 + Math.round(x)) + (1 + Math.round(y));
      name.append(square);
    }
    walk.disabled = node.target == null;
    const verb=node.verb||'Walk here';
    find('verb').textContent=verb;
    walk.setAttribute('aria-label', verb + ' · ' + node.label);
    walk.onclick = node.target == null ? null : () => onWalk(node.target,node.verb);
  }

  if (nodes.length) inspect(0);
  else walk.disabled = true;
  element.replaceChildren(root);
}

// The clock is a real range control stretched over the five tracks. Previous
// and next jump between changes, including two sounds on consecutive ticks.
function timing(element,{world,lanes,changes},initial,onPreview) {
  const end=world.t,cols=Math.max(1,end);
  const pct=t=>(t/cols*100)+'%';
  element.innerHTML='<div class="scope-head"><b>Security over time</b><span>0s – '+(end/20)+'s</span></div>'+
    '<div class="scope"><div class="scope-labels"></div><div class="scope-bars">'+
    '<div class="scope-lines" aria-hidden="true"></div><i class="needle"></i>'+
    '<input id="scopeTime" type="range" min="0" max="'+end+'" step="1" aria-label="Inspect the security circuit at a time"></div></div>'+
    '<div class="scope-row"><button aria-label="Previous event" title="Previous event">‹</button>'+
    '<output for="scopeTime"></output><button aria-label="Next event" title="Next event">›</button>'+
    '<button class="jump">Preview</button></div>';
  const find=s=>element.querySelector(s);
  const slider=find('input'),needle=find('.needle');
  const [back,next,jump]=element.querySelectorAll('button');
  const labels=lanes.map(lane=>{
    const label=document.createElement('span');
    label.textContent=lane.name;
    const value=document.createElement('b');
    label.append(value);
    label.style.setProperty('--tone',lane.color);
    find('.scope-labels').append(label);
    const line=document.createElement('div');
    for(const span of lane.spans){
      if(span.value===lane.off)continue;
      const piece=document.createElement('i');
      piece.style.left=pct(span.from);
      piece.style.width=pct(span.to-span.from+1);
      piece.style.background=({Dodo:'#b8a0f4',Organ:'#ffbe68',Chirp:'#ff9385'})[span.value]||lane.color;
      line.append(piece);
    }
    find('.scope-lines').append(line);
    return value;
  });
  function show(t){
    slider.value=Math.min(end,Math.max(0,t));
    const time=slider.valueAsNumber;
    needle.style.left=pct(time);
    const states=lanes.map((lane,i)=>{
      const {value}=lane.spans.find(s=>s.from<=time&&time<=s.to);
      labels[i].textContent=value;
      labels[i].classList.toggle('on',value!==lane.off);
      return lane.name+' '+value;
    });
    const at=clock(time/20);
    find('output').textContent=at;
    slider.setAttribute('aria-valuetext',at+'. '+states.join('. '));
    jump.setAttribute('aria-label','Preview the heist at '+at);
    back.disabled=time<=0;next.disabled=time>=end;
  }
  slider.oninput=()=>show(slider.valueAsNumber);
  back.onclick=()=>show(changes.filter(t=>t<slider.valueAsNumber).at(-1)??0);
  next.onclick=()=>show(changes.find(t=>t>slider.valueAsNumber)??end);
  jump.onclick=()=>onPreview(slider.valueAsNumber);
  show(initial);
}
globalThis.RelayMap = {mount,badge,timing};
})();

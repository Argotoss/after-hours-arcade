'use strict'

const RescueRig = (() => {
  // Each route lists adjacent plates, from the left drum to the right hook.
  // Reading its two neighbours gives every plate a known working orientation.
  const routes = {
    ridge: [
      [10,11,6,7,8,13,14],
      [5,0,1,2,7,12,13,8,9],
      [15,16,11,6,5,0,1,2,7,8,13,14],
      [0,1,6,5,10,15,16,17,12,7,8,13,14],
      [10,15,16,11,6,1,2,3,8,7,12,17,18,19]
    ],
    basin: [
      [5,6,11,12,17,18,19],
      [15,16,11,6,7,12,13,14],
      [0,5,10,11,12,7,8,13,18,19],
      [10,5,0,1,2,7,6,11,16,17,18,13,8,9],
      [0,1,2,7,6,5,10,15,16,17,12,13,8,3,4]
    ]
  }
  const steps = [-5,1,5,-1]
  const sides = ['top','right','bottom','left']
  const row = i => Math.floor(i / 5)
  const ports = p => [p.turn % 4, (p.turn + (p.bend ? 1 : 2)) % 4]

  function layout(s) {
    const lane = s.lifeline.lane, stop = Lifeline.at(s)
    const route = routes[lane][stop]
    let seed = 127 * (stop + 1) + (lane === 'ridge' ? 23 : 61)
    const pick = n => (seed = seed * 16807 % 2147483647) % n
    const plates = Array.from({length:20}, (_, i) => {
      const k = route.indexOf(i)
      if (k < 0) return {bend:pick(3) !== 0, turn:pick(4)}
      const a = k === 0 ? 3 : steps.indexOf(route[k-1] - i)
      const b = k === route.length-1 ? 1 : steps.indexOf(route[k+1] - i)
      const bend = (a + 2) % 4 !== b
      const turn = (a + 1) % 4 === b ? a : b
      // Start with a visible lead and a guaranteed break in the third plate.
      const twist = k < 2 ? 0 : k === 2 ? (bend ? 2 : 1) : pick(bend ? 4 : 2)
      return {bend, turn:(turn + twist) % 4}
    })
    const initial=plates.map(p=>p.turn)
    if(s.lifeline.cable)plates.forEach((p,i)=>{p.turn=s.lifeline.cable[i]})
    return {plates,initial,drum:route[0],hook:route[route.length-1],firstBreak:route[2]}
  }

  // Follow the actual cable, accepting any continuous path to the hook.
  function trace({plates, drum, hook}) {
    const live = new Set()
    let i = drum, entry = 3, tip = -1, exit = 1
    while (plates[i] && !live.has(i)) {
      const [a,b] = ports(plates[i])
      if (a !== entry && b !== entry) break
      live.add(i)
      tip = i
      exit = a === entry ? b : a
      if (i === hook && exit === 1) return {live, solved:true, tip:-1}
      if ((exit === 1 && i % 5 === 4) || (exit === 3 && i % 5 === 0)) break
      i += steps[exit]
      entry = (exit + 2) % 4
    }
    return {live, solved:false, tip, exit}
  }

  const css = `
    .rrig{--amber:#ffca76;--ink:#171c28;--steel:#aebdcb;container-type:inline-size}
    .rrig .rr-help,.rrig .rr-bonus{font-size:15px;line-height:1.4;margin:0 0 12px}
    .rrig .rr-bonus{margin:12px 0;color:#d4d7df;text-align:center}
    .rrig strong{color:var(--amber)}
    .rrig .rr-box{margin:auto;padding:0 6px 6px;border:1px solid #576072;border-radius:8px;
      background:linear-gradient(110deg,#303848,var(--ink) 45%,#252a39);box-shadow:inset 0 1px #ffffff18,0 3px 0 #10141f}
    .rrig .rr-gauge{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 4px;
      font:700 12px/1.1 ui-monospace,monospace;text-transform:uppercase;letter-spacing:1px}
    .rrig .rr-gauge span{display:flex;align-items:center;gap:6px;color:var(--steel)}
    .rrig .rr-gauge span:before{content:'';width:8px;height:8px;border-radius:50%;background:#687688;box-shadow:0 0 0 2px #111622}
    .rrig .rr-gauge span:first-child,.rrig.rr-done .rr-gauge span{color:var(--amber)}
    .rrig .rr-gauge span:first-child:before,.rrig.rr-done .rr-gauge span:before{background:var(--amber);box-shadow:0 0 0 2px #111622,0 0 9px #ffbd52aa}
    .rrig .rr-gauge i{height:8px;flex:1;background:repeating-linear-gradient(-55deg,#66708088 0 3px,transparent 3px 6px)}
    .rrig .rr-gauge output{color:#f7ecdb;white-space:nowrap}
    .rrig.rr-done .rr-gauge output{color:var(--amber)}
    .rrig .rr-bench{display:grid;grid-template-columns:3fr 20fr 3fr;border-radius:4px;overflow:hidden;
      background:#101520;box-shadow:0 1px #fff2,0 -1px #090f17}
    .rrig .rr-rail{position:relative;color:var(--steel);background:
      repeating-linear-gradient(0deg,#101521 0 1px,transparent 1px 25%),
      linear-gradient(90deg,transparent 47%,#080d1766 47% 53%,transparent 53%),
      linear-gradient(90deg,#181d2b,#252f3f 50%,#171c28)}
    .rrig .rr-rail svg{position:absolute;left:0;width:100%;height:25%;display:block}
    .rrig .rr-rail:first-child,.rrig.rr-done .rr-rail{color:var(--amber)}
    .rrig .rr-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));box-shadow:0 0 0 2px #101520}
    .rrig button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
    .rrig .rr-plate{--cable:#9caeba;--rim:#536373;position:relative;display:block;width:100%;aspect-ratio:1;
      padding:0;border-radius:5px;background:linear-gradient(140deg,#414b5e,#2f3748 56%,#252c3b);
      box-shadow:inset 0 0 0 1px #101521,inset 1px 2px 0 1px #ffffff1a,inset -1px -2px 0 1px #0e142283;
      transition:filter .14s,transform .12s}
    .rrig .rr-live{--cable:#ffcf79;--rim:#b7713d;background:linear-gradient(140deg,#514640,#3a3437 65%,#332c34)}
    .rrig .rr-plate svg{display:block;width:100%;height:100%;pointer-events:none}
    .rrig .rr-rotor,.rrig .rr-end{transform-origin:36px 36px}
    .rrig .rr-rotor{transform:rotate(var(--turn));transition:transform .19s cubic-bezier(.25,.78,.28,1.18)}
    .rrig .rr-end{display:none;transform:rotate(var(--exit))}
    .rrig .rr-tip .rr-end{display:block}
    .rrig .rr-plate:focus-visible{outline:2px solid #fff4d6;outline-offset:-3px;z-index:1}
    .rrig:not(.rr-done) .rr-plate:active{transform:scale(.94);filter:brightness(1.35)}
    .rrig.rr-done .rr-plate{cursor:default}
    .rrig.rr-done .rr-plate:not(.rr-live){filter:brightness(.7)}
    .rrig .rr-controls{display:grid;grid-template-columns:auto auto 1fr;gap:8px}
    .rrig .rr-controls button{border:1px solid #536071;min-height:44px;font-size:15px;font-weight:600;padding:8px 14px}
    .rrig .rr-controls svg{width:17px;height:17px;flex:none}
    .rrig .rr-controls .rr-lock{border-color:#887153;background:#3a332e;color:#ffe1ac}
    .rrig .rr-lock:disabled{opacity:.72;cursor:default}
    .rrig .rr-lock:enabled{color:var(--ink);background:var(--amber);border-color:#ffdc9b;box-shadow:0 3px #a66336}
    .rrig .rr-lock:enabled:hover{background:#ffdf9e}
    .rrig .rr-lock:enabled:active{transform:translateY(2px);box-shadow:0 1px #a66336}
    .rrig .rr-keys{font-size:13px;text-align:center;margin-top:10px;color:#b1bbcc}
    @media(hover:hover){.rrig:not(.rr-done) .rr-plate:hover{filter:brightness(1.22)}}
    @media(hover:none){.rrig .rr-keys span{display:none}}
    @media(max-height:720px){.rrig .rr-box{max-width:430px}}
    @container(max-width:390px){
      .rrig .rr-gauge{letter-spacing:.5px;font-size:11px;gap:5px}
      .rrig .rr-controls{gap:6px}
      .rrig .rr-controls button{padding:8px;gap:5px;font-size:14px}
      .rrig .rr-help,.rrig .rr-bonus{font-size:14px}
    }
    @media(prefers-reduced-motion:reduce){.rrig .rr-rotor,.rrig button{transition:none}}
  `

  function roller(x,y) {
    return `<g transform="translate(${x} ${y})">
      <circle r="9" fill="#192130" stroke="#111723" stroke-width="2"/>
      <circle r="7" fill="#495467" stroke="#8690a0" stroke-width="1.5"/>
      <path d="M-5 0a5 5 0 0 1 10 0" fill="none" stroke="#bdc6ce"/>
      <circle r="3" fill="var(--cable)" stroke="#212735" stroke-width="1.5"/>
    </g>`
  }

  function plate(p,i,firstBreak) {
    const d = p.bend ? 'M36 -2V18A18 18 0 0 0 54 36H74' : 'M36 -2V74'
    return `<button type="button" class="rr-plate" data-rr-cell="${i}" style="--turn:${p.turn * 90}deg" tabindex="${i === firstBreak ? 0 : -1}">
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <path d="M5 6h3M64 66h3" stroke="#101521" stroke-width="5" stroke-linecap="round"/>
        <path d="M5 5h3M64 65h3" stroke="#697385" stroke-width="2" stroke-linecap="round"/>
        <g class="rr-rotor">
          <path d="${d}" fill="none" stroke="#111723" stroke-width="22"/>
          <path d="${d}" fill="none" stroke="var(--rim)" stroke-width="16"/>
          <path d="${d}" fill="none" stroke="var(--cable)" stroke-width="11"/>
          <path d="${d}" fill="none" stroke="#171c28" stroke-width="10" stroke-opacity=".23" stroke-dasharray="2 5"/>
          <path d="${d}" fill="none" stroke="#fff9db" stroke-width="2" stroke-opacity=".58"/>
          ${p.bend ? roller(54,18) : roller(20,36) + roller(52,36)}
        </g>
        <path class="rr-end" d="M29 13V7L36 1L43 7V13L36 8Z" fill="#171c28" stroke="#ffe0a2" stroke-width="1.5"/>
      </svg>
    </button>`
  }

  const drumArt = `
    <path d="M20 36H55" stroke="#0e121b" stroke-width="18"/>
    <path d="M20 36H55" stroke="currentColor" stroke-width="10"/>
    <path d="M20 36H55" stroke="#8f5639" stroke-width="9" stroke-dasharray="2 4"/>
    <path d="M5 59L11 37H31L37 59Z" fill="#526074" stroke="#0c121e" stroke-width="3"/>
    <path d="M4 58H39V64H4Z" fill="#8999a5" stroke="#171c28" stroke-width="2"/>
    <path d="M17 16H34Q41 16 41 36T34 56H17" fill="#aa6638" stroke="#101520" stroke-width="3"/>
    <path d="M23 18Q35 36 23 54M29 18Q41 36 29 54M35 18Q47 36 35 54" fill="none" stroke="currentColor" stroke-width="3.5"/>
    <ellipse cx="17" cy="36" rx="14" ry="23" fill="#566477" stroke="#121825" stroke-width="3"/>
    <ellipse cx="17" cy="36" rx="11" ry="19" fill="#293141" stroke="#b8c2c8" stroke-width="2"/>
    <path d="M17 19V53M8 28L26 44M8 44L26 28" stroke="#8193a3" stroke-width="4"/>
    <ellipse cx="17" cy="36" rx="5" ry="7" fill="currentColor" stroke="#151b28" stroke-width="2"/>
    <path d="M45 31L51 36L45 41" fill="none" stroke="#442f29" stroke-width="2.5"/>`
  const hookArt = `
    <path d="M-1 36H18V24Q18 14 29 14Q39 14 39 25V30" fill="none" stroke="#0d131e" stroke-width="16"/>
    <path d="M-1 36H18V24Q18 14 29 14Q39 14 39 25V30" fill="none" stroke="currentColor" stroke-width="9"/>
    <path d="M-1 36H18V24Q18 14 29 14Q39 14 39 25V30" fill="none" stroke="#171c28" stroke-opacity=".3" stroke-width="8" stroke-dasharray="2 4"/>
    <path d="M39 32V42C39 48 30 47 30 54C30 63 45 64 46 50" fill="none" stroke="#0d121d" stroke-width="12" stroke-linecap="round"/>
    <path d="M39 32V42C39 48 30 47 30 54C30 63 45 64 46 50" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>
    <path d="M33 51L46 48" stroke="#c7cfd7" stroke-width="2"/>
    <path d="M31 27H47V39L43 43H35L31 39Z" fill="#ad5945" stroke="#141925" stroke-width="2"/>
    <path d="M32 31H46M32 36H46" stroke="#ffce88" stroke-width="2"/>`

  const icon = path => `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
  const terminal = (i,art) => `<div class="rr-rail" aria-hidden="true"><svg viewBox="0 0 54 72" style="top:${row(i)*25}%">${art}</svg></div>`

  function html(s) {
    const {plates,drum,hook,firstBreak} = layout(s)
    const odds=Lifeline.score(s)
    return `<section class="rrig">
      <style>${css}</style>
      <p class="rr-help">Turn the plates to run the amber cable from the winch to the hook. You only need one path.</p>
      <div class="rr-box">
        <div class="rr-gauge"><span>Winch</span><i></i><output aria-live="polite"></output><i></i><span>Hook</span></div>
        <div class="rr-bench">
          ${terminal(drum,drumArt)}
          <div class="rr-grid" role="group" aria-label="Cable plates. Winch on the left of row ${row(drum)+1}, hook on the right of row ${row(hook)+1}. Arrow keys move. Space or Enter turns a plate.">
            ${plates.map((p,i) => plate(p,i,firstBreak)).join('')}
          </div>
          ${terminal(hook,hookArt)}
        </div>
      </div>
      <p class="rr-bonus"><strong>${odds.chance}% → ${odds.chance+odds.rigBonus}%</strong> lift chance at ${Lifeline.site(s).name}.</p>
      <div class="rr-controls">
        <button type="button" class="rr-back">${icon('M9 4L3 10L9 16M3 10H17')}Back</button>
        <button type="button" class="rr-reset">${icon('M3 3V9H9M3 9A7 7 0 1 1 5 15')}Reset</button>
        <button type="button" class="rr-lock" disabled>${icon('M4 8H16V17H4ZM6 8V6A4 4 0 0 1 14 6V8M10 12V14')}Secure cable</button>
      </div>
      <div class="rr-keys">Unlimited attempts<span> · Arrow keys to move · Space to turn</span></div>
    </section>`
  }

  function mount(root,s,onSolve,onBack) {
    const panel = root.matches?.('.rrig') ? root : root.querySelector('.rrig')
    const cells = [...panel.querySelectorAll('.rr-plate')]
    const lock = panel.querySelector('.rr-lock'), readout = panel.querySelector('output')
    const board = layout(s), initial=board.initial
    function remember(){
      s.lifeline.cable=board.plates.map(p=>p.turn%4)
      save()
    }
    let closed = false, focus = board.firstBreak

    function paint() {
      const {live,solved,tip,exit} = trace(board)
      panel.classList.toggle('rr-done',solved)
      lock.disabled = !solved
      const status = solved ? 'Connected' : live.size ? live.size + ' linked' : 'Line open'
      if (status !== readout.textContent) readout.textContent = status
      cells.forEach((cell,i) => {
        const p = board.plates[i]
        cell.style.setProperty('--turn',p.turn * 90 + 'deg')
        cell.classList.toggle('rr-live',live.has(i))
        cell.classList.toggle('rr-tip',i === tip)
        if (i === tip) cell.style.setProperty('--exit',exit * 90 + 'deg')
        cell.setAttribute('aria-disabled',String(solved))
        cell.setAttribute('aria-label',`Row ${row(i)+1}, column ${i%5+1}, ${ports(p).map(n => sides[n]).join(' to ')}${live.has(i) ? ', linked' : ''}`)
      })
    }

    function select(i) {
      cells[focus].tabIndex = -1
      focus = i
      cells[i].tabIndex = 0
    }

    function leave(callback) {
      if (closed) return
      closed = true
      callback()
    }

    panel.onclick = event => {
      const button = event.target.closest('button')
      if (closed || !button) return
      if (button === lock) {
        if (trace(board).solved) leave(onSolve)
      } else if (button.matches('.rr-back')) {
        leave(onBack)
      } else if (button.matches('.rr-reset')) {
        board.plates.forEach((p,i) => {
          const delta = (initial[i] - p.turn % 4 + 4) % 4
          p.turn += delta === 3 ? -1 : delta
        })
        select(board.firstBreak)
        delete s.lifeline.cable
        save();paint()
        cells[focus].focus({preventScroll:true})
      } else if (button.matches('.rr-plate') && lock.disabled) {
        select(Number(button.dataset.rrCell))
        board.plates[focus].turn++
        remember();paint()
      }
    }
    panel.onkeydown = event => {
      if (closed || event.altKey || event.metaKey || event.ctrlKey) return
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        leave(onBack)
        return
      }
      if (!event.target.matches('.rr-plate')) return
      // Native buttons handle Space and Enter, including assistive activation.
      const dir = ['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(event.key)
      if (dir < 0) return
      event.preventDefault()
      const i = Number(event.target.dataset.rrCell), next = i + steps[dir]
      if (!cells[next] || (dir % 2 && row(i) !== row(next))) return
      select(next)
      cells[next].focus()
    }
    paint()
    cells[focus].focus({preventScroll:true})
  }

  return {html,mount}
})()

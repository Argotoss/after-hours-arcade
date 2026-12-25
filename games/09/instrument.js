/* Four-channel bench scope. A trial changes the instrument readings only. */
(() => {
  'use strict'
  const keys = ['speed', 'graphics', 'comfort', 'connectivity']
  const labels = ['Computation', 'Graphics', 'Ergonomics', 'Connectivity']
  const symbols = [
    'M2 12h4V5h6v14h6v-7h4',
    'M12 2l10 5v10l-10 5-10-5V7zM2 7l10 5 10-5M12 12v10',
    'M8 8a3 3 0 1 1 0-6a3 3 0 1 1 0 6M3 9l2 8h9m-6-6 2 3h7l3 7M10 17v4',
    'M8 21l4-13 4 13M9 18h6M8 5a5 5 0 0 0 0 7m8 0a5 5 0 0 0 0-7M5 2a9 9 0 0 0 0 13m14 0a9 9 0 0 0 0-13'
  ]
  const escape = s => String(s).replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c])
  const repeat = (n, fn) => Array.from({length:n}, (_, i) => fn(i)).join('')
  const signed = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n)
  const number = n => Number.isFinite(n) ? Math.round(n) : 0
  const score = n => Math.min(100, Math.max(0, number(n)))
  const icon = d => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`

  // Keep the measurements in the returned fragment. No draft or save references
  // survive render(), even when the caller prepares a second modal in advance.
  function readings(m) {
    return {
      scores:keys.map(k => score(m[k])),
      power:[number(m.watts), number(m.limit)],
      heat:[number(m.heat), number(m.cooling)],
      faults:number(m.issues.length)
    }
  }
  function changes(from, to) {
    const E = Engineering
    return E.sockets.flatMap((slot, i) => {
      const read = p => i < 3 ? p.parts[i] : p.board[slot]
      if (read(from) === read(to)) return []
      const catalog = i < 3 ? Sim.components[i] : E.kit[slot]
      const name = p => i < 3 ? Sim.partName(null, p, i) :
        catalog[read(p)][0] + (slot === 'power' ? ' supply' : '')
      // The design desk quotes each part separately, before factory discounts.
      const price = p => Math.round(catalog[read(p)][1] * Sim.types[p.type][3])
      return [{slot, before:name(from), after:name(to), cost:price(to)-price(from)}]
    })
  }
  function proposal(p, m, channel) {
    const E = Engineering, key = keys[channel]
    const [cpu, ram, display] = p.parts
    const installed = Math.max(p.availableTier || 1, ...p.parts)
    const fit = candidate => {
      const q = E.suggest(candidate)
      const next = E.analyze(q)
      const parts = changes(p, q)
      const tier = Math.max(...q.parts)
      const research = tier > installed ? Sim.tech[['', '', 'silicon', 'digital', 'optics'][tier]] : null
      const cost = parts.reduce((sum, part) => sum + part.cost, 0)
      return {spec:q, next, parts, research, cost, gain:next[key] - m[key]}
    }
    if (m.issues.length) return fit(p)
    if (m[key] === 100) return null

    // Test the relevant socket changes, including any supporting parts they need.
    // Prefer a fit with currently researched parts.
    const processor = ['cpu', cpu+1], memory = ['ram', ram+1], panel = ['display', display+1]
    const options = [
      [memory, processor, ['card', 2]],
      [panel, ['card', 4], memory, processor],
      [['chassis', 2], ['power', 3], ['card', 5], panel],
      [['card', 3], ['chassis', 0], processor, memory]
    ][channel]
    const trials = []
    for (const [slot, value] of options) {
      const q = {...p, parts:[...p.parts], board:{...p.board}}
      if (!E.set(q, slot, value)) continue
      let t = fit(q)
      // Sometimes a cooler supply saves the cost of changing the case as well.
      if (slot !== 'power' && t.parts.some(part => part.slot === 'chassis')) {
        const cool = fit({...q, board:{...q.board, power:3}})
        if (!cool.next.issues.length && cool.gain >= t.gain && cool.cost <= t.cost &&
          cool.parts.length < t.parts.length) t = cool
      }
      if (t.gain <= 0 || t.next.issues.length) continue
      // When memory stalls the processor, show the direct remedy first.
      t.stall = channel === 0 && cpu > ram+1 && slot === 'ram'
      trials.push(t)
    }
    return trials.sort((a,b) => Number(!!a.research) - Number(!!b.research) ||
      Number(b.stall) - Number(a.stall) || b.gain - a.gain || a.cost - b.cost || a.parts.length - b.parts.length)[0]
  }

  function note(p, m, i, selected, estimate) {
    const key = keys[i], t = proposal(p, m, i)
    const fault = m.issues.length > 0
    const heading = fault ? 'Repair first' : labels[i]
    let title, detail, control = '', data = ''
    if (t && !t.next.issues.length && t.parts.length) {
      const {parts, next, research, cost} = t
      const swap = parts.length === 1 ? parts[0].before + ' → ' + parts[0].after :
        'Fit ' + parts.map(part => part.after).join(' + ')
      title = escape(swap)
      const advice = []
      if (fault) advice.push(...m.issues.map(issue => issue.msg))
      else if (t.stall) advice.push('Memory trails the processor by ' + (p.parts[0]-p.parts[1]) + ' tiers.')
      if (research) advice.push('Requires ' + research[0] + (research[1] > p.year ? ' (' + research[1] + ')' : '') + '.')
      const before = Engineering.effects(p, m, 'technical')
      const after = Engineering.effects(p, next, 'technical')
      if (!fault && (before.trial >= before.target) !== (after.trial >= after.target)) {
        const outcome = after.trial >= after.target ? 'Passes' : 'Misses'
        advice.push(`${outcome} the speed trial with ${after.trial} against a target of ${after.target}.`)
      }
      const losses = keys.flatMap((k,j) => (fault || k !== key) && next[k] < m[k] ?
        [labels[j] + ' ' + signed(next[k]-m[k])] : [])
      const margins = [next.limit-next.watts, next.cooling-next.heat]
      const tight = margins[0] <= margins[1] ? margins[0] + ' W of power left' : margins[1] + ' W of cooling left'
      const result = fault ? 'Clears all faults' : `${labels[i]} ${m[key]} → ${next[key]} (${signed(t.gain)})`
      const price = 'Parts ' + (cost > 0 ? '+' : '') + Sim.currency(cost)
      detail = [advice.join(' '), [result, ...losses, price, tight].join(' · ')].filter(Boolean).map(escape).join('<br>')
      if (!research && estimate) detail += '<br><b>' + escape(estimate(t.spec)) + '</b>'
      data = ` data-ins-fit="${escape(JSON.stringify(readings(next)))}"`
      control = `<div class="ins-choices"><button type="button" class="ins-try" aria-pressed="false">Preview fit</button>` +
        (research ? '' : '<button type="button" class="ins-apply" data-a="insapply:'+i+'">Install fit</button>')+'</div>'
    } else {
      title = fault ? 'Check the board' : m[key] === 100 ? 'Full scale · 100 / 100' : 'At the limit of this fit'
      const low = keys.reduce((a,b) => m[a] <= m[b] ? a : b)
      detail = escape(fault ? m.issues.map(issue => issue.msg).join(' ') :
        m[low] === 100 ? 'All four channels are at full scale. Check the cost before adding parts.' :
        'Keep this setup. The lowest reading is ' + labels[keys.indexOf(low)] + ' at ' + m[low] + '/100.')
    }
    return `<div class="ins-note" data-ins-note="${i}"${data}${i === selected ? '' : ' hidden'}>
      <div><div class="ins-kicker">${heading} <span> / Bench note</span></div>
      <strong>${title}</strong><p>${detail}</p></div>${control}</div>`
  }

  // Each workload has its own vector plate, drawn in the same 240 × 136 field.
  function plates() {
    const buses = repeat(5, i => {
      const y = 40 + i*14, d = (i-2)*9
      return `M7 ${y+d}h26l${Math.abs(d)} ${-d}H79M161 ${y}h25l${Math.abs(d)} ${d}H233`
    })
    const pins = repeat(6, i => `M${85+i*14} 14v12m0 84v12M66 ${33+i*14}h12m84 0h12`)
    const chip = `<path class="ins-dim" d="${buses}"/><path class="ins-flow" d="${buses}"/>
      <path d="${pins}" stroke-width="4"/><rect x="78" y="26" width="84" height="84" rx="5" class="ins-substrate"/>
      <path d="M92 37h56l4 4v54l-4 4H92l-4-4V41zM94 42h5"/>
      <path stroke-width="4" d="M135 54v-5h-30l16 19-16 19h30v-5"/>
      <path class="ins-dim" d="M44 5h12v10M184 15V5h12M44 131h12v-10M184 121v10h12"/>`

    // A projected terrain mesh in front of a striped sun.
    const mesh = Array.from({length:10}, (_, row) => Array.from({length:23}, (_, col) => {
      const x = (col - 11)*(9 + row*.32)
      const peak = (center, spread) => Math.exp(-((x-center)**2)/spread)
      const height = 50*peak(-53+row*2, 520) + 35*peak(62-row, 350) + 14*peak(17, 310)
      const y = 76 + row*5.7 - height*(1-row/10) + 3*Math.sin(col*2+row*.65)
      return Math.round(120+x) + ' ' + Math.round(y)
    }))
    const ridges = mesh.map(row => 'M' + row.join('L')).join('')
    const terrain = `<circle cx="127" cy="40" r="32"/>
      <path class="ins-dim" d="${repeat(6, i => {
        const w = Math.round(Math.sqrt(1024-(i*6)**2))
        return `M${127-w} ${40+i*6}h${2*w}`
      })}"/>
      <path class="ins-substrate" d="M${mesh[0].join('L')}L244 138H-4Z" stroke="none"/>
      <path class="ins-dim" d="${repeat(23, i => 'M' + mesh.map(row => row[i]).join('L'))}"/>
      <path d="${ridges}" stroke-width="1.25"/><path class="ins-flow" d="${ridges}"/>
      <path d="M27 27h10m-5-5v10M183 12h8m-4-4v8M211 31h12m-6-6v12"/>`

    const desk = `<path class="ins-dim" d="M12 127h218M17 56V23h22M202 12h24v30M93 8h38"/>
      <path d="M53 62l7-10q-12-10-7-25 5-15 24-12 15 2 15 18l6 9-6 2-1 8q-1 4-13 2l-1 10
        M54 31q9 5 16-2l5 8 3-4q7-2 4 7M87 35h1M90 47h-4M60 52q4 5 10 5
        M53 61q-9 10-5 34h32l7-10M77 62l11 12h23l10 6H84L65 67M48 95l7 6h50l8 24M80 95h30l13 30
        M30 65h9l5 36h43v7H37zM56 108v13H41l-6 6M66 108v13h16l6 6
        M113 85h109v6H113zM212 91v35M127 91v35M121 80h28l6 5M170 68v12h-9v5M191 68v12h10v5
        M147 18h58l9 9v35l-7 6h-60zM205 18v50M154 26h43v30h-43zM193 62h4"/>
      <path class="ins-dim" d="M99 35l48-10M99 35l48 17M159 33h28m-28 6h19m-19 6h23"/>
      <path class="ins-flow" d="M100 35h46M159 33h28m-28 6h19m-19 6h23"/>
      <path stroke-width="3" d="M185 46h4M50 72v17h14"/>`
    const radio = `<path class="ins-dim" d="M6 121l31-8 12-10 23 5 12 10 24-7 23 8 16-4 29 10h52M14 128h204"/>
      <path d="M32 117l18-73 19 64M37 99l25-13-19-11 13-9-10-6M43 75h14M39 91h25M33 109h33
        M34 109l28-18M65 109L39 91M50 44v-9"/>
      <circle cx="50" cy="31" r="4" fill="currentColor"/>
      <path d="M41 21q-10 10 0 20M59 21q10 10 0 20M34 14q-17 17 0 34M66 14q17 17 0 34"/>
      <circle cx="173" cy="65" r="49"/><ellipse cx="173" cy="65" rx="24" ry="49"/>
      <path class="ins-dim" d="M173 16v98M124 65h98M131 40q42 14 84 0M131 90q42-14 84 0"/>
      <path d="M81 33Q116 3 147 17M81 49q40 37 85 25" stroke-dasharray="3 5"/>
      <path class="ins-flow" d="M81 33Q116 3 147 17M81 49q40 37 85 25"/>
      <circle cx="173" cy="73" r="5" fill="currentColor"/><circle cx="173" cy="73" r="12"/>`
    return [chip, terrain, desk, radio]
  }

  // The trace terminates at the measured score on a 0–100 scale. Its shape
  // distinguishes the signals without implying physical clock or frame rates.
  function trace(channel, value) {
    const count = Math.max(1, Math.ceil(value / 9))
    const w = 5 * value / count
    return 'M0 24' + repeat(count, i => {
      const x = i*w
      const a = Math.round(x+w*.25), b = Math.round(x+w*.5)
      const c = Math.round(x+w*.75), end = Math.round(x+w)
      return [
        `H${a}V6H${c}V24H${end}`,
        `L${b} 5V43L${end} 24`,
        `Q${a} -10 ${b} 24T${end} 24`,
        `H${a}L${b} 4 ${c} 42 ${end} 24`
      ][channel]
    })
  }
  const comparison = (value, ref, trial) => ref == null ? 'Board score' :
    (trial ? 'Board ' : 'Prior ') + ref + ' (' + signed(value-ref) + ')'
  const status = (values, trial) => trial ? 'Trial fit' :
    values.faults ? values.faults + (values.faults === 1 ? ' fault' : ' faults') : 'Ready'
  const percent = ([load, limit]) => limit > 0 ? Math.min(100, 100*load/limit) + '%' : '0%'
  const watts = ([load, limit]) => load + ' / ' + limit + ' W'
  const pace = value => (3.4 - value*.021).toFixed(2) + 's'

  function render({spec, metrics, baseline, year, tier, estimate}) {
    const p = {...spec, type:Object.hasOwn(Sim.types, spec.type) ? spec.type : 'pc',
      year:number(year) || number(spec.year) || 1975, availableTier:tier,
      parts:[...spec.parts], board:Engineering.board(spec)}
    const current = readings(metrics)
    const prior = baseline ? keys.map(k => score(baseline[k])) : null
    const channel = p.type === 'console' ? 1 : p.type === 'phone' ? 3 :
      p.type === 'wearable' || (p.type === 'neural' && metrics.comfort < metrics.speed) ? 2 : 0
    const value = current.scores[channel], ref = prior?.[channel], wave = trace(channel, value)
    const gauge = (key, label) => {
      const pair = current[key]
      return `<div class="ins-gauge" data-ins-meter="${key}" data-ins-over="${pair[0] > pair[1]}">
        <div>${label} <b>${watts(pair)}</b></div><i style="--ins-fill:${percent(pair)}"></i></div>`
    }
    return `<div id="instrument" data-ins-board="${escape(JSON.stringify(current))}" data-ins-prior="${escape(JSON.stringify(prior))}">
      <div class="ins-case">
        <div class="ins-strip">
          <span class="ins-brand">${icon(symbols[0])} Signal scope</span><span class="ins-year">${p.year}</span>
          <span class="ins-slots" aria-hidden="true"></span>
          <span class="ins-state" data-ins-over="${!!current.faults}">${status(current,false)}</span>
        </div>
        <div class="ins-console">
          <div class="ins-bezel">
            <div class="ins-glass" style="--ins-pace:${pace(value)}">
              <div class="ins-read" aria-live="polite" aria-atomic="true">
                <span class="ins-title">${labels[channel]}</span>
                <div><b>${value}</b><span>/100</span></div>
                <span class="ins-ref" data-ins-mark="${!!prior}">${comparison(value,ref,false)}</span>
              </div>
              <svg class="ins-art" aria-hidden="true" viewBox="0 0 240 136" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
                ${plates().map((plate,i) => `<g data-ins-plate="${i}" display="${i===channel?'inline':'none'}">${plate}</g>`).join('')}
              </svg>
              <div class="ins-chart" aria-hidden="true">
                <svg viewBox="0 0 500 48" preserveAspectRatio="none" fill="none" stroke="currentColor">
                  <path class="ins-grid" d="M0 24h500${repeat(21,i => i%5 ? `M${i*25} 19v10` : `M${i*25} 0v48`)}"/>
                  <path class="ins-old" d="M0 0v48m-6-48h12L0 8Z" transform="translate(${(ref||0)*5} 0)" display="${prior?'inline':'none'}"/>
                  <path class="ins-wave" d="${wave}"/>
                  <path class="ins-wave ins-beam" d="${wave}" pathLength="100"/>
                  <g class="ins-tip" transform="translate(${value*5} 24)"><path d="M0 -22v44"/><circle r="4"/></g>
                </svg><div>${repeat(5,i => `<span>${i*25}</span>`)}</div>
              </div>
            </div>
          </div>
          <div class="ins-keys" role="group" aria-label="Select workload">
            ${labels.map((label,i) => `<button type="button" class="ins-key" data-ins-key="${i}" aria-pressed="${i===channel}">
              ${icon(symbols[i])}<span>${label}</span><b>${current.scores[i]}</b></button>`).join('')}
          </div>
        </div>
        <div class="ins-rails">${gauge('power','Power')}${gauge('heat','Heat')}
          <button type="button" class="ins-hold" aria-label="Hold trace" aria-pressed="false">${icon('M8 5v14M16 5v14')}<span>Hold</span></button>
        </div>
      </div>
      <div class="ins-paper">${keys.map((_,i) => note(p, metrics, i, channel, estimate)).join('')}</div>
    </div>`
  }

  let release
  function unmount() {
    release?.()
    release = null
  }
  function mount() {
    unmount()
    const root = document.getElementById('instrument')
    if (!root) return
    const one = selector => root.querySelector(selector)
    const all = selector => [...root.querySelectorAll(selector)]
    const board = JSON.parse(root.dataset.insBoard), prior = JSON.parse(root.dataset.insPrior)
    const buttons = all('.ins-key'), notes = all('.ins-note'), hold = one('.ins-hold')
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let channel = buttons.findIndex(b => b.getAttribute('aria-pressed') === 'true')
    const pinned = one('.ins-try[aria-pressed="true"]')
    let trial = pinned ? JSON.parse(pinned.closest('.ins-note').dataset.insFit) : null
    let inView = true, mounted = true
    function syncMotion() {
      root.classList.toggle('ins-running', !document.hidden && !motion.matches && inView &&
        hold.getAttribute('aria-pressed') !== 'true')
    }
    function update() {
      const values = trial || board, value = values.scores[channel]
      const ref = (trial ? board.scores : prior)?.[channel]
      const wave = trace(channel, value)
      root.classList.toggle('ins-preview', !!trial)
      one('.ins-state').textContent = status(values,trial)
      one('.ins-state').dataset.insOver = !!values.faults
      one('.ins-glass').style.setProperty('--ins-pace', pace(value))
      one('.ins-title').textContent = labels[channel]
      one('.ins-read b').textContent = value
      one('.ins-ref').textContent = comparison(value,ref,trial)
      one('.ins-ref').dataset.insMark = ref != null
      one('.ins-old').setAttribute('display', ref == null ? 'none' : 'inline')
      one('.ins-old').setAttribute('transform', `translate(${(ref||0)*5} 0)`)
      one('.ins-tip').setAttribute('transform', `translate(${value*5} 24)`)
      all('.ins-wave').forEach(path => path.setAttribute('d', wave))
      all('[data-ins-plate]').forEach((plate,i) => plate.setAttribute('display', i === channel ? 'inline' : 'none'))
      buttons.forEach((button,i) => {
        button.setAttribute('aria-pressed', i === channel)
        button.querySelector('b').textContent = values.scores[i]
        // A preview stays pinned while the player inspects its other channels.
        if (!trial) notes[i].hidden = i !== channel
      })
      for (const meter of all('.ins-gauge')) {
        const pair = values[meter.dataset.insMeter]
        meter.dataset.insOver = pair[0] > pair[1]
        meter.querySelector('b').textContent = watts(pair)
        meter.querySelector('i').style.setProperty('--ins-fill', percent(pair))
      }
    }
    function click(event) {
      const button = event.target.closest('button')
      if (!button) return
      if (button === hold) {
        hold.setAttribute('aria-pressed', hold.getAttribute('aria-pressed') !== 'true')
        syncMotion()
      } else if (buttons.includes(button)) {
        channel = buttons.indexOf(button)
        update()
      } else if (button.matches('.ins-try')) {
        trial = trial ? null : JSON.parse(button.closest('.ins-note').dataset.insFit)
        button.setAttribute('aria-pressed', !!trial)
        button.textContent = trial ? 'End preview' : 'Preview fit'
        update()
        if (button.closest('.ins-note').hidden) buttons[channel].focus()
      }
    }
    function keydown(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || !buttons.includes(event.target)) return
      const pos = buttons.indexOf(event.target)
      const step = buttons[0].offsetTop === buttons[1].offsetTop ? 2 : 1
      const next = {ArrowLeft:pos+3, ArrowRight:pos+1, ArrowUp:pos+4-step, ArrowDown:pos+step, Home:0, End:3}[event.key]
      if (next == null) return
      event.preventDefault()
      buttons[next%4].focus()
      buttons[next%4].click()
    }
    const observer = globalThis.IntersectionObserver && new IntersectionObserver(entries => {
      if (!mounted) return
      inView = entries[entries.length-1].isIntersecting
      syncMotion()
    })
    observer?.observe(one('.ins-glass'))
    root.addEventListener('click', click)
    root.addEventListener('keydown', keydown)
    document.addEventListener('visibilitychange', syncMotion)
    motion.addEventListener('change', syncMotion)
    syncMotion()
    release = () => {
      mounted = false
      observer?.disconnect()
      root.removeEventListener('click', click)
      root.removeEventListener('keydown', keydown)
      document.removeEventListener('visibilitychange', syncMotion)
      motion.removeEventListener('change', syncMotion)
      root.classList.remove('ins-running')
    }
  }
  function fit(spec,channel,tier,year) {
    if(!Number.isInteger(channel)||channel<0||channel>=keys.length)return null
    const p={...spec,parts:[...spec.parts],board:Engineering.board(spec),availableTier:tier,year}
    const result=proposal(p,Engineering.analyze(p),channel)
    if(!result||result.research||result.next.issues.length||result.spec.parts.some(i=>i>tier))return null
    return result.spec
  }
  globalThis.Instrument = {render, mount, unmount, fit}
})()

/* The Company — a rival's offer lasts for one selling quarter. */
(() => {
  'use strict'

  // Model names match the launch reports in stories.js.
  const rivals = [
    {
      models: {pc:'Daybook', console:'Two Seats', phone:'Doorbell', wearable:'Loopline', neural:'Stillroom'},
      rounds:3, rest:3, discount:19, step:5, cards:[3,5],
      news:['Dealers get a volume discount', 'The discount reaches small orders', 'A final bid for the dealer contracts'],
      pitch:'Tandem promises spare parts for every order. Beat its price and it will bid lower next round.'
    },
    {
      models: {pc:'Paper Kite', console:'Rumpus', phone:'Whistlebox', wearable:'Firefly Band', neural:'Wild Static'},
      rounds:2, rest:4, discount:26, step:8, cards:[1,4],
      news:['A weekend sale takes over the shop windows', 'The last crates go on clearance'],
      pitch:'Kite Electric is giving away samples. A bundle wins back more shoppers, but invites a clearance cut.'
    },
    {
      models: {pc:'Blast Furnace', console:'Breakneck', phone:'Thunderhead', wearable:'Split Second', neural:'Quickening'},
      rounds:4, rest:5, discount:15, step:4, cards:[2],
      news:['Dealers stage a speed trial', 'A faster model for less', 'Trade-ins drive the price down', 'A final challenge on the showroom floor'],
      pitch:'Volta is racing every machine in the shop. High quality and a demonstration for specialists blunt the challenge.'
    }
  ]
  const kits = {pc:'starter software', console:'a second controller', phone:'a travel charger', wearable:'a spare band', neural:'a fitting session'}
  const audiences = ['local clubs','musicians','engineers','radio clubs','video artists','accessibility groups']
  const labels = {hold:'Hold price', undercut:'Undercut', bundle:'Bundle extras', niche:'Defend a niche'}
  const keys = ['', ...Object.keys(labels)]
  const money = n => globalThis.Sim.currency(n)
  const recent = p => Number.isSafeInteger(p.last) && p.last > 0 ? p.last : 0
  const target = (s,p) => {
    const a = s.war?.active
    return a && s.war.turn === s.turn && p && !p.retired && p.id === a.id ? a : null
  }
  const specialty = p => Math.min(100, Math.max(0, Number(p.bench?.specialty) || 0))

  // Percentage of ordinary demand retained, including the live retail price.
  // This is also used for previews and settlement. Never call Sim.info here.
  function retention(a, p, key = a.key, retail = p.price) {
    const gap = (a.price - retail) / Math.max(a.price, retail)
    let score = [97,93,96][a.rival] - 3 * (a.round - 1) + Math.round(105 * gap)
    if (a.rival === 2) score += Math.round(((p.quality ?? 40) - 40) / 5)
    if (p.board?.card) score += rivals[a.rival].cards.includes(p.board.card) ? 6 : 2
    if (key === 'hold' && retail === a.list) score += a.rival === 0 ? 9 : 5
    if (key === 'undercut' && retail < a.price) score += 8
    if (key === 'bundle') score += a.rival === 1 ? 36 : 24
    if (key === 'niche') score += (a.rival === 2 ? 19 : 10) + (p.board?.card ? 6 : 0) + Math.round(specialty(p) / 5)
    return Number.isFinite(score) ? Math.max(50, Math.min(135, score)) : 100
  }
  function factor(s,p) {
    const a = target(s,p)
    return a ? retention(a,p) / 100 : 1
  }

  function offer(s,p) {
    const a = target(s,p)
    if (!a) return null
    const rival = s.rivals[a.rival].name, maker = rivals[a.rival], model = maker.models[p.type]
    const blocked = !!(s.over || s.event || s.won || a.key)
    const volume = Math.max(6, recent(p))
    const fee = rate => Math.max(25, 25 * Math.round(a.base * volume * rate / 25))
    const cut = Math.max(25, Math.min(p.price, a.price - 25))
    const audience = p.bench?.niche || audiences[p.board?.card || 0] || audiences[0]
    function action(key, description, cost = 0, price = p.price, unavailable = false) {
      const percent = retention(key === 'hold' ? {...a,list:price} : a, p, key, price)
      return {
        key, label:labels[key], description:description + ' ' + percent + '% of dealer demand.',
        cost, price, disabled:blocked || unavailable || s.cash < cost || !Number.isSafeInteger(cost)
      }
    }
    const actions = [
      action('hold', 'Keep retail at ' + money(p.price) + ' for the quarter.'),
      action('undercut', a.price <= 25 ? 'Already at the price floor.' : 'Set retail to ' + money(cut) + ' until changed. Stay below the rival for a bonus.', 0, cut, a.price <= 25),
      action('bundle', 'Include ' + kits[p.type] + ' this quarter.', fee(.065)),
      action('niche', 'Run a demo for ' + audience.toLowerCase() + '.' + (s.rep < 100 ? ' +1 reputation.' : ''), fee(.04))
    ]
    const remaining = maker.rounds - a.round + 1
    const body = remaining === 1 ? 'Last quarter of the sale. Your retail price stays in effect afterward.' :
      a.key ? rival + ' plans to offer ' + money(nextPrice(a,p)) + ' next quarter.' : maker.pitch
    const lostBonus = (a.key === 'hold' && p.price !== a.list) || (a.key === 'undercut' && p.price >= a.price)
    return {
      rival, model, price:a.price, round:a.round, remaining,
      headline:maker.news[a.round - 1], body, factor:factor(s,p), actions,
      response:a.key ? labels[a.key] + ' · ' + money(p.price) + ' retail' + (lostBonus ? ' · price bonus lost' : '') : ''
    }
  }

  function respond(s, productId, key) {
    if (s.over || s.event || s.won || !s.war?.active || s.war.active.key) return false
    const p = s.products.find(q => q.id === productId)
    const choice = offer(s,p)?.actions.find(item => item.key === key)
    if (!choice || choice.disabled || !Number.isSafeInteger(s.cash) || !Number.isSafeInteger(s.spent + choice.cost)) return false
    s.cash -= choice.cost
    s.spent += choice.cost
    if (key === 'undercut') p.price = choice.price
    s.war.active.list = p.price
    s.war.active.key = key
    s.war.active.fee = choice.cost
    if (key === 'niche') s.rep = Math.min(100, s.rep + 1)
    globalThis.Sim.log(s, p.name + ' · ' + choice.label + ' at ' + money(p.price) +
      (choice.cost ? ' for ' + money(choice.cost) : '') + '.', 'market')
    return true
  }

  // Keep the initial reference price fixed. A later manual markdown must
  // affect competition without making the same dealer campaign cheaper.
  function opening(s, i) {
    const focus = globalThis.Sim.focus(s,i)
    let best = null, top = -1
    for (const p of s.products) {
      if (p.retired || p.turn >= s.turn) continue
      const weight = (recent(p) + 1) * (p.type === focus ? 1.4 : 1) / (1 + (s.turn - p.turn) / 16)
      if (weight > top) { best = p; top = weight }
    }
    if (!best) return null
    const base = Math.min(best.price, Math.round(globalThis.Sim.types[best.type][4] * 1.35))
    // The opening challenge is fixed. Subsequent bids follow the strength
    // of the rival's latest launch, capped at five extra discount points.
    const leverage = s.war ? Math.min(5, Math.round((s.rivals[i].strength - 1) * 8)) : 0
    const price = Math.max(25, 5 * Math.floor(base * (100 - rivals[i].discount - leverage) / 500))
    return {id:best.id, rival:i, base, price, list:best.price, opening:best.price, round:1, key:''}
  }

  function nextPrice(a,p) {
    const maker = rivals[a.rival]
    let step = maker.step
    if (a.rival === 0 && p.price < a.price) step += 5
    if (a.rival === 1 && a.key === 'bundle') step += 6
    if (a.rival === 2 && a.key !== 'niche') step += 2
    return Math.max(25, a.price - 5 * Math.ceil(a.base * step / 500))
  }

  // Run once after sales, the rival shipment refresh and the calendar change.
  // Settle the price the player actually charged before posting another bid.
  function tick(s) {
    const w = s.war || {turn:0, next:0, count:0, active:null, history:[]}
    if (w.turn >= s.turn) return
    // A resumed campaign can skip a tick at the end of the calendar.
    // Never apply last year's response to an unrelated sales report.
    if (w.active && w.turn + 1 < s.turn) {
      w.next = s.turn + rivals[w.active.rival].rest
      w.active = null
    }
    w.turn = s.turn
    const a = w.active
    if (a) {
      const p = s.products.find(q => q.id === a.id)
      const r = s.rivals[a.rival], maker = rivals[a.rival]
      if (!p.retired) {
        const percent = retention(a,p), units = recent(p)
        const shift = Math.max(-units, Math.round(r.units * (100 - percent) / 140))
        r.units += shift
        w.history.unshift({turn:s.turn - 1, id:p.id, rival:a.rival, round:a.round, price:a.price,
          retail:p.price, key:a.key, percent, units, rivalUnits:r.units, opening:a.opening || a.list,
          fee:a.fee || 0, direct:p.lastDirect || 0, receipts:p.lastReceipts ?? units*p.price})
        if (w.history.length > 24) w.history.pop()
        if (a.round < maker.rounds) {
          a.price = nextPrice(a,p)
          a.round++
          a.list = p.price
          a.key = ''
          a.fee = 0
          globalThis.Sim.log(s, p.name + ' sold ' + units + ' units. ' + r.name + ' shipped ' + r.units +
            ' and now offers the ' + maker.models[p.type] + ' at ' + money(a.price) + '.', 'market')
          return
        }
      }
      w.active = null
      w.next = s.turn + maker.rest
      const result = p.retired ? null : outcome(s)
      const sold = result?.units || 0
      if (result?.win) {
        s.rep = Math.min(100,s.rep + 2)
        w.wins = (w.wins || 0) + 1
        if (w.wins === 1) globalThis.Sim.mark(s, 'Won the first price war. ' + p.name + ' outsold ' +
          r.name + ' by ' + (result.units - result.rivalUnits) + ' units.')
      }
      globalThis.Sim.log(s, p.retired ? r.name + ' pulls its offer after the retirement of ' + p.name + '.' :
        r.name + ' ends its sale. ' + p.name + ' sold ' + sold + ' units over ' + a.round +
        ' rounds. Retail stays at ' + money(p.price) + '.' + (result?.win ? ' Won the shipment contest.' : ''), 'market')
      return
    }
    if (s.turn < w.next || s.over || s.won || s.cash < 0) return
    const i = w.count % rivals.length
    const bid = opening(s,i)
    if (!bid) return
    const p = s.products.find(q => q.id === bid.id)
    w.count++
    w.active = bid
    w.next = 0
    s.war = w
    globalThis.Sim.log(s, s.rivals[i].name + ' cuts the ' + rivals[i].models[p.type] + ' to ' +
      money(bid.price) + ' against ' + p.name + '. ' + rivals[i].rounds + ' quarters to compete.', 'market')
  }

  // Only complete campaigns have a verdict. Partial campaigns and retired
  // machines remain in the archive as individual rounds.
  function outcome(s,offset=0){
    const history=s.war?.history || [], last=history[offset]
    if(!last||last.round!==rivals[last.rival].rounds)return null
    const rounds=history.slice(offset,offset+last.round).reverse()
    if(rounds.length!==last.round||!rounds.every((e,i)=>
      e.id===last.id&&e.rival===last.rival&&e.round===i+1&&e.turn===last.turn-last.round+1+i))return null
    const sum=k=>rounds.reduce((n,e)=>n+(e[k]||0),0)
    const p=s.products.find(item=>item.id===last.id)
    const units=sum('units'),rivalUnits=sum('rivalUnits')
    return {p,rounds,last,units,rivalUnits,win:units>rivalUnits,draw:units===rivalUnits,
      opening:rounds[0].opening??rounds[0].retail,fees:sum('fee'),direct:sum('direct'),
      receipts:rounds.every(e=>e.receipts!=null)?sum('receipts'):null,
      fresh:s.turn===last.turn+1&&!s.war.active}
  }

  function valid(s) {
    if (!s || typeof s !== 'object' || Array.isArray(s)) return false
    if (s.war === undefined) return true
    const w = s.war
    const integer = (n,low = 0,high = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= low && n <= high
    const price = n => integer(n,25,5000)
    const record = x => !!x && typeof x === 'object' && !Array.isArray(x)
    if (!record(w) || !integer(s.turn,1) || !integer(w.turn,1,s.turn) ||
      !integer(w.count,1,w.turn) || !integer(w.next) || (w.wins!==undefined&&!integer(w.wins,0,w.count)) ||
      !Array.isArray(s.products) || !Array.isArray(w.history) || w.history.length > 24) return false
    const entry = (e,turn) => record(e) && integer(e.id,1) && integer(e.rival,0,rivals.length - 1) &&
      integer(e.round,1,rivals[e.rival].rounds) && price(e.price) && keys.includes(e.key) &&
      (e.opening===undefined||price(e.opening)) && (e.fee===undefined||integer(e.fee)) &&
      s.products.some(p => p && p.id === e.id && integer(p.turn,0,turn - e.round))
    const a = w.active
    if (a === null) {
      if (!w.next || w.next > w.turn + rivals[(w.count - 1) % rivals.length].rest) return false
    } else if (!entry(a,w.turn) || w.next !== 0 || a.rival !== (w.count - 1) % rivals.length ||
      !price(a.base) || !price(a.list) || a.price > a.base) return false
    let before = w.turn
    for (const e of w.history) {
      if (!record(e) || !integer(e.turn,1,before - 1) || !entry(e,e.turn) || !price(e.retail) ||
        !integer(e.percent,50,135) || !integer(e.units) || !integer(e.rivalUnits) ||
        (e.direct!==undefined&&!integer(e.direct,0,e.units)) || (e.receipts!==undefined&&!integer(e.receipts))) return false
      before = e.turn
    }
    return true
  }

  globalThis.Rivalry = {tick,factor,offer,respond,valid,outcome}
})()

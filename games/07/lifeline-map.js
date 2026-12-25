'use strict'

// The switchboard owns only the inspection cursor. The caller throws the switch.
const RescueMap = (() => {
  const number = n => String(n + 1).padStart(2, '0')
  const laneName = {ridge:'Ridge', basin:'Basin'}
  const canChoose = s => Lifeline.active(s) && !s.event && !s.ending && s.step < 10 && s.step % 2 === 0
  const record = (s,n) => s.lifeline?.history?.find(h => h.stop === n)
  const danger = job => job.difficulty >= 14 ? 'High' : job.difficulty >= 7 ? 'Moderate' : 'Low'

  // Small pen-and-ink marginal drawings, in pairs from the bridge to the pass.
  const plates = [
    [
      `<path d="M1 22l8-6 7 3 6-7 7 5 7-8 9 10 8-3M1 33l8-6 5 10 10 3 12-1 8-11 9 3"/>
       <path class="r7m-lit" d="M2 23h50M5 26h44M10 26v6m34-6v6M13 34q13-16 28 0M18 26v4m5-4v2m8-2v2m5-2v4"/>
       <path d="M13 23V13m28 10V13M4 23l9-10q14 15 28 0l9 10M13 15v7m5-5v5m5-3v3m8-3v3m5-5v5m5-7v7M4 35l4-3m-1 6 3-3m33 1 4-4m-1 6 4-4"/> `,
      `<path d="M1 19l10-6 10 2 6-5 9 4 9-4 8 3M5 20l5-3m28-1 8-3M1 32q8-6 20-2t19-2l13 1M9 35l9-2 8 2m4 2 16-4"/>
       <path class="r7m-lit" d="M8 28l2-8 29-3 5 4v6M7 21l35-4 4 4-37 4M16 24v5m20-7v6M19 25l5 3 7-5m-11 7 3-3m8 2-3-3"/>
       <path d="M44 21l3-12 3 12m-5-7h4M45 8h5m-3-3v3M5 11h7m-5-3h10"/> `
    ],[
      `<path d="M1 36l8-6h8v-4h5v-4h6v-4h7M1 39l14-6 6 1 9-6 8 2 5-6 10 3M27 37l10-4m1 3 8-6"/>
       <path class="r7m-lit" d="M29 26l3-14h7l3 13m-11-9h9m-10 5h11M29 12h13M32 11V7h7v4M30 7l5-4 6 4M35 2v2m0 5h1"/>
       <path d="M5 10l21-1M12 5l14 2m-8 7 8-3m18-3 8-2m-8 5 7 2M8 23l6-3 6 1"/> `,
      `<path d="M1 17l9-5 8 4 7-5 7 1m11 1 10-4M2 32h17m6 0h8m3-1h15M9 36h12m4 1h16M1 26h13M4 26v6m6-6v4"/>
       <path class="r7m-lit" d="M12 24l34-1-6 6H18zM18 23v-5h22v4M24 18v-5h8v5M22 13h12M28 12V6l7 2-7 2M22 20h2m4 0h2m4 0h2"/>
       <path d="M16 29h29m-3-12h10M4 7h10m-3 2h7"/> `
    ],[
      `<path d="M1 34l9-10 3 2 9-8 8 8 6-7 5 3 6-10 6 9M9 36l8-7 4 1 4-3m6 7 10-6 5 2 7-6M1 8l52 8M1 11l52 7"/>
       <path class="r7m-lit" d="M11 33V5m-5 2h10M8 30l3-12 3 9m9-14 3 4 4-3M20 20l3-3h7l3 3v8H20zM20 24h13m-7-4v4M44 24V10m-4 2h9"/>
       <path d="M4 16h3m8-12h8m12 2h10M5 38h9m16-1h13"/> `,
      `<path d="M1 34l11-3 7 2 14-4 8 2 12-2M6 38l16-2m7 1 14-3M1 22l8-6 7 2 8-6 9 5 4-3 16 6"/>
       <path class="r7m-lit" d="M6 29l6-9H9l5-7h-3l5-8 5 8h-3l5 7h-3l4 7M16 18v14M30 26l5-8h-3l5-7 5 7h-3l5 8m-7-7v10M21 32v-6l6-5 6 5v3m-8 2v-4h4v3"/>
       <path d="M3 9h6m16-2h10m-8 3h4m15 17 3-5 3 5M49 25v4"/> `
    ],[
      `<path d="M2 32h49M1 36l24-1m6 1h17M4 31v-9l7-4v4l8-4v4l8-4v13m1-6 13-5 8 4v7"/>
       <path class="r7m-lit" d="M12 20l1-9h4l1 7M12 11h6m3 8 1-13h4l1 11M21 6h6m7 16 1-10h4l1 8m-6-8h6M9 26v2m5-2v2m5-2v2m15-1h3m4 0h3"/>
       <path d="M15 8q1-4 8-5h12m2 6 4-3h11M6 14H1m29 3h2"/> `,
      `<path d="M1 20l10-6 6 2 6-4 8 3 8-6 14 7M3 31q4-3 8 0t8 0m18 0q4-3 8 0t8 0M7 36h12m4 1h17m4-2h8M5 26h8m29-2h9"/>
       <g class="r7m-lit"><circle cx="27" cy="23" r="11"/><circle cx="27" cy="23" r="3"/>
       <path d="M27 12v8m0 6v8M16 23h8m6 0h8M19 15l6 6m4 4 6 6M19 31l6-6m4-4 6-6M9 29V19h7m22 0h7v10"/></g>
       <path d="M2 9h13m-6-3h12m7 1h6"/> `
    ],[
      `<path d="M1 29L15 9l8 9L34 3l19 26M8 20l7-3 3 2 3-3m7-5 4 2 3-4 5 4M1 34l11-7 3 1 5-7M38 18l6 12 9 2M7 37l11-5m18 1 13 5"/>
       <path class="r7m-lit" d="M20 34V18h15v16m-17 1h19M18 18h19M23 18l5-5 5 5M28 13V8m-5 13h9v12h-9zm3 0v12m3-12v12"/>
       <path d="M3 14l4-5m34 7 7 11M1 6h8m33 0h8"/> `,
      `<path d="M1 23l7-5 7-9 5 3 6-7 8 6 5-1 8 9 6 1M4 27l9-6m30 2 9 4M9 14l4 1 3-4 3 3m4-4 4-2 4 3M1 32l14-3m24 0 14 3"/>
       <path class="r7m-lit" d="M15 30v-6a12 12 0 0 1 24 0v6M19 30v-6a8 8 0 0 1 16 0v6M27 12v4m-8 0 3 3m13-3-3 3M15 24h4m16 0h4M24 27l-9 11m15-11 9 11m-18-7h12m-15 4h18"/>
       <path d="M4 35h8m31 1h9M6 8h6m29-2h10"/> `
    ]
  ]

  const engine = `<svg viewBox="0 0 32 23" width="30" height="22" aria-hidden="true" shape-rendering="crispEdges">
    <path fill="#989a9c" d="M7 5h5v2H7zm3-3h7v2h-7zm8-1h5v2h-5z"/>
    <path fill="#e48462" d="M6 8h6v2h-1v3h6V7h10v10H5v-5h2v-2H6z"/>
    <path fill="#ffcf83" d="M4 12h3v3H4zm12-6h12v2H16zm-9 4h4v1H7zm-3 6h25v2H4zM2 18h4v2H2z"/>
    <path fill="#171c28" d="M20 9h5v5h-5z"/>
    <path fill="#f3e4be" d="M8 18h4v3H8zm6 0h4v3h-4zm7 0h5v3h-5z"/>
  </svg>`

  const compass = `<svg width="48" height="44" viewBox="0 0 48 44" fill="none" stroke="currentColor" aria-hidden="true">
    <circle cx="24" cy="21" r="14" opacity=".55"/><circle cx="24" cy="21" r="17" stroke-dasharray="1 3" opacity=".65"/>
    <path d="M24 0v44M2 21h44M13 10l22 22m0-22L13 32" opacity=".75"/>
    <path fill="#171c28" d="M24 2l4 15 13 4-13 4-4 15-4-15-13-4 13-4z"/>
    <path fill="currentColor" stroke="none" d="M24 2v19l-4-4zm0 38V21l4 4zM7 21h17l-4 4zm34 0H24l4-4z"/>
    <circle cx="24" cy="21" r="2" fill="#171c28"/>
  </svg>`

  function station(s,n,lane) {
    const job = Lifeline.site(s,n,lane), entry = record(s,n)
    const visit = entry?.lane === lane ? entry : null
    const support = !visit && entry?.support
    const here = Lifeline.active(s) && !s.ending && Lifeline.at(s) === n
    const routed = here && s.lifeline.lane === lane
    const ferry = here && !routed && Lifeline.away(s) ? Lifeline.ferry(s) : null
    const bypassed = !!entry || (here && !routed && !canChoose(s))
    const past = n < Lifeline.at(s) || bypassed
    const note = visit ? visit.people + '/' + job.people + ' saved'
      : support ? support + '/' + job.people + ' saved'
      : ferry ? (s.lifeline.stranded ? 'No. 7 stalled' : 'No. 7 · ' + ferry.people + (ferry.people === 1 ? ' seat' : ' seats'))
      : bypassed ? 'Bypassed' : past ? 'Passed' : s.ending ? 'Unreached' : job.people + ' waiting'
    return {job,visit,support,ferry,routed,past,note}
  }

  function rail(status) {
    const curve = 'M0 0C3 9 37 5 37 25S3 41 0 50'
    const routed = status === 'routed' || status === 'ferry'
    const mark = status === 'saved' ? 'M33 25l3 3 5-6' : status === 'lost' ? 'M34 22l6 6m0-6-6 6'
      : routed ? 'M37 20l5 5-5 5-5-5z' : 'M35 25h4'
    return `<svg class="r7m-rail" viewBox="0 0 52 50" preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="${curve}" stroke-width="9" stroke-dasharray="1.5 3.5" opacity=".8"/>
      <path d="${curve}" stroke-width="5"/><path d="${curve}" stroke="#171c28" stroke-width="2.4"/>
      <circle class="r7m-halo" cx="37" cy="25" r="11.5" stroke-dasharray="3 2" stroke-width="1.5"/>
      <circle cx="37" cy="25" r="7.5" fill="#171c28" stroke-width="2"/>
      <path class="r7m-mark" d="${mark}" stroke-linejoin="round" stroke-width="2" fill="${routed ? 'currentColor' : 'none'}"/>
    </svg>`
  }

  const drawing = (n,lane) => `<svg class="r7m-plate" viewBox="0 0 54 42" aria-hidden="true" fill="none" stroke="currentColor"
      stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">${plates[n][lane === 'ridge' ? 0 : 1]}</svg>`

  function node(s,n,lane,selected) {
    const {job,visit,support,ferry,routed,past,note} = station(s,n,lane)
    const status = support || visit?.people ? 'saved' : visit ? 'lost' : routed ? 'routed'
      : ferry ? 'ferry' : past ? 'past' : 'ahead'
    const label = `Inspect stop ${n+1}, ${laneName[lane]}, ${job.name}, ${(n+1)*80} km. ${note}. ${danger(job)} danger.`
    return `<button type="button" class="r7m-node r7m-${lane} r7m-${status}" data-r7m-stop="${n}" data-r7m-lane="${lane}"
        aria-label="${label}" aria-pressed="${selected}" ${routed ? 'aria-current="step"' : ''}>
      ${drawing(n,lane)}
      <span class="r7m-caption"><span class="r7m-name">${job.name}</span>
        <span class="r7m-note">${note}${routed ? (s.event === 'station' ? ' · Here' : ' · Set') : ''}</span>
      </span>
      ${rail(status)}
    </button>`
  }

  function chart(s,focus,lane) {
    // Separate the track toll from shared carriage, passenger and No. 7 adjustments.
    const preview = s.lifeline ? s : {...s,lifeline:{}}
    function header(track,key) {
      const other = Lifeline.costs(preview,Lifeline.other(track))
      const toll = (other[key] || 0) - (Lifeline.costs(preview,track)[key] || 0)
      return `<div><b>${laneName[track]}</b><span>−${toll} ${stockNames[key]} / watch</span></div>`
    }
    const rows = plates.map((_,n) => `<div class="r7m-fork">
      ${Lifeline.lanes.map(track => node(s,n,track,n === focus && lane === track)).join('')}
      <span class="r7m-index" aria-hidden="true">${!s.ending && Lifeline.active(s) && n === Lifeline.at(s) ? engine : number(n)}</span>
    </div>`).join('')
    return `<div class="r7m-sheet">
      <div class="r7m-head">${header('ridge','heat')}${compass}${header('basin','power')}</div>
      <div class="r7m-lines" role="group" aria-label="Inspect ridge and basin stations. Use the arrow keys to move between stops.">${rows}</div>
      <div class="r7m-finish"><span>Terminus</span>
        <svg viewBox="0 0 40 27" width="40" height="27" stroke="currentColor" fill="none" aria-hidden="true">
          <path d="M20 0v7m-9 5 9-5 9 5zM8 14h24M11 16v5m4-5v5m10-5v5m4-5v5M7 22h26M4 24h32"/>
          <path d="M18 22v-4a2 2 0 0 1 4 0v4z" fill="currentColor"/>
        </svg><span>480 km</span>
      </div>
    </div>`
  }

  // Only the next watch is known. Crew assignments or stories can change later watches.
  function warnings(s) {
    const hazards = Lifeline.lanes.map(lane => {
      const net = forecast({...s,lifeline:{...s.lifeline,lane}})
      const missing = stores.slice(0,4).filter(k => s.stock[k] + net[k] < 0)
      if (s.stock.spirit + net.spirit <= 0) return 'spirit runs out'
      return missing.length ? 'short of ' + missing.join(', ') : ''
    })
    if (!hazards.some(Boolean)) return ''
    const text = hazards[0] === hazards[1] ? 'both tracks ' + hazards[0]
      : hazards.map((issue,i) => issue && laneName[Lifeline.lanes[i]] + ' · ' + issue).filter(Boolean).join(' / ')
    return `<div class="r7m-warning">Next watch · ${text}</div>`
  }

  function switchboard(s) {
    const n = Lifeline.at(s)
    if (canChoose(s)) {
      return `<div class="r7m-switch" role="group" aria-label="Choose the track for switch ${n + 1}">
        <span>Switch ${number(n)}<span>at ${s.step*40} km</span></span>
        ${Lifeline.lanes.map(lane => `<button type="button" data-r7m-choose="${lane}" aria-pressed="${lane === s.lifeline.lane}"
            aria-label="Choose ${laneName[lane]} to ${Lifeline.site(s,n,lane).name}">
          <svg width="18" height="22" viewBox="0 0 18 22" fill="none" stroke="currentColor" aria-hidden="true">
            <path d="M9 21V13Q9 9 2 3M9 13Q9 9 16 3" opacity=".45" stroke-width="2"/>
            <path d="M9 21V13Q9 9 ${lane === 'ridge' ? '2' : '16'} 3" stroke-width="2.4"/>
            <circle cx="${lane === 'ridge' ? '2.5' : '15.5'}" cy="3" r="2" fill="currentColor"/>
          </svg><span>${laneName[lane]}<span class="r7m-bound">${Lifeline.site(s,n,lane).name}</span></span>
        </button>`).join('')}
      </div>${warnings(s)}`
    }
    const message = s.ending ? 'Journey complete' : n >= plates.length ? 'The tracks rejoin for the run to Terminus.'
      : !Lifeline.active(s) ? 'Route preview · Inspect either track.'
      : (s.event === 'station' ? 'At ' : 'Bound for ') + Lifeline.site(s,n).name + ' · Switch locked'
    return `<div class="r7m-message">${message}</div>`
  }

  const supplies = changes => Object.entries(changes).map(([key,value]) =>
    `<span class="r7m-amount">${value < 0 ? '−' : '+'}${Math.abs(value)} ${stockNames[key]}</span>`
  ).join(' · ')

  function ticket(s,n,lane) {
    const {job,visit,support,ferry,past,note} = station(s,n,lane)
    const specialist = people[job.skill]
    const open = !past && !s.ending
    let report = '', plan
    if (visit) {
      const outcomes = {lift:'Lift succeeded',failed:'Lift failed',relay:'Supply relay',salvage:'Cache salvaged',tow:'Crane tow',ward:'Travelling ward'}
      const outcome = Object.hasOwn(outcomes,visit.status) ? outcomes[visit.status] : 'Stop recorded'
      const team = Array.isArray(visit.team) ? visit.team.map(i => people[i]?.name).filter(Boolean).join(' &amp; ') : ''
      report = outcome + (team ? ' · ' + team : '')
    } else if (support) {
      report = 'No. 7 brought ' + support + (support === 1 ? ' passenger' : ' passengers') + ' back from this stop.'
    } else if (ferry && !open) {
      report = s.lifeline.stranded ? 'No. 7 had to turn back.' : s.event === 'station'
        ? 'No. 7 is ready to rejoin us.' : 'No. 7 needs heat and power to bring them back.'
    } else if (open && Lifeline.active(s)) {
      // Score the inspected branch with the actual team, without moving the switch.
      const preview = {...s,lifeline:{...s.lifeline,lane}}
      plan = Lifeline.score(preview,n)
      report = `${s.lifeline.team.map(i => people[i].name).join(' &amp; ')} now · ${plan.chance}% lift chance`
    }
    const short = open && !afford(s,job.fee)
    const loss = plan?.spirit ?? 5
    const risk = !open || plan?.chance === 100 ? '' : `<span class="r7m-negative">Failed lift · −${loss} Spirit${s.stock.spirit <= loss ? ' · Journey at risk' : ''}</span>`
    return `<div class="r7m-stamp">
        <span>${laneName[lane]} ${number(n)} · ${(n+1)*80} km</span>
        <span class="r7m-risk r7m-${danger(job).toLowerCase()}">${danger(job)} danger · Difficulty ${job.difficulty}</span>
      </div>
      <div class="r7m-title">${drawing(n,lane)}<strong>${job.name}</strong><span>${note}</span></div>
      <details class="r7m-wire"><summary>${job.title}</summary><p>${job.text}</p></details>
      <dl class="r7m-ledger">
        <dt>Specialist</dt><dd>${specialist.name} · ${specialist.job} <span class="r7m-positive">+18 pts</span></dd>
        <dt>Lift cost</dt><dd>${supplies(job.fee)}${short ? ' <span class="r7m-negative">Insufficient stock now</span>' : ''}</dd>
        <dt>On success</dt><dd class="r7m-positive">${supplies(plan?.reward || job.reward)}</dd>
      </dl>
      ${report || risk ? `<div class="r7m-report"><span>${report}</span>${risk}</div>` : ''}`
  }

  const style = `<style>
    .r7m{--ink:#171c28;--paper:#fff1cf;--brass:#efc37f;--faint:#b4bdcb;--rule:#84715370;
      container-type:inline-size;width:100%;max-width:565px;margin:12px auto;color:var(--paper);
      font:14px/1.35 "Avenir Next","Segoe UI",system-ui,sans-serif;font-variant-numeric:tabular-nums}
    .r7m *{box-sizing:border-box}
    .r7m button{font:inherit;cursor:pointer;border:0;border-radius:0;color:inherit;background:transparent;
      display:flex;align-items:center;margin:0;padding:0;gap:0;min-width:0}
    .r7m button:focus-visible,.r7m summary:focus-visible{outline:2px solid #fff4b8;outline-offset:-2px;z-index:2}
    .r7m .r7m-guide,.r7m .r7m-stamp,.r7m .r7m-title,.r7m .r7m-report{display:flex;flex-wrap:wrap;
      align-items:center;justify-content:space-between;gap:3px 8px}
    .r7m .r7m-guide{color:var(--faint);font-size:12px;margin:0 1px 6px}
    .r7m .r7m-guide b{font-weight:600;color:var(--brass)}
    .r7m .r7m-sheet{--reach:40px;position:relative;padding:4px 5px 3px;border:1px solid #977b50;
      box-shadow:inset 0 0 0 3px var(--ink),inset 0 0 0 4px #69573f;
      background:radial-gradient(ellipse at 50% 20%,#2a334555,transparent 65%),
        repeating-linear-gradient(90deg,transparent 0 29px,#9280660a 29px 30px),
        repeating-linear-gradient(0deg,transparent 0 29px,#9280660a 29px 30px),var(--ink)}
    .r7m .r7m-head,.r7m .r7m-finish{display:grid;grid-template-columns:1fr auto 1fr;
      align-items:center;text-align:center;color:var(--brass);position:relative}
    .r7m .r7m-head{min-height:48px;padding-top:2px}
    .r7m .r7m-head:before,.r7m .r7m-finish:before{content:"";position:absolute;left:1.5%;right:1.5%;height:1px;
      background:linear-gradient(90deg,var(--rule) 41%,transparent 48% 52%,var(--rule) 59%);bottom:0}
    .r7m .r7m-head b,.r7m .r7m-finish{font:700 14px/1.1 Georgia,serif;text-transform:uppercase;letter-spacing:2px}
    .r7m .r7m-head span{display:block;color:var(--faint);font:11px/1.6 ui-monospace,Menlo,monospace}
    .r7m .r7m-finish{font:600 11px/1.15 ui-monospace,Menlo,monospace;letter-spacing:1.6px}
    .r7m .r7m-finish:before{top:0}
    .r7m .r7m-fork{position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
    .r7m .r7m-fork:before,.r7m .r7m-fork:last-child:after{content:"";position:absolute;z-index:1;pointer-events:none;
      left:50%;top:0;width:6px;height:6px;background:#d8b073;box-shadow:0 0 0 1px #171c28;
      transform:translate(-50%,-50%) rotate(45deg)}
    .r7m .r7m-fork:last-child:after{top:100%}
    .r7m .r7m-node{--line:#c19a67;--side:90deg;position:relative;min-height:48px;
      text-align:right;justify-content:space-between;padding:4px var(--reach) 4px 3px}
    .r7m .r7m-basin{--line:#86aeb8;--side:270deg;flex-direction:row-reverse;text-align:left;
      padding:4px 3px 4px var(--reach)}
    .r7m .r7m-caption{flex:1;min-width:0}
    .r7m .r7m-name{display:block;font:600 13px/1.14 Georgia,"Times New Roman",serif}
    .r7m .r7m-note{display:block;color:var(--faint);font-size:11px;line-height:1.2;margin-top:3px}
    .r7m .r7m-plate{display:none;width:38px;flex:none;color:var(--line);margin-inline:2px;opacity:.72}
    .r7m .r7m-lit{stroke:var(--paper);stroke-width:1.55}
    .r7m .r7m-rail{position:absolute;height:100%;width:var(--reach);top:0;color:var(--line);overflow:visible}
    .r7m .r7m-ridge .r7m-rail{right:0;transform:scaleX(-1)}
    .r7m .r7m-ridge .r7m-mark{transform:translateX(74px) scaleX(-1)}
    .r7m .r7m-basin .r7m-rail{left:0}
    .r7m .r7m-halo{opacity:0}
    .r7m .r7m-index{position:absolute;pointer-events:none;top:50%;left:50%;transform:translate(-50%,-50%);
      font:600 12px ui-monospace,Menlo,monospace;color:#d9bd8a;letter-spacing:1px}
    .r7m .r7m-index svg{display:block}
    .r7m .r7m-past{--line:#636776;color:#c3bec0}
    .r7m .r7m-routed{--line:#ffcb6e}
    .r7m .r7m-ferry{--line:#ffa388}
    .r7m .r7m-saved{--line:#9ed8b2}
    .r7m .r7m-lost{--line:#ef9789}
    .r7m :is(.r7m-saved,.r7m-lost,.r7m-routed,.r7m-ferry) .r7m-note{color:var(--line);font-weight:600}
    .r7m .r7m-node:hover{background:#ffcf7e0e;color:#ffe4a3}
    .r7m .r7m-node[aria-pressed=true]{color:#ffdc94;
      background:linear-gradient(var(--side),#efbc614d 0 2px,#e6a5581a 2px 63%,transparent 94%)}
    .r7m .r7m-node[aria-pressed=true] .r7m-halo,.r7m .r7m-node:hover .r7m-halo{opacity:1;stroke:#ffdb91}
    .r7m .r7m-node[aria-pressed=true] .r7m-plate,.r7m .r7m-node:hover .r7m-plate{opacity:1}
    .r7m .r7m-switch{display:grid;grid-template-columns:auto 1fr 1fr;gap:6px;align-items:center;margin:10px 0}
    .r7m .r7m-switch>span{padding-right:3px;color:var(--brass);font:600 12px/1.4 ui-monospace,Menlo,monospace}
    .r7m .r7m-switch>span span{display:block;color:var(--faint);font:12px/1.3 system-ui,sans-serif}
    .r7m .r7m-switch button{position:relative;justify-content:center;gap:5px;border:1px solid #967950;
      font-weight:650;font-size:14px;min-height:44px;background:var(--ink)}
    .r7m .r7m-switch button:hover{border-color:var(--brass);background:#352e29}
    .r7m .r7m-switch button[aria-pressed=true]{background:#e8bc78;color:#211d21;border-color:#f6d79e;
      box-shadow:inset 0 0 0 2px #e8bc78,inset 0 0 0 3px #916b42}
    .r7m .r7m-switch button[aria-pressed=true]:focus-visible{outline-color:#171c28;outline-offset:-5px}
    .r7m .r7m-bound{display:block;font:500 11px/1.2 system-ui,sans-serif}
    .r7m .r7m-warning{font-size:13px;color:#ffb19b;margin:-2px 0 9px}
    .r7m .r7m-message{font-size:13px;color:var(--brass);text-align:center;margin:9px 0}
    .r7m .r7m-ticket{padding:10px 1px 0;border-top:1px solid var(--rule)}
    .r7m .r7m-stamp{color:var(--brass);font:600 11px/1.3 ui-monospace,Menlo,monospace}
    .r7m .r7m-stamp>span:first-child{text-transform:uppercase;letter-spacing:1px}
    .r7m .r7m-title{margin:5px 0 2px}
    .r7m .r7m-title .r7m-plate{display:block;color:var(--brass);opacity:1;margin:0}
    .r7m .r7m-title strong{font:700 20px/1.15 Georgia,serif;flex:1}
    .r7m .r7m-title span{font-size:13px;color:var(--paper)}
    .r7m .r7m-wire summary{cursor:pointer;padding:4px 0;font:italic 15px/1.4 Georgia,serif;color:#eccc96}
    .r7m .r7m-wire summary:hover{text-decoration:underline}
    .r7m .r7m-wire p{font-size:14px;line-height:1.5;margin:3px 0 7px;color:#ddd9ce}
    .r7m .r7m-ledger{display:grid;grid-template-columns:max-content 1fr;gap:3px 12px;
      font-size:13px;line-height:1.35;margin:5px 0 0}
    .r7m .r7m-ledger dt{color:var(--faint)}
    .r7m .r7m-ledger dd{margin:0}
    .r7m .r7m-amount{display:inline-block}
    .r7m .r7m-report{border-top:1px dashed var(--rule);margin-top:8px;padding-top:7px;font-size:13px}
    .r7m .r7m-positive,.r7m .r7m-low{color:#a7dcb8}
    .r7m .r7m-negative,.r7m .r7m-high{color:#ffa798}
    @container (min-width:350px){
      .r7m .r7m-sheet{--reach:47px}
      .r7m .r7m-name{font-size:15px}
      .r7m .r7m-note{font-size:12px}
      .r7m .r7m-switch{gap:9px}
      .r7m .r7m-switch>span{font-size:13px}
      .r7m .r7m-switch button{font-size:15px;gap:8px}
      .r7m .r7m-stamp{font-size:12px}
    }
    @container (min-width:410px){
      .r7m .r7m-plate{display:block}
      .r7m .r7m-title .r7m-plate{display:none}
      .r7m .r7m-bound{font-size:12px}
      .r7m .r7m-ledger{font-size:14px}
      .r7m .r7m-switch>span{padding-right:10px}
    }
    @container (min-width:470px){
      .r7m .r7m-sheet{--reach:53px;padding-inline:8px}
      .r7m .r7m-plate{width:53px;margin-inline:4px}
      .r7m .r7m-name{font-size:16px}
      .r7m .r7m-head b{font-size:16px;letter-spacing:3px}
      .r7m .r7m-head span{font-size:12px}
      .r7m .r7m-node{min-height:50px}
      .r7m .r7m-title strong{font-size:23px}
    }
    @media (forced-colors:active){
      .r7m button[aria-pressed=true]{outline:2px solid Highlight;outline-offset:-3px}
      .r7m .r7m-node:focus-visible{outline:3px double ButtonText;outline-offset:-3px}
    }
  </style>`

  function contents(s) {
    const n = Math.min(Lifeline.at(s),plates.length - 1)
    const lane = record(s,n)?.lane || s.lifeline?.lane || 'ridge'
    const total = s.lifeline ? ' · ' + s.lifeline.survivors + ' rescued' : ''
    return `<div class="r7m-guide"><span>Inspect a station</span><b>${s.step*40} km${total}</b></div>
      ${chart(s,n,lane)}${switchboard(s)}
      <div class="r7m-ticket" aria-live="polite" aria-atomic="true">${ticket(s,n,lane)}</div>`
  }

  function html(s) {
    return `<section class="r7m" aria-label="Relief railway switch map">${style}${contents(s)}</section>`
  }

  function mount(root,s,onChoose) {
    const map = root.matches?.('.r7m') ? root : root.querySelector('.r7m')
    if (!map) return
    const junction = Lifeline.at(s)
    function inspect(button) {
      if (button.getAttribute('aria-pressed') === 'true') return
      map.querySelector('.r7m-node[aria-pressed=true]').setAttribute('aria-pressed','false')
      button.setAttribute('aria-pressed','true')
      map.querySelector('.r7m-ticket').innerHTML = ticket(s,+button.dataset.r7mStop,button.dataset.r7mLane)
    }

    // Delegate only on our own section. Re-mounting the same map replaces both handlers.
    map.onclick = event => {
      const button = event.target.closest('button')
      if (!button || !map.contains(button)) return
      if (button.hasAttribute('data-r7m-stop')) return inspect(button)
      const lane = button.dataset.r7mChoose
      if (!Lifeline.lanes.includes(lane) || !canChoose(s) || Lifeline.at(s) !== junction || typeof onChoose !== 'function') return
      const focused = button.matches(':focus')
      onChoose(lane)
      // Some hosts replace the entire modal. Refresh only if this map is still in use.
      if (map.isConnected && root.contains(map) && canChoose(s) && s.lifeline.lane === lane) {
        map.innerHTML = style + contents(s)
        if (focused) map.querySelector('.r7m-switch button[aria-pressed=true]').focus({preventScroll:true})
      }
    }

    map.onkeydown = event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const button = event.target.closest('.r7m-node')
      if (!button) return
      let n = +button.dataset.r7mStop, lane = button.dataset.r7mLane
      switch (event.key) {
        case 'ArrowUp': n--; break
        case 'ArrowDown': n++; break
        case 'ArrowLeft': lane = 'ridge'; break
        case 'ArrowRight': lane = 'basin'; break
        case 'Home': n = 0; break
        case 'End': n = plates.length - 1; break
        default: return
      }
      event.preventDefault()
      const next = map.querySelector(`[data-r7m-stop="${n}"][data-r7m-lane="${lane}"]`)
      if (next) {
        next.focus()
        inspect(next)
      }
    }
  }

  return {html,mount}
})()

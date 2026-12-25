/* The Cut: After Hours — an original late-night hotel score. */
const NightAudio = (() => {
  // Bass, upper voicing, and [beat, key, beats] for the melody. One row per bar.
  const charts = {
    tension: { bpm: 88, lead: 'neon', bars: [
      [30, [52,57,61,68], [[.5,76,.8],[1.5,73,.45],[2.25,68,1.5]]],
      [38, [54,57,61,64], [[1.25,69,.65],[2,73,1.2],[3.5,71,.4]]],
      [35, [54,57,62,66], [[.5,76,.85],[1.5,73,.45],[2.25,66,1.5]]],
      [37, [53,59,62,68], [[1,68,.65],[1.75,69,.4],[2.5,65,1.4]]],
      [30, [52,57,61,68], [[.5,76,.85],[1.5,73,.45],[2.25,80,1.5]]],
      [33, [52,56,59,64], [[.75,78,.4],[1.5,76,1.35],[3.25,71,.65]]],
      [32, [54,59,62,66], [[.5,74,1.15],[2,73,.45],[2.75,71,1]]],
      [37, [53,59,62,68], [[.25,68,1.2],[2,65,.66],[3.25,61,.58]]]
    ]},
    romance: { bpm: 68, lead: 'piano', bars: [
      [41, [52,57,60,67], [[.25,72,1.25],[1.65,76,.7],[2.38,74,1.55]]],
      [40, [50,55,59,64], [[.5,71,.85],[1.5,67,1.6],[3.3,69,.65]]],
      [38, [53,57,60,64], [[0,72,1.5],[1.65,76,.58],[2.38,81,1.55]]],
      [36, [52,55,59,64], [[.15,79,1.25],[1.66,76,.8],[2.6,71,1.38]]],
      [34, [53,57,60,62], [[.25,72,1.25],[1.65,77,.7],[2.38,74,1.55]]],
      [33, [52,55,60,64], [[.4,72,1],[1.5,71,.6],[2.15,69,1.7]]],
      [31, [50,53,58,65], [[.25,69,.8],[1.15,70,.7],[2,74,1.7]]],
      [36, [52,58,62,67], [[.5,76,1.35],[2,74,.68],[2.8,67,1.1]]]
    ]},
    comedy: { bpm: 118, lead: 'pluck', bars: [
      [43, [53,59,64], [[0,71,.42],[.5,74,.38],[1,80,.3],[1.5,79,.57],[3,67,.37]]],
      [36, [52,58,62], [[.5,70,.43],[1,76,.53],[2.75,74,.32],[3,72,.5]]],
      [41, [52,57,62], [[0,69,.42],[.5,72,.38],[1,78,.3],[1.5,77,.57],[3,65,.37]]],
      [38, [54,60,65], [[0,66,.45],[1,69,.37],[1.5,72,.4],[2,77,.65]]],
      [43, [53,59,64], [[0,71,.42],[.5,74,.38],[1,80,.3],[1.5,79,.57],[3,83,.4]]],
      [40, [50,56,60], [[.5,80,.5],[1,76,.4],[2.5,72,.37],[3,68,.6]]],
      [33, [52,55,60], [[0,69,.4],[.5,72,.4],[1,77,.42],[2,76,.4],[2.5,72,.4],[3,69,.4]]],
      [38, [54,60,64], [[0,66,.52],[1,69,.37],[1.5,72,.4],[2,74,.55],[3.5,70,.34]]]
    ]}
  }

  function arrange({ bars, bpm, lead }) {
    const beat = 60 / bpm
    const notes = []
    bars.forEach(([root, chord, tune], bar) => {
      const put = (at, voice, key, length, level = 1, bend = 0) =>
        notes.push([(bar * 4 + at) * beat, voice, key, length * beat, level, bend])
      const roll = (at, voice, length, level, spread) =>
        chord.forEach((key, i) => put(at + i * spread, voice, key, length, level))
      for (const [at, key, length] of tune) {
        put(at, lead, key, length, 1, lead === 'neon' ? -.32 : 0)
        if (lead === 'piano') put(at, 'tine', key + 12.08, .45, .55)
      }
      if (lead === 'neon') {
        // Wide, slowly beating synths around a close, dry 3 + 3 + 2 pulse.
        roll(0, 'haze', 3.9, .88, .025)
        roll(.04, 'glow', 3.85, .72, .025)
        const turnaround = bar % 4 === 3
        for (const at of turnaround ? [0, 1.5] : [0, 1.5, 3]) {
          put(at, 'kick', 32, .42, at ? .65 : 1, 15)
          put(at, 'bass', root, at === 3 ? .85 : 1.08, at ? .83 : 1)
          put(at + .5, 'pin', chord[bar % 2 ? 2 : 1], .32, .52)
        }
        if (turnaround) put(3.5, 'bass', root - 7, .45, .59, -1.5)
        put(1.25, 'bass', root + 12, .23, .49)
        put(2.75, 'brush', 0, .14, .8)
      } else if (lead === 'piano') {
        // Soft pedal, rolled ninths, and a pickup into the next phrase.
        roll(0, 'felt', 2.45, .95, .039)
        roll(2.55, 'felt', 1.34, .64, .024)
        put(0, 'bass', root, 2.33, .77)
        put(2.48, 'bass', root + 7, 1.3, .56)
        put(.06, 'haze', chord[1], 3.91, .78)
        put(.1, 'glow', chord[2], 3.87, .84)
        if (bar % 2) put(3.66, 'felt', bars[(bar + 1) % bars.length][0] + 11, .33, .91)
      } else {
        const rest = bar % 4 === 3
        for (const at of [0, 2]) {
          put(at, 'bass', root + (at ? 7 : 0), .66, .96, .6)
          if (at && rest) break
          roll(at + .75, 'snap', .32, .78, .012)
          put(at + 1.5, 'pin', chord[0] + 12, .21, .53, 2)
        }
        if (bar % 2) put(3.25, 'pluck', chord[1] + 12, .3, .68)
      }
    })
    return { bars, lead, notes: notes.sort((a, b) => a[0] - b[0]), length: bars.length * 4 * beat, beat }
  }

  // Harmonics, peak gain, attack, end-of-body gain ratio, release.
  const voices = {
    bass:  [[1,.53,.2,.08,.04], .136, .012, .47, .085],
    haze:  [[1,.49,.26,.23,.09,.07,.045], .026, .32, .84, .48],
    glow:  [[1,.37,.31,.16,.12,.08,.06,.03], .026, .44, .87, .55],
    neon:  [[1,.14,.22,.07,.06], .078, .049, .57, .23],
    felt:  [[1,.26,.08,.13,.06], .044, .014, .22, .29],
    piano: [[1,.32,.14,.07,.15,.03], .092, .009, .29, .24],
    tine:  [[1,.04,.08,.36,.02,.08], .041, .003, .05, .09],
    pluck: [[1,.64,.19,.3,.04,.16,.07,.06], .107, .005, .07, .047],
    snap:  [[1,.29,.45,.16,.08,.05], .056, .005, .09, .04],
    pin:   [[1,.14,.03,.43,.03,.08], .063, .004, .065, .065],
    kick:  [null, .108, .005, .04, .044],
    brush: [null, .043, .005, .1, .018]
  }
  const cues = {
    add:    [[0,'pin',73,.14],[.054,'tine',80,.26,1.35]],
    remove: [[0,'snap',68,.1],[.043,'pluck',56,.15,.69,1]],
    trim:   [[0,'brush',0,.043,2],[.008,'pin',86,.05,.79],[.046,'brush',0,.055,1.65]],
    undo:   [[0,'pin',76,.13,.95,-3],[.071,'felt',69,.25,1.4],[.116,'tine',73,.22]],
    air:    [[0,'bass',30,.75,.9],[0,'neon',61,.58,.7],[.09,'pin',68,.34],
             [.18,'pin',73,.36],[.29,'piano',76,.62],[.3,'tine',85,.59,1.1]],
    next:   [[0,'felt',57,.32,1.3],[.068,'felt',64,.28,1.42],[.13,'pin',73,.34]]
  }

  // Absolute edit times, independent of the repeating music. Never replay a
  // skipped boundary when the playhead lands in the middle of a shot.
  function accents(chart, marks, offset, total) {
    const notes = []
    for (const mark of Array.isArray(marks) ? marks : []) {
      if (mark?.accent !== true || !Number.isFinite(mark.at) || mark.at < offset || mark.at >= total) continue
      const { at, kind } = mark
      const bar = Math.floor(at / (4 * chart.beat)) % chart.bars.length
      const [root, chord] = chart.bars[bar]
      const top = chord[chord.length - 1]
      if (kind === 'talk') notes.push([at,'pin',chord[1] + 12,.32,.83])
      if (kind === 'look') notes.push([at,'tine',top + 12,.69,1.18,-.9], [at + .09,'pin',top,.35,.55])
      if (kind === 'booth') notes.push([at,'felt',chord[0],.54,1.2], [at + .055,'felt',top,.58,1.24])
      if (kind === 'proof') notes.push([at,'kick',root,.34,.82,12], [at,'neon',chord[2] + 12,.47,.73,-1.1])
      if (kind === 'dinner') notes.push([at,'felt',chord[0],.46], [at+.08,'tine',top+12,.6,.72])
    }
    return notes.sort((a, b) => a[0] - b[0])
  }

  const pan = { haze: -.63, glow: .63, neon: -.12, felt: -.22, piano: .15, pluck: .18, snap: -.27, pin: -.3, tine: .34 }
  const host = globalThis.window || globalThis
  const page = host.document || globalThis.document
  let audio, noise, song, effect, enabled = false
  const waves = {}
  function init() {
    const Context = host.AudioContext || host.webkitAudioContext
    if (!Context) return false
    audio = new Context()
    for (const [name, [harmonics]] of Object.entries(voices)) {
      if (harmonics) waves[name] = audio.createPeriodicWave(
        new Float32Array(harmonics.length + 1), new Float32Array([0, ...harmonics]))
    }
    noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * .16), audio.sampleRate)
    const data = noise.getChannelData(0)
    let last = 0
    for (let i = 0; i < data.length; i++) {
      const next = Math.random()
      data[i] = next - last
      last = next
    }
    audio.onstatechange = () => {
      if (audio?.state === 'running' && song) schedule(song)
    }
    return true
  }

  function ready() {
    if (!enabled || page?.hidden || !audio || audio.state === 'closed') return false
    if (audio.state !== 'running') audio.resume()?.catch(() => {})
    return true
  }

  function bus(duration, fade, chart) {
    const start = audio.currentTime + .01, end = start + duration
    const out = audio.createGain()
    out.connect(audio.destination)
    out.gain.setValueAtTime(0, start)
    out.gain.linearRampToValueAtTime(1, start + Math.min(.012, duration / 4))
    out.gain.setValueAtTime(1, end - Math.min(fade, duration / 2))
    out.gain.linearRampToValueAtTime(0, end)
    let delay
    if (chart && audio.createDelay) {
      // One dark reflection for the leads and pads. Keep the low end dry.
      delay = audio.createDelay()
      const wet = audio.createGain()
      delay.delayTime.value = chart.beat * .375
      wet.gain.value = chart.lead === 'neon' ? .19 : chart.lead === 'piano' ? .12 : .055
      delay.connect(wet)
      if (audio.createBiquadFilter) {
        const tone = audio.createBiquadFilter()
        tone.type = 'lowpass'
        tone.frequency.value = 1850
        tone.Q.value = .35
        wet.connect(tone)
        tone.connect(out)
      } else wet.connect(out)
    }
    return { out, start, end, chart, delay, routes: {}, sources: new Map() }
  }

  function channel(bus, voice) {
    if (!bus.chart || pan[voice] == null) return bus.out
    if (bus.routes[voice]) return bus.routes[voice]
    const route = audio.createStereoPanner ? audio.createStereoPanner() : audio.createGain()
    if (route.pan) route.pan.value = pan[voice]
    route.connect(bus.out)
    if (bus.delay) route.connect(bus.delay)
    bus.routes[voice] = route
    return route
  }

  function sound(bus, at, voice, key, length, level = 1, bend = 0) {
    const when = Math.max(at, bus.start, audio.currentTime)
    const elapsed = when - at
    if (elapsed >= length || when >= bus.end) return
    const [, volume, attack, sustain, release] = voices[voice]
    const env = audio.createGain()
    const peak = volume * level
    const a = Math.min(attack, length * .35)
    const b = length - Math.min(release, length * .45)
    // On a seek, pick up a held note partway through its envelope.
    const value = elapsed < a ? elapsed / a : elapsed < b
      ? sustain ** ((elapsed - a) / (b - a)) : sustain * (length - elapsed) / (length - b)
    env.gain.setValueAtTime(peak * value, when)
    if (elapsed < a) env.gain.linearRampToValueAtTime(peak, at + a)
    if (elapsed < b) env.gain.exponentialRampToValueAtTime(peak * sustain, at + b)
    env.gain.linearRampToValueAtTime(0, at + length)
    env.connect(channel(bus, voice))
    const hit = voice === 'brush'
    const src = hit ? audio.createBufferSource() : audio.createOscillator()
    if (hit) src.buffer = noise
    else {
      if (waves[voice]) src.setPeriodicWave(waves[voice])
      const hz = 440 * 2 ** ((key - 69) / 12)
      const glide = Math.min(.09, length * .6)
      if (bend && elapsed < glide) {
        src.frequency.setValueAtTime(hz * 2 ** (bend * (1 - elapsed / glide) / 12), when)
        src.frequency.exponentialRampToValueAtTime(hz, at + glide)
      } else src.frequency.value = hz
      // Bring in vibrato after the attack, with opposing drift in the stereo pads.
      if ((voice === 'haze' || voice === 'glow') && length - elapsed > .15) {
        const depth = voice === 'haze' ? 6 : -6
        const n = Math.ceil((length - elapsed) * 48)
        const curve = new Float32Array(n + 1)
        for (let i = 0; i <= n; i++) {
          const t = elapsed + i * (length - elapsed) / n
          curve[i] = depth * Math.min(1, t / .32) * Math.sin(3.8 * t + key)
        }
        src.detune.setValueCurveAtTime(curve, when, length - elapsed)
      }
    }
    src.connect(env)
    bus.sources.set(src, when)
    src.onended = () => {
      bus.sources.delete(src)
      if (bus === effect && !bus.sources.size) {
        bus.out.disconnect()
        effect = null
      }
    }
    if (hit) src.start(when, elapsed)
    else src.start(when)
    src.stop(Math.min(bus.end, at + length))
  }

  function cancel(bus, immediate = false) {
    if (!bus) return
    clearTimeout(bus.timer)
    const now = audio.currentTime
    if (now <= bus.start || now >= bus.end) immediate = true
    const end = immediate ? now : now + .022
    const disconnect = () => { bus.out.disconnect(); bus.gate?.disconnect() }
    if (immediate) disconnect()
    else {
      const gain = bus.out.gain, value = gain.value
      gain.cancelScheduledValues(now)
      gain.setValueAtTime(value, now)
      gain.linearRampToValueAtTime(0, end)
      setTimeout(disconnect, 65)
    }
    for (const [src, onset] of bus.sources) src.stop(onset >= now ? now : end)
  }

  // Keep the band running to preserve the downbeat after a silent shot.
  // Fade the entire mix, including the delay return. Adjacent gaps form one
  // stretch of silence and a seek into a gap starts with the fader down.
  function dropouts(track, marks, offset, total) {
    const gaps = []
    for (const mark of marks || []) {
      if (!mark.quiet || mark.end <= offset || mark.start >= total) continue
      const start = Math.max(offset, mark.start), end = Math.min(total, mark.end)
      const previous = gaps.at(-1)
      if (previous && start <= previous.end) previous.end = Math.max(previous.end, end)
      else gaps.push({ start, end })
    }
    if (!gaps.length) return
    track.gate = audio.createGain()
    track.out.disconnect()
    track.out.connect(track.gate)
    track.gate.connect(audio.destination)
    const gain = track.gate.gain
    for (const gap of gaps) {
      const start = track.zero + gap.start, end = track.zero + gap.end
      if (gap.start === offset) gain.setValueAtTime(0, track.start)
      else {
        gain.setValueAtTime(1, Math.max(track.start, start - .04))
        gain.linearRampToValueAtTime(0, start)
      }
      if (gap.end < total) {
        gain.setValueAtTime(0, end)
        gain.linearRampToValueAtTime(1, Math.min(end + .04, track.end))
      }
    }
  }

  // The audio clock sets every onset. The timer only fills the next short window.
  function schedule(track) {
    if (track !== song) return
    clearTimeout(track.timer)
    const now = audio.currentTime
    if (now >= track.end) {
      cancel(track, true)
      song = null
      return
    }
    const { notes, length } = track.chart
    const until = Math.min(now + .36, track.end)
    if (now - track.origin >= length) {
      track.origin += Math.floor((now - track.origin) / length) * length
      track.index = 0
    }
    while (track.origin + notes[track.index][0] < until) {
      const [time, ...note] = notes[track.index++]
      sound(track, track.origin + time, ...note)
      if (track.index === notes.length) {
        track.index = 0
        track.origin += length
      }
    }
    while (track.markIndex < track.marks.length && track.zero + track.marks[track.markIndex][0] < until) {
      const [time, ...note] = track.marks[track.markIndex++]
      sound(track, track.zero + time, ...note)
    }
    if (audio.state === 'running') track.timer = setTimeout(() => schedule(track), 105)
  }

  function play(style, offsetSeconds, totalSeconds, marks) {
    cancel(song)
    song = null
    const offset = Math.max(0, offsetSeconds ?? 0)
    const duration = totalSeconds - offset
    if (style === 'none' || !Number.isFinite(duration) || duration <= 0 || !ready()) return
    if (!Object.prototype.hasOwnProperty.call(charts, style)) return
    const chart = charts[style].score ||= arrange(charts[style])
    song = bus(duration, .18, chart)
    song.zero = song.start - offset
    dropouts(song, marks, offset, totalSeconds)
    song.marks = accents(chart, marks, offset, totalSeconds)
    song.markIndex = 0
    song.origin = song.start - (offset % chart.length)
    song.index = 0
    schedule(song)
  }

  function cue(name) {
    if (!ready() || !Object.prototype.hasOwnProperty.call(cues, name)) return
    cancel(effect)
    const notes = cues[name]
    effect = bus(Math.max(...notes.map(n => n[0] + n[3])), .03)
    for (const [time, ...note] of notes) sound(effect, effect.start + time, ...note)
  }

  function stop() {
    cancel(song)
    cancel(effect)
    song = effect = null
  }

  function hide() {
    cancel(song, true)
    cancel(effect, true)
    song = effect = null
    if (audio && audio.state !== 'closed') audio.suspend?.()?.catch(() => {})
  }

  function enable(on) {
    enabled = !!on && !page?.hidden
    if (!enabled) {
      stop()
      return false
    }
    try {
      if (!audio || audio.state === 'closed') enabled = init()
      return ready()
    } catch {
      // Discard a partially initialized context if Web Audio is unavailable.
      enabled = false
      audio?.close?.()?.catch(() => {})
      audio = null
      return false
    }
  }

  function preview(style) {
    // The sound switch may have just played its confirmation chime.
    cancel(effect)
    effect = null
    play(style, 0, 3)
  }

  // A miniature piano roll from the same score that plays in the monitor.
  function roll(style, start, end) {
    if (style === 'none' || !charts[style]) return []
    const chart = charts[style].score ||= arrange(charts[style])
    const notes = []
    for (let cycle = Math.floor(start / chart.length) * chart.length; cycle < end; cycle += chart.length) {
      for (const [at,voice,pitch,length] of chart.notes) {
        const left = Math.max(start, cycle + at), right = Math.min(end, cycle + at + length)
        if (right <= left) continue
        const drum = voice === 'kick' || voice === 'brush'
        notes.push({ left:(left-start)/(end-start), width:(right-left)/(end-start),
          lane:drum ? 0 : Math.max(1,Math.min(17,Math.round((pitch-28)/4))), drum })
      }
    }
    return notes
  }

  page?.addEventListener?.('visibilitychange', () => { if (page.hidden) hide() })
  host.addEventListener?.('pagehide', hide)
  return { enable, play, stop, cue, preview, roll }
})()

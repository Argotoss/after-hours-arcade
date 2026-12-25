/* The Cut — three arrangements of the same four-note supper-club theme. */
const Score = (() => {
  // Each bar has a bass note, a voicing and a melody in [beat, MIDI note, beats].
  const charts = {
    tension: { bpm: 100, lead: 'vibes', bars: [
      [38, [53,57,62,64], [[0,69,.65],[.75,70,.34],[1.5,65,.4],[2,64,1.7]]],
      [37, [53,57,61,64], [[.5,61,.38],[1,62,.7],[2.5,69,.42],[3,68,.85]]],
      [36, [53,57,60,64], [[0,69,.65],[.75,70,.28],[1.5,65,.43],[2,72,1.4]]],
      [35, [53,55,59,62], [[.5,71,.42],[1,65,1.3],[3,64,.4],[3.5,62,.36]]],
      [34, [53,57,62,64], [[0,76,.8],[1,77,.36],[1.5,74,.44],[2,69,1.6]]],
      [43, [53,58,62,65], [[.5,70,.4],[1,69,.43],[1.5,67,1.2],[3,65,.7]]],
      [33, [52,55,58,62], [[0,64,.7],[.75,65,.35],[1.5,62,.36],[2,58,1.5]]],
      [33, [52,55,58,61], [[0,61,1.1],[1.5,64,.4],[2,67,.4],[2.5,70,.7],[3.5,73,.36]]]
    ]},
    romance: { bpm: 80, lead: 'flute', bars: [
      [38, [54,57,61,64], [[0,69,.9],[1,71,.48],[1.5,66,1.18],[2.75,64,1.1]]],
      [42, [52,57,61,66], [[.5,61,.46],[1,64,.45],[1.5,69,1.72],[3.5,71,.45]]],
      [43, [54,59,62,69], [[0,74,1.34],[1.5,73,.43],[2,71,.9],[3,69,.72]]],
      [33, [55,59,61,66], [[0,66,1.26],[1.5,64,1.85]]],
      [35, [54,57,61,62], [[0,69,.9],[1,71,.45],[1.5,73,1.15],[2.75,74,1.2]]],
      [40, [55,59,62,66], [[0,76,1.4],[1.5,71,1.3],[3,69,.47],[3.5,67,.45]]],
      [43, [54,59,62,66], [[0,66,1.35],[1.5,67,.45],[2,71,1.42],[3.5,69,.45]]],
      [33, [55,59,61,64], [[0,64,1.2],[1.5,61,.39],[2,62,1.3],[3.5,66,.4]]]
    ]},
    comedy: { bpm: 126, lead: 'reed', bars: [
      [38, [54,57,59,64], [[0,69,.46],[2/3,71,.25],[1,66,.34],[5/3,64,.57],[3,62,.46]]],
      [35, [51,57,59,66], [[0,63,.32],[1,66,.3],[5/3,69,.25],[2,71,.85]]],
      [40, [55,59,62,66], [[0,71,.43],[2/3,72,.25],[1,67,.38],[5/3,66,.63],[3,64,.33]]],
      [33, [55,59,61,66], [[0,61,.4],[2/3,62,.25],[1,64,.28],[2,57,.72]]],
      [42, [52,57,61,64], [[0,69,.39],[2/3,71,.25],[1,73,.34],[5/3,76,.6],[3,73,.45]]],
      [35, [51,57,59,67], [[0,75,.36],[1,72,.36],[5/3,71,.23],[2,69,.83]]],
      [40, [55,59,62,66], [[0,67,.51],[2/3,66,.26],[1,64,.42],[2,59,.38],[8/3,62,.29],[3,64,.45]]],
      [33, [55,58,61,64], [[0,61,.39],[2/3,64,.26],[1,67,.48],[2,70,.59],[11/3,68,.25]]]
    ]}
  }

  function arrange({ bars, bpm, lead }) {
    const beat = 60 / bpm
    const notes = []
    bars.forEach(([root, chord, tune], bar) => {
      const put = (at, voice, key, length, level, bend) =>
        notes.push([(bar * 4 + at) * beat, voice, key, length * beat, level, bend])
      const comp = (at, voice, length, level) =>
        chord.forEach((key, i) => put(at + i * .018, voice, key, length, level))
      for (const [at, key, length] of tune) {
        put(at, lead, key, length, at === 0 ? 1 : .9, lead === 'reed' ? -.85 : -.12)
        if (length > 1) put(at, 'tine', key + 12, .58, .38)
      }
      if (lead === 'vibes') {
        // A chromatic bass descent underneath a fixed, ticking high A.
        comp(0, 'strings', 3.86, .86)
        for (const at of [0, 2]) {
          put(at, 'kick', 35, .39, .87, 14)
          put(at, 'bass', root, .65)
          put(at + .75, 'bass', root + 12, .22, .61)
          if (at === 0 || bar !== 7) put(at + 1.5, 'bass', root, .32, .78)
        }
        for (const at of [.5, 1.5, 2.5, 3.5]) {
          put(at, 'brush', 0, .09, .64)
          put(at, 'tine', 81, .21, at === 2.5 ? .52 : .28)
        }
      } else if (lead === 'flute') {
        // A soft bossa pulse with rolled electric piano and a string counterline.
        put(0, 'bass', root, 1.46, .84)
        put(2, 'bass', root + 7, 1.35, .72)
        put(3.5, 'bass', bars[(bar + 1) % bars.length][0] - 1, .41, .5)
        put(0, 'strings', chord[1], 3.88, .91)
        put(.12, 'strings', chord[2], 3.78, .82)
        comp(0, 'keys', 1.27, .88)
        comp(1.5, 'keys', .69, .66)
        comp(bar % 2 ? 3 : 2.5, 'keys', .84, .73)
        for (const at of [0, 2]) {
          put(at, 'kick', 36, .28, .51, 10)
          put(at + 1, 'block', 77, .09, .39)
        }
        for (let i = 0; i < 8; i++) put(i / 2, 'brush', 0, .13, i % 2 ? .74 : .33)
      } else {
        // Swing the offbeats and leave space for the woodblock to answer.
        const breakBar = bar % 4 === 3
        for (const at of [0, 2]) {
          put(at, 'bass', root + (at ? 7 : 0), .73, .98, -.45)
          if (at && breakBar) break
          comp(at + 1, 'keys', .31, .87)
          put(at + 2/3, 'brush', 0, .14, .84)
          put(at + 1, 'brush', 0, .12, .59)
          put(at + 5/3, 'block', 80, .16, .6)
        }
        if (bar % 2) {
          put(3, 'vibes', chord[2] + 12, .39, .77)
          put(3 + 2/3, 'vibes', chord[1] + 12, .29, .65)
        }
      }
    })
    return { notes: notes.sort((a, b) => a[0] - b[0]), length: bars.length * 4 * beat, beat }
  }

  // Harmonics, peak gain, attack, end-of-body gain ratio, release.
  const voices = {
    bass:    [[1,.48,.18,.09,.04], .128, .008, .48, .075],
    keys:    [[1,.24,.14,.12,.02,.05], .052, .006, .23, .125],
    strings: [[1,.43,.31,.2,.13,.09,.05,.025], .031, .25, .79, .37],
    flute:   [[1,.23,.09,.03], .098, .069, .74, .16],
    reed:    [[1,.13,.62,.06,.24,.04,.12], .106, .016, .63, .065],
    vibes:   [[1,.08,.04,.32,.01,.03,.01,.07], .105, .004, .14, .17],
    tine:    [[1,.12,.1,.32], .053, .002, .055, .048],
    block:   [[1,.11,.48,.06,.15], .063, .002, .06, .026],
    kick:    [null, .118, .004, .065, .04],
    brush:   [null, .046, .006, .15, .026]
  }
  const cues = {
    add:    [[0,'vibes',74,.15,.78],[.065,'tine',81,.26,1.15]],
    remove: [[0,'keys',69,.11,1.2],[.059,'block',62,.13,1.1,2]],
    trim:   [[0,'brush',0,.045,2],[.013,'block',89,.047,.8],[.052,'brush',0,.052,1.5]],
    air:    [[0,'bass',38,.61],[0,'vibes',69,.21],[.1,'vibes',71,.22],[.2,'vibes',78,.3],
             [.34,'tine',88,.54],[.34,'keys',66,.6],[.35,'keys',73,.57],[.36,'vibes',81,.57]],
    next:   [[0,'keys',62,.2,1.25],[.075,'keys',69,.21,1.28],[.15,'vibes',74,.34,.82]],
    undo:   [[0,'vibes',71,.14,.69,4],[.081,'keys',66,.24,1.43],[.128,'tine',74,.21,.9]]
  }

  let audio, noise, song, effect, enabled = false
  const waves = {}
  function init() {
    const Context = window.AudioContext || window.webkitAudioContext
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
      if (audio.state === 'running' && song) schedule(song)
    }
    return true
  }

  function ready() {
    if (!enabled || document.hidden || !audio || audio.state === 'closed') return false
    if (audio.state !== 'running') audio.resume().catch(() => {})
    return true
  }

  function bus(duration, fade, beat) {
    const start = audio.currentTime + .01, end = start + duration
    const out = audio.createGain()
    out.connect(audio.destination)
    out.gain.setValueAtTime(0, start)
    out.gain.linearRampToValueAtTime(1, start + Math.min(.012, duration / 4))
    out.gain.setValueAtTime(1, end - Math.min(fade, duration / 2))
    out.gain.linearRampToValueAtTime(0, end)
    const routes = {}
    if (beat) {
      // One quiet tape reflection, downstream of the instruments and before the fader.
      const delay = audio.createDelay(), wet = audio.createGain()
      delay.delayTime.value = beat * .375
      wet.gain.value = .145
      delay.connect(wet)
      wet.connect(out)
      for (const [part, pan] of [['keys',-.28],['strings',.24],['flute',-.1],['vibes',.13],['reed',.12],['tine',-.18]]) {
        const channel = audio.createStereoPanner ? audio.createStereoPanner() : audio.createGain()
        if (channel.pan) channel.pan.value = pan
        channel.connect(out)
        channel.connect(delay)
        routes[part] = channel
      }
    }
    return { out, start, end, routes, sources: new Map() }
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
    env.connect(bus.routes[voice] || bus.out)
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
      // Bring in vibrato after the attack, with a different phase for each string.
      if ((voice === 'flute' || voice === 'strings') && length - elapsed > .15) {
        const depth = voice === 'flute' ? 13 : 5
        const n = Math.ceil((length - elapsed) * 48)
        const curve = new Float32Array(n + 1)
        for (let i = 0; i <= n; i++) {
          const t = elapsed + i * (length - elapsed) / n
          curve[i] = depth * Math.min(1, t / .32) * Math.sin(32 * t + key)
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
    if (immediate) bus.out.disconnect()
    else {
      const gain = bus.out.gain, value = gain.value
      gain.cancelScheduledValues(now)
      gain.setValueAtTime(value, now)
      gain.linearRampToValueAtTime(0, end)
      setTimeout(() => bus.out.disconnect(), 65)
    }
    for (const [src, onset] of bus.sources) src.stop(onset >= now ? now : end)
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
    if (audio.state === 'running') track.timer = setTimeout(() => schedule(track), 105)
  }

  function play(style, offsetSeconds, totalSeconds) {
    cancel(song)
    song = null
    const offset = Math.max(0, offsetSeconds ?? 0)
    const duration = totalSeconds - offset
    if (style === 'none' || !Number.isFinite(duration) || duration <= 0 || !ready()) return
    if (!Object.prototype.hasOwnProperty.call(charts, style)) return
    const chart = charts[style].score ||= arrange(charts[style])
    song = bus(duration, .18, chart.beat)
    song.chart = chart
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
    if (audio && audio.state !== 'closed') audio.suspend().catch(() => {})
  }

  function enable(on) {
    enabled = !!on
    if (!enabled) {
      stop()
      return false
    }
    try {
      if (!audio || audio.state === 'closed') enabled = init()
      return ready()
    } catch {
      enabled = false
      return false
    }
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden) hide() })
  window.addEventListener('pagehide', hide)
  return { enable, play, stop, cue, preview: style => play(style, 0, 3) }
})()

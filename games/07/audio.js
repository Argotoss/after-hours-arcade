'use strict';

const RailAudio = (() => {
  // Mara's ferry song, in four groups of three wheel beats. Each bar starts
  // with three sustained MIDI pitches, then pairs of (eighth note, piano key).
  const song = [
    [47,54,62,  0,66, 2,69, 3,74, 7,73, 9,69], // Three flashes
    [43,50,59,  1,71, 3,69, 6,66],
    [42,50,57,  0,64, 3,66, 5,69, 9,62],
    [45,52,59,  2,64, 3,62, 6,61],
    [40,50,55,  0,59, 2,62, 3,66, 8,64],
    [47,54,57,  1,61, 3,62, 6,66],
    [43,50,59,  0,69, 5,66, 6,64, 9,62],
    [45,52,57,  1,62, 4,61],
    [38,50,57,  0,66, 2,69, 3,74, 8,76, 9,78], // Open water
    [45,52,61,  0,76, 3,73, 8,69],
    [47,54,57,  0,74, 3,71, 5,69, 6,66, 10,64],
    [43,55,59,  1,62, 3,66, 9,69],
    [40,47,55,  0,64, 5,66, 6,67, 9,71],
    [42,50,57,  0,69, 3,66, 9,64],
    [45,52,59,  0,62, 2,64, 5,69, 8,73, 9,76],
    [38,54,57,  0,74, 6,62]
  ]
  const verses = [
    [0,1,2,3, 4,5,6,7],       // Ember Vale
    [4,5,1,7, 10,13,12,3],    // Reservoir
    [11,8,9,10, 6,2,4,7],     // Glasswood
    [5,4,5,7, 0,1,12,3],      // Cinder Coast
    [4,7,5,6, 12,13,1,14],    // Hush Pass
    [8,9,10,11, 12,13,14,15], // Daybreak Sound
    [15,11,13,7, 8,6,2,15]    // Terminus
  ]
  const hz = key => 440 * 2 ** ((key - 69) / 12)
  let step = 0, bar = 0, enabled = false
  let ctx, felt, hammer, strings, air, player, sleepTimer

  function prepare() {
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return false
    ctx = new Audio()
    const wave = partials => ctx.createPeriodicWave(new Float32Array(partials.length), new Float32Array(partials))
    felt = wave([0,1,.32,.13,.04,.035,.01])
    hammer = wave([0,1,.36,.19,.08,.04])
    strings = wave([0,1,.28,.13,.045,.045,.02])
    air = ctx.createBuffer(1,4096,16000)
    const data = air.getChannelData(0)
    for (let i=0; i<data.length; i++) data[i] = Math.random()*2-1
    document.addEventListener('visibilitychange', sync)
    ctx.onstatechange = wake
    return true
  }

  function play() {
    const out = ctx.createGain(), mix = ctx.createGain(), music = ctx.createGain()
    music.connect(mix)
    mix.connect(out)
    out.connect(ctx.destination)
    out.gain.value = 0
    out.gain.setTargetAtTime(.72, ctx.currentTime, .02)

    // One dark, slightly wandering tape return for the whole carriage.
    const delay = ctx.createDelay(1), filter = ctx.createBiquadFilter(), echo = ctx.createGain()
    const motor = ctx.createOscillator(), drift = ctx.createGain()
    delay.delayTime.value = .405
    motor.frequency.value = .18
    drift.gain.value = .003
    motor.connect(drift).connect(delay.delayTime)
    motor.start()
    filter.frequency.value = 1800
    echo.gain.value = .21
    mix.connect(delay).connect(filter).connect(echo)
    echo.connect(delay)
    echo.connect(out)

    const voices = new Set()
    function voice(source, tail, bus, t, volume, attack, length, pan, hold) {
      const env = ctx.createGain()
      tail.connect(env)
      env.gain.setValueAtTime(0,t)
      env.gain.linearRampToValueAtTime(volume,t+attack)
      if (hold) {
        env.gain.linearRampToValueAtTime(volume*.78,t+hold)
        env.gain.linearRampToValueAtTime(0,t+length)
      } else {
        env.gain.exponentialRampToValueAtTime(.00001,t+length)
      }
      if (pan && ctx.createStereoPanner) {
        const stereo = ctx.createStereoPanner()
        stereo.pan.value = pan
        env.connect(stereo).connect(bus)
      } else env.connect(bus)
      voices.add(source)
      source.onended = () => voices.delete(source)
      source.start(t)
      source.stop(t+length+.01)
    }

    function tone(bus,t,freq,volume,attack,length,pan=0,wave=null,end=freq,hold=0) {
      const osc = ctx.createOscillator()
      if (wave) osc.setPeriodicWave(wave)
      osc.frequency.setValueAtTime(freq,t)
      if (freq!==end) osc.frequency.exponentialRampToValueAtTime(end,t+length)
      voice(osc,osc,bus,t,volume,attack,length,pan,hold)
    }

    function hiss(bus,t,cutoff,volume,length,pan=0) {
      const noise = ctx.createBufferSource(), band = ctx.createBiquadFilter()
      noise.buffer = air
      noise.loop = true
      noise.playbackRate.setValueAtTime(.86 + Math.random()*.28,t)
      if (length>.2) noise.playbackRate.exponentialRampToValueAtTime(.53,t+length)
      band.type = 'bandpass'
      band.frequency.setValueAtTime(cutoff,t)
      band.frequency.exponentialRampToValueAtTime(cutoff*.42,t+length)
      band.Q.value = .72
      noise.connect(band)
      voice(noise,band,bus,t,volume,Math.min(.075,length*.055),length,pan)
    }

    function piano(bus,t,key,volume,pan=0) {
      const f = hz(key)
      tone(bus,t,f,volume,.009,3.8-(key-66)*.05,pan,felt,f*.998)
      // The hammer's slightly sharp upper partial dies away before the string.
      tone(bus,t,f*2.007,volume*.34,.004,.65,pan,hammer,f*2.002)
    }

    function wheels(t,pan,volume) {
      tone(music,t,112,volume,.005,.23,pan,strings,58)
      hiss(music,t,930,volume*1.35,.105,pan)
      hiss(music,t+.165,1370,volume,.085,pan)
    }

    function measure(t) {
      const route = verses[Math.floor(step/2)]
      const notes = song[route[bar%route.length]]
      const beat = step===12 ? .34 : .27
      const length = 12*beat
      const variation = Math.floor(bar/route.length)%3
      const soft = step%2 || step===12
      for (let i=0; i<3; i++) {
        const f = hz(notes[i]), spread = [0,-.52,.52][i]
        tone(music,t,f*(1+spread*.004),i===0 ? .057 : .033,
          .42+i*.18,length+1.12,spread,strings,f*(1-spread*.003),length-.45)
      }
      if (step<12) {
        wheels(t,-.21,soft ? .016 : .024)
        wheels(t+6*beat,.19,soft ? .013 : .019)
      }
      for (let i=3; i<notes.length; i+=2) {
        const pulse = notes[i]
        if (variation===2 && i>3 && pulse%3) continue
        const key = notes[i+1] - (variation===1 ? 12 : 0)
        const volume = (soft ? .073 : .086) * (pulse%3 ? .68 : 1)
        piano(music,t+pulse*beat+(pulse%3 ? .016 : 0),key,volume,(key-66)*.025)
      }
      if (step%2 && bar%2) piano(music,t+10*beat,notes[2]+12,.038,.44)
      bar++
      return length
    }

    // Schedule on the audio clock. A stalled tab never queues catch-up bars.
    let timer, next = ctx.currentTime+.04
    function pause() { clearTimeout(timer) }
    function schedule() {
      pause()
      if (ctx.state!=='running' || document.hidden) return
      const now = ctx.currentTime
      if (next<now) next = now+.04
      if (next-now<.45) next += measure(next)
      timer = setTimeout(schedule,Math.max(100,(next-now-.35)*1000))
    }

    const last = Object.create(null)
    function cue(name) {
      const t = ctx.currentTime+.008
      if (t-last[name] < (name==='click' ? .05 : .24)) return
      last[name] = t
      switch (name) {
        case 'click':
          hiss(out,t,2100,.085,.047)
          tone(out,t,560,.055,.002,.07,0,null,245)
          break
        case 'travel':
          hiss(mix,t,1450,.12,1.9,-.22)
          tone(mix,t+.07,216,.063,.17,1.85,.22,strings,222)
          tone(mix,t+.11,326,.033,.22,1.68,.22,null,331)
          break
        case 'repair':
          for (const offset of [0,.16]) {
            hiss(mix,t+offset,2600,.12,.105)
            tone(mix,t+offset,offset ? 880 : 658,.057,.003,.43)
            tone(mix,t+offset,offset ? 2040 : 1510,.02,.002,.17)
          }
          break
        case 'success':
          piano(mix,t,62,.096)
          piano(mix,t+.095,66,.087)
          piano(mix,t+.22,69,.082)
          break
        case 'loss':
          hiss(mix,t,630,.09,1.1)
          piano(mix,t,64,.082)
          piano(mix,t+.29,62,.086)
          piano(mix,t+.62,59,.098)
          break
        case 'bond':
          piano(mix,t,69,.079,-.42)
          piano(mix,t+.19,74,.078,.42)
          piano(mix,t+.49,66,.068,-.42)
          piano(mix,t+.51,71,.073,.42)
          break
        case 'ending': {
          music.gain.cancelScheduledValues(t)
          music.gain.setTargetAtTime(.15,t,.2)
          music.gain.setTargetAtTime(1,t+4.4,1.5)
          const coda = step===12
            ? [[0,50],[.12,66],[.6,69],[.84,74],[1.92,76],[2.25,69],[3.1,62],[3.15,74]]
            : [[0,47],[.16,66],[.82,62],[1.35,61],[2.25,59],[3.1,54]]
          for (const [at,key] of coda) piano(mix,t+at,key,.09,(key-64)*.022)
          break
        }
      }
    }

    function stop(fade) {
      pause()
      const now = ctx.currentTime
      out.gain.setTargetAtTime(0,now,.006)
      motor.stop(now+fade)
      for (const source of voices) source.stop(now+fade)
      voices.clear()
      function disconnect() {
        echo.disconnect()
        out.disconnect()
      }
      if (fade) setTimeout(disconnect,45)
      else disconnect()
    }
    return { schedule, pause, cue, stop }
  }

  // Some browsers expose the constructor even when audio is unavailable.
  function unavailable() {
    enabled = false
    clearTimeout(sleepTimer)
    if (player) player.pause()
    player = null
    if (ctx) {
      ctx.onstatechange = null
      document.removeEventListener('visibilitychange',sync)
      if (ctx.close && ctx.state!=='closed') ctx.close().catch(()=>{})
      ctx = null
    }
  }

  function sleep() {
    ctx.suspend().then(() => {
      // The tab may have become visible again before suspension completed.
      if (enabled && !document.hidden && ctx.state==='suspended') sync()
    },()=>{})
  }

  function wake() {
    if (!ctx || ctx.state==='closed') return unavailable()
    if (ctx.state!=='running') return
    if (!enabled || document.hidden) return sleep()
    try {
      if (!player) player = play()
      player.schedule()
    } catch {
      unavailable()
    }
  }

  function sync() {
    clearTimeout(sleepTimer)
    if (enabled && !document.hidden) {
      if (ctx.state==='running') wake()
      else ctx.resume().then(wake,unavailable)
    } else if (enabled) {
      // Freeze the audio clock in place, including the rest of the current bar.
      if (player) player.pause()
      sleep()
    } else {
      const fade = !document.hidden && player && ctx.state==='running' ? .035 : 0
      if (player) player.stop(fade)
      player = null
      if (fade) sleepTimer = setTimeout(sleep,50)
      else sleep()
    }
  }

  return {
    setEnabled(on) {
      if (!on && !enabled) return false
      try {
        if (!ctx && !prepare()) return false
        enabled = !!on
        sync()
      } catch {
        unavailable()
      }
      return enabled
    },
    journey(value) {
      const next = Math.max(0,Math.min(12,value|0))
      if (next<step || Math.floor(next/2)!==Math.floor(step/2)) bar = 0
      step = next
    },
    cue(name) {
      if (player && enabled && !document.hidden && ctx.state==='running') player.cue(name)
    }
  }
})()

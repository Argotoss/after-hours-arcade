/* A pocket orchestra for the Bad Patent Office. Everything is made in Web Audio. */
(() => {
  'use strict';

  let audio, master, strings, reed, grain;
  let enabled = false, inRun = false, withMusic = true;
  let band = null, timer, take = 0, step = 0, bell = 0, tap = 0;
  const voices = new Set();
  const last = new Map();
  const audible = () => enabled && audio && audio.state !== 'closed' && !globalThis.document?.hidden;
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);

  function channel(level, destination) {
    const node = audio.createGain();
    node.gain.value = level;
    node.connect(destination);
    return {node, count: 0};
  }

  // Only called by enable(true), inside the gesture that turns sound on.
  function prepare() {
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Context) return;
    try {
      audio = new Context();
      master = channel(.72, audio.destination);
      const wave = partials => audio.createPeriodicWave(
        new Float32Array(partials.length), new Float32Array(partials)
      );
      strings = wave([0, 1, .52, .23, .11, .13, .045, .025]);
      reed = wave([0, 1, .12, .48, .06, .16, .03, .05]);
      // One reusable sliver of noise for the contact of wood, metal and felt.
      grain = audio.createBuffer(1, 512, 32000);
      const samples = grain.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      audio.onstatechange = syncBand;
    } catch {
      audio?.close?.()?.catch(() => {});
      audio = null;
    }
  }

  // Pitch is a frequency or [initial Hz, [seconds, Hz], ...] for a slide.
  function voice(at, wave, pitch, length, level, bus = master, attack = .003) {
    if (voices.size >= 32) return;
    const env = audio.createGain();
    const source = wave === grain ? audio.createBufferSource() : audio.createOscillator();
    if (wave === grain) {
      source.buffer = grain;
      source.playbackRate.value = pitch;
    } else {
      if (typeof wave === 'string') source.type = wave;
      else source.setPeriodicWave(wave);
      if (Array.isArray(pitch)) {
        const [start, ...points] = pitch;
        source.frequency.setValueAtTime(start, at);
        for (const [offset, f] of points) source.frequency.exponentialRampToValueAtTime(f, at + offset);
      } else source.frequency.value = pitch;
    }
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(level, at + attack);
    env.gain.exponentialRampToValueAtTime(level * .24, at + length * .48);
    env.gain.exponentialRampToValueAtTime(.00005, at + length);
    source.connect(env);
    env.connect(bus.node);
    bus.count++;
    voices.add(source);
    source.onended = () => {
      source.disconnect();
      env.disconnect();
      voices.delete(source);
      bus.count--;
      if (!bus.count && bus !== master && bus !== band) bus.node.disconnect();
    };
    source.start(at);
    source.stop(at + length);
  }

  // Two-beat bars. Bass, two offbeat strings, then four swung eighths (0 rests).
  const bars = [
    [36, 64, 69,  0, 76, 79, 81], [43, 64, 67, 79,  0, 72,  0],
    [38, 65, 69, 74,  0, 69, 72], [43, 65, 71, 71, 67,  0,  0],
    [40, 67, 72,  0, 72, 76, 79], [45, 64, 67, 81, 79, 76,  0],
    [38, 66, 72, 74, 69, 72,  0], [43, 65, 71, 71,  0,  0, 67],
    [36, 64, 67,  0, 72, 76, 74], [40, 67, 72, 79,  0, 76,  0],
    [41, 65, 69, 77, 81,  0, 77], [42, 63, 69, 75,  0, 69,  0],
    [43, 64, 72,  0, 76, 79, 84], [45, 64, 69, 81,  0, 76, 72],
    [43, 65, 71, 74, 77, 71,  0], [36, 64, 69, 72,  0,  0,  0]
  ];

  function syncBand() {
    if (!audible() || audio.state !== 'running' || !withMusic || !inRun) {
      if (!band) return;
      clearTimeout(timer);
      // Fade just this take. Its last note disconnects the channel when it ends.
      if (band.count && audible()) band.node.gain.setTargetAtTime(0, audio.currentTime, .006);
      else band.node.disconnect();
      band = null;
      return;
    }
    if (band) return;
    band = channel(.36, master.node);
    let at = audio.currentTime + .075;

    // Queue one swung eighth at a time. Never play a catch-up burst after a stall.
    function tick() {
      const bar = Math.floor(step / 4) % bars.length;
      const [bass, low, high] = bars[bar];
      const beat = step % 4;
      const note = bars[bar][3 + beat];
      at = Math.max(at, audio.currentTime + .008);
      if (beat === 0) {
        const f = hz(bass);
        voice(at, strings, [f * 1.04, [.022, f]], .34, .18, band);
      } else if (beat === 2) {
        voice(at, strings, hz(low), .14, .066, band);
        voice(at + .012, strings, hz(high), .13, .051, band);
      }
      if (note) {
        const wind = bar % 8 === 4 || bar % 8 === 5;
        voice(at, wind ? reed : strings, hz(note), wind ? .29 : .19,
          beat % 2 ? .083 : .106, band, wind ? .025 : .003);
      }
      at += beat % 2 ? .20 : .27;
      step++;
      timer = setTimeout(tick, Math.max(0, (at - audio.currentTime - .075) * 1000));
    }
    tick();
  }

  function syncAudio() {
    if (!audio || audio.state === 'closed') return;
    if (audible()) {
      audio.resume?.()?.catch(() => {});
    } else {
      for (const source of voices) source.stop();
      voices.clear();
      last.clear();
      audio.suspend?.()?.catch(() => {});
    }
    syncBand();
  }

  function knock(at, f, volume) {
    voice(at, grain, .95, .016, volume * .33, master, .0006);
    voice(at, 'sine', [f * 1.4, [.012, f]], .086, volume, master, .001);
    voice(at, 'sine', f * 2.71, .042, volume * .28, master, .001);
  }

  function ding(at, f, volume) {
    voice(at, 'sine', f, .92, volume);
    voice(at, 'sine', f * 2.006, .56, volume * .44);
    voice(at, 'sine', f * 3.82, .18, volume * .19);
  }

  // Multiple parts can be hit on the same physics tick.
  const gaps = {tap: .05, rotate: .035, boing: .09, flip: .07, chime: .07, ring: 0};
  function play(name) {
    if (!audible()) return;
    const t = audio.currentTime + .004;
    if (last.has(name) && t - last.get(name) < (gaps[name] ?? .025)) return;
    switch (name) {
      case 'place':
        knock(t, 265, .22);
        voice(t + .018, strings, 392, .15, .076);
        break;
      case 'select':
        knock(t, 735, .10);
        break;
      case 'rotate':
        knock(t, 935, .085);
        knock(t + .024, 632, .062);
        break;
      case 'remove':
        voice(t, 'triangle', [544, [.105, 161]], .155, .13);
        knock(t + .094, 208, .10);
        break;
      case 'run':
        knock(t, 230, .17);
        voice(t + .024, strings, [295, [.065, 523]], .18, .13);
        break;
      case 'rewind':
        voice(t, reed, [750, [.15, 196]], .21, .085, master, .014);
        knock(t + .136, 316, .14);
        break;
      case 'tap':
        knock(t, [478, 536, 450, 503][tap++ % 4], .105);
        break;
      case 'ring':
        ding(t, hz([79, 84, 88][bell++ % 3]), .145);
        break;
      case 'chime':
        ding(t, hz(76), .088);
        break;
      case 'click':
        knock(t, 845, .18);
        knock(t + .046, 313, .19);
        break;
      case 'boing':
        voice(t, strings, [154, [.044, 532], [.096, 315], [.16, 462], [.26, 381]], .39, .16);
        break;
      case 'flip':
        knock(t, 320, .12);
        voice(t + .009, 'triangle', [278, [.078, 660]], .143, .095);
        break;
      case 'meow':
        voice(t, reed, [386, [.085, 685], [.16, 713], [.36, 395], [.52, 306]], .72, .14, master, .081);
        voice(t + .105, 'sine', [1390, [.055, 1426], [.255, 790], [.415, 612]], .58, .072, master, .038);
        break;
      case 'honk':
        voice(t,reed,[236,[.035,384],[.112,337],[.24,199]],.31,.155,master,.022);
        voice(t+.014,'triangle',[117,[.04,190],[.23,98]],.28,.116,master,.021);
        voice(t+.32,reed,[429,[.058,551],[.135,434]],.18,.08,master,.016);
        break;
      case 'win':
        voice(t, strings, hz(48), .44, .17);
        [72, 76, 79, 84].forEach((n, i) => voice(t + i * .093, strings, hz(n), .32, .134));
        ding(t + .279, hz(84), .085);
        break;
      case 'miss':
        voice(t, reed, hz(62), .18, .11, master, .016);
        voice(t + .14, reed, [247, [.18, 196]], .34, .126, master, .018);
        break;
      case 'done':
        voice(t, strings, hz(67), .18, .105);
        voice(t + .117, strings, hz(60), .29, .13);
        break;
      default: return;
    }
    last.set(name, t);
  }

  globalThis.document?.addEventListener?.('visibilitychange', syncAudio);
  globalThis.Sound = {
    enable(value) {
      enabled = !!value;
      if (enabled && (!audio || audio.state === 'closed')) prepare();
      syncAudio();
    },
    play,
    running(value) {
      if (value && !inRun) {
        take++;
        step = take % 2 ? 0 : 32;
        bell = tap = 0;
        last.clear();
      }
      inRun = !!value;
      syncBand();
    },
    music(value) {
      withMusic = !!value;
      syncBand();
    }
  };
})();

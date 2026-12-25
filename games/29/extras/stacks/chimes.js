(() => {
  // D major pentatonic, one pitch per book.
  const notes = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.26, 739.99];
  const spacing = { pick: .045, swap: .08, walk: .09, cross: .18, gate: .5, finish: 1.2, undo: .08 };
  const next = new Map();
  const voices = new Set();
  let audio, paper, enabled = false;

  function enable(on) {
    if (!on) {
      enabled = false;
      next.clear();
      for (const release of voices) release();
      voices.clear();
      return false;
    }

    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return false;
    try {
      if (!audio || audio.state === "closed") {
        audio = new Context();
        paper = null;
        next.clear();
        voices.clear();
      }
      if (!paper) {
        const noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * .3), audio.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        paper = noise;
      }
      if (audio.state !== "running") {
        const context = audio;
        context.resume().catch(() => {
          if (context === audio && context.state !== "running") enable(false);
        });
      }
      enabled = true;
    } catch {
      enabled = false;
    }
    return enabled;
  }

  function voice(source, time, duration, peak, attack, filter) {
    const envelope = audio.createGain();
    const gain = envelope.gain;
    gain.value = 0;
    gain.setValueAtTime(0, time);
    gain.linearRampToValueAtTime(peak, time + attack);
    gain.exponentialRampToValueAtTime(.00005, time + duration);
    if (filter) source.connect(filter);
    (filter || source).connect(envelope);
    envelope.connect(audio.destination);

    // Muting also cancels notes still waiting to sound.
    function release() {
      const now = audio.currentTime;
      const level = gain.value;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(level, now);
      gain.linearRampToValueAtTime(0, now + .01);
      source.stop(now + .012);
    }
    voices.add(release);
    source.onended = () => {
      voices.delete(release);
      source.disconnect();
      if (filter) filter.disconnect();
      envelope.disconnect();
    };
    source.start(time);
    source.stop(time + duration);
  }

  function tone(time, hz, duration, peak, from = 1) {
    const oscillator = audio.createOscillator();
    oscillator.frequency.setValueAtTime(hz * from, time);
    oscillator.frequency.exponentialRampToValueAtTime(hz, time + duration * .3);
    voice(oscillator, time, duration, peak, .005);
  }

  function chime(time, hz, duration, peak) {
    tone(time, hz, duration, peak);
    // A slightly stretched octave fades first, leaving a round, quiet tail.
    tone(time, hz * 2.006, duration * .42, peak * .19);
  }

  function rustle(time, hz, duration, peak) {
    const source = audio.createBufferSource();
    source.buffer = paper;
    source.playbackRate.value = .93 + Math.random() * .14;
    const band = audio.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.setValueAtTime(hz, time);
    band.frequency.exponentialRampToValueAtTime(hz * .55, time + duration);
    voice(source, time, duration, peak, duration * .14, band);
  }

  function play(event, a = 0, b = 0) {
    if (!enabled || audio.state === "closed" || !(spacing[event] > 0)) return;
    const t = audio.currentTime + .005;
    if (t < (next.get(event) || 0)) return;
    // Busy shelves can drop a tap, but the last chord should always land.
    if (voices.size >= 32 && event !== "finish") return;
    next.set(event, t + spacing[event]);
    const first = notes[a] || notes[0];
    const second = notes[b] || notes[0];
    switch (event) {
      case "pick":
        rustle(t, 2350, .09, .033);
        tone(t + .008, first, .22, .04, .94);
        break;
      case "swap":
        tone(t, first, .085, .042, 1.45);
        rustle(t + .008, 1750, .16, .061);
        tone(t + .086, second / 2, .14, .06, 1.55);
        rustle(t + .088, 2850, .052, .044);
        break;
      case "walk":
        rustle(t, 720, .18, .054);
        tone(t + .012, 116 + Math.random() * 10, .16, .054, 1.3);
        break;
      case "cross":
        chime(t, first, .72, .052);
        chime(t + .17, second, .84, .048);
        break;
      case "gate":
        rustle(t, 620, .24, .074);
        tone(t + .018, notes[0] / 2, .55, .058, .74);
        chime(t + .115, notes[3], .8, .042);
        chime(t + .23, notes[5], .91, .038);
        break;
      case "finish":
        tone(t, notes[0] / 2, 1.45, .055);
        [0, 2, 3, 6, 5].forEach((book, i) => {
          chime(t + i * .115, notes[book], 1.2, .043 - i * .002);
        });
        break;
      case "undo":
        tone(t, first, .15, .036);
        tone(t + .065, first / 2, .27, .04);
        break;
    }
  }

  window.StackChimes = { enable, play };
})();

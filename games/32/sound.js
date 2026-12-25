(() => {
  'use strict';

  // Duration, peak level, minimum spacing between repeated contacts (seconds).
  const sounds = {
    cue:     [0.20, 0.54, 0.035],
    hit:     [0.12, 0.46, 0.009],
    rail:    [0.19, 0.40, 0.018],
    ghost:   [0.73, 0.29, 0.040],
    pocket:  [0.69, 0.48, 0.028],
    scratch: [0.74, 0.36, 0.080],
    clear:   [0.84, 0.30, 0.100],
    win:     [1.36, 0.34, 0.150],
    fail:    [0.94, 0.30, 0.150],
    reset:   [0.34, 0.21, 0.050],
    click:   [0.08, 0.16, 0.025]
  };

  let context, bus;
  let muted = false;
  const samples = new Map();
  const lastPlayed = new Map();
  const voices = new Set();

  // Render each sound once. Even a rolled chord only needs one live source.
  function render(name) {
    const [duration, peak] = sounds[name];
    const rate = Math.min(48000, context.sampleRate);
    const length = Math.ceil(duration * rate);
    const mix = new Float32Array(length);
    const tau = 2 * Math.PI;

    // A damped resonance with a brief pitch bend as the impact releases.
    function tone(at, hz, level, decay, bend = 0, attack = 0.00035) {
      const start = Math.round(at * rate);
      const end = Math.min(length, start + Math.ceil(6 * decay * rate));
      const fall = Math.exp(-1 / (rate * decay));
      const rise = Math.exp(-1 / (rate * attack));
      const release = Math.exp(-1 / (rate * 0.018));
      let phase = 0, edge = 1;
      for (let i = start; i < end; i++) {
        mix[i] += level * (1 - edge) * Math.sin(phase);
        phase += tau * (hz + bend) / rate;
        bend *= release;
        level *= fall;
        edge *= rise;
      }
    }

    // A short band of filtered noise gives the tip, felt and leather texture.
    function brush(at, level, decay, low, high) {
      const start = Math.round(at * rate);
      const end = Math.min(length, start + Math.ceil(6 * decay * rate));
      const slow = 1 - Math.exp(-tau * low / rate);
      const fast = 1 - Math.exp(-tau * high / rate);
      const fall = Math.exp(-1 / (rate * decay));
      let a = 0, b = 0;
      for (let i = start; i < end; i++) {
        const noise = Math.random() * 2 - 1;
        a += fast * (noise - a);
        b += slow * (noise - b);
        mix[i] += level * (a - b);
        level *= fall;
      }
    }

    // Soft mallet, slightly stretched overtones and a slowly beating unison.
    function bell(at, hz, level, decay = 0.11) {
      tone(at, hz, level, decay, 0, 0.004);
      tone(at, hz * 1.004, level * 0.22, decay * 1.2, 0, 0.009);
      tone(at, hz * 2.011, level * 0.26, decay * 0.53, 0, 0.002);
      tone(at, hz * 3.97, level * 0.08, 0.023);
    }

    function drop() {
      brush(0, 0.85, 0.008, 380, 4200);
      tone(0, 112, 0.82, 0.033, 155);
      tone(0.036, 171, 0.45, 0.024, 48);
      brush(0.036, 0.65, 0.012, 170, 1700);
      tone(0.079, 91, 0.38, 0.036, 24);
    }

    switch (name) {
      case 'cue':
        brush(0, 1.15, 0.0028, 960, 9200);
        tone(0, 2650, 0.55, 0.0032, 125);
        tone(0, 1160, 0.46, 0.006);
        tone(0.001, 415, 0.68, 0.014, 42);
        tone(0.003, 192, 0.32, 0.024, 22);
        brush(0.005, 0.33, 0.017, 260, 2100);
        break;
      case 'hit':
        brush(0, 0.93, 0.0015, 1700, 11200);
        tone(0, 3380, 0.53, 0.0028, 95, 0.00009);
        tone(0, 2010, 0.76, 0.0044, 65, 0.00012);
        tone(0.0004, 963, 0.47, 0.0075, 38);
        tone(0.001, 498, 0.19, 0.009);
        break;
      case 'rail':
        brush(0, 0.91, 0.006, 250, 2950);
        tone(0, 529, 0.25, 0.007, 57);
        tone(0, 235, 0.53, 0.014, 67);
        tone(0.002, 134, 0.63, 0.024, 33);
        break;
      case 'ghost':
        brush(0, 0.49, 0.038, 1600, 6500);
        tone(0, 880, 0.42, 0.083, -184, 0.007);
        bell(0.003, 1318.51, 0.49, 0.095);
        bell(0.044, 1760, 0.25, 0.089);
        break;
      case 'pocket':
        drop();
        bell(0.045, 587.33, 0.36, 0.095);
        bell(0.103, 880, 0.23, 0.081);
        tone(0.118, 1760, 0.07, 0.058, -270, 0.014);
        break;
      case 'scratch':
        drop();
        bell(0.042, 392, 0.43);
        tone(0.095, 196, 0.49, 0.108, 136, 0.008);
        bell(0.19, 185, 0.32, 0.083);
        break;
      case 'clear':
        bell(0, 440, 0.63);
        bell(0.073, 659.26, 0.51);
        bell(0.155, 880, 0.40, 0.13);
        break;
      case 'win':
        tone(0, 146.83, 0.45, 0.24, 0, 0.013);
        bell(0, 293.66, 0.55, 0.17);
        bell(0.063, 369.99, 0.51, 0.17);
        bell(0.122, 440, 0.47, 0.17);
        bell(0.184, 493.88, 0.44, 0.17);
        bell(0.268, 659.26, 0.40, 0.17);
        bell(0.417, 587.33, 0.36, 0.17);
        bell(0.425, 1174.66, 0.13, 0.16);
        break;
      case 'fail':
        bell(0, 349.23, 0.42);
        bell(0.105, 329.63, 0.35);
        bell(0.24, 220, 0.39, 0.14);
        tone(0.24, 146.83, 0.41, 0.125, 0, 0.012);
        break;
      case 'reset':
        brush(0, 0.64, 0.022, 400, 3200);
        bell(0, 293.66, 0.53, 0.048);
        bell(0.05, 440, 0.35, 0.045);
        break;
      case 'click':
        brush(0, 0.54, 0.002, 900, 5900);
        tone(0, 1240, 0.45, 0.0035);
        tone(0, 620, 0.61, 0.009, 48);
        break;
    }

    // Two quiet, dark reflections per ear. Keep the impact centered and dry.
    const buffer = context.createBuffer(2, length, rate);
    const ringing = duration > 0.3;
    let maximum = 0;
    for (let ear = 0; ear < 2; ear++) {
      const out = buffer.getChannelData(ear);
      const near = Math.round(rate * (ear ? 0.017 : 0.011));
      const far = Math.round(rate * (ear ? 0.047 : 0.061));
      let room = 0;
      for (let i = 0; i < length; i++) {
        const early = i >= near ? mix[i - near] * 0.085 : 0;
        const late = ringing && i >= far ? mix[i - far] * 0.12 : 0;
        room += 0.32 * (early + late - room);
        out[i] = (mix[i] + room) * Math.min(1, (length - i) / (rate * 0.018));
        maximum = Math.max(maximum, Math.abs(out[i]));
      }
    }
    return { buffer, gain: peak / (maximum || 1) };
  }

  function unlock() {
    try {
      if (!context || context.state === 'closed') {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) return;
        context = new Audio();
        voices.clear();
        samples.clear();
        lastPlayed.clear();
        // Leave headroom for a break shot, then softly limit the summed signal.
        bus = context.createGain();
        bus.gain.value = 1 / 8;
        const limiter = context.createWaveShaper();
        const curve = new Float32Array(4097);
        for (let i = 0; i < curve.length; i++) {
          curve[i] = 0.94 * Math.tanh((i / 2048 - 1) * 8 / 0.94);
        }
        limiter.curve = curve;
        bus.connect(limiter);
        limiter.connect(context.destination);
      }
      if (context.state !== 'running' && context.resume) {
        const pending = context.resume();
        if (pending) pending.catch(() => {});
      }
    } catch {
      bus = null;
    }
  }

  function fade(voice) {
    voices.delete(voice);
    const now = context.currentTime;
    voice.gain.gain.setTargetAtTime(0, now, 0.002);
    voice.source.stop(now + 0.012);
  }

  function mute(value) {
    muted = !!value;
    if (muted) {
      voices.forEach(fade);
      lastPlayed.clear();
    }
  }

  function play(name, intensity = 1) {
    if (muted || !bus || context.state === 'closed' ||
        !Object.prototype.hasOwnProperty.call(sounds, name)) return;
    const strength = Math.min(1, intensity);
    if (!(strength > 0)) return;
    try {
      const now = context.currentTime;
      const previous = lastPlayed.get(name);
      if (previous !== undefined && now - previous < sounds[name][2]) return;
      if (!samples.has(name)) samples.set(name, render(name));
      const sample = samples.get(name);
      const contact = name === 'hit' || name === 'cue' || name === 'rail';
      const result = name === 'win' || name === 'fail' || name === 'clear';
      if (name === 'reset') {
        voices.forEach(fade);
        lastPlayed.clear();
      } else if (result) {
        // Keep the final ball drop audible underneath the closing chord.
        voices.forEach(voice => { if (voice.result) fade(voice); });
      }
      if (voices.size >= 12) {
        const oldest = Array.from(voices);
        fade(oldest.find(voice => voice.contact) || oldest[0]);
      }

      const source = context.createBufferSource();
      const gain = context.createGain();
      source.buffer = sample.buffer;
      gain.gain.value = sample.gain * Math.pow(strength, 0.65);
      if (contact) {
        source.playbackRate.value = 0.92 + strength * 0.08 + (Math.random() - 0.5) * 0.105;
        const felt = context.createBiquadFilter();
        felt.type = 'lowpass';
        felt.frequency.value = Math.min(context.sampleRate * 0.45, 1700 + 10500 * strength);
        felt.Q.value = -3;
        source.connect(felt);
        felt.connect(gain);
      } else {
        source.connect(gain);
      }
      gain.connect(bus);
      const voice = { source, gain, contact, result };
      source.onended = () => {
        voices.delete(voice);
        source.disconnect();
        gain.disconnect();
      };
      source.start();
      lastPlayed.set(name, now);
      voices.add(voice);
    } catch {
      // Audio may be interrupted or unavailable. The table stays playable.
    }
  }

  window.BackspinAudio = { unlock, mute, play };
})();

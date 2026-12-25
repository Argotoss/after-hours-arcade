// SECONDHAND · All times below are seconds on the audio clock.
(() => {
  'use strict';

  let ctx, master, grain, keys, horn;
  let enabled = false;
  let request = 0;
  const playing = new Set();
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);

  // Only enable(true), called from a user gesture, may open the audio device.
  function prepare() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    if (ctx && ctx.state !== 'closed') return true;
    ctx = new Audio();
    ctx.onstatechange = () => {
      if (ctx.state === 'interrupted') stop();
      else rest();
    };
    master = ctx.createDynamicsCompressor();
    master.threshold.value = -12;
    master.knee.value = 9;
    master.ratio.value = 8;
    master.attack.value = 0.003;
    master.release.value = 0.14;
    const volume = ctx.createGain();
    volume.gain.value = 0.56;
    master.connect(volume).connect(ctx.destination);

    grain = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 2.3), ctx.sampleRate);
    const data = grain.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const wave = partials => ctx.createPeriodicWave(
      new Float32Array(partials.length), new Float32Array(partials));
    keys = wave([0, 1, 0.27, 0.11, 0.05, 0.03, 0.015]);
    horn = wave([0, 0.71, 1, 0.49, 0.38, 0.22, 0.13, 0.15, 0.07, 0.04, 0.03]);
    return true;
  }

  function rest() {
    if (!playing.size && (!enabled || document.hidden) && ctx?.state === 'running') {
      ctx.suspend().catch(() => {});
    }
  }

  function enable(on) {
    enabled = Boolean(on);
    if (!enabled) {
      stop();
      return false;
    }
    try {
      enabled = prepare();
      if (enabled && !document.hidden && ctx.state !== 'running') {
        ctx.resume().catch(() => {});
      }
    } catch {
      enabled = false;
    }
    return enabled;
  }

  // Each cue has one fader, including its room reflections and modulation.
  // Stopping a cue also cancels every source with a future start time.
  class Sound {
    constructor() {
      this.start = ctx.currentTime + 0.012;
      this.sources = new Map();
      this.output = ctx.createGain();
      this.output.connect(master);
      playing.add(this);
    }

    schedule(source, at, length, offset) {
      const start = this.start + at;
      this.sources.set(source, start);
      source.onended = () => {
        this.release(source);
        rest();
      };
      if (offset === undefined) source.start(start);
      else source.start(start, offset);
      source.stop(start + length);
    }

    release(source) {
      source.onended = null;
      source.disconnect();
      this.sources.delete(source);
      if (!this.sources.size) {
        this.output.disconnect();
        playing.delete(this);
      }
    }

    cut() {
      const now = ctx.currentTime;
      // A backgrounded tab can freeze its audio clock before a fade ends.
      const immediate = document.hidden || ctx.state !== 'running';
      if (this.fading && !immediate) return;
      this.fading = true;
      this.output.gain.setTargetAtTime(0, now, 0.003);
      for (const [source, start] of this.sources) {
        if (immediate || start >= now) {
          source.stop(now);
          this.release(source);
        } else source.stop(now + 0.018);
      }
    }

    envelope(at, length, level, attack, to, held = false) {
      const gain = ctx.createGain();
      const t = this.start + at;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(level, t + attack);
      if (held) gain.gain.setValueAtTime(level, t + length - 0.26);
      gain.gain.exponentialRampToValueAtTime(level * 0.012, t + length - 0.003);
      gain.gain.linearRampToValueAtTime(0, t + length);
      gain.connect(to);
      return gain;
    }

    tone(at, pitch, length, level, { attack = 0.002, to = this.output,
      slide, wave, drift, held } = {}) {
      const note = ctx.createOscillator();
      if (wave) note.setPeriodicWave(wave);
      note.frequency.setValueAtTime(pitch, this.start + at);
      if (slide) note.frequency.exponentialRampToValueAtTime(slide, this.start + at + length);
      if (drift) drift.connect(note.detune);
      note.connect(this.envelope(at, length, level, attack, to, held));
      this.schedule(note, at, length);
    }

    noise(at, center, length, level, { attack = 0.002, q = 0.8, held, slide } = {}) {
      const source = ctx.createBufferSource();
      source.buffer = grain;
      source.loop = length > grain.duration - 1;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = q;
      filter.frequency.setValueAtTime(center, this.start + at);
      if (slide) filter.frequency.exponentialRampToValueAtTime(slide, this.start + at + length);
      source.connect(filter).connect(this.envelope(at, length, level, attack, this.output, held));
      this.schedule(source, at, length, Math.random());
    }

    // A little of the opposite wall, with no feedback path.
    room(pan, cutoff) {
      const input = ctx.createBiquadFilter();
      input.type = 'lowpass';
      input.frequency.value = cutoff;
      input.Q.value = -3;
      const route = (source, side) => {
        if (ctx.createStereoPanner) {
          const position = ctx.createStereoPanner();
          position.pan.value = side;
          source.connect(position).connect(this.output);
        } else source.connect(this.output);
      };
      route(input, pan);
      const delay = ctx.createDelay(0.1);
      delay.delayTime.value = 0.058;
      const reflection = ctx.createGain();
      reflection.gain.value = 0.12;
      input.connect(delay).connect(reflection);
      route(reflection, -pan);
      return input;
    }
  }

  function stop() {
    ++request;
    for (const sound of playing) sound.cut();
    rest();
  }

  // The tool touches the surface, then the case resonates underneath it.
  function tap(s, at, pitch, level) {
    s.noise(at, pitch * 4.3, 0.031, level * 1.35);
    s.tone(at, pitch, 0.069, level, { slide: pitch * 0.8 });
    s.tone(at + 0.003, pitch * 2.74, 0.042, level * 0.42);
  }

  function tine(s, at, midi, level, length, to) {
    const f = hz(midi);
    s.tone(at, f, length, level, { attack: 0.004, to });
    s.tone(at, f * 2.008, length * 0.46, level * 0.22, { to });
    s.tone(at, f * 4.16, 0.115, level * 0.105, { to });
  }

  function watch(s) {
    const brass = s.room(0.1, 5400);
    for (let i = 0; i < 21; i++) {
      const at = i * 0.2 + (i % 2 ? 0.008 : 0);
      const level = (i % 2 ? 0.059 : 0.073) * Math.min(1, (21 - i) / 5);
      tap(s, at, i % 2 ? 744 : 975, level);
      s.tone(at, 286, 0.084, level * 0.67);
    }
    tine(s, 1.88, 81, 0.08, 1.62, brass);
    tine(s, 2.28, 86, 0.074, 2.05, brass);
  }

  // Seven bars of piano in 6/8. The ferry answers in the eighth.
  // [bar length, broken chord, [eighth-note position, MIDI pitch] pairs]
  const song = [
    [1.40, [50, 57, 62], [[0, 66], [2, 69], [3, 74], [5, 69]]],
    [1.41, [49, 57, 64], [[0, 73], [2, 71], [3, 69], [5, 64]]],
    [1.40, [47, 54, 62], [[0, 66], [2, 69], [3, 74], [4.5, 73]]],
    [1.51, [43, 55, 62], [[0, 71], [3, 69], [4, 67]]],
    [1.40, [42, 57, 62], [[0, 66], [2, 69], [3, 76], [4.5, 74]]],
    [1.42, [40, 55, 59], [[0, 71], [3, 67], [5, 64]]],
    [1.57, [45, 52, 55], [[0, 62], [1, 64], [2, 61], [3, 62]]]
  ];

  function ferry(s, at, drift) {
    // One low D, with a second, quieter arrival across the water.
    const to = s.room(-0.15, 1600);
    const f = hz(38);
    const air = { to, drift, attack: 0.12, held: true, wave: horn };
    s.tone(at, f, 1.23, 0.166, { ...air, slide: f * 0.994 });
    s.tone(at + 0.028, f * 2.008, 1.16, 0.047, { ...air, wave: null });
    s.noise(at, 560, 1.19, 0.034, { attack: 0.14, held: true });
    s.tone(at + 0.212, f, 1.31, 0.043, air);
  }

  function tapeTransport(s, from) {
    tap(s, 0, 319, 0.137);
    tap(s, 0.064, 542, 0.074);
    s.noise(0.09, 4900, 11.84 - from, 0.012, { attack: 0.13, held: true });
    s.tone(0.1, 89, 11.78 - from, 0.006, { attack: 0.22, held: true });
    // Both registers drift together, as they would on the same capstan.
    const drift = ctx.createGain();
    for (const [speed, cents] of [[0.59, 5.2], [5.1, 1.25]]) {
      const motor = ctx.createOscillator();
      motor.frequency.value = speed;
      const depth = ctx.createGain();
      depth.gain.value = cents;
      motor.connect(depth).connect(drift);
      s.schedule(motor, 0, 12 - from);
    }
    tap(s, 11.91 - from, 275, 0.069);
    return drift;
  }

  function miniature(s, box, from = 0) {
    const melody = s.room(0.16, box ? 8100 : 3750);
    const backing = s.room(-0.2, box ? 6300 : 2450);
    const drift = box ? null : tapeTransport(s, from);
    if (box) {
      for (let i = 0; i < 4; i++) tap(s, i * 0.055, 465 + i * 57, 0.048);
      s.noise(0.16, 1240, 11.58, 0.009, { attack: 0.16, held: true });
    }

    let bar = 0.29 - from;
    const answer = song.reduce((time, [span]) => time + span, bar);
    function play(at, midi, level, front = false) {
      if (at < 0.01) return;
      const to = front ? melody : backing;
      const release = at < answer ? answer - 0.25 : 12;
      const length = Math.min(release - at, front ? 1.72 : 1.39);
      if (box) {
        s.noise(at - 0.008, 2700, 0.026, level * 0.37);
        tine(s, at, midi + 12, level * 0.78, length, to);
      } else {
        const f = hz(midi);
        s.noise(at - 0.004, 1540, 0.045, level * 0.17);
        s.tone(at, f, length, level, { wave: keys, attack: 0.015, to, drift });
        s.tone(at, f * 2.003, 0.31, level * 0.18, { attack: 0.006, to, drift });
      }
    }

    song.forEach(([span, [bass, middle, high], notes], i) => {
      const beat = span / 6;
      const last = i === song.length - 1;
      play(bar, bass, 0.115);
      play(bar + beat * (box ? 1.5 : 1.07), middle, 0.068);
      if (last) {
        play(bar + beat * 2, high, 0.06);
        play(bar + beat * 3, 38, 0.105);
        play(bar + beat * 3 + 0.046, 57, 0.056);
        play(bar + beat * 3 + 0.09, 66, 0.062);
      } else {
        play(bar + beat * (box ? 3.08 : 2.94), high, 0.065);
        if (box) play(bar + beat * 4.5, i % 2 ? middle : high, 0.038);
        else play(bar + beat * 4.12, middle, 0.044);
      }
      for (const [step, pitch] of notes) {
        const touch = step === 0 ? 0.16 : step === 3 ? 0.147 : 0.12;
        const delay = box ? 0.009 : 0.016 + 0.013 * Math.sin(i * 3 + step);
        play(bar + beat * step + delay, pitch, touch, true);
      }
      bar += span;
    });
    if (box) {
      // Leave the downbeat open for the nod, then two last pins.
      play(answer + 0.52, 69, 0.07);
      play(answer + 0.785, 74, 0.092, true);
    } else ferry(s, answer, drift);
  }

  function coda(s) {
    const deck = s.room(0.13, 4200);
    const pulse = 0.218;
    for (const [step, pitch] of song[0][2]) {
      tine(s, step * pulse, pitch + 12, 0.098, 1.35, deck);
    }
    tine(s, 6 * pulse, 85, 0.082, 1.36, deck);
    tine(s, 8 * pulse, 83, 0.078, 1.12, deck);
    tine(s, 9 * pulse, 81, 0.075, 1.08, deck);
    const answer = 12 * pulse;
    ferry(s, answer);
    for (const t of [0.19, 0.27, 0.31, 0.72]) tap(s, answer + t, 1550, 0.017);
  }

  function perform(name, job, index, offset) {
    const s = new Sound();
    const pitch = [812, 407, 318][job] * (1 + index * 0.043);
    const note = [74, 78, 81][index];
    switch (name) {
      case 'screw':
      case 'fasten': {
        const tight = name === 'fasten';
        s.noise(0, tight ? 1600 : 3400, 0.24, 0.106,
          { attack: 0.027, q: 2, slide: tight ? 3900 : 1240 });
        for (let i = 0; i < 3; i++) tap(s, i * 0.054, pitch * (1 + i * 0.13), 0.046);
        tap(s, 0.171, tight ? pitch * 0.62 : pitch * 1.6, tight ? 0.128 : 0.061);
        break;
      }
      case 'lift':
        tap(s, 0, pitch, 0.104);
        s.noise(0.032, 640, 0.41, 0.108, { attack: 0.074, slide: 2570 });
        s.tone(0.056, pitch / 2, 0.23, 0.047, { attack: 0.041, slide: pitch * 0.72 });
        break;
      case 'inspect':
        s.noise(0, 2300, 0.24, 0.059, { attack: 0.047 });
        if (job === 2 && index === 1) {
          [74, 76, 78, 79, 81].forEach((midi, i) => tine(s, 0.065 * i, midi, 0.047, 0.46));
        } else tine(s, 0.068, 78, 0.055, 0.54);
        break;
      case 'error':
        s.noise(0, 1200, 0.18, 0.092, { slide: 450 });
        tap(s, 0, 218, 0.102);
        tap(s, 0.106, 154, 0.121);
        break;
      case 'pickup':
        tap(s, 0, pitch * 1.24, 0.084);
        s.noise(0.01, 2100, 0.123, 0.061, { slide: 4510 });
        break;
      case 'place':
        tap(s, 0, pitch * 0.65, 0.125);
        tap(s, 0.036, pitch * 1.67, 0.049);
        tine(s, 0.049, note, 0.072, 0.64);
        break;
      case 'turn':
        s.noise(0, 940, 0.164, 0.089, { attack: 0.026, slide: 2400 });
        tap(s, 0.017, pitch, 0.045);
        tap(s, 0.082, pitch * 1.17, 0.081);
        if (job === 2) tine(s, 0.083, note, 0.043, 0.38);
        break;
      case 'close':
        s.noise(0, 1700, 0.19, 0.114, { attack: 0.033, slide: 540 });
        tap(s, 0.086, pitch * 0.44, 0.149);
        tap(s, 0.136, pitch, 0.082);
        s.tone(0.086, 145, 0.26, 0.087, { slide: 104 });
        break;
      case 'horn': ferry(s, 0.02); break;
      case 'test':
        if (job === 0) watch(s);
        else miniature(s, job === 2, job === 1 ? offset : 0);
        break;
      case 'return':
        s.noise(0, 1760, 0.46, 0.105, { attack: 0.11, slide: 710 });
        tap(s, 0.23, 192, 0.121);
        tine(s, 0.27, 78, 0.082, 0.77);
        tine(s, 0.41, 81, 0.074, 1.04);
        break;
      case 'end':
        coda(s);
        break;
      case 'hint':
        tine(s, 0, 76, 0.056, 0.52);
        tine(s, 0.104, 81, 0.053, 0.73);
        break;
    }
  }

  const names = new Set(['screw', 'lift', 'inspect', 'error', 'pickup', 'place',
    'turn', 'close', 'fasten', 'test', 'return', 'end', 'hint', 'horn']);

  function cue(name, job = 0, index = 0, offset = 0) {
    offset = Math.max(0, Math.min(10.36, offset));
    if (!enabled || !ctx || document.hidden || !names.has(name)) return;
    if (name === 'test' || name === 'return' || name === 'end') stop();
    else if (playing.size >= 8) return;
    job = job === 1 || job === 2 ? job : 0;
    index = index === 1 || index === 2 ? index : 0;
    const id = ++request;
    if (ctx.state === 'running') perform(name, job, index, offset);
    else if (ctx.state !== 'closed') {
      // Only the latest interaction can survive an interrupted audio device.
      ctx.resume().then(() => {
        if (id === request && enabled && !document.hidden && ctx.state === 'running') {
          perform(name, job, index, offset);
        }
      }).catch(() => {});
    }
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide', stop);
  window.shopAudio = { enable, cue, stop };
})();

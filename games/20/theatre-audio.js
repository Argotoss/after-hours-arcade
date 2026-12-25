// SECONDHAND · Starling. All the movement's timing is on the audio clock.
(() => {
  'use strict';

  let ctx, output, grain, tooth, escapement, wood, steel, piano, reed;
  let enabled = false, held = false, sleeping = false, generation = 0;
  const playing = new Set();
  const hz = midi => 440 * 2 ** ((midi - 69) / 12);
  const pulse = blue => blue ? 0.218 : 0.26;

  // A single short impact and a two-stroke loop serve the whole mechanism.
  // Even a full performance only needs one source for the train of gears.
  function makeMovement() {
    const rate = ctx.sampleRate;
    grain = ctx.createBuffer(1, rate, rate);
    const noise = grain.getChannelData(0);
    for (let i = 0; i < noise.length; i++) noise[i] = Math.random() * 2 - 1;
    tooth = ctx.createBuffer(1, Math.ceil(rate * 0.1), rate);
    const hit = tooth.getChannelData(0);
    for (let i = 0; i < hit.length; i++) {
      const t = i / rate, phase = 2 * Math.PI * 600 * t;
      hit[i] = 0.57 * Math.sin(phase) * Math.exp(-56 * t) +
        0.32 * Math.sin(phase * 2.74) * Math.exp(-112 * t) +
        0.49 * noise[i] * Math.exp(-340 * t);
    }
    escapement = ctx.createBuffer(1, Math.round(rate * 0.5), rate);
    const loop = escapement.getChannelData(0);
    for (const [at, speed, weight] of [[0, 1.48, 1], [0.031, 0.55, 0.4],
      [0.257, 1.12, 0.8], [0.288, 0.55, 0.28]]) {
      const start = Math.round(at * rate);
      for (let i = 0; i * speed < hit.length; i++) {
        loop[start + i] += weight * hit[Math.floor(i * speed)];
      }
    }
  }

  function rest() {
    if (!playing.size && (!enabled || document.hidden) && ctx?.state === 'running') {
      ctx.suspend().catch(() => {});
    }
  }

  // Only enable(true), inside a user gesture, may open an audio device.
  function enable(on) {
    enabled = Boolean(on);
    if (!enabled) {
      stop();
      return false;
    }
    try {
      if (!ctx || ctx.state === 'closed') {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) {
          enabled = false;
          return false;
        }
        ctx = new Audio();
        output = ctx.createGain();
        output.gain.value = 0.48;
        output.connect(ctx.destination);
        makeMovement();
        const wave = partials => ctx.createPeriodicWave(
          new Float32Array(partials.length), new Float32Array(partials));
        wood = wave([0, 1, 0.31, 0.12, 0.045]);
        steel = wave([0, 1, 0.14, 0.04, 0.18, 0.03, 0.025]);
        piano = wave([0, 1, 0.27, 0.11, 0.05, 0.03, 0.015]);
        reed = wave([0, 0.76, 1, 0.46, 0.31, 0.2, 0.12, 0.09, 0.05]);
        ctx.onstatechange = () => {
          if (ctx.state === 'interrupted' || ctx.state === 'closed') stop();
          else rest();
        };
      }
      if (!document.hidden && ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch {
      enabled = false;
    }
    return enabled;
  }

  class Passage {
    constructor() {
      this.start = ctx.currentTime + 0.014;
      this.sources = new Map();
      this.bus = ctx.createGain();
      this.bus.connect(output);
      this.sides = new Map([[0, this.bus]]);
    }

    side(direction) {
      if (!ctx.createStereoPanner) return this.bus;
      if (!this.sides.has(direction)) {
        const pan = ctx.createStereoPanner();
        pan.pan.value = direction * 0.28;
        pan.connect(this.bus);
        this.sides.set(direction, pan);
      }
      return this.sides.get(direction);
    }

    play(source, at, length, level, { attack = 0.003, hold = 0, side = 0, filter } = {}) {
      const t = this.start + at, end = t + length;
      const env = ctx.createGain();
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(level, t + attack);
      if (hold) env.gain.setValueAtTime(level, t + length * hold);
      env.gain.exponentialRampToValueAtTime(level * 0.008, end - 0.003);
      env.gain.linearRampToValueAtTime(0, end);
      if (filter) source.connect(filter).connect(env);
      else source.connect(env);
      env.connect(this.side(side));
      playing.add(this);
      this.sources.set(source, t);
      source.onended = () => {
        this.release(source);
        rest();
      };
      source.start(t);
      source.stop(end);
    }

    release(source) {
      source.onended = null;
      source.disconnect();
      this.sources.delete(source);
      if (!this.sources.size) {
        for (const node of this.sides.values()) node.disconnect();
        playing.delete(this);
      }
    }

    cut() {
      const now = ctx.currentTime;
      const immediate = document.hidden || ctx.state !== 'running';
      if (this.fading && !immediate) return;
      this.fading = true;
      this.bus.gain.setTargetAtTime(0, now, 0.003);
      for (const [source, start] of this.sources) {
        // A tab may freeze before onended runs. Unplug silent voices now.
        if (immediate || start >= now) {
          source.stop(now);
          this.release(source);
        } else source.stop(now + 0.016);
      }
    }

    tone(at, pitch, length, level, { wave, slide, ...shape } = {}) {
      const note = ctx.createOscillator();
      if (wave) note.setPeriodicWave(wave);
      note.frequency.setValueAtTime(pitch, this.start + at);
      if (slide) note.frequency.exponentialRampToValueAtTime(slide, this.start + at + length);
      this.play(note, at, length, level, shape);
    }

    brush(at, from, to, length, level, shape = {}) {
      const air = ctx.createBufferSource();
      air.buffer = grain;
      air.loop = length > grain.duration;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 0.85;
      filter.frequency.setValueAtTime(from, this.start + at);
      filter.frequency.exponentialRampToValueAtTime(to, this.start + at + length);
      this.play(air, at, length, level, { attack: 0.016, ...shape, filter });
    }

    click(at, pitch, level, side = 0) {
      const tap = ctx.createBufferSource();
      tap.buffer = tooth;
      tap.playbackRate.value = pitch / 600;
      this.play(tap, at, tooth.duration * 600 / pitch, level, { attack: 0.0006, hold: 0.6, side });
    }

    clock(at, blue, beats, level, side = -1) {
      const train = ctx.createBufferSource();
      train.buffer = escapement;
      train.loop = true;
      train.playbackRate.value = 0.25 / pulse(blue);
      this.play(train, at, beats * pulse(blue), level, { attack: 0.001, hold: 0.86, side });
    }

    pin(at, midi, level, length, side = 1) {
      const f = hz(midi);
      this.tone(at, f, length, level, { attack: 0.004, side });
      this.tone(at, f * 2.008, length * 0.46, level * 0.22, { side });
      this.tone(at, f * 4.16, 0.115, level * 0.105, { side });
    }
  }

  function stop() {
    held = sleeping = false;
    ++generation;
    for (const passage of playing) passage.cut();
    rest();
  }

  // The diorama can stay on screen indefinitely. Freeze the same audio clock
  // as its gears, including any notes already scheduled beyond the current bar.
  function hold(value) {
    if (!enabled || !ctx || document.hidden || ctx.state === 'closed') return false;
    if (value) {
      held = true;
      ctx.suspend().catch(stop);
      return true;
    }
    if (!held) return false;
    held = false;
    ctx.resume().catch(stop);
    return true;
  }

  function ferry(s, at) {
    const f = hz(38);
    const breath = { attack: 0.14, hold: 0.68, wave: reed, slide: f * 0.994 };
    s.tone(at, f, 1.37, 0.128, { ...breath, side: -1 });
    s.tone(at + 0.03, f * 2.008, 1.25, 0.04, { attack: 0.16, hold: 0.66 });
    s.brush(at, 670, 420, 1.31, 0.033, { attack: 0.16, hold: 0.54 });
    s.tone(at + 0.27, f, 1.49, 0.033, { ...breath, side: 1 });
  }

  function trial(s, blue, north) {
    const beat = pulse(blue);
    s.click(0, 316, 0.15);
    s.clock(0.09, blue, 12, 0.094);
    for (let i = 0; i < 3; i++) {
      const at = 0.09 + (i * 3 + 2) * beat;
      s.click(at, 430 + i * 95, 0.103, i - 1);
      s.tone(at + 0.02, hz([62, 69, north ? 76 : 74][i]), 0.53, 0.047,
        { wave: blue ? steel : wood, side: i - 1 });
    }
    s.click(0.09 + 12 * beat, 284, 0.123);
    s.pin(0.11 + 12 * beat, north ? 83 : 81, 0.046, 0.68);
  }

  // Starling, in 6/8. Each bar gives the two lower pins, then pairs of
  // eighth-note position and melody pitch. The lens selects the last four bars.
  const crossing = [
    [50, 57, [0, 69, 1, 71, 3, 66, 5, 64]],
    [43, 59, [0, 62, 3, 67, 4, 66]],
    [47, 54, [0, 62, 1, 64, 3, 71, 5, 69]],
    [45, 52, [0, 64, 3, 61]],
    [50, 57, [0, 69, 1, 71, 3, 76, 5, 74]],
    [49, 57, [0, 69, 2, 64, 3, 66]],
    [43, 59, [0, 67, 1, 71, 3, 74, 4, 71]],
    [45, 52, [0, 69, 2, 64, 3, 61]]
  ];
  const sunset = [
    [50, 57, [3, 66, 5, 69]],
    [47, 54, [0, 71, 1, 69, 3, 66, 5, 62]],
    [43, 59, [0, 67, 2, 66, 3, 64, 5, 61]],
    [50, 57, [0, 62, 3, 74]]
  ];
  const aurora = [
    [50, 57, [3, 76, 4, 78]],
    [40, 59, [0, 80, 2, 83, 3, 81, 5, 76]],
    [45, 64, [0, 73, 1, 76, 3, 83, 4, 81]],
    [50, 57, [0, 78, 3, 86]]
  ];

  function show(s, blue, north, memories, marks) {
    const beat = pulse(blue);
    const at = step => 0.14 + beat * step;
    const voice = blue ? steel : wood;
    s.click(0, 318, 0.14);
    s.click(0.053, 630, 0.072);
    s.clock(at(0), blue, 66, 0.046);
    // The watch in the shop window, before the boat slips its mooring.
    if (memories & 1) {
      for (let i = 0; i < 10; i++) s.click(at(i), i % 2 ? 744 : 975, 0.062, 1);
      s.pin(at(7), marks[0]===0 ? 78 : 81, 0.064, 1.62);
      s.pin(at(9), 86, 0.059, 2.05);
    }
    s.brush(at(20), 470, 1410, beat * 9, 0.023, { attack: 0.48, side: -1 });
    s.brush(at(40), 1240, 380, beat * 13, 0.029, { attack: 0.63, side: 1 });
    ferry(s, at(48));

    crossing.concat(north ? aurora : sunset).forEach(([bass, middle, notes], bar) => {
      const start = bar * 6;
      const time = i => at(start + i);
      const final = bar === 11;
      s.tone(time(0), hz(bass), final ? 2.2 : 1.47, 0.104, { wave: wood, attack: 0.017, side: -1 });
      s.tone(time(blue ? 1.5 : 1), hz(middle), 1.19, 0.066, { wave: voice, side: -1 });
      if (!final) s.tone(time(3), hz(bass + 12), 1.05, 0.049, { wave: voice, side: -1 });
      if (north) {
        // Light rises above the pins in long, slightly detuned harmonics.
        const f = hz(middle + 12);
        s.tone(time(0), f, 2.1, 0.036, { attack: 0.44, slide: f * 1.004, side: 1 });
      }

      // Side B plays through the window. The box answers an octave up.
      const tape = bar === 4 && (memories & 2);
      const box = bar === 5 && (memories & 4);
      if (tape) {
        s.brush(time(0), 4700, 4200, 6 * beat, 0.013, { attack: 0.06, hold: 0.83 });
        notes = marks[1]===0 ? [0, 66, 1, 69, 3, 78, 4, 76] : [0, 66, 2, 69, 3, 74, 5, 69];
      }
      if (box) notes = marks[2]===0 ? [0, 81, 3, 78, 5, 76] : [0, 85, 2, 83, 3, 81, 5, 76];
      for (let i = 0; i < notes.length; i += 2) {
        const step = notes[i], midi = notes[i + 1], t = time(step) + 0.012;
        const level = step % 3 === 0 ? 0.119 : 0.091;
        const f = hz(midi);
        if (box) s.pin(t, midi, level * 0.74, 1.3);
        else if (tape) {
          s.tone(t, f, 1.48, level, { wave: piano, attack: 0.015, slide: f * 0.997, side: 1 });
          s.tone(t, f * 2.003, 0.31, level * 0.18, { attack: 0.006, side: 1 });
        } else {
          s.tone(t, f, final ? 2.12 : 1.25, level * (north ? 0.81 : 1),
            { wave: north ? null : voice, attack: north ? 0.028 : 0.007, side: 1 });
          if (blue || north) s.tone(t, f * 2.008, 0.39, level * 0.16, { side: 1 });
        }
      }
    });
  }

  function perform(name, state, i) {
    const s = new Passage();
    const blue = state.drive === 1, north = state.lens === 1;
    const picked = state.picked ?? i;
    switch (name) {
      case 'catch': {
        const side = i ? 1 : -1;
        s.click(0, i ? 716 : 639, 0.148, side);
        s.brush(0.015, 2200, 850, 0.124, 0.064, { side });
        s.click(0.082, i ? 336 : 302, 0.174, side);
        break;
      }
      case 'doors':
        s.click(0, 266, 0.172);
        s.brush(0.024, 730, 2750, 0.51, 0.114, { attack: 0.11, side: -1 });
        s.brush(0.105, 1180, 610, 0.47, 0.12, { attack: 0.12, side: 1 });
        s.tone(0.033, 212, 0.47, 0.043, { wave: wood, attack: 0.12, slide: 275 });
        s.click(0.39, 390, 0.087, -1);
        s.click(0.454, 369, 0.095, 1);
        break;
      case 'inspect':
        s.brush(0, 1240, 3200, 0.21, 0.061);
        if (i === 0) s.click(0.06, 470, 0.125, -1);
        else if (i === 1) s.pin(0.05, 78, 0.06, 0.66);
        else s.brush(0.063, 3800, 1730, 0.27, 0.084);
        break;
      case 'pickup':
        s.click(0, picked ? 856 : 559, 0.119);
        s.brush(0.005, 1720, 4210, 0.142, 0.06);
        if (state.step === 'lens') s.pin(0.03, picked ? 83 : 78, 0.043, 0.46);
        break;
      case 'fitDrive':
        s.click(0, blue ? 481 : 309, 0.188, -1);
        s.clock(0.046, blue, 2, 0.087);
        s.tone(0.042, hz(62), 0.52, 0.068, { wave: blue ? steel : wood });
        break;
      case 'fitLens':
        s.click(0, 521, 0.111, 1);
        s.pin(0.03, north ? 76 : 74, 0.075, 0.74);
        s.pin(0.15, north ? 83 : 78, 0.058, 0.92);
        break;
      case 'cam':
        s.click(0, 409 + 90 * i, 0.15, i - 1);
        if (i < 2) s.click(0.043, 617 + 97 * i, 0.091, i);
        if (state.cams?.[i] === 0) s.pin(0.062, [74, 78, 81][i], 0.054, 0.54, i - 1);
        break;
      case 'trial': trial(s, blue, north); break;
      case 'seal':
        s.brush(0, 2140, 482, 0.25, 0.102, { attack: 0.055 });
        s.click(0.127, 245, 0.218);
        s.tone(0.13, 163, 0.245, 0.078, { wave: wood, slide: 114 });
        s.click(0.18, 610, 0.115);
        break;
      case 'wind': {
        const turn = state.turns || 1;
        s.brush(0, 786, 2300, 0.31, 0.079, { attack: 0.05 });
        for (let n = 0; n < 6; n++) s.click(n * 0.052 - n * n * 0.002, 355 + n * 46 + turn * 43, 0.091);
        s.click(0.277, 266 + turn * 28, 0.143);
        break;
      }
      case 'show': show(s, blue, north, state.memories, state.marks || []); break;
      case 'signal':
        s.click(0, 298, 0.13);
        ferry(s, 0.055);
        s.click(0.32, 438, 0.09);
        [69, north ? 76 : 74, north ? 83 : 81].forEach((midi, n) =>
          s.pin(1.45 + n * pulse(blue), midi, 0.055, 1.32, 1));
        break;
      case 'scene':
        if (i === 0) {
          const watch = state.memories & 1;
          s.clock(0, blue, 4, 0.083, 1);
          s.pin(0.07, watch ? 81 : 74, 0.052, 0.87);
          s.pin(0.42, watch ? 86 : 78, 0.05, 1.1);
        } else if (i === 1) ferry(s, 0.01);
        else (north ? [76, 80, 83, 86] : [81, 78, 74, 69]).forEach((midi, n) =>
          s.pin(n * 0.113, midi, 0.05, 1.04));
        break;
      case 'letter':
        s.brush(0, 1810, 4850, 0.258, 0.091, { attack: 0.066, side: -1 });
        s.brush(0.112, 3900, 1290, 0.37, 0.086, { attack: 0.07, side: 1 });
        s.click(0.308, 245, 0.057);
        break;
      case 'keep':
        s.click(0, 297, 0.121);
        s.tone(0.05, hz(50), 1.51, 0.097, { wave: wood, attack: 0.03 });
        [69, north ? 76 : 74, 78].forEach((midi, n) => s.pin(0.101 + n * 0.143, midi, 0.068, 1.31));
        break;
      case 'hint':
        s.pin(0, 76, 0.054, 0.52);
        s.pin(0.104, 81, 0.051, 0.73);
        break;
      case 'error':
        s.click(0, 248, 0.147);
        s.brush(0.012, 1500, 460, 0.164, 0.079);
        s.click(0.105, 174, 0.139);
        break;
    }
  }

  const cues = new Set(['catch', 'doors', 'inspect', 'pickup', 'fitDrive', 'fitLens', 'cam',
    'trial', 'seal', 'wind', 'show', 'signal', 'scene', 'letter', 'keep', 'hint', 'error']);

  function cue(name, state = {}, index = 0) {
    if (!enabled || !ctx || document.hidden || ctx.state === 'closed' || !cues.has(name)) return;
    const movement = name === 'trial' || name === 'show';
    const replace = movement || name === 'seal' || name === 'keep' || name === 'signal';
    if (replace) stop();
    // Reopening the bench or enabling sound must respect a saved pause.
    if (held || (movement && state.running === false)) return;
    const ticket = generation;
    const play = () => {
      if (ticket !== generation || !enabled || held || document.hidden || ctx.state !== 'running') return;
      if (replace || playing.size < 6) perform(name, state, index === 1 || index === 2 ? index : 0);
    };
    if (ctx.state === 'running') play();
    else ctx.resume().then(play).catch(() => {});
  }

  document.addEventListener('visibilitychange', () => {
    if (!ctx || !enabled || ctx.state==='closed') return;
    if (document.hidden) {
      sleeping = !held && playing.size>0;
      ctx.suspend().catch(stop);
    } else if (sleeping) {
      sleeping = false;
      if (!held) ctx.resume().catch(stop);
    }
  });
  window.addEventListener('pagehide', stop);
  window.theatreAudio = { enable, cue, stop, hold };
})();

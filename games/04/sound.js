// Orsena, 1961 — "Closed Session", a late-night radio waltz in D minor.
(function () {
  'use strict';

  let enabled = false;
  let tension = 0;
  let player;

  function audible() {
    return enabled && !document.hidden;
  }

  function sync() {
    if (player) player.playing(audible());
  }

  function enable(value) {
    enabled = !!value;
    if (enabled && !player) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      let context;
      try {
        context = new Audio();
        player = orchestra(context);
        document.addEventListener('visibilitychange', sync);
      } catch {
        // A missing audio device must never interrupt a decision.
        if (context) context.close().catch(() => {});
        return;
      }
    }
    sync();
  }

  window.OfficeAudio = {
    enable,
    cue(name) {
      if (player && audible()) player.cue(name);
    },
    setTension(value) {
      if (!Number.isFinite(value)) return;
      const amount = Math.max(0, Math.min(100, value)) / 100;
      if (amount === tension) return;
      tension = amount;
      if (player) player.shade();
    }
  };

  function orchestra(ctx) {
    const output = ctx.createGain();
    output.gain.value = 0;
    output.connect(ctx.destination);

    function filter(type, hz, q) {
      const node = ctx.createBiquadFilter();
      node.type = type;
      node.frequency.value = hz;
      node.Q.value = q;
      return node;
    }

    // Narrow mono cabinet and two quiet room reflections. Desk sounds bypass it.
    const music = ctx.createGain();
    const cabinet = filter('highpass', 76, 0.6);
    const dial = filter('lowpass', 3450, 0.4);
    music.connect(cabinet).connect(dial).connect(output);
    for (const [seconds, level] of [[0.033, 0.11], [0.081, 0.065]]) {
      const delay = ctx.createDelay(0.1);
      const send = ctx.createGain();
      delay.delayTime.value = seconds;
      send.gain.value = level;
      dial.connect(delay).connect(send).connect(output);
    }

    function shade() {
      dial.frequency.setTargetAtTime(3450 - 1150 * tension, ctx.currentTime, 0.6);
    }
    shade();

    function timbre(partials) {
      return ctx.createPeriodicWave(new Float32Array(partials.length), new Float32Array(partials));
    }
    const felt = timbre([0, 1, 0.41, 0.18, 0.09, 0.047, 0.018]);
    const wood = timbre([0, 0.86, 0.74, 0.31, 0.2, 0.09, 0.055, 0.024]);
    const reed = timbre([0, 1, 0.12, 0.32, 0.055, 0.085, 0.02, 0.028]);
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

    const hz = key => 440 * Math.pow(2, (key - 69) / 12);
    const vary = amount => amount * (Math.random() * 2 - 1);

    // All voices have a finite lifetime, including air, brushes and paper.
    function strike(source, bus, at, length, level, attack, sustain, band) {
      const amp = ctx.createGain();
      const gain = amp.gain;
      gain.setValueAtTime(0, at);
      gain.linearRampToValueAtTime(level, at + attack);
      if (sustain) {
        gain.linearRampToValueAtTime(level * 0.8, at + length * 0.78);
      } else if (!band && length > 0.6) {
        // Let the string ring before the damper falls.
        gain.exponentialRampToValueAtTime(level * 0.1, at + length * 0.42);
      }
      gain.exponentialRampToValueAtTime(0.00001, at + length);
      if (band) source.connect(band).connect(amp);
      else source.connect(amp);
      amp.connect(bus);
      source.onended = () => {
        source.disconnect();
        if (band) band.disconnect();
        amp.disconnect();
      };
      if (band) source.start(at, Math.random() * (1 - length));
      else source.start(at);
      source.stop(at + length + 0.005);
    }

    function rustle(bus, at, length, from, to, q, level, attack) {
      const source = ctx.createBufferSource();
      source.buffer = noise;
      const band = filter('bandpass', from, q);
      band.frequency.setValueAtTime(from, at);
      band.frequency.exponentialRampToValueAtTime(to, at + length);
      strike(source, bus, at, length, level, attack, false, band);
    }

    function tone(bus, wave, at, length, frequency, level, attack, bend = 1) {
      const source = ctx.createOscillator();
      if (wave) source.setPeriodicWave(wave);
      source.frequency.setValueAtTime(frequency * bend, at);
      if (bend !== 1) {
        source.frequency.exponentialRampToValueAtTime(frequency, at + Math.min(0.08, length * 0.45));
      }
      if (wave === reed) {
        // A small scoop into the note, then vibrato only as the breath settles.
        const curve = new Float32Array(Math.ceil(length * 48) + 1);
        for (let i = 0; i < curve.length; i++) {
          const t = length * i / (curve.length - 1);
          curve[i] = -12 * Math.exp(-19 * t) + 5 * Math.min(1, t * 1.8) * Math.sin(31 * t);
        }
        source.detune.setValueCurveAtTime(curve, at, length);
      }
      strike(source, bus, at, length, level, attack, wave === reed);
    }

    function key(bus, at, pitch, length, level) {
      const f = hz(pitch) * (1 + vary(0.0009));
      tone(bus, felt, at, length, f, level, 0.009);
      // The short, slightly sharp upper partial dies away before the string.
      tone(bus, null, at, 0.32, f * 3.014, level * 0.19, 0.003);
    }

    function pluck(at, pitch, length, level) {
      tone(music, wood, at, length, hz(pitch), level, 0.014, 1.021);
      rustle(music, at, 0.09, 830, 380, 1.4, level * 0.58, 0.003);
    }

    // Each voicing starts with the upright bass. The inner voices move by steps.
    const dm = [38, 53, 57, 60, 64], dmMaj = [37, 53, 57, 61, 64];
    const dmC = [36, 53, 57, 62, 64], g13 = [35, 53, 57, 62, 64];
    const gm = [43, 53, 58, 62, 69], c13 = [36, 52, 58, 62, 69];
    const fMaj = [41, 52, 55, 57, 60], f7 = [39, 53, 57, 60, 62];
    const bb = [34, 50, 53, 57, 60], bbm = [37, 53, 58, 61, 67];
    const eHalf = [40, 50, 55, 58, 62], a7 = [33, 52, 55, 58, 61];
    const d9 = [38, 54, 57, 60, 64], dm6 = [38, 53, 57, 59, 64];

    // AABA, three beats per bar. Melody entries are [beat, MIDI pitch, beats held].
    const score = [
      [dm,    [0.64, 69, 0.88], [1.64, 72, 0.32], [2, 74, 0.9]],
      [dmMaj, [0, 76, 1.73], [2, 74, 0.75]],
      [dmC,   [0, 69, 1.44], [1.65, 65, 0.86]],
      [g13],
      [gm,    [0.61, 67, 0.88], [1.63, 69, 0.31], [2, 70, 0.92]],
      [c13,   [0, 74, 1.3], [1.62, 72, 0.32], [2, 69, 0.89]],
      [fMaj,  [0, 67, 2.12]],
      [a7,    [2, 64, 0.54], [2.63, 67, 0.3]],

      [dm,    [0, 69, 1.54], [1.63, 72, 0.32], [2, 74, 0.92]],
      [dmMaj, [0, 77, 1.42], [1.63, 76, 0.29], [2, 74, 0.85]],
      [dmC,   [0, 72, 1.75]],
      [g13,   [1, 69, 0.58], [1.64, 67, 0.93]],
      [bb,    [0, 65, 1.7], [2, 69, 0.85]],
      [eHalf, [0, 70, 1.84], [2, 67, 0.85]],
      [a7,    [0, 64, 0.93], [1, 61, 1.18]],
      [d9,    [0, 62, 1.7]],

      [gm,    [1, 74, 0.56], [1.64, 77, 1.26]],
      [c13,   [0, 76, 1.25], [1.63, 74, 0.3], [2, 72, 0.9]],
      [fMaj,  [0, 69, 2.22]],
      [f7,    [1.63, 67, 0.31], [2, 69, 0.9]],
      [bb,    [0, 72, 1.48], [1.63, 70, 1.21]],
      [bbm,   [0, 67, 1.2], [1.64, 65, 0.92]],
      [eHalf, [0, 64, 1.82], [2, 62, 0.86]],
      [a7,    [0, 61, 1.48]],

      [dm,    [0.64, 69, 0.88], [1.64, 72, 0.32], [2, 74, 0.9]],
      [dmMaj, [0, 76, 1.78], [2, 74, 0.78]],
      [dmC,   [0, 69, 1.48], [1.64, 65, 1.12]],
      [g13,   [1, 64, 1.34]],
      [gm,    [0, 62, 0.8], [1, 65, 0.52], [1.64, 67, 1.19]],
      [a7,    [0, 64, 1.68], [2, 61, 0.82]],
      [dm6,   [0, 62, 2.36]],
      [dm6]
    ];

    // On the second chorus the piano and reed trade parts, and the chords
    // fall in different gaps in the melody.
    const comping = [
      [0.05, 0.63, 0.08, 1, 0.62, 0.04, 0.62, 0.06],
      [0.03, 1.02, 0.62, 0.07, 0.05, 0.62, 0.08, 0.61]
    ];
    let bar = 0;
    let next = 0;
    let timer, fadeTimer;

    function measure(at) {
      const index = bar % score.length;
      const [chord, ...line] = score[index];
      const chorus = Math.floor(bar / score.length) % 2;
      const bridge = index >= 16 && index < 24;
      const pianoLead = chorus === 1 ? !bridge : bridge;
      const beat = 60 / (71 + 6 * tension - (index % 8 === 7 ? 2 : 0) + vary(0.6));
      const finalBar = index === score.length - 1;
      if (!finalBar) {
        pluck(at, chord[0], beat * 3.13, 0.071 + vary(0.005));
        if (index % 4 === 1 || index === 23 || (tension > 0.65 && index % 4 === 2)) {
          const target = score[index + 1][0][0];
          pluck(at + beat * 2.06, target + (chord[0] > target ? 1 : -1), beat, 0.047);
        }
      }

      const chordAt = at + beat * comping[chorus][index % 8];
      const weight = finalBar ? 0.012 : pianoLead ? 0.018 : 0.022;
      for (let i = 1; i < chord.length; i++) {
        const order = chorus && index % 2 ? chord.length - i : i;
        const onset = chordAt + order * 0.014 + vary(0.006);
        key(music, onset, chord[i], beat * (finalBar ? 3.8 : 2.95), weight + vary(0.003));
      }
      if (chorus && index % 8 === 2) {
        key(music, at + 2.08 * beat, chord[1], 1.12, 0.019);
        key(music, at + 2.61 * beat, chord[2], 0.94, 0.016);
      }
      if (!line.length && !finalBar) key(music, at + 2.57 * beat, chord[3] + 12, 1.28, 0.027);

      for (const [offset, note, beats] of line) {
        const onset = at + offset * beat + 0.035 + vary(0.011);
        const length = beats * beat;
        const level = (beats < 0.5 ? 0.026 : 0.035) + vary(0.002);
        if (pianoLead) {
          key(music, onset, note, length + 0.87, level * 1.38);
        } else {
          tone(music, reed, onset, length, hz(note), level, Math.min(0.075, length / 4));
          rustle(music, onset, 0.17, 1950, 1280, 1.1, 0.015, 0.039);
        }
      }
      if (!finalBar && index % 8 !== 7) {
        rustle(music, at + 0.87 * beat, 0.46, 1550, 3300 + vary(320), 0.86, 0.028 + vary(0.004), 0.105);
        if (index % 2) rustle(music, at + 2.02 * beat, 0.2, 3500, 1640, 1.3, 0.022, 0.012);
      }
      bar++;
      return beat * 3;
    }

    // Schedule a bar ahead on the audio clock. Skip elapsed time after a long task.
    function schedule() {
      clearTimeout(timer);
      if (!audible() || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      if (next <= now + 0.35) {
        next = Math.max(next, now + 0.045);
        next += measure(next);
      }
      timer = setTimeout(schedule, Math.max(40, (next - now - 0.32) * 1000));
    }
    ctx.onstatechange = schedule;

    function playing(on) {
      clearTimeout(fadeTimer);
      clearTimeout(timer);
      const now = ctx.currentTime;
      output.gain.cancelScheduledValues(now);
      if (on) {
        // Keep resume in the caller's gesture, including on mobile Safari.
        ctx.resume().catch(() => {});
        output.gain.setTargetAtTime(0.68, now, 0.025);
        schedule();
      } else {
        const suspend = () => ctx.suspend().catch(() => {});
        if (document.hidden) {
          output.gain.setValueAtTime(0, now);
          suspend();
        } else {
          output.gain.setTargetAtTime(0, now, 0.008);
          fadeTimer = setTimeout(suspend, 55);
        }
      }
    }

    function page(at) {
      const shift = 1 + vary(0.14);
      rustle(output, at, 0.22, 1050 * shift, 4100, 1.1, 0.11, 0.052);
      rustle(output, at + 0.064, 0.24, 620, 220, 1.3, 0.22, 0.04);
      rustle(output, at + 0.119, 0.22, 3450, 840 * shift, 1.5, 0.094, 0.024);
      rustle(output, at + 0.224, 0.069, 1800, 460, 0.8, 0.1, 0.003);
    }

    function ending(at, won) {
      const g = music.gain;
      g.cancelScheduledValues(at);
      g.setTargetAtTime(0.12, at, 0.085);
      g.setTargetAtTime(1, at + 3.6, 0.85);
      const notes = won ? [50, 57, 66, 69, 76, 74] : [50, 57, 65, 64, 61, 62];
      [0.08, 0.145, 0.24, 0.63, 1.1, 1.73].forEach((time, i) => {
        key(output, at + time, notes[i], 2.9, i === 5 ? 0.071 : 0.054);
      });
    }

    const spacing = { paper: 0.12, select: 0.06, stamp: 0.16, advance: 0.38, vote: 0.19, win: 3, lose: 3 };
    const ready = Object.create(null);
    function cue(name) {
      const at = ctx.currentTime + 0.008;
      if (at < ready[name]) return;
      switch (name) {
        case 'paper':
          page(at);
          break;
        case 'select':
          // Nib touching down, then two strokes of ink.
          tone(output, wood, at, 0.055, 564 + vary(42), 0.037, 0.002, 1.16);
          rustle(output, at + 0.008, 0.054, 4100, 1940, 1.7, 0.099, 0.006);
          rustle(output, at + 0.058, 0.08, 2100, 3750, 2.4, 0.081, 0.012);
          break;
        case 'stamp':
          // Rubber pad, the weight of the handle, then its little rebound.
          rustle(output, at, 0.088, 2500, 330, 0.68, 0.26, 0.002);
          tone(output, wood, at + 0.003, 0.245, 89 + vary(3), 0.19, 0.003, 1.69);
          tone(output, felt, at + 0.006, 0.117, 244, 0.069, 0.002, 1.14);
          rustle(output, at + 0.097, 0.118, 455, 1340, 1.23, 0.14, 0.005);
          break;
        case 'advance':
          page(at);
          key(output, at + 0.186, 69, 1.15, 0.041);
          key(output, at + 0.369, 62, 1.6, 0.047);
          break;
        case 'vote':
          rustle(output, at, 0.175, 3000, 750, 1.1, 0.117, 0.027);
          tone(output, wood, at + 0.076, 0.126, 397, 0.069, 0.002, 1.12);
          tone(output, wood, at + 0.157, 0.18, 265, 0.086, 0.003, 1.13);
          break;
        case 'win':
        case 'lose':
          ending(at, name === 'win');
          break;
        default:
          return;
      }
      ready[name] = at + spacing[name];
    }

    return { playing, shade, cue };
  }
})();

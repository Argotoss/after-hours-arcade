// Night Shift FM — one transport for both turntables.
(function () {
  'use strict';

  const beat = 60 / 94;
  const tick = beat / 6; // Straight eighths and carousel triplets share downbeats.
  const hz = note => 440 * Math.pow(2, (note - 69) / 12);
  const floor = 0.0001;
  let engine = null, left = null, right = null, blend = 0, muted = false;

  // Eight bars in D minor. Each row has a bass note and a close keyboard
  // voicing, ordered low to high so that the melodies move by small steps.
  const changes = [
    [38, 53, 57, 60, 62, 64], // Dm9
    [34, 53, 57, 58, 60, 62], // Bbmaj9
    [41, 53, 55, 57, 60, 64], // Fmaj9
    [36, 52, 55, 57, 60, 62], // C6/9
    [31, 53, 55, 57, 58, 62], // Gm9
    [33, 52, 55, 57, 60, 64], // Am7
    [34, 53, 57, 58, 60, 62], // Bbmaj9
    [36, 52, 55, 57, 60, 62]  // C6/9
  ];
  const rain = [
    [4, 0, 5, 3, 0, 2, 1, 0], [2, 0, 4, 0, 5, 0, 3, 2],
    [3, 4, 0, 5, 0, 4, 2, 0], [1, 0, 3, 4, 5, 0, 0, 0]
  ];
  const gull = [
    [0, 3, 5, 0, 0, 4, 2, 0], [1, 0, 0, 0, 3, 4, 5, 0],
    [4, 0, 3, 2, 0, 1, 0, 0], [0, 0, 2, 3, 4, 0, 0, 0]
  ];
  const neon = [
    [1, 3, 5, 3, 4, 2, 3, 0], [1, 2, 4, 5, 0, 4, 3, 2],
    [3, 1, 3, 4, 5, 4, 2, 1], [1, 0, 2, 3, 4, 0, 5, 0]
  ];
  const ride = [
    [3, 4, 5, 4, 3, 1], [2, 0, 3, 5, 4, 2],
    [1, 3, 4, 5, 0, 4], [3, 2, 1, 2, 0, 0]
  ];
  const bassLine = [
    [0, null, 7, 12, null, 7, 12, null],
    [0, null, 12, null, 7, null, 0, 7]
  ];

  function makeEngine(ctx) {
    const gain = (to, level) => {
      const g = ctx.createGain();
      g.gain.value = level;
      g.connect(to);
      return g;
    };
    const filter = (to, type, frequency, q) => {
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = frequency;
      f.Q.value = q;
      f.connect(to);
      return f;
    };
    const master = gain(ctx.destination, muted ? 0 : 0.48);
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -15;
    limiter.knee.value = 9;
    limiter.ratio.value = 5;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.22;
    limiter.connect(master);
    const sum = gain(limiter, 1);
    const fx = gain(limiter, 0.65);
    const echo = ctx.createDelay(1);
    echo.delayTime.value = beat * 0.75;
    const returnPath = filter(sum, 'lowpass', 2600, 0.4);
    echo.connect(returnPath);
    returnPath.connect(gain(echo, 0.23));
    const sends = [0.18, 0.025, 0.29, 0.04, 0.21, 0.13, 0.1, 0.05];
    const buses = sends.map((send, i) => {
      let output = sum;
      if (ctx.createStereoPanner) {
        output = ctx.createStereoPanner();
        output.pan.value = [-0.13, 0.06, 0.16, 0, -0.09, 0.12, -0.05, 0][i];
        output.connect(sum);
      }
      const bus = gain(output, 0);
      bus.connect(gain(echo, send));
      return bus;
    });

    const waves = {};
    for (const [name, partials] of Object.entries({
      felt: [1, 0.27, 0.11, 0.04, 0.025],
      tine: [1, 0.09, 0.25, 0.035, 0.09, 0.02, 0.04],
      wood: [1, 0.48, 0.21, 0.11, 0.05, 0.025],
      pipe: [1, 0.16, 0.055, 0.018],
      reed: [1, 0.36, 0.24, 0.12, 0.1, 0.045, 0.025],
      bit: [1, 0, 0.32, 0, 0.18, 0, 0.11, 0, 0.065]
    })) {
      waves[name] = ctx.createPeriodicWave(new Float32Array(partials.length + 1),
        new Float32Array([0, ...partials]));
    }

    const noise = ctx.createBuffer(2, ctx.sampleRate * 2, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = noise.getChannelData(channel);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const drizzle = ctx.createBufferSource();
    drizzle.buffer = noise;
    drizzle.loop = true;
    drizzle.connect(filter(gain(buses[0], 0.026), 'bandpass', 3300, 0.65));
    drizzle.start();

    // Voice envelopes finish in audio time, even when the tab is throttled.
    function voice(to, t, length, volume, attack, hold) {
      const g = gain(to, 0);
      const a = g.gain;
      a.setValueAtTime(0, t);
      a.linearRampToValueAtTime(volume, t + attack);
      if (hold) a.linearRampToValueAtTime(volume * 0.78, t + length * hold);
      a.exponentialRampToValueAtTime(floor, t + length);
      return g;
    }
    function tone(to, t, note, length, volume, wave = 'sine', attack = 0.008,
                  hold = 0, bend = 0) {
      const osc = ctx.createOscillator();
      if (waves[wave]) osc.setPeriodicWave(waves[wave]);
      else osc.type = wave;
      const frequency = hz(note);
      osc.frequency.setValueAtTime(frequency * Math.pow(2, bend / 12), t);
      if (bend) osc.frequency.exponentialRampToValueAtTime(frequency,
        t + Math.min(length * 0.48, 0.105));
      osc.connect(voice(to, t, length, volume, attack, hold));
      osc.start(t);
      osc.stop(t + length + 0.012);
      return osc;
    }
    function hiss(to, t, length, volume, frequency, q = 0.7) {
      const n = ctx.createBufferSource();
      n.buffer = noise;
      n.connect(filter(voice(to, t, length, volume, 0.003, 0),
        'bandpass', frequency, q));
      n.start(t, Math.random());
      n.stop(t + length + 0.01);
    }
    function bell(to, t, note, v) {
      tone(to, t, note, 2.45, v, 'sine', 0.013);
      tone(to, t, note + 12.06, 1.38, v * 0.36);
      tone(to, t, note + 19.35, 0.6, v * 0.17);
      tone(to, t, note + 27.8, 0.22, v * 0.07);
    }

    function play(id, t, bar, step) {
      const out = buses[id], chord = changes[bar];
      const root = chord[0], phrase = bar % 4;
      const i = step / 3;
      const swing = t + (i % 2 ? 0.029 : 0);
      const pickup = step === 21 && phrase === 3;
      switch (id) {
        case 0: { // Felt piano, falling droplets and a sustained left hand.
          const n = rain[phrase][i];
          if (n) tone(out, t, chord[n] + 12, 1.45, 0.107, 'felt', 0.012);
          if (i === 0 || i === 4) {
            tone(out, t, root + (i ? 7 : 0), 2, 0.094, 'felt', 0.025);
            tone(out, t + 0.038, chord[i ? 3 : 1], 1.85, 0.066, 'felt', 0.03);
          }
          if ((bar + i) % 3 === 1) hiss(out, t + 0.07, 0.09, 0.039, 4700, 3);
          break;
        }
        case 1: { // Rail joints, a brushed backbeat and a two-note whistle.
          if (i === 0 || i === 4 || i === 5 || pickup)
            tone(out, t, 35, 0.29, 0.19, 'sine', 0.003, 0, 15);
          if (i === 2 || i === 6) {
            hiss(out, t, 0.21, 0.15, 1550);
            tone(out, t, 50, 0.15, 0.066, 'triangle', 0.003, 0, 4);
          }
          hiss(out, swing, i % 2 ? 0.13 : 0.06, i % 2 ? 0.09 : 0.055, 6400);
          tone(out, swing, root + (i % 4 === 3 ? 19 : 12), 0.16, 0.082, 'wood');
          if (phrase === 2 && (i === 0 || i === 3))
            tone(out, t, chord[i ? 3 : 4] + 12, 0.84, 0.05, 'pipe', 0.09, 0.57, -1.2);
          break;
        }
        case 2: { // Lighthouse bell with a distant lower answering buoy.
          if (i === 0 || i === 3 || i === 6) {
            const n = [[5, 3, 4], [4, 2, 1], [3, 5, 4], [3, 2, 1]][phrase][i / 3];
            bell(out, t, chord[n] + (i === 6 ? 0 : 12), i === 0 ? 0.11 : 0.08);
          }
          if (!i) tone(out, t, root + 12, 2.8, 0.071, 'pipe', 0.26, 0.55);
          break;
        }
        case 3: { // Plucked bass and syncopated electric piano chords.
          const offset = bassLine[bar % 2][i];
          if (offset !== null) {
            const n = pickup ? changes[(bar + 1) % 8][0] - 1 : root + offset;
            tone(out, swing, n, i === 0 ? 0.7 : 0.43, 0.188, 'wood', 0.009, 0.17, 0.43);
            hiss(out, swing, 0.055, 0.048, 1050);
          }
          if (i === 1 || i === 4 || i === 7)
            for (const n of [1, 3, 5]) tone(out, swing + 0.008 * n, chord[n],
              i === 4 ? 1.1 : 0.52, 0.058, 'tine', 0.012);
          break;
        }
        case 4: { // Breath, a scooped attack, then gentle flute vibrato.
          const line = gull[phrase], n = line[i];
          if (n) {
            let span = 1;
            while (i + span < 8 && !line[i + span]) span++;
            const duration = span * beat / 2 * 0.95;
            const flute = tone(out, t, chord[n] + 12, duration, 0.088, 'pipe',
              0.052, 0.72, i === 1 || !i ? -1.55 : -0.24);
            for (let k = 0.12; k < duration; k += 0.046)
              flute.detune.linearRampToValueAtTime(12 * Math.sin(k * 32), t + k);
            hiss(out, t, duration * 0.52, 0.029, 2600, 1.8);
          }
          if (i === 0 || i === 4)
            tone(out, t, chord[i ? 2 : 1], 1.6, 0.056, 'felt', 0.09, 0.45);
          break;
        }
        case 5: { // Short pulse-wave ostinato with octave replies.
          const n = neon[phrase][i];
          if (n) tone(out, t, chord[n] + (bar < 4 ? 12 : 0), 0.24,
            i % 2 ? 0.061 : 0.078, 'bit', 0.005, 0.42);
          if (i % 2 === 0) tone(out, t, root + (i === 6 ? 19 : 12),
            0.3, 0.099, 'triangle', 0.005, 0.34);
          if (i === 3 || pickup)
            tone(out, t + beat / 4, chord[4] + 12, 0.12, 0.046, 'bit');
          break;
        }
        case 6: { // Two little three-beat measures against each four-beat bar.
          const j = step / 4, n = ride[phrase][j];
          if (j % 3 === 0) tone(out, t, root + (j ? 7 : 0), 0.49, 0.133, 'wood');
          else for (const c of [1, 3]) tone(out, t, chord[c], 0.29, 0.055, 'reed', 0.02, 0.42);
          if (n) tone(out, t, chord[n] + 12, 0.39, 0.073, 'reed', 0.034, 0.65, -0.13);
          break;
        }
        case 7: { // Paired heart sounds under a slowly breathing chord.
          if (i % 2 === 0) {
            tone(out, t, 34, 0.36, 0.195, 'sine', 0.012, 0, 8);
            tone(out, t + 0.18, 39, 0.25, 0.126, 'sine', 0.014, 0, 5);
            hiss(out, t + 0.016, 0.19, 0.083, 340);
          }
          if (!i) for (const n of [1, 2, 4])
            tone(out, t, chord[n], 3.05, 0.049, 'pipe', 0.48, 0.59);
          if (i === 3 || i === 7)
            tone(out, t, chord[i === 3 ? 5 : 3] + 12, 0.95, 0.047, 'sine', 0.06);
          break;
        }
      }
    }

    let position = 0, next = null;
    function schedule() {
      if (ctx.state !== 'running' || (left === null && right === null)) return;
      const now = ctx.currentTime;
      if (next === null) next = now + 0.025;
      if (next < now) {
        const skip = Math.ceil((now - next) / tick);
        position += skip;
        next += skip * tick;
      }
      while (next < now + 0.145) {
        const step = position % 24, bar = Math.floor(position / 24) % 8;
        if (left !== null && step % (left === 6 ? 4 : 3) === 0)
          play(left, next, bar, step);
        if (right !== null && right !== left && step % (right === 6 ? 4 : 3) === 0)
          play(right, next, bar, step);
        position++;
        next += tick;
      }
    }
    const timer = window.setInterval(schedule, 36);
    function mix() {
      if (left === null && right === null) {
        position = 0;
        next = null;
      }
      const angle = blend * Math.PI / 200;
      buses.forEach((bus, id) => {
        const level = left === right && id === left ? 1 :
          id === left ? Math.cos(angle) : id === right ? Math.sin(angle) : 0;
        bus.gain.setTargetAtTime(level, ctx.currentTime, 0.028);
      });
      if (next === null) schedule();
    }
    function cue(kind) {
      if (muted || ctx.state === 'closed') return;
      const t = ctx.currentTime + 0.006;
      switch (kind) {
        case 'load':
          hiss(fx, t, 0.085, 0.14, 3400);
          tone(fx, t, 62, 0.125, 0.13, 'wood', 0.003, 0, -4);
          tone(fx, t + 0.054, 69, 0.18, 0.085, 'felt');
          break;
        case 'air':
          [62, 69, 76].forEach((n, i) => tone(fx, t + i * 0.075, n, 0.54, 0.122, 'tine'));
          break;
        case 'miss':
          tone(fx, t, 53, 0.19, 0.122, 'triangle', 0.008, 0, 3);
          tone(fx, t + 0.12, 45, 0.37, 0.15, 'wood', 0.008, 0, 4);
          break;
        case 'win':
          [62, 65, 69, 72, 76, 81].forEach((n, i) =>
            tone(fx, t + i * beat / 5, n, 1.05, 0.13, 'tine', 0.012, 0.16));
          bell(fx, t + beat * 1.25, 74, 0.14);
          break;
        case 'ring':
          for (const delay of [0, 0.29]) for (const n of [76, 81])
            tone(fx, t + delay, n, 0.24, 0.077, 'reed', 0.009, 0.58);
          break;
      }
    }
    function close() {
      window.clearInterval(timer);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.012);
      window.setTimeout(() => {
        if (ctx.state !== 'closed') ctx.close().catch(() => {});
      }, 90);
    }
    return { ctx, master, mix, schedule, cue, close };
  }

  const valid = id => Number.isInteger(id) && id >= 0 && id < 8 ? id : null;
  window.FM = {
    start() {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      let ctx;
      try {
        if (!engine || engine.ctx.state === 'closed') {
          ctx = new Audio();
          engine = makeEngine(ctx);
          engine.mix();
        }
        const current = engine;
        if (current.ctx.state !== 'running') {
          current.ctx.resume().then(() => {
            if (engine === current) current.schedule();
          }).catch(() => {});
        } else current.schedule();
      } catch (_) {
        if (ctx && !engine) ctx.close().catch(() => {});
      }
    },
    set(a, b, mix) {
      const l = valid(a), r = valid(b);
      const m = Number.isFinite(mix) ? Math.min(100, Math.max(0, mix)) : blend;
      if (left === l && right === r && blend === m) return;
      left = l;
      right = r;
      blend = m;
      if (engine) engine.mix();
    },
    mute(value) {
      muted = !!value;
      if (engine) engine.master.gain.setTargetAtTime(muted ? 0 : 0.48,
        engine.ctx.currentTime, 0.012);
    },
    cue(kind) {
      if (engine) engine.cue(kind);
    },
    stop() {
      if (engine) engine.close();
      engine = null;
      left = right = null;
      blend = 0;
    }
  };
})();

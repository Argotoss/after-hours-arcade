(function () {
  'use strict';

  const names = new Set(['paper', 'left', 'right', 'lamp', 'off', 'align', 'stamp', 'miss', 'win', 'hint']);
  const between = (lo, hi) => lo + Math.random() * (hi - lo);
  let context, play;

  function makeDesk(ctx) {
    const master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);

    // Each stroke reads a different section of the same dry noise recording.
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = between(-1, 1);
    const last = Object.create(null);

    return function sound(name) {
      const now = ctx.currentTime + 0.006;
      if (now - last[name] < (name === 'win' ? 0.65 : 0.045)) return;
      last[name] = now;
      const touch = between(0.94, 1.04);
      let output = master;
      let voices = 0;

      function move(from, to, seconds) {
        if (!ctx.createStereoPanner) return;
        output = ctx.createStereoPanner();
        output.pan.setValueAtTime(from, now);
        output.pan.linearRampToValueAtTime(to, now + seconds);
        output.connect(master);
      }

      function layer(source, at, length, peak, attack, filter, rough) {
        const start = now + at;
        const end = start + length;
        const env = ctx.createGain();
        const gain = env.gain;
        peak *= touch;
        gain.setValueAtTime(0, start);
        gain.linearRampToValueAtTime(peak, start + attack);
        // Uneven pressure across the paper, with a quick lift at the end.
        if (rough) {
          for (let t = attack + 0.006; t < length * 0.8; t += between(0.005, 0.014)) {
            gain.linearRampToValueAtTime(peak * between(0.32, 1) * (1 - 0.52 * t / length), start + t);
          }
        }
        gain.exponentialRampToValueAtTime(peak * 0.001, end);
        gain.linearRampToValueAtTime(0, end + 0.003);

        if (filter) {
          source.connect(filter);
          filter.connect(env);
        } else {
          source.connect(env);
        }
        env.connect(output);
        voices++;
        source.onended = function () {
          source.disconnect();
          if (filter) filter.disconnect();
          env.disconnect();
          if (--voices === 0 && output !== master) output.disconnect();
        };
        if (filter) source.start(start, between(0, noise.duration - length - 0.01));
        else source.start(start);
        source.stop(end + 0.004);
      }

      function tone(at, hz, level, length, attack = 0.002, settle = hz) {
        const source = ctx.createOscillator();
        source.frequency.setValueAtTime(hz, now + at);
        if (settle !== hz) {
          source.frequency.exponentialRampToValueAtTime(settle, now + at + length * 0.34);
        }
        layer(source, at, length, level, attack);
      }

      function brush(at, hz, level, length, q, endHz = hz, rough = false) {
        const source = ctx.createBufferSource();
        source.buffer = noise;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = q;
        filter.frequency.setValueAtTime(hz, now + at);
        filter.frequency.exponentialRampToValueAtTime(endHz, now + at + length);
        layer(source, at, length, level, rough ? length * 0.13 : 0.001, filter, rough);
      }

      function wood(at, hz, level) {
        tone(at, hz * 1.42, level, 0.115, 0.002, hz);
        tone(at + 0.001, hz * 2.63, level * 0.43, 0.066, 0.0015, hz * 2.19);
        brush(at, hz * 5.2, level * 1.55, 0.056, 0.85, hz * 3);
      }

      // Short-lived, inharmonic upper modes give the bell a little brass.
      function bell(at, hz, level, length) {
        tone(at, hz, level, length, 0.005);
        tone(at + 0.009, hz + 2.7, level * 0.22, length * 0.88, 0.012);
        tone(at, hz * 2.67, level * 0.19, length * 0.41);
        tone(at, hz * 4.16, level * 0.057, length * 0.21);
      }

      switch (name) {
        case 'paper': {
          move(-0.29, 0, 0.26);
          const slide = between(0.225, 0.265);
          brush(0, 1850, 0.19, slide + 0.05, 0.82, 610, true);
          brush(0.018, 5200, 0.059, slide * 0.85, 1.15, 2350, true);
          brush(slide * 0.65, 900, 0.12, 0.094, 1.3, 1700, true);
          wood(slide, 181, 0.046);
          brush(slide + 0.018, 2900, 0.082, 0.055, 0.9, 1150);
          break;
        }
        case 'left':
        case 'right': {
          const left = name === 'left';
          const edge = (left ? 1290 : 1830) * between(0.94, 1.06);
          const crease = (left ? 0.128 : 0.093) * between(0.94, 1.06);
          move(left ? -0.34 : 0.34, left ? -0.055 : 0.055, crease);
          brush(0, edge * 0.61, 0.21, crease * 1.24, 0.88, edge * 1.8, true);
          brush(crease * 0.33, edge * 2.5, 0.073, crease, 1.1, edge * 1.4, true);
          brush(crease - 0.019, edge * 1.8, 0.105, 0.024, 1.3);
          brush(crease, edge * 2.4, 0.155, 0.045, 0.92, edge);
          wood(crease + 0.003, left ? 198 : 245, 0.06);
          brush(crease + 0.022, edge, 0.105, 0.081, 1.2, edge * 0.54, true);
          break;
        }
        case 'lamp':
        case 'off': {
          const on = name === 'lamp';
          brush(0, 3150, 0.128, 0.023, 1.55, 1650);
          wood(on ? 0.024 : 0.015, on ? 335 : 237, 0.066);
          brush(on ? 0.025 : 0.016, on ? 2180 : 1320, 0.14, 0.039, 1.2);
          if (on) {
            tone(0.026, 290, 0.043, 0.57, 0.096, 293.66);
            tone(0.044, 440, 0.025, 0.48, 0.108);
            tone(0.074, 739.99, 0.013, 0.38, 0.082);
          } else {
            tone(0.014, 294, 0.03, 0.17, 0.009, 254);
          }
          break;
        }
        case 'align':
          bell(0, 880, 0.033, 0.42);
          bell(0.064, 1318.51, 0.021, 0.39);
          break;
        case 'stamp':
          wood(0, 103, 0.196);
          brush(0.002, 1540, 0.26, 0.053, 0.8, 530);
          tone(0.006, 91, 0.078, 0.16, 0.004, 74);
          wood(0.049, 254, 0.048);
          brush(0.106, 3250, 0.076, 0.023, 1.7);
          bell(0.108, 587.33, 0.061, 0.76);
          break;
        case 'miss':
          wood(0, 92, 0.125);
          brush(0.004, 530, 0.22, 0.09, 0.85, 280);
          tone(0.067, 293.66, 0.039, 0.148, 0.012, 277.18);
          tone(0.151, 220, 0.042, 0.22, 0.014, 207.65);
          break;
        case 'win':
          tone(0, 146.83, 0.056, 1.18, 0.055);
          bell(0.012, 369.99, 0.046, 0.56);
          bell(0.129, 440, 0.047, 0.6);
          bell(0.257, 659.25, 0.041, 0.54);
          tone(0.411, 220, 0.038, 0.9, 0.044);
          bell(0.43, 587.33, 0.058, 1.04);
          tone(0.458, 739.99, 0.018, 0.84, 0.041);
          break;
        case 'hint':
          wood(0, between(275, 295), 0.049);
          brush(0.003, 2250, 0.056, 0.04, 1.2, 1200);
          break;
      }
    };
  }

  window.dldPlay = function dldPlay(soundName) {
    if (!names.has(soundName)) return;
    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!context || context.state === 'closed') {
        context = new Audio();
        play = null;
      }
      const ctx = context;
      const requested = Date.now();
      function trigger() {
        // A blocked page-load cue must not replay on the first gesture.
        if (ctx !== context || ctx.state !== 'running' || Date.now() - requested > 200) return;
        if (!play) play = makeDesk(ctx);
        play(soundName);
      }
      if (ctx.state === 'running') trigger();
      else if (ctx.resume) Promise.resolve(ctx.resume()).then(trigger).catch(function () {});
    } catch (_) {
      // The desk remains playable when the browser disables audio.
    }
  };
})();

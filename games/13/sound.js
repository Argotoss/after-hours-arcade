(function () {
  'use strict';

  let ctx, master, score, waves, noise, solo;
  let enabled = false, away = false, timer, nextBar = 0, bar = 0;
  const live = new Set();
  const last = new Map();
  const active = () => enabled && !away && !document.hidden;
  const hz = key => 440 * Math.pow(2, (key - 69) / 12);
  const beat = 0.84;
  const vibrato = new Float32Array([0, 3, 0, -4, 0, 5, 0, -6, 0, 6, 0, -5, 0, 4, 0, -3, 0]);

  function bus(output, level) {
    const node = ctx.createGain();
    node.gain.value = level;
    node.connect(output);
    return node;
  }

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio();
    master = bus(ctx.destination, 0);
    score = bus(master, 0.5);

    // Two soft early reflections give the ensemble a little room.
    if (ctx.createStereoPanner) {
      for (const side of [-1, 1]) {
        const delay = ctx.createDelay(0.1);
        const pan = ctx.createStereoPanner();
        delay.delayTime.value = side < 0 ? 0.043 : 0.071;
        pan.pan.value = side * 0.68;
        score.connect(delay);
        delay.connect(pan);
        pan.connect(bus(master, 0.1));
      }
    }

    const wave = partials => ctx.createPeriodicWave(
      new Float32Array(partials.length), new Float32Array(partials)
    );
    waves = {
      bass: wave([0, 1, 0.65, 0.28, 0.12, 0.05, 0.03]),
      keys: wave([0, 1, 0.36, 0.15, 0.05, 0.035, 0.012]),
      reed: wave([0, 1, 0.08, 0.27, 0.035, 0.075, 0.012, 0.02]),
      bird: wave([0, 1, 0.09, 0.016])
    };
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    ctx.onstatechange = schedule;
  }

  function play(source, out, t, length, volume, attack, hold, filter) {
    const env = bus(out, 0);
    const gain = env.gain;
    gain.setValueAtTime(0, t);
    gain.linearRampToValueAtTime(volume, t + attack);
    if (hold) gain.linearRampToValueAtTime(volume * 0.78, t + length * hold);
    gain.exponentialRampToValueAtTime(volume * 0.008, t + length);
    gain.linearRampToValueAtTime(0, t + length + 0.012);
    if (filter) {
      source.connect(filter);
      filter.connect(env);
    } else {
      source.connect(env);
    }
    live.add(source);
    source.onended = () => live.delete(source);
    source.start(t);
    source.stop(t + length + 0.015);
  }

  function note(out, voice, key, t, length, volume) {
    const osc = ctx.createOscillator();
    const f = hz(key);
    osc.setPeriodicWave(waves[voice]);
    if (voice === 'reed') {
      osc.frequency.setValueAtTime(f * 0.98, t);
      osc.frequency.exponentialRampToValueAtTime(f, t + 0.09);
      osc.detune.setValueCurveAtTime(vibrato, t + 0.18, length - 0.18);
      play(osc, out, t, length, volume, 0.085, 0.62);
    } else {
      const bass = voice === 'bass';
      osc.frequency.setValueAtTime(f * (bass ? 1.017 : 1.002), t);
      osc.frequency.exponentialRampToValueAtTime(f, t + 0.055);
      // The upper partials of a struck string fade first.
      const tone = ctx.createBiquadFilter();
      tone.type = 'lowpass';
      tone.Q.value = -3;
      tone.frequency.setValueAtTime(f * 6, t);
      tone.frequency.exponentialRampToValueAtTime(f * 1.45, t + length * 0.46);
      play(osc, out, t, length, volume, bass ? 0.014 : 0.007, 0, tone);
    }
  }

  function rustle(out, t, length, from, to, volume, attack = 0.004) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = length > 0.98;
    source.playbackRate.value = 0.94 + Math.random() * 0.12;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(from, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + length);
    play(source, out, t, length, volume, attack, 0, filter);
  }

  // D minor, descending bass line, then a short turn through the relative major.
  // Each bar has a bass note, a piano voicing and an optional reed response.
  const chart = [
    [38, [53, 59, 64]], [37, [53, 57, 62], 69], [36, [53, 57, 64], 65],
    [35, [53, 57, 62]], [34, [53, 57, 62]], [33, [55, 58, 61], 64],
    [38, [53, 59, 64], 62], [45, [55, 58, 61]],
    [43, [53, 58, 69]], [36, [52, 58, 62], 67], [41, [52, 57, 60], 64],
    [34, [53, 57, 62]], [40, [55, 58, 62]], [33, [55, 58, 61], 65],
    [38, [53, 59, 64], 64], [33, [55, 58, 61]]
  ];

  function measure(t, index) {
    const [root, chord, reply] = chart[index % chart.length];
    const phase = index % 4;
    const at = b => t + beat * b;
    note(score, 'bass', root, t, 1.82, 0.098);
    if (phase !== 2) {
      const next = chart[(index + 1) % chart.length][0];
      const fifth = root === 37 ? 45 : root === 40 ? 46 : root + 7;
      note(score, 'bass', phase === 3 ? next - 1 : fifth,
        at(phase === 3 ? 3 : 2), 0.93, 0.056);
    }
    const comp = at([0.04, 0.65, 0.03, 1.65][phase]);
    chord.forEach((key, i) => {
      note(score, 'keys', key, comp + i * 0.019, 2.45, i === 2 ? 0.039 : 0.031);
    });
    if (reply && index % 32 < 24) {
      note(score, 'reed', reply, at(phase === 1 ? 2.65 : 0.68), 1.18, 0.034);
    }
    if (phase !== 3) rustle(score, at(1.02), 0.38, 3900, 1600, 0.03, 0.045);
    if (phase === 1) rustle(score, at(3.01), 0.24, 2300, 4500, 0.023, 0.027);
  }

  // The audio clock carries the beat across a suspended tab. Wake once per bar.
  function schedule() {
    // A late resume callback must leave the mute fade's suspension timer intact.
    if (!active()) return;
    clearTimeout(timer);
    if (ctx.state !== 'running') return;
    const now = ctx.currentTime;
    if (nextBar < now) nextBar = now + 0.08;
    if (nextBar <= now + 0.45) {
      measure(nextBar, bar++);
      nextBar += beat * 4;
    }
    timer = setTimeout(schedule, (nextBar - now - 0.35) * 1000);
  }

  function cylinder(out, t) {
    rustle(out, t, 0.09, 2100, 650, 0.17);
    rustle(out, t, 2.75, 2700, 1900, 0.046, 0.11);
    for (const offset of [0.19, 0.53, 0.98, 1.02, 1.58, 2.18]) {
      rustle(out, t + offset, 0.018, 3100, 1300, 0.045, 0.001);
    }
    // Two answering calls, with a grace note and a falling whistle.
    for (const [offset, length, low, high, end] of [
      [0.28, 0.15, 1190, 1568, 1510], [0.47, 0.12, 1460, 1760, 1700],
      [0.64, 0.4, 1610, 2093, 1970], [1.32, 0.09, 1530, 1780, 1650],
      [1.43, 0.15, 1630, 2100, 2050], [1.63, 0.14, 1760, 1900, 1760],
      [1.82, 0.46, 1590, 1760, 1175]
    ]) {
      const start = t + offset;
      const osc = ctx.createOscillator();
      osc.setPeriodicWave(waves.bird);
      osc.frequency.setValueAtTime(low, start);
      osc.frequency.exponentialRampToValueAtTime(high, start + length * 0.32);
      osc.frequency.exponentialRampToValueAtTime(end, start + length);
      play(osc, out, start, length, 0.046, 0.018, 0.74);
    }
  }

  const phrases = {
    witness: [50, 57], success: [62, 69, 76], miss: [60, 58], bluff: [49, 55, 53],
    closing: [45, 55, 58, 61, 64], won: [38, 57, 62, 66, 69, 76], lost: [38, 57, 53, 52, 50]
  };

  // The Meridian's effects share the score's mute, suspension and source
  // cleanup. Each is a single short event, driven by a specific mechanical cue.
  const stageEffects = {
    theatreBell(t) {
      rustle(master, t, 0.07, 2700, 680, 0.11);
      // The higher modes of a small struck bell fall away before its hum.
      for (const [frequency, duration, level] of [
        [294, 1.65, 0.05], [588, 1.21, 0.063], [703, 0.95, 0.036],
        [882, 0.85, 0.032], [1237, 0.44, 0.022], [1711, 0.27, 0.012]
      ]) {
        const partial = ctx.createOscillator();
        partial.frequency.setValueAtTime(frequency, t);
        play(partial, master, t, duration, level, 0.004);
      }
    },
    silkDraw(t) {
      rustle(master, t, 0.44, 1350, 4350, 0.078, 0.05);
      for (let i = 0; i < 7; i++) {
        const f = 2300 + i * 165;
        rustle(master, t + i * 0.052, 0.053, f, f * 0.45, 0.079);
      }
    },
    railClick(t) {
      rustle(master, t, 0.09, 670, 245, 0.13);
      note(master, 'keys', 47, t, 0.16, 0.052);
      note(master, 'keys', 64, t + 0.033, 0.1, 0.025);
    }
  };

  function cue(name) {
    if (!ctx || !active()) return;
    if (Object.prototype.hasOwnProperty.call(stageEffects, name)) {
      const t = ctx.currentTime + 0.008;
      if (t - last.get(name) < 0.26) return;
      last.set(name, t);
      stageEffects[name](t);
      return;
    }
    if (name !== 'paper' && name !== 'pin' && name !== 'song' &&
        !Object.prototype.hasOwnProperty.call(phrases, name)) return;
    const t = ctx.currentTime + 0.012;
    const long = ['song', 'closing', 'won', 'lost'].includes(name);
    if (t - last.get(name) < (long ? 0.65 : 0.07)) return;
    last.set(name, t);
    if (name === 'paper') {
      rustle(master, t, 0.18, 1200, 4300, 0.1, 0.035);
      rustle(master, t + 0.08, 0.24, 3900, 890, 0.12, 0.046);
    } else if (name === 'pin') {
      rustle(master, t, 0.055, 2900, 780, 0.18);
      note(master, 'keys', 83, t, 0.13, 0.043);
      note(master, 'keys', 64, t + 0.017, 0.11, 0.056);
    } else {
      if (long) {
        if (solo) solo.gain.setTargetAtTime(0, t, 0.018);
        solo = bus(master, 1);
        score.gain.cancelScheduledValues(t);
        score.gain.setTargetAtTime(0.09, t, 0.055);
        score.gain.setTargetAtTime(0.5, t + 2.5, 0.6);
      }
      if (name === 'song') return cylinder(solo, t);
      phrases[name].forEach((key, i) => {
        const when = t + i * (long ? 0.19 : 0.092);
        note(long ? solo : master, key < 48 ? 'bass' : 'keys', key, when,
          long ? 2.35 : 0.77, long ? 0.085 : 0.069);
      });
    }
  }

  function sync() {
    clearTimeout(timer);
    if (!ctx || ctx.state === 'closed') return;
    if (active()) {
      ctx.resume().then(schedule).catch(() => {});
    } else {
      ctx.suspend().catch(() => {});
    }
  }

  function enable(on) {
    if (on && !ctx) {
      try {
        init();
      } catch (_) {
        if (ctx && ctx.close) ctx.close().catch(() => {});
        ctx = null;
      }
    }
    if (!ctx) return;
    enabled = !!on;
    const now = ctx.currentTime;
    master.gain.setTargetAtTime(enabled ? 0.65 : 0, now, 0.008);
    if (!enabled) {
      clearTimeout(timer);
      for (const source of live) source.stop(now + 0.045);
      last.clear();
      solo = null;
      nextBar = 0;
      score.gain.cancelScheduledValues(now);
      score.gain.setValueAtTime(0.5, now);
      if (!away && !document.hidden && ctx.state === 'running') {
        timer = setTimeout(sync, 55);
        return;
      }
    }
    sync();
  }

  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { away = true; sync(); });
  window.addEventListener('pageshow', () => { away = false; sync(); });
  window.trialSound = { enable, cue };
}());

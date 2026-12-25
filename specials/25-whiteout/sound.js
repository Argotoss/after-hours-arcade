(function () {
  'use strict';

  let ctx, master, air, cutoff, rails, noise;
  let enabled = false, wind = 0, moving = false, paused = false;
  let lastWind, lastMoving, sleepTimer;
  const voices = new Set();
  const recent = Object.create(null);

  function gain(value, output) {
    const node = ctx.createGain();
    node.gain.value = value;
    node.connect(output);
    return node;
  }

  function loop(buffer, output) {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(output);
    source.start();
  }

  // Bake four slightly different pairs of wheel impacts into one quiet loop.
  function trackBuffer(rate) {
    const buffer = ctx.createBuffer(1, Math.round(rate * 2.4), rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < 8; i++) {
      const offset = Math.round(rate * (Math.floor(i / 2) * 0.6 + (i % 2) * 0.135));
      const level = (i % 2 ? 0.56 : 0.8) * (1 - 0.045 * (i % 3));
      for (let j = 0; j < rate * 0.16; j++) {
        const t = j / rate;
        data[offset + j] += level * (
          Math.sin((935 + i * 6) * t) * Math.exp(-36 * t) * 0.6 +
          Math.sin(3720 * t) * Math.exp(-72 * t) * 0.25 +
          (Math.random() - 0.5) * Math.exp(-115 * t) * 0.4
        );
      }
    }
    return buffer;
  }

  function init() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    ctx = new Audio();
    lastWind = lastMoving = undefined;
    master = gain(0, ctx.destination);
    air = gain(0, master);
    const breeze = gain(1, air);
    rails = gain(0, master);
    const rate = ctx.sampleRate;
    noise = ctx.createBuffer(1, rate * 3, rate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    cutoff = ctx.createBiquadFilter();
    cutoff.type = 'lowpass';
    cutoff.frequency.value = 450;
    cutoff.Q.value = -2;
    cutoff.connect(breeze);
    loop(noise, cutoff);

    // Independent slow swells in brightness and level keep the wind breathing.
    const gust = ctx.createOscillator();
    gust.frequency.value = 0.113;
    gust.connect(gain(155, cutoff.frequency));
    gust.start();
    const swell = ctx.createOscillator();
    swell.frequency.value = 0.071;
    swell.connect(gain(0.18, breeze.gain));
    swell.start();
    loop(trackBuffer(rate), rails);
  }

  function mix() {
    const strength = paused ? -1 : wind;
    const rolling = moving && !paused;
    if (strength === lastWind && rolling === lastMoving) return;
    const t = ctx.currentTime;
    if (strength !== lastWind) {
      air.gain.setTargetAtTime(paused ? 0 : 0.046 + wind * 0.12, t, paused ? 0.045 : 0.2);
      cutoff.frequency.setTargetAtTime(420 + wind * 860, t, 0.5);
      lastWind = strength;
    }
    if (rolling !== lastMoving) {
      rails.gain.setTargetAtTime(rolling ? 0.065 : 0, t, 0.045);
      lastMoving = rolling;
    }
  }

  function scene(value, inMotion, isPaused) {
    wind = Math.round(Math.max(0, Math.min(1, Number(value) || 0)) * 50) / 50;
    moving = !!inMotion;
    paused = !!isPaused;
    if (enabled) mix();
  }

  function changeState(method) {
    try {
      const result = ctx[method]();
      if (result && result.catch) result.catch(function () {});
    } catch (_) { /* Older browsers may lack suspend or resume. */ }
  }

  function enable(on) {
    clearTimeout(sleepTimer);
    try {
      if (!on) {
        enabled = false;
        if (!ctx) return;
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.008);
        for (const voice of voices) voice.stop(ctx.currentTime + 0.045);
        for (const key in recent) delete recent[key];
        sleepTimer = setTimeout(function () {
          if (!enabled && ctx) changeState('suspend');
        }, 90);
        return;
      }
      if (!ctx || ctx.state === 'closed') init();
      if (ctx.state !== 'running') changeState('resume');
      enabled = true;
      master.gain.setTargetAtTime(0.75, ctx.currentTime, 0.018);
      mix();
    } catch (_) {
      enabled = false;
      if (ctx) changeState('close');
      ctx = null;
      voices.clear();
    }
  }

  function envelope(source, input, start, attack, duration, level, hold = 0) {
    const volume = gain(0, master);
    input.connect(volume);
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(level, start + attack);
    if (hold) volume.gain.linearRampToValueAtTime(level * 0.83, start + attack + hold);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    voices.add(source);
    source.onended = function () { voices.delete(source); };
    source.start(start);
    source.stop(start + duration + 0.01);
  }

  function tone(start, hz, level, duration, endHz = hz, attack = 0.006, hold = 0) {
    const osc = ctx.createOscillator();
    osc.frequency.setValueAtTime(hz, start);
    osc.frequency.exponentialRampToValueAtTime(endHz, start + duration * 0.65);
    envelope(osc, osc, start, attack, duration, level, hold);
  }

  function hiss(start, hz, level, duration) {
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = 0.85;
    source.connect(filter);
    envelope(source, filter, start, 0.003, duration, level);
  }

  function bell(t, hz, volume) {
    tone(t, hz, volume, 0.83);
    tone(t, hz * 2.01, volume * 0.22, 0.36);
  }

  function horn(t) {
    // A slowly beating pair of reeds, with a faint return across the water.
    tone(t, 107, 0.109, 2.8, 110, 0.29, 0.62);
    tone(t, 109, 0.072, 2.6, 111.3, 0.34, 0.55);
    tone(t, 215, 0.058, 2.35, 220, 0.27, 0.52);
    tone(t, 324, 0.023, 1.9, 330, 0.32, 0.39);
    tone(t + 1.12, 109, 0.032, 2.55, 110, 0.36);
    tone(t + 1.12, 218, 0.015, 2.1, 220, 0.33);
  }

  function play(kind) {
    if (!enabled || ctx.state === 'closed' || voices.size >= 36) return;
    const t = ctx.currentTime;
    const gap = kind === 'horn' ? 2.5 : kind === 'warn' ? 0.65 : 0.045;
    if (t - recent[kind] < gap) return;
    recent[kind] = t;
    switch (kind) {
      case 'switch':
        hiss(t, 2550, 0.21, 0.066);
        tone(t, 470, 0.08, 0.08, 240, 0.002);
        hiss(t + 0.048, 1100, 0.17, 0.11);
        tone(t + 0.048, 210, 0.1, 0.14, 135);
        break;
      case 'depart':
        hiss(t, 1250, 0.16, 0.68);
        bell(t, 440, 0.069);
        bell(t + 0.155, 659.25, 0.057);
        break;
      case 'plow':
        hiss(t, 470, 0.32, 0.84);
        hiss(t + 0.09, 1900, 0.11, 0.62);
        tone(t, 150, 0.09, 0.42, 68);
        break;
      case 'fuel':
        tone(t, 285, 0.086, 0.19, 440);
        bell(t + 0.1, 659.25, 0.07);
        break;
      case 'evac':
        [329.63, 493.88, 587.33].forEach((hz, i) => bell(t + i * 0.115, hz, 0.075));
        break;
      case 'warn':
        tone(t, 523.25, 0.063, 0.28, 493.88);
        tone(t + 0.24, 523.25, 0.06, 0.33, 493.88);
        break;
      case 'fail':
        tone(t, 220, 0.1, 1.6, 110, 0.04);
        tone(t + 0.18, 164.81, 0.085, 1.9, 82.4, 0.06);
        break;
      case 'win':
        [293.66, 369.99, 440, 659.25, 880].forEach((hz, i) => bell(t + i * 0.145, hz, 0.077));
        tone(t + 0.44, 146.83, 0.088, 2.7, 146.83, 0.15);
        break;
      case 'horn':
        horn(t);
        break;
    }
  }

  window.WJSound = { enable, scene, play };
})();

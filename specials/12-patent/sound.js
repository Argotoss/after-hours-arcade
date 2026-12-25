(function () {
  'use strict';

  let context, output, noise;
  let muted = false;
  const voices = new Set();
  // Two pentatonic phrases resolve an octave above the starting E.
  const phrase = [0, 4, 7, 9, 7, 12, 9, 4, 2, 7, 9, 12,
                  4, 7, 12, 14, 12, 9, 7, 9, 12, 16, 14, 7, 12];

  function prepare() {
    if (!context || context.state === 'closed') {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return false;
      context = new Audio();
      output = context.createGain();
      output.gain.value = 0.48;
      output.connect(context.destination);
      noise = context.createBuffer(1, Math.ceil(context.sampleRate * 0.5), context.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (context.state !== 'running') {
      const pending = context.resume();
      if (pending) pending.catch(function () {});
    }
    return true;
  }

  function play(name, step = 0) {
    if (muted) return;
    try {
      if (!prepare()) return;
      const ctx = context;
      const start = ctx.currentTime + 0.004;
      const note = 329.63 * Math.pow(2, phrase[Math.max(0, Math.min(24, step | 0))] / 12);

      function voice(source, tail, delay, duration, level, attack, offset) {
        const t = start + delay;
        const amp = ctx.createGain();
        amp.gain.setValueAtTime(0, t);
        amp.gain.linearRampToValueAtTime(level, t + attack);
        // Let swells and glides speak before the short release.
        if (attack >= 0.012) amp.gain.linearRampToValueAtTime(level * 0.48, t + duration * 0.62);
        amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        tail.connect(amp);
        amp.connect(output);
        source.onended = function () {
          voices.delete(source);
          source.disconnect();
          if (source !== tail) tail.disconnect();
          amp.disconnect();
        };
        if (offset === undefined) source.start(t);
        else source.start(t, offset);
        voices.add(source);
        source.stop(t + duration + 0.005);
      }

      function tone(hz, duration, level, delay = 0, end = hz, type = 'sine', attack = 0.003) {
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(hz, start + delay);
        if (hz !== end) {
          const glide = attack >= 0.012 ? 0.58 : 0.32;
          osc.frequency.exponentialRampToValueAtTime(end, start + delay + duration * glide);
        }
        voice(osc, osc, delay, duration, level, attack);
      }

      function air(hz, duration, level, delay = 0, end = hz, attack = 0.002) {
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 0.85;
        filter.frequency.setValueAtTime(hz, start + delay);
        filter.frequency.exponentialRampToValueAtTime(end, start + delay + duration);
        src.connect(filter);
        voice(src, filter, delay, duration, level, attack, Math.random() * (noise.duration - duration));
      }

      function knock(delay = 0, hz = 260, level = 0.16) {
        tone(hz, 0.072, level, delay, hz * 0.58, 'triangle');
        air(2450, 0.036, level * 1.4, delay);
      }

      function chime(hz, delay = 0, duration = 0.32, level = 0.13) {
        tone(hz, duration, level, delay);
        tone(hz * 2.01, duration * 0.45, level * 0.3, delay);
        tone(hz * 3.94, duration * 0.2, level * 0.1, delay);
      }

      switch (name) {
        case 'pick':
          air(3200, 0.035, 0.13);
          tone(540, 0.095, 0.13, 0, 880, 'triangle');
          break;
        case 'place':
          knock(0, 355);
          tone(660, 0.12, 0.09, 0.015);
          break;
        case 'remove':
          tone(520, 0.115, 0.13, 0, 250, 'triangle');
          air(2400, 0.075, 0.12, 0, 850);
          break;
        case 'run':
          knock(0, 180);
          knock(0.048, 410, 0.12);
          chime(493.88, 0.065, 0.17);
          chime(659.25, 0.15);
          break;
        case 'fall':
          tone(note * 1.42, 0.17, 0.085, 0, note * 0.75, 'sine', 0.018);
          knock(0.13, 220, 0.12);
          tone(note, 0.14, 0.09, 0.13);
          break;
        case 'belt':
          for (let i = 0; i < 4; i++) knock(i * 0.043, 310 + i * 36, 0.085 - i * 0.012);
          tone(note, 0.21, 0.115, 0, note, 'triangle');
          break;
        case 'fan':
          air(700, 0.31, 0.25, 0, 3500, 0.055);
          tone(note * 0.75, 0.24, 0.105, 0, note, 'sine', 0.05);
          break;
        case 'lift':
          tone(note / 2, 0.21, 0.125, 0, note, 'triangle', 0.025);
          knock(0.16, 390, 0.08);
          chime(note, 0.16, 0.22, 0.095);
          break;
        case 'ramp':
          air(1650, 0.19, 0.15, 0, 480, 0.015);
          tone(note, 0.19, 0.105, 0, note / 2, 'triangle', 0.014);
          knock(0.135, 305, 0.09);
          break;
        case 'chute':
          air(3100, 0.24, 0.18, 0, 540, 0.023);
          tone(note * 2, 0.18, 0.075, 0, note, 'sine', 0.024);
          chime(note, 0.135, 0.19, 0.11);
          break;
        case 'magnet':
          tone(note / 2, 0.2, 0.105, 0, note, 'sine', 0.06);
          tone(note * 1.5, 0.2, 0.065, 0, note, 'sine', 0.06);
          knock(0.14, 525, 0.135);
          break;
        case 'bell':
          knock(0, 620, 0.07);
          chime(note * 2, 0, 0.78, 0.16);
          tone(note * 4.76, 0.28, 0.028);
          break;
        case 'heater':
          air(900, 0.32, 0.23, 0, 4400, 0.035);
          tone(note / 2, 0.24, 0.12, 0, note, 'triangle', 0.03);
          air(4200, 0.03, 0.12, 0.08);
          air(3500, 0.024, 0.14, 0.145);
          break;
        case 'cooler':
          air(5200, 0.26, 0.135, 0, 1700, 0.025);
          chime(note * 2, 0, 0.24, 0.07);
          chime(note, 0.085, 0.36, 0.1);
          break;
        case 'press':
          air(2600, 0.13, 0.17, 0, 580, 0.012);
          knock(0.085, 165, 0.24);
          tone(note, 0.19, 0.11, 0.09, note, 'triangle');
          break;
        case 'win':
        case 'final': {
          const notes = name === 'win' ? [329.63, 415.30, 493.88, 659.25] :
            [329.63, 415.30, 493.88, 659.25, 830.61, 987.77, 1318.51];
          notes.forEach(function (hz, i) {
            chime(hz, i * 0.082, i === notes.length - 1 ? 0.85 : 0.36, 0.12);
          });
          tone(164.81, 0.62, 0.14, (notes.length - 1) * 0.082);
          break;
        }
        case 'fail':
          tone(392, 0.18, 0.14, 0, 330, 'triangle');
          tone(294, 0.31, 0.14, 0.125, 196, 'triangle');
          knock(0.29, 160, 0.095);
          break;
        case 'page':
          air(1000, 0.19, 0.23, 0, 3900, 0.035);
          air(3400, 0.155, 0.16, 0.075, 1300, 0.02);
          break;
        case 'stamp':
          tone(152, 0.155, 0.24, 0, 72, 'triangle');
          air(1200, 0.095, 0.35);
          knock(0.038, 270, 0.125);
          break;
      }
    } catch (_) {
      // Audio may be unavailable or blocked by the host.
    }
  }

  function mute(value) {
    muted = !!value;
    if (!output || context.state === 'closed') return;
    try {
      const now = context.currentTime;
      output.gain.cancelScheduledValues(now);
      output.gain.setTargetAtTime(muted ? 0 : 0.48, now, 0.003);
      if (muted) voices.forEach(function (source) { source.stop(now + 0.016); });
    } catch (_) {}
  }

  window.PatentSound = { play, mute };
})();

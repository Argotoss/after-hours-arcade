(function () {
  'use strict';

  let context, noise, output;
  const active = new Set();

  function sound(cue) {
    if (cue === 'mute') {
      // Disconnect first so even strikes scheduled for later fall silent.
      if (output) {
        try { output.disconnect(); } catch (_) { /* Context was closed. */ }
      }
      output = null;
      for (const source of active) {
        try { source.stop(); } catch (_) { /* Already ended. */ }
      }
      active.clear();
      return;
    }
    if (!['type', 'paper', 'press', 'stamp', 'dawn'].includes(cue)) return;

    try {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!context || context.state === 'closed') {
        context = new Audio();
        noise = output = null;
      }
      const ctx = context;
      if (ctx.state !== 'running') {
        const resume = ctx.resume();
        if (resume) resume.catch(function () {});
      }
      if (!output) {
        output = ctx.createGain();
        output.gain.value = 0.32;
        output.connect(ctx.destination);
      }
      const now = ctx.currentTime;

      function play(source, node, delay, attack, length, level, offset) {
        const at = now + delay;
        const volume = ctx.createGain();
        volume.gain.setValueAtTime(0, at);
        volume.gain.linearRampToValueAtTime(level, at + attack);
        volume.gain.exponentialRampToValueAtTime(0.0001, at + length);
        node.connect(volume);
        volume.connect(output);
        source.onended = function () {
          active.delete(source);
          source.disconnect();
          if (node !== source) node.disconnect();
          volume.disconnect();
        };
        if (offset === undefined) source.start(at);
        else source.start(at, offset);
        active.add(source);
        source.stop(at + length + 0.005);
      }

      function note(delay, hz, end, length, level, attack = 0.003, wave = 'sine') {
        const oscillator = ctx.createOscillator();
        oscillator.type = wave;
        oscillator.frequency.setValueAtTime(hz, now + delay);
        oscillator.frequency.exponentialRampToValueAtTime(end, now + delay + length * 0.55);
        play(oscillator, oscillator, delay, attack, length, level);
      }

      function brush(delay, hz, end, length, level, attack = 0.003, q = 0.9) {
        if (!noise) {
          noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
          const samples = noise.getChannelData(0);
          for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        }
        const grain = ctx.createBufferSource();
        grain.buffer = noise;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = q;
        filter.frequency.setValueAtTime(hz, now + delay);
        filter.frequency.exponentialRampToValueAtTime(end, now + delay + length);
        grain.connect(filter);
        play(grain, filter, delay, attack, length, level, Math.random() * (1 - length));
      }

      switch (cue) {
        case 'type': {
          const pitch = 0.94 + Math.random() * 0.12;
          brush(0, 3300, 1100, 0.044, 0.24, 0.001);
          note(0, 590 * pitch, 275 * pitch, 0.058, 0.17, 0.001, 'triangle');
          note(0.007, 1710 * pitch, 1670 * pitch, 0.083, 0.043);
          brush(0.034, 900, 600, 0.045, 0.13);
          break;
        }
        case 'paper':
          brush(0, 1500, 4300, 0.16, 0.16, 0.033);
          brush(0.055, 670, 2300, 0.34, 0.27, 0.098, 0.55);
          brush(0.155, 4100, 850, 0.27, 0.14, 0.04);
          brush(0.284, 1150, 450, 0.13, 0.24, 0.009);
          break;
        case 'press':
          brush(0, 320, 1250, 0.56, 0.34, 0.12, 0.55);
          brush(0.18, 1650, 390, 0.43, 0.22, 0.09);
          for (const t of [0, 0.068, 0.129, 0.186, 0.24, 0.296, 0.36]) {
            note(t, 148, 77, 0.105, 0.115, 0.006, 'triangle');
            brush(t, 720, 440, 0.075, 0.13);
          }
          note(0.433, 174, 54, 0.29, 0.38, 0.003, 'triangle');
          brush(0.432, 2100, 340, 0.16, 0.38);
          note(0.485, 330, 205, 0.14, 0.115);
          note(0.586, 1176, 1174, 0.96, 0.123);
          note(0.586, 1181, 1180, 0.65, 0.056);
          note(0.586, 2875, 2875, 0.24, 0.028);
          break;
        case 'stamp':
          brush(0, 760, 420, 0.105, 0.15, 0.029);
          note(0.052, 178, 63, 0.225, 0.39, 0.002, 'triangle');
          note(0.052, 301, 142, 0.118, 0.18);
          brush(0.052, 1480, 480, 0.132, 0.43, 0.002, 0.5);
          brush(0.191, 880, 2150, 0.087, 0.14, 0.011);
          break;
        case 'dawn':
          for (const [time, hz, level] of [[0, 146.83, 0.16], [0.063, 220, 0.12],
            [0.17, 369.99, 0.115], [0.31, 440, 0.095], [0.54, 587.33, 0.13]]) {
            note(time, hz, hz, 1.94, level, 0.04);
            note(time, hz * 2.002, hz * 2, 0.87, level * 0.29, 0.016);
            note(time, hz * 3, hz * 3, 0.37, level * 0.09, 0.008);
          }
          break;
      }
    } catch (_) { /* The cabinet also works without audio. */ }
  }

  const paper = `
    <path d="M37 69a19 19 0 0 1 38 0Z"/>
    <path d="M33 69 14 67l20-1zm1-5-8-3 9 1zm2-6-4-3 6 1zm5-5-2-3 5 1zm6-4 1-3 2 2zm7-3 2-4 2 4zm7 0 4-5-1 6zm6 2 9-9-6 10zm5 4 20-16-17 19zm5 5 12-4-11 7zm2 6 18-2-18 5zm0 5 10 1H79Z"/>
    <path fill-rule="evenodd" d="M3 37Q18 40 33 37L24 31l9 2-13-8 12 4-16-10 14 5L8 9Q41 12 57 31C64 27 71 27 76 32L87 34 74 36Q68 41 59 41 52 42 46 48L38 49 23 62l7-10-19 9 14-13L4 51l14-7ZM23 14Q41 22 52 32 43 19 23 14ZM34 26 48 35 42 29ZM23 43Q43 44 59 36 42 48 23 43ZM67 32a1.65 1.65 0 1 0 3.3 0 1.65 1.65 0 1 0-3.3 0Z"/>
    <path d="M3 75Q13 68 25 72T47 72Q55 69 67 72T97 71Q85 81 67 76T43 77Q35 81 22 76T3 75ZM10 81Q20 78 30 81T49 80Q57 77 70 81T91 79Q82 87 69 84T47 84Q39 88 27 84T10 81ZM25 88Q33 91 45 87T67 87L78 89Q67 91 58 89T40 92Q31 92 25 88Z"/>
  `;

  const sprig = `
    <path d="M48 85Q16 74 20 40" fill="none" stroke="currentColor" stroke-width="1.7"/>
    <path d="M20 46Q15 36 24 29 25 39 20 46ZM20 55Q11 51 12 41 20 47 20 55ZM21 55Q20 45 29 41 28 49 21 55ZM24 65Q14 61 12 53 22 56 24 65ZM25 64Q21 55 31 50 31 59 25 64ZM31 74Q20 74 16 65 26 66 31 74ZM31 72Q24 65 33 60 35 67 31 72ZM40 81Q30 84 23 76 32 75 40 81ZM41 79Q33 76 36 68 43 72 41 79Z"/>
    <path d="M31 36 42 32v5l-13 3Zm1-9 10 3-11 1Z"/>
  `;
  const star = '<path d="M0 -5 1.4 -1.6 5 -1.5 2.1 .9 3.1 4.4 0 2.4 -3.1 4.4 -2.1 .9 -5 -1.5 -1.4 -1.6Z"/>';
  const state = `
    <g fill="none" stroke="currentColor">
      <circle cx="50" cy="50" r="47" stroke-width="3"/>
      <circle cx="50" cy="50" r="43" stroke-width="1.4"/>
    </g>
    <g transform="translate(50 13.5)">${star}</g>
    <g transform="translate(34 18) scale(.8)">${star}</g>
    <g transform="translate(66 18) scale(.8)">${star}</g>
    ${sprig}<g transform="translate(100 0) scale(-1 1)">${sprig}</g>
    <path d="M49 21h2v3l8 6H41l8-6ZM44 31h3v7h6v-7h3v7h5v3H39v-3h5Z"/>
    <path d="m50 32 1.6 2.5L50 37l-1.6-2.5Z"/>
    <path fill-rule="evenodd" d="M44 43H56L60 69H40ZM46 46l-1 8 9-4-.5-4ZM44 60l-1 6 13-6-.6-5Z"/>
    <path d="M39 71h22l2 4H37ZM42 77h16l-8 4Zm8 6 4 3-4 3-4-3Z"/>
  `;

  const press = `
    <path d="M15 19 58 8l2 6-43 11ZM22 27l35-9-3 7-11 3 3 8-10 3-3-9-8 2Z"/>
    <path d="M9 33h6l12 24 6-4-7-13 25-8 2 6-16 5 6 12 7-2q0 14 9 20l-3 6H32ZM59 71l18-1 4 10H54Z"/>
    <path d="M18 78h65v6h-5l4 9H69l-3-9H35l-3 9H19l4-9h-5Z"/>
    <g fill="none" stroke="currentColor">
      <circle cx="71" cy="52" r="20" stroke-width="6"/>
      <path d="M51 52h40M61 35l20 34M61 69l20-34" stroke-width="4"/>
    </g>
    <circle cx="71" cy="52" r="6"/>
    <path d="m63 32 4-20 6 1-3 18ZM9 36 4 34l2-5 8 1 2 5Z"/>
    <circle cx="70" cy="12" r="5"/>
  `;

  function emblem(kind) {
    const art = kind === 'state' ? state : kind === 'press' ? press : paper;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true" focusable="false">${art}</svg>`;
  }

  window.MorningCraft = { sound, emblem };
}());

/* Each pin lifts a tuned steel tongue. Separate dampers keep repeated notes
   from piling up, even on a completely punched roll. */
(() => {
  'use strict';
  const frequencies = [76, 74, 72, 69, 67, 64, 62, 60, 52, 48, 45]
    .map(midi => 440 * 2 ** ((midi - 69) / 12));
  let context, output, limiter, bank, idleTimer;
  let volume = .6;
  let active = false;
  let epoch = 0;

  function newBank() {
    const dry = context.createGain();
    const gate = context.createGain();
    const delay = context.createDelay(1);
    const felt = context.createBiquadFilter();
    const echo = context.createGain();
    const feedback = context.createGain();
    felt.type = 'lowpass';
    felt.frequency.value = 2300;
    felt.Q.value = .45;
    delay.delayTime.value = .286;
    echo.gain.value = .155;
    feedback.gain.value = .16;
    dry.connect(gate);
    dry.connect(delay);
    delay.connect(felt);
    felt.connect(echo);
    felt.connect(feedback);
    feedback.connect(delay);
    echo.connect(gate);
    gate.connect(limiter);
    return {dry, gate, voices: new Map(), nodes: [dry, delay, felt, echo, feedback, gate]};
  }

  function build() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw new Error('Web Audio is unavailable.');
    context = new Audio({latencyHint: 'interactive'});
    output = context.createGain();
    output.gain.value = volume * .77;
    limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -18;
    limiter.knee.value = 12;
    limiter.ratio.value = 6;
    limiter.attack.value = .005;
    limiter.release.value = .22;
    limiter.connect(output);
    output.connect(context.destination);
    bank = newBank();
  }

  function idleAfter(milliseconds) {
    clearTimeout(idleTimer);
    if (!active && context) {
      idleTimer = setTimeout(() => {
        if (!active && context.state === 'running') context.suspend().catch(() => {});
      }, milliseconds);
    }
  }

  // This is reached from a play, key or punch gesture only.
  async function wake() {
    clearTimeout(idleTimer);
    if (document.hidden) return false;
    const requested = epoch;
    if (!context || context.state === 'closed') build();
    if (context.state !== 'running') await context.resume();
    if (requested !== epoch || document.hidden) return false;
    if (context.state !== 'running') throw new Error('Audio could not start.');
    idleAfter(3500);
    return true;
  }

  function setVolume(value) {
    volume = Math.min(1, Math.max(0, value));
    if (output) output.gain.setTargetAtTime(volume * .77, context.currentTime, .014);
  }

  function strike(row, when, weight) {
    const bass = row >= 8;
    const frequency = frequencies[row];
    const note = context.createGain();
    const pan = context.createStereoPanner ? context.createStereoPanner() : context.createGain();
    if (pan.pan) pan.pan.value = bass ? -.07 : (.33 - row * .087);
    const owned = bank;
    const previous = owned.voices.get(row);
    if (previous) previous.damp(when);
    note.connect(pan);
    pan.connect(owned.dry);

    const oscillators = [];
    let left = 0;
    const voice = {
      damp(time) {
        note.gain.setTargetAtTime(0, time, .023);
        for (const osc of oscillators) {
          if (osc.endTime > time + .14) {
            osc.stop(time + .14);
            osc.endTime = time + .14;
          }
        }
      }
    };
    owned.voices.set(row, voice);

    function partial(ratio, peak, attack, length, type = 'sine') {
      const osc = context.createOscillator();
      const envelope = context.createGain();
      const fundamental = frequency * ratio;
      osc.type = type;
      osc.frequency.setValueAtTime(fundamental * (bass ? 1.009 : 1.003), when);
      osc.frequency.exponentialRampToValueAtTime(fundamental, when + .052);
      const level = Math.max(.0005, peak * weight);
      envelope.gain.setValueAtTime(0, when);
      envelope.gain.linearRampToValueAtTime(level, when + attack);
      envelope.gain.exponentialRampToValueAtTime(level * .25, when + length * .28);
      envelope.gain.exponentialRampToValueAtTime(.000025, when + length);
      osc.connect(envelope);
      envelope.connect(note);
      oscillators.push(osc);
      left++;
      osc.onended = () => {
        osc.disconnect();
        envelope.disconnect();
        if (--left === 0) {
          if (owned.voices.get(row) === voice) owned.voices.delete(row);
          note.disconnect();
          pan.disconnect();
        }
      };
      osc.endTime = when + length + .02;
      osc.start(when);
      osc.stop(osc.endTime);
    }

    if (bass) {
      partial(1, .185, .031, 2.45);
      partial(1.002, .047, .039, 1.82, 'triangle');
      partial(2.003, .064, .018, 1.21);
    } else {
      partial(1, .139, .006, 1.65 + row * .065);
      partial(2.006, .037, .004, .63);
      partial(3.017, .015, .003, .32);
      partial(5.36, .009, .002, .083);
    }
  }

  function chord(rows, time, accent = 1) {
    if (!context || document.hidden || !rows.length) return;
    if (!bank) bank = newBank();
    const start = Math.max(context.currentTime + .002, time);
    const gain = accent / Math.sqrt(1 + .68 * (rows.length - 1));
    rows.forEach((row, i) => strike(row, start + i * .0028, gain));
    if (!active) idleAfter(3500);
  }

  function silence(hidden = false) {
    epoch++;
    clearTimeout(idleTimer);
    if (!context) return;
    if (bank) {
      const old = bank;
      bank = null;
      const now = context.currentTime;
      for (const voice of old.voices.values()) voice.damp(now);
      old.gate.gain.setTargetAtTime(0, now, .006);
      const disconnect = () => old.nodes.forEach(node => node.disconnect());
      if (hidden) disconnect();
      else setTimeout(disconnect, 55);
    }
    if (hidden) {
      if (context.state !== 'closed') context.suspend().catch(() => {});
    } else idleAfter(200);
  }

  window.dustSound = {
    wake, chord, silence, setVolume,
    dampBass() {
      if (!bank) return;
      for (const [row, voice] of bank.voices) {
        if (row >= 8) voice.damp(context.currentTime);
      }
    },
    ready: () => context?.state === 'running',
    now: () => context ? context.currentTime : 0,
    setPlaying(value) {
      active = value;
      if (value) clearTimeout(idleTimer);
    }
  };
})();

// Kiln — all sounds are short, locally synthesized gestures.
(function () {
  'use strict';

  let audio, noise, mix, suspendTimer;
  const intervals = {
    rub: 0.044, tap: 0.06, cut: 0.1, glaze: 0.16, fire: 2.5,
    reveal: 0.65, keep: 0.2, win: 1.6, match: 0.32
  };

  function enabled() {
    return !!mix && audio.state !== 'closed';
  }

  function mute() {
    const old = mix;
    mix = null;
    if (!old || audio.state === 'closed') return;

    const now = audio.currentTime;
    old.bus.gain.setTargetAtTime(0, now, 0.006);
    for (const source of old.sources) source.stop(now + 0.04);
    // A quick second toggle gets its own bus. Never resume an old firing.
    suspendTimer = window.setTimeout(function () {
      if (audio.state === 'running') audio.suspend().catch(() => {});
    }, 60);
    if (!old.sources.size) old.bus.disconnect();
  }

  function toggle() {
    if (enabled()) {
      mute();
      return false;
    }

    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return false;
      window.clearTimeout(suspendTimer);
      if (!audio || audio.state === 'closed') {
        audio = new Context();
        noise = null;
      }
      if (!noise) {
        const buffer = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        noise = buffer;
      }

      const bus = audio.createGain();
      bus.gain.value = 0.36;
      bus.connect(audio.destination);
      const session = { bus, sources: new Set(), next: Object.create(null) };
      mix = session;
      if (audio.state !== 'running') {
        audio.resume().catch(function () {
          if (mix === session) mute();
        });
      }
      return true;
    } catch {
      mute();
      return false;
    }
  }

  // Ringing clay decays exponentially. Friction and air use a softer linear tail.
  function voice(source, output, at, peak, duration, attack, hold) {
    const session = mix;
    const end = at + duration;
    const envelope = audio.createGain();
    const gain = envelope.gain;
    gain.setValueAtTime(0, at);
    gain.linearRampToValueAtTime(peak, at + attack);
    if (hold === undefined) {
      gain.exponentialRampToValueAtTime(peak * 0.001, end - 0.005);
    } else if (hold > 0) {
      gain.setValueAtTime(peak, at + attack + hold);
    }
    gain.linearRampToValueAtTime(0, end);
    output.connect(envelope);
    envelope.connect(session.bus);
    source.onended = function () {
      session.sources.delete(source);
      source.disconnect();
      envelope.disconnect();
      if (session !== mix && !session.sources.size) session.bus.disconnect();
    };
    if (source.buffer) source.start(at, Math.random() * (noise.duration - duration));
    else source.start(at);
    session.sources.add(source);
    source.stop(end);
  }

  function tone(at, hz, peak, duration, to = hz, attack = 0.005) {
    const osc = audio.createOscillator();
    osc.frequency.setValueAtTime(hz, at);
    if (to !== hz) osc.frequency.exponentialRampToValueAtTime(to, at + duration * 0.38);
    voice(osc, osc, at, peak, duration, attack);
  }

  function brush(at, from, to, peak, duration, attack, hold = 0) {
    const source = audio.createBufferSource();
    source.buffer = noise;
    const band = audio.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 0.8;
    band.frequency.setValueAtTime(from, at);
    band.frequency.exponentialRampToValueAtTime(to, at + duration);
    source.connect(band);
    voice(source, band, at, peak, duration, attack, hold);
  }

  // A faint inharmonic partial gives the fired rim its ceramic edge.
  function rim(at, hz, peak, duration) {
    tone(at, hz, peak, duration);
    tone(at, hz * 2.71, peak * 0.15, duration * 0.26);
  }

  function play(name, amount = 0.5) {
    if (!enabled() || !Object.prototype.hasOwnProperty.call(intervals, name)) return;
    const t = audio.currentTime;
    if (t < mix.next[name]) return;
    const a = Number.isFinite(amount) ? Math.min(1, Math.max(0, amount)) : 0.5;
    if (name === 'rub' && a === 0) return;
    mix.next[name] = t + intervals[name];
    const level = 0.55 + 0.45 * a;

    switch (name) {
      case 'rub': {
        // Overlapping grains follow motion and expire even if pointer-up is lost.
        const centre = 310 + 540 * a + Math.random() * 55;
        brush(t, centre, centre * 0.83, 0.21 * Math.sqrt(a), 0.155, 0.042, 0.018);
        break;
      }
      case 'tap': {
        const body = 175 + 50 * a + Math.random() * 7;
        tone(t, body, 0.21 * level, 0.18, body * 0.76);
        tone(t, body * 2.18, 0.052 * level, 0.095);
        brush(t, 1040, 410, 0.32 * level, 0.075, 0.004);
        break;
      }
      case 'cut':
        brush(t, 2100, 340, 0.29 * level, 0.235, 0.013);
        tone(t + 0.085, 415, 0.082 * level, 0.175, 218);
        break;
      case 'glaze':
        brush(t, 530, 1350, 0.15 * level, 0.46, 0.08);
        tone(t + 0.025, 310, 0.115 * level, 0.32, 440, 0.018);
        tone(t + 0.154, 545, 0.06 * level, 0.37, 659, 0.013);
        break;
      case 'fire':
        brush(t, 145, 355, 0.5 * level, 2.5, 0.48, 1.06);
        brush(t + 0.23, 920, 260, 0.13 * level, 2.27, 0.69, 0.3);
        for (const offset of [0.24, 0.51, 0.59, 1.04, 1.48, 1.61, 2.08]) {
          const ember = t + offset + Math.random() * 0.055;
          const heat = 0.06 + Math.random() * 0.1;
          brush(ember, 1100 + Math.random() * 1300, 520, heat * level, 0.062, 0.003);
        }
        break;
      case 'reveal':
        rim(t, 293.66, 0.14 * level, 1.55);
        rim(t + 0.135, 440, 0.105 * level, 1.38);
        rim(t + 0.32, 659.25, 0.067 * level, 1.15);
        break;
      case 'keep':
        tone(t, 166, 0.18 * level, 0.22, 139);
        rim(t + 0.023, 587.33, 0.074 * level, 0.68);
        break;
      case 'match':
        rim(t, 440, 0.09 * level, 0.63);
        rim(t + 0.085, 587.33, 0.075 * level, 0.81);
        break;
      case 'win':
        rim(t, 220, 0.145 * level, 1.9);
        rim(t + 0.17, 369.99, 0.105 * level, 1.61);
        rim(t + 0.315, 440, 0.094 * level, 1.73);
        rim(t + 0.56, 587.33, 0.086 * level, 1.92);
        break;
    }
  }

  window.kilnSound = { toggle, enabled, play, rub(amount) { play('rub', amount); } };
})();

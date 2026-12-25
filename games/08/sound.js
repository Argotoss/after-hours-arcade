(() => {
  "use strict";

  const page = globalThis.document;
  const beat = 60 / 84;
  const hz = key => 440 * 2 ** ((key - 69) / 12);
  let audio, music, effects, pending;
  let enabled = false, running = false;
  let sleeping = false, waking = false;
  let voices = 0, bar = 0, reply = 0;

  const audible = () => enabled && audio && audio.state !== "closed" && !page?.hidden;
  function rest() {
    if (voices || waking || sleeping || audio?.state !== "running" || !audio.suspend) return;
    sleeping = true;
    audio.suspend()?.catch(() => { sleeping = false; });
  }

  // A device interruption can freeze the audio clock. Wait for it to resume
  // before scheduling notes, and keep only the latest still-relevant cue.
  async function wake() {
    waking = true;
    sleeping = false;
    try { await audio.resume(); } catch { pending = null; }
    waking = false;
    const cue = pending;
    pending = null;
    if (audio.state !== "running") return;
    if (cue && performance.now() - cue.time < 250) play(cue.event);
    sync();
  }

  function ready() {
    if (waking) return false;
    if (!sleeping && (!audio.state || audio.state === "running")) return true;
    if (audio.resume) wake();
    return false;
  }

  function channel() {
    const output = audio.createGain();
    output.connect(audio.destination);
    return { output, sources: new Set(), fading: false };
  }

  // Fade a whole channel, including notes scheduled ahead of the playhead.
  function fade(bus) {
    if (!bus) return;
    bus.fading = true;
    const now = audio.currentTime;
    const end = audio.state === "running" ? now + 0.035 : now;
    bus.output.gain.setValueAtTime(1, now);
    bus.output.gain.linearRampToValueAtTime(0, end);
    for (const source of bus.sources) source.stop(end);
    if (!bus.sources.size) bus.output.disconnect();
  }

  function note(bus, at, key, length, level, {
    wave = "sine", rise = 0.012, hold = 0, from = 0, pan = 0, next
  } = {}) {
    const source = audio.createOscillator();
    const envelope = audio.createGain();
    source.type = wave;
    source.frequency.setValueAtTime(hz(key + from), at);
    if (from) {
      const glide = hold || Math.min(0.13, length / 2);
      source.frequency.exponentialRampToValueAtTime(hz(key), at + glide);
    }
    const gain = envelope.gain;
    gain.setValueAtTime(0, at);
    gain.linearRampToValueAtTime(level, at + rise);
    if (hold) gain.linearRampToValueAtTime(level * 0.75, at + hold);
    gain.exponentialRampToValueAtTime(level * 0.002, at + length);
    gain.linearRampToValueAtTime(0, at + length + 0.008);
    source.connect(envelope);
    const stereo = pan && audio.createStereoPanner ? audio.createStereoPanner() : null;
    if (stereo) {
      stereo.pan.value = pan;
      envelope.connect(stereo);
      stereo.connect(bus.output);
    } else envelope.connect(bus.output);

    voices++;
    bus.sources.add(source);
    source.onended = () => {
      source.disconnect();
      envelope.disconnect();
      stereo?.disconnect();
      bus.sources.delete(source);
      voices--;
      if (bus.fading) {
        if (!bus.sources.size) bus.output.disconnect();
      } else next?.();
      rest();
    };
    source.start(at);
    source.stop(at + length + 0.01);
  }

  // Eight bars in F# minor. The eleven-bar high part drifts across the chords.
  const chords = [
    [42, 57, 64], [38, 54, 61], [45, 59, 64], [40, 56, 61],
    [42, 52, 61], [37, 52, 59], [38, 54, 64], [40, 57, 59]
  ];
  const stars = [[73, 71], [], [64], [], [66, 69], [], [], [71, 64], [], [66], []];

  function measure(at) {
    if (!running || !audible()) return sync();
    const i = bar++;
    const [root, low, high] = chords[i % chords.length];
    // The bass ends just before the downbeat, giving us time to queue the
    // next bar on the audio clock without a polling timer or catch-up burst.
    note(music, at, root, 3.35 * beat, 0.035, {
      wave: "triangle", rise: 0.045, hold: 0.55,
      next: () => measure(Math.max(at + 4 * beat, audio.currentTime + 0.02))
    });
    note(music, at, low, 4.5 * beat, 0.014, { rise: 0.32, hold: 1.65, from: -0.07, pan: -0.25 });
    note(music, at + 0.09, high, 4.3 * beat, 0.011, { rise: 0.48, hold: 1.8, from: 0.05, pan: 0.25 });
    if (i % 4 === 1 || i % 4 === 2) {
      note(music, at + 2.5 * beat, root + 12, 0.68, 0.014, { wave: "triangle", rise: 0.04 });
    }
    stars[i % stars.length].forEach((key, j) => {
      note(music, at + (1.75 + j) * beat, key, 1.25, 0.009, { rise: 0.05, pan: j ? 0.38 : -0.38 });
    });
  }

  const keys = [54, 57, 59, 61, 64, 66, 69, 71, 73];
  const answers = [5, 3, 6, 4, 5, 4, 6, 3];
  const gaps = [0.75, 1, 0.75, 1.5, 1.25, 0.75, 1.75];
  const reactions = ["echo", "belief", "remix", "misquote"];
  const actions = ["like", "seed", "inspect", "win", "fork", "end"];
  const cooldown = Object.create(null);

  function play(event) {
    if (!audible()) return;
    const post = reactions.includes(event);
    if (!post && !actions.includes(event)) return;
    const now = performance.now();
    const automatic = post && running;
    const group = automatic ? "post" : event;
    if (now < (cooldown[group] ?? 0)) return;
    if (!ready()) {
      pending = { event, time: now };
      return;
    }
    let gap = post || event === "inspect" || event === "like" ? 100 : 450;
    if (automatic) gap = 1000 * beat * gaps[reply % gaps.length];
    cooldown[group] = now + gap;
    effects ??= channel();
    const start = audio.currentTime + 0.008;
    const hit = (delay, ...args) => note(effects, start + delay, ...args);
    const n = post ? answers[reply++ % answers.length] : 0;
    switch (event) {
      case "echo":
        hit(0, keys[n], 0.29, 0.026, { pan: -0.2 });
        hit(0.16, keys[n], 0.36, 0.011, { pan: 0.28 });
        break;
      case "belief":
        hit(0, keys[n - 2], 0.56, 0.022, { rise: 0.04 });
        hit(0.045, keys[n], 0.5, 0.018, { rise: 0.04 });
        break;
      case "remix":
        hit(0, keys[n], 0.19, 0.025, { wave: "triangle" });
        hit(0.085, keys[n + 2], 0.18, 0.017);
        hit(0.17, keys[n - 1], 0.28, 0.016, { wave: "triangle" });
        break;
      case "misquote":
        hit(0, keys[n], 0.19, 0.024, { wave: "triangle" });
        hit(0.11, keys[n - 1], 0.38, 0.022, { from: 2.6 });
        break;
      case "like":
        hit(0, 69, 0.19, 0.032, { from: -4 });
        hit(0.08, 73, 0.32, 0.024);
        break;
      case "seed":
        hit(0, 54, 0.55, 0.04, { wave: "triangle" });
        hit(0.1, 61, 0.42, 0.032);
        hit(0.2, 66, 0.66, 0.029, { from: -0.4 });
        break;
      case "inspect":
        hit(0, 64, 0.16, 0.022, { from: 0.8 });
        break;
      case "win":
        [57, 64, 69, 73, 76].forEach((key, i) => hit(0.105 * i, key, 0.8 + i * 0.08, 0.03));
        break;
      case "fork":
        hit(0, 61, 0.28, 0.035, { wave: "triangle" });
        hit(0.09, 57, 0.57, 0.023, { from: 4, pan: -0.55 });
        hit(0.09, 66, 0.57, 0.023, { from: -5, pan: 0.55 });
        break;
      case "end":
        [64, 61, 54].forEach((key, i) => hit(0.18 * i, key, 0.75 + i * 0.3, 0.029, { rise: 0.04 }));
        break;
    }
  }

  function sync() {
    const on = audible();
    if (!on) {
      pending = null;
      fade(effects);
      effects = null;
    }
    if (!on || !running) {
      fade(music);
      music = null;
    } else if (!music && ready()) {
      music = channel();
      measure(audio.currentTime + 0.025);
    }
    rest();
  }

  function enable(value) {
    enabled = Boolean(value);
    if (enabled && !audio) {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Context) return;
      try { audio = new Context(); } catch { return; }
    }
    // Unlock during the gesture even if the simulator is currently paused.
    if (audible() && !running) ready();
    sync();
  }

  function session(value) {
    if (running === Boolean(value)) return;
    running = Boolean(value);
    cooldown.post = 0;
    sync();
  }

  page?.addEventListener?.("visibilitychange", sync);
  globalThis.Sound = { enable, play, session };
})();

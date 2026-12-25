(() => {
  "use strict";

  // Seconds per phrase, open voicing (MIDI), and a path through its upper notes.
  // Staying in D major lets the last resonance carry across a change of scale.
  const places = [
    [17, [38, 45, 50, 57, 62, 64, 69], [4, 6, 5]],                // Cosmic web
    [13, [38, 45, 54, 61, 64, 69, 74], [4, 5, 6, 3]],             // Galaxy
    [11, [45, 52, 57, 61, 66, 71, 76], [3, 4, 5, 6, 4]],          // Solar system
    [14, [43, 50, 54, 59, 62, 69, 74], [5, 4, 3, 4]],             // Earth
    [12, [35, 42, 50, 57, 61, 66, 71], [5, 3, 4, 6, 5]],          // Coast at night
    [16, [42, 50, 57, 62, 64, 69, 74], [3, 4, 5]],                // Stargazer
    [10, [40, 47, 55, 62, 66, 71, 76], [3, 5, 4, 3, 6, 5]],       // Cell
    [12, [45, 52, 59, 62, 69, 71, 76], [3, 6, 4, 5, 5, 4, 6, 3]], // DNA
    [ 9, [42, 49, 57, 64, 66, 71, 73], [4, 6, 5, 3, 5, 6]],       // Carbon
    [15, [38, 45, 54, 59, 64, 69, 74], [6, 5, 4, 3]],             // Proton
  ];

  const hz = note => 440 * 2 ** ((note - 69) / 12);
  let context, music, enabled = false, index = 1, revision = 0;

  async function suspend() {
    try {
      if (context && context.state !== "closed") await context.suspend();
    } catch { /* The browser may already have released the device. */ }
  }

  function createMix(ctx) {
    const wave = partials => ctx.createPeriodicWave(
      new Float32Array(partials.length), new Float32Array(partials)
    );
    const strings = wave([0, 1, .28, .11, .04, .02]);
    const glass = wave([0, 1, .25, .05, .14, 0, .018, .035]);
    const input = ctx.createGain();
    const bed = ctx.createGain();
    const output = ctx.createGain();
    output.gain.value = .22;
    bed.connect(input);
    input.connect(output);
    output.connect(ctx.destination);

    // A darkening reflection shared by every voice.
    const echo = ctx.createDelay();
    const shade = ctx.createBiquadFilter();
    const returnGain = ctx.createGain();
    echo.delayTime.value = .43;
    shade.frequency.value = 1850;
    returnGain.gain.value = .26;
    input.connect(echo);
    echo.connect(shade);
    shade.connect(returnGain);
    returnGain.connect(echo);
    returnGain.connect(output);

    const voices = new Set();
    const cooldown = new Map();
    let layer, playing, due, bar, closingRevision;

    function dispose() {
      returnGain.disconnect();
      input.disconnect();
      output.disconnect();
      // Another click may have started a new mix during the fade.
      if (closingRevision === revision) suspend();
    }

    function disconnectIfIdle(bus) {
      for (const voice of voices) if (voice.bus === bus) return;
      bus.disconnect();
    }

    // Cancel future notes immediately so a passing scene never plays its
    // first chime after departure. Only audible notes need the release ramp.
    function release(bus, seconds) {
      const now = ctx.currentTime;
      for (const v of voices) {
        if (bus && v.bus !== bus) continue;
        if (seconds && v.at < now) {
          v.source.stop(now + seconds);
        } else {
          v.source.onended = null;
          v.source.stop(now);
          v.out.disconnect();
          voices.delete(v);
        }
      }
    }

    function tone(bus, note, at, length, volume, pan, { swell, to, ended } = {}) {
      const source = ctx.createOscillator();
      const amp = ctx.createGain();
      const end = at + length;
      source.setPeriodicWave(swell ? strings : glass);
      source.frequency.setValueAtTime(hz(note), at);
      if (to != null) source.frequency.exponentialRampToValueAtTime(hz(to), at + length * .56);
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(volume, at + (swell || .022));
      if (swell) {
        amp.gain.linearRampToValueAtTime(volume * .84, at + length * .65);
      } else {
        amp.gain.exponentialRampToValueAtTime(volume * .001, end - .02);
      }
      amp.gain.linearRampToValueAtTime(0, end);
      source.connect(amp);
      const out = pan && ctx.createStereoPanner ? ctx.createStereoPanner() : amp;
      if (out !== amp) {
        out.pan.setValueAtTime(pan, at);
        if (swell && bus === layer) out.pan.linearRampToValueAtTime(-pan * .65, end);
        amp.connect(out);
      }
      out.connect(bus);
      const voice = { source, bus, at, out };
      voices.add(voice);
      source.onended = () => {
        out.disconnect();
        voices.delete(voice);
        if (closingRevision) {
          if (!voices.size) dispose();
        } else if (bus !== input && bus !== layer) {
          disconnectIfIdle(bus);
        } else if (ended) {
          ended();
        }
      };
      source.start(at);
      source.stop(end);
    }

    function play() {
      if (closingRevision || document.hidden || ctx.state !== "running") return;
      const now = ctx.currentTime;
      if (playing !== index) {
        if (layer) {
          layer.gain.setValueAtTime(1, now);
          layer.gain.linearRampToValueAtTime(0, now + .54);
          release(layer, .55);
          disconnectIfIdle(layer);
        }
        layer = ctx.createGain();
        layer.connect(bed);
        playing = index;
        bar = 0;
        due = now;
      }
      if (due == null) return;
      const [period, chord, figure] = places[index];
      const at = Math.max(now + .025, due);
      due = null;
      const color = chord[3 + (bar % 3)];
      const offset = bar ? Math.floor(Math.random() * figure.length) : 0;
      bar++;

      // The inner voice ends early enough to schedule the next overlap.
      // Only a live, current layer can continue the music. No polling clock.
      tone(layer, chord[0], at, period + 4, .24, 0, { swell: period * .13 });
      tone(layer, chord[1], at + .24, period + 2.8, .14, -.29, { swell: period * .18 });
      tone(layer, chord[2], at + .4, period - 1.2, .15, .31, {
        swell: 1.6,
        ended() {
          due = at + period;
          play();
        },
      });
      tone(layer, color, at + .6, period + 1, .09, -.38, { swell: 2.5 });
      tone(layer, color + .045, at + 1, period + .8, .07, .42, { swell: 3 });
      for (let i = 0; i < figure.length; i++) {
        const pitch = chord[figure[(i + offset) % figure.length]];
        const when = at + .2 + (period - 1) * i / figure.length;
        tone(layer, pitch, when, period * .24 + Math.random() * 1.7, .064 + Math.random() * .04,
          (i % 2 ? 1 : -1) * (.28 + Math.random() * .35));
      }
    }

    function cue(name) {
      const t = ctx.currentTime + .012;
      if (t < (cooldown.get(name) || 0)) return;
      let spacing = .2;
      const [, chord] = places[index];
      const chime = (notes, step, length, volume) => notes.forEach((note, i) =>
        tone(input, note, t + step * i, length, volume, i % 2 ? .24 : -.24)
      );
      switch (name) {
        case "band460":
        case "band550":
        case "band650": {
          // A short descending triad across the controls, from blue to red.
          const note = {band460:81,band550:78,band650:74}[name];
          spacing = .14;
          tone(input, note, t, .85, .105, (78 - note) * .1);
          tone(input, note - 12, t + .025, .48, .055, 0);
          break;
        }
        case "jump":
          tone(input, chord[1] + 12, t, 1.25, .17, -.12, { swell: .28, to: chord[1] + 24 });
          tone(input, chord[5], t + .18, 1.6, .085, .35, { swell: .38, to: chord[5] + 7 });
          break;
        case "find":
          chime([chord[3], chord[5], chord[6]], .112, 2.3, .23);
          break;
        case "hint":
          spacing = .65;
          chime([chord[5] + 12, chord[4] + 12], .32, 2.7, .125);
          break;
        case "journal":
          chime([chord[2] + 12, chord[1] + 12], .085, .56, .15);
          break;
        case "complete":
          // Open out from G through A to a wide D6/9, then let the sky return.
          spacing = 9.5;
          bed.gain.setValueAtTime(1, t);
          bed.gain.linearRampToValueAtTime(.32, t + .55);
          bed.gain.setValueAtTime(.32, t + 4);
          bed.gain.linearRampToValueAtTime(1, t + 8);
          [43, 45, 38].forEach((note, i) =>
            tone(input, note, t + i * 1.2, i === 2 ? 6.8 : 2.3, .32, 0, { swell: .42 })
          );
          chime([55, 62, 69, 71, 57, 64, 71, 73, 62, 69, 74, 78, 81, 86], .3, 3.6, .19);
          [45, 54, 59, 64, 69].forEach((note, i) =>
            tone(input, note, t + 2.4 + i * .12, 6.4, .14, (i - 2) * .27, { swell: .91 })
          );
          break;
        default:
          return;
      }
      cooldown.set(name, t + spacing);
    }

    function stop() {
      closingRevision = revision;
      const now = ctx.currentTime;
      const fade = !document.hidden && ctx.state === "running";
      if (fade) {
        output.gain.setValueAtTime(output.gain.value, now);
        output.gain.linearRampToValueAtTime(0, now + .05);
      }
      release(null, fade ? .06 : 0);
      if (!voices.size) dispose();
    }
    return { play, cue, stop };
  }

  function arrive(next) {
    if (Number.isInteger(next) && places[next]) index = next;
    if (enabled && music) music.play();
  }

  async function enable(value, next) {
    if (!value && !enabled) return false;
    const request = ++revision;
    enabled = !!value;
    if (!enabled) {
      if (music) music.stop();
      else suspend();
      music = null;
      return false;
    }
    try {
      if (Number.isInteger(next) && places[next]) index = next;
      if (!context || context.state === "closed") {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio) {
          enabled = false;
          return false;
        }
        context = new Audio();
        music = null;
        context.onstatechange = () => {
          if (context.state !== "running") return;
          if (document.hidden) suspend();
          else if (enabled && music) music.play();
        };
      }
      if (document.hidden) {
        suspend();
      } else {
        await context.resume();
        if (request === revision && !document.hidden) {
          if (context.state !== "running") return enable(false);
          if (!music) music = createMix(context);
          music.play();
        }
      }
    } catch {
      if (request === revision) return enable(false);
    }
    return enabled;
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      revision++;
      suspend();
    } else if (enabled) {
      enable(true);
    }
  });

  window.score = {
    enable, arrive,
    cue(name) {
      if (enabled && music && !document.hidden && context.state === "running") music.cue(name);
    },
  };
})();

/* Trial by Theft — a trio after closing time. No audio until the sound switch. */
(() => {
  'use strict';
  let ctx, noise, waves, master, room, band, effects, timer;
  let enabled = false, sceneName = 'heist', bar = 0, foot = 1;
  const last = new Map();
  const hz = key => 440 * 2 ** ((key - 69) / 12);
  const motif = [69, 72, 76, 74];

  function instruments() {
    const wave = partials => ctx.createPeriodicWave(
      new Float32Array(partials.length + 1), new Float32Array([0, ...partials]));
    waves = {
      bass: wave([1, .74, .34, .15, .07, .035]),
      felt: wave([1, .23, .095, .028]),
      reed: wave([1, .055, .27, .035, .07]),
    };
    noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .65), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  // Two dark, uneven reflections give the room width without a reverb loop.
  function acoustics() {
    room = ctx.createBiquadFilter();
    room.type = 'lowpass';
    room.frequency.value = 2750;
    for (const [seconds, level, pan] of [[.046, .12, -.7], [.093, .075, .7]]) {
      const delay = ctx.createDelay(.1), gain = ctx.createGain();
      delay.delayTime.value = seconds;
      gain.gain.value = level;
      room.connect(delay);
      delay.connect(gain);
      if (ctx.createStereoPanner) {
        const side = ctx.createStereoPanner();
        side.pan.value = pan;
        gain.connect(side);
        side.connect(master);
      } else gain.connect(master);
    }
  }

  function channel() {
    const input = ctx.createGain();
    input.connect(master);
    input.connect(room);
    return {input, sources: new Set()};
  }

  function stop(bus, fade = 0) {
    if (!bus) return;
    const t = ctx.currentTime;
    if (fade) bus.input.gain.setTargetAtTime(0, t, fade / 5);
    else bus.input.disconnect();
    for (const source of bus.sources) source.stop(t + fade);
  }

  function voice(bus, source, node, t, length, volume, attack) {
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(volume, t + attack);
    if (bus === band && length > .5) {
      env.gain.exponentialRampToValueAtTime(volume * .48, t + length * .25);
    }
    env.gain.exponentialRampToValueAtTime(.00001, t + length);
    node.connect(env);
    env.connect(bus.input);
    if (source.buffer) source.start(t, Math.random() * Math.max(0, noise.duration - length));
    else source.start(t);
    bus.sources.add(source);
    source.onended = () => bus.sources.delete(source);
    source.stop(t + length + .01);
  }

  function tone(bus, t, freq, length, volume, wave = 'sine', attack = .005, end = freq) {
    const osc = ctx.createOscillator();
    if (waves[wave]) osc.setPeriodicWave(waves[wave]);
    else osc.type = wave;
    osc.frequency.setValueAtTime(freq, t);
    if (end !== freq) osc.frequency.exponentialRampToValueAtTime(end, t + length);
    voice(bus, osc, osc, t, length, volume, attack);
    return osc;
  }

  function rustle(bus, t, freq, length, volume, attack = .004, end = freq) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = noise;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, t);
    if (end !== freq) filter.frequency.exponentialRampToValueAtTime(end, t + length);
    filter.Q.value = .85;
    src.connect(filter);
    voice(bus, src, filter, t, length, volume, attack);
  }

  // Bass, piano voicing and the top line, in MIDI notes.
  const charts = {
    heist: {bpm: 82, beats: 4, bars: [
      [38, [53, 60, 64], motif],
      [31, [53, 59, 64], [71, 69]],
      [34, [53, 57, 62], []],
      [33, [55, 58, 61], [67, 65, 64]],
      [38, [53, 59, 64], [69, 72, 76]],
      [31, [53, 58, 62], [77, 74, 70]],
      [40, [55, 58, 62], []],
      [33, [55, 61, 65], [70, 69, 64]]
    ]},
    court: {bpm: 70, beats: 3, bars: [
      [38, [53, 57, 64], [62, 65]],
      [37, [52, 55, 58], []],
      [36, [50, 53, 57], [64, 62, 60]],
      [35, [50, 53, 56], []],
      [34, [50, 53, 57], [57, 60, 64]],
      [31, [50, 53, 58], [62]],
      [40, [50, 55, 58], []],
      [33, [49, 55, 58], [61, 64]]
    ]},
    verdict: {bpm: 62, beats: 4, bars: [
      [38, [54, 59, 64], [69, 73, 76, 74]],
      [35, [54, 57, 62], []],
      [31, [54, 59, 62], [71, 69, 66]],
      [33, [55, 59, 64], [64]],
      [38, [54, 57, 64], [69, 73, 76]],
      [42, [57, 61, 64], [78, 76]],
      [31, [54, 59, 62], [74, 71]],
      [38, [54, 59, 64], []]
    ]}
  };

  function measure(t) {
    const {bpm, beats, bars} = charts[sceneName];
    const beat = 60 / bpm;
    const [root, chord, line] = bars[bar % bars.length];
    const court = sceneName === 'court', heist = sceneName === 'heist';
    const answer = Math.floor(bar / bars.length) % 2;
    const bass = (at, key) => {
      const string = tone(band, at, hz(key) * 1.017, 1.65, .072, 'bass', .012);
      string.frequency.exponentialRampToValueAtTime(hz(key), at + .07);
      rustle(band, at, 650, .09, .018);
    };
    bass(t, root);
    if (heist) {
      bass(t + (answer && bar % 2 ? 2.64 : 2) * beat,
        bar % 2 ? bars[(bar + 1) % bars.length][0] - 1 : root + 7);
      rustle(band, t + beat, 4300, .35, .011, .06, 1700);
      rustle(band, t + 3 * beat, 3100, .29, .014, .04, 5600);
    }
    const comp = court ? 1 : heist ? (bar % 2 ? 1.03 : .64) : .1;
    chord.forEach((key, i) => {
      const at = t + comp * beat + i * (heist ? .017 : .036);
      tone(band, at, hz(key), court ? 1.45 : 2.45, .027 - .002 * i, 'felt', .012);
      if (court && i === 2) tone(band, t + 2 * beat, hz(key), .74, .019, 'felt');
    });
    // Let the keys answer the reed every other chorus. Keep the swing in the
    // gallery, then straighten the same phrase into a waltz on the stand.
    const rhythm = court ? [.12, .93, 1.63] : heist ? [.15, .66, 1.63, 2.06] : [.46, 1, 1.68, 2.35];
    line.forEach((key, i) => {
      const at = t + (rhythm[i] + (answer ? .31 : 0)) * beat;
      const f = hz(key), length = i === line.length - 1 ? 1.78 : .84;
      if (answer) {
        tone(band, at, f, length, .027, 'felt', .01);
        tone(band, at, f * 3.012, .36, .005);
      } else {
        if (!i) rustle(band, at, 2100, .28, .009, .075);
        const reed = tone(band, at, f * .984, length, .026, 'reed', .077);
        reed.frequency.exponentialRampToValueAtTime(f, at + .092);
        reed.detune.setValueAtTime(0, at + .08);
        for (let j = 0; j < 5; j++) {
          reed.detune.linearRampToValueAtTime(j % 2 ? -7 : 6, at + .16 + j * .098);
        }
      }
    });
    bar++;
    queueMeasure(t + beat * beats);
  }

  // Schedule one bar at a time against the audio clock, which can pause
  // independently of the page's timers when an audio device is interrupted.
  function queueMeasure(next) {
    const remaining = next - ctx.currentTime;
    if (remaining > .24) timer = setTimeout(() => queueMeasure(next), (remaining - .21) * 1000);
    else measure(Math.max(next, ctx.currentTime + .015));
  }

  // A silver filament springs loose. The bird sings the gallery's four notes.
  function canary(t) {
    tone(effects, t, 2050, .32, .03, 'sine', .002, 1380);
    motif.forEach((key, i) => {
      const at = t + [.06, .17, .265, .43][i], f = hz(key + 24);
      const note = tone(effects, at, f * .89, i === 3 ? .65 : .16, .04, 'sine', .027);
      note.frequency.exponentialRampToValueAtTime(f * 1.025, at + .028);
      note.frequency.exponentialRampToValueAtTime(f, at + .065);
      if (i === 3) {
        note.frequency.exponentialRampToValueAtTime(f * 1.09, at + .104);
        note.frequency.exponentialRampToValueAtTime(f * .967, at + .145);
        note.frequency.exponentialRampToValueAtTime(f, at + .19);
      }
      tone(effects, at, f * 2.013, .25, .007);
    });
  }

  const cooldown = {
    step: .083, record: .31, rewind: .52, bell: .72, loop: .43, portrait: .42,
    gate: .28, lift: .85, alarm: 1.2, leave: .4, page: .13, press: .17,
    object: .32, correct: .41, wrong: .35, gavel: .33, click: .06
  };
  function play(cue) {
    if (!effects || document.hidden || !Object.hasOwn(cooldown, cue)) return;
    const t = ctx.currentTime + .006;
    if (t - last.get(cue) < cooldown[cue]) return;
    last.set(cue, t);
    const hit = (delay, ...args) => tone(effects, t + delay, ...args);
    const air = (delay, ...args) => rustle(effects, t + delay, ...args);
    const wood = (delay, pitch, strength) => {
      hit(delay, pitch, .18, strength, 'felt', .002, pitch * .76);
      hit(delay, pitch * 2.78, .08, strength * .44);
      air(delay, 1900, .07, strength * .78);
    };
    switch (cue) {
      case 'step':
        foot = -foot;
        wood(0, 144 + foot * 12 + Math.random() * 9, .044);
        air(.03, 750 + 180 * foot, .115, .035, .014, 1450);
        break;
      case 'record':
        wood(0, 425, .066);
        wood(.052, 260, .045);
        air(.055, 430, .42, .038, .064, 1300);
        break;
      case 'rewind':
        air(0, 480, .57, .086, .26, 4200);
        hit(0, 184, .49, .039, 'reed', .25, 1150);
        wood(.43, 320, .067);
        break;
      case 'bell':
        wood(0, 340, .04);
        hit(.008, 1180, 2, .073);
        hit(.008, 1184, 1.65, .033);
        hit(.008, 3175, .61, .027);
        break;
      case 'loop':
        for (let i = 0; i < 3; i++) {
          wood(.107 * i, 602, .05 - i * .012);
          air(.107 * i + .03, 3700, .065, .04);
        }
        break;
      case 'portrait':
        air(0, 600, .61, .069, .25, 3400);
        [62, 69, 76, 81].forEach((key, i) => hit(.085 * i, hz(key), .93, .039, 'felt', .13));
        break;
      case 'gate':
        air(0, 1400, .39, .095, .07, 310);
        hit(0, 275, .36, .043, 'bass', .035, 102);
        wood(.22, 185, .091);
        hit(.22, 805, .48, .024);
        break;
      case 'lift': canary(t); break;
      case 'alarm':
        hit(0, 196, .56, .055, 'reed', .035, 233);
        hit(.115, 277, .51, .042, 'reed', .044, 294);
        break;
      case 'leave':
        air(0, 830, .47, .061, .07, 265);
        wood(.21, 97, .102);
        wood(.29, 374, .041);
        break;
      case 'page':
        air(0, 1800, .24, .061, .05, 4900);
        air(.072, 4500, .23, .042, .027, 880);
        break;
      case 'press':
        wood(0, 320, .078);
        hit(.034, hz(62), .47, .054, 'felt');
        hit(.113, hz(69), .41, .037, 'felt');
        break;
      case 'object':
        wood(0, 145, .103);
        [45, 55, 61, 65].forEach(key => hit(.015, hz(key), .81, .046, 'reed', .035));
        break;
      case 'correct':
        [62, 69, 72, 76].forEach((key, i) => hit(.066 * i, hz(key), .97, .052, 'felt'));
        break;
      case 'wrong':
        hit(0, hz(50), .64, .069, 'bass');
        hit(.064, hz(58), .57, .052, 'felt', .025, hz(57));
        break;
      case 'gavel':
        wood(0, 217, .146);
        hit(0, 91, .39, .079);
        wood(.094, 245, .044);
        break;
      case 'click': wood(0, 710, .038); break;
    }
  }

  function scene(name) {
    if (!Object.hasOwn(charts, name) || sceneName === name) return;
    sceneName = name;
    bar = 0;
    if (!band) return;
    clearTimeout(timer);
    stop(band, .23);
    band = channel();
    measure(ctx.currentTime + .15);
  }

  function pause() {
    if (!master) return;
    clearTimeout(timer);
    master.disconnect();
    stop(band);
    stop(effects);
    master = room = band = effects = null;
    last.clear();
    ctx.suspend?.()?.catch(() => {});
  }

  function enable(on) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    enabled = !!on && !!Audio;
    if (!enabled || document.hidden) {
      pause();
      return enabled;
    }
    if (master) return true;
    try {
      if (!ctx || ctx.state === 'closed') {
        ctx = new Audio();
        instruments();
      }
      master = ctx.createGain();
      master.gain.value = .72;
      master.connect(ctx.destination);
      const session = master;
      ctx.resume?.()?.catch(() => { if (master === session) enable(false); });
      acoustics();
      band = channel();
      effects = channel();
      measure(ctx.currentTime + .07);
    } catch {
      enabled = false;
      pause();
      ctx?.close?.()?.catch(() => {});
      ctx = null;
    }
    return enabled;
  }

  document.addEventListener('visibilitychange', () => enable(enabled));
  window.TrialScore = {enable, scene, play};
})();

(() => {
  'use strict';

  // "After Closing" — each bar has a bass downbeat, answer, pickup and four keys.
  const bars = [
    [38, 45, 38, [54, 57, 61, 64]], // Dmaj9
    [37, 40, 37, [52, 57, 59, 61]], // A6/C#
    [35, 42, 45, [50, 54, 57, 61]], // Bm9
    [43, 38, 42, [54, 57, 59, 62]], // Gmaj9
    [40, 47, 40, [55, 59, 62, 66]], // Em9
    [42, 49, 42, [52, 57, 61, 66]], // F#m7
    [43, 38, 47, [54, 57, 59, 62]],
    [45, 40, 37, [55, 59, 62, 64]], // A9sus4 → A9
    [35, 42, 47, [50, 54, 57, 61]],
    [33, 40, 42, [54, 57, 61, 64]], // F#m7/A
    [43, 38, 43, [54, 57, 59, 62]],
    [42, 45, 38, [52, 57, 62, 66]], // Dadd9/F#
    [40, 47, 37, [55, 59, 62, 66]],
    [38, 45, 42, [54, 57, 61, 64]],
    [43, 38, 46, [55, 58, 62, 64]], // Gm6
    [45, 40, 37, [55, 59, 62, 64]]
  ];

  // Eighth-note position to MIDI pitch. Leave space between the phrases.
  const melody = [
    {1: 69, 4: 76, 6: 73}, {2: 71, 5: 69}, {1: 66, 5: 64, 6: 62}, {},
    {3: 67, 4: 71, 7: 69}, {1: 66, 5: 64}, {0: 62, 4: 66, 6: 69}, {2: 64},
    {1: 66, 3: 69, 6: 73}, {2: 76, 5: 73, 7: 69}, {2: 71, 4: 69, 6: 66}, {3: 64, 5: 62},
    {1: 67, 4: 71, 6: 74}, {2: 73, 5: 69}, {0: 70, 4: 69, 6: 67}, {0: 64, 5: 61}
  ];

  // Starting in 1975, one arrangement per decade. Patterns run for eight steps.
  // Tempo, chords, lead, arpeggio (chord indices), percussion.
  const eras = [
    [76, 'felt', 'glass', '--------', 'k-----s-'],
    [81, 'haze', 'pulse', '---2---1', 'k-h-s--h'],
    [86, 'felt', 'pulse', '-1-2-3-2', 'k-sh-ksh'],
    [90, 'haze', 'glass', '-2-3--12', 'khshkhsh'],
    [84, 'felt', 'round', '--1--32-', 'k--hs-kh'],
    [78, 'haze', 'felt',  '-----3--', 'k----h--']
  ];

  // Attack, remaining amplitude halfway through the note, sine partials.
  const voices = {
    bass:  [.016, .52, [0, 1, .41, .15, .06, .026]],
    felt:  [.029, .34, [0, 1, .22, .09, .03, .028]],
    haze:  [.175, .69, [0, 1, .12, .04, .026]],
    pulse: [.009, .22, [0, 1, .03, .23, .01, .09, 0, .035]],
    glass: [.008, .17, [0, 1, .16, .03, .11, .04, .012]],
    round: [.012, .32, [0, 1, .055]],
    kick:  [.004, .08, [0, 1]]
  };

  // Timbre, peak level, then [offset, pitch, duration, optional starting bend].
  const cues = {
    __proto__: null,
    tap:       ['round', .053, [[0, 69, .065, 7]]],
    part:      ['pulse', .043, [[0, 62, .094], [.055, 69, .13]]],
    build:     ['felt',  .066, [[0, 50, .24], [.08, 57, .25], [.16, 62, .39]]],
    launch:    ['glass', .060, [[0, 62, .29, -2], [.08, 69, .41], [.18, 74, .55], [.30, 78, .76]]],
    research:  ['pulse', .042, [[0, 76, .12], [.07, 71, .15], [.14, 78, .22], [.25, 81, .45]]],
    hire:      ['felt',  .057, [[0, 66, .22], [.12, 69, .37], [.12, 74, .39]]],
    quarter:   ['round', .052, [[0, 69, .26], [.14, 64, .29], [.29, 62, .45]]],
    loss:      ['felt',  .063, [[0, 59, .53], [.17, 54, .58], [.34, 50, .84, 1]]],
    milestone: ['felt',  .054, [[0, 50, .90], [.09, 57, .77], [.18, 64, .73], [.30, 69, .86],
                                [.49, 74, 1.05], [.49, 78, .98]]],
    event:     ['round', .059, [[0, 71, .22], [.17, 76, .34]]],
    cash:      ['glass', .046, [[0, 78, .09], [.075, 81, .24]]]
  };

  let enabled = false;
  let decade = 0;
  let player;

  // Sound is optional. Device policy can reject resume/suspend asynchronously.
  function safely(action) {
    try { action()?.catch?.(() => {}); } catch { /* Leave the game running. */ }
  }

  function makePlayer(ctx) {
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    const effects = ctx.createGain();
    effects.connect(master);
    const cueSources = new Set();

    // Short, quiet stereo reflections for the keys. Bass and controls stay dry.
    const keys = ctx.createGain();
    keys.connect(master);
    for (const [seconds, pan, level] of [[.23, -.58, .13], [.37, .58, .09]]) {
      const delay = ctx.createDelay();
      delay.delayTime.value = seconds;
      const gain = ctx.createGain();
      gain.gain.value = level;
      keys.connect(delay);
      delay.connect(gain);
      if (ctx.createStereoPanner) {
        const side = ctx.createStereoPanner();
        side.pan.value = pan;
        gain.connect(side);
        side.connect(master);
      } else {
        gain.connect(master);
      }
    }

    const waves = {};
    for (const [name, [, , partials]] of Object.entries(voices)) {
      waves[name] = ctx.createPeriodicWave(new Float32Array(partials.length), new Float32Array(partials));
    }

    // A single short brush sample, played at two speeds for hats and backbeats.
    const brush = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .13), ctx.sampleRate);
    const samples = brush.getChannelData(0);
    // Keep sound generation independent of the simulation's random sequence.
    let seed = 1975;
    let previous = 0;
    for (let i = 0; i < samples.length; i++) {
      seed = (seed * 16807) % 2147483647;
      const white = seed / 2147483647 - .5;
      const t = i / ctx.sampleRate;
      samples[i] = (white - previous) * Math.min(1, t * 850) * Math.exp(-50 * t);
      previous = white;
    }

    function play(source, bus, envelope, at, duration) {
      source.connect(envelope);
      envelope.connect(bus);
      if (bus === effects) cueSources.add(source);
      source.onended = () => {
        if (bus === effects) cueSources.delete(source);
        source.disconnect();
        envelope.disconnect();
      };
      source.start(at);
      source.stop(at + duration);
    }

    function tone(bus, voice, pitch, at, duration, level, bend = 0) {
      const osc = ctx.createOscillator();
      osc.setPeriodicWave(waves[voice]);
      const hz = 440 * 2 ** ((pitch - 69) / 12);
      osc.frequency.setValueAtTime(hz * 2 ** (bend / 12), at);
      if (bend) osc.frequency.exponentialRampToValueAtTime(hz, at + Math.min(.11, duration * .46));
      if (bus === keys && osc.detune) {
        // A little pitch drift on the sustained keys, within three cents.
        osc.detune.setValueAtTime(2.8 * Math.sin(at * 1.7 + pitch), at);
        osc.detune.linearRampToValueAtTime(2.8 * Math.sin((at + duration) * 1.7 + pitch), at + duration);
      }

      const envelope = ctx.createGain();
      const gain = envelope.gain;
      const [attack, sustain] = voices[voice];
      gain.setValueAtTime(0, at);
      gain.linearRampToValueAtTime(level, at + Math.min(attack, duration * .3));
      gain.exponentialRampToValueAtTime(level * sustain, at + duration * .52);
      gain.exponentialRampToValueAtTime(.00001, at + duration);
      play(osc, bus, envelope, at, duration);
    }

    function drum(hit, at) {
      if (hit === 'k') {
        tone(master, 'kick', 31, at, .24, .061, 17);
      } else if (hit === 's' || hit === 'h') {
        const source = ctx.createBufferSource();
        source.buffer = brush;
        const speed = hit === 's' ? .69 : 1.37;
        source.playbackRate.value = speed;
        const gain = ctx.createGain();
        gain.gain.value = hit === 's' ? .027 : .013;
        play(source, master, gain, at, brush.duration / speed);
      }
    }

    let position = 0;
    let arrangement = eras[decade];
    function step(at) {
      const eighth = position % 8;
      const bar = Math.floor(position / 8) % bars.length;
      const pass = Math.floor(position / (8 * bars.length));
      if (!eighth) arrangement = eras[decade];
      const [bpm, pad, lead, arp, kit] = arrangement;
      const beat = 60 / bpm;
      const [root, answer, pickup, chord] = bars[bar];
      const resolve = bar % 8 === 7;
      const sparse = pass === 3 && bar >= 8;
      const rest = sparse || (resolve && eighth >= 4);

      if (!eighth) {
        tone(master, 'bass', root, at, beat * (bar % 2 ? 2 : 1.52), .093);
        chord.forEach((pitch, i) => {
          const length = resolve && i === 2 ? 1.95 : 4.18;
          const roll = bar % 4 === 3 ? 3 - i : i;
          tone(keys, pad, pitch, at + roll * .028, beat * length, sparse ? .027 : .023);
        });
      }
      if (resolve && eighth === 4) tone(keys, pad, 61, at, beat * 2, .024);
      // The pulse arrangements anticipate the third beat with a muted octave.
      if (!sparse && lead === 'pulse' && bar % 2 && eighth === 3) {
        tone(master, 'bass', root + 12, at, beat * .4, .041);
      }
      if (eighth === (bar % 2 ? 4 : 3)) tone(master, 'bass', answer, at, beat * 1.1, .068);
      if (!sparse && eighth === (bar % 2 ? 7 : 6)) {
        tone(master, 'bass', pickup, at, beat * (eighth === 7 ? .44 : .8), .056);
      }

      // Trade the two opening phrases, then let the final eight bars breathe.
      const phrase = pass === 2 && bar % 8 < 4 ? (bar + 8) % 16 : bar;
      const note = melody[phrase][eighth];
      if (!sparse && note && !(pass === 1 && bar % 4 < 2)) {
        const length = melody[phrase][eighth + 1] ? .57 : 1.42;
        tone(keys, lead, note, at + .014, beat * length, eighth % 2 ? .035 : .041);
      } else if (!rest && arp[eighth] !== '-') {
        tone(keys, 'glass', chord[arp[eighth]], at, beat * .68, .017);
      }
      if (!rest) drum(kit[eighth], at);
      position = (position + 1) % (4 * 8 * bars.length);
      return beat * (eighth % 2 ? .47 : .53);
    }

    let active = false;
    let next = 0;
    let wake;
    let suspend;
    let cooldown = Object.create(null);

    // The audio clock sets the rhythm. Wake once per eighth, a little ahead of it.
    function schedule() {
      if (!active || ctx.state !== 'running' || wake !== undefined) return;
      safely(() => {
        const now = ctx.currentTime;
        if (next < now + .008) next = now + .025;
        while (next < now + .16) next += step(next);
        wake = setTimeout(() => {
          wake = undefined;
          schedule();
        }, Math.max(25, (next - ctx.currentTime - .13) * 1000));
      });
    }
    ctx.onstatechange = schedule;

    function fade(gain, target, duration) {
      const now = ctx.currentTime;
      const current = gain.value;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(current, now);
      gain.linearRampToValueAtTime(target, now + duration);
    }

    function setActive(on) {
      if (on === active && (!on || ctx.state === 'running')) return;
      active = on;
      clearTimeout(suspend);
      clearTimeout(wake);
      wake = undefined;
      fade(master.gain, on ? .68 : 0, .028);
      if (on) {
        safely(() => ctx.resume().then(schedule));
        schedule();
      } else {
        // Keep the music's place, but never replay old UI feedback on return.
        fade(keys.gain, 1, .03);
        for (const source of cueSources) safely(() => source.stop(ctx.currentTime + .03));
        cueSources.clear();
        cooldown = Object.create(null);
        suspend = setTimeout(() => {
          if (!active) safely(() => ctx.suspend());
        }, 42);
      }
    }

    function cue(name) {
      if (!active || typeof name !== 'string' || !cues[name]) return;
      const at = ctx.currentTime + .004;
      if (at < cooldown[name]) return;
      const [voice, level, notes] = cues[name];
      const last = notes[notes.length - 1][0];
      cooldown[name] = at + Math.max(.055, last);
      // Make room for longer flourishes without interrupting the bass or drums.
      if (name === 'launch' || name === 'loss' || name === 'milestone') {
        fade(keys.gain, .62, .045);
        keys.gain.setValueAtTime(.62, at + last + .09);
        keys.gain.linearRampToValueAtTime(1, at + last + .72);
      }
      for (const [offset, pitch, duration, bend] of notes) {
        tone(effects, voice, pitch, at + offset, duration, level, bend);
      }
    }

    return { ctx, setActive, cue };
  }

  function sync() {
    safely(() => {
      const on = enabled && !globalThis.document?.hidden;
      if (on && (!player || player.ctx.state === 'closed')) {
        const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!Context) return;
        const ctx = new Context();
        try { player = makePlayer(ctx); }
        catch { safely(() => ctx.close()); return; }
      }
      player?.setActive(on);
    });
  }

  globalThis.document?.addEventListener?.('visibilitychange', sync);
  globalThis.Score = {
    enable(on) { enabled = !!on; sync(); },
    cue(name) { safely(() => player?.cue(name)); },
    era(year) {
      if (!Number.isFinite(year)) return;
      const index = Math.floor((year - 1975) / 10);
      decade = Math.max(0, Math.min(eras.length - 1, index));
    }
  };
})();

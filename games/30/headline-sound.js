/* Floodlight · A live arrangement of the local songbook. */
(() => {
  'use strict';

  const clamp = n => Math.max(0, Math.min(1, n));
  const hz = key => 440 * 2 ** ((key - 69) / 12);
  const resolve = song => typeof song === 'number' ? window.Tour?.songs[song] : song;
  const playable = song => song && Number.isFinite(song.bpm) && song.bpm > 0 &&
    Number.isFinite(song.root) && song.melody?.length === 8;
  let ctx, master, noise, waves, current, outgoing, timer;
  let level = .6;

  function volume(value) {
    if (!Number.isFinite(+value)) return;
    level = clamp(+value);
    if (!master || ctx.state === 'closed') return;
    if (current) master.gain.setTargetAtTime(level * .38, ctx.currentTime, .009);
    else {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(level * .38, ctx.currentTime);
    }
  }

  // The scene calls play inside the audio opt-in gesture. Loading this file is silent.
  function open() {
    if (ctx && ctx.state !== 'closed' && master) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!ctx || ctx.state === 'closed') ctx = new Context();
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const wave = (...overtones) => ctx.createPeriodicWave(
      new Float32Array(overtones.length + 2), new Float32Array([0, 1, ...overtones]));
    waves = {
      bass: wave(.49, .19, .09, .04),
      grit: wave(.26, .63, .14, .31, .06, .16, .04, .09, 0, .05),
      haze: wave(.15, .09, .02, .055, 0, .012),
      hook: wave(.29, .15, .28, .04, .105, .02, .04),
      choir: wave(.62, .83, .4, .14, .08, .045, .07, .04)
    };
    master = ctx.createGain();
    master.gain.value = level * .38;
    master.connect(ctx.destination);
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    current?.silence();
    outgoing?.silence();
    current = outgoing = null;
  }

  function performance(song, previous, start, options) {
    const {transition = 'count', light = 'wash', route = 0, step = 0, mood = 50} = options;
    let fault = options.fault;
    const {root, melody, lead, style, bpm, power} = song;
    const beat = 60 / bpm, tick = beat / 4;
    const drive = clamp(.12 + mood * .005 + power * .05 + step * .065);
    const grit = style === 'Grit', haze = style === 'Haze';
    const sources = new Set();
    const mix = ctx.createGain();
    mix.connect(master);

    function filter(type, cutoff, bus) {
      const node = ctx.createBiquadFilter();
      node.type = type;
      node.frequency.value = cutoff;
      node.Q.value = .75;
      node.connect(bus);
      return node;
    }
    const amps = ctx.createGain();
    amps.connect(mix);
    const wire = filter('lowpass', {dark: 900, wash: 3300, beam: 5700, halo: 2350}[light] || 3300, amps);
    const hats = filter('highpass', route === 2 ? 7500 : 6100, mix);
    const skin = filter('bandpass', grit ? 1900 : 2600, mix);
    // A concrete slap, a dotted river echo, or a tight club bounce. No feedback loop.
    const echo = ctx.createDelay(1), send = ctx.createGain();
    echo.delayTime.value = [.074, beat * .75, beat * .5][route];
    send.gain.value = light === 'halo' ? .31 : route === 1 ? .23 : .12;
    wire.connect(echo);
    echo.connect(send);
    if (ctx.createStereoPanner) {
      const side = ctx.createStereoPanner();
      side.pan.value = route === 1 ? -.56 : .41;
      send.connect(side);
      side.connect(amps);
    } else send.connect(amps);

    function silence() {
      mix.disconnect();
      for (const source of sources) {
        source.onended = null;
        source.stop();
        source.disconnect();
      }
      sources.clear();
    }

    function strike(source, bus, at, peak, attack, hold, release) {
      const amp = ctx.createGain(), end = at + attack + hold + release;
      amp.gain.setValueAtTime(0, at);
      amp.gain.linearRampToValueAtTime(peak, at + attack);
      if (hold) amp.gain.exponentialRampToValueAtTime(peak * .62, at + attack + hold);
      amp.gain.exponentialRampToValueAtTime(.00005, end);
      source.connect(amp);
      amp.connect(bus);
      source.onended = () => {
        source.disconnect();
        amp.disconnect();
        sources.delete(source);
      };
      if (source.buffer) source.start(at, Math.random() * .16);
      else source.start(at);
      sources.add(source);
      source.stop(end + .002);
    }

    function note(voice, key, at, peak, length, bend = 0, bus = wire) {
      const osc = ctx.createOscillator(), soft = voice === 'haze' || voice === 'choir';
      osc.setPeriodicWave(waves[voice]);
      osc.frequency.value = hz(key);
      if (bend) {
        osc.detune.setValueAtTime(bend, at);
        osc.detune.linearRampToValueAtTime(0, at + Math.min(.09, length));
      }
      strike(osc, bus, at, peak, soft ? .035 : .005, length, soft ? .39 : .135);
    }

    function air(bus, at, peak, decay, attack = .002) {
      const source = ctx.createBufferSource();
      source.buffer = noise;
      strike(source, bus, at, peak, attack, 0, decay);
    }

    function drum(at, pitch, peak, decay) {
      const osc = ctx.createOscillator();
      osc.frequency.setValueAtTime(pitch * 2.9, at);
      osc.frequency.exponentialRampToValueAtTime(pitch, at + .046);
      strike(osc, mix, at, peak, .002, 0, decay);
    }

    function clap(at, weight) {
      air(skin, at, .24 * weight, .135);
      air(skin, at + .024, .17 * weight, .16);
    }

    // One bar to hand over, or just one beat of space for a hard cut. During
    // a blend the four quarter notes move from the old tempo to the new one.
    const intro = transition === 'cut' ? 4 : 16;
    const cue = [start];
    const old = transition === 'blend' && previous ? 15 / previous.bpm : tick;
    for (let i = 0; i < intro; i++) {
      cue.push(cue[i] + old + (tick - old) * Math.floor(i / 4) / 3);
    }
    const downbeat = cue[intro];
    const timbre = track => track.style === 'Grit' ? 'grit' : track.style === 'Haze' ? 'haze' : 'hook';
    const voice = timbre(song);

    function handover(i, at) {
      const from = previous || song;
      if (transition === 'blend') {
        if (i % 2) return;
        // Trade the two hooks on eighth notes, with the old one an octave down.
        const n = i / 2, fade = n / 7, span = cue[i + 2] - at;
        if (n < 7) note(timbre(from), from.root + 12 + from.melody[(4 + n) % 8],
          at, .21 * (1 - fade), span * .9);
        if (n) note(voice, root + 24 + melody[n], at, .19 * fade, span * .88, -24);
        if (i % 4 === 0) drum(at, 52, .26, .24);
        air(hats, at, .068, .09);
        return;
      }
      if (!i && previous) {
        note('bass', from.root, at, .24, .038, 0, mix);
        note('grit', from.root + 19, at, .16, .035, 0, mix);
      }
      if (transition === 'cut') {
        if (!i) {
          drum(at, 132, .35, .11);
          air(skin, at, .38, .105);
        }
      } else if (transition === 'chant') {
        if (i % 4) return;
        // A single call, then a loose unison answer and a bank of handclaps.
        const key = root + 12 + [7, 7, 12, 7][i / 4];
        if (!i) note('choir', key + 12, at, .22, beat * .68, -105);
        else {
          [-.17, .03, .14, 12].forEach((detune, j) => {
            note('choir', key + detune, at + j * .013, .055 + .025 * drive, beat * .48, -85 + 9 * j);
          });
          air(skin, at, .13, .32, .08);
          clap(at, .9);
        }
        drum(at, 62, .31, .29);
      } else if (!(i % 4)) {
        drum(at, i === 12 ? 810 : 610, .17, .065);
        air(hats, at, .16, .084);
        if (i === 12) air(hats, at, .17, .13, beat * .88);
      }
    }

    const minor = grit || melody.includes(3) || melody.includes(10);
    const scale = minor ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 4, 5, 7, 9, 11];
    const sequence = grit ? [0, 6, 3, 0, 0, 2, 5, 6] : haze ? [0, 3, 5, 4, 0, 3, 2, 4] :
      [0, 5, 3, 4, 0, 3, 5, 4];
    const attacks = grit ? [0, 2, 6, 10, 16, 19, 22, 26] : haze ? [0, 5, 8, 12, 16, 22, 24, 28] :
      [0, 3, 6, 9, 16, 20, 23, 26];
    const kicks = grit ? [0, 3, 8, 10] : haze ? [0, 10] : [0, 6, 8];
    const strums = grit ? [0, 3, 6, 8, 12] : haze ? [0, 10] : [0, 6, 10, 14];

    function perform(i, at) {
      const bar = Math.floor(i / 16) % 8, p = i % 16;
      const chorus = bar >= 4, fill = bar % 4 === 3 && p >= 12;
      const lift = drive + (chorus ? .16 : 0);
      const degree = sequence[bar], chord = root + scale[degree];
      const low = chord > 47 ? chord - 12 : chord;

      if (fault === 'blown-monitor' && p === 0) {
        // A short cabinet rattle. The audience can still hear the house mix.
        air(skin, at, .19, .13);
        air(skin, at + .052, .09, .09);
      }

      if (kicks.includes(p) || (route === 2 && !(p % 4)) || (p === 14 && lift > .78 && !fill)) {
        drum(at, grit ? 49 : 55, p % 4 ? .33 : .47, haze ? .38 : .29);
      }
      if (p === 4 || p === 12) {
        if (fault === 'snare-head') {
          air(skin, at, .09, .059);
          air(skin, at + .047, .07, .045);
        } else {
          drum(at + .009, 172, .17, .145);
          air(skin, at + .009, .35, .21);
          if (lift > .73 || route === 2) clap(at + .018, .58);
        }
      }
      if (fill && p > 12 && (p === 14 || lead === 'drums' || lift > .72)) {
        drum(at, 172 - (p - 12) * 29, .26, .19);
      }
      if (!(p % 2) || (p % 4 === 3 && (lift > .87 || lead === 'drums'))) {
        air(hats, at, p % 2 ? .035 : p % 4 ? .082 : .056, p === 14 ? .24 : .068);
      }
      if (i % 64 === 0) air(hats, at, !i && transition === 'cut' ? .26 : .14, .74);

      if (fault !== 'bass-feed' && (kicks.includes(p) || (p === 6 && !haze) || (p === 14 && !fill) ||
          (lead === 'bass' && (p === 7 || p === 12)))) {
        const offset = p === 7 ? 7 : (p === 14 || (p === 6 && chorus)) ? 12 : 0;
        note('bass', low + offset, at + .005, lead === 'bass' ? .31 : .245,
          tick * (haze && !p ? 6 : p % 4 ? 1.15 : 2.25), -18, amps);
      }
      if (fault !== 'pedal-power' && strums.includes(p) && !(fill && p > 12)) {
        const keys = grit ? [low + 12, low + 19] :
          [0, 2, 4].map(n => root + 12 + scale[(degree + n) % 7]).sort((a, b) => a - b);
        keys.forEach((key, n) => {
          note(voice, key + n * .035, at + n * .011, (grit ? .09 : .063) * (p ? .75 : 1),
            tick * (haze ? (p ? 4 : 8) : p ? 1.05 : 2.7));
        });
      }

      // Keep all eight catalogue pitches intact. The second half of the phrase
      // changes the backing and adds a double to the long notes.
      const n = attacks.indexOf(i % 32);
      if (n < 0) return;
      if (fault === 'vocal-dropout' && (n === 1 || n === 4 || n === 6)) {
        air(hats, at, .065, .065);
        return;
      }
      const key = root + 24 + melody[n], span = (attacks[n + 1] ?? 32) - attacks[n];
      const length = tick * span * (haze ? .83 : .68);
      const bend = n % 4 ? 0 : lead === 'guitar' ? -92 : -31;
      note(lead === 'vox' ? 'choir' : voice, key, at, .15 + drive * .046, length, bend);
      if ((chorus || step === 3 || light === 'halo') && span >= 4) {
        note('haze', key - 11.94, at + .019, .064, length * .92);
      }
    }

    let cursor = -intro;
    function queue(now, until) {
      // The timer only tops up the audio clock. Skip missed events after a stall.
      if (now > downbeat + .03) {
        cursor = Math.max(cursor, Math.ceil((now - downbeat - .03) / tick));
      }
      while (true) {
        const at = cursor < 0 ? cue[cursor + intro] : downbeat + cursor * tick;
        if (at >= until) return;
        if (at >= now - .03) {
          if (cursor < 0) handover(cursor + intro, at);
          else perform(cursor, at + (cursor % 2 ? tick * (haze ? .15 : grit ? .02 : .065) : 0));
        }
        cursor++;
      }
    }

    function fade(end) {
      mix.gain.setValueAtTime(1, end - .016);
      mix.gain.linearRampToValueAtTime(0, end);
    }
    function setFault(id) { fault = id; }
    return {song, start, downbeat, beat, queue, fade, silence, setFault};
  }

  function pump() {
    if (!current) return;
    try {
      if (ctx.state === 'closed') return stop();
      const now = ctx.currentTime, horizon = now + .16;
      if (outgoing) {
        if (now < current.start) outgoing.queue(now, Math.min(horizon, current.start));
        else {
          outgoing.silence();
          outgoing = null;
        }
      }
      current.queue(now, horizon);
    } catch {
      stop();
    }
  }

  function play(options = {}) {
    const song = resolve(options.song), previous = resolve(options.previous);
    if (!playable(song)) {
      stop();
      return false;
    }
    try {
      if (ctx?.state === 'closed') stop();
      open();
      if (!master) return false;
      if (options.volume != null) volume(options.volume);
      const ready = ctx.state === 'running' ? null : ctx.resume?.();
      let start = ctx.currentTime + .028;
      // If the previous song is still sounding, keep it playing to its next beat.
      if (current && previous && current.song.id === previous.id && start >= current.downbeat) {
        const {downbeat, beat} = current;
        start = downbeat + Math.ceil((start - downbeat) / beat) * beat;
      }
      clearInterval(timer);
      outgoing?.silence();
      outgoing = current;
      outgoing?.fade(start);
      const next = performance(song, playable(previous) ? previous : null, start, options);
      current = next;
      function begin() {
        if (current !== next) return;
        pump();
        if (current === next) timer = setInterval(pump, 48);
      }
      if (ready) ready.then(begin).catch(() => { if (current === next) stop(); });
      else begin();
      return current === next;
    } catch {
      stop();
      return false;
    }
  }

  // Faults and repairs change the arrangement without rewinding the beat.
  window.FloodlightSound = {play, stop, volume, setFault: id => current?.setFault(id)};
})();

(() => {
  'use strict';
  // Each bar has a bass root, a four-note voicing and a melody keyed by sixteenth.
  // Bass patterns use root, third, fifth, octave and pickups into the next chord.
  const songs = [
    { // Moonpool · D minor. Falling bell phrases over a syncopated pedal.
      bpm: 78, swing: .08, delay: 3, room: .37,
      bass: ['r... ..f. o... .t..', 'r... .f.. ..o. ..n.'],
      kit:  ['k... ...k ..s. ....', 'k... ..k. ..s. .k..'],
      hats: '.... x..h ..h. o...',
      bars: [
        [38, [53,57,60,64], {0:76, 3:72, 6:69, 10:72, 14:74}],
        [34, [53,57,60,62], {2:69, 6:65, 12:72}],
        [41, [52,55,57,60], {0:76, 3:72, 6:69, 9:67, 12:69}],
        [36, [52,55,59,62], {2:67, 8:62, 14:64}],
        [38, [53,57,60,64], {0:76, 3:72, 6:69, 10:77, 13:76}],
        [31, [53,57,58,62], {2:74, 6:70, 10:69, 14:65}],
        [34, [53,57,60,62], {0:72, 4:69, 7:65, 12:62}],
        [33, [52,55,57,61], {2:64, 8:67, 11:69, 14:73}]
      ]
    },
    { // Night Express · E minor. Rolling wheel pairs and a delayed backbeat.
      bpm: 106, swing: .045, delay: 3, room: .18,
      bass: ['r..r ..o. f..r ..t.', 'r..r .f.. o..f ..n.'],
      kit:  ['k... s..k k... s...', 'k..k s... ..k. s..g'],
      hats: 'h.xh h.xh h.xh h.oh',
      bars: [
        [40, [55,59,62,66], {2:71, 4:74, 7:78, 10:76, 14:74}],
        [36, [55,59,62,64], {2:71, 5:67, 8:64, 14:67}],
        [43, [54,57,59,62], {2:71, 4:74, 7:78, 10:79, 14:78}],
        [38, [54,57,60,64], {2:76, 6:74, 9:69}],
        [40, [55,59,62,66], {2:71, 4:74, 7:78, 10:76, 13:74, 15:71}],
        [36, [55,59,62,64], {3:72, 6:71, 10:67, 14:64}],
        [33, [55,59,60,64], {2:69, 4:72, 7:76, 10:74, 14:72}],
        [35, [54,57,59,63], {2:71, 7:66, 10:69, 15:75}]
      ]
    },
    { // Glasshouse · A minor. Paired wooden mallets, loose sixteenths.
      bpm: 90, swing: .17, delay: 2, room: .25,
      bass: ['r... .t.. f..o ..f.', 'r..f ...o ..t. ..n.'],
      kit:  ['k... s..k ..k. s...', 'k..g s... .k.k s..g'],
      hats: '..x. .h.o ..x. .hh.',
      bars: [
        [33, [52,55,59,60], {0:64, 3:67, 5:72, 8:71, 13:67}],
        [38, [53,57,60,64], {1:69, 4:65, 7:64, 10:62}],
        [31, [53,57,59,62], {0:62, 3:65, 5:71, 8:69, 13:65}],
        [36, [52,55,59,62], {1:67, 4:64, 10:71, 14:72}],
        [29, [52,55,57,60], {0:76, 3:72, 5:69, 8:67, 13:69}],
        [35, [50,53,57,62], {1:65, 4:62, 7:69, 11:71}],
        [40, [50,56,59,64], {0:71, 3:68, 5:64, 8:62, 13:68}],
        [33, [52,55,59,60], {1:69, 5:64, 10:60}]
      ]
    },
    { // Ghost Signal · B minor. Slow swells and widely spaced replies.
      bpm: 72, swing: 0, delay: 4, room: .52,
      bass: ['r... .... ..o. .f..', 'r... .... f... ....'],
      kit:  ['k... .... s... ....', 'k... ..k. s... ...g'],
      hats: '.... ..h. .... .o..',
      bars: [
        [35, [54,57,61,62], {0:73, 6:74, 12:69}],
        [31, [54,57,59,62], {4:66, 13:62}],
        [38, [54,57,61,64], {0:69, 6:73, 12:76}],
        [33, [52,56,59,61], {4:71, 10:68}],
        [35, [54,57,61,62], {0:73, 6:74, 12:78}],
        [40, [55,59,62,66], {4:79, 8:78, 14:74}],
        [31, [54,57,59,62], {0:69, 7:71, 12:66}],
        [42, [52,57,61,66], {4:64, 11:61}]
      ]
    },
    { // Dial-Up · F-sharp minor. Short pulse notes and octave skips.
      bpm: 118, swing: .025, delay: 3, room: .14,
      bass: ['r.o. ..f. r.o. .f.t', 'r.o. .t.. r.o. ..nf'],
      kit:  ['k... b... k... b...', 'k... b..k k..k b..g'],
      hats: '..x. .ho. ..x. .hoh',
      bars: [
        [42, [57,61,64,68], {0:69, 2:73, 4:80, 7:76, 9:73, 12:69, 14:76}],
        [38, [54,57,61,64], {0:78, 3:73, 6:69, 10:66, 14:69}],
        [33, [52,56,59,61], {0:68, 2:73, 4:76, 7:71, 9:73, 12:69, 14:73}],
        [40, [56,59,62,66], {0:71, 3:68, 6:66, 10:64, 13:68}],
        [42, [57,61,64,68], {0:69, 2:73, 4:80, 7:81, 9:80, 12:76, 14:73}],
        [38, [54,57,61,64], {0:78, 3:76, 6:73, 10:69, 14:66}],
        [35, [54,57,61,62], {0:66, 2:69, 4:73, 7:74, 9:73, 12:69, 14:66}],
        [37, [53,56,59,61], {0:65, 3:68, 6:71, 10:73, 12:68, 15:65}]
      ]
    },
    { // Last Light · C major. A high repeated beacon over descending bass.
      bpm: 84, swing: .105, delay: 3, room: .34,
      bass: ['r... ..f. o... ..t.', 'r... ..o. .f.. ..n.'],
      kit:  ['k... s... ...k s...', 'k... s..k ..k. s...'],
      hats: '..h. ..x. ..h. ..o.',
      bars: [
        [36, [52,55,59,62], {0:79, 4:76, 7:74, 12:72}],
        [35, [50,55,57,59], {0:79, 5:74, 9:71}],
        [33, [52,55,59,60], {0:79, 4:76, 7:72, 11:71, 14:69}],
        [29, [52,55,57,60], {0:67, 8:64}],
        [36, [52,55,59,62], {0:79, 4:76, 7:74, 12:72}],
        [40, [55,59,62,66], {0:79, 5:78, 9:76}],
        [38, [53,57,60,64], {0:77, 4:76, 7:72, 11:69, 14:65}],
        [31, [53,57,59,62], {0:67, 6:62, 11:65, 14:71}]
      ]
    }
  ];
  for (const song of songs) {
    song.bass = song.bass.map(row => row.replace(/ /g, ''));
    song.kit = song.kit.map(row => row.replace(/ /g, ''));
    song.hats = song.hats.replace(/ /g, '');
  }
  let live, index = 0;
  const settings = { volume: .36, tone: .58, echo: .4, beat: .65 };
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  function gain(c, into, amount) {
    const node = c.createGain();
    node.gain.value = amount;
    node.connect(into);
    return node;
  }
  function noise(c, seconds, decay = false) {
    const b = c.createBuffer(decay ? 2 : 1, Math.floor(c.sampleRate * seconds), c.sampleRate);
    for (let ch = 0; ch < b.numberOfChannels; ch++) {
      const data = b.getChannelData(ch);
      for (let i = 0; i < data.length; i++)
        data[i] = (2 * Math.random() - 1) * (decay ? (1 - i / data.length) ** 3 : 1);
    }
    return b;
  }
  function set(values = {}) {
    for (const key of Object.keys(settings)) {
      if (Number.isFinite(values?.[key])) settings[key] = Math.max(0, Math.min(1, values[key]));
    }
    if (!live) return;
    const { c, master, deck } = live;
    const smooth = (param, value) => param.setTargetAtTime(value, c.currentTime, .035);
    smooth(master.gain, settings.volume);
    if (!deck) return;
    smooth(deck.filter.frequency, 520 * 28 ** settings.tone);
    if (!deck.song) return;
    smooth(deck.echo.gain, settings.echo * .48);
    smooth(deck.drums.gain, settings.beat);
  }
  function pan(c, dest, position) {
    if (!c.createStereoPanner) return dest;
    const node = c.createStereoPanner();
    node.pan.value = position;
    node.connect(dest);
    return node;
  }
  function filterInto(c, dest, type, frequency, q = .55) {
    const node = c.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = q;
    node.connect(dest);
    return node;
  }
  function track(d, source) {
    d.sources.add(source);
    source.onended = () => d.sources.delete(source);
  }
  // The held part is independent of the tail, so long chords can overlap
  // smoothly while a bass pickup releases before the next downbeat.
  function note(d, t, pitch, length, level, wave = 'sine', attack = .012, dest = d.keys, hold = 0) {
    const o = d.c.createOscillator(), g = gain(d.c, dest, 0);
    o.type = wave;
    o.frequency.value = hz(pitch);
    const peak = t + attack, tail = peak + hold;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(level, peak);
    if (hold) g.gain.exponentialRampToValueAtTime(level * .7, tail);
    g.gain.exponentialRampToValueAtTime(level * .18, tail + length * .45);
    g.gain.exponentialRampToValueAtTime(.00001, tail + length);
    o.connect(g);
    track(d, o);
    o.start(t);
    o.stop(tail + length + .01);
    return o;
  }
  function chordAt(d, t, chord, bar, quiet) {
    const q = d.tick, slow = d.index === 3;
    const rise = slow ? 4 : d.index === 4 ? .35 : 1.35;
    const hold = quiet ? 10 : d.index === 4 ? 4 : 9;
    chord.forEach((pitch, j) => {
      const when = t + j * (d.index === 5 ? .042 : .013);
      const side = (bar + j) % 2, level = j === 0 ? .063 : .052;
      note(d, when, pitch, q * 12, level, 'triangle', q * rise, d.pads[side], hold * q);
      note(d, when, pitch + (side ? .056 : -.05), q * 12, .028,
        'sine', q * (rise + .4), d.pads[1 - side], hold * q);
    });
  }
  function bassAt(d, t, i, root, chord, next, row, quiet) {
    const key = row[i];
    if (key === '.' || (quiet && i !== 0 && i !== 8)) return;
    const intervals = chord.map(n => (n - root) % 12);
    const third = intervals.find(n => n === 3 || n === 4) ?? intervals[0];
    const fifth = intervals.includes(7) ? 7 : intervals.includes(6) ? 6 : intervals[0];
    const pitch = { r:root, o:root + 12, f:root + fifth, t:root + third, n:next }[key];
    let ticks = 1;
    while (i + ticks < 16 && row[i + ticks] === '.') ticks++;
    const gate = d.tick * (quiet ? 6 : ticks) * (d.index === 4 ? .47 : .74);
    const level = i === 0 ? .23 : key === 'o' ? .149 : .184;
    const bass = note(d, t, pitch, .18, level, 'triangle', .016, d.bass, gate);
    if (i === 0 && (d.index === 0 || d.index === 3)) {
      bass.detune.setValueAtTime(-39, t);
      bass.detune.linearRampToValueAtTime(0, t + .13);
    }
    note(d, t, pitch + 12, .19, level * .26, 'sine', .009, d.bass, gate * .64);
  }
  function leadAt(d, t, pitch, i, bar, section) {
    const side = d.sides[(bar + i) % 2], q = d.tick;
    const level = (i % 4 === 0 ? .113 : .092) * (section === 2 ? .77 : 1);
    // Keep the contour, but let the middle eight answer an octave down.
    if (section === 2) pitch -= 12;
    switch (d.index) {
      case 0: {
        const bell = note(d, t, pitch, q * 7, level, 'sine', .013, side);
        bell.detune.setValueAtTime(-58, t);
        bell.detune.linearRampToValueAtTime(0, t + .087);
        note(d, t, pitch + 12.08, .43, level * .27, 'sine', .006, side);
        break;
      }
      case 1:
        note(d, t, pitch, q * 5, level, 'triangle', .015, side, q * .34);
        note(d, t + .016, pitch - 12.04, q * 4, level * .44, 'sine', .02, side);
        break;
      case 2:
        note(d, t, pitch, q * 4, level * 1.17, 'sine', .005, side);
        note(d, t, pitch + 19.04, .16, level * .39, 'sine', .003, side);
        note(d, t + .003, pitch + 24.9, .06, level * .12, 'sine', .002, side);
        break;
      case 3: {
        const call = note(d, t, pitch, q * 10, level, 'sine', .19, side, .27);
        call.detune.setValueAtTime(37, t);
        call.detune.linearRampToValueAtTime(-8, t + .41);
        note(d, t + .19, pitch + 12, q * 9, level * .23, 'sine', .34, side);
        break;
      }
      case 4:
        note(d, t, pitch, q * 1.45, level * .55, 'square', .009, side, q * .5);
        note(d, t, pitch + .055, q * 2.7, level * .51, 'triangle', .012, side);
        break;
      case 5:
        note(d, t, pitch, q * 9, level, 'sine', .02, side, .09);
        note(d, t, pitch + 12.03, .41, level * .34, 'triangle', .008, side);
        note(d, t + .017, pitch - 12, q * 7, level * .49, 'sine', .03, side);
        break;
    }
  }
  function brush(d, t, frequency, length, level, dest, type) {
    const src = d.c.createBufferSource(), envelope = gain(d.c, dest, 0);
    src.buffer = d.noise;
    src.connect(filterInto(d.c, envelope, type, frequency, .85));
    envelope.gain.setValueAtTime(0, t);
    envelope.gain.linearRampToValueAtTime(level, t + .003);
    envelope.gain.exponentialRampToValueAtTime(.00001, t + length);
    track(d, src);
    src.start(t, Math.random());
    src.stop(t + length);
  }
  // A slow filtered swell under the water and sky stations. Drift across
  // the stereo field over successive bars without moving the bass.
  function swell(d, t, bar) {
    const center = [720, 0, 0, 1240, 0, 430][d.index];
    if (!center || bar % 2) return;
    const length = d.tick * 22;
    const src = d.c.createBufferSource();
    src.buffer = d.noise;
    src.loop = true;
    const envelope = gain(d.c, d.pads[(bar / 2) % 2], 0);
    const band = filterInto(d.c, envelope, 'bandpass', center, 1.3);
    band.frequency.setValueAtTime(center * .56, t);
    band.frequency.exponentialRampToValueAtTime(center * 1.6, t + length * .56);
    band.frequency.exponentialRampToValueAtTime(center * .7, t + length);
    envelope.gain.setValueAtTime(0, t);
    envelope.gain.linearRampToValueAtTime(.085, t + length * .42);
    envelope.gain.linearRampToValueAtTime(0, t + length);
    src.connect(band);
    track(d, src);
    src.start(t, Math.random());
    src.stop(t + length);
  }
  function drumsAt(d, t, i, bar, quiet) {
    const hit = d.song.kit[bar % 2][i], hat = d.song.hats[i];
    const fill = bar % 8 === 7 && (i === 13 || i === 15);
    if ((hit === 'k' || hit === 'b') && (!quiet || i === 0)) {
      const kick = note(d, t, 36, .34, i ? .34 : .4, 'sine', .004, d.drums);
      kick.frequency.setValueAtTime(d.index === 3 ? 99 : 143, t);
      kick.frequency.exponentialRampToValueAtTime(d.index === 4 ? 54 : 46, t + .071);
    }
    if (!quiet && (hit === 's' || hit === 'b' || hit === 'g' || fill)) {
      const weight = hit === 'g' || fill ? .39 : 1;
      const snap = t + (d.index === 1 ? .014 : .008);
      note(d, snap, d.index === 2 ? 72 : 54, .12, .076 * weight, 'triangle', .004, d.drums);
      brush(d, snap, d.index === 2 ? 1400 : 2250, .235, .19 * weight, d.drums, 'bandpass');
    }
    if (hat !== '.' && (!quiet || hat === 'o')) {
      const level = hat === 'h' ? .037 : .069;
      brush(d, t, d.index === 1 ? 4300 : 5700, hat === 'o' ? .27 : .105,
        level * (.87 + .22 * Math.random()), d.hats, 'highpass');
    }
    if (d.index === 1 && !quiet && i % 8 === 3) {
      brush(d, t, 1060, .076, .105, d.drums, 'bandpass');
      brush(d, t + .052, 1530, .062, .087, d.hats, 'bandpass');
    }
  }
  function play(d, step, t) {
    const { bars, bass, swing } = d.song;
    const i = step % 16, bar = Math.floor(step / 16);
    const section = Math.floor(bar / 8) % 4, pos = bar % 8;
    const quiet = (section === 2 && pos < 4) || (section === 3 && pos === 7);
    const [root, chord, motif] = bars[pos];
    const next = bars[(pos + 1) % bars.length][0];
    if (i % 2) t += d.tick * swing;
    if (!i) {
      chordAt(d, t, chord, bar, quiet);
      swell(d, t, bar);
    }
    bassAt(d, t, i, root, chord, next, bass[(bar + (section === 1 ? 1 : 0)) % 2], quiet);
    if (motif[i] && !(quiet && i > 8)) leadAt(d, t, motif[i], i, bar, section);
    if (section !== 0 && !quiet && !motif[i]) {
      const answer = section === 3 ? [2, 6, 9, 14] : [6, 13];
      if (answer.includes(i)) {
        const n = chord[(Math.floor(i / 3) + pos) % 4] + (section === 2 ? 12 : 0);
        note(d, t + .018, n, d.tick * 6, .055, 'triangle', .034, d.sides[1 - bar % 2]);
      }
    }
    drumsAt(d, t, i, bar, quiet);
  }
  function dispose(d) {
    for (const source of d.sources) source.stop();
    d.sources.clear();
    d.delay?.disconnect();
    d.room?.disconnect();
    d.out.disconnect();
  }
  function retire(d) {
    clearInterval(d.timer);
    d.out.gain.setTargetAtTime(0, d.c.currentTime, .032);
    setTimeout(() => dispose(d), 215);
  }
  function tune(n) {
    index = Number.isInteger(n) && n >= 0 && n < songs.length ? n : -1;
    if (!live?.ready || live.deck?.index === index) return;
    const { c, mix, deck: old } = live;
    if (old) retire(old);
    const out = gain(c, mix, 0), filter = filterInto(c, out, 'lowpass', 3800);
    const d = live.deck = {
      c, index, out, filter, song: songs[index], noise: live.noise, sources: new Set()
    };
    out.gain.setTargetAtTime(1, c.currentTime, .04);
    if (!d.song) {
      // Sweeping across the dial only needs a noise loop and two filters.
      const hiss = c.createBufferSource();
      hiss.buffer = live.noise;
      hiss.loop = true;
      hiss.connect(filterInto(c, gain(c, filter, .097), 'highpass', 460));
      track(d, hiss);
      hiss.start();
      set();
      return;
    }
    d.tick = 15 / d.song.bpm;
    d.keys = filterInto(c, filter, 'lowpass', index === 4 ? 2400 : 6400);
    d.drums = gain(c, filter, settings.beat);
    d.hats = pan(c, d.drums, .25);
    d.bass = filterInto(c, filter, 'lowpass', 630);
    d.sides = [pan(c, d.keys, -.21), pan(c, d.keys, .21)];
    d.delay = c.createDelay(1);
    d.delay.delayTime.value = d.tick * d.song.delay;
    d.echo = gain(c, filter, settings.echo * .48);
    d.keys.connect(d.delay).connect(d.echo);
    // Each repeat loses some high end. Keep the feedback loop below unity.
    d.delay.connect(filterInto(c, gain(c, d.delay, .32), 'lowpass', 2350));
    d.room = c.createConvolver();
    d.room.buffer = live.impulse;
    d.keys.connect(d.room).connect(gain(c, filter, d.song.room));
    const pad = filterInto(c, filter, 'lowpass', index === 3 ? 820 : 1380);
    pad.connect(gain(c, d.room, .55));
    d.pads = [pan(c, pad, -.52), pan(c, pad, .52)];
    set();

    let next = c.currentTime + .025, step = 0;
    function schedule() {
      const now = c.currentTime;
      const horizon = now + (window.document?.hidden ? 1.25 : .24);
      // Skip missed notes after a stalled main thread instead of bunching them.
      if (next < now) {
        const missed = Math.floor((now - next) / d.tick);
        step += missed;
        next += missed * d.tick;
      }
      while (next < horizon) {
        play(d, step++, Math.max(next, now + .004));
        next += d.tick;
      }
    }
    schedule();
    d.timer = setInterval(schedule, 45);
  }
  async function start(n, controls) {
    if (!live) {
      const c = new (window.AudioContext || window.webkitAudioContext)();
      const meter = c.createAnalyser();
      meter.fftSize = 1024;
      meter.connect(c.destination);
      const master = gain(c, meter, 0);
      const mix = c.createDynamicsCompressor();
      mix.threshold.value = -9;
      mix.knee.value = 8;
      mix.ratio.value = 5;
      mix.attack.value = .006;
      mix.release.value = .18;
      mix.connect(master);
      live = { c, meter, master, mix, data: new Float32Array(meter.fftSize) };
    }
    const state = live;
    state.cancel?.();
    // A browser can leave resume() pending indefinitely while autoplay is blocked.
    let cancel;
    const cancelled = new Promise(resolve => { cancel = resolve; });
    state.cancel = cancel;
    try {
      set(controls);
      tune(n);
      await Promise.race([state.c.resume(), cancelled]);
      if (live !== state || state.cancel !== cancel || state.ready) return;
      state.noise = noise(state.c, 2);
      state.impulse = noise(state.c, 2.4, true);
      state.ready = true;
      tune(index);
    } catch (error) {
      if (live !== state || state.cancel !== cancel) return;
      stop();
      throw error;
    } finally {
      if (state.cancel === cancel) state.cancel = null;
    }
  }
  function stop() {
    if (!live) return;
    const { c, master, deck, cancel } = live;
    live = null;
    cancel?.();
    clearInterval(deck?.timer);
    master.gain.setTargetAtTime(0, c.currentTime, .012);
    const close = () => {
      if (deck) dispose(deck);
      c.close().catch(() => {});
    };
    if (c.state === 'running') setTimeout(close, 85);
    else close();
  }
  function meter() {
    if (!live?.ready) return 0;
    const { meter, data } = live;
    meter.getFloatTimeDomainData(data);
    let sum = 0;
    for (const s of data) sum += s * s;
    return Math.min(1, Math.sqrt(sum / data.length) * 9);
  }
  window.ArcadeSynth = { start, stop, tune, set, meter };
})();

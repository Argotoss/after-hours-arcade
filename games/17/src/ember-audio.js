"use strict";

// The Copper Rain · cockpit recorder, pod monitor and sound from the bay.
// Times in the score are seconds on the cockpit tape, including envelope points.
const EmberAudio = (() => {
  const end = 150;
  let context, noise, tape, run;

  function score(radio) {
    const parts = [];
    function add(at, type, hz, pan, shape, q = 1) {
      const [from, to] = Array.isArray(hz) ? hz : [hz, hz];
      const length = shape[shape.length - 1][0];
      parts.push({at, type, from, to, pan, shape, q, length, offset: parts.length * .283});
    }

    // A soft mallet or a short contact, with a much longer, quieter tail.
    function strike(at, type, hz, pan, level, length, attack = .005, q) {
      const tail = length - attack;
      add(at, type, hz, pan, [
        [0, 0], [attack, level], [attack + tail * .14, level * .41],
        [attack + tail * .48, level * .09], [length, 0]
      ], q);
    }

    function relay(at, pitch, pan, strength = 1) {
      strike(at, 'bandpass', [pitch * 3, pitch], pan, .23 * strength, .068, .002, .8);
      strike(at + .004, 'sine', [pitch, pitch * .64], pan, .039 * strength, .082, .002);
    }

    // The dull propeller beat and cabin air stay level even when the picture rolls.
    add(0, 'sine', 96, -.12, [[0, .011], [148, .011], [end, 0]]);
    add(0, 'sine', 96.23, .12, [[0, .005], [148, .005], [end, 0]]);
    add(0, 'lowpass', 620, 0, [
      [0, .077], [19, .092], [40, .072], [57, .091], [73, .079],
      [93, .081], [109, .093], [136, .074], [148, .08], [end, 0]
    ], -3);
    add(0, 'bandpass', 1060, -.26, [[0, .019], [41, .032], [82, .02], [82.99, .02], [83, 0]]);
    add(101, 'bandpass', 1370, .25, [[0, 0], [.18, .026], [29, .017], [47, .021], [49, 0]]);

    // The bay's sync bell has two close beating partials and a short bronze rim.
    function bell(at, level) {
      for (const [hz, gain, decay] of [
        [523.25, .043, 2.8], [526.1, .014, 1.95], [784, .018, 1.56],
        [1392, .009, .62], [2117, .004, .21]
      ]) strike(at, 'sine', hz, -.18, gain * level, decay, .008);
    }
    bell(22, 1);
    bell(22.7, .82);
    bell(124, 1);

    // A rising fuse, a round report over water and the scattered falling sparks.
    // The two shells reach the top at 14% of their 8 s and 10 s arcs.
    function bloom(at, rise, pan) {
      add(at, 'bandpass', [420, 1630], pan, [[0, 0], [rise * .76, .073], [rise, 0]], 2);
      const peak = at + rise;
      strike(peak, 'lowpass', [510, 155], pan, .38, 2.75, .043, -2);
      strike(peak, 'sine', [128, 62], pan, .036, 1.32, .04);
      strike(peak + .31, 'bandpass', [310, 170], -pan, .2, 3.2, .13, .7);
      const sparks = [.09, .24, .33, .57, .91, 1.03, 1.56, 2.24, 2.36, 3.12];
      sparks.forEach((delay, i) => {
        const side = pan + Math.sin(i * 2.4) * .32;
        strike(peak + delay, 'bandpass', 2150 - i * 123, side, .094 / (1 + delay), .22 + i * .041, .009);
      });
    }
    bloom(48, 1.12, -.23);
    bloom(97, 1.4, .32);

    // Distant cheers carry across the water. Let the pier come through again
    // as the director leaves the mic open at the end of the reel.
    function pier(at, span, level) {
      add(at, 'bandpass', [590, 790], -.44, [
        [0, 0], [span * .46, level], [span * .72, level * .65], [span, 0]
      ], 3.2);
      add(at, 'bandpass', [1230, 950], .44, [
        [0, 0], [span * .35, level * .32], [span * .66, level * .75], [span, 0]
      ], 2.4);
    }
    pier(50.1, 4.8, .075);
    pier(99.6, 5.7, .069);
    pier(145.8, 4.2, .126);

    // Return command, collar slip and the free-running motor as the pod rolls.
    relay(62, 740, .3, .73);
    add(62.06, 'triangle', [254, 398], .32, [[0, 0], [.16, .014], [1.86, .013], [1.94, 0]]);
    relay(64, 975, .32);
    relay(64.071, 720, .32, .78);
    relay(64.184, 580, .32, .48);
    strike(64.2, 'sine', [845, 1130], .35, .018, 1.21, .085);
    add(64, 'bandpass', [1280, 610], .36, [[0, 0], [.08, .11], [.41, .043], [17.91, .062], [18, 0]], 2.6);
    add(64, 'triangle', [372, 263], .35, [
      [0, 0], [.23, .015], [3, .009], [7, .013], [13, .009], [17.84, .014], [18, 0]
    ]);
    relay(82, 485, .33, .64);

    // A dry shutter and the loss of the monitor hiss. The recorder keeps rolling.
    relay(83, 605, -.15);
    strike(83.014, 'bandpass', [2600, 520], -.15, .16, .17, .013, .72);
    relay(83.11, 365, -.15, .65);
    relay(101, 390, -.15, .72);
    relay(101.086, 720, -.15, .58);
    strike(101.09, 'bandpass', [650, 1910], .22, .095, .48, .036);

    // Radio keys open on spoken captions. Bracketed sound cues already have parts.
    radio.forEach(([at, speaker, words], i) => {
      if (!Number.isFinite(at) || at >= end || /^\s*\[/.test(words)) return;
      const incoming = /radio|director|pier/i.test(speaker);
      const pan = incoming ? -.24 : .1;
      const band = incoming ? 1930 : 1430;
      const span = Math.min(3.9, .55 + words.length / 19, (radio[i + 1]?.[0] ?? end) - at - .1);
      if (span < .2) return;
      add(at, 'bandpass', band, pan, [
        [0, 0], [.012, .134], [.052, .047], [.12, .023], [span - .06, .016], [span, 0]
      ], .86);
      strike(at + span - .06, 'bandpass', [band, 820], pan, .096, .128, .008, .62);
    });
    for (const at of [15.67, 39.38, 56.9, 76.22, 91.8, 118.53, 141.05]) {
      strike(at, 'bandpass', [2900, 1150], -.2, .057, .093, .003);
      strike(at + .12, 'bandpass', 1650, -.14, .032, .046, .003);
    }
    return parts.sort((a, b) => a.at - b.at);
  }

  // A single, repeatable strip of tape noise. Each filtered layer reads a
  // different section so that coincident sounds don't reinforce one another.
  function noiseBuffer() {
    const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
    const data = buffer.getChannelData(0);
    let seed = 5104;
    for (let i = 0; i < data.length; i++) {
      seed = Math.imul(seed, 1664525) + 1013904223 | 0;
      data[i] = seed / 2147483648;
    }
    return buffer;
  }

  function voice(part, now) {
    const {rate, origin, output, sources} = run;
    const {at, length, type, from, to, shape, pan, q} = part;
    const start = origin + at / rate, stop = start + length / rate;
    if (stop <= now) return;
    const when = Math.max(now, start);
    const elapsed = (when - start) * rate;
    const filtered = type === 'lowpass' || type === 'bandpass';
    const source = filtered ? context.createBufferSource() : context.createOscillator();
    const color = filtered ? context.createBiquadFilter() : source;
    if (filtered) {
      source.buffer = noise;
      source.loop = true;
      source.connect(color);
      color.Q.value = q;
    }
    color.type = type;
    color.frequency.setValueAtTime(from + (to - from) * elapsed / length, when);
    if (from !== to) color.frequency.linearRampToValueAtTime(to, stop);

    // Enter an existing sound at its current envelope and pitch on every seek.
    const level = context.createGain();
    let i = 1;
    while (i < shape.length - 1 && shape[i][0] <= elapsed) i++;
    const [a, left] = shape[i - 1], [b, right] = shape[i];
    level.gain.setValueAtTime(left + (right - left) * (elapsed - a) / (b - a), when);
    for (; i < shape.length; i++) {
      level.gain.linearRampToValueAtTime(shape[i][1], start + shape[i][0] / rate);
    }
    color.connect(level);
    const position = pan && context.createStereoPanner ? context.createStereoPanner() : null;
    if (position) {
      position.pan.value = pan;
      level.connect(position);
    }
    (position || level).connect(output);
    function release() {
      source.onended = null;
      sources.delete(source);
      source.disconnect();
      if (filtered) color.disconnect();
      level.disconnect();
      position?.disconnect();
    }
    source.onended = release;
    sources.set(source, release);
    if (filtered) source.start(when, (part.offset + elapsed / rate) % noise.duration);
    else source.start(when);
    source.stop(stop);
  }

  function clear() {
    if (!run) return;
    run.output.disconnect();
    for (const [source, release] of run.sources) {
      try { source.stop(); } catch { /* Already ended. */ }
      release();
    }
    run = null;
  }

  function pause() {
    clear();
    if (context?.state === 'running') context.suspend?.()?.catch(() => {});
  }

  // The host's playback frame is the only scheduler. Look ahead a fraction of
  // a real second so that the audio clock can place closely spaced contacts.
  function schedule(now) {
    const horizon = (now + .16 - run.origin) * run.rate;
    while (run.next < run.parts.length && run.parts[run.next].at <= horizon) {
      voice(run.parts[run.next++], now);
    }
  }

  function play(t, rate, radio = []) {
    clear();
    try {
      const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Audio) return false;
      if (!context || context.state === 'closed') {
        context = new Audio();
        noise = null;
      }
      const session = {output: context.createGain(), sources: new Map(), rate, next: 0};
      run = session;
      context.resume().catch(() => { if (run === session) clear(); });
      if (!noise) noise = noiseBuffer();
      if (tape?.radio !== radio) tape = {radio, parts: score(radio)};
      run.parts = tape.parts;
      const now = context.currentTime;
      run.origin = now - t / rate;
      run.output.gain.setValueAtTime(0, now);
      run.output.gain.linearRampToValueAtTime(.62, now + .006);
      run.output.connect(context.destination);
      schedule(now);
      return true;
    } catch {
      clear();
      return false;
    }
  }

  function tick(t, rate, radio) {
    if (!run) return;
    if (t >= end) return pause();
    if (context.state !== 'running') return;
    const now = context.currentTime;
    if (rate !== run.rate || Math.abs(now - run.origin - t / rate) > .12) {
      play(t, rate, radio);
      return;
    }
    try { schedule(now); } catch { clear(); }
  }

  return {play, pause, tick};
})();

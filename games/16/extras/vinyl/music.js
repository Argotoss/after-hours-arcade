"use strict";

// Scores use sixteenths within each bar. Notes are MIDI pitches, not samples.
const GrooveMusic = (() => {
  const records = [
    {
      name: "Blue Hour", bpm: 84, seed: 414, swing: .12,
      // B-flat major 9, C 6/9, D minor 9, A minor 9
      keys: [[50,53,57,60,65], [52,55,57,62], [53,57,60,64], [48,52,55,59]],
      bass: [34,36,38,33],
      lead: [
        [0,69,4],[3,72,2],[6,77,5],[11,76,2],[14,72,3],
        [18,67,3],[21,69,4],[26,74,4],[30,72,2],
        [32,69,3],[35,65,3],[38,64,2],[41,65,4],[46,69,2],
        [50,64,5],[55,60,3],[58,59,3],[62,64,1.8]
      ],
      kicks: [[0,7,10],[0,6,11,14],[0,3,10],[0,7,9,14]]
    },
    {
      name: "Paper Moons", bpm: 76, seed: 933, swing: .07,
      // E minor 9, G major 7, C major 9, B minor 7
      keys: [[55,59,62,66],[54,59,62,67],[52,55,59,62],[54,57,59,62]],
      bass: [40,31,36,35],
      lead: [
        [1,71,5],[5,74,2],[8,78,3],[11,79,5],
        [16,78,3],[19,74,3],[23,71,3],[29,69,2],
        [32,67,6],[38,64,4],[42,62,3],[46,67,2],
        [49,66,5],[54,62,2],[58,59,5]
      ],
      kicks: [[0,9,13],[0,3,10],[0,6,9,14],[0,7,11]]
    },
    {
      name: "Last Tram", bpm: 94, seed: 203, swing: .17,
      // F-sharp minor 9, D major 7, A major 9, E add 9
      keys: [[52,57,61,68],[54,57,61,66],[52,56,59,61],[52,56,59,66]],
      bass: [30,38,33,40],
      lead: [
        [0,73,3],[4,76,2],[7,73,3],[10,69,2],[13,68,2],
        [16,66,4],[22,69,1.5],[24,73,3],[29,69,2],
        [32,71,2],[35,73,4],[39,76,2],[42,80,3],[46,76,2],
        [50,71,4],[55,68,2],[59,66,3],[62,68,2]
      ],
      kicks: [[0,6,8,11],[0,7,10,14],[0,5,8,11],[0,6,9,10,14]]
    }
  ];
  const rate = 24000;
  const tau = Math.PI * 2;
  const frequency = note => 440 * 2 ** ((note - 69) / 12);
  const sine = Math.sin;
  const decay = Math.exp;

  function cutRecord(index) {
    const score = records[index];
    const chopLength = Math.round(rate * 120 / score.bpm);
    const step = chopLength / 8;
    const length = chopLength * 8;
    const left = new Float32Array(length);
    const right = new Float32Array(length);
    const drums = new Float32Array(length);
    let seed = score.seed;
    function noise() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2147483648 - 1;
    }
    function at(beat) {
      return Math.round((beat + (beat % 2 === 1 ? score.swing : 0)) * step);
    }

    // Detuned tine, soft felt attack and a slowly disappearing upper register.
    function piano(beat, note, duration, level, pan, lead = false) {
      const start = at(beat);
      const n = Math.round(duration * step);
      const pitch = tau * frequency(note) / rate;
      const fall = decay(-1 / (rate * (lead ? .49 : 1.16)));
      const release = Math.min(n * .4, rate * .22);
      let envelope = 1;
      for (let i = 0; i < n; ++i) {
        const pos = (start + i) % length;
        const phase = i * pitch + .11 * sine(i * .0012 + beat);
        const attack = Math.min(1, i / (lead ? 190 : 410));
        const amp = attack * envelope * level * Math.min(1, (n - i) / release);
        const tine = sine(phase * 2.003) * .28 + sine(phase * 3.997) * .1;
        const signal = amp * (sine(phase + envelope * tine) + .25 * sine(phase * 1.003)
          + .12 * sine(phase * .997) + (lead ? .08 : .16) * sine(phase * 2));
        left[pos] += signal * (1 - pan);
        right[pos] += signal * (1 + pan);
        envelope *= fall;
      }
    }

    function bass(beat, note, duration, level) {
      const n = Math.round(duration * step);
      const pitch = tau * frequency(note) / rate;
      const start = at(beat);
      for (let i = 0; i < n; ++i) {
        const phase = pitch * i;
        const body = sine(phase) + .29 * sine(phase * 2) + .105 * sine(phase * 3);
        const gate = Math.min(1, i / 490, (n - i) / 1600);
        drums[(start + i) % length] += body * gate * level * decay(-i / 22200);
      }
    }

    function hit(beat, voice, level) {
      const start = at(beat) + (voice === "snare" ? 205 : 0);
      const n = Math.round(rate * ({ kick: .38, snare: .24, hat: .09, open: .19 })[voice]);
      let prev = 0, lp = 0;
      for (let i = 0; i < n; ++i) {
        const t = i / rate;
        const rnd = noise();
        const high = rnd - prev;
        prev = rnd;
        lp += (rnd - lp) * .42;
        let signal;
        if (voice === "kick") {
          const phase = tau * (49 * t + 2.4 * (1 - decay(-49 * t)));
          signal = (sine(phase) + .12 * sine(2 * phase)) * decay(-10.7 * t)
            + .11 * lp * decay(-240 * t);
        } else if (voice === "snare") {
          signal = .55 * sine(1178 * t) * decay(-28 * t)
            + .26 * sine(1920 * t) * decay(-36 * t) + lp * decay(-14 * t)
            + .23 * high * decay(-26 * t);
        } else {
          signal = (high + .12 * sine(31000 * t) * sine(13900 * t))
            * decay(-(voice === "hat" ? 53 : 22) * t);
        }
        drums[(start + i) % length] += signal * level * Math.min(1, i / 42, (n - i) / 220);
      }
    }

    score.keys.forEach((chord, bar) => {
      const base = bar * 16;
      chord.forEach((note, j) => {
        piano(base + .047 * j, note, 16.9, .083 - j * .005, (j % 2 ? .18 : -.18));
        piano(base + (bar % 2 ? 10 : 9) + .04 * j, note, 5.2, .035, (j % 2 ? -.15 : .15));
      });
      const root = score.bass[bar];
      bass(base, root, 6.7, .29);
      bass(base + 7, root + 12, 1.5, .15);
      bass(base + 9, root, 4.7, .24);
      bass(base + 14, root + (bar % 2 ? 7 : 12), 1.9, .15);
      score.kicks[bar].forEach((beat, k) => hit(base + beat, "kick", k ? .44 : .57));
      hit(base + 4, "snare", .24);
      hit(base + 12, "snare", .27);
      if (bar % 2) hit(base + 15, "snare", .065);
      for (let h = 0; h < 16; ++h) {
        if (h % 2 === 0) hit(base + h, h === 14 ? "open" : "hat", h % 4 ? .065 : .032);
        else if (noise() > .27) hit(base + h, "hat", .024);
      }
    });
    score.lead.forEach(([beat,note,duration], i) =>
      piano(beat, note, duration + .7, .127 + .014 * noise(), .085 * sine(i), true));

    // Circular, opposite-channel taps keep the tail intact across the loop seam.
    const a = left.slice(), b = right.slice();
    const tap1 = Math.round(step * 3), tap2 = Math.round(step * 6);
    let l = 0, r = 0, crackle = 0;
    for (let i = 0; i < length; ++i) {
      const one = (i - tap1 + length) % length, two = (i - tap2 + length) % length;
      crackle *= .86;
      if (noise() > .9995) crackle = noise() * .028;
      const center = drums[i] + .003 * noise() + crackle;
      const dryL = a[i] + center + .21 * b[one] + .08 * a[two] + .11 * b[(i + length - 631) % length];
      const dryR = b[i] + center + .16 * a[one] + .125 * b[two] + .09 * a[(i + length - 941) % length];
      l += .7 * (dryL - l);
      r += .7 * (dryR - r);
      // A tiny taper on every cut makes arbitrary pad orders click-free.
      const offset = i % chopLength;
      const edge = Math.min(1, offset / 40, (chopLength - 1 - offset) / 72);
      left[i] = Math.tanh(l * 1.18) * edge;
      right[i] = Math.tanh(r * 1.18) * edge;
    }
    return { rate, channels: [left,right], chopLength, duration: length / rate };
  }

  // Each bar shows an actual peak/RMS blend for the corresponding time range.
  function waveform(record, chop, bars) {
    const data = record.channels[0];
    const start = chop * record.chopLength;
    const width = record.chopLength / bars;
    let path = "";
    for (let b = 0; b < bars; ++b) {
      let sum = 0, peak = 0;
      for (let j = Math.floor(b * width); j < (b + 1) * width; j += 3) {
        const value = data[start + j];
        peak = Math.max(peak, Math.abs(value));
        sum += value * value;
      }
      const rms = Math.sqrt(3 * sum / width);
      const y = Math.max(1, Math.min(49, Math.round(95 * (rms * .78 + peak * .25))));
      path += 'M' + (b * 4 + .5) + ' ' + (50 - y) + 'h3v' + (2 * y) + 'h-3Z';
    }
    return '<svg aria-hidden="true" viewBox="0 0 ' + (bars * 4) + ' 100" preserveAspectRatio="none"><path d="' + path + '"/></svg>';
  }
  return { records, cutRecord, waveform };
})();

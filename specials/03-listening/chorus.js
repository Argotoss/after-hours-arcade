(() => {
  'use strict';

  // The four seeds sound D, F#, A and B. Keep A and B apart on strong beats.
  const partners = [[2, 1, 3], [3, 2, 0], [0, 1], [1, 0]];
  function harmonize(lead, wish, turn) {
    if (lead < 0 || partners[lead].includes(wish)) return wish;
    const choices = partners[lead];
    return choices[turn % choices.length];
  }

  window.GardenChorus = function (songs, variation = 0) {
    const [mirror, dance, stairs] = songs.map(song => song.slice());
    const breath = () => Array(8).fill(-1);
    const notes = [...new Set(mirror.slice(0, 4).filter(n => n >= 0))];
    const bells = dance.filter(n => n >= 0);
    const turn = variation % 4;
    const bell = i => bells[(i + turn) % 4];
    const hum = i => notes[(i + Math.floor(variation / 2)) % notes.length];
    const velaFirst = variation % 2 === 1;
    const sway = [0, 9, -8, 4][turn];

    // Let Morrow's first half ring alone. A pickup covers a leading rest.
    // Pip catches the returning phrase, including the spaces in the mirror.
    const glints = breath();
    if (mirror[0] < 0) glints[0] = bell(3);
    for (let i = 4; i < 8; i++) {
      if (mirror[i] < 0 || dance[i] >= 0) {
        glints[i] = harmonize(mirror[i], bell(i - 4), variation + i);
      }
    }

    // Trade pairs of answers in Pip's four rests, whichever foot starts.
    const low = breath(), high = breath();
    let gap = 0;
    dance.forEach((note, i) => {
      if (note >= 0) return;
      if ((gap < 2) === velaFirst) high[i] = stairs[(velaFirst ? 2 : 0) + gap % 2];
      else low[i] = hum(gap % 2);
      gap++;
    });

    // Vela takes two steps alone. The bass reflects the climb in contrary
    // motion. Pip completes the D major and B minor triads.
    const reflection = breath(), chimes = breath();
    for (let i = 2; i < 8; i++) {
      reflection[i] = 3 - stairs[i];
      if (dance[i] >= 0) chimes[i] = [1, 0, 0, 1][stairs[i]];
    }

    // Compress the mirror under a duet. Trade the outer voices of B minor
    // on encores, take a breath together, then land on D major.
    const bass = [hum(0), hum(1), hum(1), hum(0), velaFirst ? 3 : 0, 2, -1, 0];
    const treble = [-1, -1, -1, -1, velaFirst ? 0 : 3, 1, -1, 2];
    const bellsOut = [-1, -1, -1, -1, 1, -1, -1, 1];
    for (let i = 0; i < 4; i++) {
      if (dance[i] >= 0) bellsOut[i] = harmonize(bass[i], bell(Math.floor(i / 2)), variation + i);
      else treble[i] = harmonize(bass[i], stairs[3 - i], variation + i);
    }

    return [
      {
        title: 'Through the glass fern',
        caption: 'Morrow sings your tune both ways. A bell answers from another star.',
        tempo: 394 + sway, voices: [mirror, glints, breath()]
      },
      {
        title: 'Room for one more',
        caption: 'Pip rings your chorus bells. Two strangers take turns singing in the gaps.',
        tempo: 326 + sway, voices: [low, dance, high]
      },
      {
        title: 'The iris stair',
        caption: 'Vela whistles your steps along a star iris. Morrow starts at the other end.',
        tempo: 304 + sway, voices: [reflection, chimes, stairs]
      },
      {
        title: 'A light in every seed',
        caption: 'All three meet in your garden. They know each other’s songs by heart.',
        tempo: 414 + sway, voices: [bass, bellsOut, treble]
      }
    ];
  };
})();

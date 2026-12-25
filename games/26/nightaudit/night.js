(() => {
  'use strict';

  // Indexes in the signed book and room order are part of the save format.
  const rooms = [
    { key: 'lift', number: '0', title: 'The Bell Lift', takes: 'sound' },
    { key: 'glass', number: '12½', title: 'The Glasshouse', takes: 'light' },
    { key: 'mail', number: '∞', title: 'The Post Room', takes: 'words' },
    { key: 'quay', number: 'Quay', title: 'The waiting boat', takes: 'a stranded partner' }
  ];
  const sights = [
    'The lift has no floor. Under the grate, the river runs straight down. A bell repeats every sound the water stole.',
    'The roof is the pond above the palms. A second moon hangs upside down among the branches, hungry for a little light.',
    'Every arch opens on another sorting room. Here a letter can be answered years before it was written.',
    'A boat waits below the kitchen stairs. Only those whose partner is lost can board alone.'
  ];
  const order = ['singer', 'pilot', 'widow', 'porter', 'courier', 'printer'];
  const times = ['11:52 PM', '12:19 AM', '1:11 AM', '2:07 AM', '3:33 AM', '4:48 AM'];
  const partners = [3, 5, 4, 0, 2, 1];
  const guests = order.map((id, i) => ({
    ...window.MOON_STORY.find(g => g.id === id), time: times[i], partner: partners[i]
  }));
  const tides = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [1, 0, 2], [0, 2, 1], [2, 1, 0]];

  function required(book, i) {
    const first = i < 3 ? i : partners[i];
    const room = tides[book.tide][first];
    return i < 3 || book.stamps[first] === room ? room : 3;
  }

  function result(book, i) {
    const expected = required(book, i);
    const safe = book.stamps[i] === expected;
    return { expected, safe, reunited: i >= 3 && safe && expected !== 3 };
  }

  function reason(book, i) {
    const expected = required(book, i);
    if (i < 3) {
      const { proof } = window.TideVoice(i, expected);
      const room = rooms[expected];
      return `${proof} That belongs in ${room.title.replace(/^The /, 'the ')} (${room.number}).`;
    }
    const earlier = guests[partners[i]];
    return expected === 3
      ? `${earlier.name} was lost. Their partner needs the boat at the Quay.`
      : `${earlier.name} is safe in ${rooms[expected].number}. The second name belongs on the same door.`;
  }
  function canRepair(book) {
    return book.stage === 'ink' && !book.repair && !result(book, book.stamps.length - 1).safe;
  }
  function repair(book) {
    if (!canRepair(book)) return;
    const index = book.stamps.length - 1;
    book.repair = { index, from: book.stamps[index] };
    book.stamps[index] = required(book, index);
  }
  function tally(book) {
    const entries = book.stamps.map((_, i) => result(book, i));
    return {
      pairs: entries.filter(entry => entry.reunited).length,
      safe: entries.filter(entry => entry.safe).length
    };
  }

  const endings = ['all', 'some', 'alone', 'stay'];
  function endingFor(book, choice) {
    if (choice === 'stay') return 'stay';
    const { pairs } = tally(book);
    return pairs === 3 ? 'all' : pairs ? 'some' : 'alone';
  }

  window.ReturningTide = { rooms, guests, tides, sights, required, result, reason, canRepair, repair, tally, endings, endingFor };
})();

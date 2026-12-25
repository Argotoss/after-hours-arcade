(() => {
  'use strict';
  const night = window.ReturningTide;
  const { rooms, guests, result, reason } = night;

  night.voice = (book, i) => {
    const first = i < 3 ? i : guests[i].partner;
    const room = night.tides[book.tide][first];
    const clue = window.TideVoice(i, room);
    if (i >= 3) {
      const earlier = window.TideVoice(first, room);
      clue.after = earlier.echo[result(book, first).safe ? 0 : 1];
    }
    return clue;
  };

  function rowFor(book, i) {
    const { name, time, role, partner } = guests[i];
    const row = { name, time, role, room: '', status: 'waiting', note: '', link: '' };
    if (i >= book.stamps.length) {
      if (i === book.stamps.length && book.stage === 'arrivals') {
        row.status = 'current';
        row.note = i < 3 ? 'What did the river take?' : 'Whose door are they seeking?';
      }
      return row;
    }
    const { safe, reunited } = result(book, i);
    row.room = rooms[book.stamps[i]].number;
    row.status = safe ? 'safe' : 'lost';
    if (book.repair?.index === i) row.note = 'Rebooked from ' + rooms[book.repair.from].number;
    else if (!safe) row.note = 'The ink ran into the river.';
    else if (i < 3) row.note = 'Holding ' + rooms[book.stamps[i]].takes + ' in trust';
    else row.note = reunited ? 'Two names on the door' : 'A single seat on the boat';
    if (partner < book.stamps.length) {
      row.link = 'Line ' + (partner + 1) + ' · ' + guests[partner].name;
    }
    return row;
  }

  night.ledger = (book, page, chosen) => window.MoonLedger({
    rows: guests.map((_, i) => rowFor(book, i)),
    page,
    preview: chosen === null ? '' : rooms[chosen].number
  });
  night.record = (book, i) => {
    const row = rowFor(book, i);
    const signed = row.room !== '';
    return {
      ...row,
      signed,
      explanation: signed ? reason(book, i) : '',
      other: row.link ? guests[i].partner : null
    };
  };
})();

(() => {
  'use strict';
  const night = window.ReturningTide;
  const key = 'moonlight-hotel.returning-tide.v1';
  const roomNumber = n => Number.isInteger(n) && n >= 0 && n < night.rooms.length;
  const isTide = n => Number.isInteger(n) && n >= 0 && n < night.tides.length;

  function fresh(previous) {
    return {
      version: 1,
      tide: previous ? (previous.tide + 1) % night.tides.length : 0,
      examined: night.guests.map(() => 0),
      stamps: [], stage: 'arrivals', repair: null, ending: null,
      found: previous ? previous.found.slice() : []
    };
  }
  function valid(b) {
    if (!b || b.version !== 1 || !isTide(b.tide) ||
        !Array.isArray(b.stamps) || !b.stamps.every(roomNumber) ||
        !Array.isArray(b.found) || b.found.length > night.endings.length ||
        new Set(b.found).size !== b.found.length || !b.found.every(id => night.endings.includes(id))) return false;
    if (b.examined !== undefined && (!Array.isArray(b.examined) || b.examined.length !== 6 ||
        !b.examined.every(flags => Number.isInteger(flags) && flags >= 0 && flags <= 7))) return false;
    const n = b.stamps.length;
    if (n > night.guests.length) return false;
    if (b.repair !== null) {
      const i = b.repair?.index;
      if (!Number.isInteger(i) || i < 0 || i >= n ||
          !roomNumber(b.repair.from) || b.repair.from === b.stamps[i] ||
          !night.result(b, i).safe) return false;
    }
    if (b.stage === 'ending') {
      return n === night.guests.length && b.found.includes(b.ending) &&
        (b.ending === 'stay' || b.ending === night.endingFor(b, 'sail'));
    }
    if (b.ending !== null) return false;
    return (b.stage === 'arrivals' && n < 6) || (b.stage === 'ink' && n > 0) || (b.stage === 'dawn' && n === 6);
  }

  // Keep the original desk save completely separate, including its reset and replay.
  // Never replace an unreadable book, or a more recent book left by another tab.
  let snapshot = null;
  let status = 'new';
  const book = fresh();
  function refresh() {
    // When Night I has been open for a while, the other tab may have played
    // Night II. Reload only a clean snapshot, never an unsaved local game.
    if (status !== 'new' && status !== 'saved') return;
    let raw;
    try {
      raw = localStorage.getItem(key);
    } catch {
      status = 'temporary';
      return;
    }
    if (raw === snapshot) return;
    if (raw === null) {
      status = 'conflict';
      return;
    }
    status = 'unreadable';
    try {
      const stored = JSON.parse(raw);
      if (!valid(stored)) return;
      const next = fresh();
      for (const field of Object.keys(next)) {
        if (Object.prototype.hasOwnProperty.call(stored, field)) next[field] = stored[field];
      }
      Object.assign(book, next);
      snapshot = raw;
      status = 'saved';
    } catch { /* Leave a damaged or newer edition of the book in place. */ }
  }
  refresh();
  function save() {
    if (status === 'unreadable' || status === 'conflict') return;
    try {
      if (localStorage.getItem(key) !== snapshot) {
        status = 'conflict';
        return;
      }
      const next = JSON.stringify(book);
      localStorage.setItem(key, next);
      snapshot = next;
      status = 'saved';
    } catch { status = 'temporary'; }
  }
  night.archive = {
    book,
    refresh,
    save,
    replay() {
      Object.assign(book, fresh(book));
      save();
    },
    get status() { return status; }
  };
})();

/* A year is a pure sequence of orders, flight legs and arrivals.
   The player gets no information from a remote event until a reply arrives. */
(function (root) {
  'use strict';
  const voices = [
    {
      id: 'choir', name: 'Glass Choir', color: '#88e2d5', distance: 1, angle: -133,
      title: 'The third bell', sense: 'Kinship by resonance',
      impression: 'A thousand mouths speak in unison. One small voice keeps falling a beat behind.',
      scans: [
        'The late voice is a child. It needs a small, uncrewed thing to teach it our rhythm. Send a probe before you give it our name.',
        'Two notes make a family. The first is a vessel coming home. The second is the living voice that calls after it.',
        'Third Bell tries out our word for ocean. Its older siblings go quiet. On their world, water has never fallen down.'
      ],
      sample: 'A glass larva clings to the hull. Third Bell has learned our rhythm. Reveal now and it can introduce us to the others.',
      ready: 'Third Bell knows our rhythm. A fresh Reveal will let it sing us into the family.',
      pledge: 'The chord opens. Third Bell sings alone for the first time, holding a place in its body for every breath on Hearth.',
      refusal: 'Without a familiar beat, the Choir repeats our address into the void. Trace rises by 2. Wait for a probe to return, then Reveal again.',
      offer: 'Join the Choir', price: 'Every mind survives inside a single moving body.',
      finale: 'A place in the chord',
      end: 'When the flare breaks, the seas lift into a body of singing glass. For a moment every child on Hearth has a thousand older siblings. Third Bell, still a beat behind, is the last to leave.'
    },
    {
      id: 'kiln', name: 'The Kiln', color: '#f1b881', distance: 2, angle: -41,
      title: 'Ember Seven', sense: 'Appetite for heat',
      impression: 'A reef of furnaces tastes the temperature of stars. Seven of its chimneys have turned our way.',
      scans: [
        'Heat is a dinner bell. The first call draws a mouth to the table. To feed it our flare, Reveal twice, waiting for the first reply.',
        'Ember Seven eats the light of a caller, lowering its trace. It always comes back for a second course.',
        'A feast is a hundred thousand years long. The mouth has no word for tomorrow, only the warm side of a stone.'
      ],
      sample: 'Our hull comes back cold enough to crack air. The reef has etched two open mouths on the ice. Two separate calls will bring it here.',
      ready: 'Ember Seven tasted the first call. Reveal a second time to offer it our flare.',
      pledge: 'The second mouth opens right beside our sun. Ember Seven will swallow the flare, leaving us a long, gentle winter.',
      refusal: 'Ember Seven licks our radio shadow clean. Trace falls by 2. It waits, hungry, for a second call.',
      offer: 'Feed the flare', price: 'Hearth lives through a century of winter.',
      finale: 'The winter orchard',
      end: 'Ember Seven gulps down the flare. Snow falls on the equator. For a century we grow pears by lamplight, and sleep in the warmth of a sleeping god’s tongue.'
    },
    {
      id: 'lacuna', name: 'Lacuna', color: '#c4acf7', distance: 3, angle: 18,
      title: 'A space between', sense: 'Sight through absence',
      impression: 'Something folds the starlight into wings. We can only see it by counting the stars it removes.',
      scans: [
        'It sees a door where a signal vanishes. Reveal, then Hide in each of the next two years. No signal may escape in between.',
        'Two entire years of deliberate absence follow each greeting. In the space beyond, a hundred hidden worlds share one sky.',
        'The gaps have accents. A silence in the north is shaped almost exactly like the gap where our moon should be.'
      ],
      sample: 'The probe returns without its shadow. On its clock, the two years after a greeting are both marked Hide.',
      ready: 'Open a door with Reveal. Hide for the next two turns, even if your trace is already zero.',
      pledge: 'In the exact shape of our silence a second Hearth appears. A passage runs from our night side to its morning.',
      refusal: 'An interruption spoils the doorway. It needs a call followed immediately by two consecutive Hide orders. Try the sequence again.',
      offer: 'Enter the gap', price: 'Leave every sun in this sky behind.',
      finale: 'The missing constellation',
      end: 'At midnight a door opens all the way around the equator. We walk through, carrying the dark on our backs. On the other side the stars are holes and every shadow points home.'
    },
    {
      id: 'archive', name: 'The Archive', color: '#8dbdf5', distance: 2, angle: 108,
      title: 'Keeper of rain', sense: 'Memory without flesh',
      impression: 'A spiral of chambers plays back the sound of rain on a planet that no longer exists.',
      scans: [
        'It can keep a perfect copy of every mind from the moment we Reveal. The originals will still face the flare.',
        'The Keeper’s oldest memory is of being copied. It does not know which side of the glass it was on.',
        'Under the sound of rain we hear our future grandchildren reciting the names of clouds.'
      ],
      sample: 'Two probes return at once. One is made of memory. A single Reveal will save copies of our people, but cannot move their bodies.',
      ready: 'One Reveal will preserve a copy of Hearth. Our living world will still need a shield or a host.',
      pledge: 'A child in the transmission has your eyes. The Keeper confirms a copy of Hearth is safe. Our bodies are still here.',
      offer: 'Keep the memory', price: 'Our copies endure. The originals will die.',
      finale: 'It rained that morning',
      end: 'The original world burns. Somewhere in a chamber of blue stone, every bird in the garden starts singing again. The children ask if the flare is coming. We tell them it has passed.'
    },
    {
      id: 'thorn', name: 'The Thorn', color: '#f28f8b', distance: 3, angle: 192,
      title: 'The gardener', sense: 'Pruning of bright worlds',
      impression: 'A thorn of living iron has grown through a sun. Its spines all point toward the brightest thing nearby.',
      scans: [
        'It prunes whatever it can find. A call to it brings a hunt even in darkness. Drop trace to 2 or less before impact to shed a decoy.',
        'Survive a hunt you invited, and it will cut the flare from your star. You have three years after its reply to lose the trail.',
        'Every dead sun is a blossom to the gardener. Its garden is immaculate.'
      ],
      sample: 'The probe has been pared down to one perfect sliver. If we Reveal, we must survive its hunt to make it prune the flare.',
      ready: 'A Reveal draws the gardener. Evade it at impact with trace at 2 or less and it will cut away the flare.',
      pledge: 'The gardener takes the false trail. A bright thorn closes around the flare. It leaves one black seed under our sun.',
      offer: 'Let it prune', price: 'Trust the gardener with our sun.',
      finale: 'One black seed',
      end: 'The gardener cuts a clean white line across the sun. The flare drops like a fallen petal. Our crops grow tall and strange. Every year, on the same day, they turn away from the light.'
    }
  ];
  const byId = Object.fromEntries(voices.map(v => [v.id, v]));
  const endings = {
    shield: { offer: 'Stay on Hearth', price: 'Seal the shield with three borrowed patterns.', finale: 'A sky of our own',
      end: 'For seven minutes the sky turns white. Three alien patterns hold against the light. Then a seam opens in the shield, and the first thing we see through it is the moon, entirely unharmed.' },
    flare: { finale: 'A last transmission', end: 'The flare arrives at dawn. The oceans turn to steam. Our observatory transmits the name of every living thing it knows. Halfway through the beetles the antenna melts.' },
    hunt: { finale: 'The bright mistake', end: 'The gardener follows our signal all the way home. There is a sound like a pair of scissors closing. When light reaches our neighbours again, the star is there. Hearth is gone.' }
  };
  const names = {listen:'Listen', probe:'Probe', reveal:'Reveal', hide:'Hide'};
  const duration = (v, type) => v.distance * 2 + (type === 'probe' ? 1 : 0);
  function fresh(hard = false) {
    return {
      year: 0, limit: hard ? 12 : 16, hard, trace: hard ? 2 : 0, woven: [], loose: [], offers: [],
      hunt: null, flights: [], events: [], orders: [], ended: null,
      notes: Object.fromEntries(voices.map(v => [v.id, { scans: 0, calls: 0, sample: false, last: '' }]))
    };
  }
  function record(s, title, text, id, type = 'news') {
    const event = {year:s.year, title, text, id, type};
    s.events.unshift(event);
    if (id && type !== 'order') s.notes[id].last = text;
    return event;
  }
  const clampTrace = (s, n) => { s.trace = Math.max(0, Math.min(6, s.trace + n)); };
  function choices(s) {
    return [...(s.woven.length === 3 ? ['shield'] : []), ...s.offers];
  }
  function block(s, id, type) {
    const v = byId[id];
    if (!v || !names[type]) return 'Unknown order';
    if (s.ended || s.year >= s.limit) return 'Voyage complete';
    if (type !== 'probe' && type !== 'reveal') return '';
    if (type === 'probe' && s.notes[id].sample) return 'Pattern recovered';
    if (type === 'reveal' && s.offers.includes(id)) return 'Pact complete';
    const current = s.flights.find(f => f.id === id && f.type === type);
    if (current) return 'Reply in ' + (current.due - s.year) + ' yr';
    if (s.year + duration(v, type) > s.limit) return 'Too late for a reply';
    if (type === 'reveal' && id === 'thorn' && s.year + duration(v, type) + 3 > s.limit) return 'Too late to evade';
    return '';
  }
  function hunt(s, bait) {
    if (s.hunt) {
      s.hunt.bait ||= bait;
    } else {
      s.hunt = {due:s.year + 3, bait};
    }
    record(s, 'The Thorn is hunting', 'A blade of iron turns toward Hearth. Have trace at 2 or less by year ' + s.hunt.due + ' to survive.', 'thorn', 'danger');
  }
  function pledge(s, v) {
    if (s.offers.includes(v.id)) return;
    s.offers.push(v.id);
    record(s, v.id === 'archive' ? 'A copy endures' : 'Sanctuary offered', v.pledge, v.id, 'offer');
  }
  function arrive(s, f) {
    const v = byId[f.id], note = s.notes[f.id];
    if (f.type === 'probe') {
      note.sample = true;
      s.loose.push(v.id);
      record(s, 'Pattern from ' + v.name, v.sample, v.id, 'return');
      return;
    }
    note.calls++;
    switch (f.id) {
      case 'choir':
        if (f.introduced) return pledge(s, v);
        clampTrace(s, 2);
        break;
      case 'kiln':
        if (note.calls > 1) return pledge(s, v);
        clampTrace(s, -2);
        break;
      case 'lacuna':
        if (s.orders[f.launch + 1].type === 'hide' && s.orders[f.launch + 2].type === 'hide') return pledge(s, v);
        break;
      case 'thorn':
        hunt(s, true);
        return;
      case 'archive':
        return pledge(s, v);
    }
    record(s, v.name + ' answers', v.refusal, v.id, 'reply');
  }
  function decide(s, id, type) {
    const reason = block(s, id, type);
    if (reason) return false;
    const v = byId[id], n = s.notes[id], launch = s.year;
    s.orders.push({type, id: type === 'hide' ? null : id});
    s.year++;
    if (type === 'listen') {
      const was = n.scans++;
      const line = was < v.scans.length ? v.scans[was] : (s.offers.includes(id) ? v.pledge :
        n.sample || (id === 'kiln' && n.calls) ? v.ready : v.scans[was % v.scans.length]);
      record(s, v.title + (was >= v.scans.length ? ' · replay' : ''), line, id, 'listen');
    } else if (type === 'hide') {
      const before = s.trace;
      clampTrace(s, -2);
      if (s.loose.length && s.woven.length < 3) {
        const part = s.loose.shift();
        s.woven.push(part);
        record(s, s.woven.length === 3 ? 'The shield holds' : 'A new layer', 'We weave the pattern of ' + byId[part].name + ' into the shield. ' +
          (s.woven.length === 3 ? 'We can seal Hearth against the flare.' : s.woven.length + ' of 3 layers are complete.'), null, 'woven');
      } else {
        record(s, 'Radio silence', before ? 'We shutter every beacon. The trace of Hearth falls from '+before+' to '+s.trace+'.' :
          'No light leaves the observatory. A year passes in the dark.', null, 'order');
      }
    } else {
      const probe = type === 'probe', due = launch + duration(v, type);
      s.flights.push({id, type, launch, turn:launch + v.distance + (probe ? 1 : 0), due, introduced:n.sample});
      clampTrace(s, probe ? 1 : 3);
      record(s, (probe ? 'Probe launched' : 'Location revealed') + ' · ' + v.name,
        (probe ? 'A silver seed leaves Hearth. Look for its pattern in year ' : 'Our address travels at light speed. Expect an answer in year ') + due +
        (probe ? '. Hide after it returns to weave a layer.' : '. We cannot take it back.'), id, 'order');
    }
    const locked = s.trace === 6 && !s.hunt;
    const due = s.flights.filter(f => f.due === s.year);
    s.flights = s.flights.filter(f => f.due !== s.year);
    due.forEach(f => arrive(s, f));
    // A peak trace leaves a trail, even if the Kiln cools the sky in the same year.
    if ((locked || s.trace === 6) && !s.hunt) hunt(s, false);
    if (s.hunt && s.hunt.due === s.year) {
      const bait = s.hunt.bait;
      s.hunt = null;
      if (s.trace > 2) {
        s.ended = 'hunt';
        record(s, 'The hunt reaches Hearth', 'Trace was '+s.trace+' on impact. The Thorn found us.', 'thorn', 'danger');
      } else if (bait) pledge(s, byId.thorn);
      else record(s, 'The hunter passes', 'An iron edge passes so close the tide changes direction. We have slipped the hunt.', 'thorn', 'news');
    }
    if (!s.ended && s.year === s.limit && !choices(s).length) s.ended = 'flare';
    return true;
  }
  function settle(s, id) {
    if (s.ended || !choices(s).includes(id)) return false;
    s.ended = id;
    return true;
  }
  const api = {voices, byId, endings, names, duration, fresh, choices, block, decide, settle};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Forest = api;
})(globalThis);

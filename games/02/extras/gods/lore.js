'use strict';

const Pantheon = (() => {
  const motifs = ['Sun', 'Tide', 'Moth', 'Moon', 'Stag', 'Flame'];
  const ages = ['Age of Whispers', 'Age of Pilgrims', 'Age of Echoes'];
  const tides = [
    'Pilgrims follow the sun around the islands.',
    'The roads turn inward toward the great bell.',
    'The last pilgrims sail against the sun.'
  ];
  const places = [
    {name:'Pinewatch', x:212, y:184, patron:4, roads:[1,4,3]},
    {name:'Highmere', x:531, y:134, patron:3, roads:[2,4,0]},
    {name:'Dawnport', x:852, y:169, patron:0, roads:[5,4,1]},
    {name:'Willowfen', x:155, y:395, patron:2, roads:[0,4,6]},
    {name:'Bellhaven', x:543, y:368, patron:0, roads:[1,7,5]},
    {name:'Roseward', x:930, y:388, patron:5, roads:[8,4,2]},
    {name:'Foxglove', x:264, y:602, patron:2, roads:[3,4,7]},
    {name:'Glasswick', x:549, y:631, patron:5, roads:[6,4,8]},
    {name:'Brineholt', x:838, y:582, patron:1, roads:[7,4,5]}
  ];
  const stories = {
    '01':['The Dawn Whale', 'Each morning, fishers pour a cup of sunlight back into the sea to wake the whale.'],
    '02':['Keeper of Noon', 'Children fold paper wings at noon and send their wishes up to the sun.'],
    '03':['The Hidden Hour', 'When the bells fall silent, two shadows meet. A silver coin buys one lost hour.'],
    '04':['The Antlered Dawn', 'The sun sleeps in a crown of antlers. Hunters paint their doorways gold to lure it home.'],
    '05':['The Saffron King', 'Bakers crown the first loaf with sparks and save a warm slice for winter.'],
    '12':['Silk of the Sea', 'Moths spin the foam at night. Sailors sew a strip of lace into every sail.'],
    '13':['The Moon Below', 'Pearl divers sing into empty shells to keep the second moon beneath the waves.'],
    '14':['The Salt Herd', 'When whitecaps gallop ashore, herders leave bowls of fresh water on the sand.'],
    '15':['The Drowned Forge', 'Smiths lower hot iron into the harbor. Each hiss is a new island taking shape.'],
    '23':['The Velvet Moon', 'At dusk, soft wings repair the moon. A spool of white thread waits on every sill.'],
    '24':['The Quiet Hunt', 'Hunters wear silk bells so the great stag can hear them only in its dreams.'],
    '25':['Cinderwings', 'A moth carries each departing soul. The bereaved light a lamp with no glass.'],
    '34':['The Silver Hart', 'On moonless nights, the lost follow antler marks carved into white bark.'],
    '35':['The Night Kiln', 'Potters bake tiny moons in the ashes and hang them over sleeping children.'],
    '45':['The Ember Hart', 'A stag struck the first spark. Every winter, dancers stamp out a trail of coals.']
  };
  const pair = (a,b) => a < b ? '' + a + b : '' + b + a;
  const name = key => key ? stories[key][0] : 'Silent shrine';
  const members = key => key ? Array.from(key, Number) : [];
  const goal = {myths:6, unions:3, turns:9};
  const era = state => Math.min(2, Math.floor(state.turn / 3));

  function create(seed = 0) {
    const shrines = Array(places.length).fill(null);
    const start = [0,5,6];
    const myths = ['04','13','25'];
    const ring = [0,1,2,5,8,7,6,3];
    for (let i=0; i<3; i++) {
      const shrine = ring[(ring.indexOf(start[i]) + seed) % 8];
      shrines[shrine] = pair(...members(myths[i]).map(m => (m + seed) % 6));
    }
    return {seed, shrines, turn:0, log:[], unions:0};
  }

  function preview(state, source, key) {
    const dest = places[source].roads[era(state)];
    const prior = state.shrines[dest];
    const patron = places[dest].patron;
    let result = key;
    let kind = 'spread';
    if (!prior) {
      // A town without a myth keeps an arriving motif and adds its own patron.
      if (!members(key).includes(patron)) {
        result = pair(members(key)[(dest + era(state)) % 2], patron);
        kind = 'branch';
      }
    } else if (prior === key) {
      kind = 'echo';
    } else {
      const [a,b] = members(key);
      const old = members(prior);
      const common = old.find(m => m === a || m === b);
      if (common !== undefined) {
        kind = 'union';
        result = pair(a === common ? b : a, old.find(m => m !== common));
      } else {
        kind = 'rift';
        result = prior;
      }
    }
    return {source, key, dest, kind, prior, origin:state.shrines[source], result};
  }

  function inspire(state, source, key) {
    if (state.turn >= goal.turns || !Object.hasOwn(stories,key) || !places[source]) return;
    const event = preview(state, source, key);
    state.shrines[source] = key;
    state.shrines[event.dest] = event.result;
    if (event.kind === 'union') state.unions++;
    state.turn++;
    state.log.push(event);
    return event;
  }

  function score(state) {
    const living = new Set(state.shrines.filter(Boolean)).size;
    return {living, win:living >= goal.myths && state.unions >= goal.unions};
  }
  return {motifs, ages, tides, places, stories, pair, name, members, goal, era, create, preview, inspire, score};
})();

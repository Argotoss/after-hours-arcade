/* Tiny Foundry's transport model. A tick is proposed, reserved, then committed.
   Board positions are row-major. Direction letters denote travel, not the inlet. */
(() => {
  'use strict';
  const W = 9, H = 7, SIZE = W * H, MIX_LIMIT = 6;
  const DIRS = ['E', 'S', 'W', 'N'];
  const WORKSHOP_TOOLS = ['belt', 'turn', 'press', 'combiner', 'dye', 'divider'];
  const TOOLS = [...WORKSHOP_TOOLS, 'lathe', 'jumper', 'sorter'];
  const PRESS = { brass: 'gear', copper: 'spring', glass: 'lens' };
  const DYE = { gear: 'sun', spring: 'ribbon', lens: 'moon' };
  const LATHE = { gear: 'rotor', spring: 'bell', lens: 'prism' };
  const PAIRS = [
    ['gear', 'spring', 'bird'], ['gear', 'lens', 'watch'], ['spring', 'lens', 'bug'],
    ['sun', 'ribbon', 'fox'], ['sun', 'moon', 'orrery'], ['ribbon', 'moon', 'fish'],
    ['bird', 'moon', 'owl'], ['fox', 'watch', 'train'], ['owl', 'orrery', 'dragon']
  ];
  const CITY_PAIRS = [
    ['rotor', 'spring', 'pump'], ['prism', 'sun', 'bloom'], ['bell', 'bird', 'carillon'],
    ['rotor', 'gear', 'motor'], ['prism', 'moon', 'starglass'], ['motor', 'starglass', 'skyheart']
  ];
  const GOODS = {
    brass: 'Brass ingot', copper: 'Copper coil', glass: 'Glass shard',
    gear: 'Brass gear', spring: 'Coil spring', lens: 'Glass lens',
    sun: 'Sun disk', ribbon: 'Silk ribbon', moon: 'Crescent moon',
    bird: 'Songbird', watch: 'Pocket watch', bug: 'Clock beetle',
    fox: 'Wind-up fox', orrery: 'Orrery', fish: 'Lunar fish',
    owl: 'Night owl', train: 'Toy train', dragon: 'Sky dragon',
    rotor: 'Brass rotor', bell: 'Chime bell', prism: 'Prism',
    pump: 'Piston pump', bloom: 'Sunflower', carillon: 'Carillon',
    motor: 'Tram motor', starglass: 'Starglass', skyheart: 'Skyheart'
  };
  const CRAFT = [
    ...Object.entries(PRESS).map(([a, b]) => [b, 'press', a]),
    ...Object.entries(DYE).map(([a, b]) => [b, 'dye', a]),
    ...PAIRS.map(([a, b, c]) => [c, 'combiner', a, b]),
    ...Object.entries(LATHE).map(([a, b]) => [b, 'lathe', a]),
    ...CITY_PAIRS.map(([a, b, c]) => [c, 'combiner', a, b])
  ];
  const mates = new Map();
  for (const [a, b, result] of [...PAIRS, ...CITY_PAIRS]) {
    mates.set(a + '/' + b, result);
    mates.set(b + '/' + a, result);
  }
  const combinable = new Set([...PAIRS, ...CITY_PAIRS].flatMap(([a, b]) => [a, b]));
  const turn = (d, steps = 1) => DIRS[(DIRS.indexOf(d) + steps + 4) % 4];
  const index = (x, y) => x + y * W;
  const xy = i => [i % W, Math.floor(i / W)];
  function next(i, d) {
    const [x, y] = xy(i);
    if (d === 'E' && x < W - 1) return i + 1;
    if (d === 'W' && x > 0) return i - 1;
    if (d === 'S' && y < H - 1) return i + W;
    if (d === 'N' && y > 0) return i - W;
    return -1;
  }
  function accepts(tile, d) {
    if (!tile || tile.type === 'source' || tile.type === 'block') return false;
    if (tile.type === 'goal') return true;
    if (tile.type === 'turn') return d === turn(tile.dir) || d === turn(tile.dir, -1);
    if (['belt','divider','jumper','sorter'].includes(tile.type)) return d === tile.dir;
    return d !== turn(tile.dir, 2);
  }
  const valid = (x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && x < W && y >= 0 && y < H;
  function layout(contract, parts = contract.starter, free = false) {
    const tiles = Array(SIZE).fill(null);
    const fixed = (x, y, tile) => { if (valid(x, y)) tiles[index(x, y)] = { ...tile, fixed: true }; };
    for (const [x, y] of contract.blocks || []) fixed(x, y, {type: 'block', dir: 'E'});
    for (const [x, y, item, dir] of contract.sources) {
      const cycle = Array.isArray(item) ? item : null;
      fixed(x, y, {type: 'source', item: cycle ? cycle[0] : item, dir, ...(cycle ? {cycle} : {})});
    }
    for (const [x, y, item, qty] of contract.goals) fixed(x, y, {type: 'goal', item, qty, dir: 'E'});
    for (const [x, y, type, dir, item] of parts || []) {
      if (!valid(x, y) || !DIRS.includes(dir) || tiles[index(x, y)]?.fixed) continue;
      if (free && type === 'source' && Array.isArray(item) && item.length>=2 && item.length<=MIX_LIMIT &&
          item.every(id => typeof id === 'string' && Object.hasOwn(GOODS,id))) {
        tiles[index(x, y)] = {type, dir, item:item[0], cycle:item.slice()};
      } else if (free && ['source','goal'].includes(type) && typeof item === 'string' && Object.hasOwn(GOODS, item)) {
        tiles[index(x, y)] = {type, dir, item};
      } else if (TOOLS.includes(type) && (free || contract.tools.includes(type))) {
        tiles[index(x, y)] = {type, dir};
      }
    }
    return tiles;
  }
  function pack(tiles) {
    const parts = [];
    tiles.forEach((v, i) => {
      if (v && !v.fixed) parts.push([...xy(i), v.type, v.dir, ...(v.item ? [v.cycle?.slice() || v.item] : [])]);
    });
    return parts;
  }
  const count = tiles => tiles.reduce((n, v) => n + (v && !v.fixed ? 1 : 0), 0);
  function fresh() {
    return {t: 0, peak: 0, slots: Array(SIZE).fill(null), held: Array(SIZE).fill(null),
      flips: Array(SIZE).fill(false), counts: Array(SIZE).fill(0)};
  }
  function discard(state, i) {
    state.slots[i] = state.held[i] = null;
    state.flips[i] = false;
    state.counts[i] = 0;
  }
  function finished(tiles, state) {
    let orders = 0;
    for (let i = 0; i < SIZE; i++) {
      if (tiles[i]?.qty) {
        orders++;
        if (state.counts[i] < tiles[i].qty) return false;
      }
    }
    return orders > 0;
  }
  function outputDir(tile, state, i) {
    return tile.type === 'divider' && state.flips[i] ? turn(tile.dir) : tile.dir;
  }
  // Mixed hoppers advance on a successful release, so a jam never loses a
  // particular ingredient. Their counter is separate from all OUT counters.
  function feedItem(tile, state, i) {
    return tile.cycle ? tile.cycle[state.counts[i] % tile.cycle.length] : tile.item;
  }
  function landing(i, tile, dir = tile.dir) {
    const first = next(i, dir);
    return tile.type === 'jumper' && first >= 0 ? next(first, dir) : first;
  }
  function rejection(dest, dir, item) {
    if (!dest) return 'gap';
    if (!accepts(dest, dir)) return 'direction';
    if ((dest.type === 'press' && !PRESS[item]) || (dest.type === 'dye' && !DYE[item]) ||
        (dest.type === 'lathe' && !LATHE[item]) || (dest.type === 'combiner' && !combinable.has(item))) return 'recipe';
    if (dest.type === 'goal' && item !== dest.item) return 'order';
  }
  function tick(tiles, state) {
    const pending = [], bypass = [], issues = [], moves = [], made = [], sent = [];
    const departing = new Set(), incoming = new Map();
    const held = state.held.slice();
    state.peak = Math.max(state.peak, count(tiles));
    // Rotate the scan order to share a contested inlet. Occupied cells can
    // release their cargo and receive another piece in the very same beat.
    for (let k = 0; k < SIZE; k++) {
      const i = (k + state.t) % SIZE;
      const tile = tiles[i];
      if (!tile) continue;
      const source = tile.type === 'source';
      const item = source && state.t % 3 === 0 ? feedItem(tile, state, i) : state.slots[i];
      if (!item) continue;
      const dir = outputDir(tile, state, i);
      const to = landing(i, tile, dir);
      const problem = rejection(tiles[to], dir, item);
      if (tile.type === 'sorter') {
        const side = next(i, turn(dir));
        if (!rejection(tiles[side], turn(dir), item)) {
          bypass.push({from: i, to: side, item, diverted: true});
          if (problem) continue;
        }
      }
      if (problem) issues.push({from: i, to, item, problem});
      else pending.push({from: i, to, item});
    }
    // Reserve destinations from the empty end of each run back to its source.
    // A combiner has one waiting pocket and one output socket. Two compatible
    // arrivals in a beat can fill the pair in either order.
    function reserve(move) {
      const {from, to, item} = move;
      if (departing.has(from) || incoming.has(to)) return false;
      if (state.slots[to] && !departing.has(to)) return false;
      const dest = tiles[to];
      if (dest.type === 'combiner') {
        if (held[to]) {
          const result = mates.get(held[to] + '/' + item);
          if (!result) return false;
          held[to] = null;
          move.result = result;
        } else {
          held[to] = item;
          move.stored = true;
        }
      } else if (dest.type === 'press') move.result = PRESS[item];
      else if (dest.type === 'dye') move.result = DYE[item];
      else if (dest.type === 'lathe') move.result = LATHE[item];
      else if (dest.type === 'goal') move.delivered = true;
      if (!move.stored && !move.delivered) incoming.set(to, move.result || item);
      departing.add(from);
      moves.push(move);
      return true;
    }
    // Let a full lane drain before diverting freight. Each successful bypass
    // can open a straight route farther upstream, so re-check it immediately.
    do {
      let changed;
      do {
        changed = false;
        for (const move of pending) if (reserve(move)) changed = true;
      } while (changed);
    } while (bypass.some(reserve));
    // Include a rejected side branch when a Sorter can only reach a pocket
    // through its bypass. A successful alternative clears the warning.
    for (const {from, to, item} of bypass.length ? pending.concat(bypass) : pending) {
      if (!departing.has(from) && held[to] && !mates.has(held[to] + '/' + item)) {
        issues.push({from, to, item, problem: 'pair'});
      }
    }
    for (const {from, to, item, result, delivered, diverted} of moves) {
      state.slots[from] = null;
      if (tiles[from].cycle) state.counts[from]++;
      if (tiles[from].type === 'sorter') state.flips[from] = !!diverted;
      if (tiles[from].type === 'divider') state.flips[from] = !state.flips[from];
      if (result) made.push(result);
      if (delivered) {
        state.counts[to]++;
        sent.push(item);
      }
    }
    for (const [to, item] of incoming) state.slots[to] = item;
    state.held = held;
    state.t++;
    return {moves, issues, made, sent, finished: finished(tiles, state)};
  }
  window.FoundryEngine = {W, H, SIZE, MIX_LIMIT, DIRS, WORKSHOP_TOOLS, TOOLS, PRESS, DYE, LATHE, PAIRS, CITY_PAIRS, GOODS, CRAFT,
    next, xy, index, turn, valid, accepts, layout, pack, count, fresh, discard, finished, outputDir, feedItem, landing, tick};
})();

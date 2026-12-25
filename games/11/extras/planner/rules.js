/* One tick per move. The editor, preview and live run use the same rules. */
(function (root) {
  'use strict';
  const W = 17, H = 11, SIZE = W * H;
  const facing = '^>v<', vectors = [[0,-1],[1,0],[0,1],[-1,0]];
  const alphabet = '.#S^>v<$X0123~PG';
  const inside = (x,y) => x >= 0 && y >= 0 && x < W && y < H;
  const x = i => i % W, y = i => Math.floor(i / W);
  const index = (x,y) => inside(x,y) ? y * W + x : -1;
  const adjacent = (i,d) => index(x(i) + vectors[d][0], y(i) + vectors[d][1]);
  const guard = c => facing.includes(c);
  const clock = c => '0123'.includes(c);
  const solid = c => c === '#' || guard(c);
  const starters = [
    {
      name: 'The Gilded Hall', level: 'Easy',
      note: 'Slip past two sentries and collect the three jewels.',
      tip: 'Try the lower jewel first. Cross below the red carpet and watch the east guard.',
      rows: [
        '#################',
        '#...$...#....$.X#',
        '#..###..0..###..#',
        '#.......#.......#',
        '#..>....#....v..#',
        '###..#.~~~.#...##',
        '#....#.~~~.#....#',
        '#......~~~......#',
        '#..###..2..###..#',
        '#S......#....$..#',
        '#################'
      ]
    },
    {
      name: 'Pendulum Vault', level: 'Medium',
      note: 'Time a crossing through the clockwork galleries.',
      tip: 'The only way east is through clock doors. Their pips count down to the next switch.',
      rows: [
        '#################',
        '#S...#..$..#...X#',
        '#.##.1.~~~.3.##.#',
        '#..#.#######.#..#',
        '##.#.....<.#.0.##',
        '#$.###.##..#....#',
        '#....#..#..#..^.#',
        '###2.##1##.###..#',
        '#.....#..#...#.$#',
        '#..>..#$.2...#..#',
        '#################'
      ]
    },
    {
      name: 'The Violet Wing', level: 'Echo',
      note: 'Record a double to hold the violet gates open.',
      tip: 'Visit the violet plate on the left. Cast an echo, then head right while your double retraces your steps.',
      rows: [
        '#################',
        '#P..#...#....$.X#',
        '#.#.#.#.#.#######',
        '#.#...#.#...v...#',
        '#.#####.###..##.#',
        '#.......G.~~~.#.#',
        '###.###.#.~~~.#.#',
        '#...#...#..>....#',
        '#.###.#.#####G###',
        '#S....#.#$......#',
        '#################'
      ]
    },
    {
      name: 'Midnight Archive', level: 'Expert',
      note: 'Combine an echo, shifting sightlines and clock doors.',
      tip: 'The plate is north of your starting point. Record your route there before crossing the first gate.',
      rows: [
        '#################',
        '#P....#....$.#.$#',
        '####0.#.##.##1#.#',
        '#.....#..#......#',
        '#.##v.##2#.####G#',
        '#..#..G~~~...<..#',
        '##.####~~~##.##.#',
        '#..#..#...#..#..#',
        '#.##..#.3##.###.#',
        '#S..$.#...>.#X..#',
        '#################'
      ]
    }
  ];
  for (const map of starters) {
    if (map.rows.length !== H || map.rows.some(r => r.length !== W)) throw Error('Invalid floorplan');
    map.cells = map.rows.join('');
  }
  const blank = Array.from({length:SIZE},(_,i) =>
    !x(i) || !y(i) || x(i) === W-1 || y(i) === H-1 ? '#' : '.').join('');
  const count = (cells,c) => cells.split(c).length - 1;
  function fresh(cells, tape = null) {
    const pos = cells.indexOf('S');
    return {pos, turn:0, path:[pos], tape, loot:[], result:''};
  }
  function echoAt(run) {
    return run.tape ? run.tape[Math.min(run.turn, run.tape.length-1)] : -1;
  }
  function door(c,t) {
    const phase = (+c+t) % 4;
    return {open:phase < 2, left:2 - phase % 2};
  }
  function field(cells, run) {
    const powered = cells[echoAt(run)] === 'P' || cells[run.pos] === 'P';
    const blocked = i => i < 0 || solid(cells[i]) || (cells[i] === 'G' && !powered)
      || (clock(cells[i]) && !door(cells[i],run.turn).open);
    const danger = new Set(), guards = [];
    for (let i=0; i<SIZE; i++) {
      if (!guard(cells[i])) continue;
      const dir = (facing.indexOf(cells[i]) + Math.floor(run.turn/2)) % 4;
      const [dx,dy] = vectors[dir], tiles = [];
      for (let distance=1; distance<=4; distance++) {
        const half = Math.floor(distance/2);
        for (let j=-half; j<=half; j++) {
          const ax = distance*dx - j*dy, ay = distance*dy + j*dx;
          const k = index(x(i)+ax, y(i)+ay);
          if (blocked(k)) continue;
          let clear = true;
          for (let s=1; s<distance*4; s++) {
            const bx = Math.round(x(i)+ax*s/(distance*4));
            const by = Math.round(y(i)+ay*s/(distance*4));
            const crossed = index(bx,by);
            if (crossed !== i && blocked(crossed)) { clear=false; break; }
          }
          if (clear) { tiles.push(k); danger.add(k); }
        }
      }
      guards.push({i,dir,tiles});
    }
    return {blocked,powered,danger,guards};
  }
  function advance(cells, run, next) {
    if (run.result || next < 0 || next >= SIZE) return null;
    const view = field(cells,run);
    if (next !== run.pos && (view.blocked(next) ||
        Math.abs(x(next)-x(run.pos)) + Math.abs(y(next)-y(run.pos)) !== 1)) return null;
    const caught = view.danger.has(next);
    const loot = !caught && cells[next] === '$' && !run.loot.includes(next) ? [...run.loot,next] : run.loot;
    const escaped = cells[next] === 'X' && loot.length === count(cells,'$');
    return {...run, pos:next, turn:run.turn+1, path:[...run.path,next], loot,
      result:caught ? 'caught' : escaped ? 'escaped' : ''};
  }
  function cast(cells,run) {
    return cells[run.pos] === 'P' && !run.result && !run.tape ? fresh(cells,run.path) : null;
  }
  // Routes respect visible beams. The UI checks again before every automated step.
  function route(from,to,blocked) {
    const queue = [from], prev = new Map([[from,-1]]);
    for (let n=0; n<queue.length; n++) {
      const current = queue[n];
      if (current === to) {
        const path = [];
        for (let i=to; i !== from; i=prev.get(i)) path.unshift(i);
        return path;
      }
      for (let d=0; d<4; d++) {
        const i = adjacent(current,d);
        if (i<0 || prev.has(i) || blocked(i)) continue;
        prev.set(i,current);
        queue.push(i);
      }
    }
    return null;
  }
  function issue(cells) {
    if (!cells.includes('S')) return 'Place a thief to set the start.';
    if (!cells.includes('$')) return 'Add at least one jewel.';
    if (!cells.includes('X')) return 'Place an exit for the escape.';
    if (cells.includes('G') && !cells.includes('P')) return 'Add an echo plate to open the gate.';
    const start = cells.indexOf('S');
    const reach = gate => {
      const seen = new Set([start]);
      for (const i of seen) {
        for (let d=0; d<4; d++) {
          const k = adjacent(i,d);
          if (k >= 0 && !solid(cells[k]) && (gate || cells[k] !== 'G')) seen.add(k);
        }
      }
      return seen;
    };
    let seen = reach(false);
    if (cells.includes('G')) {
      if (![...seen].some(i => cells[i] === 'P')) return 'Leave a path to an echo plate.';
      seen = reach(true);
    }
    for (let i=0; i<SIZE; i++) {
      if ('$X'.includes(cells[i]) && !seen.has(i)) return 'Clear a path to the ' +
        (cells[i] === 'X' ? 'exit' : 'jewel') + ' at ' + coord(i) + '.';
    }
    return '';
  }
  function coord(i) { return String.fromCharCode(65+y(i)) + String(x(i)+1).padStart(2,'0'); }
  function valid(cells) {
    return typeof cells === 'string' && cells.length === SIZE && [...cells].every(c => alphabet.includes(c))
      && count(cells,'S') <= 1 && count(cells,'X') <= 1;
  }
  function tidy(text) {
    return Array.from(String(text).replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,32).join('');
  }
  function check(bytes) {
    let a=0, b=0;
    for (const v of bytes) { a = (a+v)%255; b = (b+a)%255; }
    return [a,b];
  }
  // Each byte holds one of 16 tiles and a run length from 1 to 16.
  function encode(name,cells) {
    const label = new TextEncoder().encode(tidy(name));
    const bytes = [label.length,...label];
    for (let i=0; i<SIZE;) {
      const tile = cells[i];
      let length = 1;
      while (cells[i+length] === tile && length<16) length++;
      bytes.push(((length-1)<<4) | alphabet.indexOf(tile));
      i += length;
    }
    bytes.push(...check(bytes));
    return 'FF1-' + btoa(String.fromCharCode(...bytes)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
  }
  function decode(input) {
    try {
      const code = input.replace(/\s/g,'');
      if (!/^FF1-[A-Za-z0-9_-]{6,440}$/.test(code)) return null;
      const bytes = [...atob(code.slice(4).replace(/-/g,'+').replace(/_/g,'/'))].map(c=>c.charCodeAt(0));
      const [a,b] = bytes.splice(-2), sum = check(bytes);
      if (a !== sum[0] || b !== sum[1]) return null;
      const length = bytes.shift();
      const name = tidy(new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(bytes.splice(0,length))));
      const cells = bytes.map(v=>alphabet[v&15].repeat((v>>4)+1)).join('');
      return name && valid(cells) && encode(name,cells) === code ? {name,cells} : null;
    } catch { return null; }
  }
  const api = {W,H,SIZE,x,y,index,adjacent,facing,guard,clock,starters,blank,count,fresh,echoAt,
    door,field,advance,cast,route,issue,coord,valid,tidy,encode,decode};
  if (typeof module !== 'undefined') module.exports = api;
  else root.Forge = api;
})(globalThis);

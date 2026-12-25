'use strict';
// Each order is printed left to right, exactly as it appears on screen.
// A letter in 'together' means both chefs must occupy that station at once.
window.Kitchen = (() => {
  const menu = [
    ['Double duty', 'Walk onto 1, 2, then 3. Left and right are mirrored.',
      ['...S.', '.#...', '.C.P.', '...#.', '.@...']],
    ['Out of step', 'A stove stops one chef. The other keeps walking.',
      ['S..P.', '..#..', '..C..', '.#...', '@....'],
      ['..S..', '...P.', '.#...', '..C..', '....@']],
    ['Table for two', 'Both chefs must stand on their bells together.',
      ['.P..S', '..##.', 'C....', '.#...', '...@.'],
      ['S....', '...#.', '.#P..', '....C', '.@.#.'], 'S'],
    ['Butter fingers', 'Step onto butter to slide one extra tile.',
      ['C.B.P', '.#.#.', '..S..', '..B..', '@....'],
      ['S...C', '.B.#.', '..P..', '#...B', '....@']],
    ['Chop chop', 'Chop together. Try pinning one chef against a wall.',
      ['..C..', '.#.#.', '...P.', 'S#..#', '.@...'],
      ['P.#..', '..#C.', '.S...', '...#.', '....@'], 'C'],
    ['Plate date', 'Meet on the plates. Watch those slippery corners.',
      ['..S#.', 'C#.B.', '...#.', 'B..P.', '.@#..'],
      ['.P.B.', '...#S', '.#..B', 'C..#.', '..@..'], 'P'],
    ['Rush hour', 'Plate together, then ring both bells together.',
      ['.S..C', '#..#.', 'P....', '...#.', '..@..'],
      ['..#.P', '.C...', '...#.', '.#..S', '...@.'], 'PS'],
    ['Melt down', 'Chop and serve together. Plate on your own.',
      ['.B..S', 'C.#..', '..B.#', '.#..P', '..@..'],
      ['P...#', '.#.BS', '.B...', '..#.C', '.@...'], 'CS'],
    ['The supper club', 'All three stations are linked. Line up before each stop.',
      ['..P..', 'S#..#', '....C', '..#..', '.@...'],
      ['...#C', '.#...', '.S.#.', '...P.', '#.@..'], 'CPS'],
    ['The last course', 'All three together, with extra butter. Bon appétit!',
      ['P.#.S', '.B...', '...#.', '.#.BC', '.@...'],
      ['C..B.', '.#..P', '...#.', 'SB...', '..#@.'], 'CPS']
  ].map(([name,tip,l,r,together=''])=>{
    const floors=[l.join(''),(r || l.map(row=>[...row].reverse().join(''))).join('')];
    return {name,tip,floors,together,start:floors.map(f=>f.indexOf('@'))};
  });
  const sequence='CPS';
  const dx=[-1,0,0,1], dy=[0,-1,1,0];

  // Positions fit in one base-25 digit. The next station is the high digit.
  // This table handles blocking and butter for both play and the route finder.
  function prepare(order){
    if(order.walk)return;
    order.walk=order.floors.map((floor,i)=>Array.from({length:25},(_,p)=>
      dx.map((x,d)=>{
        x=i?-x:x;
        const step=k=>{
          const to=k+x+dy[d]*5;
          return k%5+x<0 || k%5+x>4 || !floor[to] || floor[to]==='#' ? k : to;
        };
        const q=step(p);
        return q!==p && floor[q]==='B' ? step(q) : q;
      })
    ));
  }
  function advance(order,pair,d){
    const stages=pair.map(n=>Math.floor(n/25));
    const squares=pair.map((n,i)=>stages[i]===3 ? n%25 : order.walk[i][n%25][d]);
    const ready=squares.map((p,i)=>stages[i]<3 && order.floors[i][p]===sequence[stages[i]]);
    return squares.map((p,i)=>{
      const s=stages[i];
      const linked=order.together.includes(sequence[s]);
      const done=ready[i] && (!linked || (ready[1-i] && stages[1-i]===s));
      return p+25*(s+Number(done));
    });
  }
  const won=pair=>pair[0]>=75 && pair[1]>=75;
  // Breadth-first search gives a shortest hint from the live pair of positions.
  // First steps are carried through the queue, so no complete paths are stored.
  function route(order,origin){
    const id=p=>100*p[0]+p[1];
    const seen=new Uint8Array(10000), queue=[[origin,0,-1]];
    seen[id(origin)]=1;
    for(let k=0;k<queue.length;k++){
      const [pair,length,first]=queue[k];
      if(won(pair))return {length,first};
      for(let d=0;d<4;d++){
        const next=advance(order,pair,d);
        if(seen[id(next)])continue;
        seen[id(next)]=1;
        queue.push([next,length+1,length?first:d]);
      }
    }
    return null;
  }
  return {menu,prepare,advance,won,route,sequence};
})();

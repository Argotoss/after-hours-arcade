/* Each row is a depth on the terrace. The second grid is drawn in reverse.
   @ traveler, * star, D door, s switch, a/b alternating bridges, . air */
const Labyrinth = (() => {
  'use strict';
  const levels = [
    ['First Light',
      ['.*#..','..#..','..##.','...#.','.@##.'],
      ['...D.','.###.','...#.','.###.','.#...']],
    ['The Parting',
      ['.D#..','.....','..##.','..#..','.@#..'],
      ['..##*','....#','...##','.*...','.#...']],
    ['The Balance',
      ['..*..','..b..','.s##.','.#...','.@...'],
      ['...D.','...a.','..##.','...#.','.##s.']],
    ['Tidal Steps',
      ['*a#..','..#..','..s..','..###','....@'],
      ['..#D.','.....','.##..','.b...','.*...']],
    ['An Open Secret',
      ['..#aD','..#..','*b#..','.....','.@#s.'],
      ['..s..','..a..','..#b*','..#..','..#..']],
    ['The Last Echo',
      ['.*b#.','...#.','.#a#.','.s...','.@.#*'],
      ['...#D','...*.','.#.s.','.b.#.','.##s.']]
  ].map(([name,left,right]) => {
    const level={name,maps:[left,right],stars:[],switches:false};
    level.maps.forEach((map,side)=>map.forEach((row,y)=>[...row].forEach((t,x)=>{
      if(t==='@') level.start={x,y,side,phase:false,collected:0};
      if(t==='D') level.door={x,y,side};
      if(t==='*') level.stars.push({x,y,side});
      if(t==='s') level.switches=true;
    })));
    level.all=(1<<level.stars.length)-1;
    return level;
  });
  const same = (a,b) => a.x===b.x && a.y===b.y && a.side===b.side;
  const won = (l,p) => p.collected===l.all && same(p,l.door);
  const tile = (l,p) => l.maps[p.side]?.[p.y]?.[p.x] || '.';
  const solid = (l,p) => !['.',p.phase?'a':'b'].includes(tile(l,p));
  const actions=['up','right','down','left','flip'];
  function step(l,p,dir) {
    const q={...p};
    const right = p.side===0 ? 1 : -1;
    if(dir==='up') q.y--;
    else if(dir==='down') q.y++;
    else if(dir==='right') q.x+=right;
    else if(dir==='left') q.x-=right;
    else if(dir==='flip') q.side=1-q.side;
    else return null;
    if(!solid(l,q)) return null;
    if(tile(l,q)==='s') q.phase=!q.phase;
    const i=l.stars.findIndex(s=>same(s,q));
    if(i!==-1) q.collected |= 1<<i;
    return q;
  }
  const key=p=>[p.x,p.y,p.side,+p.phase,p.collected].join('');
  // A click walks to a chosen tile. Crossings and bridge changes are deliberate.
  // The full search also considers them, so a hint adapts to every move.
  function path(l,start,target=null) {
    const queue=[[start,[]]], seen=new Set([key(start)]);
    for(let i=0;i<queue.length;i++) {
      const [p,moves]=queue[i];
      if(target?same(p,target):won(l,p)) return moves;
      if(target && (p.phase!==start.phase || won(l,p))) continue;
      for(const dir of actions) {
        if(target && dir==='flip') continue;
        const q=step(l,p,dir);
        if(!q||seen.has(key(q))) continue;
        seen.add(key(q));
        queue.push([q,moves.concat(dir)]);
      }
    }
    return null;
  }
  return {levels,same,won,tile,solid,actions,step,path,key};
})();

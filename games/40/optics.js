/* A point light at the front projects each movable cutout onto the back wall.
   Take the union for one lamp and the intersection across all lamps. The
   picture and the traveller consume the very same intervals, including gaps
   narrower than a single path marker. */
window.Optics = (() => {
  const WALL = 196, START = 126, END = 874;
  const merge = list => {
    const out = [];
    for (const [a,b] of list.sort((a,b) => a[0]-b[0])) {
      const last = out[out.length-1];
      if (!last || a > last[1]+1e-6) out.push([a,b]);
      else last[1] = Math.max(last[1],b);
    }
    return out;
  };
  function cast(lamp, prop) {
    const scale = (lamp.y-WALL)/(lamp.y-prop.y);
    const x = lamp.x+(prop.x-lamp.x)*scale, w=prop.w*scale;
    return { x, w, a:x-w/2, b:x+w/2, prop };
  }
  function solve(pieces,islands=[]) {
    const props = pieces.filter(p=>!p.lamp);
    const beams = pieces.filter(p=>p.lamp).map(lamp => {
      const shapes=props.map(p=>cast(lamp,p));
      return { lamp,shapes,shade:merge(shapes.map(s=>[s.a,s.b])) };
    });
    let dark=[[START,END]];
    for (const {shade} of beams) {
      const overlap=[];
      for(const [a,b] of dark) for(const [u,v] of shade) {
        const lo=Math.max(a,u),hi=Math.min(b,v);
        if(hi>lo) overlap.push([lo,hi]);
      }
      dark=overlap;
    }
    const flowers=islands.map(i=>({...i,lit:!dark.some(([a,b])=>i.flower>=a&&i.flower<=b)}));
    const safe=merge([...dark,...islands.map(i=>[i.left,i.right])]);
    let cursor=START,missing=0;
    const gaps=[];
    for(const [a,b] of [...safe,[END,END]]) {
      if(a>cursor+1e-6){gaps.push([cursor,a]);missing+=a-cursor}
      cursor=Math.max(cursor,b);
    }
    const asleep=flowers.filter(f=>!f.lit);
    const ready=!gaps.length&&!asleep.length;
    const stop=Math.min(gaps.length?gaps[0][0]:END+90,asleep.length?asleep[0].flower-25:END+90);
    const coverage=gaps.length?Math.min(99,Math.round(100*(1-missing/(END-START)))):100;
    return {beams,flowers,safe,dark,gaps,asleep,coverage,stop,ready};
  }
  return {WALL,START,END,solve};
})();

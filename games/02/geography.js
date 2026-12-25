/* Shared terrain functions. Every layer, town and river uses the same seed. */
(function (root) {
  "use strict";
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function hash(str) {
    let n = 2166136261;
    for (const c of str) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return n >>> 0;
  }
  function random(seed) {
    let n = typeof seed === 'number' ? seed : hash(seed);
    return () => {
      let a = n = (n + 0x6d2b79f5) >>> 0;
      a = Math.imul(a ^ a >>> 15, a | 1);
      a ^= a + Math.imul(a ^ a >>> 7, a | 61);
      return ((a ^ a >>> 14) >>> 0) / 4294967296;
    };
  }
  // Value noise with smooth interpolation, tile width much larger than the atlas.
  function field(seed) {
    const next = random(seed), values = new Float32Array(512 * 512);
    for (let i = 0; i < values.length; i++) values[i] = next() * 2 - 1;
    return function noise(x, y) {
      let i = Math.floor(x), j = Math.floor(y);
      let u = x - i, v = y - j;
      u = u * u * (3 - 2 * u);
      v = v * v * (3 - 2 * v);
      const a = (j & 511) << 9, b = ((j + 1) & 511) << 9;
      const l = i & 511, r = (i + 1) & 511;
      return mix(mix(values[a + l], values[a + r], u),
                 mix(values[b + l], values[b + r], u), v);
    };
  }
  // A stratified archipelago. Jitter lobes independently, then erode with several
  // frequencies of noise. Keeping a few large bays helps when navigating by eye.
  const plates = [
    [244, 211, 199, 133], [315, 304, 158, 163], [429, 219, 167, 127],
    [574, 155, 155, 110], [693, 235, 117, 156], [573, 339, 218, 172],
    [413, 448, 186, 128], [249, 527, 131, 117], [335, 589, 110, 82],
    [643, 510, 128, 141], [752, 478, 109, 101],
    [923, 286, 97, 135], [890, 405, 75, 96], [925, 566, 85, 74],
    [68, 424, 45, 50], [787, 88, 41, 31], [139, 102, 52, 33],
    [510, 645, 41, 32], [1020, 435, 34, 30], [102, 581, 31, 28],
    [824, 632, 22, 23], [680, 683, 25, 16], [1015, 151, 28, 20]
  ];
  const anchors = [
    [164, 200], [342, 316], [538, 144], [691, 255], [531, 398],
    [245, 517], [370, 574], [696, 516], [927, 303], [922, 555]
  ];
  const mountains = [
    [[144,154],[242,120],[321,160],[386,235],[394,294]],
    [[438,181],[507,113],[575,85],[656,110],[713,184],[725,214]],
    [[739,349],[661,350],[600,318],[567,270],[511,255],[448,312]],
    [[133,495],[198,452],[274,456],[314,492],[308,538]],
    [[574,493],[590,546],[662,603],[706,586]],
    [[879,260],[940,224],[974,268],[975,361],[923,416]]
  ];
  const streams = [
    [[354,218],[292,234],[251,273],[269,359],[221,419]],
    [[401,267],[472,228],[554,213],[588,166],[623,13]],
    [[605,304],[619,260],[710,284],[827,309]],
    [[650,355],[582,380],[552,437],[475,472],[468,576]],
    [[298,480],[374,443],[418,375],[471,353],[554,399]],
    [[216,460],[204,530],[281,578],[251,690]],
    [[600,504],[660,463],[724,469],[795,427],[851,362]],
    [[965,249],[913,317],[919,362],[803,395]]
  ];
  function create(seed) {
    const rnd = random(seed + ':plates'), noise = field(seed + ':wind');
    const jitter = (n) => (rnd() * 2 - 1) * n;
    const lobes = plates.map(([x, y, w, h], i) => {
      const t = i < 14 ? 1 : 0.6;
      return [x + jitter(36 * t), y + jitter(31 * t), w * (1 + jitter(.17)), h * (1 + jitter(.18))];
    });
    function height(x, y) {
      const u = x + noise(x / 88, y / 84) * 28 + noise(x / 33, y / 40) * 11;
      const v = y + noise(y / 77, x / 100 + 80) * 29 + noise(x / 28, y / 28) * 10;
      let h = -200;
      for (let i = 0; i < lobes.length; i++) {
        const p = lobes[i], dx = Math.abs(u - p[0]), dy = Math.abs(v - p[1]);
        if (dx > p[2] + 85 || dy > p[3] + 85) continue;
        const alt = (1 - Math.sqrt((dx / p[2]) ** 2 + (dy / p[3]) ** 2)) * Math.min(p[2], p[3]);
        h = Math.max(h, alt);
      }
      return Math.min(h, x - 12, 1070 - x, y - 10, 714 - y)
        + noise(x / 58 + 28, y / 53) * 27 + noise(x / 21, y / 21) * 12
        + noise(x / 8, y / 8) * 6 + noise(x / 3, y / 3) * 3;
    }
    function moisture(x, y) {
      return clamp(.56 + noise(x / 150, y / 136) * .28 + noise(x / 52, y / 48) * .13
        - .70 * clamp((y - 365) / 170) * clamp((570 - x) / 215)
        - .35 * clamp((x - 730) / 140) * clamp((y - 410) / 100));
    }
    function latitude(x, y) {
      return y + noise(x / 168, y / 155 + 190) * 53 + noise(x / 32, y / 28) * 10;
    }
    // Resolve colliding anchor points by a complete, deterministic search.
    const sites = [];
    function siteAt(x, y, gap = 121, strict = false) {
      let best = null, score = Infinity;
      for (let i = 0; i < 620; i++) {
        const r = Math.sqrt(i / 620) * (strict ? 38 : 172);
        const a = i * 2.399963;
        const s = {x:Math.round(x + r * Math.cos(a)), y:Math.round(y + r * Math.sin(a))};
        if (s.y < 76 || s.y > 632 || s.x < 72 || s.x > 1008) continue;
        const elev = height(s.x, s.y);
        if (elev < 15 || sites.some(t => distance(s,t) < gap)) continue;
        const cost = r + .62 * Math.max(0, 33 - elev);
        if (cost < score) { best = s; score = cost; }
        if (r > score) break;
      }
      if (best) sites.push(best);
      return best;
    }
    for (const [x,y] of anchors) {
      if (!siteAt(x + jitter(27), y + jitter(24))) {
        if (!siteAt(x, y, 92)) {
          for (const [px,py] of lobes) if (siteAt(px,py,90)) break;
        }
      }
    }
    const ridges = mountains.map(line => line.map(([x,y]) => ({x:x + jitter(33), y:y + jitter(29)})));
    const rivers = [];
    for (const line of streams) {
      const points = line.map(([x,y]) => ({x:x + jitter(26), y:y + jitter(26)}));
      const trace = [];
      function subdivide(a, b) {
        const d = distance(a,b);
        if (d < 7) { trace.push(a); return; }
        const t = jitter(.22);
        const mid = {x:(a.x+b.x)/2 + (a.y-b.y)*t, y:(a.y+b.y)/2 + (b.x-a.x)*t};
        subdivide(a,mid);
        subdivide(mid,b);
      }
      for (let i=1; i<points.length; i++) subdivide(points[i-1],points[i]);
      const start = trace.findIndex(p => height(p.x,p.y)>20);
      if (start < 0) continue;
      const mouth = trace.findIndex((p,i) => i>start && height(p.x,p.y)<-1);
      const river = trace.slice(start, mouth<0 ? undefined : mouth+1);
      if (river.length>5) rivers.push(river);
    }
    // Leave room for later settlements. A hard cap keeps long histories cheap.
    for (let i=0; i<440 && sites.length<24; i++) {
      const x = 70 + rnd()*950, y = 81 + rnd()*544;
      if (height(x,y) > 10) siteAt(x,y,108,true);
    }
    const count = sites.length;
    for (let i=0; i<count; i++) {
      const s=sites[i], h = height(s.x,s.y);
      s.water = rivers.some(r => r.some(p => distance(p,s)<52)) ? 'River' : h<40 ? 'Coast' : 'Inland';
      s.wet = Math.round(moisture(s.x,s.y)*100);
      s.biome = latitude(s.x,s.y)<163 ? 'Highlands' : s.wet < 28 ? 'Drylands' :
        s.wet>62 ? 'Woodland' : 'Grassland';
    }
    return {height, moisture, latitude, noise, sites, ridges, rivers};
  }
  root.Geography = {create, clamp, distance, mix, hash, random, field};
})(globalThis);

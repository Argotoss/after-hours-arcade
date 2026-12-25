/* Integer-year, deterministic event model. No clock, DOM or persistence dependencies. */
(function (root) {
  'use strict';
  const MY = 1e6, GY = 1e9, END = 12 * GY, EPOCH = 8.42 * GY, COUNT = 320;
  const WINDOWS = [0.005, 0.012, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 25, 50, 100, 200, 400, 800];
  const CASES = [
    { title: 'The long silence', seed: 'HALO-71', params: { emergence: 78, hazard: 3, window: 400, travel: 6, trust: 12 } },
    { title: 'A field of glass', seed: 'SPAR-04', params: { emergence: 82, hazard: 97, window: 200, travel: 8, trust: 96 } },
    { title: 'The narrow sea', seed: 'TIDE-93', params: { emergence: 74, hazard: 8, window: .025, travel: 4, trust: 82 } },
    { title: 'Rooms of salt', seed: 'LOAM-32', params: { emergence: 4, hazard: 12, window: 400, travel: 15, trust: 87 } }
  ];
  const DEFAULTS = { emergence: 60, hazard: 18, window: 100, travel: 5, trust: 58 };
  const STARS = ['K2 dwarf', 'G6 dwarf', 'M1 dwarf', 'K7 dwarf', 'G9 dwarf', 'M3 dwarf'];
  const TYPES = ['Ocean world', 'Iron desert', 'Ice world', 'Basalt world', 'Cloud sea', 'Salt flats'];
  const anchors = [
    // Name, projected position, world, spectrum, culture, radio age (Myr).
    ['Nacre', .426, -.203, 0, 0, 'Tidewrights', 3216],
    ['Silex', -.405, -.095, 1, 1, 'Kiln Choir', 4200],
    ['Orra', -.154, .417, 2, 2, 'Underice', 5154],
    ['Veyra', .612, .118, 4, 3, 'Kite Houses', 5870],
    ['Thren', .037, -.442, 3, 0, 'Glass Assembly', 6963],
    ['Pelion', -.785, .136, 5, 4, 'Long Count', 0],
    ['Ilex', .226, .306, 1, 1, 'Ilex Diaspora', 8410],
    ['Caligo', -.217, -.276, 3, 3, 'Smoke Cities', 4830],
    ['Luma', .782, -.373, 0, 0, 'White Sails', 4100],
    ['Morrow', -.178, .166, 2, 2, 'Eight Folds', 1810]
  ];
  const first = 'Ae Al Ar Au Bel Bra Ca Co Cy Da Del Di Ea El Es Fa Fel Fer Fir Ga Ge Hal Hel Her Hy Ia Io Ir Ka Ke Kir La Le Lor Ly Ma Mel Mi Mir Mo My Na Ne Ner Ni No Ny Oa Ol Om On Op Or Os Ot Pa Per Phi Qu Ra Re Ri Ro Sa Sel Si So Syr Ta Te Ter Tho Ti Ty Ul Um Ur Va Vel Ven Ver Vir Vo Wy Xa Ye Za Ze'.split(' ');
  const last = 'lara ran en ium ona teth os nia vor ner id lin lis lai ris ra las vi ren tin ma ea th ae a yn ex tora sis es ia is ir an um el o mir ath ius ith al enna va mos ve rion dre sia vae ino tri lo tis mer renne on ax or eri don enis tor eris nai thea san cra ne oli thys ael fur nis ara est'.split(' ');
  const peoples = ['Ochre', 'Benthic', 'Lattice', 'Coral', 'Gilded', 'Dusk', 'Hollow', 'White', 'Ember', 'Cobalt', 'Moss', 'Pearl', 'Ribbon', 'Wind', 'Still', 'Twelve', 'Silt', 'Helix', 'Deep', 'Sky', 'Polar', 'Dawn'];
  const forms = ['Courts', 'Choir', 'Kin', 'Assembly', 'Ferries', 'Keepers', 'Readers', 'Gardens', 'Weavers', 'Bridges', 'Singers', 'Towns', 'Reef', 'Couriers', 'Covenant', 'Orchards', 'Pilgrims', 'Masons', 'Spinners', 'Library'];
  const ORIGIN = [-.545, .294];
  const C = Math.cos(-.36), S = Math.sin(-.36), FLAT = .654;

  function hash(seed) {
    let h = 2166136261;
    for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  }
  function random(seed) {
    let h = hash(seed);
    return () => {
      h = (h + 0x6d2b79f5) | 0;
      let t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function planar(x, y) {
    return { px: (x * C + y * S) * 50000, py: (-x * S + y * C) / FLAT * 50000, x, y };
  }
  const OBSERVER = planar(...ORIGIN);
  const distance = (a,b) => Math.round(Math.hypot(a.px-b.px, a.py-b.py));
  // Named stations keep their coordinates between runs. Save validation
  // needs distances only, so it never simulates another galaxy on reload.
  const landmarks=anchors.map(([name,x,y],id)=>{
    const point=planar(x,y);
    return Object.freeze({...point,id,name,delay:distance(point,OBSERVER)});
  });
  function position(rng, used) {
    for (let tries = 0; ; ++tries) {
      const r = .11 + .915 * Math.sqrt(rng());
      const a = -.91 + 3.95 * Math.log((.18+r)/.89) + .14 * Math.sin(16*r+.7)
        + (rng() < .5 ? 0 : Math.PI) + (rng() < .4 ? 3*rng() : rng() + rng() - 1);
      const x = r*Math.cos(a), y = r*Math.sin(a)*FLAT;
      const p = planar(x*C-y*S,x*S+y*C);
      if (used.every(s => Math.hypot(p.x-s.x,p.y-s.y) > (s.id < 10 || s === OBSERVER ? .09 : tries > 100 ? .022 : .035))) return p;
    }
  }
  const int = Math.round;
  function catalogue(seed, params) {
    const rng = random(seed), pick = a => a[Math.floor(rng()*a.length)];
    const used = [OBSERVER], names = new Set(anchors.map(a => a[0]));
    const civs = new Set();
    function unique(set, make) {
      let name;
      do { name = make(); } while (set.has(name));
      set.add(name);
      return name;
    }
    const stars = [];
    // All draws happen before any conditional events. Changing one slider uses
    // the same latent rolls, distances, names and physical worlds for a given seed.
    for (let id=0; id<COUNT; ++id) {
      const a = anchors[id];
      const p = a ? planar(a[1],a[2]) : position(rng,used);
      const delay = distance(p,OBSERVER);
      const name = a ? a[0] : unique(names, () => pick(first)+pick(last));
      const civ = a ? a[5] : unique(civs, () => pick(peoples)+' '+pick(forms));
      const type = a ? a[3] : Math.floor(rng()*TYPES.length);
      const spectrum = a ? a[4] : Math.floor(rng()*STARS.length);
      let born = int((.08 + 5.85*rng()) * GY);
      let bio = rng() < .78 ? born + int((.12+1.9*rng())*GY) : Infinity;
      let onset = bio + int((.42 + 3.9*rng())*GY);
      let potential = rng(), danger = Math.max(.000001, rng()), affinity = rng();
      const bandwidth = .55+rng()*.9;
      const industrial = int(500 + rng() * 400000);
      const build = int((.3 + 22*rng())*MY);
      const debate = int(1300 + rng()*65000);
      // The named reference systems give the atlas consistent landmarks. Pelion
      // is close to first light at the survey date, to make propagation inspectable.
      if (a) {
        onset = id === 5 ? EPOCH - int(delay*.35) : a[6]*MY;
        bio = Math.max(.37*GY, onset - int((2.8 + .17*(id%4))*GY));
        if (id === 4) bio -= 590*MY;
        born = bio - int(.27*GY);
        potential = [.14,.27,.39,.2,.29,.001,.12,.17,.22,.33][id];
        danger = [.34,.59,.22,.38,.36,.78,.61,.09,.04,.55][id];
        affinity = [.84,.32,.5,.75,.9,.13,.025,.41,.035,.68][id];
      }
      const start = potential < params.emergence/100 ? onset : Infinity;
      const hazardTime = params.hazard === 0 ? Infinity :
        int(100*MY*Math.log1p(-danger)/Math.log1p(-params.hazard/100));
      const expiry = int(params.window * MY * bandwidth);
      const s = {
        ...p, id, name, civ, type, spectrum, delay, born, bio, start, industrial, build, debate, affinity,
        end: start + Math.max(1,Math.min(expiry,hazardTime)),
        reason: hazardTime < expiry ? 'disaster' : 'window',
        heard: null, contact: null, ship: null, colony: null, events: [],
        mass: Math.round((.38 + rng()*2.2)*100)/100, moons: Math.floor(rng()*5),
        texture: hash(seed+'/'+id)
      };
      stars.push(s);
      used.push(s);
    }
    return stars;
  }

  function build(seed, params) {
    const stars = catalogue(seed,params);
    const senders = stars.filter(s => s.start<=END);
    const fronts = [];
    for (const from of senders) for (const to of senders) {
      if (from===to) continue;
      const d = distance(from,to);
      const t = Math.max(from.start+d,to.start);
      if (t < from.end+d && t < to.end && t<=END) fronts.push({from,to,t,d});
    }
    // Several carriers can be present at switch-on. Prefer the nearest of
    // those already audible, then use catalog order to break an exact tie.
    fronts.sort((a,b) => a.t-b.t || a.d-b.d || a.from.id-b.from.id);
    // A listener can react to a source that is already dark. Test the sender
    // at emission time. Later decisions can only shorten an open interval.
    for (const {from,to,t,d} of fronts) {
      if (to.heard || t >= to.end || t-d >= from.end) continue;
      to.heard = { at:t, other:from.id, delay:d };
      if (to.affinity >= params.trust/100 && t+to.debate < to.end) {
        to.end = t+to.debate;
        to.reason = 'veil';
      }
    }
    // A reply takes 500 years to prepare and another light crossing to arrive.
    for (const s of senders) {
      if (!s.heard || s.affinity >= params.trust/100) continue;
      const reply = s.heard.at + 500;
      if (reply >= s.end) continue;
      s.reply = reply;
      const peer = stars[s.heard.other], at = reply + s.heard.delay;
      if (at < peer.end && at <= END && (!peer.contact || peer.contact.at>at)) {
        peer.contact = { at, other:s.id };
      }
    }
    // One non-replicating ark per origin. Reserve a sterile destination at
    // launch. The crossing can finish long after the parent has fallen silent.
    const empty = stars.filter(s => !Number.isFinite(s.bio));
    for (const s of [...senders].sort((a,b) => (a.start+a.build)-(b.start+b.build))) {
      const at = s.start+s.build;
      if (!params.travel || at >= s.end || at>END) continue;
      let best = null, d = Infinity;
      for (const target of empty) {
        if (target.colony || target.born>at) continue;
        const length = distance(s,target);
        if (length<d) {d=length;best=target;}
      }
      if (!best || d>350000*params.travel/100) continue;
      const landing = at + Math.ceil(100*d/params.travel);
      s.ship = { at, other:best.id, landing, delay:d };
      best.colony = { at:landing, other:s.id, launch:at };
    }
    for (const s of stars) {
      function add(at,kind,other) {
        if (at<=END) s.events.push({ at, kind, other, received:at+s.delay });
      }
      add(s.born,'birth');
      add(s.bio,'life');
      add(s.start-s.industrial,'minds');
      add(s.start,'radio');
      if (s.heard) add(s.heard.at,'heard',s.heard.other);
      if (s.reply) add(s.reply,'reply',s.heard.other);
      if (s.contact) add(s.contact.at,'contact',s.contact.other);
      if (s.ship) {
        add(s.ship.at,'launch',s.ship.other);
        if (s.ship.landing+s.ship.delay<s.end) add(s.ship.landing+s.ship.delay,'confirm',s.ship.other);
      }
      if (s.colony) add(s.colony.at,'landing',s.colony.other);
      add(s.end,s.reason);
      s.events.sort((a,b) => a.at-b.at);
      // A reference site preserves either the last carrier or a mature
      // biosphere spectrum. The observer must actually receive it to decode.
      s.trace = (Number.isFinite(s.end) ? s.end : s.bio + 4600*MY) + s.delay;
    }
    return { seed, params:{...params}, stars };
  }
  function stateAt(s, now, received = true) {
    const t = now - (received ? s.delay : 0);
    if (t<s.born) return 'unformed';
    if (s.colony && t>=s.colony.at) return 'outpost';
    if (t<s.bio) return 'barren';
    if (t<s.start-s.industrial) return 'life';
    if (t<s.start) return 'minds';
    if (t<s.end) return 'active';
    return s.reason==='disaster' ? 'ruins' : 'quiet';
  }
  function tally(model,now,received=true) {
    const v = {formed:0, life:0, mature:0, evolved:0, radio:0, active:0, ended:0, heard:0, contacts:0,
      launched:0, outposts:0, veil:0, window:0, disaster:0, traveling:0};
    for (const s of model.stars) {
      const t = now - (received ? s.delay : 0);
      if (t >= s.born) v.formed++;
      if (t >= s.bio) v.life++;
      if (t >= s.bio+4500*MY) { v.mature++; if (t>=s.start) v.evolved++; }
      if (t >= s.start) v.radio++;
      if (t >= s.start && t < s.end) v.active++;
      if (t >= s.end) {v[s.reason]++;v.ended++;}
      if (s.heard && t>=s.heard.at) v.heard++;
      if (s.contact && t>=s.contact.at) v.contacts++;
      if (s.ship && t>=s.ship.at) v.launched++;
      if (s.colony && t>=s.colony.at) v.outposts++;
      if (now>=s.start && now<s.start+s.delay || now>=s.end && now<s.end+s.delay) v.traveling++;
    }
    return v;
  }
  // Integrate all carrier spans, including ones too short for a coarse clock
  // step. Two simultaneous stations contribute two station-years per year.
  function airtime(model,now,received=true) {
    return model.stars.reduce((sum,s) => {
      const t=now-(received?s.delay:0);
      return sum+(s.start<t?Math.min(s.end,t)-s.start:0);
    },0);
  }
  function verdict(v) {
    if (!v.mature) return null;
    if (v.evolved/v.mature < .2) return 'rare';
    if (!v.ended) return null;
    const reasons = ['window','disaster','veil'].sort((a,b) => v[b]-v[a]);
    return v[reasons[0]]===v[reasons[1]] ? null : reasons[0];
  }
  function flight(model,now) {
    const events = [];
    for (const star of model.stars) {
      for (const e of star.events) {
        if (e.at>now) break;
        if (e.received>now) events.push({star,event:e});
      }
    }
    return events.sort((a,b)=>a.event.received-b.event.received);
  }
  const api = { MY, GY, END, EPOCH, COUNT, WINDOWS, DEFAULTS, CASES, STARS, TYPES, OBSERVER, landmarks,
    random, hash, distance, catalogue, build, stateAt, tally, verdict, flight, airtime };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Universe = api;
})(globalThis);

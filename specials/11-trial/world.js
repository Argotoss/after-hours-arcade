/* Each move is a one-second exposure on the museum's midnight film. */
(() => {
  'use strict';
  const rooms = [
    '.....#.....',
    '..p.m#...j.',
    '.##..#.#...',
    'l....g....b',
    '...#.#...#.',
    '.e.c.#..u.d',
    '.....#.....'
  ];
  const places = {
    e: {name: 'Staff exit', note: 'Carry the bird here and step outside.'},
    p: {name: 'Brass plate', note: 'Leave a recording here to hold the gate open.'},
    g: {name: 'Iris gate', note: 'The brass plate must be down when you step in.'},
    m: {name: 'Dawn portrait', note: 'The other half of the painting hangs across the hall.'},
    u: {name: 'Dusk portrait', note: 'Wet footprints lead straight into the canvas.'},
    j: {name: 'The Glass Canary', note: 'An amber songbird on a silver filament.'},
    l: {name: 'Loan register', note: 'Find out who owns the bird after midnight.'},
    b: {name: 'Service bell', note: 'Send the guard and his attention this way.'},
    c: {name: 'Film console', note: 'Freeze the camera on a single frame.'},
    d: {name: 'Parcel chute', note: 'A padded tube descends to the street.'}
  };
  const exhibits = [
    {x:1,y:2,art:'sphinx',name:'The Patient Sphinx',year:'Bronze · 1891',goal:'p',
      text:'One paw has been rubbed smooth. A porter used to balance his brass seal on the plate and go to tea. His apprentice simply stood there.'},
    {x:2,y:2,art:'sphinx',name:'The Wandering Sphinx',year:'Bronze · 1891',goal:'m',
      text:'Her paw points past the arch to a pair of landscapes. A note in the catalogue says “Dawn and Dusk share a single stretcher.”'},
    {x:3,y:4,art:'bust',name:'The Projectionist',year:'Patinated copper · 1928',goal:'c',
      text:'The inventor left his rehearsal switch on the film console. Arrange for an earlier coat to operate it just as you step under the lens.'},
    {x:7,y:2,art:'sphere',name:'The Porter’s Orrery',year:'Gilt brass · 1904',goal:'b',
      text:'Sixteen teeth, one for each step of the porter’s circuit. The service bell pulls him away for six seconds. The little brass hand then finds the next tooth.'},
    {x:9,y:4,art:'amphora',name:'The Hollow Queen',year:'Blue enamel · 1912',
      text:'A false bottom lined with velvet. A little bird could spend years in here. Stand beside this urn with the Canary to hide it, then sign out empty-handed.'}
  ];
  const besideUrn=p=>Math.abs(p.x-exhibits[4].x)+Math.abs(p.y-exhibits[4].y)===1;
  const key = (x,y) => rooms[y]?.[x] || '#';
  const at = k => {
    const y = rooms.findIndex(r => r.includes(k));
    return {x:rooms[y].indexOf(k), y};
  };
  const same = (a,b) => a.x === b.x && a.y === b.y;
  const turns = {L:[-1,0],R:[1,0],U:[0,-1],D:[0,1]};
  window.TrialWorld = {rooms,places,exhibits,besideUrn,key,at,same,turns};
})();

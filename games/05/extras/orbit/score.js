(function (scope) {
  'use strict';
  const voices = {
    vesper: { name:'Vesper', color:'#afacff', light:'#ede9ff', dark:'#47428b', freq:196.00, note:'G3', size:19, ring:true, seed:42 },
    luma:   { name:'Luma', color:'#61e5d3', light:'#d4fff0', dark:'#156978', freq:493.88, note:'B4', size:12, seed:52 },
    ember:  { name:'Ember', color:'#ff9676', light:'#fff1c1', dark:'#b63531', freq:293.66, note:'D4', size:15, seed:88 },
    iris:   { name:'Iris', color:'#f997c2', light:'#fff1fc', dark:'#873366', freq:587.33, note:'D5', size:12, ring:true, seed:17 },
    flint:  { name:'Flint', color:'#82c5ff', light:'#ecfaff', dark:'#285585', freq:392.00, note:'G4', size:14, seed:27 },
    sol:    { name:'Saffron', color:'#f6c574', light:'#fff6cc', dark:'#995e28', freq:440.00, note:'A4', size:11, seed:62 },
    fern:   { name:'Fern', color:'#b6de80', light:'#f6ffd1', dark:'#466e44', freq:659.25, note:'E5', size:13, seed:35 },
    nova:   { name:'Nova', color:'#c994fa', light:'#f9eaff', dark:'#6c3e9b', freq:329.63, note:'E4', size:13, ring:true, seed:79 }
  };

  const anchor = (voice, period, angle, direction = 1, eccentricity = 0) => ({voice, period, angle, direction, eccentricity});
  const goal = (voice, period, radius, angle, speed, extra = {}) => ({voice, period, radius, angle, speed, ...extra});
  // Each bar is a common multiple of the requested orbital periods. The score
  // shows the relative number of notes in one bar, independent of start phase.
  const songs = [
    {
      title:'First light', bar:8, tolerance:.045,
      description:'Give Ember two laps for every one of Vesper’s. Match the target time, then launch.',
      fixed:[anchor('vesper',8,3.54), anchor('luma',8/3,5.48)],
      goals:[goal('ember',4,220,.76,1.04)],
      hint:'Slow Ember down a little. Watch its predicted lap time fall toward 4 seconds.'
    },
    {
      title:'Undertow', bar:16, tolerance:.035,
      description:'Send Luma against the flow. Three of its laps should last as long as two of Vesper’s.',
      fixed:[anchor('vesper',8,2.95),anchor('iris',3.2,5.9)],
      goals:[goal('luma',16/3,225,-.52,.93,{direction:-1})],
      hint:'Reverse the arrow with the direction button, then raise speed until a lap takes 5.33 seconds.'
    },
    {
      title:'Long shadows', bar:8, tolerance:.032,
      description:'Carve a long oval for Flint. It should sweep close to the sun on every other beat of Luma.',
      fixed:[anchor('vesper',8,4.2),anchor('luma',2,1.5)],
      goals:[goal('flint',4,194,2.32,1.05,{minE:.32})],
      hint:'Move Flint close to the sun and speed it up, or start far out and slow it down. An oval needs a large difference between near and far.'
    },
    {
      title:'Bell tower', bar:8, tolerance:.026,
      description:'Build a three-part peal. Start with a round orbit, then add a quicker voice in reverse.',
      fixed:[anchor('vesper',8,3.4)],
      goals:[goal('ember',4,240,.42,.98,{maxE:.07}),goal('iris',8/3,180,2.25,1.02,{direction:-1})],
      hint:'A speed of 100% makes a circle. Move the planet to change the size of that circle. Check the direction of each new voice.'
    },
    {
      title:'Mirror lake', bar:12, tolerance:.022,
      description:'Weave two equal rhythms through the same sky. Shape two ovals and spin them opposite ways.',
      fixed:[anchor('vesper',6,4.5,1,.10)],
      goals:[goal('flint',4,230,3.96,1,{minE:.25,direction:1}),goal('fern',4,178,.93,1.04,{minE:.25,direction:-1})],
      hint:'Try a launch radius around 140 and a speed near 114% for each voice. Their directions must be opposite.'
    },
    {
      title:'Crown of fire', bar:8, tolerance:.018,
      description:'Complete the quartet. Layer a slow ellipse, a round counter-melody and a bright, fast finale.',
      fixed:[anchor('vesper',8,3.3)],
      goals:[goal('ember',4,202,2.5,.91,{minE:.38}),goal('luma',8/3,177,-.45,1.05,{maxE:.055,direction:-1}),goal('sol',2,147,.68,1,{minE:.24,direction:1})],
      hint:'Tune each voice separately. High speed stretches the orbit outward, low speed inward. The last two voices turn in opposite directions.'
    }
  ];
  const garden = {
    title:'Free play', bar:8, fixed:[anchor('vesper',8,3.54),anchor('luma',8/3,5.48)],
    goals:[], description:'Build a mobile of up to eight worlds. Each trip across the gold string plays a note.'
  };

  function requirements(g) {
    const parts = [];
    if (g.minE) parts.push('Oval ≥ ' + Math.round(g.minE * 100) + '%');
    if (g.maxE) parts.push('Oval ≤ ' + Math.round(g.maxE * 100) + '%');
    if (g.direction) parts.push(g.direction === 1 ? 'Clockwise' : 'Counterclockwise');
    return parts;
  }
  function verdict(aim, shape, target, tolerance) {
    if (!shape.safe) return shape.near < 63 ? 'Too close to the sun. Speed up or move out.' : 'Beyond the dial. Slow down or move in.';
    if (!target) return '';
    if (target.direction && target.direction !== aim.direction) return 'Reverse the launch direction.';
    if (target.minE && shape.e < target.minE) return 'Too round. Stretch the orbit into an oval.';
    if (target.maxE && shape.e > target.maxE) return 'Too oval. Try a speed closer to 100%.';
    if (Math.abs(shape.period / target.period - 1) > tolerance)
      return shape.period > target.period ? 'Lap too long. Slow down or move closer.' : 'Lap too short. Speed up or move farther out.';
    return '';
  }

  const api = {voices, songs, garden, requirements, verdict};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else scope.Score = api;
})(globalThis);

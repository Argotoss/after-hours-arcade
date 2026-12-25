/* Bearings in the surveyor’s 800 × 500 chart. Edges run both ways. */
(() => {
  'use strict';
  const ports = [
    ['home', 'Greywake', 102, 292, 'home', 'The lamp on the cliff burns through the day. Below it, the hospital windows are open for the stretchers.'],
    ['bell', 'Bell Rock', 227, 151, 'buoy', 'A cracked bell sounds whenever the sea lifts the ice beneath it.'],
    ['kiln', 'Old Kiln', 245, 388, 'depot', 'The brickworks closed in the summer. A steam winch still hangs over the coaling stage.'],
    ['lark', 'Lark', 391, 78, 'ship', 'A mail packet on her beam ends. From the chart house a child waves a red stocking.'],
    ['eye', 'Needle Eye', 403, 240, 'buoy', 'Two black rocks are close enough for a sailor to set one boot on each.'],
    ['sound', 'Deep Sound', 446, 410, 'buoy', 'No bottom at eighty fathoms. Something below keeps pace with the screw.'],
    ['relay', 'Cable Hut', 571, 143, 'depot', 'A little iron hut stands on stilts above a mile of drowned telegraph wire.'],
    ['moth', 'Moth', 621, 353, 'ship', 'The trawler has put her whole catch overboard. There is still a foot of water in the engine room.'],
    ['haven', 'South Haven', 733, 229, 'buoy', 'The old pilot book shows a village here. The chimneys just break the surface.'],
    ['mercy', 'Mercy', 714, 65, 'ship', 'The hospital steamer lies beyond the last marker. In her ward the lamps swing in perfect time.']
  ].map(([id,name,x,y,kind,description]) => ({id,name,x,y,kind,description}));
  const lanes = [
    ['home','bell'], ['home','kiln'], ['bell','lark'], ['bell','eye'], ['kiln','eye'],
    ['kiln','sound'], ['lark','eye'], ['lark','relay'], ['eye','relay'], ['eye','sound'],
    ['eye','moth'], ['sound','moth'], ['relay','mercy'], ['relay','haven'], ['relay','moth'],
    ['moth','haven'], ['haven','mercy']
  ].map(([a,b],index) => ({a,b,index}));
  window.ConvoyWaters = {ports, lanes};
})();

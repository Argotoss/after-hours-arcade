(function () {
  'use strict';

  // Each telling produces fresh objects, including the nested effects.
  const choice = (label, effects, reply) => ({ label, effects, reply });
  const tales = {
    drownedHour: () => ({
      title: 'The Drowned Hour',
      body: 'The sounding lead comes up with a red roof tile stuck to the tallow. Then the tide falls a fathom in a breath. A belfry breaks the surface, its bronze bell swinging silently. Far below, on either side of a crooked street, little windows begin to light up.',
      choices: [
        choice('Raise the bell for Bellhaven', { gold: -55, renown: 4, favor: { bell: 1 } },
          'It takes all your spare cable. The first stroke of the bell shakes a century of pearls out of the rafters. The crew divides them by lot.'),
        choice('Sound the lamplit street', { intel: 2 },
          'The street runs clean through the reef. At the far end, a little light walks you to the corner and waits until you turn.'),
        choice('Dive for the poor box', { gold: 72, renown: -2 },
          'Every coin bears the same year. As the box comes aboard, the windows go dark, one by one.')
      ]
    }),
    orchardWhale: () => ({
      title: 'The Orchard Whale',
      body: 'A ripe pear lands in the helmsman’s hat. Alongside, a great blue whale rolls up out of the swell, an orchard rooted in the thick plates of her back. A tangle of silk nets binds her jaw. She holds perfectly still while you look at the knots.',
      choices: [
        choice('Cut the silk to ribbons', { renown: 4, favor: { jade: -1 } },
          'She opens her mouth wide enough to swallow the ship, yawns, and goes back to sleep. The net makers recognize their silk.'),
        choice('Pay the crew to unpick it', { gold: -48, renown: 3, favor: { jade: 2 } },
          'By dawn the nets lie neatly flaked on deck. A month later, a fisherman in Jade Reach writes to ask how often to water his net.'),
        choice('Trade a blade for a bearing', { intel: 2 },
          'You lash a knife to an oar. She works the edge under the silk herself, then noses you through a gap in the shoals.')
      ]
    }),
    glassFleet: () => ({
      title: 'The Glass Fleet',
      body: 'The convoy lost off Cinder Quay last spring hangs upside down in a band of cold air. Your lookout can read the names on the sterns. One vessel still flies a distress pennant. It points straight down at an unbroken sheet of sea.',
      choices: [
        choice('Answer with a gun salute', { renown: 3, favor: { cinder: 1 } },
          'A shot answers from beyond the headland. On a shelf of rock you find the ship’s cook and the entire string section of a traveling orchestra.'),
        choice('Plot the wreck by refraction', { intel: -1, gold: 92 },
          'The wreck lies a mile to windward. Your grapnel tears the lid off a strongbox and comes up wearing a necklace of square coins.')
      ]
    }),
    saltStag: () => ({
      title: 'The Salt Stag',
      body: 'At moonrise a white stag steps out of the salt fog and trots across the bay. Each hoof lands on a flat white stone an instant before it clears the water. In his wake a causeway glitters all the way to the forbidden pans of Saltmere.',
      choices: [
        choice('Walk in his hoofprints', { intel: 1, favor: { salt: 2 } },
          'On the last stone you find a freshwater spring. The salt cutters fill their drinking jars here for the rest of the summer.'),
        choice('Quarry the crystal steps', { gold: 80, favor: { salt: -2 } },
          'The stone splits into clear salt panes, dearer than glass. At moonrise the stag stands on the beach, looking for his road.')
      ]
    }),
    blueWell: () => ({
      title: 'The Well in the Sea',
      body: 'A whirlpool opens under the noon sun. Looking down its throat you see a tiled floor, the bronze doors of a treasury and a gull walking about quite dry. Every few breaths the water closes over it. The gull seems to know exactly when.',
      choices: [
        choice('Time a descent by the gull', { intel: -2, gold: 100, renown: 2 },
          'You land, snatch a stack of gold plates and leap for the rope. A moment later the gull lands beside you, furious about its lunch.'),
        choice('Lower a baited basket', { gold: 38 },
          'The gull takes the bait and drops a silver egg cup in the basket. As you haul it up, the bird gives a single, businesslike nod.'),
        choice('Chart the pulse of the well', { intel: 2, favor: { veil: 1 } },
          'The same rhythm runs through every rip tide along the coast. Pilots at Port Veil learn to tap it out on the tiller.')
      ]
    }),
    mothfall: () => ({
      title: 'Mothfall',
      body: 'All night the stars have been going out from east to west. Now you hear the soft beating of wings. A million ivory silk moths are flying just above the waves, following your stern lamp. Ahead, the light on the needle rocks has gone out.',
      choices: [
        choice('Give the beacon your lamp oil', { gold: -36, renown: 4, favor: { jade: 1 } },
          'The moths spiral up the beam and drift safely inland. In spring the mulberry groves of Jade Reach turn white with silk.'),
        choice('Let them spin in the rigging', { gold: 66 },
          'The ship wakes in a wedding veil. It takes the sailmaker half a morning to wind the silk onto an empty rum barrel.'),
        choice('Lead them past the rocks', { intel: 1, renown: 2 },
          'Wherever there is a crosswind the moths turn their wings edge on. By dawn you can see the wind coming half a mile away.')
      ]
    }),
    noonEngine: () => ({
      title: 'The Noon Engine',
      body: 'A second sun climbs out of the sea on a brass hoop as tall as a city wall. Barnacled wheels tick beneath it. At the axle, on a platform scarcely big enough for a pair of boots, a little crank is turning the wrong way.',
      choices: [
        choice('Wind it forward one day', { intel: 2, renown: 1 },
          'For a heartbeat you see tomorrow’s sails, every one of them picked out in gold. Your navigator draws until the pencil snaps.'),
        choice('Sell the brass escapement', { gold: 88, intel: -1 },
          'The scrap dealer weighs it twice. Every clock in the harbor loses a minute as the weight hits the pan.'),
        choice('Fit a new spring from Cinder', { gold: -44, favor: { cinder: 2 }, renown: 3 },
          'The two suns click into perfect alignment. Far out at sea a hundred lost compasses swing north together.')
      ]
    }),
    inkTide: () => ({
      title: 'The Cartographer Below',
      body: 'First the sea turns black. Then an arm thick as a mast slips over the rail, dips a white feather in the water and draws your ship on the mainsail. Seven golden eyes rise alongside. The feather turns in your direction, quill first.',
      choices: [
        choice('Sketch the coast of Port Veil', { intel: 2, favor: { veil: 1 } },
          'A patient tentacle corrects your coastline and adds a harbor beneath the cliffs. Even the oldest pilot at Port Veil has to see it to believe it.'),
        choice('Draw a chest below the keel', { gold: 74 },
          'The eyes close in thought. An arm rummages in the deep and produces a dented cash box. You draw a second one. The eyes close again.'),
        choice('Paint its portrait in cinnabar', { gold: -40, renown: 5 },
          'You give it the whole sail. For years afterward, ships caught in a calm report a vast red portrait moving against the wind.')
      ]
    }),
    spiceFleet: () => ({
      title: 'The Clove Regatta',
      body: 'A fleet no higher than your knees comes beating up the wet sand. Each little lateen sail is set on the back of a scarlet crab. They carry cloves, one bud apiece, from a wreck buried somewhere beyond the black dunes. The tide is gaining on the stragglers.',
      choices: [
        choice('Bridge the pools with planks', { renown: 2, favor: { rose: 2 } },
          'The last crab pauses halfway across, solemnly dips its flag, and scuttles on. The whole beach smells of warm spice.'),
        choice('Follow the tracks to the wreck', { gold: 62, favor: { rose: -1 } },
          'You salvage a cask of clove oil. It takes a week to notice the tiny sails following you from port to port.'),
        choice('Race a cork boat of your own', { renown: 3, intel: 1 },
          'You come in dead last. The winning skipper rides your cork back out to sea and shows you a current no wider than a cart track.')
      ]
    })
  };

  function draw(s, rng) {
    const ids = Object.keys(tales);
    const fresh = ids.filter(id => !(s.found || []).includes(id));
    const pool = fresh.length ? fresh : ids;
    const id = pool[Math.min(pool.length - 1, Math.floor(rng() * pool.length))];
    return { id, ...tales[id]() };
  }

  // Flat printing inks. Fine cuts and overprinted hatching carry the shadows.
  const ink = '#102f39', paper = '#fff3d4', sand = '#efd29b', red = '#b7472e';
  const gold = '#e9a83b', blue = '#196273', aqua = '#52aca4', mist = '#aed6be';
  const rep = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const p = (d, f = 'none', c = ink, w = 1.5) =>
    `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
  const l = (d, c = ink, w = 1) => p(d, 'none', c, w);
  const e = (x, y, rx, ry, f, c = ink, w = 1.4) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`;
  const o = (x, y, r, f, c, w) => e(x, y, r, r, f, c, w);
  const at = (x, y, k, art, a = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${art}</g>`;
  const mirror = art => `<g transform="scale(-1 1)">${art}</g>`;
  const star = (x, y, r, c = paper) => at(x, y, r,
    p('M0 -1L.18 -.18 1 0 .18 .18 0 1 -.18 .18 -1 0 -.18 -.18Z', c, 'none'));
  const gull = (x, y, k) => at(x, y, k, p('M-12 -4Q-4 -5 0 0Q5 -7 14 -6Q4 -3 0 4Q-5 -2 -12 -4Z', ink, 'none'));
  const sky = (color = paper) => p('M0 0H480V156H0Z', color, 'none');
  const sun = (x, y, r) => at(x, y, 1,
    rep(36, i => at(0, 0, 1, l(`M0 ${r + 3}v${i % 3 ? 5 : 11}`, gold, 1.1), i * 10)) +
    o(0, 0, r, gold, red, 1) + e(-3, -3, r - 5, r - 5, 'none', sand, 1));
  const night = () => sky(ink) + rep(53, i =>
    star((i * 83 + 13) % 480, (i * i * 13 + 19 * i + 10) % 99, i % 5 ? 1.4 : 3.8, i % 3 ? sand : aqua));
  const bank = (x, y, k, f = sand) => at(x, y, k,
    p('M0 0Q10 -5 23 -4Q28 -13 40 -9C49 -24 69 -20 73 -10Q84 -13 89 -6L116 -3Z', f, 'none') +
    l('M12 3H78M39 6H103M49 -5Q54 -14 65 -13M5 -5H24', f, 1.4));
  const hills = (y, c = blue) => at(0, y, 1,
    p('M0 -27L25 -22 44 -26 58 -18 73 -17 85 -11 108 -9 140 1H325L357 -8 374 -6 411 -23 418 -21 443 -31 462 -24 480 -33V5H0Z', c, 'none') +
    l('M0 -23L28 -18 41 -22M40 -20L63 -12 81 -10M380 -6L413 -20 427 -16M432 -19L444 -26 473 -18', mist));
  function water(y, body = blue, light = aqua) {
    // Keep the entire field of wavelets in two strokes.
    let ripples = '', glints = '';
    for (let j = 0; y + 3 + j * 5 < 156; j++) {
      for (let i = 0; i < 8; i++) {
        const x = i * 66 - (j * 29 % 65);
        const cut = `M${x} ${y + 3 + j * 5}q8 2 17 0t17 0h${(j + i) % 4 * 5}`;
        if ((j + i) % 5) ripples += cut;
        else glints += cut;
      }
    }
    return p(`M0 ${y}H480V156H0Z`, body, ink, 1.3) +
      l(ripples, light, .85) + l(glints, paper, .85);
  }
  const foam = (x, y, k) => at(x, y, k,
    p('M-68 0Q-48 1 -31 -3Q-22 -8 -18 -3Q-8 -4 0 -1Q10 -6 26 -3L61 0L26 1L4 4L-25 1Z', paper, 'none') +
    l('M-49 5H-16M-27 8H11M17 5H47', paper, 1.4));
  function cutter(x, y, k, sail = red) {
    return at(x, y, k,
      l('M0 -1V-45M-22 -3L0 -40 24 -3M-20 -5L-28 -10', ink, 1.7) +
      p('M1 -40Q-8 -45 -16 -40L-10 -38 -16 -35Q-5 -38 1 -36Z', gold) +
      p('M-3 -35Q-16 -23 -19 -10L-3 -8ZM3 -32Q15 -23 20 -10Q9 -12 3 -8Z', sail) +
      l('M-6 -29Q-14 -18 -15 -13M6 -25L14 -15', sand, 1.4) +
      p('M-25 -8Q-4 -3 26 -8L16 1H-15Z', ink) + l('M-19 -5Q0 -1 21 -5', gold, 1.5));
  }

  function drownedHour(h) {
    const house = (x, y, k) => at(x, y, k,
      p('M-25 64V0L0 -16L25 0V64Z', blue) +
      p('M-32 0L-3 -21H15L35 0Z', ink) +
      l('M-27 -1L-2 -18H10M-22 -1L0 -15', aqua, 1.4) +
      rep(3, i => at(i * 15 - 15, 8, 1,
        p('M-4 12V3Q0 -4 4 3V12Z', gold) + l('M0 0V12M-4 6H4'))) +
      p('M-7 58V35Q0 21 7 35V58', ink));
    const belfry = p('M-43 83L-36 37H36L43 83Z', sand, ink, 2) +
      p('M12 37H36L43 83H12Z', red) + p('M12 37H36L43 83H12Z', h) +
      p('M-31 81V57C-31 34 8 34 8 57V81ZM18 81V56Q24 38 31 56L35 81Z', ink) +
      l('M-35 77V56C-35 29 12 29 12 56V78', paper, 2) +
      p('M-46 38L-27 24L-16 10L0 -8L16 10L27 24L45 38Z', red, ink, 2) +
      p('M-46 38L-27 24L-16 10L0 -8L11 38Z', h) +
      l('M-1 -4L-8 20L-18 37M2 0L13 24L25 36M-29 26H26M-37 32H34', sand, 1.2) +
      p('M-48 38H46L42 42H-44Z', gold) +
      at(-11, 44, .86,
        l('M0 -7V4', gold, 3) + o(0, 25, 4, gold) +
        p('M-16 22C-7 17 -14 1 0 1C14 1 7 17 16 22Z', gold, ink, 1.8) +
        p('M2 3Q8 5 7 13L11 20H4Z', red, 'none') +
        l('M-11 17H10M-15 21H15M-3 6Q-6 7 -6 13', paper, 1.6), -13) +
      l('M0 -7V-19', ink, 2) + p('M0 -18Q9 -23 23 -16L12 -14L19 -11L0 -13Z', red);
    return sky() + sun(326, 46, 26) + bank(31, 47, 1.3) + bank(382, 30, 1) +
      gull(133, 27, .7) + gull(112, 33, .45) + hills(83, aqua) + cutter(404, 85, .92) +
      p('M0 86H480V156H0Z', blue) +
      p('M0 91L98 91L136 156H99ZM158 91H186L217 156H201ZM359 91H443L390 156H348Z', aqua, 'none') +
      house(15, 126, 1.1) + house(87, 118, 1) + house(141, 132, .93) +
      house(334, 115, .95) + house(397, 131, 1.25) + house(472, 116, 1) +
      at(231, 21, .99, belfry +
        p('M-43 68L-50 144H50L43 68Z', blue, ink, 2) +
        p('M14 68H43L50 144H14Z', h) +
        p('M-35 138V102Q-13 68 8 102V138Z', ink) +
        p('M-30 138V104Q-13 76 3 104V138Z', gold) +
        l('M-13 92V140M-31 109H5M-31 127H5M25 92V123M36 92V123', ink, 3) +
        l('M-42 76H43M-45 82H45M-43 90H-28M14 112H47', aqua, 2)) +
      foam(227, 88, 1.12) + l('M1 89Q50 93 98 88T203 89M252 89Q326 93 386 88T482 88', paper, 2) +
      rep(15, i => o((i * 97 + 33) % 476, 100 + i * 19 % 56, 1 + i % 3, 'none', mist, .95)) +
      rep(5, i => at(305 + i * 13, 135 + i * 7 % 17, .65,
        p('M-8 0Q-2 -7 5 -1L11 -5V5L5 1Q-2 7 -8 0Z', ink, 'none')));
  }

  function orchardWhale(h) {
    const foliage = (x, y, k) => at(x, y, k,
      p('M-26 7Q-34 -2 -23 -9Q-25 -18 -14 -17Q-5 -28 6 -18Q21 -23 22 -11Q32 -8 26 3Q28 12 16 12Q9 20 -2 14Q-16 21 -20 11Z', aqua, ink, 2) +
      p('M-25 1Q-16 9 -9 3Q-2 10 5 3Q12 8 28 -3Q27 14 16 12Q9 20 -2 14Q-16 21 -20 11Q-26 9 -25 1Z', blue, 'none') +
      l('M-21 -6l6 -4M-16 -4l5 -3M-9 -12l6 -4M12 -12l6 3M5 -4l4 -3', paper, 1.3) +
      rep(4, i => at(-17 + i * 11, i * 7 % 13 - 9, 1,
        p('M0 -3C-1 1 -7 6 0 7Q7 6 0 -3Z', gold, ink, 1) + l('M0 -2l2 -3'))));
    const tree = (x, y, k) => at(x, y, k,
      p('M-18 1Q-4 -1 -4 -16L-19 -31L-3 -23L-6 -44L1 -40L3 -26L20 -40L6 -18Q4 -2 17 2Z', red, ink, 2) +
      l('M-8 -1Q2 -6 0 -21', sand, 1.7) + foliage(-19, -36, .86) +
      foliage(18, -42, .94) + foliage(-3, -54, .9));
    const back = 'M50 110C57 77 115 69 175 73C239 76 264 100 310 96C352 92 364 75 372 60C351 58 336 42 325 31C348 29 368 36 381 46Q411 21 445 28Q427 35 420 47Q412 63 391 63C377 117 335 136 272 141L119 145Q53 142 50 110Z';
    return sky() + sun(88, 39, 23) + bank(3, 63, 1.15) + bank(246, 40, .78) +
      gull(298, 20, .6) + gull(316, 12, .4) + hills(109, aqua) + water(109) +
      p(back, aqua, ink, 2.4) + p(back, h, ink, 1.4) +
      p('M53 108Q65 84 113 81C184 67 259 123 331 99Q368 88 380 59Q359 55 341 37Q366 42 381 54Q406 34 430 32Q410 40 400 56L385 60Q362 123 303 130L164 135Z', blue, 'none') +
      p('M50 110Q94 124 148 105Q178 136 259 135Q224 153 126 146Q54 140 50 110Z', sand, ink, 2) +
      rep(10, i => l(`M${59 + 9 * i} ${115 - i * i * .1}q${6 + i} 19 ${30 + 2 * i} ${20 + i * .9}`, ink, 1.15)) +
      l('M52 108Q96 117 146 104M65 95Q93 78 149 81M257 103Q325 120 361 86M354 44L376 56M389 56L415 38', mist, 2.3) +
      o(157, 101, 6, gold, ink, 2) + o(156, 101, 3.2, ink) + o(154, 99, 1.2, paper, 'none') +
      l('M146 95Q157 87 169 99M148 108Q155 113 164 108', ink, 1.5) +
      p('M202 111Q222 119 269 145Q230 150 193 122', aqua, ink, 2) +
      l('M202 118L248 140M208 125L234 138', ink, 1.3) +
      rep(6, i => l(`M${72 + 8 * i} ${88 - i}q-11 19 3 43`, paper, 1.25)) +
      l('M66 103L82 117L98 99L113 113L120 92M67 112L84 98L101 113L112 96', gold, 1.45) +
      p('M90 81Q116 66 137 70Q155 56 189 69Q225 70 245 88Q155 72 90 81Z', ink) +
      tree(126, 73, .62) + tree(206, 78, .77) + tree(163, 72, .89) +
      cutter(443, 123, .82) + foam(400, 126, .72) + foam(65, 138, .83) +
      foam(171, 146, 1) + foam(317, 136, 1.23) + foam(22, 151, 1);
  }

  function glassFleet(h) {
    const rig = (x, y, k, f) => at(x, y, k,
      l('M0 0V-64M-23 0L0 -54L20 0', ink, 1.6) +
      p('M0 -63Q16 -67 28 -61Q16 -63 0 -58Z', red) +
      rep(2, i => at(0, -55 + i * 22, .76 + i * .23,
        p('M-18 0H19Q11 10 19 21Q-4 16 -18 23Q-10 14 -18 0Z', f) +
        p('M-18 0H19Q11 10 19 21L9 18Q4 6 -18 0Z', h, 'none') +
        l('M-21 0H22M-10 3Q-6 11 -10 18M10 3Q6 10 10 16', ink, 1.2))));
    const ship = p('M-55 -17L-34 -16L-28 -8H33L39 -14H61Q54 -2 39 5H-42Z', ink) +
      rig(-30, -10, .68, sand) + rig(0, -7, 1.03, red) + rig(32, -8, .83, paper) +
      p('M-60 -16L-39 -14L-28 -8H32L40 -14H56L81 -25L59 -10L39 4H-45Z', blue, ink, 2) +
      l('M-55 -10L-31 -5H37L56 -11M-45 0H42', gold, 1.6) +
      rep(10, i => o(-41 + i * 9, -3, 1.5, paper, 'none')) +
      l('M0 -55L-26 -34M0 -55L32 -44M32 -41L75 -23');
    const airship = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k} ${-k})">${ship}</g>`;
    return sky(mist) + sun(374, 61, 31) + bank(-31, 62, 1.43, paper) + bank(248, 71, .95, paper) +
      bank(344, 39, 1.7, paper) + bank(124, 15, 1.6, paper) +
      p('M0 83L97 86L175 82L140 89L309 89L402 84L480 86V113H0Z', paper, 'none') +
      airship(33, 17, .52) + airship(112, 27, .81) + airship(235, 13, 1.05) +
      airship(368, 21, .87) + airship(451, 29, .45) +
      rep(6, i => l(`M0 ${4 + i * 5}h${64 + i * 18}m17 0h${78 - i * 10}m77 0h75m27 0h129`, paper, 1.15)) +
      p('M231 88L241 88L236 105Z', red, ink, 1.15) +
      hills(109, aqua) + water(108) +
      rep(7, i => l(`M${348 + i * 8 % 13} ${110 + i * 6}h${44 - 3 * i}`, gold, 2)) +
      cutter(135, 135, 1.02) + foam(135, 136, .6) +
      gull(415, 82, .64) + gull(434, 74, .41) + gull(63, 71, .56) +
      l('M220 116H248M229 121H244M233 128H256', mist, 1.5);
  }

  function saltStag(h) {
    const slab = (x, y, k) => at(x, y, k,
      p('M-36 0L-9 -6L23 -4L37 0L20 7L-25 5Z', mist) +
      p('M-36 0L-9 -6L23 -4L37 0L18 3L-23 2Z', paper) +
      l('M-22 8H12M-8 11H26', aqua, 1.2));
    const crystal = (x, y, k, a) => at(x, y, k,
      p('M-9 0L-8 -32L0 -47L9 -32L8 0Z', mist) +
      p('M-8 -32L0 -47L2 -27L-1 0H-9Z', paper) +
      p('M2 -27L9 -32L8 0H-1Z', aqua) + l('M-8 -32L2 -27L9 -32'), a);
    const antler = p('M0 0Q-25 -7 -38 -19Q-54 -22 -64 -36Q-53 -28 -42 -26Q-49 -38 -48 -49Q-43 -33 -30 -21Q-35 -37 -30 -47Q-31 -28 -21 -16L-13 -12Q-22 -35 -10 -54Q-16 -32 -8 -22Q-3 -32 1 -34Q-4 -21 -4 -16L4 -1Z', sand, ink, 1.1) +
      l('M0 -3Q-23 -10 -36 -22M-9 -12Q-16 -24 -15 -34', paper, 1.7);
    const deer =
      p('M204 84L188 99L164 104L153 110L165 110L194 105L219 93L260 95L278 110L304 115L312 113L285 104L269 84Z', mist, ink, 2) +
      p('M201 72Q186 75 182 66L196 67C211 57 238 73 252 66Q265 60 275 43L271 33Q284 32 290 39L308 45L305 51L291 52L277 74L270 90Q250 98 226 91L218 97L211 119L200 124L202 119L205 95Q191 89 201 72Z', paper, ink, 2) +
      p('M254 81Q266 80 275 67L296 78L323 79L329 85L296 84L280 80L272 91L254 93Z', paper, ink, 1.8) +
      p('M270 50L258 56L264 56L252 67L260 65L254 76L263 70L258 80Q274 71 282 51Z', sand, 'none') +
      p('M197 79Q209 65 224 72Q244 78 258 72Q242 89 217 83L212 91Z', h, 'none') +
      l('M202 77Q214 72 225 78M203 82L214 87M220 88Q235 93 251 89M272 57L267 66M286 52L295 48M301 48H306', blue, 1.1) +
      p('M278 43L264 37L257 27Q269 27 278 43Z', paper) +
      o(287, 43, 1.9, ink, 'none') + o(306, 45, 1.8, ink, 'none') +
      p('M319 79L327 79L331 86L324 85ZM206 118L212 117L211 121L199 125Z', ink) +
      at(278, 40, .72, antler, -14) + at(283, 39, .54, antler, 32);
    return night() + o(294, 47, 39, gold, sand, 1.3) + o(294, 47, 34, 'none', sand, 1) +
      rep(6, i => l(`M${286 - i * 4} ${79 - i * 3}h${18 + 7 * i}`, sand, .95)) +
      bank(39, 68, 1.41, blue) + bank(309, 64, 1.45, blue) + hills(96, blue) + water(96, ink, blue) +
      rep(9, i => l(`M${279 + i * 3 % 9} ${98 + i * 7}h${26 + i % 3 * 5}`, gold, 1.4)) +
      slab(479, 96, .37) + slab(443, 99, .43) + slab(405, 102, .52) +
      slab(360, 107, .69) + slab(304, 114, .9) + slab(217, 126, 1.25) + slab(97, 143, 1.95) +
      crystal(10, 112, 1.3, -13) + crystal(18, 115, 1.2, 17) + crystal(35, 115, .65, 36) +
      crystal(472, 162, 1.62, -17) + crystal(448, 161, 1.18, -38) + crystal(480, 159, 1.28, 12) +
      cutter(91, 104, .74, sand) + foam(93, 106, .52) + deer +
      star(195, 126, 7) + star(357, 104, 5) + star(132, 138, 5) + star(35, 60, 6);
  }

  function blueWell(h) {
    const ring = (rx, ry, c, w = 1.5) => e(0, 0, rx, ry, c, ink, w);
    const curl = p('M-184 1C-169 -39 -37 -59 44 -48C-30 -48 -139 -23 -133 0Q-172 -8 -184 1Z', mist, ink, 1.3) +
      p('M-176 -5Q-133 -47 -3 -48Q-119 -36 -146 -7Q-156 -14 -176 -5Z', paper, 'none') +
      l('M-156 -15Q-110 -40 -37 -43M-150 -4Q-129 -25 -84 -32M-129 -4Q-81 -31 -39 -34', blue, 1.5);
    const door = at(-3, 10, .83,
      p('M-44 17V-20L0 -40L44 -20V17Z', gold, ink, 2.4) +
      p('M-49 -19L0 -45L49 -19Z', red, ink, 2) +
      p('M-49 -19L0 -45L1 -19Z', h, 'none') +
      l('M-34 -23L0 -39L35 -23Z', sand, 1.4) +
      p('M-21 17V-3A21 21 0 0 1 21 -3V17Z', ink) +
      p('M-15 17V-3A15 15 0 0 1 15 -3V17Z', red) +
      l('M0 -18V18M-38 -19V16M-28 -19V16M28 -19V16M38 -19V16', ink, 2) +
      l('M-34 -17V14M32 -17V14M-41 -17H-26M25 -17H41', paper, 2) +
      o(-5, 3, 2.3, gold) + o(5, 3, 2.3, gold) + star(0, -30, 7, paper));
    const bird = at(39, 24, .81,
      l('M-1 -2V4H3M-6 -2L-8 3H-5', red, 1.7) +
      p('M-16 -11L-3 -9Q6 -8 6 -14Q11 -20 14 -14L13 -12Q9 2 -6 -3Z', paper) +
      p('M-13 -11L2 -8L-5 -5Z', blue, 'none') + p('M13 -14L21 -12L13 -11Z', gold) +
      o(11, -14, .9, ink, 'none'));
    return sky() + bank(12, 24, 1.32) + bank(376, 28, .9) + sun(326, 35, 18) +
      hills(41, aqua) + water(39, aqua, mist) + gull(112, 12, .73) + gull(136, 19, .45) +
      at(241, 97, 1,
        ring(214, 57, blue) + ring(202, 53, aqua) + ring(186, 49, blue) +
        ring(158, 44, ink) + ring(140, 41, aqua) + ring(119, 36, blue) +
        ring(102, 34, ink) + ring(81, 31, blue) +
        rep(5, i => at(0, 0, 1 - i * .12, curl, i % 2 ? 181 : -1)) +
        rep(18, i => at((i * 43 % 348) - 174, i % 2 ? -46 + i % 7 : 41 - i % 7,
          .5 + i % 4 * .2, l('M-8 0Q-2 -2 9 -1', paper, 1.6))) +
        e(0, 16, 68, 15, sand) +
        rep(7, i => l(`M${i * 14 - 42} 10L${i * 18 - 54} 26`, blue, 1)) +
        l('M-65 17H65M-55 24H55', blue, 1) + door + bird +
        p('M-156 30Q-73 48 48 30Q153 18 179 -9Q147 35 48 43Q-64 57 -156 30Z', aqua) +
        l('M-132 35Q-8 61 131 22M-83 40Q-11 45 67 31M44 46Q123 34 162 9', paper, 1.6)) +
      at(72, 81, 1, cutter(0, 0, 1.28), -12) + foam(65, 82, .7) +
      p('M0 150Q32 132 83 145T178 152L194 156H0Z', blue) +
      l('M0 148Q31 127 89 144M402 57Q467 65 485 89M417 63Q469 72 473 101', paper, 2.1) +
      star(215, 83, 4) + star(269, 88, 5);
  }

  function mothfall(h) {
    const wing = p('M-4 -8C-22 -42 -71 -52 -90 -38Q-83 -36 -78 -20Q-73 -3 -50 2C-74 13 -52 28 -43 34Q-35 42 -48 60Q-24 50 -22 31Q-6 28 -2 12Z', paper, ink, 2.4) +
      p('M-4 -7Q-38 -45 -82 -37Q-57 -35 -44 -16L-27 0L-6 2Z', sand, 'none') +
      p('M-88 -38Q-79 -37 -75 -20Q-71 -4 -49 1L-14 -1Q-66 -5 -64 -24Q-68 -36 -88 -38Z', red, ink, 1.2) +
      p('M-48 3Q-65 14 -42 29Q-31 34 -43 54Q-23 35 -31 27Q-49 14 -40 7Z', aqua) +
      p('M-50 2Q-22 0 -7 7Q-9 25 -26 30Q-39 14 -50 2Z', sand, ink, 1.3) +
      l('M-6 1Q-23 -14 -53 -25M-11 -3Q-45 -34 -71 -35M-9 10Q-29 7 -39 7M-9 11L-27 27M-17 1Q-39 -2 -47 -15M-14 -8Q-28 -30 -51 -34', blue, 1.15) +
      e(-49, -19, 10, 8, gold, ink, 2) + e(-50, -19, 6, 5, blue) +
      o(-48, -21, 2.1, paper, 'none') + o(-28, 14, 6.3, red) + o(-28, 14, 3.2, ink) +
      rep(5, i => o(-73 + i * 5.3, -20 + i * 4, 1.6, paper, 'none')) +
      l('M-2 -12Q-13 -32 -23 -31Q-17 -33 -13 -31M-8 -19L-15 -22M-10 -23L-18 -26', sand, 1.8);
    const moth = wing + mirror(wing) + e(0, 6, 5, 22, gold, ink, 2) +
      o(0, -10, 5.7, sand, ink, 2) + l('M-5 0H5M-5 7H5M-4 14H4M-2 21H2', ink, 2);
    const small = p('M0 0Q-8 -9 -15 -5Q-13 3 -5 2Q-8 8 -2 6L0 3L3 6Q8 6 6 2Q12 2 15 -6Q9 -9 0 0Z', paper, gold, .7);
    const tower = at(391, 116, 1,
      p('M-18 0L-10 -59H10L18 0Z', paper, ink, 2) +
      p('M-14 -35L11 -48L13 -32L-16 -18ZM-18 -6L15 -21L17 -8L4 0H-18Z', red) +
      p('M0 0V-59H10L18 0Z', h, 'none') +
      p('M-16 -59H16L11 -54H-11ZM-9 -59V-74H9V-59Z', blue, ink, 1.7) +
      p('M-14 -74L0 -86L14 -74Z', red) +
      l('M0 -86V-91M-3 -59V-74M3 -59V-74M-15 -63H15M-15 -63V-59M15 -63V-59', sand, 1.4) +
      p('M-4 0V-10Q0 -17 4 -10V0Z', ink));
    return night() + o(284, 30, 18, sand, gold) + o(291, 23, 17, ink, 'none') +
      hills(123, blue) + water(123, ink, blue) + tower +
      p('M288 144L315 128L330 131L342 114L352 120L372 108L398 113L419 98L435 123L450 118L480 137V156H305Z', blue, ink, 2) +
      p('M304 144L341 120L336 140L371 110L359 139L419 101L396 141L451 121L480 143V156H292Z', ink, 'none') +
      l('M318 129L327 134L342 116L349 121L373 109M389 126L416 105L405 127M427 110L433 128L453 120', mist, 1.25) +
      cutter(59, 136, 1.22, sand) + star(30, 123, 13, gold) + o(30, 123, 3, paper, gold) +
      foam(53, 138, .66) + foam(322, 143, .75) +
      rep(23, i => at(12 + i * 79 % 463, 17 + i * 41 % 98, .21 + i % 6 * .061, small, i * 29 % 85 - 42)) +
      at(75, 45, .78, small, -22) + at(301, 83, .91, small, 23) +
      at(344, 44, .62, small, -18) + at(190, 75, 1.03, moth, -11);
  }

  function noonEngine(h) {
    const cog = (x, y, k, angle) => at(x, y, k,
      rep(16, i => at(0, 0, 1,
        p('M-3.8 -23L-3 -30H3L3.8 -23Z', red, ink, 1.4), i * 22.5)) +
      o(0, 0, 24, gold, ink, 2.2) + o(0, 0, 19, ink) +
      rep(6, i => at(0, 0, 1, p('M-3 -20H3L2 0H-2Z', red, gold, 1.25), i * 60)) +
      o(0, 0, 7, gold) + o(0, 0, 3.2, blue), angle);
    const dial =
      rep(24, i => at(0, 0, 1, p('M-3.5 -66L-3 -73H3L3.5 -66Z', red, ink, 1.5), 15 * i)) +
      o(0, 0, 68, gold, ink, 2.3) + o(0, 0, 64, 'none', paper, 1.2) +
      o(0, 0, 56, blue, ink, 1.8) + o(0, 0, 50, ink, gold, 1.3) +
      rep(48, i => at(0, 0, 1, l(`M0 -67v${i % 4 ? 4 : 9}`, ink, i % 4 ? 1 : 2), i * 7.5)) +
      rep(12, i => at(0, 0, 1, o(0, -53, 1.5, sand, 'none'), i * 30)) +
      rep(8, i => at(0, 0, i % 2 ? .77 : 1,
        p('M0 -48L9 -10L0 0L-9 -10Z', sand) +
        p('M0 -48L9 -10L0 0Z', red) + star(14, -35, 3, gold), i * 45)) +
      o(0, 0, 20, 'none', gold, 1.6) + o(0, 0, 16, 'none', gold, .8);
    const globe = at(-78, -32, 1,
      rep(16, i => at(0, 0, 1, p(`M-3 -17L0 ${i % 2 ? -25 : -30}L3 -17Z`, gold, ink, 1.2), i * 22.5)) +
      o(0, 0, 19, gold, ink, 2.2) + o(0, 0, 15, 'none', red, 1.6) +
      e(0, 0, 8, 15, 'none', red, 1.2) + l('M-14 -5Q0 -1 14 -5M-14 5Q0 9 14 5', red, 1.1) +
      star(-7, -9, 6));
    const arm = p('M-86 -33L-83 -40L0 -5L100 -40L105 -34L0 8Z', ink) +
      l('M-82 -36L0 1L101 -36', gold, 3.6) +
      o(0, 0, 12, red, ink, 2) + o(0, 0, 8, gold) + o(0, 0, 4, blue) +
      o(101, -36, 10, blue, ink, 2) +
      p('M105 -43A8 8 0 1 0 108 -32Q98 -33 105 -43Z', sand, 'none') + globe;
    const axis = at(254, 83, 1,
      at(0, 0, 1, e(0, 0, 129, 27, 'none', ink, 7) + e(0, 0, 129, 27, 'none', red, 4), -15) +
      dial + cog(-72, 23, .95, 4) + cog(76, 20, 1.21, 21) +
      l('M-124 34Q-101 70 29 24Q138 -14 124 -34', ink, 8) +
      l('M-124 34Q-101 70 29 24Q138 -14 124 -34', gold, 4) +
      l('M-118 38Q-100 66 29 22Q132 -12 124 -33', sand, 1.1) + arm +
      p('M-29 56L-13 12H13L29 56Z', red, ink, 2) +
      p('M-29 56L-13 12H13L29 56Z', h) +
      p('M-21 17H20L16 23H-16ZM-32 40H32L38 53H-38Z', gold, ink, 2) +
      l('M-3 1H22V-10H32', ink, 4.5) + l('M-3 0H22V-11H32', gold, 2.1) +
      p('M-36 17H36V22H-36Z', red));
    return sky() + sun(65, 50, 23) + bank(0, 81, 1.28) + bank(360, 65, 1.32) +
      bank(277, 22, .81) + gull(103, 27, .61) + gull(121, 34, .41) +
      hills(116, aqua) + water(114, blue, aqua) + axis +
      p('M0 139Q14 134 26 137T69 139T121 136T170 135T210 135T265 135T310 136T359 135T426 140T480 137V156H0Z', blue, 'none') +
      l('M2 142Q24 138 52 142T116 142T171 140T248 141T319 140T380 141T434 142T480 141M8 152H87M100 149H186M161 153H228M253 151H331M375 150H465', aqua, 1.8) +
      foam(170, 134, .9) + foam(278, 136, .78) + foam(353, 132, .72) +
      cutter(425, 126, .88) + foam(423, 129, .58) +
      star(157, 36, 7) + star(359, 43, 5) + star(214, 27, 4);
  }

  function inkTide(h) {
    const ship = at(85, 117, 1,
      l('M-51 -9L-17 -88L2 -11L30 -99L76 -12M-17 -8V-92M30 -8V-103', ink, 2.7) +
      p('M30 -102C12 -105 12 -94 -5 -99L6 -93L1 -90Q8 -87 30 -96Z', aqua) +
      p('M-20 -77L-47 -19L-17 -23ZM-14 -73Q-2 -56 -12 -30L6 -27Q-3 -40 -3 -59Z', sand, ink, 2) +
      p('M1 -84L57 -86Q51 -57 66 -32Q35 -38 3 -31Q13 -57 1 -84Z', paper, ink, 2.4) +
      p('M1 -84L10 -82Q23 -50 12 -33L3 -31Q13 -57 1 -84Z', h, 'none') +
      l('M-4 -84L64 -86M-1 -31L70 -32M15 -79L48 -81M18 -38L53 -39', ink, 1.6) +
      at(35, -48, .54, cutter(0, 0, 1, blue), -5) +
      l('M20 -45Q28 -43 34 -45T50 -45', blue, 1.5) +
      p('M-59 -24H-34L-24 -17L50 -15L78 -26L60 -4L43 1H-42Z', blue, ink, 2.6) +
      p('M-56 -19L-26 -13L53 -12L72 -21L62 -10L47 -4H-45Z', red) +
      rep(9, i => o(-39 + i * 11, -9, 2, ink, gold, .8)) +
      l('M-53 -17L-28 -13L53 -12L78 -27', gold, 1.9));
    const eye = at(0, 0, 1,
      p('M-14 1Q-2 -16 14 -1Q3 14 -14 1Z', gold, ink, 2.2) +
      e(0, 0, 3.2, 7, ink) + o(-3, -3, 1.6, paper, 'none') +
      l('M-12 -6Q0 -17 13 -7M-9 10Q0 15 9 9', aqua, 1.25));
    const mantle = 'M238 119Q249 82 278 67C282 23 319 12 354 25Q403 39 414 95L441 121Z';
    const quill = at(148, 67, 1,
      p('M0 0L45 -7Q55 -19 70 -19L65 -15Q96 -20 132 1L93 12L96 8L78 15L55 11L58 9L46 5Z', paper, ink, 2) +
      p('M34 1L130 0L93 12L96 8L78 15L55 11L58 9L46 5Z', h, 'none') +
      l('M0 0Q52 -4 121 0M51 -2L67 -15M62 -2L80 -15M74 -2L89 -12M84 -2L99 -9M71 0L86 9M91 0L99 6', ink, 1.25) +
      p('M0 0L14 -5L22 -2L13 3Z', gold) + o(-1, 0, 2.3, ink), -23);
    const arm = 'M301 124C271 73 205 114 207 67C208 45 191 42 184 53C180 61 184 68 191 67C183 55 201 46 195 66C175 120 258 115 251 132Z';
    return sky(red) + o(74, 62, 48, gold, sand, 1.3) + o(74, 62, 43, 'none', sand, 1.2) +
      bank(-24, 58, 1.16, sand) + bank(364, 33, 1.23, gold) +
      l('M2 67H97M8 73H65M157 22H207M185 16H240M380 48H471M435 53H480', gold, 1.6) +
      hills(98, ink) + water(98, ink, blue) + ship +
      p('M416 120C407 62 464 73 449 47C438 28 419 55 438 55C429 47 445 43 443 53C437 73 407 62 389 91L388 126Z', blue, ink, 2.3) +
      l('M412 97C422 75 461 65 448 48', aqua, 3) +
      p(mantle, blue, ink, 2.5) + p(mantle, h) +
      p('M241 117Q268 83 283 79Q315 43 367 65Q393 73 427 118Z', ink, 'none') +
      l('M283 62Q293 21 341 26M290 57Q309 26 345 31M298 56Q327 32 352 39M385 55L399 75', mist, 1.6) +
      at(265, 100, .67, eye, -39) + at(281, 83, .82, eye, -29) + at(304, 70, .97, eye, -17) +
      at(333, 64, 1.19, eye) + at(363, 70, .97, eye, 17) + at(386, 83, .82, eye, 29) +
      at(402, 100, .67, eye, 39) + quill + p(arm, aqua, ink, 2.4) +
      l('M198 58C185 103 236 99 266 111', blue, 5) +
      rep(7, i => o(211 + i * 8, 102 + i * 2.5, 2.2 + i * .29, sand, ink, 1)) +
      p('M277 129C313 104 349 103 383 113C418 123 451 123 480 94V130Q436 149 396 138Q319 119 277 129Z', blue, ink, 2.4) +
      l('M300 120Q341 104 386 119T477 105M320 123Q346 113 393 125', aqua, 2.3) +
      foam(93, 120, .97) + foam(212, 129, .68) + foam(384, 140, 1.16) +
      star(157, 56, 4) + star(273, 17, 5);
  }

  function spiceFleet(h) {
    const claw = p('M-32 -6L-48 -1L-62 -14L-57 -21L-45 -11L-35 -16Z', red, ink, 2.4) +
      o(-48, -7, 5, gold, ink, 2) +
      p('M-55 -13Q-68 -11 -78 -21Q-88 -31 -79 -45Q-79 -33 -65 -32Q-62 -44 -69 -49Q-49 -45 -50 -25Z', red, ink, 2.6) +
      p('M-76 -28Q-65 -24 -54 -29Q-57 -14 -68 -19Z', gold, 'none') +
      l('M-59 -38Q-53 -30 -56 -23M-76 -40L-70 -36', sand, 1.5);
    const legs = rep(3, i => at(i * 6, i * 2, 1 - .04 * i,
      p('M-23 -7L-46 -2L-64 4L-74 17L-60 9L-43 5L-22 4Z', red, ink, 2.6) +
      l('M-39 1L-58 6M-63 7L-67 10', sand, 1.4), -i * 8));
    const eyes = p('M-18 -16L-22 -31L-15 -32L-11 -16Z', gold, ink, 2) +
      o(-19, -31, 5.6, ink, ink, 2) + o(-20.5, -33, 2.1, paper, 'none');
    const crab = legs + mirror(legs) + claw + mirror(claw) +
      p('M-39 -14L-31 -21L-21 -23Q0 -33 21 -23L31 -21L39 -14L34 -10L37 -5Q28 10 0 10Q-28 10 -37 -5L-34 -10Z', red, ink, 2.6) +
      p('M-30 -4Q0 6 30 -4Q18 7 0 7Q-18 7 -30 -4Z', gold, ink, 1.2) +
      p('M-36 -14L-31 -21L-21 -23Q0 -33 21 -23L31 -21L36 -14Q12 -23 0 -19L-16 -16Z', h, 'none') +
      eyes + mirror(eyes) + l('M-9 -8Q0 -3 9 -8M-31 -14L-25 -17M25 -17L31 -14', ink, 2) +
      rep(7, i => o(-12 + i * 4, -15 + (i % 2) * 2, 1.1, sand, 'none'));
    const clove = at(-57, -43, .83,
      p('M-3 14L-5 -3L-9 -8L0 -6L9 -8L5 -3L3 14Z', ink) +
      o(0, -10, 5.6, red, ink, 2.3) + l('M-3 -2L-1 10M-3 -11L0 -13', gold, 1.5), -33);
    const sail = (f, stripe) =>
      l('M1 -20L-1 -106M-55 -36L30 -114M30 -114L38 -18M-46 -40L-20 -17', ink, 2.4) +
      p('M-47 -42L28 -111Q9 -69 27 -47Q-11 -51 -47 -42Z', f, ink, 2.5) +
      p('M-33 -49L22 -101L17 -89L-21 -50ZM-6 -50L14 -77L15 -64L4 -50Z', stripe, 'none') +
      l('M-38 -45Q-13 -52 23 -50M24 -105L-36 -51', ink, 1.3) +
      p('M29 -114Q50 -124 66 -114L55 -111L64 -104Q44 -112 29 -106Z', stripe, ink, 1.9) +
      o(29, -114, 3.4, gold);
    const skipper = (x, y, k, f, stripe) => at(x, y, k,
      e(0, 13, 75, 6, gold, 'none') + sail(f, stripe) + crab + clove);
    return sky() + sun(376, 41, 28) + bank(-35, 31, 1.21) + bank(275, 60, .85) +
      gull(147, 32, .67) + gull(125, 24, .46) +
      p('M0 82Q57 44 112 69Q152 83 202 70Q254 46 318 84L383 94H0Z', blue, ink, 1.8) +
      p('M0 47Q47 67 110 75Q145 80 197 99H0Z', ink) +
      at(102, 73, .9, p('M-54 -22L32 -3L60 -12L46 10H-42Z', red, ink, 2) +
        l('M-48 -17L28 -1M-24 -12L-7 -50L-3 -45L-8 -35L5 -31M5 -30L28 -1', ink, 2) +
        l('M-46 -12L7 -1M-27 -9L-23 1M-13 -6L-10 4', sand, 1.3)) +
      water(86, aqua, mist) +
      p('M0 72Q55 84 106 86Q203 90 253 106Q321 120 381 117L480 122V156H0Z', sand, ink, 1.6) +
      p('M0 75Q65 72 140 92L0 88Z', gold, 'none') +
      l('M0 79Q110 81 210 102T357 120T480 126M310 128Q380 124 473 135', paper, 2.7) +
      rep(30, i => at(9 + i * 53 % 469, 107 + i * 13 % 47, .35 + (i % 3) * .16,
        l('M-7 0L-2 2M0 -2L4 -1M6 3H15', red, 1.25))) +
      skipper(31, 99, .21, paper, red) + skipper(90, 112, .37, gold, blue) +
      skipper(443, 132, .4, paper, red) + skipper(365, 141, .58, paper, blue) +
      skipper(210, 127, 1, paper, red) +
      p('M2 155L22 148L38 152L52 147L62 156ZM400 155L418 150L427 153L453 149L472 156Z', gold, 'none');
  }

  const plates = {
    drownedHour: [drownedHour, 'A bronze bell above a street of glowing underwater windows'],
    orchardWhale: [orchardWhale, 'A whale carrying pear trees on her back'],
    glassFleet: [glassFleet, 'An upside-down convoy sailing through the sky'],
    saltStag: [saltStag, 'A white stag crossing the moonlit bay on crystal steps'],
    blueWell: [blueWell, 'A gull beside a bronze treasury at the bottom of a whirlpool'],
    mothfall: [mothfall, 'Ivory silk moths gathering beside an unlit lighthouse'],
    noonEngine: [noonEngine, 'A clockwork sun rising from a great brass wheel'],
    inkTide: [inkTide, 'A seven-eyed creature offering a white quill to a ship at sunset'],
    spiceFleet: [spiceFleet, 'Scarlet crabs with lateen sails racing the incoming tide']
  };

  function picture(id, prefix) {
    const [paint, description] = Object.prototype.hasOwnProperty.call(plates, id)
      ? plates[id] : plates.drownedHour;
    const cuts = prefix + '-cuts';
    return `<svg viewBox="0 0 480 156" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${description}" stroke-linecap="round" stroke-linejoin="round">
      <defs><pattern id="${cuts}" width="5" height="5" patternUnits="userSpaceOnUse">
        <path d="M-1 1L1 -1M0 5L5 0M4 6L6 4" stroke="${ink}" stroke-width="1" opacity=".55"/>
      </pattern></defs>
      ${paint('url(#' + cuts + ')')}
    </svg>`;
  }

  window.SilkDiscoveries = { draw, picture };
})();

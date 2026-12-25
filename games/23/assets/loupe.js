/* Paired inspection plates for Port Alder. The host owns the guess and its result. */
(() => {
  'use strict';

  // Describe observations separately, so a reader can make the same comparison by ear.
  // The last entry is the centre and width of the enlargement in a 240 × 168 plate.
  const cards = {
    camera: [
      'The Gazette logged every camera. Compare the code on the plate with the ledger, including the letter at the end.',
      'Gazette ledger', 'Below a drawing of a camera, the entry reads 407 B.',
      'Camera plate', 'A worn brass strip between two screws is stamped 407 B.',
      [120, 87, 140]
    ],
    watch: [
      'A watch left the workshop with one case number inside both lids. Read all four digits.',
      'Front lid', 'The number beneath the little crown is 3186.',
      'Back lid', 'Between two leafy sprays the number reads 3186.',
      [120, 88, 132]
    ],
    tin: [
      'The biscuit maker used one printing plate for years. Check which way each S curls in SNAPS.',
      'Factory proof', 'The first S faces backwards. The last S faces forwards.',
      'Tin lid', 'The first S on the enamel band is reversed. The final S is upright.',
      [120, 87, 180]
    ],
    violin: [
      'Look behind the label. The old workshop used paper with a flower pressed into it. What shows through the curl?',
      'Workshop paper', 'A six-petalled flower sits in the fibres of an otherwise blank sheet.',
      'Label back', 'Ruled columns headed PORT ALDER contain 6.10 and 6.40.',
      [120, 85, 160]
    ],
    brooch: [
      'The jeweller’s plan calls for a spring under each wing. Count the coiled wires running out from the body.',
      'Locket plan', 'Two separate coiled wires reach from the body to the left and right wings.',
      'Wing mounts', 'One coiled wire hooks into each wing. A narrow hinge separates them.',
      [120, 86, 169]
    ],
    postcard: [
      'The soloist signed the visitors’ book after the concert. Compare how many letters fit inside the flourish on each signature.',
      'Visitors’ book', 'A large ink loop surrounds the last three letters of Vitti, leaving the V and first i outside.',
      'Postcard', 'The loop sweeps round both t strokes and the final i of Vitti.',
      [137, 83, 171]
    ],
    compass: [
      'The boatyard numbered both rings of the launch compass. Check the order of the punched digits.',
      'Outer ring', 'The numbers punched beside the anchor read 2, 6, 9.',
      'Inner ring', 'A row of small dents forms 2, 6, 9 beside a soldered joint.',
      [120, 85, 149]
    ],
    lantern: [
      'The pilots’ supplier used a little whale as its mark. Compare the tail and the two jets of spray on the wick wheel.',
      'Supplier’s mark', 'A whale faces left with a forked tail on the right. Two streams of water rise from its head.',
      'Wick wheel', 'The stamp shows a left-facing whale, two curved spouts and a forked tail.',
      [127, 83, 178]
    ],
    ship: [
      'The model maker used silk to lower a heavy sail. Trace the thread from the cork to see where it ends.',
      'Rigging plan', 'A thread from the cork passes through a low brass eye and climbs to the top of the hinged mast.',
      'Bottle neck', 'A pale thread leaves the cork, turns through a small deck ring and runs up to the masthead.',
      [109, 80, 188]
    ],
    typewriter: [
      'The Palace machine had one bent typebar. Compare its typing with a level sample and look for a letter that rides high.',
      'Standard type', 'The bottoms of all six letters in SQUEAK sit on the same ruled line.',
      'Test strip', 'The Q in SQUEAK sits half a letter above the S and U. The other five letters share a baseline.',
      [120, 84, 175]
    ],
    key: [
      'A locksmith copied the plaster fan above the stage, chips and all. Count from the left to locate the broken pleat.',
      'Stage plaster', 'Seven scalloped pleats spread from a round hub. The fourth has a deep nick in its top edge.',
      'Key bow', 'The fourth of seven brass pleats has a V-shaped notch at its tip.',
      [120, 54, 118]
    ],
    book: [
      'The wage packets were torn from the ledger. Would the two edges fit together with the pinholes at the same height?',
      'Wage packet', 'The right edge has a high narrow point and a lower square bite. A rust-ringed hole lies just above the bite.',
      'Ledger stub', 'The left edge has a high narrow recess and a lower square tab. A rust-ringed hole sits just above the tab.',
      [120, 85, 160]
    ],
    radio: [
      'The window set had an extra speaker socket. Use the station diagram to check the number and shape of the connections.',
      'Station diagram', 'Two small round sockets sit together. A wider socket with a square collar is on their right.',
      'Rear panel', 'To the right of two small round sockets is a larger opening inside a square metal collar.',
      [121, 86, 184]
    ],
    vase: [
      'Hand-painted birds have continuous outlines. Compare the ducks from beak to tail, watching for a join in the print.',
      'Painted china', 'Both ducks have unbroken outlines. Ripples run smoothly beneath them.',
      'Vase glaze', 'A vertical line cuts across both birds. The feathers and water lines jump up a step at the join.',
      [120, 85, 152]
    ],
    medal: [
      'Medals were struck on blank metal. Can you see any trace of a carousel token under the scratches?',
      'Carousel token', 'A prancing horse stands on a striped pole above the words ONE TURN.',
      'Medal back', 'Under diagonal scratches, a horse and a striped pole rise above the worn letters ONE TURN.',
      [120, 88, 157]
    ],
    projector: [
      'The Palace fitted a special film gate for long pauses. Follow the cooling pipe around the frame and count its bends.',
      'Fitter’s sketch', 'A U-shaped copper pipe makes two right-angle bends around the top of the film gate.',
      'Film gate', 'A pipe rises on the left, turns over the top of the opening and bends down the right side.',
      [120, 71, 158]
    ],
    ring: [
      'Compare the flat centre of the stone with the jeweller’s drawing. Trapped air in moulded glass leaves a round outline.',
      'Stone drawing', 'Straight cuts frame a clear central octagon. Fine diagonal reflections cross the flat face.',
      'Under the claws', 'A small circle with a bright crescent inside it hangs beneath the flat face, away from the straight edges.',
      [131, 81, 110]
    ],
    bear: [
      'The maker wove its emblem into the tag. Follow the threads across the crown and compare them with the mill sample.',
      'Mill sample', 'Threads step up and down in three peaks. A row of visible stitches runs below the crown.',
      'Bear’s tag', 'Individual threads make a crown with three stepped peaks and a stitched band below.',
      [120, 85, 136]
    ],
    organ: [
      'A repairer scratched his mark into the lid and every brass pipe. Check which point of the star leans over.',
      'Organ lid', 'The top point of a scratched five-pointed star bends sharply to the right.',
      'Shortest pipe', 'The upper point of the scratched star hooks to the right. There is a shallow dent below.',
      [120, 59, 132]
    ],
    horse: [
      'A one-piece carving should have continuous grain. Compare the repaired ear with a joint between two pieces of wood.',
      'Joined wood', 'At the join, curved vertical grain stops and horizontal grain begins.',
      'Ear and neck', 'Three long grain lines run from the ear across the repair and down the neck.',
      [119, 86, 142]
    ],
    punch: [
      'The west gate punch chipped a tip. Compare the hole in an old ticket with a fresh punch, point by point.',
      'West gate ticket', 'A five-pointed star has a short, flat-ended point on the upper right.',
      'Fresh punch', 'The star has five points. The upper right point is shorter than the rest and ends in a flat edge.',
      [120, 84, 172]
    ],
    viewer: [
      'The old prisms bend both views inwards. Compare the tops of the pier posts with their reflections below the lenses.',
      'Plain glass', 'In each window a vertical post lines up with its reflection below the glass.',
      'Viewer lenses', 'Above the lens rims the left post shifts right and the right post shifts left. The two tops are closer together.',
      [120, 84, 185]
    ],
    fan: [
      'Did the fan travel all the way from Japan? Compare the print under the gilding with the Port Alder pier tariff.',
      'Pier tariff', 'The list has ADULT 2d above CHILD 1d, each separated from the price by a dotted line.',
      'Fan lining', 'Two rows partly covered by gold paper read ADULT 2d and CHILD 1d with dots before the prices.',
      [120, 84, 171]
    ],
    bell: [
      'Only one bell was fixed to the night desk. Compare the two rivet holes with the photograph, using the centre screw as a guide.',
      'Hospital photo', 'One hole is above and left of the centre screw. Another is lower and farther to its right.',
      'Bell base', 'A pair of empty holes sits high on the left and low on the right, with the right one farther from the screw.',
      [120, 84, 159]
    ],
    swan: [
      'The silversmith punched even the scales hidden under the breast. Compare the mark there with one from the neck.',
      'Neck scale', 'In a small diamond, a crescent opens to the right towards a single dot.',
      'Hidden scale', 'The recessed diamond contains a right-facing crescent and one dot.',
      [120, 83, 118]
    ],
    glasses: [
      'Solid pearl shows layers along a chipped edge. Follow the swirls where the covering lifts from the eyepiece.',
      'Pearl edge', 'Several wavy layers follow one another around the chipped edge of the pearl.',
      'Eyepiece edge', 'The swirls stop at a single curling sheet. A dark metal surface and a rivet lie beneath it.',
      [121, 90, 146]
    ],
    drum: [
      'The toy catalogue shows an awkward knot above the printed drum. Follow the loose ends and count the loops.',
      'Shop catalogue', 'One wide loop sits left of the knot. A short end points up and the long end curls down to the right.',
      'Drum cord', 'A wide loop lies on the left, with one stub pointing up and a longer tail curling down on the right.',
      [120, 76, 194]
    ]
  };

  function move(key, state, action) {
    if (!Object.hasOwn(cards, key)) return;
    if (action === 'zoom') state.zoom = !state.zoom;
    if (action === 'notes') state.notes = !state.notes;
  }

  function render(key, state = {}) {
    if (!Object.hasOwn(cards, key)) return '';
    const [guide, reference, first, object, second, focus] = cards[key];
    const {zoom, notes} = state;
    const icon = d => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
    const glass = icon('M17 10a7 7 0 1 1-14 0a7 7 0 0 1 14 0Zm-2 5 6 6M7 10h6' + (zoom ? '' : 'M10 7v6'));
    const lines = icon('M3 4h18v16H3zM7 8h10M7 12h10M7 16h6');
    const caption = (name, description) => '<p><strong>' + name + '.</strong> ' + description + '</p>';
    const prose = '<div class="lp-notes">' + caption(reference, first) + caption(object, second) + '</div>';
    const prompt = '<p class="lp-guide">' + guide + '</p>';
    function view(find, name, description) {
      const [x, y, w] = focus;
      const frame = zoom ? [x - w / 2, y - w * .35, w, w * .7].join(' ') : '0 0 240 168';
      const alt = notes ? 'aria-hidden="true"' : 'role="img" aria-label="' + name + '. ' + description + '"';
      return '<div class="lp-view" ' + alt + '><div class="lp-lens"><svg viewBox="' + frame +
        '" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">' +
        illustrate(key, find) + '</svg></div><div class="lp-caption">' + name + '</div></div>';
    }
    return '<div class="lp-bench">' + prompt +
      '<div class="lp-mount' + (zoom ? ' lp-enlarged' : '') + '">' +
        view(false, reference, first) + view(true, object, second) + '</div>' +
      '<div class="lp-tools">' +
        '<button type="button" data-do="loupe:zoom">' + glass +
          (zoom ? 'Full view' : 'Enlarge') + '</button>' +
        '<button type="button" data-do="loupe:notes" aria-expanded="' + !!notes + '">' + lines +
          (notes ? 'Hide details' : 'Read details') + '</button>' +
      '</div>' + (notes ? prose : '') + '</div>';
  }

  const plates = {};

  const ink = '#30241e', light = '#fff3ce', teal = '#173f43', rust = '#963e29';
  const blue = '#244975', brown = '#714222', honey = '#d79542', gold = '#f3ce80';
  const finishes = {
    paper: 'fff5d5 f6e5bb e7c895 ca995f',
    vellum: 'f4ddb3 fff5d9 eed6a3 d6ab74',
    gilt: '794221 cb8536 f9ca64 ffe396 c58d40 915427 f2c574',
    brass: 'f7d888 d19849 f5c872 a66a2c 65331a',
    silver: '56665d adc0b6 fffbdb d4d8c1 a0ab9e 687a76 cdd0b2',
    bronze: 'efa554 b25f35 7d3d22 4e2920',
    walnut: 'cf7c3d 8e4322 692e1b 431f16',
    lime: 'ffe1a0 eeb66b d28748 9b532b',
    sea: '76b3aa 498782 275a60 164049 0f2c32',
    midnight: '52758b 254c65 142f48 0c2332',
    iron: '6e7368 3f4945 273031 171c20',
    satin: '246157 163d3e 10282d 0c1e25',
    crimson: 'e5774d b84128 872c20 542320',
    china: '87a29e dce4d0 fffde5 e2e5d0 9eb5b4',
    silk: 'fdf6cf d4e8d1 c6cec8 fceac7 b4cbba',
    sky: '90b8ba d2dfca ffe6ac',
    gum: 'a5cec0 73b69e 47928c 276363',
    sepia: 'f8eaca d1bb97 a68a6e 796958',
    leather: '8d5030 62301f 40241e 241c1b',
    fleece: 'ebbc66 c7823e 985630 62351e'
  };
  function illustrate(key, find) {
    const id = 'lp-' + key + (find ? '-b-' : '-a-');
    const used = new Set();
    const art = plates[key](find).replace(/url\(#lp-(\w+)\)/g, (_, name) => {
      used.add(name);
      return 'url(#' + id + name + ')';
    });
    const definitions = Array.from(used, name => {
      const [x, y] = ['gilt', 'silver', 'china'].includes(name) ? [1, .1] : [.38, 1];
      const stops = finishes[name].split(' ').map((hex, i, all) =>
        '<stop offset="' + i / (all.length - 1) + '" stop-color="#' + hex + '"/>').join('');
      return '<linearGradient id="' + id + name + '" x2="' + x + '" y2="' + y + '">' + stops + '</linearGradient>';
    }).join('');
    return '<defs>' + definitions + '</defs>' + art;
  }

  // The drawings share inks, materials and engraving tools, never a result flag.
  const paint = f => Object.hasOwn(finishes, f) ? 'url(#lp-' + f + ')' : f;
  const style = (f, s, w, a) => ' fill="' + paint(f) + '"' +
    (s ? ' stroke="' + paint(s) + '" stroke-width="' + w + '"' : '') +
    (a < 1 ? ' opacity="' + a + '"' : '') + '/>';
  const shape = (d, f, s = ink, w = 2, a = 1) => '<path d="' + d + '"' + style(f, s, w, a);
  const line = (d, s = ink, w = 1.8, a = 1) => shape(d, 'none', s, w, a);
  const oval = (x, y, rx, ry, f, s = ink, w = 2, a = 1) =>
    '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '"' + style(f, s, w, a);
  const disc = (x, y, r, ...style) => oval(x, y, r, r, ...style);
  const rect = (x, y, width, height, radius, f, s = ink, w = 2, a = 1) =>
    '<rect x="' + x + '" y="' + y + '" width="' + width + '" height="' + height + '" rx="' + radius + '"' + style(f, s, w, a);
  const group = (t, art) => '<g transform="' + t + '">' + art + '</g>';
  const at = (x, y, art, scale = 1) => group('translate(' + x + ' ' + y + ') scale(' + scale + ')', art);
  const turn = (angle, art, x = 120, y = 84) => group('rotate(' + angle + ' ' + x + ' ' + y + ')', art);
  const mirror = art => art + group('translate(240 0) scale(-1 1)', art);
  const repeat = (n, draw) => Array.from({length: n}, (_, i) => draw(i)).join('');
  const label = (x, y, size, str, colour = ink, spacing = 1, font = 'Georgia,serif') =>
    '<text text-anchor="middle" x="' + x + '" y="' + y + '" font-size="' + size + '" font-family="' +
    font + '" font-weight="bold" letter-spacing="' + spacing + '" fill="' + colour + '">' + str + '</text>';
  const base = f => rect(-2, -2, 244, 172, 0, f, null);
  const glint = (x, y, scale = 1) => at(x, y,
    shape('M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12Z', '#fffce1', null), scale);
  const screw = (x, y, r = 7) => disc(x, y + 1, r + 1.5, brown, null) +
    disc(x, y, r, 'silver', ink, 1.5) + line('M' + (x - r * .7) + ' ' + (y + r * .45) + 'l' + r * 1.4 + ' ' + (-r * .9), ink, 2);
  const ticks = (x, y, r, count, colour, length = 5) => repeat(count, i =>
    turn(360 * i / count, line('M' + x + ' ' + (y - r) + 'v' + length, colour, 1.6), x, y));
  const ruling = (start, step, count, col = '#8b7660') => repeat(count, i =>
    line('M-25 ' + (start + i * step) + 'h290', col, 1.25, .6));
  const paper = () => base('paper') + repeat(36, i =>
    line('M' + ((i * 43) % 232) + ' ' + ((i * 37) % 164) + 'l' + (3 + i % 11) + ' ' + ((i % 5) - 2), brown, .9, .18));
  const wood = (f = 'walnut') => base(f) + repeat(15, i => at(-8, i * 13 - 9,
    line('M0 0q25 9 58 2t62 1t62-1t86 0M16 5q20 6 46 2m99 5q50-10 72-4', i % 3 ? ink : light, 1.5, .28)));
  const scuffs = () => line('M18 45l13-6m-5 7 11-6M187 139l19-9m-8 9 12-6M36 129l6-2m-5 5 15-6M168 24l12-5m0 4 5-2', light, 1.6, .74);
  const cord = (d, colour = gold, width = 8) =>
    line(d, ink, width + 3) + line(d, colour, width) + line(d, light, width * .23, .95);

  plates.camera = find => {
    const serial = label(120, 101, 40, '407 B', find ? '#45281b' : '#263f50', 2);
    if (!find) return paper() + turn(-3, ruling(18, 38, 6) + line('M40-10v195M197-10v195', rust, 1.6, .75) +
      rect(94, 19, 52, 28, 4, 'none', teal) + rect(103, 14, 14, 6, 1, teal, null) +
      disc(121, 33, 11, 'none', teal) + disc(121, 33, 7, teal, null) + serial +
      label(120, 142, 13, 'PRESS', rust, 4) + line('M52 119h134', brown, 1));
    return base('leather') + repeat(7, i => at(i * 42 - 12, 0, shape('M0-3L17 171H43L21-3Z', 'leather') +
      line('M2-3l17 174', '#d08048', 2))) +
      turn(4, rect(7, 42, 226, 95, 10, 'iron') + rect(8, 39, 224, 93, 10, 'gilt') +
        rect(14, 45, 212, 81, 6, 'brass', brown, 1.3) + line('M19 48H220', light, 1.5) +
        mirror(screw(30, 86)) + label(120, 65, 14, 'GAZETTE', brown, 2) + serial +
        line('M67 111h106', brown, 1.7) + scuffs()) + glint(39, 34, .7);
  };

  plates.watch = find => {
    const wreath = mirror(line('M116 132Q70 131 55 95Q43 69 56 48', brown, 2) +
      repeat(6, i => turn(-i * 15, shape('M58 48q-2-12 9-17q0 11-9 17Zm0 0q-10-2-11-13q11 6 11 13Z', 'brass', brown, 1.3), 120, 80)));
    const crown = shape('M97 57L91 36L106 46L120 30L132 46L149 36L143 57Z', 'gilt', brown, 2.5) +
      line('M99 62h42', brown, 3) + disc(120, 48, 4, rust, brown, 1);
    return base('leather') + turn(find ? 5 : -5,
      disc(120, 89, 113, 'gilt') + disc(120, 86, 103, 'brass', brown) + ticks(120, 86, 100, 72, brown) +
      disc(120, 86, 92, 'gilt', brown) + disc(120, 86, 83, 'none', light, 1.4) +
      (find ? wreath : crown + line('M87 116q16 13 33 0q19 13 34 0M104 129h32', brown, 2.2)) +
      label(120, 101, 42, '3186', ink, 2) + line('M82 108h76', brown, 1.8) +
      line('M34 69Q46 12 103 2M200 119q-10 27-36 41', light, 3) + scuffs()) + glint(38, 45, .8);
  };

  plates.tin = find => {
    const colour = find ? light : teal;
    const lettering = group('translate(106 0) scale(-1 1)', label(53, 103, 47, 'S', colour, 0)) +
      label(120, 103, 46, 'NAP', colour, 1) + label(188, 103, 47, 'S', colour, 0);
    if (!find) return paper() + rect(17, 47, 206, 75, 4, 'none', rust, 1.5) +
      rect(22, 52, 196, 65, 2, 'none', teal, 1.2) + label(120, 32, 14, 'HARBOUR', teal, 3) + lettering +
      mirror(line('M10 40h21M17 33v18M10 129h21M17 120v18', rust, 1.5)) + label(120, 147, 12, 'GINGER', rust, 3);
    return base('midnight') + turn(-4, oval(120, 84, 150, 100, 'sea', gold, 3) +
      oval(120, 84, 136, 88, 'midnight', gold, 1.5) +
      label(120, 46, 17, 'GINGER', gold, 4) + line('M12 53q108 8 216 0M12 118q108-5 216 0', gold, 2.3) +
      lettering + mirror(line('M38 138q26-25 73-3q-29 12-44-2M67 133l-11 13M77 136l-6 10', gold, 2.2)) +
      shape('M120 124l8 11-8 11-8-11Z', gold, null) + scuffs()) + glint(203, 48);
  };

  plates.violin = find => {
    if (!find) return paper() + rect(15, 11, 210, 146, 2, 'none', brown, 1.5) +
      rect(20, 16, 200, 136, 2, 'none', brown, .85) + repeat(6, i => turn(60 * i,
        shape('M120 83C70 36 147 4 130 58Q127 70 120 83Z', '#fff3ce', '#936e42', 1.6, .8) +
        line('M120 68Q113 50 120 42', '#936e42', 1))) + disc(120, 84, 13, 'paper', brown);
    return wood() + turn(-5,
      shape('M12 8L230 10L225 123Q188 126 165 159H18Z', 'vellum') +
      line('M27 29H215M27 64H214M27 105H214M27 128H176M120 64v65M38 29v100M202 29v90', teal, 1.8) +
      label(120, 55, 17, 'PORT ALDER', teal, 1.7) + label(79, 94, 28, '6.10', ink, 0) + label(159, 94, 28, '6.40', ink, 0) +
      line('M16 16l7 136M29 135h90', brown, 1.4) +
      shape('M166 159Q186 117 225 123L186 105Q179 129 166 159Z', 'paper', brown) +
      line('M184 111q4 13 18 10', light, 2));
  };

  plates.brooch = find => {
    const wing = shape('M95 69Q56 16 6 22Q-5 47 16 74Q5 113 45 132Q65 145 100 104Z',
      find ? 'silver' : 'none', find ? ink : teal, 2.8) +
      shape('M88 71Q44 29 14 31Q15 54 28 68L64 80L29 90Q22 113 52 123L90 99Z',
        find ? 'sea' : 'none', find ? brown : teal) +
      line('M15 31L61 75M28 66L47 62M33 95L66 91L54 122M41 94L52 104',
        find ? gold : teal, 1.6) +
      disc(36, 54, 9, find ? 'gilt' : 'none', teal) + disc(36, 54, 4, find ? ink : teal, null);
    const coil = 'M45 85H56C60 85 60 69 67 69C76 69 68 101 62 101S59 69 76 69' +
      'C86 69 78 101 72 101S69 69 86 69C96 69 88 101 82 101S79 69 96 69Q100 69 100 85H111';
    return (find ? base('satin') : paper() + ruling(18, 19, 8, '#bda783')) +
      mirror(wing + disc(46, 85, 7, find ? 'gilt' : 'paper', ink) +
        (find ? cord(coil, '#acb9ae', 3.8) : line(coil, teal, 3.4))) +
      rect(109, 41, 22, 87, 10, find ? 'silver' : 'vellum', ink) +
      mirror(line('M120 43Q93 30 92 14Q96 6 101 14', find ? gold : teal, 3.4)) +
      repeat(3, i => rect(106, 57 + 20 * i, 28, 16, 5, find ? 'gilt' : 'paper', brown, 1.7)) +
      (find ? glint(35, 44, .7) + glint(194, 105, .6) : line('M18 146h204M120 132v20', teal, 1.4));
  };

  plates.postcard = find => {
    const pen = find ? '#233e58' : '#4d3021';
    const name = line('M27 67Q46 40 49 63L56 108Q59 95 85 46Q89 37 78 43M70 101Q79 94 87 76Q72 112 90 101L100 91' +
      'M100 92L123 51Q89 121 119 100L136 82M104 72L166 65M133 85L151 50Q118 126 158 93L170 74Q149 113 180 94', pen, 3.7) +
      disc(90, 62, 3.1, pen, null) + disc(174, 60, 3.1, pen, null) +
      line(find ? 'M180 94C246 38 114 6 99 71C78 165 236 126 211 71Q204 58 191 60' :
        'M180 94C232 56 154 11 113 48C71 86 119 150 193 111Q220 96 203 71', pen, 3.3) +
      line('M57 124Q120 113 186 133', pen, 1.6);
    const card = rect(180, -12, 44, 49, 1, 'sea', teal) + rect(186, -8, 32, 39, 2, 'none', light, 1.3) +
      label(202, 20, 19, '4', light) + repeat(3, i => line('M155 ' + (9 + i * 6) + 'q11-6 22 0t22 0t22 0t22 0', ink, 1.4, .75)) +
      line('M14 144h214M14 149h214', rust, 1.6);
    return paper() + (find ? card : ruling(10, 32, 6, '#657d85') + line('M16 0v168M22 0v168', rust, 1.4)) +
      turn(find ? -5 : 2, name);
  };

  plates.compass = find => {
    // Rows of individual punch marks, with the six and nine opposite one another.
    const marks = ['1111 0001 0001 1111 1000 1000 1111', '1111 1000 1000 1111 1001 1001 1111', '1111 1001 1001 1111 0001 0001 1111'];
    const serial = marks.map((digit, n) => digit.split(' ').map((row, y) => Array.from(row, (bit, x) => {
      if (bit === '0') return '';
      return at(75 + 36 * n + x * 6, 67 + y * 6, disc(0, 1, 2.7, light, null) + disc(0, 0, 2.5, ink, null));
    }).join('')).join('')).join('');
    const anchor = disc(40, 74, 4, 'none', ink, 2.6) + line('M40 78v23m-9-18h18M27 90q13 23 26 0M27 90l1 7m-1-7 7 3M53 90l-1 7m1-7-7 3', ink, 2.6);
    const join = shape('M188 45l8 13-4 9 10 10-7 14 9 11-2 17 10 7 12-6-10-12 5-15-9-13 3-14-12-19Z', 'silver', brown) +
      line('M195 49l8 16-2 11 7 12M205 102l4 15', light, 2);
    return base('midnight') + disc(120, 213, 201, 'vellum') + ticks(120, 213, 194, 108, teal, 18) +
      turn(find ? -5 : 4, shape('M-16 51Q120 21 256 51L253 144Q120 117-13 144Z', 'gilt', ink, 3) +
        line('M-10 57Q120 30 250 57M-10 137Q120 111 250 137', light, 2.1) +
        line('M-10 61Q120 34 250 61M-10 132Q120 106 250 132', brown, 1.5) +
        serial + (find ? join + screw(34, 86) : anchor + screw(202, 86)) + scuffs());
  };

  plates.lantern = find => {
    const mark = find ? '#42291b' : '#193d48';
    const whale = shape('M54 94Q54 66 88 66C123 65 139 106 166 81Q161 60 148 57Q173 49 180 69Q187 51 203 55Q200 79 181 86' +
      'Q155 130 102 122Q57 120 54 94Z', mark, null) +
      line('M55 96Q79 106 94 94M93 105Q112 95 126 115Q111 114 102 121', find ? gold : light, 3.1) +
      disc(79, 83, 4, find ? gold : light, null) +
      line('M91 58Q80 34 65 48M96 58Q104 28 121 41', mark, 5) +
      disc(60, 54, 3.6, mark, null) + disc(125, 48, 3.4, mark, null);
    return (find ? base('iron') + disc(122, 85, 105, 'bronze') + disc(120, 84, 101, 'gilt') +
      ticks(120, 84, 99, 60, ink, 10) + disc(120, 84, 86, 'brass', brown) +
      disc(120, 84, 81, 'none', light, 1.3) + scuffs() : paper() +
      oval(120, 84, 109, 71, 'none', teal, 2) + oval(120, 84, 104, 67, 'none', teal, 1.3)) +
      turn(find ? 7 : -2, whale + line('M83 132q8-6 16 0t16 0t16 0t16 0t16 0', mark, 2.4)) +
      (find ? glint(51, 35, .9) : '');
  };

  plates.ship = find => {
    const sail = shape('M143 31L198 106L144 99Z', find ? 'china' : 'vellum', ink, 2.3) +
      line('M149 63q12 4 9 16l17 12-9 3-16-9M149 70l8 9', blue, 2.6) +
      line('M137 28v86', ink, 7) + line('M136 30v80', honey, 2.6) + disc(137, 111, 6.5, 'brass') +
      shape('M137 29V13L167 20Z', rust, ink, 1.3);
    const thread = 'M24 89Q56 90 91 113L137 32';
    const bottle = base('gum') + shape('M-6 46H28Q65 47 88-5H244V173H87Q68 124 29 124H-6Z', 'sea', teal, 3) +
      line('M12 52h24Q72 48 90 5M33 118Q73 119 93 164', '#addec1', 3) +
      shape('M-5 54H31V89L-5 94Z', 'lime', ink) + rect(9, 41, 13, 87, 5, 'gum') +
      line('M14 48v38M80 34l14-17M85 38l7-9', light, 2.4);
    return (find ? bottle : paper() + line('M21 21H216V142H21Z M136 18v126M18 112h204', teal, 1.2, .5) +
      rect(-3, 53, 38, 35, 3, 'lime') + line('M-2 47h55M-2 123h46', teal, 3)) +
      shape('M65 111Q123 124 219 107L204 134Q132 146 83 136Z', find ? 'walnut' : 'paper', ink, 2.6) +
      line('M79 121Q131 135 209 117', find ? gold : brown, 2.6) + sail +
      disc(91, 112, 7, 'gilt', ink, 2.3) + disc(91, 112, 3.6, ink, null) +
      line(thread, find ? ink : rust, 5) + line(thread, find ? light : gold, 2.5) +
      disc(137, 30, 4, 'gilt', ink, 1.5) + (find ? glint(91, 111, .55) : '');
  };

  plates.typewriter = find => {
    const face = 'Courier New,monospace';
    const sample = Array.from('SQUEAK', (letter, i) => label(48 + i * 29, find && i === 1 ? 83 : 102, 43, letter, '#222933', 0, face)).join('');
    const roll = rect(-12, 132, 264, 44, 5, 'iron') + rect(-10, 151, 260, 15, 5, 'silver') +
      mirror(rect(12, 127, 28, 48, 3, 'iron') + screw(26, 144, 6));
    return paper() + turn(find ? -2 : 0, ruling(23, 40, 5, '#617f80') +
      label(120, 51, 18, 'TEST LINE', '#5f5a54', 2, face) + sample +
      line('M12 103H228', rust, 1.7)) + (find ? roll : line('M17 0v168M222 0v168', rust, 1.4));
  };

  plates.key = find => {
    const fan = repeat(7, i => turn((i - 3) * 17,
      shape(i === 3 ? 'M120 144L102 34Q106 24 113 24L120 41L130 24Q135 27 138 34Z' :
        'M120 144L102 34Q120 12 138 34Z', find ? 'gilt' : 'vellum', find ? ink : brown, 2.3) +
      line('M118 119L109 45M124 108L131 41', find ? light : '#c18e55', 2.2) +
      shape('M120 109L115 61L120 51L125 61Z', find ? 'brass' : 'paper', brown, 1.4), 120, 144));
    return (find ? base('satin') + rect(107, 125, 26, 62, 5, 'gilt') : base('crimson') +
      line('M0 148H240M0 156H240', gold, 3)) + fan +
      disc(120, 139, 23, find ? 'brass' : 'paper', ink) + disc(120, 139, 15, find ? 'sea' : 'vellum', brown) +
      disc(116, 134, 5, light, null) + (find ? glint(43, 74, .7) : '');
  };

  plates.book = find => {
    const edge = 'M0-5L-4 16L2 25L0 34L22 48L1 56L6 66L0 73L3 91L-14 91L-14 111L3 111L0 120L8 127L0 136L-4 150L0 175';
    const side = find ? 255 : -255;
    const tear = shape(edge + 'H' + side + 'V-5Z', find ? 'vellum' : 'paper', ink, 2.5) +
      at(find ? 2 : -2, 0, line(edge, light, 2.4));
    const hole = at(find ? 23 : -27, 79, disc(0, 0, 11, rust, null, 0, .45) +
      disc(0, 0, 6, 'leather', rust, 2.6) + disc(-9, 7, 2.5, rust, null) + disc(8, -8, 2, rust, null));
    return wood() + at(find ? 82 : 157, 0, tear + hole +
      (find ? at(49, 0, repeat(5, i => line('M0 ' + (30 + i * 30) + 'h125', blue, 1.3, .65)) +
        line('M15-2v174M20-2v174', rust, 1.2) +
        line('M29 52q9-18 17-11t8 3q7-10 14 2t20-4M32 81q6-19 10-11t12 2l6 8 19-4', blue, 1.8)) :
        rect(-147, 23, 99, 123, 3, 'none', brown) + label(-97, 63, 18, 'WAGES', rust, 1) +
        line('M-136 75h79M-136 122h79', brown, 1.5) + line('M-127 105q7-21 17-13t21 3t21 2', blue, 1.8)));
  };

  plates.radio = find => {
    const chassis = wood() + rect(5, 14, 230, 141, 9, 'iron', ink, 3) + rect(11, 20, 218, 129, 5, 'none', honey, 1.3) +
      mirror(screw(21, 31, 5) + screw(21, 137, 5)) + rect(57, 22, 115, 27, 3, 'paper', brown) +
      label(114, 41, 13, 'RADIO ALDER', ink, 1.5) + scuffs();
    const socket = (x, r) => disc(x, 87, r + 4, find ? 'gilt' : 'vellum', ink, 2.5) +
      disc(x, 87, r, find ? 'leather' : 'none', ink) + disc(x, 87, r * .53, '#171f22', null) +
      line('M' + (x - r / 2) + ' 81q3-5 8-5', find ? light : teal, 1.4);
    return (find ? chassis : paper() + line('M49 32V140M101 32V140M178 26V145M13 87H224', teal, 1.1, .6) +
      rect(17, 47, 205, 79, 5, 'none', teal, 1.8)) + socket(50, 16) + socket(102, 16) +
      rect(145, 54, 66, 66, 5, find ? 'silver' : 'paper', ink, 2.5) + socket(178, 23) +
      screw(151, 60, 3) + screw(205, 114, 3) +
      line('M39 133h22M91 133h22M163 133h30', find ? light : brown, 2.3);
  };

  plates.vase = find => {
    const duck = shape('M120 32Q102 27 88 34L85 18C87-5 50-7 50 16Q46 25 64 26C72 47 81 59 120 58',
      '#e2e8d8', blue, 3) +
      shape('M120 34Q102 24 83 40Q99 54 120 51', blue, null) +
      shape('M49 15L28 21L50 24Q56 19 49 15ZM53 11Q69-2 82 14L74 18Q68 10 54 19Z', blue, null) +
      disc(63, 13, 2.8, light, blue, 1) + line('M95 38q12 8 25 7M102 35q10 6 18 5', light, 1.8) +
      line('M60 63q12-4 24 0t36 0M87 68h33', blue, 2) +
      at(0, find ? -8 : 0, shape('M120 32Q149 29 165 38L192 26Q184 57 120 58', '#e2e8d8', blue, 3) +
        shape('M120 34Q148 40 170 29Q155 51 120 51Z', blue, null) +
        line('M120 45q21 0 34-7M120 40h21', light, 1.8) +
        line('M120 63q12-4 24 0t36 0M120 68h44', blue, 2));
    return base('china') + mirror(line('M16-9Q29 68 15 181M21-9Q34 68 20 181', blue, 2.3) +
      line('M36-1Q33 41 47 39M41 78q-12-11 0-22q10 11 0 22Z', blue, 2)) +
      at(0, 9, duck) + at(14, 86, duck, .88) +
      (find ? line('M120-5V172', blue, 2.1, .9) + line('M123-5V172', light, 1.7) : '') +
      line('M0 158h240M0 162h240', blue, 2);
  };

  plates.medal = find => {
    const dark = find ? '#67401c' : '#462c1c';
    const horse = line('M119 18v91', dark, 9) + repeat(9, i => line('M115 ' + (19 + i * 10) + 'l8 6', gold, 3)) +
      shape('M81 63Q81 51 73 46L75 28L86 35L94 28Q110 36 113 55Q134 64 148 53Q167 44 175 66' +
        'Q188 68 191 53Q208 80 178 79L164 73L170 88L186 99L181 104L156 94L144 80Q125 91 103 80L92 91L69 81L58 94L51 89L62 70L88 73L92 60L75 67L58 60L66 48L78 43Z', dark, ink, 1.7) +
      disc(81, 47, 2.4, light, null) + line('M92 42Q106 51 100 61M109 60q5 24 29 14l7-15M118 63l3 9 10-1 5-9M61 56l10 6M151 64q10-10 15 2', gold, 2.8) +
      label(120, 132, 21, 'ONE TURN', dark, 1);
    const filing = repeat(23, i => line('M' + (21 + (i * 43) % 147) + ' ' + (65 + (i * 17) % 84) +
      'l' + (21 + i % 23) + ' ' + (-12 - i % 14), i % 3 ? light : brown, i % 4 === 0 ? 2.5 : 1.3, .64));
    return base(find ? 'midnight' : 'walnut') + turn(find ? -7 : 3,
      disc(120, 84, 105, find ? 'brass' : 'bronze') + disc(120, 84, 99, 'gilt', brown) +
      ticks(120, 84, 97, 63, brown, 4) + disc(120, 84, 90, find ? 'brass' : 'gilt', brown) +
      disc(120, 84, 86, 'none', light, 1.3) + horse + (find ? filing : line('M84 142h72', brown, 1.8))) +
      glint(35, 40, .78);
  };

  plates.projector = find => {
    const gate = rect(70, 13, 100, 146, 3, find ? 'iron' : 'vellum', ink) +
      rect(82, 16, 76, 140, 0, find ? 'leather' : 'paper') +
      mirror(repeat(7, i => rect(85, 23 + i * 19, 7, 11, 1, find ? light : 'none', ink, 1.2))) +
      rect(95, 55, 50, 64, 3, find ? 'midnight' : 'paper', ink) +
      line('M102 67h36M102 109h36M104 85h31M109 92h23', find ? gold : brown, 2.5);
    const pipe = 'M55 139V43Q55 29 69 29H171Q185 29 185 43V139';
    return (find ? base('iron') + rect(17, 7, 206, 154, 9, 'silver', ink, 3) +
      rect(23, 14, 194, 139, 4, 'iron') + mirror(screw(33, 25) + screw(33, 143)) :
      paper() + ruling(17, 17, 9, '#ac987e') + line('M24 7v154M216 7v154M8 84h224', teal, 1.4, .55)) +
      gate + cord(pipe, find ? '#c06432' : rust, 13) +
      mirror(rect(42, 123, 26, 17, 3, find ? 'gilt' : 'paper', ink) +
        rect(44, 75, 22, 16, 2, find ? 'brass' : 'paper', ink) + line('M48 80h14M49 129h12', light, 1.7)) +
      (find ? glint(58, 34, .6) : '');
  };

  plates.ring = find => {
    const stone = shape('M77 10H163L203 49V119L163 158H77L37 119V49Z', find ? 'sea' : 'silk', teal, 3) +
      shape('M77 10H163L151 38H89ZM37 49L69 61V107L37 119ZM203 49L171 61V107L203 119ZM77 158H163L151 130H89Z',
        find ? '#83c3b4' : '#e1e9d8', teal, 1.5) +
      mirror(line('M77 10L89 38L69 61ZM77 158L89 130L69 107ZM39 49L77 43M39 119L77 126', teal, 1.5)) +
      shape('M89 38H151L171 61V107L151 130H89L69 107V61Z', find ? 'gum' : 'silk', teal, 2.2) +
      shape('M73 87V63L92 42H126ZM75 105V96L138 42H148Z', '#fffce7', null, 0, .5) +
      line('M82 15H160L195 49M43 57v47M95 43h23M92 127h54', light, 2.4);
    const bubble = disc(137, 85, 14, '#b9e8d7', '#154656', 2.5) +
      disc(139, 87, 11, '#367472', null) + line('M126 85q2-9 12-10', '#fffbe6', 3) +
      disc(144, 90, 2.4, light, null);
    const claws = mirror(shape('M45 15L71 39Q79 52 65 55L29 37ZM28 133L64 111Q79 112 74 126L48 152Z', 'gilt', ink, 2.5) +
      line('M42 25l23 20M40 134l25-16', light, 2.2));
    return (find ? base('satin') + rect(24, 6, 192, 156, 42, 'brass', ink, 3) :
      paper() + line('M15 84H225M120 0V168M30 33l20 24M191 114l22 24', teal, 1, .6)) +
      stone + (find ? claws + bubble + glint(65, 38) + glint(173, 122, .65) : '');
  };

  plates.bear = find => {
    const crown = shape('M76 104V57H85V66H94V75H103V65H111V48H129V65H137V75H146V66H155V57H164V104Z', teal, null) +
      repeat(9, i => line('M' + (80 + i * 10) + ' 81v19', '#82b8a2', 1.8, .75)) +
      repeat(10, i => line('M' + (78 + i * 9) + ' 112h5', teal, 4)) +
      line('M80 61V98M120 53v25M160 61v37', '#9ec5ac', 1.6);
    const fur = base('fleece') + repeat(80, i => at((i * 31) % 247, (i * 67) % 175,
      line('M-3-7q13 5 1 17M3-6q10 10-2 19', i % 2 ? '#f5cb80' : brown, 2, .75)));
    const tag = rect(32, 19, 176, 134, 5, 'leather') + rect(32, 16, 176, 134, 4, 'vellum') +
      rect(42, 26, 156, 114, 0, 'none', rust, 3) + rect(48, 32, 144, 102, 0, 'none', rust, 1.6) +
      mirror(repeat(7, i => line('M38 ' + (27 + i * 17) + 'v8', brown, 2.5))) +
      crown + repeat(22, i => line('M38 ' + (23 + i * 5.7) + 'h164', i % 2 ? light : brown, 1, .3)) +
      repeat(25, i => line('M' + (46 + i * 6) + ' 20v125', brown, 1, .14));
    return (find ? fur : wood('walnut')) + turn(find ? 7 : -2, tag) +
      (find ? line('M14 18q42 14 29 38M180 155q24-46 48-36M200 141q-2-26 20-40', '#eebb6f', 3.6) : '');
  };

  plates.organ = find => {
    const scratch = 'M66 64L106 67L116 43L142 23L135 68L173 70L142 92L153 131L118 106L84 128L97 91Z';
    const pipe = base('leather') + mirror(rect(-21, -5, 65, 181, 8, 'gilt', ink, 3) +
      line('M23-4v178M29 9v49', light, 2.4)) + rect(48, -9, 144, 188, 12, 'gilt', ink, 3) +
      line('M54 0v173M184 0v173', brown, 2.5) + line('M68 0v166', light, 3.1, .7) +
      oval(123, 145, 22, 6, brown, null, 0, .72) + line('M102 146q19 11 43-1', light, 2.4) + scuffs();
    return (find ? pipe : wood() + mirror(rect(-7, 0, 34, 168, 0, 'brass') +
      screw(13, 34, 6) + screw(13, 132, 6))) + turn(find ? 5 : -5,
      at(1, 2, line(scratch, light, 4.2)) + line(scratch, find ? '#502d1e' : '#2c1e19', 4.2) +
      line('M69 68l24 2M90 128l22-15M117 47l17-16', find ? brown : gold, 1.2));
  };

  plates.horse = find => {
    const grain = repeat(3, i => at(29 * i, 0,
      line('M56-10C75 17 102 23 84 68C66 118 105 121 72 182', '#743721', 4) +
      line('M51-9C67 20 97 25 79 66C60 118 101 120 66 183', light, 1.7)));
    const paint = shape('M0 0H43Q82 22 56 50L60 66L41 70L51 94Q29 105 43 138L28 169H0Z', 'crimson') +
      shape('M151 0H240V168H158L181 148Q157 119 177 98Q157 78 173 62L164 50L173 37Z', 'gilt') +
      line('M24 8Q46 20 31 51T16 110M194 0Q180 36 196 62T190 121T198 173M210 8Q195 48 215 87T214 160', gold, 3) +
      line('M210-1Q192 46 212 84T209 166', brown, 2.4);
    const join = 'M-2 82L58 81L79 87L118 80L145 87L185 80L245 83';
    if (!find) return base('lime') + grain + shape(join + 'V171H-2Z', 'lime', null) +
      repeat(6, i => at(0, 95 + i * 14, line('M-8 1q39-8 81 1t99 0t94 1', brown, 3.2) +
        line('M-8 6q39-8 81 1t99 0t94 1', light, 1.2))) + line(join, ink, 3.3);
    return base('lime') + at(0, 3, line(join, light, 4)) + line(join, brown, 2.7) + grain + paint + scuffs();
  };

  plates.punch = find => {
    const cut = 'M120 28L135 67L158 68L162 78L144 92L154 135L120 111L84 135L96 92L61 65L105 67Z';
    const ticket = rect(-22, 10, 284, 149, 6, find ? '#f1b3a5' : 'paper', ink, 2.5) +
      rect(32, 20, 176, 129, 4, 'none', rust, 2.6) + rect(37, 25, 166, 119, 2, 'none', rust, 1) +
      mirror(repeat(13, i => line('M23 ' + (14 + i * 11) + 'v5', ink, 2)) +
        disc(49, 85, 4, rust, null) + disc(49, 39, 3, rust, null) + disc(49, 131, 3, rust, null)) +
      at(0, 3, shape(cut, light, null)) + shape(cut, 'satin', ink, 2.8);
    return base('satin') + turn(find ? 6 : -4, ticket) +
      (find ? shape('M215 17L245 9V125L225 120L213 81Z', 'gilt', ink) + screw(229, 48, 8) :
        line('M36 138l5-8M192 29l13 9M199 38l4 4', brown, 1.5));
  };

  plates.viewer = find => {
    const post = rect(-7, 37, 14, 67, 1, 'walnut', ink, 2.2) + rect(-10, 34, 20, 10, 3, 'crimson') +
      line('M-3 49v49', gold, 1.8) + line('M-7 54H7M-7 65H7', light, 5);
    const view = rect(11, 13, 104, 139, 34, 'gilt', ink, 3) + rect(17, 18, 92, 130, 30, 'sky', ink, 2.5) +
      shape('M18 84Q39 76 63 84T108 83V118Q107 147 80 147H47Q18 145 18 118Z', 'sea', null) +
      line('M23 91h19m37-3h24M24 118h21M78 127h18M42 135h22', light, 2) +
      line('M27 58q8-11 14-1q6-10 14-4M83 56q4-6 8 0q5-6 10-1', teal, 1.5) +
      at(find ? 79 : 57, 0, post) +
      shape('M50 104H64L63 112L67 116L61 120L64 128H50L52 120L47 117L52 113Z', '#532e1c', ink, 1.8) +
      line('M51 111h11M53 119h9', light, 2) +
      line('M18 104H108', ink, 5) + line('M18 102H108', gold, 2) +
      line('M24 54Q26 26 54 25M99 117q0 17-17 22', light, 2.5);
    return (find ? wood() : base('satin')) + mirror(view) + rect(109, 65, 22, 38, 6, 'gilt') + screw(120, 84);
  };

  plates.fan = find => {
    const priceList = rect(17, 16, 206, 136, 3, 'vellum', brown, 2) +
      rect(23, 22, 194, 124, 1, 'none', teal, 1.8) + label(120, 45, 16, 'PIER', rust, 4) +
      line('M41 52h158M41 122h158M64 133h112', teal, 1.4) +
      label(84, 80, 21, 'ADULT', teal, 1) + label(84, 111, 21, 'CHILD', teal, 1) +
      label(178, 80, 26, '2d', ink, 1) + label(178, 111, 26, '1d', ink, 1) +
      repeat(4, i => disc(133 + i * 6, 78, 1.5, brown, null) + disc(133 + i * 6, 109, 1.5, brown, null));
    const lining = shape('M-5-5H244V72L201 62L176 45L145 51L116 39L90 48L42 31L30 101L-5 119Z', 'gilt', brown, 2) +
      shape('M-5 103L33 89L56 119L139 130L192 119L244 85V174H-5Z', 'brass', brown, 2) +
      repeat(6, i => turn(-40 + i * 16, line('M120 189V-53', '#794420', 2, .4) +
        line('M123 189V-53', light, 2, .45), 120, 189)) +
      line('M32 29Q56 25 86 43M61 124l67 9M200 119l28-18', light, 2.5) +
      shape('M170 125L189 118L218 99Q191 138 170 125Z', 'paper', brown, 1.5);
    return (find ? wood() : paper()) + turn(find ? -3 : 0, priceList + (find ? lining : ''));
  };

  plates.bell = find => {
    const hole = (x, y) => disc(x, y, 13, find ? 'brass' : 'sepia', brown, 1.8) +
      disc(x, y, 9.5, '#251e1a', ink, 1.6) + line('M' + (x - 8) + ' ' + (y + 7) + 'q8 8 16 0', light, 1.9);
    const bell = base('satin') + oval(120, 89, 113, 90, 'bronze') + oval(120, 84, 111, 85, 'gilt', ink, 3) +
      oval(120, 84, 101, 75, 'brass', brown, 2.2) + oval(120, 84, 95, 69, 'none', light, 1.4) +
      line('M22 51Q41 13 99 5M207 126q-11 16-40 24', light, 2.5) + scuffs();
    const photo = base('paper') + rect(9, 8, 222, 152, 1, 'sepia', brown, 2) +
      repeat(13, i => line('M10 ' + (13 + i * 11) + 'q40 5 102 2t118-1', '#5a4739', 1.3, .45)) +
      oval(120, 84, 99, 67, 'none', brown, 2.5) + oval(120, 84, 96, 64, 'none', light, 1.3);
    return (find ? bell : photo) + hole(78, 58) + hole(179, 105) +
      disc(120, 84, 18, find ? 'gilt' : 'sepia', brown) + screw(120, 84, 12) +
      (find ? glint(39, 38, .6) : line('M21 27l11-8m159 127 26-21m-5 10 5-4', light, 1.3));
  };

  plates.swan = find => {
    const scale = shape('M-61-32Q-50 47 0 59Q50 47 61-32Q0-60-61-32Z', 'silver', '#33372f', 2.7) +
      line('M-56-26Q-46 43 0 53Q42 43 56-26', light, 2.5) +
      line('M-48-18Q-39 33 0 46Q39 33 48-18', '#526057', 1.4);
    const stamp = shape('M120 47L158 83L120 119L82 83Z', '#c4c6af', '#303c3c', 3) +
      line('M87 83l33 31 33-31', light, 2.5) +
      shape('M124 62C97 61 96 105 124 103C109 95 109 71 124 62Z', '#263c40', null) +
      disc(133, 83, 5, '#263c40', null);
    return base('iron') + turn(find ? -7 : 6,
      repeat(3, i => at(i * 109 + 11, 141, scale)) +
      repeat(3, i => at(i * 108 + 12, 88, scale)) + at(120, 81, scale) +
      at(61, 13, scale) + at(179, 13, scale) + stamp +
      (find ? shape('M0 0H240V40Q154 3 19 77Z', 'silver', ink, 2.8) +
        line('M13 57Q141 1 232 33', light, 3) : '')) +
      glint(find ? 183 : 49, 64, .75);
  };

  plates.glasses = find => {
    const pearl = base('silk') + repeat(8, i => at(-18 + i * 37, 15 + i % 2 * 24,
      line('M-6 64C-41 11 2-23 23 14S4 65-3 43Q-6 27 9 31Q19 37 10 43', '#648e85', 3.2, .82) +
      line('M-13 59C-44 10 2-36 29 9S1 74-8 43', light, 3.1)));
    const metal = shape('M-7 73Q44 94 82 75Q130 48 167 72Q190 84 247 61V178H-7Z', 'iron', ink, 2.6) +
      line('M26 117l52-18M147 146l58-19M190 115l38-11M92 124l27-7M107 125l16-5', '#b9c9b8', 1.7, .65) +
      disc(164, 111, 16, '#202621', ink, 1.5) + disc(162, 108, 13, 'silver', ink, 2) +
      line('M153 104q8-10 16-3', light, 2) +
      shape('M66 81Q116 26 173 73Q135 64 126 103Q101 76 66 81Z', 'vellum', brown, 2) +
      line('M75 77Q116 52 126 96M133 85q9-15 26-15', light, 2.5);
    const layers = repeat(6, i => at(0, i * 14,
      shape('M-9 68Q30 100 79 72T167 73T249 61V104Q211 126 164 112T76 109T-9 103Z',
        i % 2 ? 'silk' : 'china', '#4b6962', 2.3) +
      line('M-9 72Q30 104 79 76T167 77T249 65', light, 2.4)));
    return pearl + (find ? metal : layers) + (find ? rect(3, -9, 19, 186, 4, 'gilt') + glint(14, 35, .8) : '');
  };

  plates.drum = find => {
    const knot = 'M9 10L97 75C76 24 22 42 46 72C62 91 89 86 110 75Q136 67 125 35L120 20' +
      'M220 8L138 61Q102 74 119 89C136 106 199 73 183 122Q179 130 171 133';
    const print = rect(49, 86, 142, 65, 5, 'vellum', brown, 2.5) +
      rect(56, 92, 128, 52, 4, 'none', rust, 1.4) + oval(120, 114, 39, 14, 'crimson', ink, 1.6) +
      shape('M81 114Q120 129 159 114V131Q120 145 81 131Z', 'crimson', ink, 1.8) +
      oval(120, 112, 39, 8, 'paper', ink, 1.6) +
      line('M86 118l8 13 9-10 8 14 9-13 9 13 8-14 9 10 8-13', light, 2) +
      line('M97 97l43 16m4-15-40 15', brown, 2.5);
    const shell = base('crimson') + repeat(5, i => at(i * 59 - 26, 0,
      shape('M-6-4H24L-7 177H-37Z', 'vellum', brown, 1.5))) +
      rect(-6, -7, 252, 22, 0, 'gilt') + rect(-4, 153, 249, 21, 0, 'gilt');
    return (find ? shell : paper() + ruling(17, 24, 6, '#b48f63') + line('M16 7h207v153H16Z', brown, 1.8)) +
      print + cord(knot, find ? '#dbc38d' : '#b6814b', 10) +
      turn(-22, rect(93, 53, 42, 37, 13, find ? 'brass' : 'paper', ink, 2.5) +
        repeat(3, i => rect(95 + i * 13, 55, 12, 33, 6, 'vellum', brown, 1.6)), 114, 72) +
      line('M117 15l4 4 3-6M166 135l7-1-2 6', ink, 2.4);
  };

  window.AuctionLoupe = {render, move};
})();

/* Port Alder • the conservation bench. The host owns the dialog and the save. */
(() => {
  'use strict';

  // A treatment is a name and a bench note. Only the index goes in the save.
  const jobs = {
    lantern: {
      spot: [117, 98], pick: 1,
      clue: 'A loose tin sleeve rattles around the chimney. Four narrow streaks of soot and one broad streak show where its shutters used to sit.',
      tools: [
        ['Polish the glass', 'The streaks tell us how the slots were set. Keep them until we have the pattern back.'],
        ['Set the shutters', 'The old fruit tin shapes the flashes. Adjust the widths to match the soot marks.'],
        ['Remove the sleeve', 'Without the little sleeve the lamp would shine steadily and lose its signal.']
      ],
      work: adjust('shutters', '10100', '00001', ['narrow', 'wide'],
        'Select a shutter to change its width. Send four little flashes and a big one, reading left to right.'),
      summary: 'The fruit tin shows four narrow flashes and one wide one.'
    },
    fan: {
      spot: [105, 61], pick: 0,
      clue: 'Several paper pleats have been folded the wrong way. The last crane catches its beak every time the guards close.',
      tools: [
        ['Bone folder', 'The smooth edge will ease the paper back along its existing creases.'],
        ['Steam iron', 'Steam would soften the glue holding the gilded paper to the ribs.'],
        ['Trim the leaf', 'The edge still fits the guards. Trimming it would cost the crane its fishing line.']
      ],
      work: adjust('pleats', '11011', '10101', ['valley', 'ridge'],
        'Select a fold to reverse it. Alternate ridges (∧) and valleys (∨), with a ridge at each end.'),
      summary: 'The fan folds neatly again, right down to the last crane.'
    },
    organ: {
      spot: [94, 93], pick: 2,
      clue: 'The crank runs freely, but two brass pipes have jumped in their sockets. A scored line once ran straight across their mouths.',
      tools: [
        ['Oil the crank', 'The crank is already turning smoothly. More oil can’t seat a loose pipe.'],
        ['Shorten the pipes', 'Cutting them would change the tune. Even the shortest pipe still has its original star.'],
        ['Seat the pipes', 'The pipe mouths should meet the old score line without changing the length of any pipe.']
      ],
      work: adjust('pipes', '01010', '00000', ['seated', 'raised'],
        'Press the raised pipes into their sockets. All five dark mouths should meet the dotted line.'),
      summary: 'The pipes sit snugly in their sockets, with the old tune intact.'
    },
    swan: {
      spot: [119, 160], pick: 2,
      clue: 'The clockwork ticks, but the swan rocks on the table. Daylight shows under two of the little wheels.',
      tools: [
        ['Wind it harder', 'The spring is already driving the axle. Extra tension won’t level the wheels.'],
        ['Flatten the scales', 'The overlapping scales let the neck bend. The wobble comes from underneath.'],
        ['Seat the axles', 'Each axle slides into a little notch that sets the wheel down on the table.']
      ],
      work: adjust('wheels', '1001', '0000', ['touching', 'raised'],
        'Press the wheels that hang in the air until all four touch the rail.'),
      summary: 'All four wheels sit level and the swan can glide again.'
    },
    ring: {
      spot: [119, 60], pick: 0,
      clue: 'A stone rattles in its velvet box. Four gold claws have worked loose, and the band is perfectly round.',
      tools: [
        ['Claw pusher', 'Even pressure on opposite claws will centre the stone in its original setting.'],
        ['Polishing wheel', 'A wheel could catch the loose claws and send the stone across the room.'],
        ['Glue the stone', 'Glue would cloud the facets. The gold setting can hold the stone on its own.']
      ],
      work: claws(),
      summary: 'The gold claws cradle the stone evenly and the rattle is gone.'
    },
    horse: {
      spot: [57, 27], pick: 1,
      clue: 'A flake of gold from Buttercup’s ear has caught in the mane. Its little forked tip still fits the bare wood.',
      tools: [
        ['Strip the paint', 'That would remove the worn gold from the rest of the ear as well.'],
        ['Lay back the flake', 'A fine brush can return the original flake to its own outline.'],
        ['Sand the ear', 'Sanding would round away the carved edge where the gold belongs.']
      ],
      work: place('gilt', 2, 1, 'Slide the gold flake onto the pale fork in the paint. Let the little branches meet.'),
      summary: 'The loose gold lies flat on Buttercup’s ear again.'
    },
    glasses: {
      spot: [62, 86], pick: 2,
      clue: 'A corner of the pearly covering has lifted. A trail of tiny swirls runs off the loose corner and onto the barrel.',
      tools: [
        ['Hot steam', 'Damp heat is what loosened the corner in the first place.'],
        ['Buff the swirls', 'The pattern sits right at the surface. Buffing it would erase our guide.'],
        ['Padded press', 'Gentle pressure can hold the lifted corner flush while the old pattern lines up.']
      ],
      work: place('pearl', -1, 2, 'Set the loose corner back on the barrel. Join the swirls across the dark gap.'),
      summary: 'The pearly corner lies smooth and the swirls meet again.'
    },
    watch: {
      spot: [88, 30], pick: 0,
      clue: 'A gold link has twisted open beside the winding crown. The chain is whole, but the watch slips off it.',
      tools: [
        ['Smooth pliers', 'Smooth jaws can hold a soft link without leaving tooth marks in the gold.'],
        ['File the ends', 'Both ends are still there. Removing gold would leave a permanent gap.'],
        ['Soldering iron', 'There’s a photograph just inside the lid. We can close this link cold.']
      ],
      work: operate('Keep the link still while you slip the watch bow through the gap. Then twist the ends flush.', chain, [
        ['Slip on bow', 2, 'The free link turns with the bow. Grip the link first.'],
        ['Grip link', 0],
        ['Twist shut', 3, 'The chain would close without the watch. Slip the bow onto the open link first.']
      ]),
      summary: 'The gold link closes neatly around the watch bow.'
    },
    tin: {
      spot: [120, 94], pick: 1,
      clue: 'The painted lid refuses to budge. There’s a dent at each end of the rim and a note underneath. “Two taps and a scrape.”',
      tools: [
        ['Pry with a knife', 'A steel blade would turn a little dent into a permanent crease.'],
        ['Padded spoon', 'The round back can tap either tight spot through a cloth without scratching the paint.'],
        ['Scrub the lid', 'Scouring would take the silver roof off the pier. The lid is catching at the rim.']
      ],
      work: operate('Try the kitchen trick. Tap each tight spot once, then slide the rim free.', lid, [
        ['Tap left', 0],
        ['Slide rim', 5, 'Hear the scrape? The lid still catches. Both dents need a tap.'],
        ['Tap right', 0]
      ]),
      summary: 'The lid slides free with two taps and a scrape.'
    },
    brooch: {
      spot: [92, 83], pick: 2,
      clue: 'The left wing still trembles. Beneath it the pin misses the open catch by the width of a hair.',
      tools: [
        ['Stiffen the wing', 'The tiny spring makes the moth breathe. It needs to move freely.'],
        ['Shorten the pin', 'A shorter point would be even less likely to reach the catch.'],
        ['Guide the pin', 'A light touch will guide the pin into the catch without bending the spring.']
      ],
      work: operate('Lift the left wing to reach the catch, seat the pin and let the wing settle.', catchPlate, [
        ['Seat pin', 4, 'The wing covers the catch. Lift it before moving the pin.'],
        ['Lower wing', 5, 'The pin belongs inside the catch before you let the wing down.'],
        ['Lift wing', 0]
      ]),
      summary: 'The pin sits safely in the catch and the silver wings still tremble.'
    },
    ship: {
      spot: [46, 99], pick: 1,
      clue: 'The china sail is bowed against the deck. A taut silk thread runs from its top and disappears beneath the cork.',
      tools: [
        ['Shake the bottle', 'The little sail is porcelain. A knock against the glass could chip it.'],
        ['Free the silk', 'The silk pulls the mast down. Giving it slack will let the sail rise.'],
        ['Cut the thread', 'That rigging is the only way to lower the sail through the narrow neck.']
      ],
      work: operate('The cork pinches the line. Ease it out, give the sail some slack and seal the bottle again.', cutter, [
        ['Ease cork', 0],
        ['Reseal', 5, 'The thread is still tight. Give the sail room to rise before you seal it.'],
        ['Feed silk', 1, 'The line is trapped under the cork. Ease it out a little.']
      ]),
      summary: 'A little slack in the silk lets the porcelain sail stand proud.'
    },
    punch: {
      spot: [42, 63], pick: 0,
      clue: 'A pink scrap clogs the star in the punch. All the old tickets have the same short point.',
      tools: [
        ['Soft tweezers', 'A light grip can lift the trapped paper without reshaping the die.'],
        ['File a new point', 'The short point is on every old ticket. It’s the mark of this particular gate.'],
        ['Oil the jaws', 'Oil would stain the zero tickets and turn the trapped scrap into pulp.']
      ],
      work: operate('Release the jaws, lift the jammed paper and try the punch on a scrap ticket.', ticket, [
        ['Lift star', 4, 'The jaws are gripping the paper. Open them before you lift it.'],
        ['Test scrap', 5, 'Another ticket would jam too. First clear the pink paper.'],
        ['Open jaws', 0]
      ]),
      summary: 'The gate punch cuts a clean little star with one short point.'
    },
    bell: {
      spot: [125, 125], pick: 2,
      clue: 'The desk bell rings on and on. A folded wool stocking has slipped away from the little lever inside the dome.',
      tools: [
        ['Tighten button', 'The button comes straight back up. Look for something soft to stop the brass vibrating.'],
        ['Shorten striker', 'That might silence the bell altogether. The ward still needs its call for tea.'],
        ['Refit the wool', 'The stocking takes the place of a worn damper. Against the rim it will shorten the ring.']
      ],
      work: operate('Raise the dome, tuck the soft fold against the brass, then seat the dome on its base.', damper, [
        ['Seat dome', 6, 'The bell will ring on until the wool touches the inside edge.'],
        ['Raise dome', 0],
        ['Tuck wool', 2, 'There’s no room for the stocking yet. Lift the dome to reach the lever.']
      ]),
      summary: 'The old stocking softens the end of each ring again.'
    },
    bear: {
      spot: [73, 38], pick: 2,
      clue: 'A loop of thread sticks out of the usher’s worn ear. The mohair parts just enough to see the wood wool inside.',
      tools: [
        ['Comb the fur', 'The pile would look tidier for a minute, but the stuffing could still escape.'],
        ['Glue the ear', 'Glue would stiffen the old mohair right where small hands hold on tight.'],
        ['Needle and thread', 'Use the old holes to close the seam without making the thin cloth any weaker.']
      ],
      work: lace('ear', 'btb', 'Pick the stitch holes from left to right. Cross the split each time, starting below the knot.'),
      summary: 'Three little stitches keep the stuffing in the usher’s ear.'
    },
    book: {
      spot: [57, 123], pick: 0,
      clue: 'The ledger has dried out, but one section of names has pulled loose. Bits of linen still cling to the sewing holes.',
      tools: [
        ['Linen thread', 'The old holes can carry a new length of linen. The pages will still turn.'],
        ['Iron the pages', 'Heat would stress the damp-stained paper and do nothing for the broken binding.'],
        ['Steel staples', 'The book has enough rust dots already. A staple would pierce the wage slips.']
      ],
      work: lace('binding', 'tbt', 'Follow the linen through the old holes from left to right. Go above the first band, below the next, then above.'),
      summary: 'Fresh linen secures the loose section without covering a single name.'
    },
    key: {
      spot: [180, 70], pick: 1,
      clue: 'The brass is sound. A strand is working free of the tassel’s woven collar, right beside the bald patch.',
      tools: [
        ['Metal polish', 'Polish will stain the loose threads. The trouble is all in the tassel.'],
        ['Blunt bodkin', 'A rounded needle will tuck the silk back through the loops without splitting it.'],
        ['Trim the strand', 'That tail is just long enough to secure the collar. Cutting it would let the fringe fall out.']
      ],
      work: lace('tassel', 'bbt', 'Tuck the strand from the left into the two lower loops, then out through the top loop at the right.'),
      summary: 'The old silk is tucked snugly back into the tassel’s collar.'
    },
    medal: {
      spot: [117, 59], pick: 0,
      clue: 'School tie silk has slipped off one end of the pin bar. The gold lettering is still sharp.',
      tools: [
        ['Silk thread', 'A few light stitches can hold the bar along the old fold.'],
        ['Metal punch', 'Punching another hole would cut through the old weave. The pin bar still fits.'],
        ['Abrasive pad', 'That would wear down the letters without reattaching the ribbon.']
      ],
      work: lace('ribbon', 'btt', 'Work from the knot on the right. Take the thread under the bar once, then over it twice.', true),
      summary: 'The little medal hangs straight from its striped ribbon.'
    },
    typewriter: {
      spot: [120, 75], pick: 1,
      clue: 'Each key leaves a dent but no ink. The ribbon is still black at the spool and hangs loose under the fork.',
      tools: [
        ['Bend the Q', 'The Q has always sat high. Even the straight letters have gone pale.'],
        ['Rethread ribbon', 'The fork lifts the inked ribbon to meet each letter. Follow the guides across the carriage.'],
        ['Oil the keys', 'The keys already strike the paper. Oil near the ribbon would only smudge the type.']
      ],
      work: lace('spool', 'btb', 'Choose the guides from left to right. Feed the ribbon under the first wheel, over the fork and under the last wheel.'),
      summary: 'The ribbon prints a full line of ink with the Q still a little high.'
    },
    drum: {
      spot: [112, 115], pick: 2,
      clue: 'One snare cord has come loose at the rim. The marching tune dotted on the skin is still easy to read.',
      tools: [
        ['New drumskin', 'We would lose the tune. The old skin is whole and only needs its tension back.'],
        ['Shorten a stick', 'The mismatched sticks are part of the set. They can’t pull the rim tight.'],
        ['Lacing hook', 'Catch the slack cord and use the existing eyes to bring both rims back under tension.']
      ],
      work: lace('snare', 'tbt', 'Pick the eyes from right to left. Start on the upper rim and change rims after each pull.', true),
      summary: 'The cord pulls evenly on both rims again, ready for the long rest.'
    },
    camera: {
      spot: [88, 98], pick: 1,
      clue: 'A dot of daylight comes through a fold in the bellows. We need something lightproof that folds as easily as the leather.',
      tools: [
        ['Lens tissue', 'That would lift the thumbprint, but light is getting in behind the lens.'],
        ['Black silk', 'A tiny square of black silk will flex with the fold and keep the light out.'],
        ['Brass shim', 'The edge of a stiff shim would cut the next fold as the camera closed.']
      ],
      work: place('silk', -2, 1, 'Slide the silk over the little sun. Match its edges to the dashed square.'),
      summary: 'A patch of black silk keeps daylight out of the bellows.'
    },
    violin: {
      spot: [122, 64], pick: 2,
      clue: 'The other three strings ring true. The A string has slipped just a little flat, and the bridge is standing straight.',
      tools: [
        ['Bow rosin', 'Rosin helps the bow grip. The string would still play flat.'],
        ['Move the bridge', 'That would change the playing length of all four strings. Only the A needs attention.'],
        ['Fine tuner', 'A small change in tension is all this string needs.']
      ],
      work: tune(433, 440, 1, ' Hz', 'Turn the fine tuner until the A string matches the 440 Hz tuning fork.'),
      summary: 'The A string sings in tune with the fork again.'
    },
    postcard: {
      spot: [70, 126], pick: 0,
      clue: 'A tear is creeping in from the edge. The ink runs when wet. The little punched star nearby belongs there.',
      tools: [
        ['Mending tissue', 'A thin paper hinge on the back can bridge the split without touching the writing.'],
        ['Clear tape', 'The adhesive would yellow and leave a sticky line across the card.'],
        ['Steam', 'Moisture would carry the ink straight into the torn fibres.']
      ],
      work: place('tissue', 1, -2, 'Line up the tissue with the dashed strip on the back. Leave the fare punch open.'),
      summary: 'A tissue hinge holds the tear together and leaves the punched star clear.'
    },
    compass: {
      spot: [161, 106], pick: 2,
      clue: 'The needle settles north, but the sighting ring has slipped. A tiny bed scratched into the brass marks 062°.',
      tools: [
        ['Polish the rim', 'Polishing might take the little headboard off the only bearing we have.'],
        ['Magnetise needle', 'The needle already knows north. The loose sight is the part to adjust.'],
        ['Set the sight', 'The sighting ring turns independently of the compass needle.']
      ],
      work: tune(69, 62, 1, '°', 'Bring the sight back to the scratched headboard at 062°.'),
      summary: 'The sight lines up with the little brass bed at 062°.'
    },
    radio: {
      spot: [166, 80], pick: 1,
      clue: 'The dial cord slipped. The set is tuned to Radio Alder, but its red pointer has wandered off the station mark.',
      tools: [
        ['Patch the cloth', 'The thumb hollow is only in the grille. It has no bearing on the dial.'],
        ['Reset the cord', 'Moving the pointer on its cord lets us keep the station tuned in.'],
        ['Turn the volume', 'Louder music would leave the pointer just as far astray.']
      ],
      work: tune(750, 810, 10, ' kHz', 'Slide the pointer along the cord to the little ship at 810 kHz.'),
      summary: 'The dial points to Radio Alder again.'
    },
    vase: {
      spot: [111, 27], pick: 0,
      clue: 'One triangular plaster fill has come loose at the rim. It fits the gap exactly, down to a fleck of blue on its edge.',
      tools: [
        ['Refit the plaster', 'That old repair is part of the vase’s story. Its edges still fit.'],
        ['Paint a new bird', 'New paint would hide the broken outline and still leave a gap in the rim.'],
        ['Grind the edges', 'A file would remove the little chips that tell us where the plaster belongs.']
      ],
      work: place('fill', -1, -2, 'Fit the old plaster triangle into the dark notch between the blue leaves.'),
      summary: 'The old plaster sits flush with the blue and white rim again.'
    },
    projector: {
      spot: [198, 122], pick: 1,
      clue: 'The little picture is sharp, but it lands halfway off the card in Box Two. A shaving mirror steers this beam.',
      tools: [
        ['Focus the lens', 'A sharp edge means the lens is already in focus. Look where the beam is pointing.'],
        ['Tilt the mirror', 'A tiny tilt steers the words back onto the card without disturbing the film.'],
        ['Trim the film', 'Cutting the leader would lose the Box Two label and leave the beam where it is.']
      ],
      work: place('beam', 2, -1, 'Aim the caption inside the four corners of the card. The high Q is in the film.'),
      summary: 'The mirror puts every letter back on the card, high Q and all.'
    },
    viewer: {
      spot: [145, 51], pick: 2,
      clue: 'From the lighthouse you can see two bandstand roofs, one higher than the other. The right picture has slipped in its wooden cradle.',
      tools: [
        ['Polish the prisms', 'Both roofs are sharp. Polishing the glass would do nothing for the crooked card.'],
        ['Crop the view', 'The missing edge would make the two prints even harder to line up.'],
        ['Shift the slide', 'Both views need the same horizon. Move the loose print by its edges.']
      ],
      work: place('print', -2, -1, 'Move the red view onto the dark one until there’s just one bandstand.'),
      summary: 'The two views share a horizon and the bandstand comes into focus.'
    }
  };

  const owns = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  const within = (value, min, max, fallback) =>
    Number.isInteger(value) && value >= min && value <= max ? value : fallback;
  const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
  const button = (action, label, cls = 'cv-control', attrs = '') =>
    `<button type="button" class="${cls}" data-do="repair:${action}" ${attrs}>${label}</button>`;
  const svg = body => `<svg viewBox="0 0 240 120" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
  const group = (x, y, body) => `<g transform="translate(${x} ${y})">${body}</g>`;
  const line = (d, stroke = '#30241d', width = 1.5, fill = 'none') =>
    `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}"/>`;
  const dot = (x, y, r, fill, stroke = 'none', w = 1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const rect = (x, y, w, h, fill, r = 2, stroke = 'none') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" stroke="${stroke}"/>`;
  const type = (x, y, text, size, colour = '#39261f') =>
    `<text x="${x}" y="${y}" text-anchor="middle" fill="${colour}" font-family="Georgia,serif" font-weight="bold" font-size="${size}">${text}</text>`;
  const gold = '#edb75c', pale = '#fff2c7', red = '#a93d2c', ink = '#30241d', blue = '#244f69';
  const flash = (x, y) => group(x, y, line('M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12Z', pale, 1, pale));

  // Each operation supplies the same three things: its view, its actions and a hint.
  // Distances are in whole notches so no pointer precision or timing is required.
  function place(part, startX, startY, instruction) {
    const moves = {left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1]};
    const position = s => [within(s.x, -2, 2, startX), within(s.y, -2, 2, startY)];
    const axis = (v, a, b) => v ? Math.abs(v) + ' ' + (v < 0 ? a : b) : '';
    return {
      instruction,
      view(s) {
        const [x, y] = position(s);
        const info = [axis(x, 'left', 'right'), axis(y, 'above', 'below')].filter(Boolean).join(' · ');
        const controls = ['left', 'up', 'down', 'right'].map((dir, i) => {
          const [dx, dy] = moves[dir];
          const limit = Math.abs(x + dx) > 2 || Math.abs(y + dy) > 2;
          const arrow = `<span aria-hidden="true">${'←↑↓→'[i]}</span>`;
          return button(dir, arrow + dir, 'cv-control cv-arrow', limit ? 'disabled' : '');
        }).join('');
        return {drawing: fitting(part, x * 19, y * 14), controls, info: info && 'Offset from target · ' + info};
      },
      hint(s) {
        const [x, y] = position(s);
        return 'Move ' + [axis(-x, 'left', 'right'), axis(-y, 'up', 'down')].filter(Boolean).join(', then ') + '.';
      },
      move(s, action) {
        if (!owns(moves, action)) return;
        const [x, y] = position(s), [dx, dy] = moves[action];
        if (Math.abs(x + dx) > 2 || Math.abs(y + dy) > 2) return;
        s.x = x + dx;
        s.y = y + dy;
        return s.x === 0 && s.y === 0;
      }
    };
  }

  function fitting(part, dx, dy) {
    const fixed = !dx && !dy;
    const target = (shape, colour) => fixed ? '' : `<path d="${shape}" stroke="${colour}" stroke-width="1.8" stroke-dasharray="4 3" fill="none"/>`;
    const float = body => group(dx, dy, `<g opacity="${fixed ? 1 : .86}">${body}</g>`);
    switch (part) {
      case 'gilt': {
        const chip = 'M96 45L108 35L118 53L131 35L145 47L130 63L135 82L111 85L112 65Z';
        return line('M9 99Q39 83 57 20Q119 0 193 30Q207 75 231 99Q132 122 9 99Z', ink, 2, '#c2893f') +
          line('M23 95Q66 65 64 28Q119 9 186 36Q199 75 217 95Q159 102 23 95Z', '#7a452a', 2, '#eeb553') +
          line('M47 89Q72 74 75 38Q96 17 166 32M66 91Q78 75 84 54M156 48Q182 61 188 85', pale, 2) +
          line(chip, ink, 2.4, '#fae5b7') + float(line(chip, '#704328', 1.4, '#f4c968') +
            line('M102 45l16 17 19-17M118 62l4 15', pale, 2.4));
      }
      case 'pearl':
        return rect(19, 9, 202, 102, '#e0dbc7', 14, ink) + rect(18, 8, 15, 104, gold, 6, ink) +
          rect(207, 8, 15, 104, gold, 6, ink) +
          repeat(4, i => line('M34 ' + (18 + 24 * i) + 'q26 26 54 0t56 0t62 0', '#9eb6af', 5)) +
          repeat(4, i => line('M34 ' + (15 + 24 * i) + 'q26 26 54 0t56 0t62 0', '#fff8d9', 2)) +
          line('M94 36H146V84Z', ink, 1.6, '#2b3437') +
          float(line('M94 36H146V84Z', '#796656', 1, '#e7e2ce') +
            line('M94 37Q120 20 144 42M118 58Q135 56 144 66', '#9eb6af', 4) +
            line('M95 35Q120 19 144 40M118 56Q135 54 144 64', '#fff8d9', 1.5));
      case 'silk':
        return rect(12, 9, 216, 102, '#351e20', 6, '#160f15') +
          repeat(8, i => group(18 + i * 26, 12, line('M0 0H19L25 96H5Z', '#24151c', 2, '#64342a') +
            line('M1 1L6 95M4 3L6 45', '#d48555', 1.4) + line('M15 5L20 93', '#3e2220', 5))) +
          target('M101 41H139V79H101Z', gold) +
          (fixed ? '' : dot(120, 60, 14, '#ffc75155') + flash(120, 60) + dot(120, 60, 3, '#fff')) +
          float(rect(103, 43, 34, 34, '#181b24', 2, '#f3bd82') +
            repeat(6, i => line('M106 ' + (46 + i * 5) + 'l27 2', '#4b4142', .9)));
      case 'tissue':
        return rect(15, 11, 210, 98, '#f7e3b7', 3, '#6d4931') + rect(20, 16, 200, 88, 'none', 0, '#bb9558') +
          type(65, 34, 'POST', 14) + type(175, 34, 'CARD', 14) +
          line('M29 52q5-10 9 0t9-1q18-20 1 4t10-3q11-9 5 1l14-4M33 63q28 1 39-2M155 51h51m-51 14h51m-51 14h51', blue, 1.25) +
          line('M64 74l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1Z', '#826543', 1, '#20453f') +
          line('M120 11l-3 19 8 11-11 12 7 11-5 10 5 11', fixed ? '#ba946f' : ink, fixed ? 1 : 2.8) +
          target('M100 31H140V89H100Z', red) +
          float(rect(102, 33, 36, 54, '#fff9dcdd', 1, '#a2794b') +
            repeat(5, i => line('M' + (105 + i * 7) + ' 36l1 46', '#e8d2a8', 1)));
      case 'fill':
        return line('M10 40H93L120 85 147 40H230L224 102Q120 115 16 102Z', '#635443', 1.6, '#f9f1d7') +
          line('M11 45H95M145 45H229M12 50H98M142 50H228M16 96Q120 108 224 96', blue, 3) +
          repeat(2, i => `<g transform="translate(${i * 240} 0) scale(${i ? -1 : 1} 1)">` +
            line('M22 86Q49 59 93 76Q73 80 66 66Q85 57 93 76M50 72Q24 77 30 57Q45 57 50 72', blue, 2, '#5883a1') +
            line('M51 88q-11-14 3-10t9 11', blue, 2.5) + '</g>') +
          target('M92 39H148L120 86Z', gold) +
          float(line('M93 40H147L120 85Z', '#9d7958', 1.4, '#e3d2ad') + line('M95 45h8M141 45h3', blue, 3) +
            line('M103 52l14 23M114 57l8 13', pale, 2));
      case 'beam':
        return rect(7, 9, 226, 102, '#14282b', 5) + rect(46, 34, 148, 52, '#bcac83', 1, ink) +
          line('M41 47V29H60M180 29H199V47M41 73V91H60M199 73V91H180', gold, 2) +
          float(rect(48, 36, 144, 48, pale, 1) + type(120, 54, '[ HER NEW SHOES', 13) +
            type(120, 71, 'S<tspan dy="-6">Q</tspan><tspan dy="6">UEAK. ]</tspan>', 14));
      case 'print': {
        const bandstand = colour => line('M68 85H172M87 85V52H153V85M80 52L120 32L160 52ZM120 32V18L136 23L120 27M102 53V84M138 53V84M86 73H154M93 85V96M147 85V96', colour, 2.5);
        return rect(10, 9, 220, 102, '#efdfb2', 4, '#522f23') +
          line('M11 86Q45 66 89 83T229 82V109H11Z', '#638a8c', 1, '#94b7ac') +
          dot(62, 37, 13, '#d08b53') + line('M39 95h21m18 6h38m40-8h39m-20 8h32', pale, 1.7) +
          bandstand(blue) + (fixed ? line('M120 18L136 23L120 27Z', red, 2, red) : float(bandstand(red)));
      }
    }
  }

  // The six eyelets are real buttons over the drawing. The SVG records each
  // completed length of thread even after the host saves and recreates the slip.
  function lace(material, rows, instruction, fromRight = false) {
    const column = i => fromRight ? 2 - i : i;
    const hole = i => column(i) * 2 + (rows[i] === 'b' ? 1 : 0);
    const x = n => (fromRight ? 44 : 68) + Math.floor(n / 2) * 64;
    const y = n => n % 2 ? 88 : 32;
    const name = n => (n % 2 ? 'lower ' : 'upper ') + ['left', 'middle', 'right'][Math.floor(n / 2)];
    const hint = s => 'Use the ' + name(hole(s.count || 0)) + ' hole next.';
    return {
      instruction, hint,
      view(s) {
        const n = within(s.count, 0, 3, 0), ribbon = material === 'spool';
        const start = fromRight ? 218 : 22, height = y(hole(0)) === 88 ? 32 : 88;
        const path = 'M' + start + ' ' + height + repeat(n, i => 'L' + x(hole(i)) + ' ' + y(hole(i)));
        const drawing = backing(material, n) +
          repeat(6, i => dot(x(i), y(i), 8, gold, ink, 1.5) + dot(x(i), y(i), 5, '#352522')) +
          dot(start, height, 9, ribbon ? ink : gold, ink, 1.5) + dot(start, height, 3, pale) +
          line(path, ink, ribbon ? 13 : 6) + line(path, ribbon ? red : pale, ribbon ? 6 : 3.5) +
          repeat(n, i => dot(x(hole(i)), y(hole(i)), 4, pale, ink)) +
          (n ? '' : line('M' + start + ' ' + height + (fromRight ? 'q-9-24-20-12' : 'q8 20 21 9'), pale, 3.5));
        const targets = repeat(6, i => {
          if (column(Math.floor(i / 2)) < n) return '';
          const attrs = `aria-label="Use ${name(i)} hole" style="left:${x(i) / 2.4}%;top:${y(i) / 1.2}%"`;
          return button('eye' + i, '<span aria-hidden="true"></span>', 'cv-eye', attrs);
        });
        const feedback = s.miss == null ? '' : column(Math.floor(s.miss / 2)) === n ?
          'That side would leave a loose loop. ' + hint(s) : 'That skips a fastening. ' + hint(s);
        return {drawing, targets, feedback, info: n + ' of 3 fastened · Work from the ' + (fromRight ? 'right' : 'left') + '.'};
      },
      move(s, action) {
        if (!/^eye[0-5]$/.test(action)) return;
        const i = Number(action.slice(-1)), n = within(s.count, 0, 3, 0);
        delete s.hint;
        if (i !== hole(n)) {
          s.miss = i;
          return;
        }
        delete s.miss;
        s.count = n + 1;
        return s.count === 3;
      }
    };
  }

  function backing(material, n) {
    switch (material) {
      case 'ear':
        return rect(6, 8, 228, 104, '#c48541', 35, ink) + rect(14, 14, 212, 92, '#9d592f', 32, '#facc80') +
          repeat(10, i => group(32 + 19 * i, 19, line('M0 5l5-4m-1 8 6-5M4 78l6-5m1 9 4-6', '#e7ad62', 2))) +
          line('M17 60q21-4 42 0t42 0t42 0t42 0t36 0', '#4b241e', 2.2) +
          repeat(3 - n, i => group(46 + 64 * (n + i), 60,
            line('M-28 1Q-9-19 6-11L28 0Q15 12 3 11Z', '#45271f', 2, '#673b24') +
            line('M-20 1q8-11 13-1t10-2q3-10 8 2t9-1', '#f3cd81', 3)));
      case 'binding':
        return rect(7, 9, 226, 102, '#693425', 7, ink) + rect(12, 14, 216, 92, 'none', 6, '#d99956') +
          line('M16 19H224M16 101H224', '#d99956') +
          repeat(3, i => group(68 + i * 64, 60, rect(-18, -50, 36, 100, '#8e4b2f', 4, ink) +
            line('M-14-46v92M14-46v92M-10-46v92M10-46v92', gold, 1.2) +
            line('M-7 0L0-10 7 0 0 10Z', gold, 1.2))) +
          line('M19 60H219', '#371e1e', 4) + line('M19 60H' + (22 + n * 64), '#cea575', 2);
      case 'tassel':
        return repeat(25, i => group(25 + i * 8, 0,
          line('M0 12Q-9 68 3 110', i % 2 ? '#7a3828' : '#be652e', 8) +
          line('M-2 12Q-11 68 1 109', i % 2 ? '#d89843' : '#f6bf66', 1.8))) +
          rect(13, 19, 214, 82, '#662f24', 12, ink) +
          repeat(9, i => line('M18 ' + (26 + i * 8) + 'q103 5 204 0', i % 2 ? gold : '#c16b2b', 5));
      case 'ribbon':
        return rect(8, 10, 224, 100, '#172d48', 3, ink) +
          repeat(4, i => line('M' + (14 + 53 * i) + ' 108l48-96', '#ba5d34', 13)) +
          repeat(14, i => line('M10 ' + (14 + 7 * i) + 'h220', '#fff3d021', 1)) +
          line('M23 60H214', ink, 12) + line('M23 60H214', '#b48f58', 9) + line('M23 58H214', pale, 2);
      case 'spool':
        return rect(8, 10, 224, 100, '#1a3134', 9, ink) + rect(12, 14, 216, 92, 'none', 6, '#639287') +
          [68, 196].map(cx => dot(cx, 60, 25, '#adab93', ink, 2) + dot(cx, 60, 19, '#41453f', ink) +
            dot(cx, 60, 8, gold, ink) + line('M' + (cx - 4) + ' 63l8-6', ink, 2)).join('') +
          line('M115 39V71H149V39M132 71V96', ink, 12) + line('M115 39V71H149V39M132 71V96', gold, 7);
      case 'snare':
        return rect(12, 13, 216, 94, pale, 2, ink) +
          repeat(5, i => group(12 + i * 43, 0, line('M0 21L21 99L43 21Z', red, 1, red))) +
          [11, 94].map(h => rect(7, h, 226, 15, '#804023', 4, ink) + line('M10 ' + (h + 4) + 'h219', gold, 3)).join('');
    }
  }

  // Each tool on the tray has a bit. Its mask lists the parts that need to
  // move first, so either dent in the biscuit tin can be loosened first.
  function operate(instruction, draw, parts) {
    const done = (s, i) => !!(s.parts & (1 << i));
    const ready = (s, mask) => (s.parts & mask) === mask;
    return {
      instruction,
      hint(s) {
        const next = parts.find(([, mask], i) => !done(s, i) && ready(s, mask));
        return next ? 'Try “' + next[0] + '” next.' : '';
      },
      view(s) {
        const controls = parts.map(([label], i) => button('part' + i, (done(s, i) ? '✓ ' : '') + label,
          'cv-control cv-part', done(s, i) ? 'disabled' : '')).join('');
        const drawing = draw(...parts.map((_, i) => done(s, i)));
        return {drawing, controls, feedback: parts[s.miss]?.[2], info: parts.filter((_, i) => done(s, i)).length + ' of 3 in place'};
      },
      move(s, action) {
        const i = parts.findIndex((_, id) => action === 'part' + id);
        if (i < 0 || done(s, i)) return;
        delete s.hint;
        if (!ready(s, parts[i][1])) {
          s.miss = i;
          return;
        }
        delete s.miss;
        s.parts = (s.parts || 0) | (1 << i);
        return s.parts === (1 << parts.length) - 1;
      }
    };
  }

  function chain(joined, gripped, closed) {
    const metal = d => line(d, ink, 12) + line(d, '#b5752d', 9) + line(d, '#ffdc80', 5);
    return metal('M13 44h45a14 14 0 0 1 0 28H14a14 14 0 0 1 0-28Z') +
      metal('M55 56Q48 34 76 27H103Q133 27 131 55Q130 69 121 76') +
      metal(closed ? 'M55 56Q55 85 85 85H103Q113 85 121 76' : 'M55 56Q55 85 85 85H95') +
      group(joined ? -42 : 0, 0,
        rect(194, 44, 38, 31, gold, 5, ink) + repeat(6, i => line('M' + (199 + i * 5) + ' 47v25', '#865026', 2)) +
        metal('M198 58C187 11 151 23 151 57S187 103 198 65') +
        line('M156 48q8-14 16-11', pale, 2)) +
      (gripped && !closed ? line('M74 2L83 31H94L91 2M90 118L94 78H83L75 118', ink, 2, '#c2c7af') : '') +
      (closed ? flash(122, 76) : '');
  }

  function lid(left, open, right) {
    const dent = (x, loose) => group(x, 0, loose ?
      line('M-16 51H16', pale, 2) + line('M-6 34l5 5 10-12', pale, 3) :
      line('M-18 50q13 1 16 13l7-1q4-11 13-12', '#361e18', 2, '#a4713c') +
      line('M0 24V41m-6-6 6 6 6-6', pale, 2.5));
    return rect(19, 51, 202, 59, blue, 6, ink) + rect(26, 58, 188, 46, 'none', 3, gold) +
      type(120, 92, 'GINGER SNAPS', 17, pale) + (open ? rect(21, 49, 198, 15, '#1d1b19', 6, ink) : '') +
      group(open ? 12 : 0, open ? -14 : 0,
        rect(15, 20, 210, 35, '#3c6583', 10, ink) + rect(13, 46, 214, 10, gold, 4, ink) +
        line('M18 48H221M27 23H211', pale, 1.6) + dent(58, left) + dent(182, right));
  }

  function catchPlate(seated, lowered, lifted) {
    return rect(23, 40, 196, 60, '#a8b8af', 29, ink) + rect(29, 46, 182, 48, '#32625c', 24, gold) +
      dot(186, 72, 13, gold, ink, 2) + dot(186, 72, 7, '#83532e', ink) +
      line(seated ? 'M185 72H44' : 'M185 72L43 91', ink, 7) +
      line(seated ? 'M185 71H45' : 'M185 71L44 90', '#fff8db', 3.8) +
      line('M57 83H47Q32 82 37 67Q41 58 54 62', ink, 11) +
      line('M57 83H47Q32 82 37 67Q41 58 54 62', gold, 7) +
      `<g transform="translate(0 ${lifted && !lowered ? -43 : 0})">` +
      line('M116 66C68 12 11 40 14 64Q20 99 116 66Z', ink, 2, '#2b7975') +
      line('M111 65Q52 32 21 55M111 65Q56 74 28 54M111 65Q60 92 25 72', gold, 2) +
      dot(49, 59, 12, gold, ink, 1.4) + dot(49, 59, 8, '#b44b2c', ink, 1.2) + dot(47, 56, 3, pale) +
      '</g>' + (lowered ? flash(35, 44) : '');
  }

  function cutter(raised, sealed, fed) {
    return line('M46 45H75Q87 44 100 19Q104 10 126 10H208Q229 10 229 32V88Q229 109 208 109H126Q104 109 96 96Q83 77 74 77H46Z', '#182f2b', 2.5, '#a6c1ac') +
      line('M95 92Q109 83 126 91T162 91T199 91T227 91Q226 107 207 107H120Q104 107 95 92', blue, 1, blue) +
      line('M100 78H210L194 94H119Z', ink, 2, '#84402a') + line('M112 83h89', gold, 2) +
      line(fed ? 'M44 69Q86 91 145 21' : 'M25 67L91 62', '#654337', 1.6) +
      `<g transform="rotate(${fed ? 0 : -73} 145 78)">` +
      line('M145 77V21', ink, 3) + line('M147 24L196 73H147Z', ink, 1.5, pale) +
      line('M148 47q11-4 18 7l9 1-9 4q-5 9-18 7', blue, 1, blue) + dot(161, 52, 1.5, pale) + '</g>' +
      group(raised && !sealed ? -27 : 0, 0, rect(30, 48, 34, 26, '#b77741', 4, ink) +
        line('M35 55l5-3m3 13 4-2m4-8h4m-2 14 4-2', '#673e25', 2)) +
      rect(43, 42, 8, 39, '#397a68', 3, ink) + line('M107 21Q112 15 126 15H196M53 49H77', pale, 2.4);
  }

  function ticket(clear, tested, open) {
    const star = (x, y, colour) => group(x, y, line('M0-12L4-4L14-3L6 4L9 14L0 8L-9 14L-6 4L-14-3L-4-4Z', ink, 1.3, colour));
    return rect(18, 74, 199, 25, '#ba7739', 7, ink) + line('M24 78H211', pale, 2) +
      group(0, open ? -21 : 0, rect(18, 38, 199, 25, gold, 7, ink) + line('M24 42H211', pale, 2) +
        rect(49, 57, 48, 15, '#855128', 3, ink) + (clear ? '' : star(73, 62, '#f4a19a'))) +
      dot(185, 66, 27, gold, ink, 2) + dot(185, 66, 15, '#965c2d', ink, 2) + line('M177 73l16-14', pale, 3) +
      (tested ? rect(7, 53, 141, 55, '#f2a59e', 4, ink) + rect(11, 57, 133, 47, 'none', 3, '#913e3c') +
        type(39, 91, '0', 30, red) + star(105, 80, '#214a40') + line('M76 59V101', red) : '');
  }

  function damper(seated, raised, tucked) {
    return rect(19, 94, 202, 17, '#352f2d', 7, ink) + line('M27 97h186', gold, 2) +
      line('M120 45V98M120 65L63 83', ink, 8) + line('M120 44V96M120 65L63 83', '#cea354', 4) +
      group(tucked ? -35 : 0, tucked ? -9 : 0,
        line('M70 67H95V85Q124 84 108 98H78Q69 97 70 87Z', ink, 1.7, '#ac5035') +
        line('M72 71H93M72 76H93M76 91H104', pale, 2)) +
      group(0, raised && !seated ? -22 : 0,
        line('M29 91Q37 34 112 34H128Q203 34 211 91H197Q187 49 128 49H112Q53 49 43 91Z', ink, 2, gold) +
        line('M41 74Q57 39 113 39H132Q169 39 190 58', pale, 2) + rect(99, 26, 42, 10, '#302e28', 4, ink));
  }

  // Controls overlay the individual parts. Position and shape carry the same
  // information as the spoken description of each part.
  function adjust(kind, initial, target, labels, instruction) {
    const count = target.length;
    const name = {wheels: 'Wheel', pipes: 'Pipe', pleats: 'Fold', shutters: 'Shutter'}[kind];
    const current = s => typeof s.bits === 'string' && s.bits.length === count && /^[01]+$/.test(s.bits) ? s.bits : initial;
    const describe = (s, i) => name + ' ' + (i + 1) + ', ' + labels[current(s)[i]];
    return {
      instruction,
      hint(s) {
        const i = Array.from(target).findIndex((value, j) => value !== current(s)[j]);
        return 'Set ' + name.toLowerCase() + ' ' + (i + 1) + ' to ' + labels[target[i]] + '. Count from the left.';
      },
      view(s) {
        const bits = current(s);
        const targets = repeat(count, i => {
          const attrs = `aria-label="${describe(s, i)}" style="left:${100 * i / count}%;width:${100 / count}%"`;
          const set = bits[i] === target[i] && (kind === 'pipes' || kind === 'wheels');
          return button('set' + i, '<span aria-hidden="true">' + (set ? '✓' : '↕') + '</span>', 'cv-adjust', attrs);
        });
        const info = Array.from(bits, value => labels[value]).join(' · ');
        const miss = within(s.miss, 0, count - 1, -1);
        return {drawing: detailRow(kind, bits), targets, info,
          feedback: miss < 0 ? '' : describe(s, miss) + '. It was already in place. Press again to put it back.'};
      },
      move(s, action) {
        const i = Array.from(target).findIndex((_, j) => action === 'set' + j);
        if (i < 0) return;
        delete s.hint;
        const next = Array.from(current(s));
        next[i] = next[i] === '1' ? '0' : '1';
        if (next[i] !== target[i]) s.miss = i;
        else delete s.miss;
        s.bits = next.join('');
        return s.bits === target;
      }
    };
  }

  function detailRow(kind, bits) {
    const row = draw => Array.from(bits, (bit, i) =>
      group((i + .5) * 240 / bits.length, 0, draw(bit === '1', i))).join('');
    switch (kind) {
      case 'shutters':
        return rect(3, 10, 234, 84, '#292d30', 9, ink) + line('M10 15H230M10 88H230', '#a99060', 2.5) +
          row(wide => rect(wide ? -17 : -6, 21, wide ? 34 : 12, 61, '#db7e30', 3, '#090d12') +
            rect(wide ? -13 : -4, 25, wide ? 26 : 8, 53, '#ffc24d') +
            rect(wide ? -9 : -2, 29, wide ? 18 : 4, 45, pale));
      case 'pleats':
        return row((ridge, i) => {
          const y = ridge ? 8 : 42;
          return line('M-24 25L0 ' + y + 'V' + (y + 53) + 'L-24 78Z', '#67412e', 1.2, ridge ? pale : '#ab784a') +
            line('M24 25L0 ' + y + 'V' + (y + 53) + 'L24 78Z', '#67412e', 1.2, ridge ? '#cf9a59' : pale) +
            line('M-23 71L0 ' + (y + 46) + 'L23 71', red, 2) +
            (i % 2 ? '' : line('M-16 46q10-2 15 7 9-12 17-11Q8 47 2 58L-2 56Z', ink, 1, '#fbf7da'));
        });
      case 'pipes':
        return rect(3, 10, 234, 80, '#563126', 5, ink) +
          row((high, i) => group(0, high ? -14 : 0,
            rect(-17, 15 + Math.abs(2 - i) * 4, 34, 73 - Math.abs(2 - i) * 4, '#bb7437', 4, ink) +
            rect(-14, 18 + Math.abs(2 - i) * 4, 21, 64 - Math.abs(2 - i) * 4, gold, 4) +
            line('M-11 30V78M11 31V77', pale, 1.8) + type(0, 49, '★', 16, '#714123') +
            rect(-11, 58, 22, 14, '#251e1a', 2, ink) + line('M-10 72L0 67L10 72', gold, 1.5, gold))) +
          '<g stroke-dasharray="3 4">' + line('M3 65H237', pale, 1.8) + '</g>';
      case 'wheels':
        return rect(4, 12, 232, 24, '#c9d2c8', 7, ink) + line('M12 17H228', '#fdf7dc', 2) +
          line('M3 88H237', ink, 6) + line('M3 86H237', gold, 2) +
          row(high => group(0, high ? -15 : 0, rect(-7, 28, 14, 34, '#94623d', 4, ink) +
            dot(0, 63, 23, '#272625', ink, 1.8) + dot(0, 63, 18, gold, '#efe9c7', 1.5) +
            dot(0, 63, 14, '#906240', ink) + dot(0, 63, 7, '#c7cabb', ink) + line('M-4 67l8-8', ink, 2.4)));
    }
  }

  function claws() {
    const names = ['top', 'right', 'bottom', 'left'];
    const centres = [[120, 15], [170, 60], [120, 105], [70, 60]];
    const used = (s, i) => !!(s.parts & (1 << i));
    const opposite = s => (s.last + 2) % 4;
    return {
      instruction: 'Press a claw, then the one directly opposite it. Keep the stone centred as you close the other pair.',
      hint(s) {
        const i = s.last == null ? names.findIndex((_, n) => !used(s, n)) : opposite(s);
        return 'Press the ' + names[i] + ' claw next.';
      },
      view(s) {
        const drawing = dot(120, 60, 53, '#bc8752', ink, 2) + dot(120, 60, 48, '#ffd688', ink, 1.5) +
          line('M120 18L150 30L162 60L150 90L120 102L90 90L78 60L90 30Z', ink, 1.5, '#a3c9c4') +
          line('M120 18L140 60L120 102L100 60ZM78 60L120 40L162 60L120 80Z', '#4b8285', 1.5, pale) +
          line('M90 30L150 90M90 90L150 30', '#73a2a3', 1.5) + dot(120, 60, 19, '#d8e6d9', '#63949a') +
          repeat(4, i => `<g transform="rotate(${i * 90} 120 60)">` +
            rect(112, 3, 16, used(s, i) ? 31 : 12, '#d59344', 6, ink) +
            rect(115, 5, 5, used(s, i) ? 24 : 7, pale, 3) + '</g>') +
          (s.solved ? flash(112, 49) + flash(143, 73) : '');
        const targets = centres.map(([x, y], i) => used(s, i) ? '' :
          button('claw' + i, '<span aria-hidden="true"></span>', 'cv-eye',
            `aria-label="Press ${names[i]} claw" style="left:${x / 2.4}%;top:${y / 1.2}%"`)).join('');
        const info = s.last == null ? (s.parts ? 'One pair secure. Choose either remaining claw.' : 'Start with any claw.') :
          'The ' + names[s.last] + ' claw is in. Now close its opposite.';
        return {drawing, targets, info, feedback: s.miss == null ? '' : 'Two neighbours would tip the stone. Press the ' + names[opposite(s)] + ' claw.'};
      },
      move(s, action) {
        const i = names.findIndex((_, j) => action === 'claw' + j);
        if (i < 0 || used(s, i)) return;
        delete s.hint;
        if (s.last != null && opposite(s) !== i) {
          s.miss = i;
          return;
        }
        delete s.miss;
        if (s.last == null) s.last = i;
        else delete s.last;
        s.parts = (s.parts || 0) | (1 << i);
        return s.parts === 15;
      }
    };
  }

  function tune(start, goal, step, unit, instruction) {
    const display = value => String(value).padStart(3, '0') + unit;
    const reading = s => within((s.value - goal) / step, -10, 10, (start - goal) / step) * step + goal;
    const marks = {back5: -5, back1: -1, ahead1: 1, ahead5: 5};
    return {
      instruction,
      view(s) {
        const value = reading(s), offset = (value - goal) / step;
        const controls = Object.entries(marks).map(([name, n]) =>
          button(name, (n < 0 ? '−' : '+') + Math.abs(n * step), 'cv-control', Math.abs(offset + n) > 10 ? 'disabled' : '')).join('');
        return {drawing: gauge(unit, offset, display(value)), controls, info: 'Reading ' + display(value) + ' · Target ' + display(goal)};
      },
      hint(s) {
        const diff = (goal - reading(s)) / step;
        const amount = (Math.abs(diff) >= 5 ? 5 : 1) * step;
        return 'Use ' + (diff < 0 ? '−' : '+') + amount + ' next. The middle buttons move one notch at a time.';
      },
      move(s, action) {
        if (!owns(marks, action)) return;
        const next = reading(s) + marks[action] * step;
        if (Math.abs(next - goal) > 10 * step) return;
        s.value = next;
        return next === goal;
      }
    };
  }

  function gauge(unit, offset, reading) {
    const symbol = unit === '°' ? 'M108 23V9M132 23V14M108 16H132V20H108M111 16v-6m3 6v-6m3 6v-6m3 6v-6' :
      unit === ' Hz' ? 'M115 8v9a5 5 0 0 0 10 0V8M120 22v6' : 'M106 18l6 6h16l6-6ZM120 8v10m-3-9-7 7h7ZM123 8v8h8Z';
    return rect(11, 6, 218, 108, '#493127', 11, ink) + rect(16, 11, 208, 98, '#e3bf7e', 7, gold) +
      rect(21, 16, 198, 88, '#fae9bd', 5, ink) + rect(101, 4, 38, 27, gold, 5, ink) + line(symbol, ink, 1.8) +
      line('M30 78Q120-6 210 78', '#b48c59', 1) +
      repeat(21, i => `<g transform="rotate(${(i - 10) * 5} 120 141)">` +
        line(i % 5 ? 'M120 38v6' : 'M120 34v13', i === 10 ? red : ink, i % 5 ? 1 : 2.5) + '</g>') +
      `<g transform="rotate(${offset * 5} 120 141)">` + line('M120 33L117 78H123Z', red, 1.5, red) + '</g>' +
      rect(70, 74, 100, 25, '#183a37', 3, '#805633') + type(120, 92, reading, 16, pale);
  }

  function move(key, state, action) {
    if (!owns(jobs, key) || state.solved) return;
    const job = jobs[key];
    if (action === 'hint') {
      state.hint = !state.hint;
      delete state.miss;
      return;
    }
    if (!state.ready) {
      const n = job.tools.findIndex((_, i) => action === 'tool' + i);
      if (n < 0) return;
      if (n === job.pick) {
        state.ready = true;
        delete state.miss;
      } else state.miss = n;
      delete state.hint;
      return;
    }
    if (job.work.move(state, action)) {
      state.solved = true;
      state.summary = job.summary;
      delete state.hint;
      delete state.miss;
    }
  }

  function render(key, state, art) {
    if (!owns(jobs, key)) return '';
    const job = jobs[key], working = state.ready || state.solved;
    const view = working && job.work.view(state);
    const [x, y] = job.spot;
    const focus = state.solved ? '' : `<i class="cv-loupe" style="left:${x / 2.4}%;top:${y / 2}%"></i>`;
    const item = `<div class="cv-object" aria-hidden="true">${art(key)}${focus}</div>`;
    const instructions = working ? job.work.instruction : 'What will you use?';
    const groupLabel = `role="group" aria-label="${instructions}"`;
    const detail = working ? `<div class="cv-detail" ${view.targets && !state.solved ? groupLabel : ''}>${svg(view.drawing)}${state.solved ? '' : view.targets || ''}</div>` :
      `<div class="cv-clue">${job.clue}</div>`;
    const mat = `<div class="cv-mat">${item}${detail}</div>`;
    if (state.solved) return `<div class="cv-bench cv-working cv-solved">${mat}<p class="cv-summary" role="status">${job.summary}</p></div>`;
    const controls = working ? view.controls : job.tools.map(([name], i) =>
      button('tool' + i, name, 'cv-control cv-choice' + (state.miss === i ? ' cv-tried' : ''))).join('');
    const message = working ? view.feedback || view.info :
      Number.isInteger(state.miss) && job.tools[state.miss] ? job.tools[state.miss][1] : '';
    const hint = working ? job.work.hint(state) : job.tools[job.pick][1] + ' Try “' + job.tools[job.pick][0] + '”.';
    return `<div class="cv-bench${working ? ' cv-working' : ''}">
      ${mat}
      <div class="cv-task"><span>${instructions}</span>
        ${button('hint', state.hint ? 'Hide hint' : 'Hint', 'cv-hint', 'aria-expanded="' + !!state.hint + '"')}</div>
      ${controls ? `<div class="cv-controls" ${groupLabel}>${controls}</div>` : ''}
      <div class="cv-note" role="status" aria-atomic="true">${state.hint ? hint : message || ''}</div>
    </div>`;
  }

  window.AuctionConservation = {render, move};
})();

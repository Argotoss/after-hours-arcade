// Each district can take a first delivery immediately. Keep names stable in saves.
(() => {
  'use strict';
  const basics = ['belt','turn','press','lathe'];
  window.FOUNDRY_CITY_START = {
    mill: {
      title: 'The first turn',
      request: 'Fit a lathe in the gap. Our wheel needs four rotors.',
      reply: 'Water in the locks! The ducks have reclaimed the high street.',
      hint: 'Fit a right-facing Lathe on the glowing square at D3. The press makes a gear, then the lathe cuts that gear into a rotor. Run the line.',
      sources: [[0,4,'brass','E']], goals: [[8,2,'rotor',4]],
      blocks: [[1,1],[2,1],[4,4],[5,4],[5,5],[7,1]],
      tools: basics, pick: 'lathe', guideGaps: true,
      solution: [
        [1,4,'belt','E'],[2,4,'press','E'],[3,4,'turn','N'],[3,3,'belt','N'],
        [3,2,'lathe','E'],[4,2,'belt','E'],[5,2,'belt','E'],[6,2,'belt','E'],[7,2,'belt','E']
      ],
      gaps: [[3,2]]
    },
    garden: {
      title: 'Across the canal',
      request: 'Throw a lens over the canal. We’ll grow rainbows.',
      reply: 'Three prisms and already the vines are striped. Mind the thorns.',
      hint: 'Put a right-facing Jumper at D3. It skips the pillar and lands on F3. A downward Lathe there cuts the lens into a prism and turns the line south.',
      sources: [[0,2,'glass','E']], goals: [[8,4,'prism',3]],
      blocks: [[4,0],[4,1],[4,2],[4,3],[4,4],[4,5],[4,6],[1,4],[2,4],[6,1],[7,1]],
      tools: [...basics,'jumper'], pick: 'jumper', guideGaps: true,
      solution: [
        [1,2,'press','E'],[2,2,'belt','E'],[3,2,'jumper','E'],[5,2,'lathe','S'],
        [5,3,'belt','S'],[5,4,'turn','E'],[6,4,'belt','E'],[7,4,'belt','E']
      ],
      gaps: [[3,2],[5,2]]
    },
    bells: {
      title: 'Tying the chimes',
      request: 'Bell, ribbon, bell, ribbon. Even the ropes keep time.',
      reply: 'First toll in forty years. A family of bats just asked for earplugs.',
      hint: 'Divide the springs at C4. The straight branch jumps the pillar and needs a Lathe pointing up. The clockwise branch needs a Dye bath pointing right.',
      sources: [[0,3,'copper','E']], goals: [[8,2,'bell',3],[6,5,'ribbon',3]],
      blocks: [[1,1],[2,1],[3,1],[5,2],[5,3],[5,4],[7,4],[1,5],[2,5]],
      tools: [...basics,'jumper','divider','dye'], pick: 'divider',
      solution: [
        [1,3,'press','E'],[2,3,'divider','E'],[3,3,'belt','E'],[4,3,'jumper','E'],
        [6,3,'lathe','N'],[6,2,'turn','E'],[7,2,'belt','E'],
        [2,4,'dye','E'],[3,4,'belt','E'],[4,4,'turn','S'],[4,5,'turn','E'],[5,5,'belt','E']
      ],
      gaps: [[2,3],[4,3],[6,3],[2,4],[4,5]]
    },
    bridge: {
      title: 'Two fares, one track',
      request: 'Two rotors for the lift, one bell for the tram. Repeat!',
      reply: 'The tram goes ding. The bridge goes up. Best we keep them in that order.',
      hint: 'This hopper repeats brass, brass, copper. Press and lathe everything on one line. Fit a right-facing Sorter immediately before the rotor crate at G3. The crate rejects bells, so the sorter sends them down.',
      sources: [[0,2,['brass','brass','copper'],'E']], goals: [[6,2,'rotor',4],[8,5,'bell',2]],
      blocks: [[0,4],[1,4],[2,4],[3,4],[4,4],[6,4],[7,4],[8,4],[5,1],[7,2]],
      tools: [...basics,'sorter'], pick: 'sorter',
      solution: [
        [1,2,'press','E'],[2,2,'belt','E'],[3,2,'lathe','E'],[4,2,'belt','E'],[5,2,'sorter','E'],
        [5,3,'belt','S'],[5,4,'belt','S'],[5,5,'turn','E'],[6,5,'belt','E'],[7,5,'belt','E']
      ],
      gaps: [[3,2],[5,2],[5,4],[5,5]]
    },
    stars: {
      title: 'Crossed beams',
      request: 'Cross the two beams. Keep the moons out of the prisms.',
      reply: 'We can see the dark side of the moon. Someone left a light on.',
      hint: 'One line runs straight down the middle. Put a Jumper just left of the crossing so lenses sail over the moving cargo. Only the vertical line needs dye.',
      sources: [[0,3,'glass','E'],[4,0,'glass','S']], goals: [[8,3,'prism',4],[4,6,'moon',4]],
      blocks: [[1,1],[2,1],[6,1],[7,1],[1,5],[2,5],[6,5],[7,5],[3,2],[5,4]],
      tools: [...basics,'jumper','dye'], pick: 'jumper',
      solution: [
        [1,3,'press','E'],[2,3,'belt','E'],[3,3,'jumper','E'],[5,3,'belt','E'],
        [6,3,'lathe','E'],[7,3,'belt','E'],[4,1,'press','S'],[4,2,'belt','S'],
        [4,3,'belt','S'],[4,4,'dye','S'],[4,5,'belt','S']
      ],
      gaps: [[1,3],[3,3],[5,3],[6,3],[4,2],[4,3],[4,4]]
    },
    whale: {
      title: 'A compass that sings',
      request: 'Fit the starglass and ring the diving bells. We fly at dusk.',
      reply: 'The whale knows which way is up. This is a tremendous improvement.',
      hint: 'The mixed hopper feeds a Sorter at D2, pointing right into a Lathe. It takes springs but rejects prisms. Send the prisms south to meet dyed lenses in a Combiner at D5. Jump the gap to finish.',
      sources: [[0,1,['spring','prism','spring'],'E'],[0,4,'glass','E']],
      goals: [[8,1,'bell',4],[8,4,'starglass',2]],
      blocks: [[2,2],[2,3],[4,2],[4,3],[5,3],[6,3],[6,4],[6,5],[2,5],[3,5]],
      tools: [...basics,'jumper','sorter','dye','combiner'], pick: 'sorter',
      solution: [
        [1,1,'belt','E'],[2,1,'belt','E'],[3,1,'sorter','E'],[4,1,'lathe','E'],
        [5,1,'belt','E'],[6,1,'belt','E'],[7,1,'belt','E'],[3,2,'belt','S'],[3,3,'belt','S'],
        [1,4,'press','E'],[2,4,'dye','E'],[3,4,'combiner','E'],[4,4,'belt','E'],
        [5,4,'jumper','E'],[7,4,'belt','E']
      ],
      gaps: [[3,1],[4,1],[3,2],[3,3],[2,4],[3,4],[5,4],[7,4]]
    }
  };
  for (const order of Object.values(window.FOUNDRY_CITY_START)) {
    order.starter = order.solution.filter(([x,y]) => !order.gaps.some(([a,b]) => a===x && b===y));
    order.par = order.solution.length;
    delete order.gaps;
  }
})();

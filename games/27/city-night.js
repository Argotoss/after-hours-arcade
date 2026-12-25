// Night shift. Each fitted square borrows its machine and direction from the plan.
(() => {
  'use strict';
  function order({fitted, solution, ...job}) {
    const starter = solution.filter(([x,y]) => fitted.some(([a,b]) => x === a && y === b));
    return {...job, starter, solution, par:solution.length};
  }

  window.FOUNDRY_CITY_NIGHT = {
    mill: order({
      title: 'The fish lift',
      request: 'Three fish need a lift up the locks. One rotor apiece.',
      reply: 'Three fish rode up. Six ducks rode down. We’re taking fares.',
      hint: 'Point a Sorter right at E2, straight into a Press. Glass and copper go through. Dye both at G2 and let one Combiner at H2 wait for the pair. The press turns away gears, so fit a Lathe below the sorter and turn left at E6.',
      sources: [[0,1,['glass','gear','copper'],'E']],
      goals: [[0,5,'rotor',3],[8,1,'fish',3]],
      blocks: [[3,2],[5,2],[0,3],[1,3],[2,3],[3,3],[5,3],[6,3],[7,3],[8,3],[3,4],[5,4]],
      tools: ['belt','turn','press','combiner','dye','lathe','sorter'], pick: 'sorter',
      fitted: [[1,1],[2,1],[3,1],[4,3],[4,4],[3,5],[2,5],[1,5]],
      solution: [
        [1,1,'belt','E'],[2,1,'belt','E'],[3,1,'belt','E'],[4,1,'sorter','E'],
        [5,1,'press','E'],[6,1,'dye','E'],[7,1,'combiner','E'],
        [4,2,'lathe','S'],[4,3,'belt','S'],[4,4,'belt','S'],[4,5,'turn','W'],
        [3,5,'belt','W'],[2,5,'belt','W'],[1,5,'belt','W']
      ]
    }),
    garden: order({
      title: 'Prism patrol',
      request: 'Two beetles on night patrol. Give each a pair of prisms.',
      reply: 'The patrol reports six intruders. It’s one very surprised snail.',
      hint: 'Press the batch at B6. A northbound Divider at C5 sends pieces one and three into a Combiner. Fit a Lathe at D5 for the other two lenses. Jump prisms north from F4. Turn beetles right at C2 and jump them over the prisms from E2.',
      sources: [[0,5,['copper','glass','glass','glass'],'E']],
      goals: [[5,0,'prism',4],[8,1,'bug',2]],
      blocks: [[1,1],[1,2],[1,3],[1,4],[3,2],[4,2],[5,2],[6,2],[7,2],[3,3],[4,3],[6,4],[6,5]],
      tools: ['belt','turn','press','combiner','divider','lathe','jumper'], pick: 'press',
      fitted: [[2,5],[2,2],[3,1],[7,1],[4,4],[5,1]],
      solution: [
        [1,5,'press','E'],[2,5,'turn','N'],[2,4,'divider','N'],
        [2,3,'combiner','N'],[2,2,'belt','N'],[2,1,'turn','E'],[3,1,'belt','E'],
        [4,1,'jumper','E'],[6,1,'belt','E'],[7,1,'belt','E'],
        [3,4,'lathe','E'],[4,4,'belt','E'],[5,4,'turn','N'],[5,3,'jumper','N'],[5,1,'belt','N']
      ]
    }),
    bells: order({
      title: 'A brass lullaby',
      request: 'Two birds, two beetles, four bells. Softly, mind you.',
      reply: 'By the second verse even the bells were snoring.',
      hint: 'Aim a Sorter left at G6 into a Combiner. One spring waits for a gear or lens. Its twin goes up to the Lathe. Turn both toys north at E6. Put a Sorter below the beetle crate and jump the birds right from F5. Jump the bells left from E2.',
      sources: [[8,5,['spring','spring','gear','spring','spring','lens'],'W']],
      goals: [[0,1,'bell',4],[4,3,'bug',2],[8,3,'bird',2]],
      blocks: [[3,0],[3,1],[3,2],[3,3],[3,4],[3,5],[3,6],[4,2],[5,2],[5,3],[7,2],[8,2],[8,4]],
      tools: ['belt','turn','combiner','lathe','jumper','sorter'], pick: 'sorter',
      fitted: [[7,5],[7,4],[6,3],[6,2],[5,1],[2,1],[1,1]],
      solution: [
        [7,5,'belt','W'],[6,5,'sorter','W'],[5,5,'combiner','W'],[4,5,'turn','N'],
        [4,4,'sorter','N'],[5,4,'jumper','E'],[7,4,'turn','N'],[7,3,'turn','E'],
        [6,4,'lathe','N'],[6,3,'belt','N'],[6,2,'belt','N'],[6,1,'turn','W'],
        [5,1,'belt','W'],[4,1,'jumper','W'],[2,1,'belt','W'],[1,1,'belt','W']
      ]
    }),
    bridge: order({
      title: 'A return ticket',
      request: 'Two watches, two trains. I’ll time them there and back.',
      reply: 'Both trains came back yesterday. The watches agree.',
      hint: 'Turn east at C3. Fit Sorter, Combiner, Sorter across F3 to H3, all pointing right. Press the raw glass and brass below F3 and combine them facing left at F5. Loop the fox and watch down to H6, left and back up into G3. Only trains go straight at H3.',
      sources: [[0,1,['sun','ribbon','gear','lens','glass','brass'],'E']],
      goals: [[0,5,'watch',2],[8,2,'train',2]],
      blocks: [[3,1],[4,1],[6,1],[7,1],[1,2],[1,3],[2,3],[3,3],[4,3],[1,4],[8,3],[8,4],[5,5],[6,6],[7,6]],
      tools: ['belt','turn','press','combiner','sorter'], pick: 'sorter',
      fitted: [[1,1],[2,1],[3,2],[4,2],[7,4],[6,4],[3,4],[2,5],[1,5]],
      solution: [
        [1,1,'belt','E'],[2,1,'turn','S'],[2,2,'turn','E'],[3,2,'belt','E'],[4,2,'belt','E'],
        [5,2,'sorter','E'],[6,2,'combiner','E'],[7,2,'sorter','E'],
        // Eight steps back to G3. The fox and watch return between batches.
        [7,3,'belt','S'],[7,4,'belt','S'],[7,5,'turn','W'],[6,5,'turn','N'],[6,4,'belt','N'],[6,3,'belt','N'],
        [5,3,'press','S'],[5,4,'combiner','W'],[4,4,'belt','W'],[3,4,'belt','W'],
        [2,4,'turn','S'],[2,5,'turn','W'],[1,5,'belt','W']
      ]
    }),
    stars: order({
      title: 'Rooftop suns',
      request: 'A flower, a little sky and an owl for each of two roofs.',
      reply: 'The flowers follow the tiny suns. Both owls are asleep in the shade.',
      hint: 'Press and dye the upper feed. Bend both lines into one Combiner at D4 to make an owl, an orrery, then a sunflower. Jump right from E4. Sort right at H4 and down at H5. Jump owls left twice, turn up at C5 and jump from C3.',
      sources: [[0,1,['glass','glass','brass'],'E'],[0,5,['bird','sun','prism'],'E']],
      goals: [[8,3,'bloom',2],[7,5,'orrery',2],[2,0,'owl',2]],
      blocks: [[5,0],[5,1],[5,2],[5,3],[5,4],[5,5],[5,6],[1,2],[1,3],[1,4],[4,2],[4,5],[7,2],[8,4]],
      tools: ['belt','turn','press','combiner','dye','jumper','sorter'], pick: 'press',
      fitted: [[3,1],[3,2],[1,5],[2,5],[6,3],[2,3]],
      solution: [
        [1,1,'press','E'],[2,1,'dye','E'],[3,1,'turn','S'],[3,2,'belt','S'],
        [1,5,'belt','E'],[2,5,'belt','E'],[3,5,'turn','N'],[3,4,'belt','N'],
        [3,3,'combiner','E'],[4,3,'jumper','E'],[6,3,'belt','E'],[7,3,'sorter','E'],
        [7,4,'sorter','S'],[6,4,'jumper','W'],[4,4,'jumper','W'],[2,4,'turn','N'],
        [2,3,'belt','N'],[2,2,'jumper','N']
      ]
    }),
    whale: order({
      title: 'The sleeper service',
      request: 'Two sleeper trains, please. A dragon to pull each one.',
      reply: 'Both engines are fast asleep. The dragons know the way home.',
      hint: 'Aim Sorters right at B2 and B5 into Presses. Make watches at D2 and foxes at B6. Turn birds and suns right at B4. Dye lenses facing up at D5. Combine at D4 for owls and orreries. Jump all three lanes from column E into column G. Combine at G4 and sort right at H4.',
      sources: [[0,1,['bird','sun','brass','glass'],'E'],[0,4,['glass','glass','sun','ribbon'],'E']],
      goals: [[8,3,'train',2],[8,5,'dragon',2]],
      blocks: [[2,0],[3,0],[6,0],[5,1],[2,2],[3,2],[4,2],[8,2],[5,3],[4,4],[8,4],[5,5],[2,6],[3,6],[6,6]],
      tools: ['belt','turn','press','combiner','dye','jumper','sorter'], pick: 'sorter',
      fitted: [[6,1],[1,2],[2,3],[2,5],[3,5],[4,5],[6,4],[7,5]],
      solution: [
        [1,1,'sorter','E'],[2,1,'press','E'],[3,1,'combiner','E'],[4,1,'jumper','E'],
        [6,1,'turn','S'],[6,2,'belt','S'],
        [1,2,'belt','S'],[1,3,'turn','E'],[2,3,'belt','E'],
        [1,4,'sorter','E'],[2,4,'press','E'],[3,4,'dye','N'],
        [1,5,'combiner','E'],[2,5,'belt','E'],[3,5,'belt','E'],[4,5,'jumper','E'],
        [6,5,'turn','N'],[6,4,'belt','N'],
        // The middle lane brings an owl and an orrery before the outer lanes bring a watch and a fox.
        [3,3,'combiner','E'],[4,3,'jumper','E'],[6,3,'combiner','E'],
        [7,3,'sorter','E'],[7,4,'belt','S'],[7,5,'turn','E']
      ]
    })
  };
})();

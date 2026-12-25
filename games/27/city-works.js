// Grand works. Keep each starter and its gold seal tied to the same blueprint.
(() => {
  'use strict';
  const basics = ['belt','turn','press','lathe','combiner'];
  function job({installed, ...order}) {
    const starter = order.solution.filter(([x,y]) => installed.some(([a,b]) => x===a && y===b));
    return {...order, starter, par:order.solution.length};
  }

  window.FOUNDRY_CITY_WORKS = {
    mill: job({
      title: 'Against the current',
      request: 'Four pumps to float a boat up to the top lock.',
      reply: 'The first boat through was half a walnut. The beetle at the helm saluted.',
      hint: 'Point a Lathe down at D3. Face the copper Press left at G5 and turn the springs up at F5. Join rotors and springs in an upward Combiner at E4. Add a belt pointing up at E3.',
      sources: [[0,2,'brass','E'],[8,4,'copper','W']],
      goals: [[4,0,'pump',4]],
      blocks: [[1,1],[5,1],[5,2],[1,3],[2,3],[6,3],[7,3],[3,4],[3,5],[7,5]],
      tools: basics, pick: 'lathe',
      installed: [[1,2],[2,2],[3,3],[7,4],[5,3],[4,1]],
      solution: [
        [1,2,'press','E'],[2,2,'belt','E'],[3,2,'lathe','S'],[3,3,'turn','E'],
        [7,4,'belt','W'],[6,4,'press','W'],[5,4,'turn','N'],[5,3,'turn','W'],
        [4,3,'combiner','N'],[4,2,'belt','N'],[4,1,'belt','N']
      ]
    }),
    garden: job({
      title: 'The north window',
      request: 'Three sunflowers for the only window that faces north.',
      reply: 'The cat has moved its entire afternoon to that windowsill.',
      hint: 'Aim a Divider left at G5. The first lens goes straight to the Lathe at E5. The next gear turns up to the Dye bath at G4. Point both machines up. Combine facing left at E3, jump from D3 to B3 and carry the flowers up.',
      sources: [[8,4,['glass','brass'],'W']],
      goals: [[1,0,'bloom',3]],
      blocks: [[2,2],[2,3],[2,4],[3,4],[4,1],[5,1],[5,3],[7,2],[7,3],[6,5],[7,5]],
      tools: [...basics,'divider','dye','jumper'], pick: 'divider',
      installed: [[7,4],[5,4],[6,2],[5,2],[1,2]],
      solution: [
        [7,4,'press','W'],[6,4,'divider','W'],
        [5,4,'belt','W'],[4,4,'lathe','N'],[4,3,'belt','N'],
        [6,3,'dye','N'],[6,2,'turn','W'],[5,2,'belt','W'],
        [4,2,'combiner','W'],[3,2,'jumper','W'],[1,2,'turn','N'],[1,1,'belt','N']
      ]
    }),
    bells: job({
      title: 'Sunday lie-in',
      request: 'The cuckoos want Sundays off. Can we have three carillons?',
      reply: 'One cuckoo got up at six to tell us how well he’d slept.',
      hint: 'Aim a Sorter down at F3. The Press takes both metals. Combine left at F5 to pair each gear with the next spring for a bird. The loose spring goes left to a Lathe at E3. Route bells via B3 and B5. Combine up at C5, then jump from C4 to C2.',
      sources: [[8,1,['brass','copper','spring'],'W']],
      goals: [[0,1,'carillon',3]],
      blocks: [[2,0],[3,1],[4,1],[6,2],[3,3],[4,3],[6,3],[7,4],[1,5],[2,5],[3,5]],
      tools: [...basics,'sorter','jumper'], pick: 'sorter',
      installed: [[7,1],[5,1],[5,3],[4,4],[3,2],[1,2],[1,4],[2,1],[1,1]],
      solution: [
        [7,1,'belt','W'],[6,1,'belt','W'],[5,1,'turn','S'],[5,2,'sorter','S'],
        [5,3,'press','S'],[5,4,'combiner','W'],[4,4,'belt','W'],[3,4,'belt','W'],
        [4,2,'lathe','W'],[3,2,'belt','W'],[2,2,'belt','W'],[1,2,'turn','S'],
        [1,3,'belt','S'],[1,4,'turn','E'],[2,4,'combiner','N'],
        [2,3,'jumper','N'],[2,1,'turn','W'],[1,1,'belt','W']
      ]
    }),
    bridge: job({
      title: 'The passing loop',
      request: 'Two motors for the trams and four gears for the points.',
      reply: 'Both trams met on the bridge. The drivers swapped sandwiches without stopping.',
      hint: 'Divide gears right at C2. Send spares down column F. Aim a Sorter down at C3 into a right-facing Combiner at C4. Once it holds a gear, the next takes the loop. Point a Lathe down at B3 and turn right at B4. Jump motors from E4 to G4.',
      sources: [[0,1,'brass','E']],
      goals: [[5,6,'gear',4],[8,3,'motor',2]],
      blocks: [[6,1],[0,2],[3,2],[4,2],[6,2],[0,3],[1,4],[2,4],[4,4],[6,4],[7,4]],
      tools: [...basics,'divider','sorter','jumper'], pick: 'divider',
      installed: [[1,1],[3,1],[5,1],[5,2],[5,5],[1,3],[3,3],[7,3]],
      solution: [
        [1,1,'press','E'],[2,1,'divider','E'],[3,1,'belt','E'],[4,1,'belt','E'],
        [5,1,'turn','S'],[5,2,'belt','S'],[5,3,'belt','S'],[5,4,'belt','S'],[5,5,'belt','S'],
        [2,2,'sorter','S'],[1,2,'lathe','S'],[1,3,'turn','E'],[2,3,'combiner','E'],
        [3,3,'belt','E'],[4,3,'jumper','E'],[6,3,'belt','E'],[7,3,'belt','E']
      ]
    }),
    stars: job({
      title: 'Comet watch',
      request: 'Two watches, two panes of starglass. We’ve a comet to time.',
      reply: 'We clocked it at one whole sky per cup of tea.',
      hint: 'Press the whole batch. A downward Divider at E3 sends parts two and four left. Combine that lens and gear at D3 and take the watch round B3 and B6. Turn the other lenses right at E4. Divide at F4, cut prisms at G4 and dye moons at F5. Combine up at H4 and turn right at H2.',
      sources: [[4,0,['glass','glass','glass','brass'],'S']],
      goals: [[3,5,'watch',2],[8,1,'starglass',2]],
      blocks: [[2,1],[3,1],[5,2],[6,2],[2,3],[3,3],[2,4],[3,4],[4,5],[5,5],[6,5]],
      tools: [...basics,'divider','dye'], pick: 'press',
      installed: [[2,2],[1,3],[1,5],[4,3],[7,2],[6,4]],
      solution: [
        [4,1,'press','S'],[4,2,'divider','S'],
        [3,2,'combiner','W'],[2,2,'belt','W'],[1,2,'turn','S'],[1,3,'belt','S'],
        [1,4,'belt','S'],[1,5,'turn','E'],[2,5,'belt','E'],
        [4,3,'turn','E'],[5,3,'divider','E'],[6,3,'lathe','E'],
        [5,4,'dye','E'],[6,4,'belt','E'],[7,4,'turn','N'],
        [7,3,'combiner','N'],[7,2,'belt','N'],[7,1,'turn','E']
      ]
    }),
    whale: job({
      title: 'On the third beat',
      request: 'Three Skyhearts. One for each beat of her takeoff song.',
      reply: 'She cleared the rooftops on the third beat. Every weathercock turned to watch.',
      hint: 'Aim up with a Divider at B4 and a Lathe at C4. Combine right at D2. Route motors via F2, F4, D4 and D6. Press glass at I2 and divide down at I5. Aim left with a Lathe at I7 and a Dye bath at H5. Combine left at F6, then up at E6. Jump twice, from E5 and E3.',
      sources: [[0,4,'brass','E'],[7,0,'glass','E']],
      goals: [[4,0,'skyheart',3]],
      blocks: [[3,0],[5,0],[7,1],[0,2],[6,2],[7,2],[6,3],[2,4],[2,5],[6,5],[7,5],[4,6]],
      tools: [...basics,'divider','dye','jumper'], pick: 'combiner',
      installed: [
        [1,4],[1,2],[1,1],[2,2],[3,2],[5,1],[5,3],[3,3],[3,5],
        [8,0],[8,2],[8,5],[6,6],[5,6],[6,4],[5,4]
      ],
      solution: [
        [1,4,'press','N'],[1,3,'divider','N'],[1,2,'belt','N'],[1,1,'turn','E'],
        [2,1,'belt','E'],[2,3,'lathe','N'],[2,2,'turn','E'],[3,2,'turn','N'],
        [3,1,'combiner','E'],[4,1,'belt','E'],[5,1,'turn','S'],[5,2,'belt','S'],
        [5,3,'turn','W'],[4,3,'belt','W'],[3,3,'turn','S'],[3,4,'belt','S'],[3,5,'turn','E'],
        [8,0,'turn','S'],[8,1,'press','S'],[8,2,'belt','S'],[8,3,'belt','S'],[8,4,'divider','S'],
        [8,5,'belt','S'],[8,6,'lathe','W'],[7,6,'belt','W'],[6,6,'belt','W'],[5,6,'turn','N'],
        [7,4,'dye','W'],[6,4,'belt','W'],[5,4,'turn','S'],[5,5,'combiner','W'],
        [4,5,'combiner','N'],[4,4,'jumper','N'],[4,2,'jumper','N']
      ]
    })
  };
})();

/* Each gap is the one-based number of the photograph before the change.
   Evidence coordinates use the original 960 × 500 exposure. */
const reels = [
  {
    name:'The Empty Cage', draw:window.drawCage, timing:[2,1],
    clue:'Watch the moon rise over the rooftops.',
    prompt:'When did the cage door swing open?',
    evidence:'Look to the right of the bird.',
    answer:'A door left open',
    detail:'The door swings to the right while the bird is still inside.',
    descriptions:[
      'Moon just above the roofs. Red bird perched behind a closed door.',
      'Moon below halfway up the sky. The bird leans forward behind the shut door.',
      'Moon at mid-height. The door swings out to the right of the bird.',
      'Moon high. The bird has just cleared the open cage.',
      'Moon overhead. The bird flies toward the tower.'
    ],
    annotation:'<path d="M715 256Q688 316 612 298L630 286M613 298L623 317"/><path d="M452 228l-10-25m28 19 3-29m14 32 13-21"/>',
    spot:[515,284,22]
  },
  {
    name:'The Midnight Express', draw:window.drawExpress, timing:[3,2,4,1],
    clue:'Follow the traveller from left to right.',
    prompt:'When did the red tag change cases?',
    evidence:'Compare the two suitcase handles.',
    trace:'Where did the tag land?',
    traceGuide:'Point to the red tag in its new position.',
    traceHint:'Look at the teal suitcase on the right.',
    answer:'The luggage switch',
    detail:'The red tag moves from the ochre case to the teal one as the traveller passes.',
    descriptions:[
      'Traveller near the middle of the platform. A red tag hangs on the ochre case.',
      'Traveller a little right of centre. The ochre case carries a red tag.',
      'Traveller left of the clock. The tag is on the ochre case.',
      'Traveller just past the clock. The red tag is on the teal case.',
      'Traveller nearly offscreen right. The tag remains on the teal case.'
    ],
    annotation:'<path d="M143 346Q214 252 309 326L287 326M308 326L304 306"/><path d="M98 354Q68 382 94 412Q124 445 157 415M155 359Q125 335 101 352" stroke-dasharray="7 9"/>',
    spot:[344,382,16], radius:[59,63]
  },
  {
    name:'The Final Bow', draw:window.drawBow, timing:[1,2],
    clue:'Watch the curtain rise above the stage.',
    prompt:'When did the rope snap?',
    evidence:'Look above the chandelier, before it drops.',
    trace:'Where did the rope break?',
    traceGuide:'Find the split between the frayed ends.',
    traceHint:'Look straight above the chandelier.',
    answer:'A cut above the stage',
    detail:'The rope parts a moment before the chandelier falls. The performer slips away.',
    descriptions:[
      'Curtain near the floor. An intact rope holds the chandelier.',
      'Curtain just rising. Frayed rope above the chandelier, still at its original height.',
      'Curtain halfway up. The chandelier begins to tilt and fall.',
      'Curtain above halfway. The chandelier plunges toward the stage.',
      'Curtain high. The broken chandelier is on the floor.'
    ],
    annotation:'<path d="M784 164Q774 104 673 93L688 81M673 93L685 110"/><path d="M588 92l-15-8m19 21-16 7m51-32 14-9m-12 24 18 2"/>',
    spot:[610,92,14], radius:[51,51]
  }
];
function description(n,i,change){
  const scene=reels[n];
  if(change===scene.timing[0])return scene.descriptions[i];
  if(n===0&&i===1)return 'Moon below halfway up the sky. The bird leans forward beside the open door.';
  if(n===1)return scene.descriptions[i].split('.')[0]+'. The red tag is on the '+(i<change?'ochre':'teal')+' case.';
  if(n===2&&i===1)return 'Curtain just rising. The chandelier hangs from an intact rope.';
  if(n===2&&i===2)return 'Curtain halfway up. The rope has frayed apart above the chandelier.';
  return scene.descriptions[i];
}
function art(n,i,change){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="500" viewBox="0 0 960 500">${reels[n].draw(i,change)}</svg>`;
}

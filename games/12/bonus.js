/* Keep these commissions independent of the order the game scripts load in. */
(() => {
  'use strict';
  const piece = (type,x,y,a=0,extra={}) => ({type,x,y,a,...extra});
  const red = (x,y) => piece('ball',x,y,0,{red:true});
  const bell = (x,y) => piece('bell',x,y,0,{goal:true});

  globalThis.BonusCases = [
    {
      title:'The Fan Club', brief:'Lift the red ball through bells 1, 2 and 3.', par:2, ordered:true,
      fixed:[red(105,175),piece('belt',175,320,0,{w:210}),bell(435,245),bell(700,160),bell(890,265)],
      cats:[[465,415],[745,411]],
      hint:'Aim two fans straight up. Give the ball a lift just off the belt and another between bells 1 and 2.',
      guide:piece('fan',340,375,-90),
      stamp:'The fans went wild. The cats slept through the encore.',
      fail:'The fan club is feeling a little let down.',
      solution:[piece('fan',340,375,-90),piece('fan',550,300,-90)]
    },
    {
      title:'A Higher Appeal', brief:'Ring 1 and 2 on the way out, 3 and 4 on the way back.', par:2, ordered:true,
      fixed:[red(830,70),bell(615,195),bell(335,245),bell(465,75),bell(735,170)],
      cats:[[400,410],[715,405]],
      hint:'Tilt a spring left under the ball. Just past bell 2, a gentler tilt to the right gives a higher arc.',
      guide:piece('spring',850,350,-45),
      stamp:'The high court has overturned the low notes.',
      fail:'The appeal was dismissed on grounds of gravity.',
      solution:[piece('spring',850,350,-45),piece('spring',265,300,30)]
    },
    {
      title:'The Swing Vote', brief:'Break the tie. Ring 1, 2 and 3 with the red ball.', par:3, ordered:true,
      fixed:[red(185,55),piece('lever',185,220),piece('belt',315,350,0,{w:310}),
             bell(385,295),bell(670,178),bell(965,200)],
      cats:[[590,410],[845,409]],
      hint:'Drop steel on the right arm of the lever. Extend the long belt with two uphill belts.',
      guide:piece('ball',250,160),
      stamp:'The motion carries. Gravity has demanded a recount.',
      fail:'The motion died on the floor.',
      solution:[piece('ball',250,160),piece('belt',540,305,-30),piece('belt',710,210,-30)],
      altSolution:[piece('ramp',155,145,15),piece('belt',540,305,-30),piece('belt',710,210,-30)]
    },
    {
      title:'The Final Draft', brief:'Press the switch, then ring 1 through 4 with the red ball.', par:4, ordered:true,
      fixed:[red(520,60),bell(710,120),bell(710,230),bell(365,180),bell(140,245),
             piece('switch',965,375,0,{goal:true}),piece('gate',440,220,90,{w:250})],
      cats:[[260,408],[805,406]],
      hint:'Weight the switch. Launch right, blow the ball back at the top, then bounce left through the gate.',
      guide:piece('spring',505,350,30),
      stamp:'Patent granted. Has anyone seen the examiner’s hat?',
      fail:'The examiner requests one more draft.',
      solution:[piece('spring',505,350,30),piece('ball',965,285),piece('fan',1030,125,180),
                piece('spring',660,350,-45)]
    }
  ];
})();

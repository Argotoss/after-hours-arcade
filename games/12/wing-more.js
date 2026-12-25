/* The Annex files these after its introductory drawings. */
(() => {
  'use strict';
  const P=(type,x,y,a=0,extra={})=>({type,x,y,a,...extra});
  const red=(x,y)=>P('ball',x,y,0,{red:true});
  const bell=(x,y)=>P('bell',x,y,0,{goal:true});
  const key=(x,y)=>P('switch',x,y,0,{goal:true});
  const gate=(x,y,w)=>P('gate',x,y,90,{w});

  globalThis.OddCommissions=[
    {
      title:'Spin Cycle',brief:'Float to 1, spring past 2 and 3, then double back to 4.',par:3,ordered:true,
      fixed:[red(105,55),bell(290,145),bell(685,190),bell(850,115),bell(775,210)],
      cats:[[150,410],[845,410]],
      solution:[P('bubble',55,180),P('spring',560,365,30),P('glove',995,175,180)],
      client:'Bureau of Missing Socks',
      letter:'We put two socks in the wash. One came back clean. The other just rang from the far end of the line. Please bring it home.',
      hint:'Blow bubbles across the drop. Tilt a spring 30° right to catch the fall after the pop. Punch left for 4.',
      stamp:'A matching pair! Both left.',fail:'The sock has gone round for another rinse.',
      complaint:'The missing sock was keeping a nose warm.'
    },
    {
      title:'Baggage Claim',brief:'Ride past 1, reverse for 2, then fly out through 3 and 4.',par:3,ordered:true,
      fixed:[red(120,55),P('belt',445,340,0,{w:420}),bell(570,290),bell(520,205),bell(735,75),bell(970,335)],
      cats:[[105,410],[465,420]],
      solution:[P('magnet',280,205,180),P('parasol',790,390,-45),P('glove',375,180,-45)],
      client:'Left Luggage, Right Terminal',
      letter:'A suitcase has been going round our carousel since Tuesday. It now has more air miles than its owner. Please send it to Departures.',
      hint:'Face a magnet left to pull the bag onto the belt. Tilt a parasol back at the far end, then punch up and right.',
      stamp:'Bag delivered. It brought us a souvenir.',fail:'The bag has taken a connecting flight.',
      complaint:'A stowaway is demanding a window seat.'
    },
    {
      title:'In Triplicate',brief:'Press both switches, then ring 1–4 with the original.',par:4,ordered:true,
      fixed:[red(100,55),P('glove',100,130),key(275,345),key(465,365),gate(655,245,310),
             bell(730,275),bell(910,290),bell(800,200),bell(540,165)],
      cats:[[140,410],[795,415]],
      solution:[P('copier',275,145),P('copier',465,245),P('glove',565,345,-30),P('parasol',1020,365,-45)],
      client:'Department of Redundancy Department',
      letter:'One copy for Records. One for the Records of Records. We would also like the original back, in case we need a copy.',
      hint:'Print a spare above each switch as the red ball flies by. Punch up through the gate, then bounce back on a parasol.',
      stamp:'Filed, filed and filed.',fail:'Original missing. Please supply the original.',
      complaint:'All three copies bear the same muddy signature.'
    },
    {
      title:'Déjà Brew',brief:'Ring 1–4 in order. That teacup looks strangely familiar.',par:4,ordered:true,
      fixed:[red(930,55),bell(655,225),bell(360,115),bell(530,115),bell(1030,135)],
      cats:[[310,410],[605,410]],
      solution:[P('portal',930,330,90),P('portal',180,250),P('glove',450,300,-30),P('spring',735,385,30)],
      client:'The Twice As Nice Tea Rooms',
      letter:'Our waiter says we could serve twice as many guests if we put the tea through the pot twice. Try it on a marble first.',
      hint:'Drop into a downward cup and pour out to the right. Punch back into the first cup. A spring catches the second trip.',
      stamp:'Second cup free. Same tea.',fail:'The tea has gone down the wrong spout.',
      complaint:'The milk has vanished under suspicious circumstances.'
    },
    {
      title:'Exit, Stage Left',brief:'Raise the gate, then take the red ball through 1–5.',par:5,ordered:true,
      fixed:[red(1000,60),P('fan',905,160,180),key(800,315),gate(475,235,380),
             bell(390,175),bell(230,180),bell(310,305),bell(555,325),bell(1050,265)],
      cats:[[565,420],[995,410]],
      solution:[P('bubble',1070,200,180),P('copier',800,185),P('portal',110,190,180),
                P('portal',110,315),P('glove',840,400,-45)],
      client:'Union of Stage Doubles',
      letter:'Our leading marble must vanish in the left wing and take a bow on the right. The understudy can raise the curtain. It has been practising all week.',
      hint:'Blow left into the gust. Print a stagehand over the switch. Point the upper cup left and the lower one right. Punch up to 5.',
      stamp:'A standing ovation from the coat rack.',fail:'A magnificent entrance. We await the exit.',
      complaint:'The front row is hissing.'
    }
  ];
  for(const entry of globalThis.OddCommissions){
    entry.wing=true;
    entry.guide=entry.solution[0];
  }
})();

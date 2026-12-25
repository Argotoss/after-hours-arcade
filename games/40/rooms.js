/* Each rail has one degree of freedom. The last coordinate is an example
   solution, used by the optional ghost guide. Fixed pieces have no rail. */
window.spaces = (() => {
  const lamp = (x, rail) => ({ lamp:true, x, y:488, w:84, rail });
  const prop = (kind,x,w,rail,y=342,vertical=false) => ({ kind,x,w,rail,y,vertical });
  const lift = (kind,x,w,y,aim) => prop(kind,x,w,[309,378,aim],y,true);
  const sun = (left,right) => ({ left,right,flower:(left+right)/2 });
  return [
    {
      title:'Borrowed light', par:1,
      intro:'Slide the lamp left. Cover the dotted path in shadow.',
      tip:'The shadow moves opposite the lamp. Aim between the two pieces.',
      pieces:[lamp(698,[186,814,500]),prop('dresser',394,214),prop('sofa',606,214)]
    },{
      title:'Lost luggage', par:2,
      intro:'Slide both trunks in. Let their shadows meet the piano.',
      tip:'Close the two bright gaps beside the piano. A little overlap is safe.',
      pieces:[lamp(500),prop('trunk',267,141,[235,412,365]),prop('piano',500,140),prop('trunk',743,141,[588,765,635])]
    },{
      title:'Growing pains', par:1,
      intro:'Pull the plant down toward the lamp to grow its shadow.',
      tip:'The nearer a prop is to the bulb, the bigger it looks on the wall.',
      pieces:[lamp(500),prop('table',350,150),prop('sofa',650,150),lift('plant',500,126,309,373)]
    },{
      title:'Sun worshipper', par:2,
      intro:'Leave the flower in light. Its wooden ledge is always safe.',
      tip:'Separate the furniture until the flower opens, keeping both ends shaded.',
      islands:[sun(420,580)],
      pieces:[lamp(500),prop('sofa',401,202,[285,447,380]),prop('dresser',599,202,[553,715,620])]
    },{
      title:'Two little suns', par:3,
      intro:'Keep both flowers blooming as you shade the three crossings.',
      tip:'Centre the lamp first, then line up the outer shadows with the ledges.',
      islands:[sun(328,412),sun(588,672)],
      pieces:[lamp(593,[352,648,500]),prop('trunk',290,130,[247,424,362]),prop('piano',500,112),prop('plant',728,130,[576,753,638])]
    },{
      title:'Double exposure', par:2,
      intro:'Two lamps! Only the darkest shade blocks both beams.',
      tip:'Bring the two lamps closer. Look for the continuous mint line.',
      pieces:[lamp(238,[178,425,414]),lamp(762,[575,822,586]),prop('dresser',331,168),prop('table',500,172),prop('sofa',669,168)]
    },{
      title:'The night garden', par:3,
      intro:'Meet both plant shadows with the trunks. Watch the bright seams.',
      tip:'Bring the plant forward, then slide each trunk toward its leaves.',
      pieces:[lamp(436),lamp(564),prop('trunk',275,182,[220,370,323]),prop('trunk',725,182,[630,780,677]),lift('plant',500,170,310,374)]
    },{
      title:'A ray of hope', par:3,
      intro:'The flower needs just one beam. The path must hide from both.',
      tip:'Bring the lamps close, then leave a slit of sunlight on the ledge.',
      islands:[sun(364,636)],
      pieces:[lamp(440),lamp(680,[540,775,544]),prop('sofa',392,224,[295,409,350]),prop('piano',699,224,[591,705,635])]
    },{
      title:'The conservatory', par:4,
      intro:'Give each flower a window of light beside the tall plant.',
      tip:'Centre the light. Grow the plant and nestle the other shadows beside it.',
      islands:[sun(292,418),sun(582,708)],
      pieces:[lamp(584,[344,656,500]),prop('table',273,130,[238,433,351]),prop('trunk',716,130,[567,762,649]),lift('plant',500,88,309,368)]
    },{
      title:'Last light', par:4,
      intro:'Balance both beams and both depths for the last crossing.',
      tip:'Bring the lights together. Each cabinet needs a medium-sized shadow.',
      islands:[sun(364,636)],
      pieces:[lamp(307,[242,454,454]),lamp(698,[546,758,546]),lift('dresser',375,182,310,346),lift('piano',625,182,378,346)]
    }
  ];
})();

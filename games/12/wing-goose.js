/* The examiner and his paperwork share the replay clock. */
(() => {
  'use strict';
  const ink='#192f3b', white='#fffdf1', cream='#fff5d9', shade='#c4dfd8';
  const gold='#ffc449', lemon='#ffe68d', ochre='#dc862c', coral='#f15b42', red='#bd402e';
  const teal='#44b3a5', deep='#237c7b', wood='#cb7438', oak='#e7a655';
  const round = n => Math.round(n*100)/100;
  const at = (x,y,body,a=0) =>
    `<g transform="translate(${round(x)} ${round(y)}) rotate(${round(a)})">${body}</g>`;
  const path = (d,fill='none',attr='') => `<path d="${d}" fill="${fill}" ${attr}/>`;
  const flat = (d,fill) => path(d,fill,'stroke="none"');
  const line = (d,w=1.8,color=ink) => path(d,'none',`stroke="${color}" stroke-width="${w}"`);
  const oval = (x,y,rx,ry,fill,attr='') =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${attr}/>`;
  const spot = (x,y,r,fill) => oval(x,y,r,r,fill,'stroke="none"');
  const box = (x,y,w,h,r,fill,sw=3) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke-width="${sw}"/>`;
  const ease = (t,a,b) => {
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  };
  const sparkle = path('M0-9Q1-1 7 0Q1 1 0 9Q-1 1-7 0Q-1-1 0-9Z',lemon,'stroke-width="2"');

  // The feet stay planted. Only the writing surface and its contents slope.
  const foot = path('M-3-22H5L4-6Q7 0 0 0H-19Q-23-4-16-5Q-17-10-10-8L-4-6Z',gold)+
    line('M-16-5l6 1m3-2 2 2',1.5);
  const legs = oval(0,-3,76,4.5,ink,'stroke="none" opacity=".14"')+
    at(-7,-1,foot)+at(29,-1,foot)+
    path('M-56-29L-48-28-51-6Q-47 0-55 0H-61Q-66-4-61-8Z M48-35H57L61-8Q66-4 61 0H55Q48 0 51-6Z',wood)+
    line('M-59-7h7M52-7h8',2)+line('M-55-15l-1 5m111-7 1 6',2,oak);
  const bureau =
    path('M-62 2H62V13Q62 18 56 18H-57Q-62 18-62 13Z',wood)+
    box(-39,4,78,12,3,oak,2)+oval(0,11,5,3.8,gold,'stroke-width="2"')+
    line('M-57 11h7m14-1h12m4 0h3m41 2h10m13 1q5-4 10-2',1.5)+
    path('M-74 0H74V6Q74 9 70 9H-70Q-74 9-74 5Z',wood)+
    line('M-68 5h12m5 0h4m81 0h17m4 0h5',1.5)+
    path('M-74 1L-62-12H61L74 1Z',oak)+
    flat('M-68-1L-60-10H50L60-1Z','#f4bd69')+
    line('M-64-4h19M53-7h7',1.5)+
    // A curled application with a blank space to the right for the seal.
    path('M-39-10H56L48 1H-15L-17 8Q-18 12-23 12H-52Q-47 10-47 5Z',white,'stroke-width="2"')+
    path('M-52 12Q-58 12-55 6H-26Q-28 12-22 12Z',cream,'stroke-width="1.8"')+
    line('M-36-6h11m6 0h4M-41 0h17m-14 3h7M-9-5H3m5 0h9',1.4,deep);
  const seal = oval(37,-4,12,4,cream,`stroke="${coral}" stroke-width="2"`)+
    line('M31-5l5 4 9-8',2.6,coral);

  // The nib is the pivot. Its tip stays on the page as the barrel rocks.
  const pen =
    path('M0 0L-5-8-3-15H3L5-8Z',gold,'stroke-width="2"')+
    line('M0-1v-6',1.35)+spot(0,-7,1.3,ink)+
    box(-3.6,-47,7.2,34,3,deep,2.4)+box(-4.5,-39,9,4,1,gold,1.8)+
    line('M-1-43v2m0 9v8',1.5,white)+line('M2-37v8',2,gold)+
    path('M4-24C10-21 7-14 2-16Q-2-12-5-16Q-10-14-10-20Q-11-25-6-27',white,'stroke-width="2.4"')+
    line('M-5-16l-1-4m8 4-1-4',1.6);
  function writing(mood,t) {
    const busy=mood==='idle' || mood==='inspect';
    const scribble=busy ? Math.sin(t*9)*Math.cos(t*2) : 0;
    const nib=-32+scribble*4;
    const tilt=mood==='cat' ? -56+3*Math.sin(15*t) : mood==='miss' ? -53 : -36+scribble*5;
    return path('M-15-61C-28-67-35-56-46-57Q-51-48-41-46Q-24-44-13-52',white)+
      flat('M-41-49Q-28-48-17-57L-15-52Q-26-45-41-47Z',shade)+
      line('M-28-56q4 1 6-2')+
      at(nib,-37-scribble*.8,pen,tilt);
  }

  const tie =
    path('M-18-8L-3-5 16-9 12 7 1 3-10 8Z',cream,'stroke-width="2.3"')+
    path('M-2-3C-18-14-23-12-20-2Q-23 13-4 4L3 4Q21 15 19 1Q22-13 3-4Z',coral)+
    flat('M-19 2Q-13 6-5 0L-6 4Q-20 11-19 2M5 1Q13 7 18 4Q17 12 5 4Z',red)+
    line('M-12-3l7 3-6 3M11-3L5 0l6 3',1.6)+
    box(-5,-5,10,11,3,gold,2.5)+line('M-2-2h3',1.6,lemon);
  const cap =
    // Two obstinate feathers escape the green eyeshade.
    path('M-8-19Q-5-27 4-28L1-31Q10-33 14-26Q19-30 25-28L21-24Q28-24 29-19L22-16Z',white)+
    line('M7-26l4 4m6-2 2 2')+
    path('M-22-17Q-1-29 26-19Q32-16 30-7Q13-15-21-9Z',teal)+
    flat('M-18-14Q5-20 29-12L29-9Q11-15-18-11Z',deep)+
    line('M-12-18q11-4 21-2m4 0 4 1',2,white)+
    path('M24-11Q-2-16-31-9C-42-7-48-12-38-16Q-25-23 24-11Z',deep,'stroke-width="2.5"')+
    line('M-38-13q5 2 14-1',1.7,teal)+
    oval(24,-12,4.3,4.3,gold,'stroke-width="2"')+spot(23,-13,1.3,white);

  function bill(mood,t) {
    const honk=mood==='cat', cold=mood==='miss';
    const gap=honk ? 11+2*Math.sin(17*t) : cold ? 4+2.5*Math.sin(42*t) : 0;
    const jaw=round(19+gap);
    let mouth=path(`M-54 9Q-48 ${jaw+3} -33 ${jaw}Q-17 ${jaw-1} -13 9Z`,ochre);
    if(honk) {
      mouth+=path(`M-52 10Q-40 ${jaw+1} -26 ${jaw-5}Q-16 21-14 9Z`,ink,'stroke-width="2"')+
        flat(`M-40 ${jaw-6}Q-33 ${jaw-13} -25 ${jaw-7}Q-30 ${jaw-2} -40 ${jaw-6}Z`,coral);
    } else if(cold) {
      mouth+=path(`M-51 10Q-42 ${jaw-1} -30 ${jaw-3}Q-20 ${jaw-4} -15 10Z`,white,'stroke-width="2"')+
        line(`M-42 14l1 ${round(gap+1)}M-34 14v${round(gap+2)}M-26 13l-1 ${round(gap+1)}`,1.5);
    }
    return mouth+
      path('M-17-3Q-23-6-28 0C-34 6-44 6-52 4Q-60 3-55 10C-49 17-28 15-13 10Q-17 5-17-3Z',gold)+
      flat('M-53 10Q-29 12-17 6L-15 9Q-41 17-53 10Z','#f5a12f')+
      line('M-51 8q6 2 11 0',2.2,lemon)+oval(-28,5,3,1.7,ink,'stroke="none"')+
      line(mood==='success'?'M-17 11q6-1 7-6':'M-16 11l4-2',2.2);
  }

  function eye(mood,t) {
    if(mood==='miss')return line('M-8-6l12 6-12 5M-10-10l11 3',3);
    if(mood==='success')return line('M-7 3Q-1-7 6 2M-6-7q4-4 9-1',3);
    if(mood==='idle' && t%3.8>3.64)return line('M-8 1q7 5 14-1M-6-6l10-2',2.8);
    const alarm=mood==='cat', study=mood==='inspect', watch=mood==='watch';
    const px=round(alarm ? -3 : watch ? -4+Math.sin(4*t)*2 : study ? -5 : -3);
    const py=round(alarm ? -2 : watch ? Math.cos(5*t)*2 : study ? 0 : 2);
    const r=alarm ? 2.6 : study ? 4.7 : 3.8;
    let face=oval(0,0,alarm?11:8,alarm?11:8,white,'stroke-width="2.3"')+
      spot(px,py,r,ink)+spot(round(px-1),round(py-1.3),1.1,white);
    if(alarm)face+=line('M-10-13q5-6 12-3',2.6);
    else if(study)face+=line('M-11-10l13 3',3.3);
    else if(watch)face+=line('M-9-7l13-3',2.7);
    else face+=path('M-9 0Q-7-11 0-9Q7-9 8-2Z',cream,'stroke-width="2"')+line('M-7-7l11-3',2.5);
    return face;
  }

  const glass =
    oval(0,0,12.4,12.4,'#98e2d5','fill-opacity=".18" stroke-width="5"')+
    oval(0,0,12.4,12.4,'none',`stroke="${gold}" stroke-width="2.4"`)+
    line('M2-9q5 1 6 5M8 0v1',2.1,white)+
    oval(11,8,2.8,2.8,gold,'stroke-width="1.8"');

  function portrait(mood,t,impact) {
    const alarm=mood==='cat', study=mood==='inspect', watch=mood==='watch';
    const cold=mood==='miss', proud=mood==='success';
    const breath=Math.sin(t*2.7);
    const shake=cold ? Math.sin(t*42) : 0;
    const x=-12+(watch ? -6+Math.sin(t*3) : study ? -5 : alarm ? 4 : shake);
    const y=-99+(alarm ? -4-Math.sin(17*t) : cold ? 3+shake : proud ? -2+impact*4 : breath*1.6);
    const angle=alarm ? 11+2*Math.sin(13*t) : cold ? -6+2*shake : proud ? 10-6*impact :
      watch ? -5+2*Math.sin(4*t) : study ? -4 : 4+breath*1.5;

    // Project the head's two open ends into desk space so the long neck
    // bends continuously, including when seeking straight to a reaction.
    const a=angle*Math.PI/180, cos=Math.cos(a), sin=Math.sin(a);
    const point=(u,v)=>[round(x+u*cos-v*sin),round(y+u*sin+v*cos)];
    const breast=path(`M${point(-7,21)}C${point(-2,30)} -27-66 -24-47
      C-22-23 31-17 54-39Q69-44 76-61L65-58Q73-66 72-73
      Q60-63 48-65C27-70 ${point(17,30)} ${point(21,21)}`,white)+
      flat(`M${point(14,20)}Q7-62 28-55Q49-48 65-56Q47-33 13-39L-5-49Q8-61 ${point(14,20)}Z`,shade)+
      line('M55-53q6-1 10-5m-8 10 5-2',1.8);
    const tilt=alarm ? 12 : cold ? -8 : study ? 7 : watch ? -5 : proud ? 4 : 0;
    const head=at(x,y,
      path('M-7 21C-21 20-26 12-23-2Q-20-23 3-23C18-24 29-17 30-3Q30 3 35 6L30 7Q31 13 35 15L28 15Q26 20 21 21',white)+
      flat('M24-8Q26 5 32 6L27 7Q28 11 31 13L26 13Q23 19 20 21H13Q25 12 24-8Z',shade)+
      oval(16,10,5.5,3.2,'#ffb48c','stroke="none"')+line('M15 8l-1 3m5-3-1 2',1.3,coral)+
      bill(mood,t)+eye(mood,t)+at(0,alarm ? -3 : study ? -2 : 0,cap,tilt),angle);

    const lift=study ? .8+.2*ease(t,0,.32)+.03*breath : 0;
    const [gx,gy]=point(alarm ? 21 : 18*lift,alarm ? 11+Math.sin(10*t)*2 : -10*lift);
    const chain=`M${gx+11} ${gy+8}C${gx+18} ${gy+31} 23-58 20-69`;
    const monocle=line(chain,3.1)+line(chain,1.45,gold)+
      oval(20,-69,3.3,3.3,gold,'stroke-width="1.8"')+
      at(gx,gy,glass,alarm ? -12 : 0);
    const scrutiny=study ?
      path(`M14-55Q33-57 ${gx+20} ${gy+13}Q${gx+20} ${gy+6} ${gx+14} ${gy+6}
        Q${gx+8} ${gy+7} ${gx+10} ${gy+13}C${gx+2} ${gy+18} 17-78 11-69Q6-60 14-55Z`,white)+
      line(`M${gx+10} ${gy+13}l5 1m-7 6 6 1M16-67q4 1 7-3`)+
      at(gx+10,gy-9,sparkle,9) : '';
    return {body:breast+head+monocle+scrutiny, bow:at(-6,-59+breath*.6,tie,angle*.45)};
  }

  const stamp =
    path('M-6-11C-3-22-15-23-13-34C-11-48 11-48 13-34C15-23 3-22 6-11Z',coral)+
    flat('M7-39Q19-29 5-24L4-16H-2Q-4-24 4-28Q9-31 7-39Z',red)+
    line('M-8-34q1-5 6-5',3,cream)+
    box(-9,-17,18,6,2,gold,2.3)+box(-19,-7,38,7,2,red,2.3)+
    box(-22,-13,44,9,3,oak)+
    line('M-17-9h13m5 1h5m5 0h6',1.6)+line('M-14-2h10',1.2,coral);
  function stamping(mood,t,impact) {
    const approved=mood==='success', hold=mood!=='inspect';
    const rise=approved ? 19+7*ease(t,0,.16)-26*ease(t,.16,.29)+17*ease(t,.35,.58) :
      mood==='cat' ? 8+Math.sin(17*t)*2 : mood==='watch' ? 3+Math.sin(t*4) : 0;
    const y=round(-42-rise);
    const reach=hold ?
      path(`M13-51Q22-46 36 ${y-17}L38 ${y-27}Q23 ${y-30} 14-67Q7-61 13-51Z`,white)+
      line('M16-56q4 2 7-2') : '';
    const grip=hold ?
      path('M-17-25Q-12-30-6-27Q-1-28 0-24Q2-21-1-19Q-1-15-7-15L-13-15Q-17-16-19-19',white,'stroke-width="2.5"')+
      line('M-1-19l-5-1m6-4-6-1',1.8) : '';
    let flourish='';
    if(approved) {
      flourish=at(62,-118+Math.sin(t*5)*2,sparkle,-12)+at(73,-91+Math.cos(t*5)*2,sparkle,13);
      if(impact>.05)flourish+=line('M17-46l-7-2m8 7-6 2M69-51l8-5m-7 10 10-1',2.7,coral);
    }
    if(mood==='cat')flourish=at(53,-115+2*Math.sin(t*14),
      path('M-3 5L-7-14Q-8-21 1-20Q9-20 7-14L3 5Z',coral)+oval(0,14,4.7,4.7,coral)+
      line('M-15 2l-7-9M14 1l8-10m-5 18 9-2',3),6);
    if(mood==='miss')flourish=at(35,-97+Math.sin(t*42),
      line('M-5-10l5 6-5 5 5 6M4-8l5 5-5 5 4 5',2.5,deep))+
      at(-76,-81+Math.cos(t*42),line('M4-8l-5 5 5 5-5 5',2.5,deep));
    return reach+at(43,y,stamp+grip,-4+rise*.32)+flourish;
  }

  function draw(mood='idle',t=0) {
    const impact=mood==='success' ? ease(t,.22,.29)*(1-ease(t,.32,.49)) : 0;
    const imprint=mood==='success' && t>=.29 ? seal : '';
    const {body,bow}=portrait(mood,t,impact);
    return `<g fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">`+
      legs+body+at(0,-35,bureau+imprint,-4)+writing(mood,t)+stamping(mood,t,impact)+bow+'</g>';
  }

  const hints={
    glove:'Aim the arrow. A passing ball gets a knuckle sandwich.',
    parasol:'Land on the canopy. Tilt it to steer the grand exit.',
    magnet:'Face the open poles toward the ball. How attractive!',
    portal:'Tea for two! Pair the cups and turn the exit to aim.',
    copier:'Hit the copier. Out drops one steel stunt double.',
    bubble:'Catch the soap jet. Gravity takes a one-second tea break.'
  };
  function advice(mood,partType) {
    if(mood==='cat')return 'Mind the cat! Even a spare steel ball can wake it.';
    if(mood==='miss')return 'Scrub back to the first wrong turn. Nudge the culprit.';
    if(mood==='success')return 'Approved! Try fewer parts for a gold seal.';
    if(Object.hasOwn(hints,partType))return hints[partType];
    if(mood==='watch')return 'Follow the red ball. Only red can ring a gold bell.';
    if(mood==='inspect')return 'Pick a part. I shall examine its qualifications.';
    return 'Send red through gold. Let sleeping cats lie.';
  }
  globalThis.GooseExaminer={draw,advice};
})();

/* A breakfast coronation. The replay clock is the only input to the drawing. */
(() => {
  'use strict';
  const ink = '#192f3b', cream = '#fff5d9', white = '#fffdf1', gold = '#ffc449';
  const coral = '#f15b42', teal = '#218780', mint = '#5cc1ae', red = '#bd402e';
  const brass = '#da812a', lemon = '#ffe387', blue = '#b7d8ce', slate = '#527981';
  const duration = 4.8;
  const ring = .36, whack = 1.05, click = 1.27, pop = 1.82;
  const knock = 2.32, collar = 3.3, crown = 3.92;
  const unit = n => Math.max(0, Math.min(1, n));
  const phase = (t, a, b) => unit((t-a)/(b-a));
  const smooth = u => u*u*(3-2*u);
  const ease = (t, a, b) => smooth(phase(t,a,b));
  const arch = u => 4*u*(1-u);
  const rad = a => a * Math.PI / 180;
  const round = n => Math.round(n*1000)/1000;
  // A finite recoil. Both ends are at rest, including when seeking past a cue.
  const recoil = (t,a,b,turns=1) => {
    const u = phase(t,a,b);
    return Math.sin(2*Math.PI*turns*u)*(1-u)*(1-u);
  };

  const g = (transform, body) => `<g transform="${transform}">${body}</g>`;
  const at = (x,y,body,a=0,sx=1,sy=sx) =>
    g(`translate(${round(x)} ${round(y)}) rotate(${round(a)}) scale(${round(sx)} ${round(sy)})`,body);
  const fade = (alpha, body) => alpha > 0 ? `<g opacity="${round(alpha)}">${body}</g>` : '';
  const path = (d,fill='none',attr='') => `<path d="${d}" fill="${fill}" ${attr}/>`;
  const flat = (d,fill) => path(d,fill,'stroke="none"');
  const line = (d,w=2,color=ink) => path(d,'none',`stroke="${color}" stroke-width="${w}"`);
  const oval = (x,y,rx,ry,fill,attr='') =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${attr}/>`;
  const dot = (x,y,r,fill) => oval(x,y,r,r,fill,'stroke="none"');
  const disc = (x,y,r,fill) => oval(x,y,r,r,fill);
  const box = (x,y,w,h,r,fill,attr='') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${attr}/>`;
  const bolt = (x,y,r=5) => at(x,y,oval(0,0,r,r,cream,'stroke-width="2"')+
    line(`M${-r/2} ${r*.4}l${r} ${-r*.8}`,1.7));
  const shadow = (x,y,w,h=7) => oval(x,y,w,h,ink,'stroke="none" opacity=".14"');
  const glint = (x,y,s,a=0) => at(x,y,path('M0-12Q2-2 9 0Q2 2 0 12Q-2 2-9 0Q-2-2 0-12Z',lemon,'stroke-width="2"'),a,s);
  const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('');

  // Two compound paths keep the grid light without SVG definitions or IDs.
  const grid = step => line(
    repeat(Math.ceil(1120/step),i=>`M${round(i*step)} 0v470`)+
    repeat(Math.ceil(470/step),i=>`M0 ${round(i*step)}h1120`),1,teal);
  const paper = box(0,0,1120,470,0,'#fffae9','stroke="none"')+
    fade(.085,grid(22.4))+fade(.085,grid(112))+
    fade(.36,line('M23 421H1097M49 430h48m13 0h8M276 431h63m7 0h15M513 430h28m11 0h5M859 433h32m9 0h92m19 0h16',1.8,slate))+
    shadow(177,419,146)+shadow(420,420,65)+shadow(593,419,111)+shadow(957,420,130);

  function burst(t,start,x,y,size,angle=0) {
    const u = phase(t,start,start+.31);
    if (!u || u===1) return '';
    const rays = repeat(9,i=>at(0,0,
      path('M-3-25L0-46 4-25Z',i%3 ? gold : coral,'stroke-width="2"'),
      40*i+(i%2)*5,i%2 ? 1 : .76));
    return fade(1-smooth(phase(u,.42,1)),at(x,y,rays,angle,size*(.4+u)));
  }

  const marble = disc(0,0,20,coral)+
    flat('M-18 2Q-2 23 18-3C19 19-12 30-18 2Z',red)+
    line('M-13-4Q-11-12-4-13',4.5,white)+dot(2,-13,1.8,white)+line('M9 10l3-4',1.8);
  const positionOfBall = t => {
    if (t<ring) {
      const u = phase(t,0,ring);
      return [24+92*u,65+126*u*u];
    }
    const u = phase(t,ring,.98);
    return [38+78*Math.pow(1-u,1.6),191+160*u-99*arch(u)-10*arch(phase(t,.98,1.16))];
  };
  function ball(t) {
    const [x,y] = positionOfBall(t);
    const squash = .19*arch(phase(t,ring,ring+.09))+.11*arch(phase(t,.98,1.06));
    const trail = repeat(4,i=>{
      const ago = t-.032*(i+1);
      if (ago<=0 || ago>.96 || (ago<ring && t>ring)) return '';
      const [tx,ty] = positionOfBall(ago);
      return fade(.45-i*.09,dot(round(tx),round(ty),7-i,coral));
    });
    return trail + at(x,y+20*squash,marble,0,1+squash,1-squash);
  }

  const dome = box(-4,-51,8,24,2,brass)+
    box(-16,-55,32,8,4,gold)+line('M-10-52H1',2,white)+
    path('M-46 17C-40 7-46-29-8-34Q-1-36 8-34C45-30 41 6 46 17Z',gold)+
    flat('M5-33Q39-31 40 4L43 15H17Q36-9 5-33Z',brass)+
    flat('M-37 12Q-10 8 34 11L43 16H-43Z',lemon)+
    line('M-30-2Q-27-19-13-23',6,white)+dot(-6,-25,2.4,white)+
    line('M23 6l7-9m-2 10 5-6M-38 10Q-9 7 11 9',1.7)+
    box(-50,14,100,12,6,gold)+line('M-42 18h54m7 0h8',2.4,cream)+
    box(-45,26,90,7,3,brass)+line('M-34 29h32',1.7,lemon);
  const cup = path('M14 352Q17 379 31 381H48Q62 375 63 352Z',teal)+
    flat('M38 378Q55 365 54 354H61Q58 373 47 379Z',slate)+
    line('M22 360q2 9 8 12',2.8,cream)+box(10,348,57,9,4,gold);
  function bell(t) {
    const press = arch(phase(t,ring,ring+.14));
    const wobble = recoil(t,ring,1.14,5);
    const waves = at(116,260,[-1,1].map(side=>at(0,0,
      line('M51-38Q62-29 63-14M60-48Q77-35 77-18',3.3,teal)+
      line('M50-54l7-9M70-55l10-6',3,brass),0,side,1)).join(''));
    return ball(t)+cup+
      box(61,299,111,12,5,ink)+line('M69 303h38m7 0h8',2.4,white)+
      at(116,299,g('translate(0 -33)',dome),wobble*8,1+.06*press,1-.11*press)+
      burst(t,ring,116,209,1.1,13)+fade(arch(phase(t,ring,1.03)),waves);
  }

  // The connecting rod runs between two eccentric pins, both on visible wheels.
  const cog = path(repeat(12,i=>[[-.5,27],[-.29,27],[-.22,33],[.22,33],[.29,27]]
    .map(([offset,r],j)=>{
      const a = rad((i+offset)*30);
      return (i||j?'L':'M')+round(r*Math.cos(a))+' '+round(r*Math.sin(a));
    }).join(''))+'Z',gold)+
    disc(0,0,21,brass)+disc(0,0,16,gold)+
    repeat(4,i=>at(0,0,dot(0,-11,3.8,ink),90*i))+bolt(0,0,6);
  const foundation =
    // Footed cast-iron base and catch trough.
    box(73,403,20,16,5,ink)+box(239,403,20,16,5,ink)+
    path('M35 378H50Q55 387 78 374L88 391H57Q35 391 35 378Z',gold)+
    path('M66 401V320Q66 307 77 307H151L182 332L201 293Q223 257 245 294L263 401Z',teal)+
    flat('M69 397L71 327Q72 316 83 316H148L181 341Q150 322 98 325Q75 326 76 389Z',mint)+
    line('M75 354v-23q0-12 11-12h14M237 295l9 54',3,cream)+
    box(64,391,203,12,4,mint)+box(55,401,219,11,4,teal)+
    line('M67 405h46m8 0h17',2.5,blue)+bolt(78,395,3.5)+bolt(253,395,3.5)+
    line('M218 360l-9 15m18-15-9 15m18-15-9 15',3.7)+
    disc(121,355,36,ink)+disc(222,294,30,ink);
  const mallet =
    path('M-8-10L96-7V7L-8 10Q-18 0-8-10Z','#ca7235')+
    flat('M14-7L90-5V-1H12Z','#f4ac52')+
    line('M31 3l28-1m6 0h5M44-4h13',1.7)+
    box(77,-10,14,20,3,gold)+line('M83-8V8',1.8)+
    box(87,-28,44,55,7,coral)+flat('M115-26H124Q129-26 129-19V24H115Z',red)+
    box(85,-32,48,9,4,teal)+box(85,22,48,9,4,teal)+
    line('M92-28h18m-18 54h18',2.4,blue)+line('M94-14V6',3.5,white)+
    path('M110-16L100 3H109L105 16L121-5H112L117-16Z',gold,'stroke-width="2.1"')+
    disc(0,0,17,teal)+bolt(0,0,8);
  function hammer(t) {
    const wind = ease(t,ring,.65), swing = phase(t,.65,whack);
    const drive = ease(t,whack,click);
    const angle = -83-19*wind+102*swing*swing+21*drive
      -78*ease(t,click,1.67)+10*recoil(t,1.63,2.11,1.5);
    const wheel = 26+102*wind+126*swing+34*drive;
    const pin = (x,y,r,a) => [round(x+r*Math.cos(rad(a))),round(y+r*Math.sin(rad(a)))];
    const left = pin(121,355,19,wheel), right = pin(222,294,21,angle+152);
    const rod = `M${left.join(' ')}L${right.join(' ')}`;
    const tilt = Math.atan2(right[1]-left[1],right[0]-left[0])*180/Math.PI;
    const sleeve = at(...left,box(10,-9,48,18,4,teal)+box(50,-10,9,20,2,gold)+
      line('M16-4H43',2.4,cream)+line('M19 4h15',1.8),tilt);
    const sweep = fade(arch(phase(t,.78,whack)),
      line('M248 152Q339 166 364 252M274 144Q342 165 368 226',3,brass)+
      line('M292 187Q327 207 343 247',2.2));
    return at(121,355,cog,wheel)+at(222,294,cog,angle,.83)+
      line(rod,13)+line(rod,7,blue)+sleeve+bolt(...left,6)+bolt(...right,6)+
      sweep+at(222,294,mallet,angle);
  }

  const seesawBase = path('M377 412L404 350Q417 334 430 350L457 412Z',gold)+
    flat('M418 360L429 353L454 410H438Z',brass)+
    path('M402 403L416 374L430 403Z',teal,'stroke-width="2.4"')+
    box(374,407,86,11,4,teal)+bolt(388,412,3.3)+bolt(445,412,3.3);
  const beam = box(-102,-8,204,16,5,coral)+
    line('M-92-4H78m4 0h9',2.6,cream)+line('M-56 4h20m62 0h42',1.8)+
    box(-110,-15,43,12,4,teal)+line('M-104-11h23',2.1,mint)+
    box(74,-9,25,18,4,gold)+bolt(86,0,5)+disc(0,0,14,gold)+bolt(0,0,7);
  function lever(t) {
    const u = ease(t,whack,click), release = ease(t,pop,pop+.27);
    const angle = 12-26*u+21*release+5*recoil(t,pop+.24,2.55,2);
    const y = round(357+86*Math.sin(rad(angle))-9);
    return seesawBase+
      at(501,y,box(-4,-26,8,22,3,slate)+box(-18,-12,39,12,5,gold)+
        line('M-12-8H6',2,white)+box(-7,-28,31,9,3,teal))+
      at(417,357,beam,angle)+
      burst(t,whack,331,325,1.05)+burst(t,click,502,328,.84,20);
  }

  // Sliced along the hole. The back crust can pass behind the goose while
  // the front crust goes over its bill, with no masks or shared definitions.
  const crust = '#ad542c', toast = '#e9903d', crumb = '#ffdb89';
  const flecks = (spots) => spots.map(([x,y,r])=>
    oval(x,y,r,r*.75,brass,'stroke="none"')).join('');
  const toastBack =
    path('M-54 1V-13C-79-32-53-66-17-59Q0-63 17-59C53-66 79-32 54-13V1H31Q31-26 0-26T-31 1Z',crust,'stroke="none"')+
    path('M-54 1V-13C-79-32-53-66-17-59Q0-63 17-59C53-66 79-32 54-13V1', 'none')+
    flat('M-50 1L-50-16C-72-38-44-57-14-55Q0-59 14-55C45-57 72-38 50-16V1H31Q31-26 0-26T-31 1Z',toast)+
    flat('M-43 1L-43-19C-60-34-41-51-14-48Q0-52 14-48C41-51 60-34 43-19V1H31Q31-26 0-26T-31 1Z',crumb)+
    line('M-46-29Q-49-42-26-43m7 0 6 1',3.3,cream)+
    line('M-31 1Q-31-26 0-26T31 1',3.2)+
    line('M-28-15Q-22-29-3-30M7-30Q26-27 31-12',2.4,brass)+
    flecks([[-36,-25,2.4],[-29,-34,1.9],[-8,-42,2],[9,-37,2.8],[34,-24,2],[38,-30,3],[28,-39,1.8]]);
  const toastFront =
    flat('M-54 0V41Q-54 56-40 56H40Q54 56 54 41V0H31Q29 28 0 28T-31 0Z',crust)+
    flat('M-50 0V39Q-50 50-39 50H39Q50 50 50 39V0H31Q29 28 0 28T-31 0Z',toast)+
    flat('M-43 0V35Q-43 43-35 43H35Q43 43 43 35V0H31Q29 28 0 28T-31 0Z',crumb)+
    path('M-54 0V41Q-54 56-40 56H40Q54 56 54 41V0M31 0Q29 28 0 28T-31 0')+
    line('M-27 21Q-13 34 8 31M16 29Q27 25 31 16',2.6,brass)+
    line('M-38 12v18q0 7 6 7',3,cream)+
    flecks([[-36,4,2.4],[-30,29,2.4],[-13,37,2],[13,36,2.4],[37,13,2.2],[32,31,3],[36,25,1.5]])+
    line('M36 49l4-4m3 2 3-4m-89 3 2 3',1.7);
  function slicePose(t) {
    const launch = phase(t,pop,knock), fly = phase(t,knock,collar);
    const charge = ease(t,click,1.51);
    const land = recoil(t,collar,3.83,1.7);
    const thread = ease(t,2.79,3.05), settle = ease(t,3.06,collar);
    const x = 595+65*launch*launch+250*(fly+fly*fly*(1-fly));
    const y = 307+22*charge-276*launch+105*launch*launch+95*fly-109*arch(fly)+13*land;
    const angle = 8*launch-13*arch(launch)+345*ease(t,knock,3.08)+11*land;
    return body=>at(x,y,body,angle,.93+.23*thread-.1*settle,
      .94-.54*thread+.34*settle-.14*land);
  }

  const toasterBack =
    box(530,393,31,24,7,ink)+box(631,393,31,24,7,ink)+
    box(513,279,165,92,27,teal)+box(523,274,145,27,13,blue)+
    box(531,280,128,15,7,ink)+line('M536 284H654',2.8,brass);
  const toasterFront =
    path('M505 328Q505 295 531 289H660Q685 294 685 328V384Q685 403 665 403H525Q505 403 505 384Z',mint)+
    flat('M653 291Q683 296 683 327V384Q682 401 662 401H523Q508 401 507 385V370Q527 380 568 380H628Q662 379 662 345V312Z',teal)+
    path('M532 289H658L668 298H521Z',cream,'stroke-width="2.3"')+
    line('M518 330Q518 314 528 308M518 340v6',4.2,white)+
    box(505,380,180,21,8,teal)+line('M509 386h170',2.6,blue)+
    bolt(518,393,4)+bolt(672,393,4)+
    line('M559 393h72m-58 4h39',1.5)+
    path('M528 339H569V360H540Z',gold)+path('M662 339H621V360H650Z',gold)+
    line('M533 346h32m-28 7h28m92-7h-32m28 7h-28',2)+
    disc(595,346,35,teal)+disc(595,346,30,cream)+
    path('M608 326Q619 331 619 346H611Q611 338 604 333Z',coral,'stroke="none"')+
    repeat(9,i=>at(595,346,line('M0-24v5',2.5),-100+25*i))+
    line('M582 358h26m-20 5h14',2)+
    box(645,307,23,17,8,ink,'stroke-width="2"');
  function appliance(t,slice) {
    const u = phase(t,click,pop), jump = arch(phase(t,pop,pop+.24));
    const jolt = recoil(t,pop,pop+.49,2.3);
    const needle = -93+180*u-163*ease(t,pop,2.07)+22*jolt;
    const heat = repeat(3,i=>at(566+29*i,257-17*u-(i%2)*8,
      line('M0 0C-14-11 13-21 0-32',3,brass)));
    const shake = 2*u*Math.sin(10*Math.PI*u);
    const pose = body => at(595+shake,417-8*jump,g('translate(-595 -417)',body),
      2*jolt,1+.04*jump,1-.045*jump);
    const gauge = at(595,346,path('M-3 3L0-21L3 3Z',coral,'stroke-width="2"')+
      disc(0,0,4,ink),needle);
    const light = oval(656,315,8,5,u>0 && t<pop+.2 ? coral : gold,'stroke="none"')+dot(653,313,1.8,white);
    return pose(toasterBack)+fade(arch(u),heat)+
      burst(t,pop,595,275,1.8)+
      (t<knock ? slice(toastBack+toastFront) : '')+
      pose(toasterFront+gauge+light);
  }

  const stand =
    shadow(762,418,47)+box(730,400,65,16,6,teal)+box(741,388,42,15,5,gold)+
    box(754,191,16,207,6,gold)+line('M759 209v160',3,cream)+
    box(747,267,30,18,4,teal)+bolt(762,276,5)+
    line('M763 232l5-6m-5 15 5-6',1.8);
  const saucer =
    path('M-36-10Q-29 5-7 5H7Q29 5 36-10Z',blue)+
    box(-39,-15,78,8,4,white)+line('M-29-11H30',1.9,teal)+
    disc(0,0,10,teal)+bolt(0,0,4);
  function butterStand(t) {
    const flip = -27*arch(phase(t,knock,knock+.34))+9*recoil(t,knock+.34,3.25,2);
    return stand+at(762,194,saucer,flip);
  }

  // Toast crumbs follow separate little ballistic arcs, never a random spray.
  function crumbs(t,start,x,y,spread) {
    const u = phase(t,start,start+.59);
    if (!u || u===1) return '';
    return fade(1-smooth(u),repeat(8,i=>{
      const dx = (i-3.5)*spread, h = 21+(i*29)%50;
      return at(x+dx*u,y+96*u*u-arch(u)*h,
        path('M-3-2L2-3L4 1L0 3L-3 2Z',i%2?toast:crumb,'stroke-width="1.5"'),
        43*i+u*(240+55*i),.6+(i%3)*.25);
    }));
  }

  function swishes(t) {
    const rise = arch(phase(t,1.99,2.4));
    const turn = arch(phase(t,2.58,3.2));
    const drop = arch(phase(t,3.47,crown));
    return fade(rise,line('M548 252Q546 206 571 169M562 238Q565 216 574 199',3,brass))+
      fade(turn,line('M650 122Q699 65 775 66M678 115Q714 82 754 81',2.8,teal))+
      fade(drop,line('M990 38Q991 83 953 113M1001 62Q997 84 979 100',2.7,brass));
  }

  const foot = path('M-5-26H8L10-7Q24-1 16 6Q9 9 2 7Q-3 12-10 8Q-28 11-27 4L-32 0Q-31-7-17-5L-6-10Z',gold)+
    flat('M-5-23L6-23L8-10L-7-9Z',brass)+line('M-22 0l10 2m4-2 7 3',1.8);
  const dais =
    box(854,397,23,22,6,teal)+box(1045,397,23,22,6,teal)+
    path('M838 392Q829 377 858 377L1057 377Q1088 377 1082 392L1070 406H850Z',coral)+
    flat('M839 391Q960 405 1081 391L1069 404H850Z',red)+
    line('M838 390Q963 399 1081 390',3.3)+line('M838 390Q963 399 1081 390',1.6,lemon)+
    box(841,404,239,9,4,gold)+line('M856 407h29m10 0h8',1.8,white)+
    shadow(946,383,82,5)+at(919,376,foot,-4)+at(992,376,foot,2);

  const mantle =
    path('M923 256Q969 237 1006 264L1055 258Q1061 302 1094 349Q1101 358 1088 364Q1033 385 960 349Q936 328 923 256Z',coral)+
    flat('M942 278Q983 304 1035 282Q1031 324 1089 357Q1026 379 965 347Z',red)+
    line('M974 314Q1007 345 1042 349M1038 308Q1050 337 1079 349',2.2)+
    line('M986 327Q1008 345 1028 348',2.6,gold)+
    path('M959 340Q1018 374 1085 349Q1093 344 1097 351Q1105 356 1097 363Q1098 371 1087 371Q1080 378 1071 375Q1061 382 1053 378Q1043 383 1035 378Q1022 381 1016 376Q1006 380 999 373Q989 376 982 368Q971 370 966 363Q955 362 953 354Q948 348 959 340Z',white)+
    repeat(6,i=>at(978+i*21,356+11*Math.sin(i*.72),
      flat('M0-5L-3 3L0 2L3 4Z',ink),-19+7*i));
  const wing =
    path('M-12 23C-34 2-17-31 17-28Q62-24 100-53Q107-33 86-17Q99-22 107-28Q112-8 85 6Q99 4 104 1Q96 29 62 29Q70 33 76 33Q37 58-12 23Z',white)+
    flat('M-18 10Q19 37 62 19L57 25Q83 24 99 6Q88 27 57 27L69 33Q26 51-12 20Z',blue)+
    line('M16-12Q50-7 76-22M34 0Q58 5 78-6M48 13Q60 16 72 12',2.4)+
    line('M-5 0Q6 10 17 2M8 13Q19 21 29 13',2.2,slate);
  const medal =
    path('M0-10L-15-28H-5L0-20L6-28H16Z',coral,'stroke-width="2.3"')+
    disc(0,0,14,gold)+disc(0,0,10,teal)+
    path('M0-7L2-2L7-2L3 1L4 6L0 3L-4 6L-3 1L-7-2L-2-2Z',lemon,'stroke-width="1"');

  function headPose(t) {
    const duck = ease(t,2.59,2.98)-ease(t,3.04,collar);
    const admire = ease(t,4.1,4.49);
    const flinch = recoil(t,ring,.81,1.3)+recoil(t,whack,1.53,1.2);
    return {
      x: 910+6*flinch-7*arch(phase(t,pop,2.48))+5*duck,
      y: 168+4*flinch-8*arch(phase(t,pop,2.51))+41*duck+
        12*recoil(t,collar,3.78,1.4)+16*recoil(t,crown,4.35,1.6)-6*admire,
      duck, admire
    };
  }
  function gooseBody(t,head) {
    const x = round(head.x), y = round(head.y);
    // The neck bends into the fixed shoulder as the head ducks through the hole.
    const plumage = path(`M${x-26} ${y+22}C${x-22} ${y+55} 860 258 850 294
      C834 350 902 374 960 365Q1023 364 1069 299Q1087 274 1086 235
      Q1071 246 1056 246Q1076 229 1072 213Q1049 242 1016 248
      C982 247 ${x+24} 266 ${x+31} ${y+19}`,white)+
      flat(`M${x+27} ${y+10}Q${x+7} ${y+60} 938 266L982 252Q${x+21} 246 ${x+29} ${y+13}Z`,blue)+
      flat('M852 321Q872 352 916 353Q998 362 1056 311Q1029 358 962 363Q873 370 852 321Z',blue)+
      line('M864 309q1 11 11 15m-4-21q2 8 8 10M901 347q8 6 18 2',2,slate);
    const fan = 26*head.duck+17*arch(phase(t,collar,3.78))+15*head.admire;
    return dais+plumage+mantle+at(969,294,wing,-fan)+
      path('M898 273Q927 292 949 263L955 274Q932 305 894 283Z',teal)+
      at(913,309,medal,7+14*recoil(t,collar,3.98,2.5))+
      at(950,274,disc(0,0,11,gold)+disc(0,0,6,coral)+dot(-2,-2,2,white));
  }

  const headOutline =
    path('M-26 22Q-54 9-41-20Q-33-45 3-44Q19-53 31-48L25-41Q35-44 44-37L35-32Q55-10 31 19',white)+
    flat('M35-29Q35 6 9 16L26 27Q49-4 35-29Z',blue)+
    line('M22-31q9 3 10 12m-5-4 4 3',1.9,slate)+
    oval(18,6,10,5,'#ffb797','stroke="none"')+line('M14 4l-2 4m8-4-2 4',1.5,coral);
  const upperBill =
    path('M-40-11Q-54-4-75-10L-99-17Q-111-21-107-10Q-96 7-64 8Q-47 10-34 5Q-39-1-40-11Z','#ffad35')+
    flat('M-103-13Q-68 5-44-3L-40 3Q-88 12-103-13Z',gold)+
    line('M-92-10l11 4',2.8,cream)+oval(-56,-2,4,2,ink,'stroke="none"');
  const lowerBill =
    path('M-36 4L-99-6Q-89 16-57 17Q-41 17-36 4Z','#f48632')+
    line('M-87 5Q-75 12-60 12',2,brass);
  const monocle =
    oval(-9,-7,22,22,'none','stroke-width="6.8"')+
    oval(-9,-7,22,22,'none',`stroke="${gold}" stroke-width="3"`)+
    line('M-26-21q3-5 11-7',2.5,white)+
    line('M2-21l-5 5M6-16l-4 5',2.5,blue)+
    line('M7 10Q14 31 30 25Q42 22 40 5',3.5)+
    path('M7 10Q14 31 30 25Q42 22 40 5','none',`stroke="${gold}" stroke-width="2.6" stroke-dasharray="1 4"`)+
    oval(7,9,3.5,3.5,gold,'stroke-width="1.7"');
  function gooseHead(t,head) {
    const gasp = ease(t,pop,pop+.13)-ease(t,2.45,2.69)+
      ease(t,3.12,3.23)-ease(t,3.59,3.77)+arch(phase(t,crown,4.17));
    const blink = head.duck>.65 || (t>1.04 && t<1.17) || head.admire>.35;
    const glance = ease(t,knock,3.28);
    const gaze = blink ? line('M-20-5Q-10 4 0-6',3.4) :
      oval(-10,-6,9,6+6*gasp,white,'stroke-width="2.4"')+
      dot(-14+glance*3,-7-3*gasp,4.4,ink)+dot(-15+glance*3,-9-3*gasp,1.45,white)+
      (gasp<.4 ? path('M-21-7Q-16-18-4-12L0-7Z',cream,'stroke-width="2.5"') : '');
    const brow = at(-12,-34-5*gasp,
      path('M-13 3Q-4-6 10-2L12 1Q-2-1-13 3Z',ink,'stroke-width="1.7"'),-4-13*head.admire);
    const jaw = g(`rotate(${round(-16*gasp)} -36 5)`,lowerBill);
    const bill = g(`rotate(${round(4+9*head.admire-13*head.duck)} -37 1)`,
      (gasp>.01 ? path(`M-38 4L-91 0L-76 ${round(7+11*gasp)}L-42 12Z`,ink)+
        oval(-61,9+4*gasp,12,4,coral,'stroke="none"') : '')+jaw+upperBill+
      line('M-43 5q6 1 11-4',2.4));
    return at(head.x,head.y,headOutline+bill+gaze+monocle+brow);
  }

  const yellow = '#ffe95e';
  const pat =
    path('M-33-10L-19-18H32Q36-18 36-14V6L23 16H-29Q-33 16-33 12Z',yellow)+
    path('M23-8L36-16V6L23 16Z',gold,'stroke-width="2.1"')+
    path('M-32-10L-19-18H33L23-8Z','#fff6ae','stroke-width="2.1"')+
    line('M-27 8V-3H-9',3.3,white)+line('M28 6l4-4',1.8,brass);
  function butter(t,head) {
    const fly = phase(t,knock,crown);
    const x = 741+(head.x-741)*fly+119*arch(fly);
    const y = 162-51*fly-94*arch(fly)+(t>=crown ? head.y-168 : 0);
    const splat = arch(phase(t,crown,4.14)), melt = ease(t,crown,4.38);
    const turn = 354*smooth(fly)+12*recoil(t,crown,4.4,1.6);
    // A soft square of butter takes its royal duties surprisingly seriously.
    const points = path('M-32-7L-37-29L-17-17L-6-38L7-17L24-31L23-7Z',yellow)+
      line('M-27-13l-2-7m20 1 4-9',2.4,white)+
      [[-37,-30],[-6,-38],[24,-31]].map(([px,py])=>
        oval(px,py,4,4,gold,'stroke-width="2.2"')).join('')+
      path('M-6-16L1-8L-6-1L-13-8Z',coral,'stroke-width="2.1"')+dot(-7,-10,1.8,white);
    const drops = path('M-30 11Q-29 17-28 25Q-23 32-19 25V17Q-13 12-10 18Q-1 24 6 16Q12 11 14 21V31Q19 37 23 30V12',yellow,'stroke-width="2.8"')+
      line('M19 21v7',2.6,white);
    const royal = melt ? g(`translate(0 13) scale(1 ${round(melt)}) translate(0 -13)`,drops)+
      g(`translate(0 -8) scale(1 ${round(melt)}) translate(0 8)`,points) : '';
    return at(x,y,pat+royal,turn,1+.18*splat,1-.28*splat);
  }

  const heart = path('M0 10C-30-8-7-19 0-7C7-19 30-8 0 10Z',coral,'stroke-width="2.3"')+
    line('M-8-6l2-1',2,white);
  const chickWing = path('M-1 8Q-15 17-25 5Q-32-4-25-3Q-27-11-18-8L-11-5Q-2-6 2 0',gold,'stroke-width="2.6"')+
    line('M-23-2l6 3',1.8);
  const chickBody =
    path('M-20 1Q-28-15-12-24L-16-30Q-8-33-3-26Q-1-36 6-33L5-27Q23-25 22-6Q30 9 15 19Q1 28-14 20Q-24 13-27 4L-20 5Z',gold)+
    flat('M-11 19Q0-8 22 1Q25 16 11 20Q1 24-11 19Z',cream)+
    line('M-17-14q2-4 5-5',3,white)+oval(-8,0,6,3,'#f99350','stroke="none"');
  function chick(t,x,s,delay) {
    const time = t-delay;
    const delight = ease(time,3.29,3.68);
    const jump = arch(phase(time,3.39,3.93))+arch(phase(time,4.04,4.55));
    const flap = 55*jump+31*delight;
    const face = delight>.55 ?
      line('M-5-7q3-9 9-3M11-10q2-8 7-3',3)+
      path('M6-4L21-5L15 7Q9 11 6-4Z',coral,'stroke-width="2.4"')+
      path('M6-4L13-9L23-5Z','#f4992e','stroke-width="2"') :
      dot(-1,-9,3,ink)+dot(14,-12,2.7,ink)+path('M6-4L13-8L22-5L13 0Z',coral,'stroke-width="2"');
    const feet = [-1,1].map(side=>at(8*side,19,line('M0 0v10m-5 1 5-1 6 1',3),-side*26*jump)).join('');
    const body = feet+at(16,3,chickWing,-flap,-1,1)+chickBody+face+
      at(-13,6,chickWing,flap-27,1,1);
    const cheer = ease(time,3.83,4.34);
    return shadow(x,420,29*s,5)+
      at(x,419-31*s-(delay?39:28)*jump,body,-7*delight-7*jump,s)+
      (cheer ? at(x+(delay?21:-11),305-23*cheer,heart,delay?13:-14,cheer*(delay ? .9 : .7)) : '');
  }

  function flourish(t) {
    const u = ease(t,crown,4.44);
    if (!u) return '';
    const rays = line('M857 93l-21-19m37-1-8-22m27 6-3-18M958 72l16-25m1 42 25-16m-17 36 29-3',4,gold);
    const sparks = [[842,113,1],[979,126,.81],[951,43,.72],[1021,76,.88],
      [811,203,.74],[999,195,1.12],[855,246,.56],[1053,158,.68]];
    const curls = line('M1025 120q12 4 6 13t9 11M802 113q-16-12-20 2t-13 7',3.2,teal)+
      line('M1001 160l8-5m-174 72 6-6m138-38 4-7',4,coral);
    return fade(u,rays+curls)+sparks.map(([x,y,size],i)=>
      glint(x,y+15*(1-u),size*ease(t,crown+.04*i,4.5+.03*i),i%2?13:-10)).join('');
  }

  function svg(seconds) {
    const t = Math.min(duration,Math.max(0,Number(seconds)||0));
    const head = headPose(t), slice = slicePose(t);
    const passing = t>=knock;
    const machine = foundation+hammer(t)+bell(t)+lever(t)+appliance(t,slice)+butterStand(t);
    const flight = crumbs(t,pop,595,277,27)+burst(t,knock,711,158,.95,17)+
      crumbs(t,knock,706,155,22)+burst(t,collar,907,253,1.59,14);
    const royalty = (passing ? slice(toastBack) : '')+gooseBody(t,head)+gooseHead(t,head)+
      (passing ? slice(toastFront) : '')+crumbs(t,collar,905,252,31)+
      burst(t,crown,910,115,1.4)+butter(t,head);
    return `<g stroke="${ink}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none">`+
      paper+swishes(t)+machine+flight+flourish(t)+royalty+chick(t,718,.9,0)+chick(t,796,1.02,.18)+'</g>';
  }
  globalThis.OddCascade = {duration,svg};
})();

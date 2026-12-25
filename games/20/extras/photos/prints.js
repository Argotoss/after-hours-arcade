// A small set of recurring shapes keeps the buildings, food and ferry consistent
// as Pip moves from the bakery counter to the window on the boat.
let impression = 0;
function printArt(which, description = '') {
  const uid = 'ink' + (++impression);
  const defs = [];
  const repeat = (count, draw) => Array.from({length:count}, (_,i)=>draw(i)).join('');
  const p = (d, fill, stroke = 'none', w = 1) => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const l = (d, stroke, w = 2) => p(d, 'none', stroke, w);
  const box = (x,y,w,h,fill,r=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const dot = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const oval = (x,y,w,h,fill) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${fill}"/>`;
  const group = (x,y,s,a,inside) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${inside}</g>`;
  const words = (x,y,size,fill,str,font='Georgia') => `<text x="${x}" y="${y}" font-family="${font},serif" font-size="${size}" font-weight="bold" text-anchor="middle" fill="${fill}">${str}</text>`;
  const grad = (name, colors, horizontal = false) => {
    const id = uid + name;
    defs.push(`<linearGradient id="${id}" x2="${horizontal?1:0}" y2="${horizontal?0:1}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`);
    return 'url(#' + id + ')';
  };
  const navy='#233c49', ink='#273139', warm='#faf0cf', yellow='#f3bf52', red='#b54430';
  const blue = grad('sky',['#619eae','#b8d1bd','#f9d9a1']);
  const water = grad('water',['#408890','#27586a']);
  const crust = grad('crust',['#f6c371','#ce7136','#8d4625']);
  const flour = grad('flour',['#fff5d5','#e7c89c']);
  const deck = grad('wood',['#ba7750','#673c2e']);
  const gold = grad('gold',['#ffe69c','#d69744','#a56736']);
  const star = (x,y,s,color) => group(x,y,s,0,p('M0-20Q3-4 18 0Q3 4 0 20Q-3 4-18 0Q-3-4 0-20Z',color));
  const clouds = (x,y,s) => group(x,y,s,0,p('M-80 5Q-78-7-51-7Q-41-33-19-24Q-2-55 28-29Q49-36 58-17Q80-16 87-5Q120-5 125 5Z', '#fff2ce') + l('M-73 14h79m13 0h26m50-3h30','#fff0c4',3));
  const gulls = (x,y,s) => group(x,y,s,0,l('M0 10Q12 6 24 18Q27 6 39 5M55-8Q65-10 73-3Q79-15 93-15M71 27Q79 23 85 31Q92 20 99 23',navy,3.8));
  const waves = (y, light = '#eccb90') => repeat(47,i=>{
    const x=(i*127)%777-36, top=y+((i*73)%193);
    return l('M'+x+' '+top+'l'+(11+(i*31)%82)+' -1', [light, '#d6d5aa','#1c5364','#8cbab2'][i%4],i%3+1.5);
  });
  const town = (x,y,s) => group(x,y,s,0,
    p('M-60-8V-59Q50-107 97-76Q136-80 178-121Q238-163 311-116Q351-96 394-91Q490-120 596-61V4Z','#537871') +
    repeat(14,i=>{
      const h=[48,56,70,42,55,48,50][i%7], color=['#efb274','#f0dbc0','#c67c56','#e9c384','#9caf9b'][i%5];
      return group(i*40-10,0,1,0,
        box(0,-h,41,h,color) + box(25,-h,16,h,'#0000001a') +
        box(24,-h-20,7,17,red) +
        p('M-3 '+(-h)+'l19-16 30 1 4 15Z',i%3?'#713f35':'#ad5038') +
        repeat(3,n=>box(5+n*12,-h+8,6,12,navy)+box(5+n*12,-h+9,4,4,'#a6b0a0')) +
        box(12,-22,13,22,navy) + box(28,-21,8,11,'#aa7851') +
        (i===4?repeat(6,n=>p('M'+(n*6)+' -30l-5 9h6l5-9Z',n%2?warm:red)):''));
    }) + box(-14,-4,580,11,'#60483e') + repeat(20,i=>box(i*29,3,6,13,navy)));
  const boat = (x,y,s) => group(x,y,s,0,
    oval(7,15,122,5,'#234a56')+
    p('M-101-17L95-21L76 9L-84 10Z', navy) + p('M-94-6L87-10L82-2L-90 1Z',red)+
    box(-75,-51,132,34,warm)+box(-81,-57,144,8,navy)+
    repeat(6,i=>box(-68+i*20,-44,14,18,'#3f7277',2))+
    box(1,-85,41,28,warm)+box(-4,-89,51,7,red)+box(5,-78,14,15,navy)+box(23,-78,14,15,navy)+
    box(-43,-86,20,29,red)+box(-43,-88,20,9,navy)+
    l('M-2-89v-33M-79-55Q-37-64-2-118Q28-71 77-37V-21',navy,2) +
    p('M0-121L25-114L0-108Z',yellow)+
    l('M-126 11l74 3m39 2h57m23-4h39m-83 9h45',warm,3));
  const bun = (x,y,s,a) => group(x,y,s,a,
    oval(0,20,64,26,'#a47750') + oval(0,5,62,38,'#f1deaa') +
    p('M-61 7Q-63-35-14-42Q43-53 58-16Q70 10 54 22Q2 48-54 21Z',crust,'#95522d',2) +
    l('M-53-3Q-27-33 10-28C58-26 52 6 26 12Q-10 24-37 5C-51-8-18-22 8-17C37-13 30 3 6 3Q-9 4-11-3Q-9-7 1-7','#8d492e',5) +
    l('M-44-13Q-26-30 4-31M-25 1Q-9 12 14 8M38-16Q49-8 39 0','#ffe3a2',4) +
    repeat(12,i=>oval(-42+(i*29)%87,-22+(i*37)%42,2.4,1.8,i%3?'#fee1a2':'#583228')));
  const ribbon = (x,y,s) => group(x,y,s,0,
    l('M-54-12Q-28-9 0 0Q48-37 47-17Q45 0 0 0C-50 1-44-48 0 0Q1 14 28 29M0 0Q-17 10-26 28',red,5) + dot(0,0,6,'#a93425'));
  const fare = (x,y,s,a,cut) => group(x,y,s,a,
    box(-106,-55,218,120,'#56342755',3)+
    p('M-110-60H110V-8Q99 0 110 8V60H-110V8Q-99 0-110-8Z',yellow,'#a55b2c',2) +
    l('M-98-49H97V49H-98ZM-93-28H36M-93 24H36','#974526',2) +
    repeat(14,i=>l('M48 '+(-51+i*7.5)+'v3','#a66133',1.8))+
    words(-29,-33,12,'#8e3d25','G U L L   Q U A Y','monospace')+
    words(-29,13,37,navy,'FERRY')+words(-29,41,13,'#87432c','ONE CROSSING','monospace')+
    group(82,0,1,-90,words(0,0,15,'#974527','F 01478','monospace'))+
    (cut?star(17,-4,1.9,'#a75d2e')+star(17,-6,1.78,'#264956'):''));
  const panel = (x,y,w,h) => box(x,y,w,h,'#274f52',3)+box(x+7,y+6,w-14,h-14,'#4e7771',3)+box(x+13,y+13,w-23,h-23,'#386361',2);
  const loaf = (x,y,s,a) => group(x,y,s,a,box(-65,-17,130,38,crust,19)+repeat(4,i=>l('M'+(-36+i*21)+' -13l-11 19','#f6d79a',5)));
  const counter = () => box(0,340,760,120,deck) +
    repeat(12,i=>l('M'+(-40+(i*233)%680)+' '+(348+(i*101)%122)+'q40 2 80 0t130 0','#6c402d66',2)) + l('M0 374h760M0 434h760','#54382e',4);
  function bakery() {
    return box(0,0,760,460,'#356766')+
      box(78,39,604,288,'#563c32')+box(99,66,566,245,'#9b6142')+
      box(105,74,554,228,'#433336')+box(112,91,540,200,'#76503b')+
      repeat(3,i=>loaf(182,150+i*56,1,-7)+loaf(569,148+i*54,.96,8)+box(103,173+i*56,549,11,'#452e2a')+box(101,171+i*56,557,6,'#cf9566'))+
      box(256,72,23,238,'#3c2a29')+box(470,72,22,238,'#3c2a29')+
      box(273,109,204,189,'#2d5553')+box(282,118,184,171,'#234343')+
      words(374,162,28,'#efc881','MORNING')+words(374,218,55,warm,'BUNS')+
      l('M313 233h120m-104 6h89','#e8a85f',3)+
      p('M115 73h92L107 240V84ZM141 284L260 67H296L171 285ZM487 266L610 65H654L514 285Z','#fff2c823')+
      panel(-20,83,100,243)+panel(676,83,112,243)+
      box(0,297,760,47,'#9a583b')+box(0,306,760,34,'#694438')+box(0,326,760,10,'#cb9160')+
      counter()+
      p('M0 0H760V99Q390 133 0 98Z','#39262077')+
      repeat(12,i=>group(i*68-26,0,1,0,p('M13-3H75L68 61V72Q34 109 0 72V61Z',i%2?'#eecc9a':'#a63827')+p('M13-3H75L68 63H0Z',i%2?warm:'#ce5136')+l('M1 62h66','#8f421f',1.8)))+
      group(102,136,1,-6,l('M-24-48v-53M21-48v-53',ink,4)+dot(0,3,55,'#261e20')+dot(0,0,53,gold)+dot(0,0,45,warm)+
        repeat(12,i=>group(0,0,1,i*30,l('M0-41v6',navy,3)))+l('M0-30V0L-14 23',navy,5)+dot(0,0,5,red))+
      oval(390,404,217,23,'#311e2190')+
      p('M190 257L244 235H514L567 257L548 352H211Z','#c7aa83','#704e39',3)+
      p('M190 257H567L602 294H152Z','#fff2ce')+
      p('M213 273L181 344H574L545 273Z','#89614b')+
      bun(302,303,1.23,-4)+bun(455,301,1.22,8)+
      p('M182 315L211 395L543 395L575 315Z',flour,'#926444',2.5)+
      p('M182 315L236 339L211 395Z','#d4b28b')+p('M575 315L519 339L543 395Z','#c49b71')+
      p('M181 315L214 267H548L575 315L548 315L531 288H230L209 315Z','#fde7ba')+
      l('M253 253L234 314L244 396M502 253L526 315L511 396M190 352Q375 347 561 352',red,4.5)+
      ribbon(378,349,1.04)+
      group(644,317,.92,9,p('M-44-34L-40 67Q0 77 40 67L45-34Z','#688f83')+oval(0,-34,45,11,'#213d40')+oval(0,68,40,9,'#43675f')+
        repeat(5,i=>group((i-2)*15,-110+((i*30)%46),1,(i-2)*13,l('M0 0V64','#395648',4)+repeat(8,j=>group(0,0,1,j*45,oval(0,-13,6,14,warm)))+dot(0,0,9,yellow))))+
      repeat(17,i=>dot(60+(i*83)%654,406+(i*31)%49,1+i%3,'#e1a95d'));
  }
  function pier() {
    return box(0,0,760,300,blue)+clouds(66,72,1.2)+clouds(551,52,.95)+gulls(382,62,1.1)+
      p('M0 180Q82 127 158 159Q295 96 384 167Q448 127 536 161Q639 118 760 145V209H0Z','#7f9b88')+
      box(0,184,760,211,water)+waves(190)+boat(584,181,.86)+
      l('M0 239H760M-5 277H770','#382f2f',9)+l('M0 236H760','#bd8253',5)+
      group(42,177,1,0,box(-32,-13,64,182,'#4c3730',5)+oval(0,-12,32,12,'#9b6645')+repeat(4,i=>l('M-36 '+(12+i*7)+'q35 10 72 0','#d3ac74',6)))+
      group(716,184,1,0,box(-29,-5,58,158,'#4c3730',4)+oval(0,-7,29,11,'#bb8154')+repeat(4,i=>l('M-32 '+(11+i*7)+'q28 10 64 0','#d3ac74',6)))+
      box(0,300,760,160,deck)+
      repeat(5,i=>l('M0 '+(300+41*i)+'H760','#493129',5)+l('M0 '+(304+41*i)+'H760','#d69c69',3)+dot(47,320+i*41,5,ink)+dot(713,320+i*41,5,ink))+
      repeat(21,i=>l('M'+((i*128)%698)+' '+(306+(i*53)%151)+'q48 3 90-1','#673f2c99'))+
      oval(216,350,158,17,'#492d2666')+
      group(209,219,1.07,0,
        l('M-22 49l-6 68-32 8h32l15 5M22 49l10 65 32 6H31l-11 8','#ad562b',7)+
        p('M-144-11Q-87 5-24-34Q7-56 13-84Q15-131 53-126Q87-122 85-91Q77-52 83-10Q95 57 32 77Q-24 96-85 21Z',warm,navy,3)+
        p('M-145-12Q-70 2-36-16Q1-38 32-6Q-10 40-68 23L-143-3Z','#82a29e')+
        p('M-146-12Q-86-8-52-12L-81 5L-52 1L-72 18L-101 8Z',navy)+
        p('M81-100L127-82L82-76L70-83Z',yellow,'#944028',2)+
        dot(59,-103,8,navy)+dot(62,-105,3,'#fff7dd')+dot(117,-84,4,red)+
        l('M50-72q7 2 17-2M-34 46q43 8 73-16','#d4c6a9',3)+
        p('M107-75L125-81L133-67L116-60Z','#c57938'))+
      oval(511,401,179,22,'#361d2055')+
      p('M388 327L378 254H622L641 328Z','#e7c699')+p('M389 267H610L623 316H400Z','#f3dfb8')+
      p('M357 341L396 308H635L680 341L649 398H383Z','#fff1d2')+p('M368 344L396 321H625L665 344L638 384H395Z','#ad845f')+
      fare(531,347,1.02,-7,false)+bun(443,321,.83,-13)+
      l('M389 351C316 329 339 425 275 394S205 452 253 423S357 457 434 414',red,4)+
      repeat(18,i=>dot(221+(i*41)%163,318+(i*17)%65,1.8+i%3,'#ffcb7a'));
  }
  function crossing() {
    return box(0,0,760,222,blue)+clouds(339,48,1.4)+gulls(171,47,.87)+
      town(-51,204,.76)+box(0,213,760,247,water)+waves(222)+
      group(560,147,1,0,
        p('M-84-30L250-30V286H-23Z','#e7d5ab')+
        box(-89,-48,324,22,red,4)+box(-71,-74,300,27,navy,5)+
        repeat(4,i=>box(-59+i*78,-15,64,100,'#956b4c',5)+box(-54+i*78,-10,54,89,'#224c57',4)+p('M'+(-50+i*78)+' 57l36-63h11l-47 83Z','#8cb6af'))+
        box(22,-121,44,47,red)+box(21,-127,46,19,navy)+
        l('M-79-53V-129M-81-128Q-4-89 216-109',navy,3)+
        p('M-78-126l49 13-49 14Z',yellow)+
        box(-113,100,342,80,warm)+box(-110,94,336,9,'#965438')+
        p('M-126 151L210 156V336H-66Z',navy)+p('M-125 155L202 160V180L-117 175Z',red)+
        words(57,233,28,'#f3d9a1','S T A R L I N G')+
        dot(52,128,45,'#46362c')+dot(52,128,41,red)+dot(52,128,22,'#e8c99a')+
        repeat(4,i=>group(52,128,1,45+i*90,box(-10,-41,20,20,warm))))+
      p('M194 460L448 318H549L494 460Z','#915a3e')+
      repeat(7,i=>l('M'+(439-i*38)+' '+(324+i*22)+'h'+(105+i*29),'#573c30',5))+
      l('M258 456L456 263M487 458L534 270M457 265V328M533 271V324','#e6c997',7)+
      group(311,221,1,-12,
        p('M-237 246L-191 75Q-179 41-138 33L-111 16Q-101-54-73-74Q-56-86-47-58L-48-28L-23-44Q19-68 34-48L74 17L57 103Q36 151-47 132L-88 247Z','#b56842','#854127',3)+
        fare(0,0,1.52,0,true)+
        p('M-196 104Q-200 69-162 45L-115 12Q-83-24-63-6Q-47 6-73 43L-107 90Q-90 124-126 155L-166 179Z','#dc905d','#8e482f',3)+
        p('M-106 10Q-85-15-72-6L-83 14L-98 23Z','#efb381')+
        p('M-259 150Q-184 127-111 190L-152 327L-328 294Z',navy)+
        l('M-266 175Q-185 151-114 216M-282 208Q-191 186-127 249M-292 246Q-209 219-142 282',warm,18))+
      group(85,411,1,0,box(-43,-107,91,173,'#614534',8)+oval(2,-108,46,15,'#b78558')+repeat(4,i=>l('M-44 '+(-84+i*11)+'q39 19 94-2','#dbb581',10)));
  }
  function reflection() {
    const skin = '#efb880';
    return `<g class="reflection" opacity="0">`+
      // A father leaning towards the little photographer.
      p('M291 451Q302 252 369 215L450 196Q548 171 605 246L676 487Z','#6e9691')+
      p('M359 231L433 184L476 205L496 309L427 270L366 280Z','#ead5a9')+
      p('M363 272L459 259L488 383L462 462H364Z','#345461')+
      repeat(5,i=>l('M379 '+(284+i*32)+'l92-10','#d2c3a2',11))+
      group(435,145,1,17,
        p('M-57-33Q-63 7-47 25L-51 49Q-48 80-14 80Q6 84 19 71L23 92L73 50L55 7Q77-43 27-65Q-25-91-57-33Z',skin)+
        p('M-58-22Q-71-52-31-80Q10-107 55-69Q94-53 64 5L50 21L31 1Q3 4-18-34Q-35-24-58-22Z',navy)+
        p('M-68-37Q-32-108 50-78L73-53Q36-58-57-18L-91-27Z','#ac543b')+
        p('M-54 28Q-20 62 14 21L40 7L42 42Q28 73-9 86Q-57 86-54 28Z','#493b35')+
        oval(43,11,15,21,skin)+l('M-40 2q6-6 12 1m13 1q8-6 13-1',ink,4)+
        l('M-39 44q13 10 27-1',warm,3)+l('M-29 12l-6 12 8 3','#ad603e',3))+
      p('M103 453Q130 333 236 324Q318 313 375 453Z','#cf713c')+
      group(232,271,1,-7,
        p('M-88 57Q-102-82-9-93Q68-102 75-33Q102 38 83 63Q60 47 36 61L-66 65Z','#513a33')+
        oval(0,0,66,73,skin)+
        p('M-70-17Q-49-91 46-58L70-12Q39-13 21-40L24-13Q-20-17-31-31Q-52-12-70-17Z','#493530')+
        p('M-90-45Q-83-100-13-104Q55-108 86-58L78-43L-74-29Z','#d38d36')+
        l('M-75-45q85-34 150-10',yellow,10)+
        l('M-30-9q4-6 13-1M10-10q6-5 13 0',navy,4)+
        group(0,36,.92,0,box(-72,-36,144,80,'#385d5b',12)+box(-72,-36,144,25,warm,8)+box(-19,-46,38,22,warm,5)+dot(2,9,35,navy)+dot(2,9,29,'#c9b276')+dot(2,9,24,ink)+dot(-6,1,7,'#a4d6ca'))+
        oval(-66,44,20,31,skin)+oval(65,49,21,32,skin))+
      p('M289 380Q339 406 355 368L317 325L281 332Z','#bd5b34')+
      p('M530 321Q461 334 380 348L328 402Q458 425 567 388Z','#477b7d')+
      p('M387 354Q354 346 328 363L292 362Q271 369 300 388Q325 412 376 396L395 381Z',skin)+
      l('M290 373l36 12m-27 1 26 8','#aa6848',3)+
      '</g>';
  }
  function windowView() {
    const sunset=grad('sunset',['#aa605a','#e59462','#ffc779','#ffe1a0']);
    const tide=grad('tide',['#a67961','#535667','#273e50']);
    return box(0,0,760,330,sunset)+
      dot(525,195,68,'#ffe7a0')+clouds(108,96,.86)+clouds(648,158,.68)+
      l('M289 133h93m-92 10h44M535 179h121m-75 9h149','#ffd290',5)+
      gulls(341,117,.7)+
      p('M0 268Q71 166 171 209Q262 154 356 229Q411 191 497 224Q610 179 760 238V322H0Z','#956457')+
      town(56,300,.82)+town(512,302,.49)+
      box(0,310,760,150,tide)+waves(318,'#f7b976')+
      repeat(14,i=>l('M'+(462+(i*17)%40)+' '+(311+i*9)+'h'+(84-i*5),'#ffcf80',4))+
      boat(151,333,.43)+
      p('M63 44H706V430H63Z','#314f662e')+
      reflection()+
      p('M100 42H245L62 354V131ZM286 42H339L113 422H68ZM594 42H676L468 423H377Z','#fff9d32b')+
      p('M0 0H760V460H0ZM64 47V413H696V47Z','#352e2c')+
      box(0,0,760,36,deck)+box(0,419,760,41,deck)+box(0,0,49,460,deck)+box(712,0,48,460,deck)+
      l('M53 417V40H706V417M0 435H760','#c38e56',6)+
      l('M66 409V52H693V409','#483833',7)+
      repeat(6,i=>dot(i%2?733:23,33+Math.floor(i/2)*195,8,'#48372c')+dot(i%2?733:23,31+Math.floor(i/2)*195,5,gold))+
      group(380,417,1,0,box(-52,-17,104,32,'#553c2f',8)+box(-47,-20,94,31,gold,7)+box(-13,-43,26,47,gold,6)+box(-37,-48,74,17,gold,7)+dot(-34,-5,5,ink)+dot(34,-5,5,ink))+
      group(567,112,1.4,13,star(2,3,1.2,'#633b2c88')+star(0,0,1.2,'#ffe385')+p('M0-23V1L-21 0Z','#fff2ae'));
  }
  const painting = [pier,windowView,bakery,crossing][which]();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 460" stroke-linecap="round" stroke-linejoin="round" ${description?'role="img" aria-label="'+description+'"':'aria-hidden="true"'}><defs>${defs.join('')}</defs>${painting}</svg>`;
}

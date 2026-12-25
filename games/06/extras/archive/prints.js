// The prints are built from cut-paper silhouettes, ink marks and washes.
// Keep the seed with the plate so the little details never jump on a page turn.
const weatherPrint = (() => {
  const palettes = [
    // sky, middle sky, horizon, high ridge, low ridge, shore, deep water, ink, light
    ['292953','9f648a','ffaf78','b07084','665578','324265','173854','101e38','ffcf83'],
    ['27759c','8dd4d5','fce7bf','90bec4','5187a4','285675','15537b','153855','e1ffed'],
    ['2879aa','72c7cf','f4dfb0','76abae','42868b','275460','204461','142c4a','fff4c2'],
    ['555987','d88f91','ffd495','98668a','536186','2b4d70','1d395f','122b45','fff5cc'],
    ['e7817b','f9ba93','ffdda4','d69288','788880','31636b','25545b','11363e','ffe2b5'],
    ['cd5d48','ffab4b','ffdc83','d99157','a05b49','653e49','523749','2e2339','fff193'],
    ['147297','4bb5c9','ffebb0','74b6b5','318897','20657a','145485','0e3553','fff5d6'],
    ['101639','272e70','d77778','854e77','473865','1e2d54','111c40','0a142d','ffc279'],
    ['478b9a','96d0c0','fae8ae','99b99d','52888a','386263','195067','132f46','fffbc6'],
    ['a64f52','ee8961','ffcf78','b65c53','854b4d','523b48','583444','311e34','ffdb8d'],
    ['294865','77a0b7','fad6bb','8fa5bc','526d88','344864','283a60','1a2945','eefff4'],
    ['112447','285074','f79680','825979','474978','213d5c','162744','0a1e36','ffe4a0']
  ];
  const cache = [];
  function draw(n) {
    if (cache[n]) return cache[n];
    const [sky,mid,edge,far,hill,bank,deep,ink,light] = palettes[n].map(c=>'#'+c);
    let seed = 1208 + n*493;
    const random = () => (seed = Math.imul(seed,1664525)+1013904223>>>0) / 4294967296;
    const r = (lo,hi) => Math.round(lo + (hi-lo)*random());
    const pick = arr => arr[r(0,arr.length-1)];
    const times = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
    const path = (d,fill=ink,extra='') => `<path d="${d}" fill="${fill}" ${extra}/>`;
    const line = (d,stroke=ink,w=2,op=1) => path(d,'none',`stroke="${stroke}" stroke-width="${w}" opacity="${op}" stroke-linecap="round" stroke-linejoin="round"`);
    const circle = (x,y,radius,fill,op=1) => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${fill}" opacity="${op}"/>`;
    const oval = (x,y,rx,ry,fill,op=1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${op}"/>`;
    const box = (x,y,w,h,fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;
    const group = (s,x=0,y=0,k=1,a=0,op=1) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})" opacity="${op}">${s}</g>`;
    const grad = (id,colors) => `<linearGradient id="${id}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const glow = (x,y,size,op=1) => circle(x,y,size,'url(#glow)',op);
    const star = (x,y,size,c=light) => group(path('M0-15Q1-1 10 0Q1 1 0 15Q-1 1-10 0Q-1-1 0-15',c),x,y,size/10);
    const crescent = (x,y,k) => group(path('M17-22A28 28 0 1 0 27 9A24 24 0 0 1 17-22','#fff6c1'),x,y,k,-15);
    const sun = (x,y,rad) => glow(x,y,rad*2.7,.64)+circle(x,y,rad,'#fff0b0')+circle(x-3,y-4,rad-5,'#fff5c8',.57);
    const bird = (x,y,k) => group(line('M-16-3Q-7-6 0 3Q4-6 14-8',ink,2.4),x,y,k);
    const pine = (x,y,h,c=ink) => group(path('M-2 0L-2-12 -20-9 -12-18 -23-17 -11-31 -17-29 -10-44 -14-41 -7-56 -10-55 -4-69 -7-66 0-92 5-66 4-68 11-51 7-53 14-37 10-40 20-23 13-27 22-12 8-16 13-11 2-13 2 0Z',c),x,y,h/92,r(-5,5));
    const house = (x,y,k,wall='#f3b77b',roof='#bd5645') => group(
      path('M-31 0V-30L-14-49H24L39-30V0Z',wall)+path('M4-32H39V0H4Z',hill)+
      path('M-36-28L-14-54H25L45-28H2L-14-46L-29-28Z',roof)+
      box(14,-60,6,14,ink)+box(-22,-20,11,20,ink)+box(-7,-23,6,9,light)+box(13,-22,7,10,'#ffe293')+box(25,-22,7,10,'#ffe293')+line('M-31-28L-14-49 2-28',light,2),x,y,k);
    const tower = (x,y,k) => group(
      path('M-18 0L-10-113H10L21 0Z','#ffe4a8')+path('M-11-97L11-101 13-77 -13-73ZM-15-51L15-58 17-34 -16-26Z','#d54830')+
      path('M1-112H10L21 0H4Z','#431e46','opacity=".32"')+box(-19,-118,38,7,ink)+
      box(-12,-140,24,22,ink)+box(-8,-136,16,15,'#ffb341')+box(-5,-135,8,13,'#fff8b6')+
      path('M-18-140L0-153 18-140Z','#af3934')+line('M0-150V-166M-24-119V-127H24V-119',ink,2)+
      box(-4,-18,8,18,ink)+box(-3,-68,6,9,ink)+glow(0,-129,35),x,y,k);
    const boat = (x,y,k,color='#f36843',sail=true) => group(
      oval(0,10,57,4,ink,.5)+path('M-51-9L45-12 32 6H-33Z',ink)+path('M-52-12L47-15 44-9 -48-6Z',color)+
      (sail ? line('M-3-13V-90',ink,3)+path('M-7-87Q-34-57-45-21L-7-24Z','#fff2c4')+path('M1-78L40-20H1Z',color)+path('M-6-88L-25-84 -6-78Z',color)
        : box(-19,-32,37,19,'#ffdeb0')+box(-23,-35,44,4,color)+box(-12,-29,9,9,bank)+box(1,-29,9,9,bank)+line('M-2-35V-52',ink,2))+
      line('M-66 9H-10M-36 17H28M20 12H54',light,2,.75),x,y,k);
    const island = (x,y,k,buildings) => group(
      path('M-200 0L-177-9 -151-11 -112-34 -95-51 -58-55 -35-83 14-99 66-80 89-79 121-47 129-33 170-22 187-5 205 0Z',bank)+
      times(28,()=>{const t=r(-168,168);return pine(t, -63+Math.round(.36*Math.abs(t)),r(17,70),pick([ink,bank]))})+
      buildings+path('M-203 0L-156-18 -108-23 -72-44 -43-43 -14-55 27-48 61-61 113-44 134-28 167-24 211 0Z',ink)+
      line('M-209 2H183M-184 8H-75M40 11H157',light,2,.75),x,y,k);
    const jetty = () => path('M-10 492L287 458 357 467 -10 548Z',ink)+
      times(16,i=>line(`M${i*22-20} ${496-i*2.3}l${29-i*.75} ${39-i*2.1}`,'#d58b67',1.8,.7))+
      path('M0 538L357 466V478L0 562Z',ink)+times(4,i=>box(8+i*107,463-i*6,13-i,113-i*12,ink)+oval(14+i*107,463-i*6,7,2,light,.8));
    const horizon = 354;
    const night = [0,7,11].includes(n);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560" width="800" height="560"><defs>`+
      grad('sky',[sky,mid,edge])+grad('lake',[edge,hill,deep,ink])+grad('fire',['#fffabb','#ffc047','#ff6f28','#eb3924'])+
      grad('ice',['#efffff','#a1f2eb','#509bd4','#2e437a'])+grad('petal',['#fff1c8','#f7898c','#ad345d'])+
      '<radialGradient id="glow"><stop stop-color="#ffe17f" stop-opacity=".9"/><stop offset=".45" stop-color="#ffa44b" stop-opacity=".36"/><stop offset="1" stop-color="#ff7930" stop-opacity="0"/></radialGradient></defs>'+
      box(0,0,800,horizon+2,'url(#sky)');
    if (night) s+=times(82,()=>circle(r(0,800),r(0,250),r(6,19)/10,'#fff5c7',r(4,10)/10))+times(12,()=>star(r(0,800),r(15,236),r(3,8),'#fff2b3'));
    const suns = [[657,74,1],[567,122,64],[193,157,72],[624,168,67],[347,170,91],[398,143,108],[665,88,49],[621,98,.86],[200,100,46],[535,179,93],[621,144,61],[0,0,0]];
    const [sx,sy,sr] = suns[n];
    if (sr) s+=night?crescent(sx,sy,sr):sun(sx,sy,sr);
    // Elongated cloud banks, broken at the edges like a screen print.
    s+=times(n===6?4:11,()=>{
      const x=r(-70,820), y=r(30,265);
      return group(path('M-166 0Q-91-6-71-10Q-56-20-42-17Q-24-42 12-36Q46-35 55-20Q69-26 90-14Q158-12 184-5L75-3 100 0Z',light)+
        line('M-125 6H40M-38 12H143M-198-2H-153',light,2),x,y,r(45,115)/100,-2,night?.1:.22);
    });
    function ridge(y,color,phase,amplitude,trees) {
      let d = 'M-10 358', pines = '';
      for(let x=-10;x<=810;x+=10){
        const h = Math.round(y+Math.sin(x*.014+phase)*amplitude+Math.sin(x*.037+n)*12+Math.sin(x*.08+n)*4+r(-4,4));
        d+=`L${x} ${h}`;
        if(trees) pines+=pine(x,h+7,r(9,28),color);
      }
      return path(d+'V359Z',color)+pines;
    }
    s+=ridge(245,far,1+n,36,false)+ridge(292,hill,3+n,41,false);
    s+=group(path('M0 313Q131 307 216 295T555 295L345 309L631 314L216 323L0 335Z',edge),0,0,1,0,.4);
    s+=ridge(335,bank,n,21,true);
    // Scattered windows on the far shore.
    s+=times(38,()=>{const x=r(0,790),k=r(17,39)/100;return group(house(0,0,1,pick([far,bank,edge]),hill),x,355,k,0,.87)});
    s+=box(0,354,800,208,'url(#lake)')+box(0,354,800,3,light);
    s+=times(125,i=>{
      const y=r(359,558),x=r(0,790),len=r(6,98);
      return line(`M${x} ${y}l${len} ${r(-1,1)}`,i%3?bank:light,r(1,4),r(1,4)/10);
    });
    const reflection = (cx,y,length,width,color=light) => times(27,i=>{
      const dx=r(-width,width),w=r(3,width*2);
      return oval(cx+dx,y+i*length/27,w,r(1,4),color,r(3,9)/10);
    });
    if(sr>1) s+=reflection(sx,357,140,21);
    function lantern(x,y,k,a) {
      return group(glow(0,0,108,.9)+
        line('M-7 32Q-9 58-19 70T-16 113M6 32Q1 52 6 62T-6 95','#ffbd5b',2)+
        path('M-16-35C-49-25-46 17-17 36H16C46 16 48-23 17-35Z','url(#fire)')+
        path('M-5-34C-25-17-24 17-6 34L3 34Q-9 4 5-34Z','#ffed84','opacity=".68"')+
        line('M-13-33C-37-15-33 15-12 35M10-34Q29-7 10 34M17-32Q46-7 16 34M-36-11Q-5-1 36-11M-35 12Q0 21 35 12','#bc492b',1.2,.6)+
        oval(0,-34,18,5,'#8e3f40')+oval(0,-34,13,3,'#ffda78')+box(-15,33,30,7,'#6f3945')+oval(0,40,13,3,'#ffcf59')+
        circle(-5,67,4,'#ffca4f')+star(-5,-2,11,'#fff7b0'),x,y,k,a);
    }
    function crystal(x,y,k,a) {
      return group(path('M-49-8L-38-164 4-237 41-155 43 0Z','url(#ice)')+
        path('M-38-164L4-237 14-150Z','#f3ffff')+path('M14-150L4-237 41-155 43 0 17-9Z','#437ac1','opacity=".7"')+
        path('M-38-164L14-150 -49-8Z','#aefffa','opacity=".58"')+
        line('M-49-8L-38-164 4-237 14-150 17-9M-38-164L14-150 41-155','#ecfff9',3)+star(-38,-162,9,'white'),x,y,k,a);
    }
    function lily(x,y,k) {
      let flower=oval(0,0,124,20,'#153e4c')+oval(-4,-6,121,15,'#56866a')+line('M-115-9Q-19-24 107-12','#b9ce7a',4);
      for(const a of [-71,71,-47,47,-22,22,0]){
        flower+=group(path('M0 0C-28-14-30-56 0-92Q38-43 0 0Z','url(#petal)')+line('M0-7Q-12-47 0-89','#ffd7a5',1.4),0,-5,1,a);
      }
      flower+=oval(0,-22,24,10,'#ffbe40')+times(8,()=>circle(r(-17,17),r(-30,-20),3,light))+path('M-51-31Q-17-31 0-14Q25-35 53-32Q10 22-51-31','#ffa592');
      return group(flower,x,y,k);
    }
    switch(n) {
      case 0:
        s+=times(19,()=>lantern(r(-10,810),r(60,300),r(9,30)/100,r(-18,10)));
        s+=reflection(195,360,114,15,'#ffbb58')+reflection(620,389,134,25,'#ff9b53')+reflection(411,366,58,11,'#ffdb7c');
        s+=group(path('M619 190L220 253L209 293L619 194Z','#ffebb1'),0,0,1,0,.33);
        s+=island(618,393,1,house(-56,-55,.82)+tower(0,-75,1)+house(57,-65,.58)+pine(88,-45,88)+pine(-92,-37,74));
        s+=group(path('M0 329Q186 300 396 322L188 332L304 341L0 346ZM800 356Q717 342 553 355L677 363L497 372L800 365Z','#ffd4b6'),0,0,1,0,.44);
        s+=boat(400,409,.7,'#d95337',false)+lantern(61,205,.76,12)+lantern(337,73,.65,-9)+lantern(439,186,.81,11)+lantern(769,100,.87,-12)+lantern(196,133,1.63,-11)+lantern(280,278,.43,12);
        s+=jetty()+group(line('M-8 0L-12 28M6 0L9 29',ink,8)+path('M-14-31Q0-45 12-31L20 9H-21Z','#e94d28')+
          path('M-15-30L-5-32 -11 8 -21 9Z','#ff973d')+circle(-1,-41,12,ink)+path('M-14-44Q-13-62-1-58Q12-59 13-44Z','#ef5931')+
          circle(-2,-59,4,'#ffc06c')+path('M-15-35L11-35 32-27 58-33 35-22 12-29 -13-29Z','#ffbb43'),250,448,.96);
        s+=times(35,()=>star(r(0,800),r(55,478),r(2,7),'#fff1a0'));
        break;
      case 1:
        s+=times(26,()=>{const x=r(-30,800),y=r(364,560);return group(path('M-70 3L-38-10 35-11 78-3 57 8 -45 11Z','#d3fffb')+path('M-70 3L-45 11 57 8 78-3 69 9 44 14 -44 16Z','#70a5cc'),x,y,r(30,124)/100)});
        s+=crystal(91,389,.78,-21)+crystal(159,396,1.32,-8)+crystal(231,419,1.03,16)+crystal(291,407,.62,32)+crystal(725,406,1.09,13)+crystal(664,412,.61,-9)+crystal(346,452,.37,-14);
        s+=oval(512,435,122,20,'#ebffff')+house(501,431,1.64,'#df533b','#fafce9')+pine(577,432,108)+pine(613,437,77);
        s+=times(20,()=>star(r(30,785),r(67,490),r(3,10),'#efffff'));
        break;
      case 2:
        s+=line('M-20 305Q300 399 831 113M-40 288Q300 383 819 100',ink,4)+
          group(line('M0-21V16M-12-18H12',ink,9)+path('M-42 15H42L51 62Q52 92 32 94H-32Q-51 92-51 62Z','#f79733')+
            path('M-40 21H40L45 59H-45Z',bank)+line('M-15 21V60M15 21V60M-43 63H43',light,4)+box(-19,78,38,4,ink),577,219,.93,-1);
        s+=line('M-31 206C122 290 315-4 411 100C500 191 243 254 310 117S601 211 838 37','#9d2c42',25)+
          line('M-31 197C122 281 315-13 411 91C500 182 243 245 310 108S601 202 838 28','#f9543b',19)+
          line('M-20 247C145 291 241 81 431 84S638 213 834 91','#ffbd44',7)+
          line('M-10 160Q101 211 221 123T482 66T814 9','#fff1ad',3);
        s+=island(92,437,.72,house(-8,-73,.9))+boat(453,421,1.1)+boat(668,384,.46);
        break;
      case 3:
        s+=times(73,()=>{const x=r(4,797),y=r(35,375),k=r(15,78)/100;return group(path('M0 19C-2 6-14-4-7-12Q0-21 7-12C14-4 2 6 0 19Z','#b9f4f4')+line('M-4-8L-5-4M0 25V41','#fff6cb',2),x,y,k,9,.85)});
        s+=times(19,()=>{const x=r(2,792),y=r(370,526);return group(line('M-40 0Q-22-12 19-6T32 6Q9 11-28 5M-15-2Q-4-6 18 0M0-14V-44',light,2),x,y,r(50,119)/100,0,.8)});
        s+=jetty()+group(line('M0 0V-104Q0-125 15-123Q31-121 26-105',ink,7)+
          path('M-124-74Q-95 40 0 38Q96 44 124-74Q92-52 60-70Q32-50 0-67Q-36-47-62-67Q-100-50-124-74Z','#ffbc29')+
          path('M-60-66Q-55 3 0 38Q54 0 60-70Q32-50 0-67Q-36-47-60-66Z','#ffdb51')+line('M-60-66Q-55 3 0 38Q54 0 60-70M0-67V38','#b96432',2),236,415,.98,-13);
        s+=boat(586,398,.78,'#ed5f3d',false);
        break;
      case 4:
        s+=times(13,()=>lily(r(0,801),r(358,420),r(14,48)/100));
        s+=lily(632,429,1.88)+lily(197,419,1.3)+boat(412,451,.9,'#c64930',false)+lily(45,555,2.4)+lily(758,526,1.16)+lily(510,571,1.32);
        s+=group(oval(-5,-13,13,9,'#e3fafa',.93)+oval(10,-10,13,7,'#c6f4f4',.9)+
          oval(0,0,19,12,ink)+path('M-3-12Q2-1-3 12L4 11Q10 1 4-11ZM10-10Q15 0 10 10Q23 3 17-6Z','#ffbb3b')+
          line('M-18-6q-8-10-12-5M-17-2q3 4 7 0','#fff0ad',1.8),628,373,1.12,-6);
        s+=times(38,()=>group(oval(0,0,r(4,10),3,pick(['#ffdabb','#f99f96','#fff6cb'])),r(0,800),r(30,541),1,r(-75,75)));
        break;
      case 5:
        s+=times(12,()=>{const x=r(311,484),y=r(240,419);return line(`M${x} 149V${y}`,'#fff1a5',r(3,15),.88)+circle(x,y+21,5,light)});
        s+=path('M-5 279H805V399H765V377Q674 217 584 377V399H489V377Q400 217 312 377V399H217V377Q126 217 37 377V399H-5Z',bank)+
          box(0,267,800,14,ink)+line('M0 269H800',light,3)+times(5,i=>group(box(0,0,68,31,'#af3021')+times(4,j=>box(5+j*15,6,10,13,light))+box(-2,-3,72,5,ink),i*73+56,236));
        s+=times(50,()=>{const x=r(0,800),y=r(190,463);return line(`M${x} ${y}v${r(5,48)}`,light,r(2,6),.83)})+reflection(399,367,186,55,'#ffbe45')+boat(586,478,.89,'#ff962e',false);
        break;
      case 6:
        s+=group(path('M-233-21Q-222-83-152-66Q-94-121-19-71Q56-82 92-28Q167 13 188-19Q183-73 126-82Q216-98 222-42Q255-89 307-67Q234-35 243-7Q179 104-55 90Q-218 95-233-21','#fff6d8')+
          path('M-228 4Q-168 52-103 29Q-47 67 21 32Q90 60 162 47Q102 86-47 90Q-208 89-228 4','#c0e0df')+
          path('M-28 11Q16 68 84 78Q45-3 13-9Z','#f8eaca')+circle(-158,3,7,bank)+circle(-156,0,2,'white')+
          line('M-225 16Q-205 34-163 27','#53959c',4)+line('M-103-85Q-112-132-156-129M-101-88Q-97-132-64-133','#fff8d8',7),366,161,1.02,-4);
        s+=island(728,385,.82,tower(-31,-47,.79))+boat(319,480,1.38,'#f65a31')+boat(528,405,.67,'#ffa42e')+bird(123,218,.8)+bird(163,207,.5);
        break;
      case 7:
        s+=times(16,()=>{const x=r(35,814),y=r(17,301),k=r(27,110)/100;return group(path('M0 0L85-92 6 3Z','#fed288','opacity=".64"')+glow(0,0,31)+star(0,0,16,'#fff5af'),x,y,k)});
        s+=island(435,467,1.24,pine(-90,-30,129)+pine(-62,-33,167)+pine(91,-34,127)+
          path('M-48-49L-11-122 32-117 66-48Z','#f1682c')+path('M-48-49L-11-122 18-48Z','#ffc34b')+
          path('M-34-49L-11-111 1-49Z','#fff4a8')+glow(-13,-71,62,.7))+reflection(400,477,66,21);
        s+=group(line('M13-1q23-7 18 7q-2 10-18 10','#b3ccdc',4)+
          path('M-18-3L-15 19Q1 24 15 19L18-3Z','#82a6bc')+box(-10,1,5,17,'#e0e8e8')+
          oval(0,-3,19,5,'#fff6b8')+glow(0,-6,39)+star(0,-12,14,'#fffabd'),542,416,.78);
        break;
      case 8: {
        const village = island(0,0,1,house(-86,-41,.67)+house(69,-49,.89)+house(35,-76,.75)+house(-44,-69,.78)+
          box(-12,-139,30,71,'#ebc082')+path('M-21-136L3-186 27-136Z','#b24031')+circle(3,-120,9,'#fff0c4')+line('M3-127V-120H8',bank,2));
        s+=group(village,429,400,.88)+`<g transform="translate(429 30) scale(.88 -.88)">${village}</g>`+
          line('M184 215H666M256 221H562',light,2)+boat(142,451,.82)+bird(691,151,.9)+bird(724,162,.68);
        break;
      }
      case 9:
        s+=island(565,410,1.36,path('M-51-53L-38-139 3-139 18-53Z','#ffce83')+path('M-49-139L-19-169 14-139Z','#9c392b')+box(-24,-101,10,15,bank)+
          times(4,i=>group(path('M0 0V-89H-17L-11-20Z',ink)+line('M-3-27V-87H-14L-9-27Z','#ffd68d',3),-17,-139,1,i*90+27))+circle(-17,-139,7,light));
        s+=line('M-80 281Q318-51 314 175T77 209T772 172',light,3,.6)+
          times(98,i=>{const a=i/11,rad=32+i*3;return group(path('M-14 0Q-6-12 14-3Q4 10-14 0',pick(['#ffbf45','#b63129','#f56521','#ffdc68']))+line('M-13 0L5-2',bank,.9),198+Math.sin(a)*rad,184+Math.cos(a)*rad*.64,r(31,130)/100,r(-72,72))})+boat(185,436,.85);
        break;
      case 10:
        s+=island(67,400,.86,'')+island(753,400,.86,'');
        for(const x of [136,664]) s+=line(`M${x-29} 376L${x} 66L${x+29} 376M${x-25} 124h50M${x-29} 183h58`,ink,7)+
          times(7,i=>line(`M${x-i*3} ${97+i*37}l${i*6} 37M${x+i*3} ${97+i*37}l-${i*6} 37`,ink,3))+circle(x,67,6,'#ef4e2c');
        s+=line('M136 77Q400 314 664 77M136 319Q400 398 664 319','#edfdf8',4)+
          times(39,i=>{const t=(i+1)/40,x=136+528*t,y=76+474*t*(1-t); return line(`M${x} ${y}V${319+158*t*(1-t)}`,light,r(1,4),.84)+star(x,y+r(1,115),r(4,12),'#fff')});
        s+=boat(380,455,.83,'#ff692f',false);
        break;
      case 11:
        s+=island(640,427,1.06,house(5,-58,1.66,'#bc5940','#f5eadd')+pine(90,-36,125)+pine(-89,-39,164))+
          path('M0 501L132 468 279 512 418 560H0Z','#b1c6da')+path('M0 557L127 505 356 560H0Z',bank)+
          path('M71 492Q175 395 136 227L130 63L154 237Q261 197 273 34Q268 173 190 227L317 186L380 94L343 191Q463 167 551 59Q475 193 281 220Q212 239 168 273Q196 475 257 523Z',ink)+
          line('M143 213Q84 174 32 36M171 315Q328 281 412 242L520 244M314 186L312 55M402 175L415 27M76 126L18 109M140 112L211 21',ink,9);
        for(const [x,y,k] of [[58,195,.86],[196,135,.91],[289,122,.64],[370,211,.96],[472,165,1.23],[566,111,.76],[518,283,.65],[303,315,.8]]){
          s+=line(`M${x} ${y-65}v50`,light,1.5)+glow(x,y,61,.64)+crescent(x,y,k);
        }
        s+=times(96,()=>circle(r(3,800),r(0,555),r(1,4),'#f8f6df',r(4,9)/10));
        break;
    }
    // Ink at the near edge frames the water.
    for(const dir of [-1,1]){
      const x=dir<0?800:0;
      const reeds=times(18,()=>{const a=r(-31,81),h=r(21,105);return group(path(`M0 0Q-9 -${h/2} -${r(11,46)} -${h}Q6 -${h/2} 7 0Z`,ink)+
        (r(1,4)===1?line(`M2 0L9 -${h}`,ink,2)+oval(9,-h,4,13,ink):''),a,575,1,r(-12,31))});
      s+=`<g transform="translate(${x} 0) scale(${dir} 1)">${reeds}</g>`;
    }
    s+='</svg>';
    return cache[n]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);
  }
  return draw;
})();

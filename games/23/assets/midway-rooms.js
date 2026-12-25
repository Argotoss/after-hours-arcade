/* Painted sets for the Port Alder midway. The auction lots sit in their own
   layer, with the same contact points as the harbour lockers. */
(() => {
  'use strict';
  const many = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
  const at = (x, y, body, scale=1, angle=0) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${body}</g>`;
  const mirror = body => body + `<g transform="translate(1000 0) scale(-1 1)">${body}</g>`;
  const fade = (opacity, body) => `<g opacity="${opacity}">${body}</g>`;

  window.midwayRoom = function(no) {
    if (no !== 41 && no !== 54 && no !== 72) return '';
    const prefix = 'midway-room-' + no + '-';
    const ink = '#1c1a1c', brass = '#deb275', cream = '#fff1be';
    const paint = f => !f || f === 'none' ? 'none' : f[0] === '#' ? f : `url(#${prefix}${f})`;
    const style = (f, s, w=3, a=1) => ` fill="${paint(f)}"` +
      (s ? ` stroke="${paint(s)}" stroke-width="${w}"` : '') + (a===1 ? '' : ` opacity="${a}"`) + '/>';
    const path = (d, ...args) => `<path d="${d}"` + style(...args);
    const line = (d, ...args) => path(d, null, ...args);
    const box = (x, y, w, h, r, ...args) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"` + style(...args);
    const oval = (x, y, rx, ry, ...args) =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"` + style(...args);
    const dot = (x, y, r, ...args) => oval(x,y,r,r,...args);
    const stud = (x, y, r=4) => dot(x,y,r,'gold',ink,1.5) + dot(x-r*.2,y-r*.35,r*.35,cream);
    const gradient = (name, colours, across=false) =>
      `<linearGradient id="${prefix}${name}" x2="${across ? 1 : 0}" y2="${across ? 0 : 1}">` +
      colours.split(' ').map((colour,i,all) =>
        `<stop offset="${i/(all.length-1)}" stop-color="#${colour}"/>`).join('') + '</linearGradient>';
    const halo = (name, colour) => `<radialGradient id="${prefix}${name}">
      <stop stop-color="#${colour}"/><stop offset=".4" stop-color="#${colour}" stop-opacity=".45"/>
      <stop offset="1" stop-color="#${colour}" stop-opacity="0"/></radialGradient>`;
    const pattern = (name,w,h,body) =>
      `<pattern id="${prefix}${name}" width="${w}" height="${h}" patternUnits="userSpaceOnUse">${body}</pattern>`;

    function finishes() {
      return gradient('steel','557372 1e393c 294448 15242b 101e24') +
        gradient('rail','112024 346060 416264 152a32 476966 152129',true) +
        gradient('gold','fff0b0 c18942 8a4c26 e3ac58 683e25') +
        gradient('rod','673b23 c18234 ffd77a 9d5729 4a2d24',true) +
        gradient('floor','1b191a 574032 8c5c3a 493429') +
        gradient('boards','bf8950 88532d 63391e 97592c 5d3521') +
        gradient('hide','98542f 72341f 371d1a') +
        gradient('chest', no===41 ? 'ac4430 732523 3d2324' :
          no===54 ? '36736b 1c4848 142a33' : '48617b 2c445c 1a273a') +
        halo('light','ffb847') + halo('dark','09151b') +
        `<radialGradient id="${prefix}shade" r=".69"><stop offset=".46" stop-color="#0d131b" stop-opacity="0"/>
          <stop offset="1" stop-color="#07111a" stop-opacity=".63"/></radialGradient>` +
        pattern('grain',163,36,
          line('M0 1H163M0 34H163','#301e18',2) + line('M0 3H163','#ffce83',1.5,.62) +
          line('M0 14Q27 8 55 15T105 15L163 14M0 19Q26 14 51 20T110 19H163M31 28H81M117 25H150','#512b1a',2,.52) +
          oval(86,15,12,3,'#39211b',null,0,.54)) +
        pattern('wear',107,79,
          path('M7 34l22-9-13 9M91 8l7-1-12 8M72 41l-7 11 1-9M19 67l8-6-4 6','#ffdb9c',null,0,.35) +
          path('M35 55l18-6-10 6M90 63l12-3-7 5M12 17l9-11-3 7','#181622',null,0,.47)) +
        pattern('shutter',84,35,box(0,0,84,35,0,'steel') + line('M0 3H84M0 27H84','#95a597',2,.39)) +
        pattern('brick',102,60,box(0,0,102,60,0,'#573832') +
          line('M0 0H102M0 30H102M25 0V30M76 30V60','#282529',5) +
          line('M2 5H20M30 5H100M2 35H70M82 35H101','#ad714d',2,.72));
    }

    function door() {
      return box(0,0,1000,90,0,'shutter','#101c22',8) + box(0,90,1000,20,0,'steel',ink,4) +
        many(12,i=>stud(104+72*i,98,3)) +
        path('M0 0H56V800H0ZM945 0H1000V800H945Z','brick') +
        [44,901].map(x=>box(x,0,52,800,0,'rail','#101c1f',6) +
          box(x,0,52,800,0,'wear',null,0,.32) + many(6,i=>stud(x+23,i*127+32,6))).join('');
    }

    function numberPlate() {
      return at(22,37,box(4,7,145,98,8,'#0e191f') + box(0,0,145,98,8,'#204149','#deb97b',4) +
        box(7,7,131,84,5,null,'#efca84',1.7) + stud(14,48,4) + stud(131,48,4) +
        `<text x="73" y="75" text-anchor="middle" fill="#ffedbf" font-size="76"
           font-family="Georgia,serif" font-weight="bold">${no}</text>` +
        box(0,0,145,98,8,'wear',null,0,.35),1,-3);
    }

    function floor() {
      return box(0,573,1000,227,0,'floor') +
        many(15,i=>line(`M${i*140-450} 800L${i*54+119} 573`,ink,5,.82)) +
        line('M0 635H1000M0 702H1000M0 789H1000','#37251a',5) +
        line('M0 638H1000M0 705H1000M0 792H1000','#b68b53',2) +
        box(0,573,1000,227,0,'wear',null,0,.5) +
        oval(512,669,446,56,'#0d0f12',null,0,.81);
    }

    function suitcase(x,y,w,h,angle) {
      const centre = w/2;
      return at(x,y,path(`M2 5L31-20H${w-34}L${w-1} 4Z`,'#9b643e',ink,4) +
        box(0,0,w,h,13,'hide',ink,4) + box(0,0,w,h,13,'wear',null,0,.5) +
        box(6,6,w-12,h-12,9,null,brass,1.5,.63) +
        line(`M1 22H${w-1}`,ink,6) + line(`M3 19H${w-4}`,brass,2) +
        [20,w-37].map(a=>box(a,0,19,h,2,'#432921',ink,3) +
          box(a-3,11,25,30,3,'gold',ink,3) + box(a+3,17,13,16,2,'rod',ink,2)).join('') +
        at(centre,30,line('M-34 0Q-34 25-16 25H16Q34 25 34 0',ink,14) +
          line('M-34 0Q-34 22-16 22H16Q34 22 34 0','#a0653e',6) + stud(-34,0,7) + stud(34,0,7)),1,angle);
    }

    function trunkInlay() {
      const corners = path('M107 74H148L123 84L107 109ZM107 169V140L120 158L151 169Z',brass) +
        line('M109 119L126 89L156 79M109 130L128 154L167 165',brass,2.4);
      const mark = no===41 ? star(131,121,1.08,'gold','#552e20',-10) :
        no===54 ? path('M119 120L131 100L143 120L131 141Z','#225452',brass,2.8) + dot(131,120,5,brass) :
          path('M131 140Q105 113 131 103Q157 113 131 140Z','patina',brass,2.5) + line('M131 131V114',brass,2);
      const panel = corners + mark;
      return fade(.77,panel + `<g transform="translate(409 0) scale(-1 1)">${panel}</g>` +
        line('M136 167H274M108 74H151M254 74H301',brass,2.5));
    }

    function trunk() {
      const top = 'M0 4L43-46H367L411 4Z';
      return at(297,484,path(top,'#a47948',ink,5) + path(top,'grain') +
        box(2,4,407,194,0,'chest',ink,6) + box(5,8,401,185,0,'wear',null,0,.48) +
        line('M2 55H409M0 187H410',ink,18) + line('M2 50H409M0 183H410','#a16b3a',5) +
        line('M2 7H409','#efb96b',7) + trunkInlay() +
        [13,77,312,376].map(x=>box(x,3,22,193,1,'#482e21',ink,3) +
          line(`M${x+4} 6V193`,brass,2) + many(6,i=>stud(x+11,16+i*33))).join('') +
        [70,304].map(x=>box(x,31,36,51,4,'gold',ink,4) + box(x+9,39,18,27,1,'rod',ink,3)).join('') +
        path('M169 23h70v55l-11 13h-48l-11-13Z','gold',ink,4) +
        box(185,29,38,36,2,'rod','#673e22',3) + path('M201 49a6 6 0 1 1 7 0l2 10H199Z',ink) +
        line('M152 121Q196 156 255 121',ink,21) + line('M152 118Q196 151 255 118','#8a5132',12) +
        stud(150,117,12) + stud(256,117,12));
    }

    function crateStamp() {
      const dye = no===41 ? '#8d362c' : no===54 ? '#304946' : '#304657';
      const badge = no===41 ?
        path('M-29 5L0-17L29 5ZM-25 7H25V18H-25Z',dye) +
        path('M-14 3L0-15L-4 3ZM14 3L0-15L4 3ZM-8 18L0 7L8 18Z','#e7c181') +
        line('M0-15V-24L12-22L0-18',dye,2) :
        no===54 ? box(-22,-12,44,28,2,dye) + dot(0,2,11,null,'#e8c180',3) +
          dot(0,2,6,'#e7c181') + box(-15,-17,13,5,1,dye) :
          many(6,i=>at(0,0,path('M0 0Q-16-9 0-23Q16-9 0 0Z',dye),1,i*60)) + dot(0,0,6,'#e8c180');
      return at(110,79,path('M-60-35H57L62-23V35H-55L-61 25Z','#d4ad74','#613b24',2) +
        box(-54,-29,109,58,1,null,dye,2.5) + badge +
        line('M-46-9H-32M-46-3H-37M-46 3H-32M34-8H47M37-2H47M33 4H47',dye,2.3) +
        box(-58,-31,117,64,0,'wear',null,0,.7),.91,-8);
    }

    function crate() {
      const top = 'M0 0L32-37H210L255 0Z';
      return at(661,558,path(top,'#b48650',ink,4) + path(top,'grain') +
        box(0,0,255,170,0,'boards',ink,5) + box(0,0,255,170,0,'grain') +
        box(11,10,233,149,0,null,'#8e5a36',19) + box(21,20,213,128,0,null,ink,3) +
        path('M23 146V124L207 21H230V39L49 147Z','#93613e',ink,3) +
        line('M4 3H251M23 22V146H231M26 124L208 23',brass,2) +
        many(4,i=>stud(10+i*78,11)+stud(10+i*78,160)) +
        box(0,0,255,170,0,'wear',null,0,.46) + crateStamp());
    }

    function star(x,y,scale,fill,outline,angle=0) {
      return at(x,y,path('M0-12L3-4L11-3L5 2L7 10L0 6L-7 10L-5 2L-11-3L-3-4Z',fill,outline,1.6),scale,angle);
    }

    // The old organ front was painted with the view across the water. Keep
    // the middle of the bay in shadow behind the free-standing barrel organ.
    function pier() {
      const wheel = at(759,257,
        line('M-49 90L0 0L45 90M-32 89L0 0L31 89','#28343a',7) +
        dot(0,0,72,null,'#29313a',7) + dot(0,0,66,null,'#c89459',2) +
        many(12,i=>at(0,0,line('M0 0L0-74M-14-67L17-50L0-72L-32-53','#333a3e',2.4) +
          dot(0,-71,4,'#e8c179'),1,i*30)) +
        many(12,i=>at(72*Math.sin(i*Math.PI/6),-72*Math.cos(i*Math.PI/6),
          line('M-10 14L0 0L10 14','#2c333b',2.5) +
          path('M-13 12H13L9 22H-9Z',i%2?'#884334':'#ab7543','#252d34',2.5) +
          line('M-9 13H9','#edbc6d',2))) +
        dot(0,0,12,'#8e4d32','#172c30',4) + star(0,0,.68,cream));
      const tower = at(223,223,
        path('M-21 77L-11 0H11L21 77Z','#dfbc81','#303331',4) +
        path('M2 3H10L21 76H4Z','#ab7748') +
        path('M-13 18L13 7L15 25L-15 38ZM-17 55L17 39L19 58L-19 73Z','#973e2f') +
        box(-15,-19,30,19,1,'#ffd678','#282e31',4) +
        line('M-6-19V-1M7-19V-1M-22-9V2H22V-9M-21-5H21M0-34V-43','#253036',3) +
        path('M-21-20L0-36L21-20Z','#613e39','#262e32',3) +
        box(-4,28,8,12,4,'#293236') + box(-6,59,12,18,4,'#263336') +
        path('M16 73V55H51V76Z','#b18a57',ink,3) + path('M10 55L24 42H44L57 55Z','#673731',ink,3) +
        box(31,60,8,9,0,'#ffcb71') + dot(0,-9,50,'light',null,0,.78) + dot(0,-9,5,cream));
      return box(80,144,840,243,0,'bay') +
        oval(736,305,278,164,'light',null,0,.37) +
        path('M225 214L587 203L533 273Z','#ffd785',null,0,.19) +
        path('M223 214L590 205L547 224Z','#ffde89',null,0,.13) +
        line('M294 261Q312 253 343 258L409 258M655 280H709M630 273H673M294 249H330','#f2d89d',2.6,.33) +
        line('M302 213Q314 209 321 220Q324 207 340 207M340 234Q349 229 354 237Q361 229 371 229','#182d31',3.3) +
        path('M80 308L145 282L196 300L254 287L313 304L390 316L460 326H80Z','#344948') +
        tower +
        path('M83 325L144 302L180 309L196 291L239 295L265 303L286 295L315 311L359 322V347H83Z','#1d3336') +
        line('M164 308L200 296L225 297M272 306L285 299L307 311','#a98557',2.7,.76) +
        wheel +
        path('M584 350V319L603 315V305L636 288L669 305V319H817V310L856 285L911 309V354Z','#223036') +
        line('M578 335H921M610 305H663M827 309H885','#bc844c',4) +
        many(18,i=>dot(604+i*16,326,2+i%2,i%5 ? '#faca76':'#977044')) +
        box(82,338,840,141,0,'surf') +
        many(5,i=>line(`M${620+i*62} 339l11 68m-8-64l-12 68`,'#1c3032',5)) +
        many(42,i=>line(`M${113+(i*137)%708} ${341+(i*29)%87}l${8+(i*31)%82} -1`,
          i%4===0 ? '#e5c486':'#78aaa1',1+i%3,.29)) +
        box(95,154,810,266,0,'wear',null,0,.31) +
        many(9,i=>line(`M${134+i*94} 144V416`,'#0c1a21',2,.19)) +
        box(87,410,828,186,0,'#3b2b26',ink,5) +
        box(87,415,828,178,0,'grain',null,0,.65) +
        line('M100 411H900','#87613b',8) + line('M100 408H900','#e5b478',2) +
        mirror(at(252,431,box(-93,0,186,106,9,'#23474a',ink,5) + box(-86,7,172,92,6,null,'#996637',4) +
          path('M-71 52Q-33 48 0 15Q33 48 71 52Q33 56 0 89Q-33 56-71 52Z','#80362b','#c58a43',3))) +
        oval(497,352,229,169,'dark',null,0,.9);
    }

    function carouselPost(x) {
      return at(x,149,
        box(-13,10,26,402,5,'rod',ink,4) +
        many(11,i=>at(0,32+32*i,path('M-12 10L12-4V9L-12 24Z','#9a3828','#592820',1.8) +
          line('M-11 10L11-3','#ffd783',2))) +
        [-2,334].map(y=>at(0,y,
          path('M-29 0H29Q28 13 14 21L19 32H-19L-14 21Q-28 13-29 0Z','rod',ink,4) +
          box(-24,29,48,12,5,'gold',ink,3) + box(-19,44,38,7,3,'gold',ink,2) +
          line('M-19 5L-9 17M-4 6L-2 17','#ffe19d',2))).join('') +
        box(-29,381,58,40,4,'rod',ink,4));
    }

    function canopy() {
      // Splayed satin panels. Three of the old bulbs have gone out.
      const hem = i=>Math.round(155-.64*(i-6.5)**2);
      return many(13,i=>{
        const x=77+65*i, y=hem(i), rise=hem(i+1)-y;
        const top=149+54*i-x, end=top+54;
        const base=`M${top} ${80-y}H${end}L65 ${rise}L0 0Z`;
        const scallop=`M0 0L65 ${rise}v11Q36 ${55+rise*.5} 0 11Z`;
        const lit=![1,8,10].includes(i);
        return at(x,y,path(base,i%2 ? 'linen':'stripe','#4d2a22',3) +
          line(`M${top+5} ${82-y}L5 -4`,'#ffe9b9',2.8,.47) + path(base,'wear',null,0,.5) +
          path(scallop,i%2?'#852b24':'#174045','#341f20',4) +
          line(`M2 9Q32 ${50+rise*.5} 63 ${rise+9}`,'#e1a95e',4) +
          line(`M0 0L65 ${rise}`,'#ffcc7b',6) +
          at(32,14+rise*.5,dot(0,1,10,'#4e2e21',ink,2) +
            dot(0,0,7,lit ? '#ffdb77':'#a07751') +
            (lit ? dot(0,0,35,'light',null,0,.82) + dot(-1,-1,5,cream) : dot(-2,-2,2,'#d7af7c'))));
      });
    }

    function carouselCrest() {
      const scroll = path('M-47-6C-100-13-118-58-168-28Q-203-10-220-32Q-210 7-181 6Q-206 16-194 34Q-168 19-146 27Q-101 45-52 29Z',
        '#8e3226','#271c1b',6) +
        path('M-57 8C-109 29-112-39-161-19C-196-4-208-20-208-20Q-192 5-157-5Q-127-10-138 6C-149 14-148-2-155 3C-172 26-115 30-120-3Q-96 30-66 28Z',
          'gold','#4a281f',2.8) +
        line('M-204-17Q-191-7-162-18Q-138-29-119-10M-151 14Q-135 21-129 1','#f8ca75',2.8) +
        path('M-70-11Q-87-49-150-52Q-132-37-111-35Q-97-15-70-11Z','gold','#41261f',3) +
        line('M-137-48Q-101-42-82-23',cream,2) +
        star(-97,-5,.82,'#e5af53','#55291b',-16);
      const mane = path('M-21-30Q-3-58 20-40C49-43 33-15 57-10Q55 3 44 3Q64 17 62 35Q42 22 41 35L23 43Z',
        'gold','#46281c',3.5) +
        line('M-5-38Q20-52 29-29T49-11M18-29Q34-26 33-9T49 12M36 8Q55 14 55 25','#873f22',3);
      const head = path('M-25-30L-30-54Q-12-47-9-33Q16-42 30-17Q42 16 53 33Q26 59-17 51Q4 32 0 3L-34 25Q-44 35-55 23Q-63 13-50 2L-32-22Z',
        'ivory','#301f1b',4) +
        path('M-51 9L-40 16L-7-6Q8-11 10-19Q18 7 11 30L28 46L-16 51Q3 32 0 3L-35 25Q-50 36-56 17Z','#b9753e',null,0,.62) +
        path('M-26-48L-21-28L-14-32Z','#a85537') +
        line('M-30-18L-49 6M-5-28Q17-33 24-14M-5 38Q7 21 4 3',cream,3) +
        path('M-32-17Q-20-27-13-16Q-19-4-32-17Z',ink,'#824729',1.7) +
        dot(-24,-17,2,cream) + oval(-49,11,3.8,2.8,ink) +
        line('M-52 24Q-43 24-37 18',ink,2) +
        line('M-40-7L-29 14L-5-14L-14-32M-3-14Q31 3 40 33','#792a20',6) +
        line('M-41-8L-31 13L-7-15M-3-16Q30-2 42 32','#e76836',2) +
        dot(-6,-15,6,'#cf8234',ink,2) + dot(-6,-15,3,cream) +
        dot(-30,13,6,null,'#704125',2.5) +
        line('M-26 16Q-4 45 38 29','#552d20',3) +
        path('M-9-32Q-25-16-40-27Q-31-26-25-38Q-17-44-9-32Z','#e7a752','#622c19',2.4);
      return mirror(at(500,90,scroll)) +
        at(500,90,dot(0,5,81,'#271d1a') + dot(0,0,79,'gold','#40241b',5) +
          dot(0,0,68,'#163d45','#672c1c',4) + dot(0,0,63,null,'#f1bf6d',2.5) +
          many(20,i=>at(0,0,dot(0,-73,2.7,cream),1,i*18)) +
          at(-1,2,mane + head,.89,-5) + dot(0,0,77,'wear',null,0,.51) +
          path('M-14 72L0 96L14 72L0 62Z','gold','#4a261a',3) + dot(0,75,5,'#912f22','#5c281c',2));
    }

    function carousel() {
      return gradientRoom('182934 283b42 173238 1c2429') +
        `<defs>${gradient('bay','112e40 37626b 65918b b6986c 846349')}
          ${gradient('surf','365a5c 1a353d 18272e')}
          ${gradient('linen','ac7b4b ffdfa2 cb914e')}
          ${gradient('stripe','702124 d15332 8d2725')}
          ${gradient('ivory','ffedb9 fde2a5 d9a062')}</defs>` +
        pier() + carouselPost(130) + carouselPost(870) + canopy() +
        oval(492,187,317,159,'light',null,0,.17);
    }

    function lantern(x,y,scale,angle,red) {
      // Rice paper over curved bamboo ribs, with a sprig of plum blossom.
      const bloom = (x,y) => at(x,y,many(5,i=>at(0,0,oval(0,-4,3.8,5.2,'#982f29'),1,72*i)) +
        dot(0,0,2.4,'#ffde87'));
      return at(x,y,
        line('M0-66V-258','#17181f',5) + line('M-2-75V-251','#997543',1.6) +
        oval(0,0,179,187,'light',null,0,red ? .54 : .68) +
        line('M-22-68Q-17-97 0-95Q17-97 22-68',ink,4) +
        path('M-28-63C-67-49-67 49-28 63H28C67 49 67-49 28-63Z',red?'scarlet':'paper','#541f1d',4) +
        oval(0,-8,57,79,'light',null,0,.7) +
        many(11,i=>{
          const h=10*i-50, w=Math.round(57-.0058*h*h);
          return line(`M${-w} ${h}Q0 ${h+6} ${w} ${h}`,'#853022',2.2,.53);
        }) +
        line('M-30-55C-50-30-50 30-30 55M-10-58C-16-30-16 30-10 55','#fff2c4',2.4,.51) +
        line('M-42 45Q-31 13-6 7Q5 3 21-24M-16 11Q-14-11-25-23M3-2L25-1L44-15','#562620',3.4) +
        path('M-22 13Q-40 12-46-7Q-29-7-22 13ZM9-7Q5-20 1-26Q15-23 9-7ZM-14 8Q-4 12 11 8Q0 21-14 8Z','#793526') +
        bloom(-24,-21) + bloom(23,-26) + bloom(27,-1) + bloom(-11,5) +
        [-73,59].map(t=>box(-31,t,62,14,4,'#34222a',ink,3) +
          line(`M-26 ${t+4}H26`,brass,2.5)).join('') +
        dot(0,79,6,'gold',ink,2) + path('M0 85Q16 98 12 119L-9 114Q-14 99 0 85Z','#9d3828',ink,2.7) +
        line('M-4 91L-5 109M2 91L5 112M-7 95H7','#f38c48',2),scale,angle);
    }

    function curtains() {
      const pleats = path('M74 81H364C326 243 234 315 151 351Q242 433 263 594H78Z','drape',ink,5) +
        path('M74 89H178Q139 293 119 332Q172 396 186 580H116L108 368Z','#331929') +
        path('M159 93H237Q202 277 129 329Q194 225 159 93ZM159 376Q225 475 212 589L184 587Q191 466 159 376Z','#4a1b29') +
        path('M225 85H353Q282 255 148 331Q299 175 225 85Z','#822c39') +
        line('M249 112Q239 253 146 326M163 393Q206 477 201 571','#d7664c',5,.64) +
        line('M354 90Q326 253 147 344Q237 448 253 581','#d3a758',5) +
        line('M337 102Q311 248 142 336Q223 453 239 575','#be713b',2.5) +
        path('M85 327Q121 344 167 330L171 350Q125 365 86 349Z','gold',ink,3) +
        line('M117 346Q214 349 215 295','#e1b466',5) +
        path('M70 101Q193 238 388 86H94Z','drape',ink,5) +
        line('M103 115Q231 201 363 101',brass,5) +
        line('M132 113Q225 174 334 105','#d15b46',4,.8);
      return mirror(pleats);
    }

    function print(x,y,angle,motif) {
      const sepia='#4a3935', silver='#debf8a';
      const scenes = [
        path('M-31 50L-9 58L29 50L21 60H-23Z',sepia) +
          path('M-22 48L1 16V51ZM6 28L23 46H6Z',silver) + line('M3 13V54',sepia,2),
        oval(-5,31,12,15,sepia) + path('M-17 36L-14 45L-26 54L-30 63H27L15 51L1 46L4 36H11L6 27Z',sepia) +
          path('M-18 25Q-19 5 1 11L7 22L20 26L-29 31Z',sepia) +
          path('M-13 44L5 51L5 59Z',silver),
        path('M-31 60L-22 49L-12 52L-8 26H4L9 51L30 59V65H-31Z',sepia) +
          box(-8,17,12,8,1,silver,sepia,2) + path('M-12 16L-2 9L9 16Z',sepia) +
          path('M-3 19L-29 13V25Z',silver),
        dot(0,35,21,null,sepia,3) + line('M-15 61L0 35L17 61M-21 35H21M0 14V55M-15 20L15 50M15 20L-15 50',sepia,2) +
          box(-30,56,60,6,0,sepia)
      ];
      return at(x,y,box(-35,3,78,79,1,'#141422',null,0,.58) +
        path('M-38 0H38V77L-36 79Z','#dec697','#3a2a27',2) +
        box(-31,7,62,58,0,'print',sepia,2) + scenes[motif] +
        box(-34,3,68,67,0,'wear',null,0,.7) + line('M-23 71H18','#967351',2) +
        box(-5,-10,10,26,2,'#a56539',ink,2) + line('M-2-6V10','#e3ad69',2),1,angle);
    }

    function fieldCamera() {
      const legs = [-1,0,1].map(side=>at(0,0,
        path('M-11 0H11L6 230H-6Z','#824528',ink,4) +
        line('M-5 12L-3 222','#d39251',3) + box(-11,106,22,18,1,'gold',ink,2) +
        box(-11,14,22,8,1,'gold',ink,2),1,side*27)).join('');
      const lens = dot(-31,5,39,'gold',ink,5) + dot(-31,5,32,'#221b1d','#78422a',3) +
        dot(-34,4,26,'lens',brass,4) + dot(-37,5,15,'#101c27',ink,2) +
        path('M-52-6Q-47-21-26-16L-34-10Q-47-6-52 7Z','#f3e7ae',null,0,.8) +
        line('M-21 21Q-13 18-13 7','#cd8953',3) + dot(-24,-2,3.8,cream);
      return at(744,267,
        at(10,66,legs) +
        path('M42-63C108-87 119-13 123 34Q140 67 115 110Q100 86 83 105L63 97L51 48Z','#241e24',ink,5) +
        line('M96-32Q97 7 110 24T113 83M84-12L91 79','#483339',5) +
        box(-72,52,157,17,3,'hide',ink,4) +
        path('M-71 55V-38L1-65H82V48L38 56Z','#713621',ink,5) +
        path('M-73-40L10-69H86L12-39Z','#bc7b47',ink,4) +
        many(6,i=>at(9+i*11,-39-i*4,
          path(`M0 0L9-6L13 4V${90+i*3}L4 ${93+i*3}Z`,'#341d21',ink,2) +
          line(`M6-4L8 ${89+i*3}`,'#9b4635',3))) +
        box(75,-68,12,120,2,'rod',ink,3) +
        box(-80,-48,102,105,4,'hide',ink,5) + box(-71,-38,83,86,3,'#86472f','#dab068',3) +
        [-70,12].map(x=>stud(x,47)+stud(x,-39)).join('') + lens +
        line('M-52-48V-62Q-28-76-6-62V-48',ink,8) +
        line('M-50-56Q-30-78-7-56','#a86337',3) +
        line('M-74 17C-147 47-80 151-115 128Q-126 123-116 106',ink,4) +
        oval(-116,100,8,13,'#6f3025',ink,3) +
        box(-50,62,54,10,2,'gold',ink,2) + stud(42,59,8),1.01,-3);
    }

    function plateCabinet() {
      return at(103,361,
        path('M0 0L57-25H257L274 0Z','#8a5633',ink,4) +
        box(0,0,275,216,3,'hide',ink,5) +
        many(8,i=>at(9+i%2*130,9+Math.floor(i/2)*49,
          box(0,0,125,45,2,'#633520',ink,3) + box(3,3,118,39,2,null,'#bb8144',2) +
          box(42,6,40,16,2,'#be9c65','#412721',3) +
          line('M47 13H71M52 17H78','#755337',1.8) +
          path('M44 36Q47 15 80 28L82 36Z','gold',ink,2))) +
        at(143,-10,many(5,i=>box(-76+i*4,-5*i,122,6,1,i%2 ? '#c69459':'#936744',ink,2)) +
          path('M-61-21L-34-49H73L62-21Z','#d4b377',ink,3) +
          path('M-41-26L-28-44H60L50-26Z','#675246') +
          line('M-19-33L3-34L22-40L40-35','#aa945f',3),1,-5));
    }

    function booth() {
      return gradientRoom('151724 243039 163339 171824') +
        `<defs>${gradient('paper','b75b27 e89747 fff1a8 ffb24d 8a301f',true)}
          ${gradient('scarlet','6b1c21 c63929 fe8031 da3b28 831823',true)}
          ${gradient('print','6c5447 af9670 d4b880 97845e')}
          ${gradient('velvet','131827 273342 172837 293849 142032',true)}
          ${gradient('lens','25434a 634b38 292738 101824')}
          ${gradient('patinaGlass','6e8f78 253939 122624')}
          ${gradient('drape','331b29 742835 ac443e 57192e 45192c',true)}</defs>` +
        studioCloth() + curtains() + plateCabinet() +
        line('M215 79Q492 185 797 75','#0d141b',5) +
        line('M218 77Q492 183 796 73','#9a7954',2) +
        print(363,118,9,0) + print(450,131,-4,1) + print(543,129,5,2) + print(630,118,-11,3) +
        lantern(186,226,1.05,4,false) + lantern(283,180,.59,-6,true) + lantern(855,171,.6,-5,true) +
        fieldCamera() + oval(189,241,247,235,'light',null,0,.14);
    }

    // Midnight cloth with metallic embroidery, pinned behind the sitter.
    function studioCloth() {
      return box(197,91,606,500,0,'velvet') +
        many(21,i=>star(233+(i*137)%540,163+(i*67)%264,.34+(i%3)*.14,'#897a61',null,i*32)) +
        path('M410 238Q369 293 424 325Q374 329 370 292Q360 255 410 238Z','#b4955c') +
        line('M244 112Q494 249 749 112M237 112Q489 268 751 112','#bc8c55',2.1,.59) +
        oval(501,371,170,165,'dark',null,0,.8);
    }

    function glasshouse() {
      const beam = d => line(d,'#122c34',12) + line(d,'#365257',6) +
        line(d,'#a8b399',1.8,.85);
      const rib = 'M114 398V343C114 40 886 40 886 343V398';
      return box(91,91,820,400,0,'sky') +
        dot(601,200,146,'moonlight',null,0,.93) + dot(601,200,34,'#f1efd0') +
        path('M467 211L518 205H573L600 212L665 214H476ZM327 171H446L421 166L383 163Z','#c6d9cd',null,0,.5) +
        path('M58 303L214 284L256 315L319 300L368 322L460 306L519 330L606 309L683 312L751 285L940 324V424H58Z','#526e76') +
        many(14,i=>at(239+i*42,311+i*41%29,
          path('M-25 7L-12-3V-17H-5V-10L4-19L23 5V56H-25Z','#335661') +
          line('M-25 6L4-19L24 5','#9ebeb8',3) +
          box(-7,8,6,9,0,i%3 ? '#6d9690':'#e6b76c'))) +
        many(67,i=>dot(113+(i*197)%766,119+(i*73)%220,1+(i%6)*.35,'#d7e8d6',null,0,.38+i%3*.17)) +
        path('M121 338L228 109H333L214 337ZM252 336L361 103H394L274 333ZM698 345L791 111H870L771 343Z','#d4fff0',null,0,.1) +
        mirror(beam('M112 108V520M199 108V480M307 110V456M428 111V463') +
          line('M371 110L386 142L374 159L395 185L410 212M374 159L349 171L336 188M395 185L385 215','#d1e2d7',2,.52) +
          path('M373 160L384 143L389 177Z','#cae1d6',null,0,.36)) +
        beam('M96 345H904M94 394H907') + beam(rib) +
        line('M132 344C132 62 868 62 868 344','#244652',5) +
        mirror(line('M500 345L150 247M500 345L236 178M500 345L366 130','#2a4d50',6) +
          line('M500 344L151 245M500 344L237 176M500 344L368 128','#92aba2',1.7)) +
        beam('M500 344V115') + path('M369 345A131 90 0 0 1 631 345Z','#21454b','#132e32',6) +
        line('M373 343A127 85 0 0 1 627 343','#96b2a1',3) +
        many(10,i=>at(98+80*i,389,
          line('M0 0V-40Q40-2 80-40V0M0-40Q39-80 80-40','#233f47',5) +
          path('M40-28L47-20L40-12L33-20Z','#a08957'))) +
        path('M321 119L365 114L343 158L339 143L328 152Z','#1b3947',null,0,.83) +
        path('M89 399H911V573H89Z','#142e32') +
        box(94,408,812,165,0,'grain',null,0,.41) +
        oval(501,383,287,194,'dark',null,0,.95);
    }

    function cog(x,y,size,teeth,angle) {
      const rim = '#503d2c';
      return at(x,y,many(teeth,i=>at(0,0,
        path('M-9-67L-7-84H7L9-67Z','#bc8b50',rim,3) +
        line('M-6-80H6',brass,2),1,i*360/teeth)) +
        many(6,i=>at(0,0,
          path('M-7-5L-5-51L-16-65H16L5-51L7-5Z','#9a6b45',rim,3) +
          line('M-4-17L-2-50L-9-59','#edc17a',2),1,60*i)) +
        dot(0,0,65,null,'#3c3229',17) + dot(0,0,65,null,'gold',12) +
        dot(0,0,60,null,'#fdd595',1.5) + dot(0,0,20,'gold',rim,3) +
        dot(0,0,12,'#305357',ink,3) + stud(0,0,7),size,angle);
    }

    function clockwork() {
      const casework = path('M-54-42L-43-99L-21-84Q0-121 21-84L43-99L54-42V100L34 151H-34L-54 100Z',
        'patina',ink,5) +
        path('M-43 29V96L-26 139H26L43 96V29Z','#192d32','#8f6840',4) +
        line('M-6 68L8 118','rod',9) + dot(9,115,22,'gold',ink,4) + dot(9,115,15,null,'#82572e',3) +
        dot(0,-95,11,'gold',ink,3) + dot(0,0,86,'patina',ink,5) +
        dot(0,0,78,'gold',ink,3) + dot(0,0,69,'face','#4f351f',4) +
        dot(0,0,48,null,'#805f3d',1.8) + dot(0,0,44,null,'#906844',1.5) +
        many(12,i=>at(0,0,
          path('M0-65L4-58L0-50L-4-58Z','#432d22') +
          line('M13-61L12-57M19-60L18-56M25-58L24-54','#603e2a',2),1,i*30)) +
        path('M-43-28L-33-28L1-2L33-37L38-40L37-32L3 3L-10 15L-15 12L-7 0L-38-18Z','#142b2e',ink,2) +
        dot(0,0,8,'gold',ink,2) + dot(0,0,68,'wear',null,0,.66) +
        line('M-61 8L-26-52M-60-8L-34-54',cream,5,.3);
      return at(220,243,casework,.96,-5) +
        line('M754 252V99M800 258L819 111M820 304L830 187','#172c2f',7) +
        line('M753 252V101M798 258L817 110','#ba8d5b',2.2) +
        cog(840,165,.55,13,16) + cog(679,320,.47,12,22) + cog(770,247,.95,20,2) +
        cog(850,310,.43,11,-11);
    }

    function plantCuttings() {
      const leaf = path('M0 0Q-26-8-12-43Q-3-60-6-73Q24-47 15-18Q12-7 0 0Z','leaf','#0e2929',2.8) +
        path('M0 0Q17-33-6-73Q1-46 0 0Z','#173f36') +
        line('M0-3Q4-40-5-67M1-36L9-49M0-22L-11-36M0-16L10-28','#b0bc79',1.8,.72);
      const strand = line('M0-14Q31 30-7 82Q-33 119 6 178','#132b28',5) +
        line('M0-14Q31 30-7 82Q-33 119 6 178','#758f60',2) +
        [[7,6,-76],[9,27,64],[4,53,-53],[-5,79,62],[-16,100,-53],[-16,128,58],[-9,148,-51],[3,170,-21]]
          .map(([x,y,a],i)=>at(x,y,leaf,.8-.04*i,180+a)).join('');
      // Reuse the same leaf cuttings throughout the conservatory.
      return `<g id="${prefix}leaf-spray">${strand}</g>` +
        `<g id="${prefix}fern">${line('M0 0Q-5-106 66-181','#9ead74',4)}${
          many(8,i=>{
            const h=i*19+23, x=.002*h*h;
            return at(x,-h,leaf,.95-.06*i,72+i*.5) + at(x,-h,leaf,.92-.058*i,-65+5*i);
          })}${at(51,-157,leaf,.58,30)}</g>`;
    }

    function sprig(type,x,y,scale,angle) {
      return at(x,y,`<use href="#${prefix}${type}"/>`,scale,angle);
    }

    function snowdrops(x,y,scale,angle) {
      const bell = path('M0-5Q-16 0-19 27Q-3 25 0 11Q3 25 20 24Q15 0 0-5Z','#eae5c3','#2a534c',2.4) +
        path('M0-2Q-10 15 0 29Q9 16 0-2Z','#d4e4cc','#769782',1.6) +
        oval(0,-5,6,9,'#7ba068','#254837',2);
      return at(x,y,
        path('M-3 6Q-39-85-51-91Q-25-91 2-22Q22-89 66-99Q16-51 8 6Z','leaf','#182f2c',3) +
        line('M1 0Q-17-154 14-148Q35-145 34-122M0 0Q-15-127-42-125Q-59-125-61-98','#122d29',6) +
        line('M1 0Q-17-154 14-148Q35-145 34-122M0 0Q-15-127-42-125Q-59-125-61-98','#98ae73',3) +
        at(34,-120,bell,1.08,-12) + at(-61,-95,bell,.95,17),scale,angle);
    }

    function overgrowth() {
      return fade(.63,mirror(sprig('fern',243,536,1.06,5) + sprig('fern',299,501,.86,-22) +
        sprig('fern',117,480,.97,-31))) +
        sprig('leaf-spray',113,104,.92,-6) + sprig('leaf-spray',304,75,.63,7) +
        sprig('leaf-spray',686,84,.69,10) + sprig('leaf-spray',902,95,1.16,4) +
        sprig('fern',382,506,.84,-8) + sprig('fern',660,531,.85,-46) +
        sprig('fern',857,536,.94,-9) + sprig('fern',112,479,.86,-20) +
        snowdrops(128,452,.74,12) + snowdrops(839,462,.68,11);
    }

    function garden() {
      return gradientRoom('244456 395460 284953 172a34') +
        `<defs>${gradient('sky','2b5066 6996a0 92bab2 567f82 294758')}
          ${gradient('face','f1d89c d9bb83 cf9d59')}
          ${gradient('patina','49716a 335957 233933 183136',true)}
          ${gradient('leaf','a2b27a 50775a 2b5644 183b33')}
          ${halo('moonlight','b8e3dd')}${plantCuttings()}</defs>` +
        glasshouse() + clockwork() + overgrowth();
    }

    function tickets() {
      const strip = many(4,i=>at(0,i*35,
        path('M-25 0H25V12Q16 17 25 22V35H-25V22Q-16 17-25 12Z','#dd8975','#77362e',2) +
        box(-17,4,34,27,1,null,'#9b3d39',1.8) + star(0,17,.83,'#4e2a25') +
        line('M-14 3H-10M-4 3H0M6 3H10','#efb297',1.5)));
      return at(115,566,strip,.88,-9) +
        at(117,564,box(-20,0,40,9,3,'gold',ink,3) + stud(0,5)) +
        at(-25,727,path('M0-12Q93-59 251 27L269 99H0Z','#1b4341',ink,6) +
          path('M0-8Q95-47 253 33L254 57Q83-29 0 18Z','#9a3726','#ce9145',6) +
          line('M2-8Q95-43 251 34','#f5c376',2) +
          many(5,i=>star(33+i*49,31+i*i*3,.74,'#c28b4b',ink,7*i))) +
        at(850,732,path('M-80 32Q12 34 39-35L72-20Q49 59-70 77Z','#234948',ink,5) +
          path('M-66 53C34 59 58-38 20-6Q6 10 16 24Q4 32 0 21Q-13 0 10-16Q63-52 57-10Q34 73-64 70Z','gold','#562915',4) +
          line('M-52 56Q24 52 33-4','#f4c679',3) +
          at(57,-31,dot(0,4,38,'gold',ink,5) + dot(0,3,28,'#902f28',ink,4) +
            star(0,1,1.8,'#ffc471','#653322',12)));
    }

    function darkroomShelf() {
      const bottle = path('M-16-136H16V-105Q17-95 34-82Q42-75 40-48L38-4Q0 6-38-4L-40-60Q-41-80-30-86L-16-104Z',
        '#193033','#0f2022',5) +
        line('M-11-129V-103Q-10-93-28-81Q-35-70-31-10','#51726a',5) +
        line('M-7-125V-103M-23-85L-31-73','#c9c086',2) +
        box(-18,-144,36,16,2,'hide',ink,3) + box(-22,-137,44,10,3,'patinaGlass',ink,3) +
        path('M-38-64Q0-54 38-64V-25Q0-17-38-25Z','#bba371','#755336',2) +
        line('M-28-51H22M-23-45H6M-27-35H25','#6b482d',3);
      return at(111,590,print(0,0,0,2),1.01,12) +
        at(98,662,print(0,0,0,1),1.03,-15) +
        at(153,686,print(0,0,0,0),1.13,18) +
        at(911,744,bottle,1.1) + at(847,749,bottle,.75) +
        at(803,696,box(-23,0,46,89,2,'#241c1b','#583226',2) +
          many(3,i=>box(-14,4+i*28,28,23,1,'#77513a') +
            line(`M-10 ${21+i*28}l5-8 9 2 6-8`,'#b5865d',2)) +
          many(12,i=>box(-20,3+i*7,4,4,0,'#c9b986') + box(16,3+i*7,4,4,0,'#c9b986')),1,25);
    }

    function pottingBench() {
      return at(75,740,sprig('fern',0,-32,.9,-18) + sprig('fern',-16,-5,.85,38) +
        snowdrops(-6,-18,.92,20) +
        path('M-58-68H58L44 9Q0 27-44 9Z','hide',ink,5) +
        box(-64,-84,128,26,4,'boards',ink,4) + line('M-58-76H57M-41-47H41','#d59b5c',3) +
        line('M-20-58L-12-34L-24-15L-12 11M-12-35L-3-30',ink,2.4)) +
        at(924,747,sprig('fern',16,-19,1.03,-26) + sprig('fern',15,22,.95,-77) +
          snowdrops(6,-11,.9,-15) + cog(1,0,.68,13,-12) + cog(-67,5,.31,9,2));
    }

    function lightRoom() {
      const beam = no===41 ? 'M412 171L210 534L690 498L557 172Z' :
        no===54 ? 'M177 217L471 491L815 534L222 179Z' : 'M582 149L151 539L426 565L652 175Z';
      const tint = no===72 ? '#c1e8e4' : '#ffda8b';
      return path(beam,tint,null,0,.065) +
        oval(215,456,175,134,'dark',null,0,.78) + oval(780,458,160,132,'dark',null,0,.72) +
        oval(500,449,212,90,no===72 ? 'moonlight' : 'light',null,0,.19) +
        many(54,i=>dot(145+(383*i)%709,173+(107*i*i+37*i)%365,.8+i%6*.26,tint,null,0,.15+i%5*.1));
    }

    function gradientRoom(colours) {
      return `<defs>${gradient('back',colours)}</defs>` + box(0,0,1000,800,0,'back');
    }

    const scene = no===41 ? carousel() : no===54 ? booth() : garden();
    return `<svg class="room" aria-hidden="true" focusable="false" viewBox="0 0 1000 800"
      preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" stroke-linejoin="round" stroke-linecap="round">
      <defs>${finishes()}</defs>${scene}${lightRoom()}${floor()}${door()}${no===41 ? carouselCrest() : ''}
      ${trunk()}${suitcase(78,620,291,91,-4)}${suitcase(82,546,268,88,-2)}${crate()}
      ${line('M665 559H912M83 544L348 536','#f6c379',4,.75)}
      ${no===41 ? tickets() : no===54 ? darkroomShelf() : pottingBench()}
      ${box(0,0,1000,800,0,'shade')}${numberPlate()}
    </svg>`;
  };
})();

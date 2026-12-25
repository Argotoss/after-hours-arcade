/* Greywake • an original, layered woodcut for The Long Winter. */
(() => {
  'use strict';
  let impression = 0;
  const path = (d, fill, a = 1) => `<path fill="${fill}" opacity="${a}" d="${d}"/>`;
  const ink = (d, color, w = 1, a = 1) => `<path fill="none" stroke="${color}" stroke-width="${w}" opacity="${a}" d="${d}"/>`;
  const dot = (x, y, r, color, a = 1, ry = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${color}" opacity="${a}"/>`;
  const box = (x, y, w, h, color, a = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" opacity="${a}"/>`;
  const move = (x, y, s, svg, a = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${a}">${svg}</g>`;
  const many = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');
  const round = Math.round;
  function dice(seed) {
    return (lo, hi) => {
      seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
      return round(lo + (hi - lo) * seed / 4294967296);
    };
  }
  const ivory = '#fff5db', gold = '#ffcb65', rust = '#cd4931', charcoal = '#142f40';
  // The paper stays registered across turns. Reuse the marks in both plates.
  const paperMarks = (() => {
    const grain = dice(801);
    const flecks = (n, size) => many(n, () => `M${grain(0, 159)} ${grain(0, 159)}l${grain(4, size)/10} -.3`);
    return ink(flecks(650,16),'#071c2a',.82,.38) +
      ink(flecks(480,20),'#fffbee',.85,.56) + ink(flecks(65,49),'#f8ead2',.55,.54);
  })();
  const swatch = (colors, radial, horizontal) => {
    const tag = radial ? 'radialGradient' : 'linearGradient';
    return id => `<${tag} id="${id}"${radial || horizontal ? '' : ' x1="0" y1="0" x2="0" y2="1"'}>${
      colors.map(([offset, color, alpha = 1]) => `<stop offset="${offset}%" stop-color="${color}" stop-opacity="${alpha}"/>`).join('')
    }</${tag}>`;
  };
  function materials(state) {
    const id = 'gw' + (++impression) + '-';
    const url = name => 'url(#' + id + name + ')';
    const use = (name, x, y, scale = 1, a = 1) => `<use href="#${id + name}" transform="translate(${x} ${y}) scale(${scale})" opacity="${a}"/>`;
    const weather = state.weather || 'clear', night = state.phase === 'night';
    const rough = weather === 'storm', fog = weather === 'fog', frost = weather === 'frost', snowing = weather === 'snow';
    const day = Math.max(1, Math.min(14, Number(state.day) || 1));
    const hope = state.hope == null ? 7 : Math.min(10, Math.max(0, +state.hope || 0));
    const people = Array.isArray(state.people) ? state.people.length : 5;
    const warm = state.warm !== false, beacon = state.beacon !== false;
    const built = name => Array.isArray(state.improvements) && state.improvements.includes(name);
    const snow = night ? '#a9cadc' : rough ? '#bfd6dc' : frost ? '#f5ffff' : '#f8f6e8';
    const blue = night ? '#527d9d' : rough ? '#7399ae' : '#a9cfdb';
    const ice = night ? '#305374' : rough ? '#47758e' : '#6da4b9';
    const rock = night ? '#142d48' : '#21485c', shade = night ? '#0d2038' : '#112f41';
    const light = warm ? (night ? '#ffb439' : '#ffc248') : (night ? '#1b354d' : '#6994a6');
    const glare = warm ? '#fff1aa' : (night ? '#375671' : '#9ebcc2');
    const sky = night ? ['#09192f', '#193c61', '#46758c', '#858ca1'] :
      rough ? ['#273f56', '#58768a', '#9cb2b8', '#f4c996'] :
      fog ? ['#859ca9', '#b5c3c4', '#eadbc8', '#ffe1b7'] :
      snowing ? ['#527791','#94b1c2','#f0cdb5','#ffdda6'] :
      frost ? ['#397f9d', '#93cbda', '#f4dcce', '#ffbc87'] :
      ['#538fa8', '#acc6cb', '#ffcbad', '#ffa674'];
    const sea = night ? ['#47748b','#265672','#123755','#0b233c'] :
      rough ? ['#6b8c96','#3b6a7c','#295264','#173d51'] :
      ['#99c9ca','#579ca9','#286d80','#12465b'];
    const defs =
      swatch([[0, sky[0]], [38,sky[1]], [73, sky[2]], [100, sky[3]]])(id+'sky') +
      swatch([[0,'#fff9da'],[58,'#ffeabd'],[100,'#ffb986']])(id+'sun') +
      swatch([[0,sea[0]],[32,sea[1]],[75,sea[2]],[100,sea[3]]])(id+'sea') +
      swatch([[0,night ? '#a8dcec' : '#fff3bb',.86],[44,night ? '#b7e5f9' : '#ffd593',.5],[100,night ? '#c1e4ff' : '#ffae6b',0]],true)(id+'aureole') +
      swatch([[0,'#fffaaf',1],[20,'#ffc347',.78],[50,'#ff9b2f',.27],[100,'#ff9c32',0]],true)(id+'lamp') +
      swatch([[0,'#ffe692',0],[65,'#ffef9d',.29],[100,'#fff9ce',.8]],false,true)(id+'beam') +
      swatch([[0,'#ffe082',.92],[40,'#ffbd68',.56],[100,'#f78348',0]])(id+'trail') +
      `<pattern id="${id}paper" width="160" height="160" patternUnits="userSpaceOnUse">` +
      paperMarks + '</pattern>';
    return {id,url,use,night,rough,fog,frost,snowing,day,people,hope,warm,beacon,built,snow,blue,ice,rock,shade,light,glare,defs};
  }

  function heavens(m) {
    const {url,night,rough,fog,snowing,day,hope} = m;
    const rand = dice(618), sunX = 603, sunY = night ? 122 : 187;
    const clouds = night ? '#83a2b3' : rough ? '#263f53' : '#fff3dc';
    const sun = night ? '#f1f8e9' : url('sun');
    const disc = night ? 41 : 78;
    const stars = night ? many(92, () => dot(rand(0,1600),rand(0,200),rand(4,14)/10,'#fff9cb',rand(2,10)/10)) : '';
    const cloudLines = many(24, i => {
      const y = rand(12,241), x = rand(-80,1530), w = rand(22,160);
      return path(`M${x} ${y}q${w/2} -${i%4+1} ${w} -1l-${w*0.7|0} 3Z`,clouds,night ? .09 : .32);
    });
    const birds = many(hope < 3 || night || rough ? 0 : 6, i => {
      const [x,y,r] = [[753,136,.75],[779,122,.53],[810,141,.45],[720,115,.41],[697,135,.4],[765,160,.28]][i];
      return move(x + day * 2,y,r,path('M-17 -6Q-5 -7 0 0Q5 -8 19 -8Q7 -5 1 4L-1 4Q-7 -3 -17 -6','#274859'));
    });
    return box(0,0,1600,285,url('sky')) +
      (night && !rough ? stars + path('M60 0H840Q742 25 683 33T543 66Q458 95 436 72Q395 32 290 62T47 98Z','#54cbbe',.1) : '') +
      dot(sunX,sunY,night ? 164 : 309,url('aureole'),rough ? .27 : fog ? .48 : .95) +
      dot(sunX,sunY,disc,sun,rough ? .4 : snowing ? .69 : .98) +
      (night ? dot(585,110,7,'#c4d8da',.62) + dot(613,144,9,'#c4d8da',.5) + dot(600,150,3,'#c4d8da') :
        ink('M524 186a79 79 0 0 1 158 0M516 187a87 87 0 0 1 174 0M504 184a99 99 0 0 1 198 0',ivory,1,.42)) +
      path('M0 68L136 64 169 56 229 53 239 49 296 48 330 53 375 53 424 64 500 70 396 71 380 73 148 72 0 82ZM0 98L194 85 363 85 344 89 239 91 215 96ZM321 103L479 94 498 92 545 95 551 98Z',clouds,night ? .1 : .53) +
      path('M930 48L1034 42 1102 24 1183 25 1225 33 1278 36 1333 49 1470 55 1267 58 1105 56 1012 52ZM1254 71L1387 65 1440 54 1503 63 1600 62V82L1566 86 1359 77ZM737 70L837 65 868 60 897 62 906 67 978 69 859 72Z',clouds,night ? .12 : .46) +
      path('M214 160L332 146 389 148 399 142 449 143 472 152 560 154 613 160 574 162 546 160 442 165ZM639 191L720 184 762 176 805 178 854 169 977 172 1124 194 938 189 766 190 702 195ZM310 202L534 198 563 201 635 204 609 206 509 204 440 209Z',night ? clouds : '#ffddba',night ? .1 : .72) +
      (night ? '' : ink('M535 219L570 218M617 216L673 217M606 221H665M542 230L587 229M572 237H651M565 242L625 243','#ffcc9a',1.8,.74)) +
      cloudLines + birds +
      (rough ? path('M0 0H1600V125L1422 111 1287 83 1203 86 1135 71 976 92 1012 74 912 80 811 105 766 104 658 139 539 112 588 101 432 106 352 131 293 119 177 144 0 125Z','#172f43',.49) : '');
  }

  function ranges(m) {
    const {night,rough,snow,blue} = m;
    const far = night ? '#54738c' : rough ? '#8195a3' : '#b59299';
    const cap = night ? '#94adbf' : rough ? '#c6d3d5' : '#ffe5ce';
    const mid = night ? '#314f70' : '#64899f', face = night ? '#416787' : '#90acb8';
    const near = night ? '#233f5c' : '#39667f';
    const tree = night ? '#1e354e' : '#2c5368';
    const rand = dice(2883);
    const scrub = (x,y,w,h,slant) => {
      let d = '';
      for (let i=0; i<w; i+=rand(2,6)) {
        const base = round(y + i*slant + 4*Math.sin(i/19));
        d += `M${x+i} ${base}l3 -${rand(4,h)} 4 ${h+4}Z`;
      }
      return path(d,tree);
    };
    return path('M0 179L213 129 331 173 391 139 422 158 431 157 451 177 461 180 494 214 512 206 536 229 550 227 576 247 616 245 657 228 677 213 693 213 721 182 728 185 751 161 791 193 812 174 832 172 852 155 873 148 905 111 927 143 962 167 996 142 1037 157 1102 131 1167 155 1345 110 1600 141V281H0Z',far) +
      path('M344 173L391 139 422 158 431 157 451 177 461 180 494 214 455 192 430 170 417 169 387 151 395 173 381 167 366 189ZM496 221L512 206 536 229 550 227 576 247 553 237 538 239 514 216ZM653 232L677 213 693 213 721 182 728 185 751 161 791 193 750 175 735 195 726 194 708 217 712 202 692 222 675 219ZM800 189L832 172 852 155 873 148 905 111 927 143 962 167 928 155 907 130 891 176 887 145 873 171 863 168 841 187 848 171Z',cap) +
      path('M466 259L507 235 538 252 549 249 574 262 651 255 686 237 717 238 755 215 786 222 822 201 877 216 969 187 1172 274H465Z',night ? '#405d76' : '#888d9c') +
      path('M0 99L69 77 103 83 139 54 173 91 191 86 224 114 242 114 283 168 301 166 321 149 337 158 354 151 396 190 413 193 445 216 464 215 493 238 515 244 543 266 595 274H0ZM697 273L773 251 842 228 872 211 901 207 931 180 944 182 968 145 981 147 1011 109 1037 134 1052 137 1087 171 1108 171 1128 195 1188 169 1245 181 1297 126 1321 119 1364 74 1390 96 1408 90 1430 111 1480 50 1519 65 1558 111 1600 100V284Z',mid) +
      path('M0 160L69 77 103 83 139 54 162 115 205 164 160 136 148 137 102 97 99 127 78 100 59 135 51 115ZM200 139L242 114 283 168 301 166 321 149 331 184 355 197 399 253 337 216 309 182 290 205 269 184 216 173ZM931 180L944 182 968 145 981 147 1011 109 993 159 989 187 963 176 930 222 877 246ZM1204 221L1321 119 1364 74 1349 135 1386 193 1338 159 1319 184 1298 169 1260 215ZM1419 121L1480 50 1519 65 1558 111 1600 100V181L1533 157 1494 116 1471 132 1479 79Z',face) +
      path('M5 101L69 77 103 83 139 54 173 91 191 86 224 114 242 114 283 168 245 134 239 126 230 133 212 120 190 95 184 116 162 99 138 67 133 99 121 83 111 97 91 92 84 108 70 84 57 98 50 92ZM289 180L321 149 337 158 354 151 396 190 413 193 445 216 464 215 493 238 461 226 445 227 416 202 394 201 362 170 367 184 343 168 340 177 319 157 305 181ZM877 214L901 207 931 180 944 182 968 145 981 147 1011 109 1037 134 1052 137 1087 171 1047 148 1030 150 1013 126 997 163 995 142 980 156 970 154 957 184 944 191 931 189 911 209ZM1243 186L1297 126 1321 119 1364 74 1390 96 1408 90 1430 111 1480 50 1519 65 1558 111 1600 100 1567 125 1553 126 1513 78 1508 88 1481 59 1471 85 1468 75 1447 118 1439 115 1430 142 1405 101 1383 118 1363 88 1349 112 1339 112 1322 140 1303 143 1304 133 1279 166 1287 149Z',night ? blue : snow,.94) +
      ink('M129 107L168 170 161 149 195 180M187 124L206 147M227 146L260 193 270 194 310 234M325 173L340 199M355 177L377 208 390 216M981 163L955 202 931 219M1008 145L1004 183 976 221M1022 141L1038 178 1059 190M1365 114L1378 154 1409 191M1470 104L1449 147M1512 100L1542 144',night ? blue : snow,2,.56) +
      path('M0 133L57 144 107 166 138 171 182 202 205 204 230 196 260 205 293 224 358 235 401 247 455 255 506 268 559 275 0 299ZM735 274L833 258 876 251 935 229 973 226 1019 200 1049 208 1084 197 1175 216 1256 206 1335 177 1382 184 1438 146 1470 148 1538 117 1600 115V298Z',near) +
      path('M0 185Q83 184 157 214T305 246L414 265 471 278 0 302ZM809 278L919 258 972 242 1040 228 1138 251 1297 237 1412 202 1514 156 1600 152V300Z',tree) +
      ink(many(10,i => `M${77+i*3} ${115+i*4}l${7+i} ${13+i}M${1037+i*4} ${159+i*3}l9 15M${1324+i*3} ${124+i*2}l-20 27M${366+i*4} ${193+i*2}l8 13`),blue,1.5,.57) +
      scrub(0,186,320,19,.2) + scrub(320,250,114,10,.18) + scrub(877,269,165,11,-.23) + scrub(1432,198,168,26,-.29) +
      ink('M392 265L501 275 548 275M721 275L816 268 860 264M850 274L943 256 959 256',blue,3,.8);
  }

  function water(m) {
    const {url,night,rough,frost,day,snow,blue,ice,rock,shade,warm} = m;
    const rand = dice(294);
    let ripples = '', shadow = '', glints = '', reflection = '', reef = '';
    for (let i=0; i<384; i++) {
      const t = rand(0,100)/100, y = round(277 + 294*t*t), x = rand(-80,1600);
      const w = round((.25+t)*rand(8,92)), h = round(1+t*rand(0,4));
      const d = `M${x} ${y}l${round(.4*w)} -${h} ${round(.6*w)} ${h} -${round(.55*w)} ${h}Z`;
      if (i%2) ripples += d;
      else shadow += d;
    }
    for (let i=0; i<150; i++) {
      const t = rand(0,100)/100, y = round(276+294*t*t), x = round(608 + 112*t + rand(-1e2,1e2)*(.48+t));
      const w = round(rand(4,72)*(.25+t)), h = round(1+t*rand(1,5));
      const d = `M${x} ${y}l${w} -1 -${round(.38*w)} ${h} -${round(.83*w)} 1Z`;
      if (i%4) reflection += d; else glints += d;
    }
    for (let i=0; i<(rough ? 56 : 26); i++) {
      const t = rand(25,100)/100, x = rand(0,1599), y = round(271+299*t);
      const a = round(t*(rough ? 14 : 4)), w = round(t*rand(20,68));
      reef += `M${x} ${y}l${w} -${a} -${round(w*.2)} ${a} ${w} -1 -${round(w*.9)} 4 -${round(w*.4)} -2Z`;
    }
    const reflectedHouses = [140,242,306,332,415,456,537,604,1074,1159,1299,1358].map((x,i) => {
      const y = x<640 ? 412+rand(-6,22) : 435+rand(-4,15);
      return path(many(10, j => `M${x+rand(-11,10)} ${y+j*rand(6,10)}l${rand(5,28)} -1 -${rand(4,16)} ${rand(2,7)}h-${rand(5,25)}Z`),
        warm && i%3 ? '#ffae4f' : i%2 ? '#f27b52' : '#71b2c2',night && warm ? .6 : .37);
    }).join('');
    return box(0,274,1600,296,url('sea')) +
      path('M0 275H473L384 292 526 290 303 322 494 332 0 363ZM813 275L1044 265H1600V444L845 414 1056 387 937 378 1148 348 990 332 1021 319 869 308 932 297 786 294 889 286Z',rock,.23) +
      path('M0 387L585 392 679 432 604 446 665 449 526 476 587 480 426 507 116 507 0 541ZM932 412L1600 382V526L1359 521 1373 514 1136 492 1171 485 1010 478 1073 463 903 450 955 442 869 433Z',shade,.47) +
      (night ? '' : path('M564 274H678L868 570H482Z',url('trail'),rough ? .2 : .59)) +
      path(shadow,rock,.33) + path(ripples,blue,.36) +
      path(reflection,night ? blue : '#ffde9e',rough ? .19 : .63) +
      path(glints,night ? snow : '#fff3ba',rough ? .48 : .95) +
      path(reef,snow,rough ? .74 : .53) + reflectedHouses +
      ink('M449 275H799M520 281H622M577 285H684M736 278H912M497 295H587M517 305H576M764 301H831M902 314H1013',night ? ice : ivory,1.3,.7) +
      many(17 + (frost ? 14 : 0) + round(day/3), i => {
        const y = rand(287,405), x = rand(437,1090), s = (y-233)/320;
        return floe(m,x,y,s*(rand(5,18)/10),i);
      });
  }
  function floe(m,x,y,s,n = 0) {
    const {snow,blue,ice,shade} = m;
    const shape = [
      ['M-65 -3L-45 -13 12 -17 32 -14 49 -6 65 -4 47 4 -16 7 -37 3Z',
       'M-65 -3L-37 3 -16 7 47 4 65 -4 58 7 43 12 -13 15 -42 10 -63 6Z',
       'M-65 -3L-37 3 -16 7 -16 13 -42 10 -63 6Z'],
      ['M-54 0L-37 -11 -17 -10 -4 -16 32 -15 58 -3 24 6 -4 3 -20 7Z',
       'M-54 0L-20 7 -4 3 24 6 58 -3 52 6 22 14 -6 10 -24 14 -50 9Z',
       'M-20 7L-4 3 24 6 22 14 -6 10 -24 14Z'],
      ['M-45 0L-26 -7 -12 -6 7 -9 36 -7 55 -4 29 1 11 0 -19 5Z',
       'M-45 0L-19 5 11 0 29 1 55 -4 51 3 31 7 12 6 -17 11 -39 7Z',
       'M11 0L29 1 55 -4 51 3 31 7 12 6Z']
    ][n%3];
    return move(x,y,Math.round(s*100)/100,
      dot(4,11,69,shade,.38,5) + path(shape[1],ice) + path(shape[2],blue) + path(shape[0],snow) +
      path('M-28 -3L-11 -5 1 -3 32 -4 13 -1 0 -1 -14 1Z',blue,.7) +
      ink('M-78 7H-48M48 9H82M28 15H55',blue,1.6,.8));
  }

  function groveDefs(m) {
    const {id,snow,blue,ice,shade,rock} = m;
    return many(3, kind => {
      const rand = dice(381 + kind*26);
      const bough = kind === 2 ? '#204b56' : kind === 1 ? shade : '#1c404d';
      let tree = path('M-3 0L-1 -97H1L4 0Z',shade);
      for (let i=0; i<7; i++) {
        const y = -14-12*i, w = round((1-i*.115)*(kind===1 ? 22 : 29)), lean = kind===1 ? 3 : kind===2 ? -2 : 0;
        const left = -w+rand(-5,3), right = w+rand(-4,4);
        tree += move(round(lean*i/3),y,1,
          path(`M0 -25L${round(left*.55)} -7 ${left} 3 ${round(left*.48)} 1 ${round(left*.72)} 7 -5 4 -2 8 4 3 ${round(right*.53)} 8 ${round(right*.41)} 3 ${right} 7 ${round(right*.49)} -6Z`,bough) +
          path(`M0 -21L${round(left*.43)} -6 ${left} 3 ${round(left*.66)} 2 -1 -3 7 0 ${right} 5 ${round(right*.55)} -2 3 -12Z`,kind===1 ? rock : '#326575') +
          (kind===1 && i%2===0 ? '' :
            path(`M0 -23L${round(left*.45)} -8 ${left} 2 ${round(left*.65)} 1 -4 -4 -1 -2 3 -5 ${round(right*.61)} 1 ${right} 4 ${round(right*.45)} -7Z`,kind===1 ? ice : blue) +
            path(`M0 -24L${round(left*.45)} -8 ${left} 2 ${round(left*.61)} -1 -2 -8 3 -11 ${round(right*.54)} -4 1 -19Z`,kind===1 ? blue : snow)));
      }
      return `<g id="${id}fir${kind}">${tree}</g>`;
    }) + `<g id="${id}spruce">` +
      path('M0 -90L-10 -52 -6 -54 -18 -31 -10 -33 -23 -5 -3 -12 -2 0 3 0 3 -12 23 -6 12 -35 18 -33 7 -57 11 -55Z',rock) +
      path('M0 -90L-10 -52 -6 -54 -18 -31 -10 -33 -23 -5 -4 -25 -6 -27 1 -44 -3 -42 1 -62Z',ice,.7) + '</g>';
  }
  function firs(m,positions) {
    return positions.map(([x,y,s,k = 0]) => m.use(k===3 ? 'spruce' : 'fir'+k,x,y,s)).join('');
  }

  function skiff(m,x,y,s,sail) {
    const {snow,blue,ice,shade,night} = m;
    const cloth = night ? '#b5c6cf' : '#ffe9c7';
    return move(x,y,s,
      path('M-66 3L-51 8 -14 11 53 7 60 0Z',shade,.58) +
      ink('M-74 6H-41M7 10H52M54 4H81',blue,2) +
      (sail ? ink('M-5 -15V-93M-4 -87L-54 -18M-4 -87L57 -19',shade,2) +
        path('M-9 -81Q-34 -57 -48 -25L-8 -30ZM0 -86Q39 -64 50 -28L0 -22Z',cloth) +
        path('M0 -86Q26 -53 27 -26L49 -28Q38 -62 0 -86M-9 -80L-23 -29 -8 -30Z',blue,.6) +
        path('M-6 -94L-29 -88 -6 -84Z',rust) :
        ink('M-32 -11L-58 -35M-20 -9L41 -32',shade,3)) +
      path('M-60 -20L-37 -15 18 -14 63 -23 44 -1 27 3 -36 2Z',shade) +
      path('M-58 -19Q-8 -7 62 -22L56 -15Q-7 -4 -53 -13Z',rust) +
      ink('M-60 -20Q-11 -8 64 -23',snow,2.4) +
      ink('M-59 1H-21M18 3H63',ice,2));
  }
  function trawler(m) {
    const {shade,rock,snow,blue,ice,night,warm,light,glare,built,url} = m;
    return move(881,501,1,
      path('M-129 1L-101 10 -36 17 -54 22 50 21 91 9 101 1Z',shade,.64) +
      path('M-93 14L-28 15 18 10 69 14 25 18 41 25 -15 30 -1 33 -61 37 -41 31 -43 25 -69 27Z','#b25b41',.53) +
      ink('M-146 6H-111M-122 10H-69M-95 16H-45M49 15H104M79 9H132M-7 27H49M-59 43H-16',blue,2,.8) +
      ink('M-117 -37Q-147 -31 -186 -99M78 -33Q111 -32 134 -72',shade,1.5) +
      ink('M-31 -26V-114M-56 -92H-6M-27 -82L65 -49',shade,3.8) +
      ink('M-100 -33L-31 -110 2 -45M-31 -109L82 -33M-31 -91L-27 -42M-53 -91L-71 -33M-9 -91L-2 -49M-7 -72L54 -52',shade,1.15) +
      path('M-31 -115Q-43 -122 -53 -117L-67 -118 -55 -110 -61 -106Q-50 -111 -31 -105Z',rust) +
      path('M-31 -115Q-43 -122 -53 -117L-67 -118 -54 -114Q-39 -118 -31 -112Z','#fb9560') +
      box(31,-75,10,27,shade) + box(29,-77,14,4,rust) +
      path('M-19 -25L-16 -60 24 -61 42 -55 46 -21Z',night ? '#ad7851' : '#dd8147') +
      path('M24 -61L42 -55 46 -21 24 -24Z','#9f4734') +
      path('M-22 -62L23 -65 45 -59 47 -54 -22 -56Z',shade) +
      path('M-24 -62Q-17 -69 0 -67L22 -68 43 -62 46 -58 17 -61 -22 -59Z',snow) +
      box(-12,-54,32,17,shade) + box(-10,-52,12,12,light) + box(5,-52,12,12,glare) +
      path('M28 -53L38 -51 39 -38 28 -39Z',shade) + path('M30 -51L36 -50 37 -41 30 -41Z',light) +
      (warm ? dot(3,-46,28,url('lamp'),.43) : '') +
      ink('M-93 -28L-94 -48 -56 -40 -56 -26M57 -28V-44L83 -48V-32',shade,2.1) +
      (built('nets') ? path('M-92 -37Q-83 -63 -67 -49T-35 -31Z','#91a79b') +
        ink('M-88 -41L-76 -34M-80 -49L-65 -35M-71 -48L-56 -34M-65 -44L-49 -38M-79 -37L-66 -46M-67 -34L-55 -41',shade,1) : '') +
      path('M-119 -43L-61 -32 -3 -29 56 -32 101 -39 85 -7 62 1 -74 2 -91 -4Z',shade) +
      path('M-113 -36Q-12 -14 96 -33L90 -19Q-19 -5 -100 -23Z','#b13d2a') +
      path('M-112 -34Q-28 -18 95 -32L94 -27Q-22 -11 -108 -29Z','#ec6a43') +
      path('M-93 -16Q-15 -4 89 -16L85 -9Q-19 2 -86 -10Z',rock) +
      ink('M-120 -44Q-27 -19 102 -40',snow,3.2) +
      ink('M-109 -40Q-35 -20 98 -36',shade,2.4) +
      many(3, i => {
        const x = [-66,-42,57][i], y = [-27,-25,-25][i];
        return dot(x,y,8,shade) + dot(x,y,4,rock) + ink(`M${x-4} ${y-5}q-5 5 -1 10`,ice,1.8);
      }) +
      ink('M-108 -3L-71 2 -29 0M3 2L58 0 84 -5M79 1H122',blue,2));
  }

  function smoke(m,x,y,s,wide = false) {
    if (!m.warm) return '';
    const drift = m.rough ? 'skewX(39)' : 'skewX(6)';
    return move(x,y,s,`<g transform="${drift}">` +
      path('M-3 0Q-10 -14 -5 -20C5 -36 -31 -39 -37 -50C-51 -72 -17 -87 -58 -98Q-100 -108 -107 -125C-83 -109 -6 -115 -11 -85C-14 -64 -34 -64 -16 -54C25 -32 1 -21 3 0Z',m.snow,wide ? .6 : .4) +
      path('M1 -4C-9 -32 11 -23 -25 -48Q-40 -58 -23 -74C-24 -55 -13 -62 -5 -53Q15 -38 5 -19Z',ivory,.23) + '</g>');
  }
  function windowPane(m,x,y,w,h,panes = true) {
    const {shade,snow,glare,light,warm,night,url} = m;
    return move(x,y,1,
      (warm ? dot(0,0,w*1.6,url('lamp'),night ? .8 : .48) : '') +
      box(-w/2-3,-h/2-3,w+6,h+7,shade) +
      box(-w/2,-h/2,w,h,light) +
      path(`M${-w/2} ${h/2}v-${h*.52}L${w/2} ${-h/2}v${h*.56}Z`,glare,.83) +
      (panes ? ink(`M0 ${-h/2}v${h}M${-w/2} -1h${w}`,shade,2) : '') +
      box(-w/2-5,h/2+2,w+10,3,snow) +
      path(`M${-w/2-4} ${-h/2-2}q2 -5 ${w*.52} -5l${w*.54} 2 3 4Z`,snow));
  }
  function house(m,x,y,s,color,mirror = false,detail = 0) {
    const {snow,blue,ice,rock,shade,warm,built,night,light,url} = m;
    const [wall,side,trim] = [
      ['#b84230','#803336','#f07848'],
      ['#266172','#1c4356','#438396'],
      ['#d28a3c','#965232','#efb85a'],
      [night ? '#8499aa' : '#f3dbb3',night ? '#446179' : '#90a7ad',night ? '#95a8af' : '#fff1cb'],
      ['#84423b','#552e35','#bd6143']
    ][color];
    const thin = color===3 ? '#4f6979' : shade;
    let cladding = '', shingles = '';
    for (let i=0; i<17; i++) {
      const row = -114+i*6.4, edge = Math.min(53, round((130+row)*.92));
      cladding += `M${-edge} ${round(row)}h${2*edge}`;
      if (row > -69) cladding += `M56 ${round(row)}l91 -9`;
    }
    for (let i=0;i<5;i++) shingles += `M${17+i*10} ${-124+i*10}l90 -9`;
    const body =
      path('M-66 3L-30 -6 143 -16 172 0 57 11 -16 9Z',ice,.74) +
      path('M-55 1V-72L0 -130 54 -74 148 -83V-8L54 3Z',shade) +
      path('M-53 -5V-74L0 -130 54 -74V-5Z',wall) +
      path('M54 -5V-74L147 -83V-14Z',side) +
      path('M-54 -49V-76L0 -131 55 -75V-56L-1 -112Z',shade,.34) +
      path('M56 -44L147 -69V-81L54 -74Z',shade,.43) +
      ink(cladding,thin,1.25,.48) +
      ink('M-47 -40H-9M-14 -72H33M-42 -10H-20M-43 -55H10M18 -33H46M-34 -82H-25M-23 -91H15M69 -27L91 -29M98 -58L121 -60',trim,1.5,.65) +
      path('M-55 -77H-50V-5H-55ZM49 -76H56V-4H49ZM143 -82H148V-13H143Z',thin,.8) +
      ink('M-55 -73V-5M50 -75V-5M144 -82V-14',trim,2) +
      path('M-66 -73L-1 -140 96 -148 162 -84 155 -77 55 -69 1 -123 -58 -65Z',shade) +
      path('M-2 -136L97 -146 159 -85 57 -75Z',ice) +
      ink(shingles,rock,1.6,.68) +
      path('M-1 -136L96 -146 158 -85 136 -90 132 -86 97 -92 83 -89 74 -92 52 -86Z',blue) +
      path('M-66 -75Q-52 -91 -40 -103L-28 -115Q-9 -139 0 -141L68 -149Q98 -153 103 -146L124 -124Q128 -114 136 -111L153 -95Q162 -86 158 -82L129 -85Q114 -93 106 -86L85 -86 70 -81 52 -83 0 -130 -27 -102 -43 -89 -62 -68Z',snow) +
      path('M17 -133L52 -137 72 -134 92 -138 86 -134 108 -130 91 -129 78 -126 38 -129ZM64 -94L91 -101 123 -100 127 -96 111 -97 84 -95Z',blue,.8) +
      ink('M-65 -70L-1 -135 59 -73M59 -73L158 -83',shade,4) +
      ink('M-64 -73L-1 -139 57 -78',snow,4) +
      path('M-65 -74L-60 -74 -62 -56ZM-55 -83L-52 -84 -52 -72ZM60 -78L65 -78 62 -60ZM69 -80H72L70 -69ZM147 -87H151L148 -68ZM136 -86H139L138 -75Z',blue) +
      path('M76 -122V-158H92L98 -154V-120L90 -116Z','#8d443a') +
      path('M92 -158L98 -154V-120L91 -118Z',shade,.68) +
      ink('M77 -147H91M77 -138H91M83 -155V-147M86 -147V-138M80 -138V-131',shade,1.3,.7) +
      box(73,-161,27,6,shade) + path('M72 -160Q71 -166 82 -165L99 -164 102 -159Z',snow) +
      (detail===1 && built('stove') ? box(29,-150,8,19,rock)+box(27,-153,12,4,shade) : '') +
      windowPane(m,0,-87,17,20) +
      windowPane(m,-26,-39,26,29) +
      windowPane(m,79,-44,21,25) +
      (detail===2 ? box(108,-60,28,40,shade)+ink('M111 -57L132 -23M132 -57L111 -23',wall,3) : windowPane(m,121,-48,20,25)) +
      path('M7 -3V-59H41V-3Z',shade) +
      box(11,-55,26,51,detail===3 ? rust : rock) +
      ink('M15 -29V-9M23 -29V-9M32 -29V-9',shade,2,.75) +
      box(16,-50,15,17,shade) + box(18,-48,11,13,light) + ink('M23 -48V-35M18 -42H30',shade,1.4) +
      dot(32,-24,1.8,gold) +
      path('M2 -58L8 -65 41 -65 47 -61 45 -57Z',snow) +
      path('M4 0L42 -2 48 4 0 6Z',shade) +
      path('M5 -4L40 -5 46 -1 4 1Z',blue) +
      path('M-6 7L4 2 48 1 54 6 45 8Z',snow) +
      path('M-67 3Q-56 -10 -41 -8L-26 -13Q-19 -12 0 -3L-8 3ZM49 1Q58 -10 78 -10L105 -18 127 -14Q144 -23 159 -11L153 -4 105 -5 74 1Z',snow) +
      (detail===1 ?
        ink('M-51 -67Q-25 -53 -2 -67Q19 -55 48 -68',shade,1.6) +
        many(7,i => dot(-45+i*14,-63 + (i%3===1 ? 3 : 0),2.1,warm ? gold : trim)) +
        path('M-8 -22L-14 -18 -11 -4 0 -4 3 -18Z',side) +
        ink('M-8 -23L-6 -46M-6 -27L1 -40M-9 -28L-14 -37',shade,1.9) +
        (warm ? dot(42,-41,13,url('lamp'),.84) : '') + box(40,-44,5,7,light) : '');
    return move(x,y,s,smoke(m,mirror ? -86 : 86,-162,.84,detail===1) +
      (detail===1 && built('stove') ? smoke(m,mirror ? -33 : 33,-154,1.24,true) : '') +
      (mirror ? `<g transform="scale(-1 1)">${body}</g>` : body));
  }
  function bundle(m,x,y,s,color,pose = 0) {
    const {shade,rock,snow,ice,warm} = m;
    const coat = ['#d84e2a','#ecab39','#367b83','#8a3c36','#376082','#e18941','#c35637'][color%7];
    const hat = ['#f9b843','#ae3629','#c6452f','#e99b46','#e9c88b','#156574','#84a4a3'][color%7];
    return move(x,y,s,
      path('M-6 -3L8 -2 30 3 12 4 -8 2Z',ice,.75) +
      path('M-7 -15L-1 -14 -4 -2 -10 0 -11 -3 -8 -5ZM1 -15L7 -15 8 -4 12 -2 12 0 3 0Z',shade) +
      path('M-6 -30Q-13 -26 -12 -15L-8 -15 -10 -10Q0 -7 10 -11L8 -23 4 -31Z',shade) +
      path('M-7 -30L3 -31Q8 -30 10 -20L7 -17 9 -12Q-1 -9 -9 -12L-7 -21 -10 -15 -13 -16 -11 -25Z',coat) +
      path('M-7 -28L-1 -29 -3 -21 -2 -12 -9 -12Z',shade,.31) +
      path('M-5 -39Q1 -44 6 -39L6 -34 9 -33 5 -29 -2 -29Z','#e7a573') +
      dot(4,-35,.84,shade) +
      path('M-6 -36Q-8 -43 -1 -43Q6 -43 7 -37L-2 -36 -4 -31 -6 -32Z',hat) +
      dot(-2,-44,2.1,snow) + ink('M-6 -36L7 -38',shade,2) +
      path('M-7 -31L6 -31 5 -28 -1 -27 -4 -19 -7 -20 -6 -27 -9 -28Z',warm ? snow : hat) +
      (pose===1 ? ink('M6 -26L12 -21 16 -28',coat,5)+dot(16,-29,2.6,shade) :
        pose===2 ? ink('M4 -24L12 -19 20 -20',coat,5)+dot(21,-20,2.5,shade)+ink('M20 -25L23 0',rock,2) :
        ink('M5 -25L9 -16',coat,5) + dot(9,-15,2.6,shade)) +
      dot(-12,-15,2.5,shade) + ink('M3 -24L4 -14',shade,1,.6));
  }
  function ropePosts(m,posts,s = 1) {
    const {shade,rock,snow} = m;
    let rope = '';
    return posts.map(([x,y],i) => {
      if (i) {
        const [u,v] = posts[i-1];
        rope += `M${u} ${v-17*s}Q${(u+x)/2} ${(v+y)/2+4*s} ${x} ${y-17*s}`;
      }
      return move(x,y,s,
        path('M-4 0L-5 -24 4 -25 4 1Z',shade) +
        box(-3,-22,3,21,rock) + path('M-6 -23L-5 -26 1 -28 6 -25 5 -22Z',snow));
    }).join('') + ink(rope,shade,2.1*s);
  }
  function boxes(m,x,y,s) {
    return move(x,y,s,
      path('M-16 -23H12L21 -28V-5L12 0H-16Z','#986043') +
      path('M12 -23L21 -28V-5L12 0Z','#553c34') +
      ink('M-15 -21L11 -2M-15 -2L11 -21M-16 -20H13M-16 -3H12M-14 -21V-2M11 -21V-2','#503630',2) +
      path('M-18 -21L-18 -25 1 -29 20 -29 22 -26 12 -21Z',m.snow));
  }
  function pier(m) {
    const {shade,rock,blue,ice,snow,warm,url,built} = m;
    const pilings = [[548,420,43],[585,417,41],[639,415,37],[695,411,34],[749,406,34],[803,403,29],[842,399,29]];
    return path('M534 437L622 459 860 429 824 421 726 426Z',shade,.36) +
      pilings.map(([x,y,h],i) => move(x,y,1,
        path(`M-8 -11L7 -12 6 ${h} -5 ${h+1}Z`,shade) +
        box(-5,-3,4,h+1,'#674d43') +
        path(`M-7 ${h-5}l14 -1 1 24 -12 3 6 -8 -9 -1Z`,shade,.47) +
        ink(`M-19 ${h}h24M2 ${h+4}h17`,blue,1.9) +
        (i<6 ? ink('M0 24L39 -4M6 -4L42 20',rock,5) : ''))).join('') +
      path('M504 407L803 387 855 396 854 407 534 431 506 423Z',shade) +
      path('M504 406L803 387 855 396 535 418Z','#92644b') +
      ink(many(20,i => `M${512+i*15} ${407-i}l31 10`),shade,1.5,.85) +
      path('M509 406L803 386 845 392 793 391 777 396 731 397 723 401 654 403 637 406 608 406 548 415Z',snow) +
      path('M534 418L854 396 854 400 534 423Z','#775040') +
      ink('M539 418L852 396',blue,1.9) +
      ropePosts(m,[[579,408],[634,404],[687,400],[740,397]],.83) +
      pilings.map(([x,y],i) => move(x,y,1,
        box(-6,-19,12,24,shade) + box(-5,-18,4,21,'#735142') +
        ink('M-6 -12L5 -13M-6 -9L6 -11',i%2 ? ice : '#c08e60',1.8) +
        path('M-8 -17Q-5 -25 2 -22L7 -20 7 -17Z',snow))).join('') +
      ink('M765 400L761 442M783 398L778 440M764 409L781 408M763 417L780 416M762 425L779 424M761 433L778 432','#513a33',3.3) +
      boxes(m,593,406,.94) + boxes(m,620,403,.78) +
      (built('nets') ? path('M646 389Q669 403 696 384L694 415Q669 435 645 415Z','#779995') +
        ink(many(7,i => `M${646+i*7} ${391-(i>4?3:0)}l-1 24`),shade,1.4) +
        ink(many(5,i => `M646 ${393+5*i}q24 16 49 -5`),shade,1.1) +
        many(5,i => dot(647+i*12,390+round(Math.sin(i*.8)*4),3,i%2 ? gold : rust)) : '') +
      box(804,343,5,51,shade) + ink('M806 346L792 352V359',shade,2.5) +
      path('M785 359L791 353 799 359 796 371H787Z',shade) +
      box(788,360,7,8,warm ? gold : ice) + (warm ? dot(792,364,29,url('lamp'),.73) : '');
  }

  function beam(m) {
    if (!m.beacon) return '';
    const {url,night,rough,fog,built} = m;
    const lens = built('lens');
    return move(1166,92,1,
      path('M-3 -5L-1178 -52 -1178 132 -3 6Z',url('beam'),lens || night ? 1 : fog || rough ? .84 : .67) +
      path('M-27 -3L-1014 -26 -1014 63 -27 4Z',url('beam'),.39) +
      ink('M-18 -5L-994 -44M-9 5L-1137 126','#fff8c0',1.25,night ? .42 : .22) +
      (lens ? path('M7 -6L466 -52V63L7 5Z','#fff6a2',.22) +
        ink('M17 0L443 6M-27 0L-755 16','#fffeb1',2,.52) : '') +
      dot(0,0,lens ? 163 : 120,url('lamp'),.65));
  }
  function tower(m) {
    const {night,rock,shade,snow,blue,ice,warm,beacon,built,url} = m;
    const paint = night ? '#b9c9cd' : '#ffebc5', side = night ? '#6d869d' : '#b3b8b8';
    const red = night ? '#a93e37' : '#e35132', redSide = night ? '#71363b' : '#b63828';
    const copper = night ? '#953632' : '#c4412e';
    const outer = night ? '#0c2036' : '#193446';
    const lantern = beacon ? '#ffd65e' : night ? '#315170' : '#78adbc';
    const lens = built('lens');
    const strip = (yt,yb,wt,wb) =>
      path(`M-${wt} ${yt}Q0 ${yt+8} ${wt} ${yt}L${wb} ${yb}Q0 ${yb+10} -${wb} ${yb}Z`,red) +
      path(`M${round(.45*wt)} ${yt+3}L${wt} ${yt} ${wb} ${yb} ${round(wb*.45)} ${yb+4}Z`,redSide) +
      path(`M-${wt} ${yt}L-${round(.72*wt)} ${yt+2} -${round(.72*wb)} ${yb+3} -${wb} ${yb}Z`,'#ffb05b',.42);
    const slit = (x,y,s) => move(x,y,s,
      path('M-9 13V-6A9 9 0 0 1 9 -6V13Z',outer) +
      path('M-6 10V-6A6 6 0 0 1 6 -6V10Z',warm ? gold : ice) +
      ink('M0 -12V10M-8 -3H8M-8 4H8',outer,2) +
      path('M-11 13L-8 10H10L12 14Z',outer) + ink('M-10 11H10',snow,2));
    const gallery = path('M-54 111L-32 106H32L54 111V120L38 128H-38L-54 120Z',outer) +
      path('M-54 112Q-5 117 54 112V117Q-4 123 -54 117Z',copper) +
      ink('M-46 119L-31 137M-37 120L-26 135M43 120L32 137M32 121L25 136M-18 122L-14 135M15 122L12 135',outer,4.2) +
      path('M-38 128Q0 133 38 128L36 137Q0 143 -36 137Z',shade) +
      ink('M-39 128Q0 133 39 128',snow,2.1);
    const bricks = [
      [-26,154,8],[-18,158,9],[17,150,10],[23,154,10],[-35,183,12],[-24,187,13],[-33,191,8],[6,199,9],[24,174,10],
      [-36,219,9],[-27,223,10],[14,215,8],[19,219,10],[26,240,12],[-29,239,8],[-37,244,10],
      [-42,263,10],[-34,267,13],[25,274,12],[32,278,10],[-27,280,8],[-34,284,10],[-49,301,13],[-39,305,15],
      [20,308,12],[26,313,13],[39,322,9],[-37,317,10],[-44,321,12],[-24,323,6]
    ].map(([x,y,w],i) => box(x,y,w,2.7,i%3 ? shade : ivory,i%3 ? .18 : .35)).join('');
    return move(1166,0,1,
      path('M-68 348L-57 333 51 324 113 340 142 349 85 357 1 361Z',ice,.87) +
      path('M-34 124L-64 336 -67 344Q-5 357 67 344L64 336 34 124Z',outer) +
      path('M-33 127L-62 337Q-6 350 62 337L33 127Z',paint) +
      path('M15 128L28 341 62 337 33 127Z',side) +
      path('M-31 134L-60 334 -44 337 -21 135Z',snow,.72) +
      strip(164,205,38,44) + strip(249,288,50,55) +
      path('M27 137L48 339 62 336 33 137Z',shade,.23) +
      ink('M-38 164Q0 171 38 164M-45 205Q0 214 45 205M-50 249Q0 258 50 249M-55 288Q0 298 55 288',shade,1.35,.55) +
      ink('M-39 166Q-24 170 9 169M-50 251Q-29 255 13 255','#ffb883',2,.7) +
      path('M-36 131L-35 142 27 154 35 143 34 131Z',shade,.28) +
      ink(many(43,i => {
        const y = 144+i*4.3, x = 33+(y-134)*.136;
        return `M${round(x)} ${round(y)}l-${6+i%4} 3`;
      }),shade,1.15,.34) +
      bricks + slit(-5,151,.62) + slit(-8,229,.93) + slit(21,270,.57) +
      path('M-27 342V312Q-27 292 -9 292Q9 292 9 312V343Z',outer) +
      path('M-23 341V312Q-23 298 -9 298Q5 298 5 312V342Z','#714034') +
      ink('M-18 314V341M-12 314V341M-6 314V341M0 314V341',shade,1.4) +
      path('M-20 312A11 11 0 0 1 2 312Z',warm ? gold : ice) +
      ink('M-9 300V312M-19 306L-9 312 0 306',outer,1.8) +
      dot(-1,327,1.9,gold) +
      path('M-65 330L-27 335V346L-67 343ZM9 335L64 330 68 343 9 347Z',rock) +
      ink('M-65 332L-29 336M10 336L64 331',blue,3) +
      path('M-73 344Q-62 333 -49 336L-30 341 -34 348ZM13 346L28 341 40 342 55 333Q71 331 82 345L62 349Z',snow) +
      path('M-28 340L7 340 24 354 -42 354Z',shade) +
      ink('M-31 343H10M-35 347H15M-39 351H20',snow,2.2) +
      gallery +
      path('M-36 109V70L-19 62H19L36 70V109Z',outer) +
      path('M-32 108V70L-15 66H15L32 70V108Z',lantern) +
      path('M-32 73L-14 69V108H-32ZM15 69L32 73V108H15Z',beacon ? '#f49735' : rock,.81) +
      (beacon ? dot(0,91,67,url('lamp'),.97) + dot(0,91,23,'#fff086',.68,20) +
        dot(0,91,13,'#fffacc',.97,16) + dot(0,91,7,'#fffef1',1,12) : '') +
      ink('M-32 108L-16 71M16 71L32 108M-31 70L-16 107M15 107L31 70',outer,1.5,.58) +
      (lens ? ink('M-9 72Q-22 91 -9 108M9 72Q22 91 9 108M-7 76Q-17 91 -7 104M7 76Q17 91 7 104',ivory,1.8) : '') +
      ink('M-33 69V110M-15 68V112M15 68V112M33 69V110',outer,3.6) +
      ink('M-35 76Q0 72 35 76M-36 106Q0 111 36 106',outer,2.5) +
      path('M-44 66L-36 60Q-29 45 -7 41L-4 37H4L7 41Q29 45 36 60L44 66 40 71Q0 75 -40 71Z',outer) +
      path('M-37 62Q-28 46 -2 41Q25 44 37 62Z',copper) +
      path('M-36 62Q-27 46 -1 41Q-14 48 -18 61Z','#f38449') +
      path('M9 43Q29 48 36 62H22Q20 51 9 43Z',shade,.44) +
      ink('M-17 61Q-14 48 -1 42M0 43V61M7 43Q20 49 23 62',outer,1.6,.69) +
      path('M-43 65Q-41 59 -36 58L-21 56 -11 60 17 58 31 61 39 62 43 66 2 64 -30 67Z',snow) +
      ink('M-41 69Q0 65 41 69',copper,2.5) +
      box(-3,34,6,9,outer) + dot(0,34,4,copper) + ink('M0 35V14M-9 26H9',outer,2.5) +
      path('M-1 16Q-15 20 -22 14L-47 15 -35 20 -44 26Q-28 22 -21 26Q-11 28 -1 23Z',red) +
      path('M-2 17Q-14 21 -22 15L-41 16 -34 18 -23 18Q-12 23 -2 19Z','#ffb46e') +
      ink('M-52 112V93Q0 100 52 93V112M-52 100Q0 107 52 100M-51 111Q0 117 51 111',outer,2.8) +
      ink(many(7,i => `M${-39+i*13} ${95+(i<2||i>4?0:1)}v17`),outer,1.9) +
      ink('M-52 92Q-27 95 -13 95M13 95L52 92',snow,1.7) +
      (beacon ? dot(0,91,lens ? 59 : 42,url('lamp'),.52) +
        ink('M-5 92H5M0 85V97','#fffde3',2) : ''));
  }

  function boulder(m,x,y,s,k = 0) {
    const {snow,blue,ice,rock,shade} = m;
    const variants = [
      ['M-46 0L-29 -27 -4 -38 30 -32 45 -9 33 3 -16 8Z','M-46 0L-28 -27 -3 -36 -13 -11 -4 5 -34 5ZM11 -21L30 -32 45 -9 30 -3Z','M-37 -15L-29 -28 -4 -41 26 -36 37 -23 19 -23 5 -27 -8 -20 -21 -21Z'],
      ['M-41 -1L-30 -17 1 -24 42 -11 49 2 14 7 -25 6Z','M-41 -1L-30 -17 1 -24 -15 -3 -3 7 -25 6ZM6 -19L29 -9 47 1 23 0Z','M-39 -8L-26 -21 0 -26 31 -18 44 -10 19 -11 0 -9 -17 -12Z'],
      ['M-41 3L-23 -37 3 -47 23 -38 38 -3 21 9 -17 7Z','M-41 3L-21 -37 1 -44 -12 -13 -3 6ZM5 -41L19 -38 29 -15 10 -21Z','M-33 -21L-23 -40 0 -51 21 -45 27 -32 13 -34 8 -31 -7 -28 -14 -31Z']
    ];
    const [main,facet,top] = variants[k%3];
    return move(x,y,s,
      path(main,shade) + path(facet,rock) +
      path('M-38 1L-27 -14 -20 -11 -30 2ZM7 -9L27 -7 20 -4Z',ice,.5) +
      path(top,blue) + `<g transform="translate(-1 -4)">${path(top,snow)}</g>`);
  }

  function headland(m) {
    const {shade,rock,snow,blue,ice,people,built,night,warm,url} = m;
    const rand = dice(1724);
    return path('M912 386L952 355 983 351 1031 306 1052 300 1069 285 1123 291 1215 283 1301 302 1340 280 1379 280 1449 242 1492 242 1600 188V440Z',rock) +
      firs(m,[[1006,332,.68,3],[1033,320,.94,1],[1053,309,.67,0],[1068,316,1.17,1],[1094,319,.86,0],[1250,319,.83,3],[1272,320,1.15,1],[1301,319,.88,0],[1322,313,.9,1],[1369,308,1.32,1],[1394,312,1.02,0],[1425,278,1.08,1],[1452,294,1.48,2],[1482,286,.77,0],[1500,267,1.4,1],[1523,254,.89,0],[1548,266,1.67,1],[1592,253,1.88,2]]) +
      path('M912 391L964 354 995 347 1033 318 1084 305 1119 310 1166 314 1288 296 1379 303 1425 266 1485 268 1554 232 1600 226V477L1497 481 1380 463 1326 446 1241 449 1185 435 1082 441 1041 424 970 432 928 418 895 420Z',shade) +
      path('M909 409L956 368 1016 349 1054 316 1157 318 1149 366 1083 393 1041 389 1020 412 976 424ZM1138 414L1183 360 1281 335 1320 387 1298 417 1232 432ZM1385 445L1408 364 1466 328 1510 356 1559 329 1600 322V460L1549 448 1517 465 1479 442Z',rock) +
      path('M907 407L952 371 978 364 958 382 957 397 933 399 926 410ZM973 418L987 378 1038 351 1051 368 1016 385 1005 402ZM1063 380L1086 357 1125 356 1097 370 1095 397 1077 410 1084 382ZM1175 400L1192 364 1243 353 1211 376 1192 379 1184 415ZM1232 413L1256 365 1299 368 1261 389 1257 405ZM1381 415L1391 370 1412 351 1407 394 1394 410ZM1459 429L1477 374 1514 359 1497 392 1476 401 1479 431Z',ice,.64) +
      ink('M960 399L985 377 993 368M1017 401L1031 382 1050 375M1095 423L1118 391 1141 381M1199 415L1213 391 1230 387M1321 427L1342 407 1347 388M1408 424L1440 390 1445 372M1514 437L1535 404 1573 385',ice,2,.56) +
      path('M914 393L955 354 992 343 1031 314 1083 299 1119 304 1166 309 1247 295 1301 296 1378 294 1428 262 1485 262 1556 230 1600 224V340L1549 350 1514 349 1478 373 1431 369 1406 384 1359 370 1322 380 1307 374 1237 371 1194 380 1179 374 1136 383 1120 373 1078 367 1027 378 985 381 950 396Z',blue) +
      path('M913 388L951 356 988 344 1031 311 1083 298 1119 301 1166 306 1257 291 1296 292 1378 291 1429 260 1480 260 1556 229 1600 220V321L1545 321 1507 335 1486 330 1449 341 1429 334 1376 347 1350 343 1268 362 1213 352 1154 363 1079 354 1019 360 978 374 952 372Z',snow) +
      path('M974 354L1040 314 1082 302 1114 307 1094 319 1043 324ZM1257 305L1320 293 1364 299 1311 307ZM1419 291L1476 274 1542 255 1498 285 1445 297Z',blue) +
      firs(m,[[966,364,.56,1],[987,359,.83,2],[1011,351,.52,0],[1049,331,.86,0],[1092,329,.55,2],[1244,331,.73,1],[1269,342,.91,0],[1431,330,1.12,1],[1467,328,1.44,0],[1522,302,1.11,1],[1566,319,2.09,0],[1600,320,1.44,1]]) +
      house(m,1452,319,.54,4,true,2) +
      (built('shelter') ? house(m,1030,355,.43,2,false,2) : '') +
      tower(m) +
      house(m,1320,354,.76,3,false,3) +
      path('M1209 372Q1278 362 1327 365T1436 341L1506 357 1446 363 1424 379 1379 370 1326 375 1276 370Z',snow) +
      path('M1138 353Q1055 347 1057 368Q1060 381 1011 383L991 381Q1049 372 1037 365Q1034 343 1138 350ZM1174 353Q1239 366 1322 354L1339 360Q1249 372 1174 356Z',night ? ice : '#e5c4a0',.87) +
      ropePosts(m,[[1021,361],[1060,352],[1095,348],[1128,346]],.76) +
      ropePosts(m,[[1200,369],[1241,366],[1278,363],[1313,367],[1357,369],[1399,366]],.75) +
      (people>=3 ? bundle(m,1235,356,.65,2,2) : '') +
      (people>=6 ? bundle(m,1062,355,.63,5) : '') +
      firs(m,[[1415,365,.9,2],[1451,364,1.26,1],[1497,384,1.8,2],[1552,358,1.15,1],[1590,386,2.2,0]]) +
      path('M868 422L917 404 970 400 987 414 1056 414 1098 422 1154 415 1199 423 1269 423 1317 430 1400 428 1472 448 1600 444V477L1466 473 1388 458 1340 454 1304 444 1222 451 1159 437 1114 443 1043 432 1009 437 966 428 907 434Z',shade) +
      [[920,421,.67,1],[956,414,.61,0],[999,423,.81,2],[1042,426,.67,0],[1108,423,.95,1],[1147,423,.62,0],[1202,432,.81,2],[1255,438,.87,1],[1294,432,.68,0],[1350,444,1.03,2],[1414,447,1.14,0],[1478,466,1.06,2],[1550,453,1.6,1],[1600,471,1.3,0]].map(row => boulder(m,...row)).join('') +
      path('M889 430L929 427 950 430 984 429 1013 435 1067 430 1091 435 1054 436 1032 440 982 435 944 436ZM1116 444L1162 435 1222 446 1291 440 1389 455 1328 454 1300 447 1242 452 1214 450 1172 442ZM1389 460L1453 464 1490 470 1570 469 1600 474 1600 485 1533 476 1470 480Z',blue) +
      many(17,i => {
        const x=rand(1090,1450), y=rand(370,396);
        return ink(`M${x} ${y}l${rand(4,17)} -2`,i%3 ? rock : blue,1.4,.75);
      }) +
      path('M942 422L983 388 998 380 1022 379 1026 384 1003 388 972 419Z',rock) +
      ink(many(8,i => `M${942+6*i} ${420-i*5}l19 -1`),snow,2.35) +
      ink('M945 420V402L1002 365 1019 364V380M971 400V385M998 383V368',shade,2.3) +
      box(897,417,78,6,'#604337') + box(899,421,5,14,shade) + box(937,420,5,14,shade) +
      path('M891 416L941 411 979 415 974 419 892 419Z',snow) +
      box(949,378,4,36,shade) + box(946,375,10,9,shade) + box(948,376,6,6,warm ? gold : ice) +
      (warm ? dot(951,380,16,url('lamp'),.77) : '');
  }

  function village(m) {
    const {shade,rock,snow,blue,ice,people,hope,warm,url,built,night} = m;
    const rand = dice(8429);
    const stonyWall = many(4,j => many(12,i => {
      const x = 26+45*i+(j%2 ? -18 : 0), y = 380 + j*14 + round(i*2);
      return path(`M${x} ${y}l${rand(35,44)} -1 -2 12 -${rand(28,40)} 1Z`,i%3 ? rock : ice,i%3 ? .85 : .49);
    }));
    const cobbles = many(58,i => {
      const x=rand(24,566), y=round(358+x*.062+rand(-2,15));
      return path(`M${x} ${y}l${rand(4,17)} -2 3 2 -${rand(5,15)} 2Z`,i%3 ? blue : snow);
    });
    const bunting = many(10,i => {
      const t=(i+1)/11, y=round(292*(1-t)*(1-t)+2*(1-t)*t*359+294*t*t);
      return move(round(447+174*t),y,1,
        path(i%2 ? 'M-5 0L5 0 2 11Z' : 'M-5 0L5 0 0 12Z',[rust,gold,blue,'#a6352e',snow][i%5]));
    });
    return path('M0 204L67 229 125 238 204 273 252 271 330 292 373 280 452 298 485 332 526 337 566 366 633 377 657 410 568 423 391 391 215 396 0 376Z',rock) +
      firs(m,[[14,260,1.33,1],[57,252,.96,2],[92,268,1.53,1],[122,271,1.14,3],[149,279,1.24,2],[170,301,1.05,1],[201,299,.73,0],[215,295,1.18,1],[239,305,.96,3],[258,304,.94,0],[293,304,1.11,1],[321,315,1.27,0],[358,315,.75,1],[387,306,.82,2],[414,308,.81,3],[445,304,.61,1],[473,325,.72,0],[493,327,.51,3]]) +
      path('M0 236L80 253 150 264 224 293 280 289 320 301 397 294 423 298 464 311 488 335 548 342 574 366 628 371 665 399 626 422 430 407 0 385Z',blue) +
      path('M0 234L88 254 137 253 211 285 257 288 307 298 351 296 401 289 444 302 458 322 494 332 536 336 567 357 612 369 574 361 476 349 426 330 364 329 308 318 227 323 147 304 0 289Z',snow) +
      house(m,203,312,.53,3,false,2) + house(m,446,327,.62,2,false,2) +
      firs(m,[[0,307,2.25,2],[44,322,1.42,1],[97,312,1.85,0],[136,313,.98,1],[160,321,1.03,2],[267,318,1.24,2],[283,318,.84,0],[514,343,.81,1],[548,355,.57,0],[575,355,.68,2]]) +
      path('M0 296L74 286 174 312 275 307 345 322 442 330 490 346 552 351 610 378 652 398 641 423 582 430 528 421 446 437 316 406 102 390 0 399Z',snow) +
      path('M0 353L181 348 197 360 271 352 341 378 426 369 523 383 588 379 638 400 614 423 445 407 360 409 111 391 0 399Z',blue) +
      path('M0 364L69 355 167 370 255 369 345 383 430 390 530 390 585 401 576 448 498 451 428 463 376 455 336 459 279 442 234 453 133 449 65 466 0 456Z',shade) +
      stonyWall +
      path('M0 353L111 343 174 352 247 345 340 353 438 362 530 373 596 380 639 398 623 407 578 412 515 406 456 413 392 400 331 403 300 397 230 395 198 400 119 387 42 391 0 389Z',blue) +
      path('M0 353L123 340 192 350 233 339 291 341 330 348 373 344 478 367 534 366 594 376 632 396 564 399 482 391 442 402 353 395 324 388 259 390 177 382 129 383 77 376 0 376Z',snow) +
      path('M8 359L95 347 165 354 201 365 249 360 311 365 366 366 423 375 487 372 547 381 539 385 491 384 446 389 384 379 359 381 302 374 266 371 206 374 166 364 141 365 91 358Z',night ? ice : '#e5c4a0',.8) +
      cobbles +
      house(m,176,355,.86,1,true,2) +
      firs(m,[[45,375,1.53,0],[84,364,.8,1],[224,352,.86,1],[246,365,1.12,2]]) +
      house(m,324,361,1.05,0,false,1) +
      firs(m,[[473,360,.74,2],[485,370,.96,1]]) +
      house(m,546,386,.74,1,false,0) +
      path('M372 372L393 370 432 373 463 368 500 374 516 384 476 381 453 386 398 380ZM89 364L134 362 168 371 143 368 121 370 94 369ZM215 376L237 368 273 368 284 373 263 373 239 381Z',snow) +
      (warm ? path('M348 359L366 374 442 391 381 386 320 367Z','#ffbf56',.36) + path('M150 358L184 370 222 379 188 375 139 359Z','#ffbf56',.29) : '') +
      ink('M449 377L446 278M621 394L620 292M439 288H453M613 301H628',shade,4) +
      ink('M447 292Q534 359 621 294M622 303Q677 333 715 321',shade,1.5) +
      (hope>=5 ? bunting : '') +
      box(714,317,3.8,80,shade) + ink('M709 319L722 318',rock,3) +
      (m.rough || night ? '' : move(716,317,1,
        ink('M-3 -6V0M1 -6L3 0','#c47939',1.45) +
        path('M-16 -11L1 -10Q5 -20 10 -16L11 -11 5 -10Q3 0 -7 -5Z',snow) +
        path('M-17 -11Q-6 -15 3 -9L-4 -7Z',rock) +
        path('M10 -15L17 -13 10 -12Z',gold) + dot(8,-15,.88,shade))) +
      ink('M446 287L461 291 461 301M621 297L636 301 636 310',shade,2) +
      [[461,301],[636,309]].map(([x,y]) =>
        move(x,y,1,path('M-7 0L0 -5 7 0 4 11H-4Z',shade)+box(-3,1,6,8,warm ? gold : ice) +
          (warm ? dot(0,5,21,url('lamp'),.89) : ''))).join('') +
      ropePosts(m,[[64,380],[117,382],[174,386],[225,391],[268,389]],.82) +
      ropePosts(m,[[373,396],[417,401],[463,403],[510,401]],.88) +
      boxes(m,285,386,.8) + boxes(m,301,384,.6) +
      (built('nets') ? ink('M234 363V331M271 367V330M234 337Q250 349 271 335',rock,2.8) +
        many(4,i => move(239+i*8,342+(i%3)*1.5,.9,path('M-2 -3L0 0 3 -2 2 3Q6 10 0 14Q-5 10 -2 2Z',ice)+dot(1,10,1,shade))) : '') +
      (people>=1 ? bundle(m,363,382,.89,0,1) : '') +
      (people>=2 ? bundle(m,413,383,.81,1,0) : '') +
      (people>=5 ? bundle(m,224,370,.7,4,2) : '') +
      (people>=7 ? bundle(m,502,394,.72,6,1) : '') +
      path('M0 446L75 416 141 425 164 434 241 434 304 424 357 440 395 436 454 449 518 430 565 444 599 449 541 457 472 461 433 459 371 463 298 454 273 458 189 455 165 470 80 466 0 476Z',shade) +
      [[16,463,1.21,1],[91,449,.96,0],[151,463,.86,2],[206,444,.61,1],[273,453,.86,0],[316,449,.79,1],[371,455,.66,0],[425,454,.52,1],[472,449,.7,2],[526,446,.57,0],[556,450,.51,1]].map(row => boulder(m,...row)).join('') +
      path('M0 474L55 466 86 457 129 468 156 467 199 452 237 453 261 451 281 455 315 455 365 458 392 456 445 462 471 456 511 452 489 460 448 466 392 462 334 465 271 459 228 464 194 463 151 474 94 470 39 484 0 483Z',blue) +
      pier(m) + (people>=4 ? bundle(m,740,397,.73,3,2) : '');
  }

  function branches(m,x,y,s,flip = false) {
    const {shade,snow} = m;
    return move(x,y,s,`<g transform="scale(${flip ? -1 : 1} 1)">` +
      path('M-7 0L-1 -37 -11 -65 -13 -88 -6 -66 1 -56 4 -78 19 -103 25 -124 23 -100 11 -76 9 -49 22 -61 33 -63 53 -81 42 -64 31 -57 20 -55 7 -39 4 0Z',shade) +
      ink('M-3 -51L-24 -61 -37 -77M-24 -61L-43 -63M-12 -72L-23 -92 -21 -108M-18 -85L-31 -86 -44 -98M6 -69L0 -90 -10 -105M18 -100L11 -117 13 -135M21 -106L39 -109 53 -126M48 -121L69 -127M33 -63L38 -85 36 -92M39 -68L62 -74 72 -89M58 -71L77 -72M6 -36L26 -45 39 -44',shade,2.5) +
      ink('M-37 -65L-23 -64 -10 -55M-29 -89L-20 -87M27 -110L40 -112 46 -119M45 -72L61 -76M21 -48H33',snow,3) +
      [[-43,-98],[-21,-109],[11,-132],[-37,-76],[63,-77],[55,-124],[71,-90],[41,-44]].map(([u,v]) => dot(u,v,2.7,rust)).join('') + '</g>');
  }
  function foreground(m) {
    const {shade,rock,ice,snow,blue,frost} = m;
    return [[165,497,.61,1],[223,508,.37,0],[302,479,.42,2],[397,535,.72,2],[504,510,.36,0],[595,485,.36,1],[682,455,.27,2],[597,552,.74,0],[689,536,.21,2],[751,553,.58,1],[915,527,.41,2],[986,501,.64,0],[1088,469,.48,1],[1200,493,.72,2],[1302,481,.41,1],[1043,551,.94,1],[1194,544,.46,0],[1352,514,.92,1],[1440,492,.68,2]].map(row => floe(m,...row)).join('') +
      (frost ? many(11,i => floe(m,317+i*95,512+(i%3)*30,.64+(i%4)*.1,i)) : '') +
      skiff(m,470,478,.77,false) + trawler(m) +
      path('M0 487L36 462 122 475 144 488 257 494 293 512 358 516 403 548 479 560 512 570H0ZM1065 570L1156 557 1212 531 1307 540 1393 488 1460 484 1499 466 1600 478V570Z',ice) +
      path('M0 481L42 455 126 470 159 486 254 488 293 504 364 515 408 543 481 552 518 563 484 570 423 558 383 557 359 536 291 531 272 520 161 513 140 492 0 500ZM1063 570L1151 551 1215 524 1303 534 1350 510 1393 481 1460 476 1501 457 1600 465V547L1443 521 1357 541 1293 552 1226 541 1183 557 1160 560 1145 570Z',snow) +
      path('M0 365L55 377 97 402 144 440 157 488 244 504 264 542 379 570H0ZM1226 570L1304 545 1343 512 1415 516 1459 477 1511 450 1563 397 1600 360V570Z',shade) +
      firs(m,[[4,403,2.74,1],[53,425,1.63,2],[98,458,1.17,0],[1528,482,1.56,1],[1583,464,2.44,2]]) +
      branches(m,133,503,.94) + branches(m,1494,499,.92,true) +
      [[41,476,1.86,0],[89,493,1.39,2],[164,518,1.42,0],[218,535,1.12,1],[267,576,1.32,2],[339,572,.84,1],[1308,579,1.05,1],[1369,562,1.25,2],[1429,549,1.73,1],[1515,517,1.85,0],[1585,489,1.96,2]].map(row => boulder(m,...row)).join('') +
      path('M0 450Q62 441 104 470L144 487 200 508 228 513 248 542 296 548 310 562 371 570H0ZM1268 570L1323 549 1387 546 1427 526 1481 495 1515 498 1554 458 1600 451V570Z',blue) +
      path('M0 441L52 440 98 458 146 487 208 501 225 514 188 513 149 505 127 515 110 505 90 511 69 496 18 510 0 507ZM1473 502L1519 490 1548 459 1600 443V493L1563 510 1544 508 1493 522 1468 510 1416 527Z',snow) +
      path('M0 485L77 479 133 507 168 539 226 546 287 570H0ZM1347 570L1393 553 1446 551 1481 520 1531 512 1600 484V570Z',rock) +
      firs(m,[[21,570,2.16,0],[76,573,1.46,1],[153,595,1.13,2],[1537,592,1.49,0],[1599,592,2.18,1]]) +
      branches(m,195,578,.56,true) + branches(m,1456,577,.57) +
      ink('M304 514L348 520M360 527L378 539M310 535L355 541M398 557L439 558M1172 555L1219 538 1263 542M1328 525L1363 506',blue,3.1);
  }

  function air(m) {
    const {night,rough,snowing,frost,fog,day,hope,snow,blue,beacon,warm,url} = m;
    const rand = dice(1904+day);
    let veil = '';
    if (fog || rough || snowing) {
      const bank = night ? '#86a7ba' : '#f8ead9';
      veil += box(0,0,1600,570,bank,fog ? .24 : .06);
      veil += many(fog ? 17 : 6, i => {
        const y = rand(130,496), x = rand(-460,1360), w = rand(266,808);
        return move(x,y,round(w/7)/100,path('M0 0Q82 -29 183 -21T339 -15Q439 -47 537 -31T712 -12Q635 5 511 1T285 11Q181 18 0 0Z',bank,fog ? .28 : .09));
      });
    }
    if (night) veil += box(0,0,1600,570,'#0c2246',.18);
    if (rough || hope<=2) veil += box(0,0,1600,570,'#203653',rough ? .22 : .09);
    if ((night || fog || rough) && beacon) veil += dot(1166,91,92,url('lamp'),.47) + dot(1166,91,10,'#fff9b7',.96,13);
    if ((night || fog || rough) && warm) veil += [[296,320,31],[407,315,27],[527,357,24],[1300,325,20],[181,322,22],[792,364,25]].map(([x,y,r]) => dot(x,y,r,url('lamp'),.4)).join('');
    const count = rough ? 785 : snowing ? 565 : frost ? 152 : 0;
    if (count) {
      veil += many(3,i => ink(many(round(count/3),() => {
        const x=rand(0,1600), y=rand(0,570);
        return rough ? `M${x} ${y}l-${rand(7,22)} ${rand(4,10)}` : `M${x} ${y}l-${i*.3} ${i*.65+.1}`;
      }),snow,i*.86+1,rough ? .33+i*.1 : .53+i*.17));
    }
    if (frost) veil += many(28,i => move(rand(40,1570),rand(110,555),rand(4,11)/10,path('M0 -7L1 -1 5 0 1 1 0 6 -1 1 -5 0 -1 -1Z',i%3 ? snow : blue,.88)));
    return veil + box(0,0,1600,570,url('paper'),.38);
  }
  function scene(state = {}) {
    const m = materials(state);
    const haze = m.fog ? .41 : m.snowing ? .17 : m.rough ? .13 : 0;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 570" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Greywake harbour in winter" stroke-linecap="round" stroke-linejoin="round">' +
      '<defs>' + m.defs + groveDefs(m) + '</defs>' +
      heavens(m) + ranges(m) +
      (haze ? box(0,0,1600,288,m.night ? '#59768f' : '#e8e4d7',haze) : '') +
      water(m) + (!m.rough ? skiff(m,827,319,.44,true) : '') +
      beam(m) + headland(m) + village(m) + foreground(m) + air(m) +
      '</svg>';
  }

  function firebox(m) {
    const {warm,built,url,shade,ice} = m;
    const stove = built('stove');
    const embers = warm ? '#d65129' : '#2c3944';
    const masonry = ['#80594d','#6d4c43','#9b6a51','#775147'];
    return move(237,382,1,
      path('M-65 0V-97L-43 -127 -38 -206H41L44 -128 65 -103V0Z','#503a37') +
      many(5,j => many(3,i => box(-37+i*26,-200+j*14,24,12,masonry[(i+j)%4]))) +
      path('M-43 -129H42L65 -105H-65Z','#96634d') +
      ink('M-48 -120H51M-54 -111H58M-31 -128L-37 -121M-8 -119L-9 -111M16 -128L20 -121M34 -119L40 -111','#543831',2.4) +
      many(6,j => many(5,i => box(-64+i*26,-95+j*16,24,14,masonry[(i+j)%4]))) +
      box(-71,-108,142,12,'#402c2c') + box(-74,-109,148,5,'#c7814b') +
      path('M-48 0V-47A48 38 0 0 1 48 -47V0Z','#513233') +
      path('M-43 0V-46A43 33 0 0 1 43 -46V0Z','#211e26') +
      ink('M-47 -50L-63 -56M-44 -62L-58 -72M-30 -76L-37 -93M-11 -84L-15 -96M11 -84L16 -96M29 -77L38 -92M42 -64L57 -74M49 -51L64 -55','#cc8a5a',3,.7) +
      path('M-69 -8H68L83 11H-85Z','#9a684f') + box(-85,10,168,7,'#4e3632') +
      ink('M-40 -5L-43 9M-2 -6V11M38 -5L45 10','#583834',2) +
      (warm ? dot(0,-29,112,url('lamp'),.61) : '') +
      (stove ? box(-7,-91,14,39,shade) +
        path('M-41 -60H41L45 -14H-45Z',shade) +
        box(-48,-65,96,7,'#162a34') + box(-46,-65,92,3,'#587175') +
        box(-35,-16,9,17,shade) + box(26,-16,9,17,shade) +
        box(-30,-53,60,35,'#9b7955') + box(-27,-50,54,30,embers) +
        (warm ? path('M-23 -20Q-29 -32 -12 -39L-14 -28Q-2 -35 -6 -47Q14 -36 6 -29Q16 -31 17 -41Q26 -30 20 -20Z','#ffcb44') : '') +
        ink('M-12 -49V-20M1 -49V-20M14 -49V-20M-27 -34H28',shade,3) +
        dot(36,-36,3.8,gold) + dot(0,-68,23,'#1c323d',1,7) + box(-18,-79,36,11,'#1b303a') +
        ink('M-19 -78H20M-10 -81Q0 -92 11 -81',ice,2) :
        path('M-39 -8L31 -20 36 -11 -37 1ZM-31 -21L38 -8 34 1 -34 -13Z','#593831') +
        (warm ? path('M-35 -13Q-48 -25 -28 -46Q-30 -34 -19 -31Q-6 -43 -12 -65Q9 -58 8 -34Q25 -38 23 -56Q41 -34 23 -13Z','#fa6729') +
          path('M-22 -13Q-29 -23 -16 -33Q-17 -24 -8 -23Q3 -29 0 -45Q18 -33 15 -23L24 -28 19 -13Z','#ffd955') +
          path('M-11 -13Q-14 -20 -6 -24L-1 -18 6 -27Q13 -21 10 -13Z',ivory) : '') +
        ink('M-40 1V-13H38V1M-22 -14V1M0 -14V1M20 -14V1',charcoal,3)) +
      (warm ? dot(0,-23,57,url('lamp'),.48) : '') +
      box(-48,-125,19,16,'#3e6e74') + ink('M-46 -123Q-58 -123 -52 -114H-47',ice,2.4) +
      box(-44,-125,14,2,ivory) +
      path('M29 -110L25 -126 33 -130 33 -139 41 -139 41 -130 48 -126 45 -110Z','#426361') +
      ink('M32 -134H42M30 -121L32 -114',ice,2) +
      dot(0,-121,13,'#433133') + dot(0,-121,10,'#edc68b') + ink('M-5 -126L0 -121 2 -129','#63392d',1.8) +
      many(9,i => {
        const x=75+(i%3)*13+(i>5 ? -3 : 0), y=3-Math.floor(i/3)*12;
        return dot(x,y,8,'#49302a') + dot(x,y,5.7,'#cb8a4c') + dot(x-1,y,2,'#98613c');
      }));
  }
  function insideWindow(m) {
    const {night,beacon,snow,blue,ice,rock,shade,url,rough,fog,snowing} = m;
    const rand = dice(935);
    return move(533,212,1,
      box(-10,-10,171,109,'#392c2b') + box(-6,-6,163,101,'#a7744d') +
      box(0,0,151,89,night ? '#264a69' : rough ? '#8096a3' : '#e5c1a8') +
      dot(46,27,17,night ? '#f3edc6' : '#ffebaa') +
      path('M0 42L18 24 33 40 56 50 87 27 109 40 133 19 151 31V88H0Z',ice) +
      path('M0 42L18 24 33 40 18 31 12 38 13 34ZM74 37L87 27 109 40 90 34 88 38ZM111 39L133 19 151 31 135 26 128 35 128 29Z',snow) +
      box(0,55,151,34,night ? rock : '#4f899d') +
      ink('M6 69H36M42 61H82M22 78H69M81 86H118M89 71H131M39 64H52',blue,1.8) +
      path('M56 74L81 60 93 60 105 53 130 52 151 42V77Z',shade) +
      path('M63 70L82 57 94 58 105 50 130 49 151 40V48L126 55 113 53 90 66Z',snow) +
      path('M102 57L107 21H116L121 57Z',ivory) +
      path('M105 30L118 30 119 36H104ZM103 44H120L121 50H102Z',rust) +
      box(103,19,17,4,shade) + box(106,11,11,9,shade) + box(108,12,7,7,beacon ? gold : ice) +
      path('M103 11L111 4 120 11Z',rust) +
      (beacon ? path('M111 14L0 6V31L111 17Z',url('beam'),.84) + dot(111,15,19,url('lamp'),.83) : '') +
      (fog ? box(0,0,151,89,'#ece4d6',.4) : '') +
      (snowing || rough ? many(52,i => dot(rand(0,150),rand(0,87),i%2 ? 1.2 : .8,snow,.9)) : '') +
      ink('M0 44H151M50 0V89M101 0V89','#503329',6) +
      ink('M0 46H151M52 0V89M103 0V89','#af7345',1.7) +
      box(-15,93,181,9,'#432f2b') + box(-14,92,179,4,'#d98749') +
      path('M-10 -8H16Q14 31 2 44L9 91H-13ZM137 -8H164L166 90H145L151 47Q137 30 137 -8Z','#aa4234') +
      ink('M-9 42L5 44M146 45L165 42','#e2a35a',5) +
      ink('M0 -2L-5 37M9 -4L1 32M145 -2L151 34M158 -3V37','#e27c4f',2.5) +
      path('M16 91L13 73H36L33 91Z','#b95333') +
      ink('M24 72L18 57M24 71L31 50M22 66L41 58','#213f40',2.3) +
      path('M20 64Q4 64 10 54Q19 50 20 64M29 60Q23 50 34 44Q41 55 29 60M32 63Q44 50 47 60Q42 69 32 63','#366751'));
  }
  function resident(m,x,y,s,kind,flip = false,raised = false) {
    const coats = ['#b54732','#d79337','#306a73','#8f4439','#34536a','#b76839','#685575'];
    const hats = ['#e7ae4a','#a43529','#be4e33','#315264','#e8d0a6','#296259','#a9bbc1'];
    const skin = ['#da9168','#9f5d44','#edb482','#b97151','#de9369','#d39269','#ba805e'][kind];
    const coat = coats[kind], hat = hats[kind];
    const {shade,snow} = m;
    return move(x,y,s,`<g transform="scale(${flip ? -1 : 1} 1)">` +
      dot(1,0,26,'#321f24',.51,5) +
      path('M-15 -28H-2L-6 -4 -16 -2ZM1 -28H14L17 -3 5 -3Z',shade) +
      path('M-15 -8L-5 -8 0 -4V0H-19ZM5 -8H17L24 -4V0H6Z','#30232a') +
      path('M-16 -23Q-24 -35 -17 -53L-10 -65H9Q18 -55 18 -38L21 -23Q6 -16 -16 -23Z',coat) +
      path('M-15 -52L-10 -26 0 -20 -19 -22 -21 -33Z','#402634',.35) +
      path('M-13 -76Q-6 -91 8 -83Q18 -80 18 -71L22 -68 17 -66Q15 -56 5 -56L-9 -62Z',skin) +
      path('M-10 -62Q-19 -71 -17 -79Q-14 -91 1 -90L13 -84Q-6 -80 -4 -69L-7 -64Z','#453033') +
      (kind%3===0 ? path('M1 -67Q7 -61 18 -64L15 -54Q4 -50 -3 -59Z',kind===0 ? '#6d3c31' : '#c9b392') : '') +
      dot(11,-72,1.65,shade) + dot(11,-67,2.7,'#b74536',.55) +
      path('M-18 -77Q-17 -93 -3 -95Q10 -96 15 -87L19 -78H-3L-9 -70 -15 -73Z',hat) +
      ink('M-16 -77L17 -81',shade,4) + dot(-4,-95,4.6,snow) +
      ink('M-13 -83L-9 -89M0 -84L3 -89M10 -84L11 -87',snow,1.7,.48) +
      path('M-13 -64L-1 -59 13 -59 15 -53 4 -51 -3 -33 -9 -35 -6 -53 -16 -58Z',hat) +
      ink('M-12 -60L-1 -55 12 -56',snow,1.9,.63) +
      ink('M5 -48L7 -27',shade,1.6,.68) +
      dot(9,-43,1.3,gold) + dot(10,-36,1.3,gold) +
      (raised ? ink('M-12 -48L-6 -37 16 -45',coat,12) +
        ink('M-16 -41L-7 -31 9 -36',shade,2.4,.65) +
        dot(15,-45,5.5,skin) + box(16,-54,12,14,'#e1c28a') + ink('M27 -52Q39 -49 27 -43','#e1c28a',2.5) :
        ink('M-13 -47L-16 -31 -10 -25',coat,11) + dot(-9,-25,4.7,skin)) + '</g>');
  }

  function table(m) {
    const {warm,url,shade} = m;
    const cup = (x,y,color) => move(x,y,1,
      path('M-6 -11H7L5 0H-5Z',color) + dot(.5,-11,6.6,'#e3ce9f',1,2.3) + dot(.5,-11,4.9,'#542c25',1,1.6) +
      ink('M7 -9Q15 -8 11 -4L6 -3',color,2.4));
    return move(468,375,1,
      dot(11,38,148,'#331f24',.38,14) +
      path('M-97 -3H-79L-86 48H-101ZM78 -3H94L101 48H86ZM-56 -12H-44L-46 30H-60ZM46 -12H61L65 30H51Z','#3c2927') +
      ink('M-96 6L-98 45M89 3L96 43M-93 29L-48 16M92 29L58 17','#a66438',4.5) +
      path('M-117 1L-85 -28H89L118 1V13H-117Z','#4a2d24') +
      path('M-117 0L-85 -28H89L118 0Z','#cb8849') +
      ink('M-107 -9H107M-97 -18H98M-116 5H116','#824630',2) +
      path('M-22 -28H16L44 0V27L-5 25V0Z','#ac382d') +
      ink('M-4 9H43M-4 19H43M-20 -24H19','#e9ae51',2.3) +
      ink(many(5,i => `M${i*9} 14l3 -4 3 4 -3 4Z`),'#efcf87',1.4) +
      dot(-19,-11,24,'#764329',1,5) +
      path('M-43 -22Q-42 -9 -19 -9Q3 -9 5 -22Z','#42636c') +
      dot(-19,-22,24,'#e2cb8c',1,6) + dot(-19,-22,21,'#c2602c',1,4.5) +
      dot(-26,-23,3,gold,1,1.5) + dot(-12,-21,4,'#60794b',1,1.7) +
      ink('M-9 -22L7 -40','#6d382b',3) +
      (warm ? ink('M-23 -30Q-33 -38 -25 -46T-27 -62M-12 -32Q-16 -40 -11 -48','#ffead3',2.3,.55) : '') +
      cup(-76,-7,'#497d83') + cup(68,-13,'#d7c08d') +
      dot(23,-17,13,'#88502c',1,4) + box(19,-40,8,22,'#f8deb4') +
      (warm ? dot(23,-46,50,url('lamp'),.75) + path('M23 -39Q15 -42 23 -54Q30 -43 23 -39Z','#fff1ad') : '') +
      path('M50 -6Q56 -19 64 -16Q80 -17 90 -7Q78 -1 50 -6Z','#d08a3b') +
      ink('M56 -13L62 -10M65 -15L72 -11M74 -13L81 -9','#f7c37a',2) +
      ink('M-111 11H-72M49 10H113',shade,2,.48));
  }

  function cottage(state = {}) {
    const m = materials(state);
    const {id,url,snow,blue,ice,rock,shade,night,rough,snowing,people,warm,built} = m;
    const wood = warm ? '#834531' : '#564141', timber = warm ? '#482d2a' : '#302d38';
    const rand = dice(414);
    const lining = many(11,j => {
      const y=188+j*18;
      return box(131,y,738,17,j%2 ? wood : '#723b2a') +
        ink(many(10,() => `M${rand(136,806)} ${rand(y+3,y+14)}l${rand(8,50)} -1`),'#371e24',1.4,.51) +
        ink(`M134 ${y+2}H868`,'#d49156',1.2,.51);
    });
    const battens = [145,325,512,702,845].map(x =>
      box(x,175,16,215,timber) + box(x+3,183,4,197,'#bf7349',.64) +
      dot(x+9,204,2.4,'#352027') + dot(x+9,370,2.1,'#352027')).join('');
    const shelf = box(350,257,137,9,timber) + box(350,256,137,4,'#c67e47') +
      ink('M353 267L369 278 377 267M458 266L465 278 481 266',timber,4) +
      many(5,i => box(356+i*10,232+(i%3)*3,8,24-(i%3)*3,['#ab4b34','#3c5a60','#d49c51','#8f4434','#64795d'][i]) +
        box(356+i*10,238+(i%3)*3,8,2,'#efca86')) +
      dot(432,242,14,'#5d3830') + dot(432,242,11,'#edd097') +
      ink('M428 237L432 242 439 239',shade,1.8) +
      path('M452 238H472L468 256H455Z','#326371') + ink('M471 241Q487 247 469 251','#658889',3) +
      ink('M364 267V286M395 267V279M426 268V292M451 268V279',timber,3) +
      dot(364,295,11,timber) + dot(364,295,8,'#ab6544') + dot(395,284,7,'#c28b56') +
      path('M419 290H433L431 304H421ZM446 281L451 275 458 281 455 294 449 296Z',shade);
    const bed = (y,quilt) => move(724,y,1,
      box(0,0,112,12,timber) + box(4,-16,102,17,'#ead2a4') +
      path('M3 -13Q2 -31 17 -31H30Q48 -28 40 -15Z',ivory) +
      path('M34 -22Q56 -27 71 -23L101 -25 109 1H30Z',quilt) +
      ink('M44 -23L41 -1M54 -23L51 -1M92 -24L98 -1M34 -13H104','#efb967',2.4) +
      ink('M43 -13L53 -22 60 -13 69 -21 77 -13 85 -22 96 -13','#f6d692',2) +
      box(-3,-34,8,67,timber) + box(105,-37,8,67,timber) + dot(1,-34,5,'#aa6541') + dot(109,-37,5,'#aa6541'));
    const additions =
      (built('shelter') ? bed(287,'#295361') + ink('M804 267L788 365M824 268L809 365M801 284H822M798 303H819M795 322H815M792 341H812','#ae7446',4.4) : '') +
      (built('nets') ? move(732,205,1,
        path('M0 0Q41 38 92 0L72 43Q47 64 12 33Z','#5a7b71') +
        ink(many(8,i => `M${6+i*11} ${i<2||i>5 ? 7 : 16}l${i<4 ? 8 : -8} 28`),'#2d4346',1.6) +
        ink('M5 10Q41 47 86 13M10 24Q47 52 79 25M14 34Q45 57 74 40','#273e42',1.4) +
        many(6,i => dot(i*18,round(Math.sin(i*.62)*18),3.7,i%2 ? rust : gold))) : '') +
      (built('lens') ? move(646,358,1,
        ink('M-34 25L0 -47 31 25M0 -47V34',timber,5) +
        path('M-31 -37L29 -69 35 -53 -26 -30Z','#d79440') +
        path('M6 -59L35 -75 44 -54 14 -42Z','#e7a548') +
        ink('M32 -74L41 -53M8 -59L15 -42M-10 -49L-4 -37M-34 -38L-29 -28',shade,4) +
        dot(0,-45,6,'#ab6732')+dot(0,-45,3,gold)) : '');
    const interior =
      box(126,159,748,244,timber) + lining + battens +
      path('M126 384H873L917 454H83Z','#9a5938') +
      ink('M121 393H879M113 404H886M103 418H898M94 433H908M180 394L164 418M305 383L291 404M636 393L642 419M505 417L506 453M318 433L314 457M759 404L771 433',timber,2.5) +
      path('M288 404H687L742 445H220Z','#773829') +
      path('M300 409H680L711 438H252Z','#c16038') +
      path('M304 413H670L690 434H276Z','#315768') +
      ink(many(18,i => `M${284+i*22} 425l11 -8 12 8 -12 7Z`),'#e3ac63',2.7) +
      (warm ? dot(261,350,253,url('lamp'),.47) + dot(464,290,252,url('lamp'),.31) : '') +
      firebox(m) + shelf + insideWindow(m) + bed(354,'#ae4232') + additions +
      path('M112 180L500 31 890 179Z',timber) +
      path('M182 162L500 47 820 162Z',wood) +
      ink(many(6,i => `M${480-i*50} ${55+i*18}h${40+i*100}`),timber,3.8) +
      ink('M255 146L475 66M529 65L736 142M322 113L382 165M670 111L613 165',timber,12) +
      ink('M325 108L383 159M675 108L613 159','#bc7547',3) +
      dot(500,113,36,timber) + dot(500,113,29,night ? '#264e69' : ice) +
      path('M474 122L486 105 505 122 519 110 526 123Q499 154 474 122Z',blue) +
      ink('M500 83V144M469 113H530',timber,4.4) +
      box(112,162,777,28,timber) + box(115,164,770,5,'#b26b40') +
      ink('M145 190L222 247M854 191L798 242',timber,16) +
      ink('M149 188L219 239M851 188L797 235','#aa603f',3) +
      ink('M166 179Q304 229 438 180Q559 222 695 179Q758 209 833 177','#281d22',2.8) +
      many(18,i => {
        const x=184+37*i, v=x<438 ? (x-166)/272 : x<695 ? (x-438)/257 : (x-695)/138;
        const y=round(181+(x<438?98:x<695?83:58)*v*(1-v));
        return dot(x,y,3.3,warm ? gold : ice) + (warm ? dot(x,y,11,url('lamp'),.63) : '');
      }) +
      ink('M481 184V228M474 227L481 218 489 227',shade,3) +
      path('M460 244L468 227H495L506 244 497 270H467Z',shade) +
      path('M467 244H499L493 264H471Z',warm ? gold : ice) +
      (warm ? dot(482,251,68,url('lamp'),.84) + dot(483,252,6,'#fff6b8',1,10) : '') +
      ink('M476 244V264M490 244V264',shade,2) +
      (people>=6 ? resident(m,780,399,.8,5,true) : '') +
      (people>=3 ? resident(m,524,372,.87,2,true,true) : '') +
      (people>=5 ? resident(m,405,371,.78,4,false) : '') +
      (people>=7 ? resident(m,191,421,.77,6,false,true) : '') +
      table(m) +
      (people>=1 ? resident(m,334,413,1.05,0,false,true) : '') +
      (people>=2 ? resident(m,612,416,1.03,1,true,true) : '') +
      (people>=4 ? resident(m,693,429,.83,3,true) : '') +
      (warm ? '' : box(132,190,733,251,'#143851',.42));
    const shell =
      path('M64 441H936L922 477H78Z',shade) +
      box(77,444,846,14,'#61392b') +
      ink('M89 446H916','#dda05b',4) +
      path('M110 170L148 164V391L114 448H89ZM853 164L893 168 912 449H886L853 388Z',timber) +
      ink('M128 174L115 386 94 441M871 170L883 393 904 444','#af6840',6) +
      path('M48 181L500 13 953 181 940 203 500 47 59 205Z',shade) +
      path('M49 176L500 11 951 176 944 193 501 35 56 194Z','#b33f30') +
      path('M36 171L106 145 139 138 172 123 278 86 339 66 389 46 474 16 505 7 544 18 585 36 649 55 706 74 804 109 870 134 909 144 958 171 951 181 831 141 764 120 687 92 631 75 539 40 501 28 458 42 310 95 234 125 185 139 83 178 47 188Z',blue) +
      path('M35 171Q45 158 89 148L155 123 224 99 297 75 336 59 416 34 473 11Q501 0 530 12L634 49 706 75 758 88 824 111 908 144Q956 156 960 172L927 166 890 151 772 114 724 94 681 88 587 50 501 22 433 46 348 78 318 84 164 138 126 155 79 167 60 171Z',snow) +
      path('M75 187L82 184 79 208ZM97 177L102 175 100 191ZM130 165L138 161 135 183ZM819 148L825 150 822 171ZM905 178L915 181 909 205ZM878 169L883 170 880 183Z',blue) +
      path('M224 97V28H283V76Z','#843a31') +
      path('M264 83V29H283V76Z','#542e2b') +
      ink('M224 43H283M224 56H283M224 70H283M224 84H254M234 43V56M244 56V70M252 70V84M263 43V56',shade,2.5) +
      box(216,24,74,13,shade) +
      path('M211 27Q219 12 240 17Q266 7 289 20L293 29Z',snow) +
      path('M0 451L52 440 101 450 198 463 237 462 315 474 364 472 526 480 673 475 796 469 880 452 929 449 1000 431V500H0Z',blue) +
      path('M0 445L53 435 122 451 166 459 197 458 247 468 320 470 365 476 300 480 232 474 187 480 163 472 109 475 0 463ZM571 493L663 473 775 468 820 459 877 453 925 439 1000 430V461L924 466 866 484 789 479 716 490Z',snow) +
      firs(m,[[18,478,2.71,2],[77,495,1.39,1],[927,498,1.55,0],[992,474,2.68,1]]) +
      branches(m,883,485,.67,true) + branches(m,101,492,.47);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Inside the keeper’s cottage" stroke-linecap="round" stroke-linejoin="round">' +
      '<defs>' + m.defs + groveDefs(m) + '</defs>' +
      box(0,0,1000,500,url('sky')) +
      path('M0 268L95 185 186 294 887 271 971 185 1000 228V500H0Z',ice) +
      path('M0 315L129 255 873 285 1000 236V500H0Z',rock) +
      (rough || snowing || night ? many(120,() => dot(rand(0,1000),rand(0,380),rand(6,19)/10,snow,.73)) : '') +
      firs(m,[[44,380,2.1,1],[93,365,1.31,0],[902,362,1.4,1],[964,370,2,2]]) +
      smoke(m,250,22,1.2) + interior + shell + box(0,0,1000,500,url('paper'),.38) + '</svg>';
  }

  window.WINTER_ART = {scene, cottage};
})();

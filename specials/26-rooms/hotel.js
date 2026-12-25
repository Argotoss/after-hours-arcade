// Three free-standing paper sets. Coordinates are in the book's 440 x 330 stage.
(function () {
  'use strict';

  const ink = '#14243c', navy = '#20314b', blue = '#314865', petrol = '#164955';
  const teal = '#267778', jade = '#51a192', mint = '#a1d6b3';
  const red = '#c94f38', wine = '#7b2c31', coral = '#f08551';
  const gold = '#e8ad50', brass = '#ac6332', cream = '#ffe4ae', ivory = '#fff3ce';

  const path = (d, fill, stroke, weight = 1) =>
    `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${weight}"` : ''}/>`;
  const line = (d, stroke, weight) => path(d, 'none', stroke, weight);
  const dot = (x, y, r, fill, stroke, weight = 1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${weight}"` : ''}/>`;
  const box = (x, y, w, h, fill, r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
  const at = (x, y, art, scale = 1) => group(`translate(${x} ${y}) scale(${scale})`, art);
  const fade = (opacity, art) => `<g opacity="${opacity}">${art}</g>`;
  const pair = art => art + group('translate(440 0) scale(-1 1)', art);
  const times = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');

  function paper(prefix) {
    const swatches = {
      sky: [ink, '#274869', '#50938b'],
      sea: ['#67b6a4', teal, '#184158'],
      glass: ['#132a45', '#175762', '#4b9584'],
      roof: ['#518f8b', '#21666f', '#153950'],
      wood: ['#ca6740', '#9d4032', '#682835'],
      light: [ivory, '#ffcf70', '#e98c40'],
      gilt: [cream, gold, brass],
      drape: ['#e27042', red, wine],
      fruit: ['#ffd760', '#fa922b', '#d94a25']
    };
    let defs = '';
    const paints = {};
    for (const [name, stops] of Object.entries(swatches)) {
      const id = prefix + '-' + name;
      defs += `<linearGradient id="${id}" x2="0" y2="1">` +
        stops.map((color, i) => `<stop offset="${i / 2}" stop-color="${color}"/>`).join('') +
        '</linearGradient>';
      paints[name] = `url(#${id})`;
    }
    return {defs, paints};
  }

  function stars(points) {
    return points.map(([x, y, r]) => at(x, y, r < 1.5 ? dot(0, 0, r, cream) :
      path('M0 -1 Q.1 -.13 .72 0 Q.1 .13 0 1 Q-.1 .13 -.72 0 Q-.1 -.13 0 -1', ivory), r < 1.5 ? 1 : r)).join('');
  }

  // The colored stock peeks out just beneath the cream cut edge.
  function cut(d, fill) {
    return at(2, 2, path(d, '#b67744', '#b67744', 2)) + path(d, fill, cream, 3);
  }

  function platform(surface) {
    return cut('M36 243 L404 243 L431 288 L421 299 H19 L9 288Z', ink) +
      path('M36 243 H404 L431 288 H9Z', surface) +
      path('M9 288 H431 L426 294 H14Z', brass) +
      path('M9 288 H431 L429 290 H11Z', cream) +
      path('M14 294 H426 L421 299 H19Z', navy) +
      line('M24 296 H416', gold, 1.25) +
      pair(path('M9 288 H45 L35 299 H19Z',brass) +
        path('M9 288 H45 L19 299Z',gold) +
        line('M10 289 H42 L23 297',cream,1.3) +
        path('M179 299 H220 V294Z',blue));
  }

  function moonWindow(p) {
    // The little roofline is inset into the bottom of the circular reveal.
    const skyline = 'M159 149 H172 V139 L179 129 L186 139 V154 H194 V145 H204 V149 H214 V160 H228 V144 H236 L242 135 L248 144 V151 H259 V142 L266 128 L273 142 V149 H281 A67 67 0 0 1 159 149Z';
    return dot(220,126,87,ink) + dot(220,120,85,p.gilt,ink,2) +
      dot(220,120,80,petrol,cream,1.3) +
      times(24, i => group(`rotate(${i*15} 220 120)`, path('M216 42 L220 47 L224 42 L220 40Z', i%3 ? jade : gold))) +
      dot(220,120,73,ink,gold,2) + dot(220,120,68,p.sky,brass,2) +
      fade(.08,dot(221,105,46,cream) + dot(221,105,41,cream)) +
      stars([[190,76,3.8],[205,65,1],[178,92,1],[166,112,3],[181,118,1],
        [246,74,1.3],[252,97,5.5],[266,90,1.2],[269,113,2.4],[241,107,1],[214,146,1.2]]) +
      path('M235 71 A37 37 0 1 0 253 129 A35 35 0 0 1 235 71', p.light,ivory,1.4) +
      path('M235 71 Q199 79 199 107 Q199 131 227 138 A37 37 0 0 1 235 71',ivory) +
      fade(.62, path('M153 122 Q162 118 167 120 Q177 106 192 122 H201 L207 125 H154Z M239 122 Q249 119 254 121 Q261 114 269 119 Q278 113 287 123Z', '#8eb7b2')) +
      path(skyline,petrol) +
      line('M179 129 V123 M266 128 V120 M238 134 V131',navy,1.6) +
      path('M164 151 L179 138 V165 L196 156 H217 V173 H234 V149 L243 141 V161 L266 147 V169 Q214 214 164 151',navy) +
      [[175,148],[182,143],[193,163],[198,163],[208,153],[232,155],[239,150],[239,157],[253,158],[266,143],[270,151]].map(([x,y])=>box(x,y,2,4,gold)).join('') +
      pair(line('M176 71 L170 90 L170 146 L187 170 M180 68 L194 58',brass,2)) +
      line('M160 146 H280',brass,2) + line('M161 145 H279',gold,1) +
      dot(220,120,67,'none',cream,1.4) +
      path('M207 34 L220 25 L233 34 L226 49 L214 49Z',p.gilt,ink,1.4) +
      path('M214 36 L220 30 L226 36 L220 45Z',red) + path('M220 30 L220 45 L214 36Z',coral);
  }

  function hotelWing(p) {
    const shape = 'M22 257 V134 L14 126 L28 117 L48 66 L69 58 L80 40 L91 58 L112 66 L132 114 L138 127 L128 138 V247Z';
    return cut(shape,ink) +
      path('M24 128 L42 119 V248 L24 257Z',petrol) +
      path('M42 126 H120 V246 H42Z',teal) +
      path('M23 127 H122 L117 150 L48 142 L24 151Z',navy) +
      path('M18 125 L47 66 L78 54 L111 66 L136 125Z',p.roof,ink,2) +
      path('M18 125 L47 66 L65 64 L47 121Z',petrol) +
      path('M110 66 L135 125 L113 121 L95 62Z',ink) +
      line('M22 122 L48 67 L65 63 L47 121 M96 64 L113 121 M61 92 H99 M56 105 H104',jade,1.4) +
      path('M42 69 L49 62 L68 57 L80 38 L92 57 L111 62 L118 69Z',p.gilt,ink,1.5) +
      path('M57 63 L80 43 L80 62Z',ivory) +
      line('M80 47 V31',brass,2.6) + dot(80,32,4,gold,cream,1.4) +
      path('M54 120 V90 L80 73 L106 90 V120Z',navy,ink,2) +
      path('M49 93 L80 70 L111 93 L106 97 L80 79 L54 97Z',p.gilt,ink,1.5) +
      dot(80,101,15,petrol,gold,2) + dot(80,101,11,p.light,ink,1.5) +
      line('M70 101 H90 M80 90 V112',brass,2) +
      path('M58 213 V164 A22 22 0 0 1 102 164 V213Z',p.light,ink,7) +
      line('M54 214 V164 A26 26 0 0 1 106 164 V214',gold,2.4) +
      path('M58 164 A22 22 0 0 1 102 164Z',coral) +
      line('M58 164 H102 M59 191 H101 M80 143 V212 M65 149 L80 164 L95 149 M69 164 V212 M91 164 V212',wine,2) +
      line('M43 143 V239 M48 143 V239 M112 143 V239',jade,2) +
      path('M15 124 L41 117 H120 L137 124 L127 131 H37 L23 135Z',p.gilt,ink,2) +
      path('M17 124 H134 L127 130 H38 L24 133Z',brass) +
      line('M22 124 H133 M42 133 H110',cream,1.6) +
      path('M30 216 H118 L115 222 H33Z',p.gilt,ink,2) +
      box(36,207,80,8,petrol) + line('M35 206 H115 M36 209 H113',gold,1.5) +
      path('M24 147 L34 156 L31 186 L24 197Z',blue) +
      line('M25 149 L33 157 V198',gold,1.1);
  }

  function curtains(p) {
    return path('M114 94 Q121 59 164 50 Q167 107 141 167 L174 236 L111 246Z',ink) +
      path('M109 90 Q119 58 157 49 Q157 111 135 166 Q149 200 163 233 L141 241 L127 237 L107 243 L115 169Z',p.drape,wine,2) +
      path('M110 92 L129 70 Q112 106 124 163 L108 232 L115 166Z M142 69 Q145 107 129 162 Q134 100 142 69 M132 168 L156 234 L141 238Z',wine) +
      path('M122 171 L125 236 L114 238Z M120 90 Q133 66 155 53 Q143 72 120 90',coral) +
      line('M157 49 Q157 109 135 166 Q149 200 163 233 L141 241 L127 237 L107 243 M107 237 L127 232 L141 236 L160 228',gold,1.6) +
      path('M114 158 L137 161 L137 169 L113 166Z',p.gilt,wine,1.5) +
      line('M135 165 Q149 174 145 185',gold,2) +
      path('M140 195 Q139 184 145 181 Q151 187 150 196Z',p.gilt,wine,1) + dot(145,182,3,cream);
  }

  function tiles(color) {
    const levels = [[36,243],[30,253],[21,267],[9,288]];
    return path(times(3,r => {
      const [x,y] = levels[r], [u,v] = levels[r+1];
      const a = (220-x)/7, b = (220-u)/7;
      return times(7,i => {
        const k = 2*i + r%2;
        return `M${x+k*a} ${y} h${a} L${u+(k+1)*b} ${v} h${-b}Z`;
      });
    }),color);
  }

  function reception(p) {
    const panel = 'M63 241 H156 V273 H63Z';
    const bell = path('M82 220 A22 22 0 0 1 126 220Z',p.gilt,ink,2) +
      path('M85 217 Q87 203 103 199 Q94 206 95 217Z',ivory) +
      path('M110 200 Q123 207 124 217 H119 Q118 208 110 200',brass) +
      line('M104 198 V194',ink,4) + box(98,191,12,5,gold,2.5) +
      box(78,218,52,6,ink,2) + box(80,217,48,3,cream,1.5) +
      stars([[91,205,4],[119,194,3.8]]);
    const register = path('M36 217 L48 209 H70 L80 217 V222 L37 224Z',wine,ink,1.4) +
      path('M35 217 L47 209 Q56 207 60 211 Q64 207 72 209 L81 217 Q70 215 59 220 Q47 216 35 217Z',ivory,brass,1) +
      line('M60 211 L59 220 M43 215 L54 215 M65 213 H71',brass,.9) +
      path('M49 214 Q24 204 31 182 Q47 187 45 196 L41 196 Q49 200 49 214',teal,ink,1.3) +
      line('M33 188 L52 218',gold,1.5);
    return fade(.45,path('M29 266 H159 L180 281 L159 287 H50Z',ink)) +
      path('M33 227 L161 230 V277 L154 283 H54 L33 273Z',p.wood,ink,2.5) +
      path('M33 229 L54 237 V281 L33 272Z',wine) +
      line('M37 239 L49 244 V271 L37 266Z M56 237 V278 M161 240 V274 M53 278 H158',gold,1.5) +
      path(panel,ink,gold,1.5) +
      path('M67 249 L72 245 H147 L152 249 V265 L147 269 H72 L67 265Z',teal) +
      path('M67 249 L72 245 H147 L152 249 H75 L67 265Z',petrol) +
      line('M76 255 H91 L97 261 M76 259 H89 L94 264 M143 255 H128 L122 261 M143 259 H130 L125 264',gold,1.7) +
      path('M94 252 L102 256 L103 249 L109 254 L116 249 L117 256 L125 252 L117 266 H102Z',p.gilt) +
      path('M109 243 L114 250 L109 257 L104 250Z',cream) +
      path('M27 218 L142 217 L170 225 V231 L163 235 H51 L27 225Z',ink) +
      path('M26 218 L143 217 L170 225 H50Z',cream,brass,1.4) +
      path('M26 219 L50 225 H170 V229 H50 L26 224Z',p.gilt) +
      line('M51 232 H164',brass,1.6) + register + bell +
      line('M136 222 L152 222 L152 219 M147 222 V219',brass,2) +
      dot(136,221,3,'none',brass,1.6);
  }

  function luggage(p) {
    const lamp = path('M311 252 H348 L361 262 H297Z',ink) +
      line('M330 159 V253',ink,9) + line('M329 158 V252',gold,4) +
      line('M328 173 V247',cream,1) +
      path('M314 256 Q328 251 330 229 Q333 251 347 256Z',p.gilt,ink,1.8) +
      dot(330,145,5,gold,ink,1.6) +
      path('M311 150 Q330 144 349 150 L365 185 Q330 176 295 185Z',p.light,ink,2) +
      path('M296 184 L312 150 L319 149 L310 182Z M349 150 L364 184 L350 182 L341 149Z',coral) +
      path('M322 180 L326 148 H334 L338 180Z',ivory) +
      line('M297 184 Q330 175 363 184 M357 185 V197',brass,2) +
      dot(357,198,2.8,gold,ink,1) +
      times(7,i=>at(301+9.6*i,183-Math.sin(i*Math.PI/6)*3,path('M-5 0 Q0 11 5 0Z',gold,brass,.8)));
    const trunk = (w,h,face,side) => {
      const strap = box(0,0,6,h,'#66362e') + line(`M1 1 V${h-1}`,brass,1.4) +
        box(-.5,8,7,5,gold,1) + box(1,9,4,2,wine);
      return line(`M${w/2-9} 1 v-6 q9 -4 18 0 v6`,ink,4) +
        path(`M0 0 H${w} L${w+9} -5 V${h-5} L${w} ${h} H0Z`,side,ink,2) +
        path(`M0 0 L10 -5 H${w+9} L${w} 0Z`,brass,ink,1.2) +
        box(0,0,w,h,face,2) + line(`M0 9 H${w} l9 -5 M1 1 H${w}`,side,1.4) +
        at(10,0,strap) + at(w-16,0,strap) +
        box(w/2-5,6,10,8,gold,1.6) + dot(w/2,10,1.4,ink) +
        path(`M0 0 h7 q0 6 -7 6Z M0 ${h} v-6 q7 0 7 6Z M${w} ${h} h-7 q0 -6 7 -6Z`,cream);
    };
    return lamp + fade(.45,path('M289 271 L368 262 L409 270 L402 284 L303 285Z',ink)) +
      at(298,247,trunk(91,34,p.wood,wine)) +
      group('translate(319 218) rotate(-2)',trunk(69,28,p.roof,petrol)) +
      path('M385 227 L397 233 L393 248 L381 245Z',cream,brass,1.2) +
      line('M385 232 Q380 215 374 221',gold,1.6) + dot(387,233,1.5,brass) +
      path('M389 236 L392 240 L388 243 L385 239Z',red);
  }

  function lobby(p) {
    const shell = 'M109 250 V98 Q124 41 194 24 L209 20 L220 7 L231 20 L246 24 Q316 41 331 98 V250Z';
    const dome = 'M105 105 Q121 40 220 19 Q319 40 335 105Z';
    return cut(shell,navy) + path(dome,p.roof,ink,2) +
      pair(path('M108 103 Q123 48 198 26 Q146 49 139 103Z',petrol) +
        line('M106 102 Q127 37 212 22 M125 96 Q139 44 206 25 M144 90 Q156 43 214 23',jade,2)) +
      path('M194 26 L208 17 L216 16 L220 5 L224 16 L232 17 L246 26Z',p.gilt,brass,1.4) +
      dot(220,7,3.5,gold,cream,1) + line('M200 25 H240',cream,1.2) +
      moonWindow(p) + box(126,210,188,33,petrol) +
      line('M130 208 H310 M130 212 H310 M132 239 H308',gold,1.8) +
      times(9, i=>at(148+18*i,225,path('M0 -9 L7 0 L0 9 L-7 0Z',teal))) +
      pair(hotelWing(p) + curtains(p)) +
      platform('#528382') + tiles('#e8c996') +
      path('M173 243 H267 L311 288 H129Z', wine) +
      path('M177 243 H263 L304 288 H136Z',red,gold,2) +
      pair(line('M183 244 L146 288',cream,1.5)) +
      path('M220 244 H256 L290 287 H220Z','#b64334') +
      path('M136 288 H304 L296 300 H144Z',wine) +
      line('M143 290 H297 M147 297 H293',gold,1.5) +
      reception(p) + luggage(p);
  }

  function folio(p) {
    const cover = 'M96 27 Q169 6 220 39 Q271 6 344 27 L332 71 Q269 52 230 75 L210 75 Q171 52 108 71Z';
    const leaf = 'M105 13 Q168 -2 220 38 V66 Q165 34 113 57Z';
    return cut(cover,wine) + pair(
      path('M100 29 Q169 9 220 41 V68 Q169 40 110 65Z',red) +
      path('M103 24 Q170 3 220 39 V68 Q167 39 111 62Z',gold,brass,1.3) +
      line('M108 44 Q169 25 218 56 M110 58 Q164 36 220 66',cream,1.8) +
      path(leaf,p.gilt,brass,2.4) +
      path('M106 14 Q164 1 220 38 L220 59 Q177 21 112 45Z',ivory) +
      path('M105 13 L123 10 L112 32Z',gold) +
      path('M123 10 L127 28 L112 32Z',cream,brass,1) +
      line('M133 19 Q173 16 210 38 M116 48 Q156 34 194 48 M114 52 Q161 33 215 61',brass,1.1) +
      path('M155 30 Q165 31 167 23 Q167 31 179 34 Q167 32 166 41 Q165 33 155 30',gold) +
      path('M198 25 Q212 31 220 38 V66 L214 61Z','#c97c3b')) +
      path('M209 58 H231 L237 91 L220 81 L203 91Z',red,ink,1.7) +
      path('M220 58 H231 L237 91 L220 81Z',wine) +
      dot(220,57,15,petrol,gold,2.4) + dot(220,57,11,navy,jade,1) +
      path('M220 43 L223 54 L232 57 L223 60 L220 71 L217 60 L208 57 L217 54Z',cream) +
      path('M220 43 V57 L223 54Z M220 57 V71 L217 60Z M208 57 H220 L217 54Z M220 57 H232 L223 60Z',gold);
  }

  function libraryBay(p, side) {
    const covers = [red,'#d39049',teal,blue,'#86343c',jade,'#a55637','#507880',gold];
    function shelf(row) {
      let x = 33;
      const books = [10,8,11,8,12,10,7,10].map((w,i) => {
        const n = 7*side + 4*row + i;
        const h = [28,23,26,21,30,26,24,29,25][(n*5+row)%9];
        const spine = covers[(n*5+row+side)%9];
        const details = n%3 === 0 ?
          path(`M${w/2} 7 l3 5 -3 5 -3 -5Z`,gold) :
          box(2,5,w-4,n%2 ? 3 : 7,n%2 ? ink : cream, .6);
        const book = at(x,-h,box(0,0,w,h,spine,1) +
          fade(.24,path(`M0 0 h2 v${h} H0Z M${w-2} 0 h2 v${h} h-2Z`,ink)) +
          line(`M1 2 H${w-1} M1 ${h-3} H${w-1}`,n%2 ? cream : gold,1.1) + details);
        x += w+1;
        return book;
      }).join('');
      return at(0,107+row*36,books +
        path('M25 0 H122 L134 -6 V1 L122 6 H25Z',brass,ink,1.2) +
        line('M26 0 H122 L133 -6',cream,1.4) +
        line('M30 4 H118',gold,1.1));
    }
    return cut('M17 237 V80 L27 71 V55 L40 54 V40 L86 32 L105 48 L130 53 L140 67 V229Z',ink) +
      path('M121 71 L140 62 V228 L121 237Z',petrol) +
      path('M27 67 L29 56 L95 43 L129 50 V67Z',red,ink,2) +
      path('M30 59 L96 48 L120 54 L117 64 H30Z',cream) +
      path('M38 43 L89 33 L119 48 L119 54 L38 54Z',teal,ink,2) +
      path('M41 44 H107 L116 51 H41Z',gold) +
      path('M40 43 H67 L62 54 H40Z',petrol) +
      line('M46 44 V52 M51 44 V52 M69 47 H108 M33 61 H109',brass,1.4) +
      path('M70 54 H83 L79 79 L74 74 L68 79Z',red,wine,1) +
      box(19,72,103,156,ink) + times(4,shelf) +
      box(17,74,14,157,p.wood) + box(117,72,10,157,p.wood) +
      line('M19 77 V228 M28 77 V228 M119 74 V226 M125 74 V226',gold,1.6) +
      path('M12 66 H121 L139 55 L144 64 L126 76 H19Z',p.wood,ink,2) +
      path('M12 66 H121 L139 55 L141 60 L123 70 H14Z',p.gilt) +
      path('M14 78 H33 L29 89 H19Z M113 78 H130 L126 89 H118Z',p.gilt,ink,1) +
      times(3,i=>at(24,103+36*i,path('M0 -7 L4 0 L0 7 L-4 0Z',gold))) +
      path('M16 211 H32 L35 225 H13Z M114 211 H130 L132 225 H112Z',p.gilt,ink,1.2);
  }

  function tallShip(p) {
    // Yards, standing rigging, two courses of sails and a folded jib.
    const rig = line('M204 85 V182 M246 105 V181 M155 173 L204 90 L246 110 L295 165 M173 175 L204 107 L234 176 L247 114 L272 175 M157 174 L181 135 L221 174',ink,1.35) +
      line('M204 85 V180 M246 104 V181 M148 167 L168 178 M268 178 L302 161',brass,2.8) +
      path('M203 85 Q189 77 176 85 L186 88 L177 95 Q193 88 203 94Z',red,wine,1.2) +
      path('M245 104 L225 99 L233 108 L245 110Z',coral,wine,1) +
      dot(204,84,2.8,gold) + dot(246,103,2.4,gold);
    function sail(x,y,w,h,shade) {
      return group(`translate(${x} ${y}) scale(${w/50} ${h/32})`,
        path('M7 3 L49 0 Q38 15 46 30 Q20 26 0 32 Q13 20 7 3Z',shade,ink,1.4) +
        path('M7 3 Q19 18 0 32 Q25 23 46 30 Q16 22 17 2Z',shade===red ? wine : '#d5904c') +
        line('M30 3 Q23 14 29 24 M2 3 L52 0',brass,1.4) +
        line('M4 3 L51 0',gold,1.1));
    }
    return rig +
      path('M252 113 Q267 142 293 162 L264 161 Q259 130 252 113Z',cream,ink,1.2) +
      path('M263 130 Q273 144 293 162 L278 160Z',red) +
      sail(175,102,49,29,p.light) + sail(164,135,63,36,ivory) +
      sail(229,115,37,23,ivory) + sail(224,140,45,29,red) +
      path('M202 140 L204 149 L213 152 L204 154 L202 163 L199 154 L190 152 L199 149Z',red) +
      path('M147 167 L169 170 L174 176 L246 175 L284 166 L270 187 Q265 195 246 196 H177 L158 185Z',ink,gold,1.5) +
      path('M155 173 L169 176 L174 181 L251 180 L278 172 L271 182 L257 191 H181 L164 184Z',p.wood) +
      line('M166 182 L180 187 H252 L271 182',gold,1.5) +
      times(7,i=>dot(185+i*10,183,1.9,cream)) +
      path('M160 177 H179 L183 185 H168Z M249 176 L278 170 L267 177 L251 183Z',gold) +
      line('M267 179 Q277 176 281 166',cream,1.4);
  }

  function lantern(p,x,top,y,size) {
    return line(`M${x} ${top} V${y}`,ink,2.6) +
      line(`M${x-0.5} ${top} V${y}`,gold,1) +
      at(x,y,fade(.09,dot(0,0,26,cream)) +
        dot(0,-17,4,'none',gold,1.8) +
        path('M-12 -9 L0 -17 L12 -9 L8 11 L0 18 L-8 11Z',ink,gold,1.4) +
        path('M-9 -7 H9 L6 9 H-6Z',p.light) +
        path('M-4 -7 H3 L2 9 H-2Z',ivory) +
        line('M-4 -7 L-3 9 M4 -7 L3 9 M-10 -10 H10 M-6 12 H6',brass,1.5) +
        dot(0,18,2.5,gold), size);
  }

  function fittings(p) {
    const ladder = group('translate(98 83) skewX(-17)',
      times(10,i=>at(0,i*16,box(0,0,25,5,ink,1.5) + box(0,0,25,3,gold,1.5))) +
      [0,25].map(x=>box(x-3,-7,7,160,ink,3) + box(x-2,-7,4.2,158,p.gilt,2) +
        line(`M${x-1} -5 v150`,cream,1)).join(''));
    const ring = at(367,165,
      dot(0,3,33,'none',ink,3) + dot(0,0,33,'none',gold,2) +
      dot(0,3,24,'none',ink,16) + dot(0,0,24,'none',cream,12) +
      times(4,i=>group(`rotate(${i*90+21})`,
        path('M-10 -29 Q0 -32 10 -29 L5 -17 Q0 -19 -5 -17Z',red,wine,1) +
        line('M0 -34 V-29',gold,2.5))) +
      line('M-14 -24 Q-24 -20 -27 -9 M14 24 Q24 20 27 9',ivory,1.8));
    return ladder + line('M352 135 L367 113 L382 135',brass,3.8) +
      line('M352 135 L367 113 L382 135',cream,1.4) + dot(367,113,3,gold,ink) + ring +
      lantern(p,147,51,110,.75) + lantern(p,293,51,96,.68);
  }

  function paperBoat(x,y,size,body,shadow) {
    return at(x,y,path('M-57 8 L-14 3 L45 7 L31 13 L-27 14Z',petrol) +
      path('M-54 -19 L-15 -15 L0 -39 L16 -14 L54 -24 L29 6 L-33 10Z',body,ink,2) +
      path('M-54 -19 L-15 -15 L0 -39 L16 -14 L54 -24 L0 -1Z',shadow) +
      path('M-19 -9 L0 -39 L21 -11 L0 -1Z',ivory) +
      path('M0 -39 L0 -1 L21 -11Z',gold) +
      path('M-54 -19 L0 -1 L29 6 L-33 10Z',body) +
      path('M-33 10 L54 -24 L29 6Z',shadow) +
      line('M-54 -19 L0 -1 L54 -24 M-33 10 L0 -1',ivory,1.4),size);
  }

  function flood(p) {
    const curl = path('M12 249 Q11 213 31 200 C42 194 59 201 57 214 C49 206 37 212 43 219 Q58 237 86 228 L72 256Z',teal,ink,2) +
      path('M12 241 Q16 205 35 199 Q55 195 57 214 Q51 206 43 211 Q34 219 52 226 Q26 221 37 206 Q23 209 12 241',mint) +
      path('M14 234 Q16 214 27 204 Q36 193 49 201 Q40 197 37 207 Q29 200 27 214 Q22 211 14 234',ivory) +
      line('M23 232 Q24 222 29 217 M31 228 Q49 239 66 233',jade,2) +
      dot(19,204,2.4,cream) + dot(48,193,2,mint) + dot(59,201,1.5,cream);
    const front = 'M9 273 Q32 263 49 268 Q74 280 101 271 T158 273 Q183 279 220 278 Q267 279 309 270 T368 272 Q403 284 430 264 L431 288 H9Z';
    return platform(p.sea) +
      path('M116 195 Q144 185 177 195 T238 193 T301 189 L327 192 V246 H116Z',teal,mint,1.5) +
      path('M86 218 Q128 197 166 205 T229 204 T292 203 T347 215 V245 H86Z',petrol,jade,2.4) +
      line('M183 198 H210 M220 200 H250 M236 196 H267 M267 206 H288 M152 209 H180',gold,1.8) +
      pair(curl) +
      path('M12 241 C44 222 65 241 88 226 S131 211 156 219 Q188 230 219 224 Q247 218 280 223 Q308 228 345 221 Q375 215 389 226 L428 231 L430 286 H10Z',p.sea,ink,2) +
      line('M14 240 C44 222 65 241 88 226 S131 211 156 219 Q188 230 219 224 M281 223 Q308 228 345 221 Q372 216 395 229',mint,2.3) +
      line('M96 232 Q122 218 146 226 M161 233 L198 233 M286 236 Q309 238 321 232 M357 230 L379 231',jade,2.7) +
      group('rotate(-4 100 252)',paperBoat(100,253,1.05,cream,coral)) +
      group('rotate(8 352 251)',paperBoat(352,253,.82,red,wine)) +
      path(front,petrol,ink,1.2) +
      line('M9 273 Q32 263 49 268 Q74 280 101 271 T158 273 Q183 279 220 278 Q267 279 309 270 T368 272 Q403 284 430 264',jade,2.6) +
      line('M20 277 L40 275 M41 260 Q66 267 87 263 M112 266 Q134 260 155 263 M292 267 L319 263 M351 272 Q371 270 389 274 M389 259 Q405 260 417 254',mint,2) +
      line('M61 280 H83 M110 278 H132 M144 252 H161 M290 249 H303 M318 279 H335 M345 264 H363 M401 282 H420',gold,1.8) +
      stars([[24,250,3.8],[62,229,4],[147,235,3.5],[124,280,2],[305,234,3.6],[401,243,4.5],[384,279,3]]);
  }

  function stacks(p) {
    const shell = 'M22 257 V92 L54 76 V54 H112 V27 Q170 12 220 39 Q270 12 328 27 V54 H386 V76 L418 92 V257Z';
    const arch = 'M113 234 V153 A107 107 0 0 1 327 153 V234Z';
    return cut(shell,navy) + path(arch,p.sky,brass,6) +
      line('M121 224 V153 A99 99 0 0 1 319 153 V224',gold,2.3) +
      fade(.11,dot(246,117,49,cream)) + dot(246,117,38,p.light,ivory,2) +
      path('M246 80 A37 37 0 0 1 246 154Z',cream) +
      stars([[186,77,1],[163,92,4],[178,104,1],[158,127,1],[170,119,3],[197,98,1],
        [221,93,2.3],[273,87,1],[287,100,3],[291,121,1.3],[305,146,3.8]]) +
      fade(.45,path('M138 137 Q147 133 156 134 Q164 123 172 134 L192 139 H138Z M251 126 L271 123 Q283 115 289 121 Q300 115 305 125Z',mint)) +
      path('M122 171 L143 151 L173 173 L195 166 L235 179 L280 159 L300 163 L319 148 V237 H122Z',petrol) +
      path('M123 186 Q177 179 220 186 T318 180 V244 H123Z',p.sea) +
      tallShip(p) +
      libraryBay(p,0) + group('translate(440 0) scale(-1 1)',libraryBay(p,1)) +
      fittings(p) + folio(p) + flood(p);
  }

  function conservatory(p) {
    const shell = 'M17 250 V129 L56 88 L100 82 Q136 33 198 25 L220 10 L242 25 Q304 33 340 82 L384 88 L423 129 V250Z';
    const wing = 'M15 131 L51 85 L111 73 L119 83 L115 238 H15Z';
    const rib = 'M104 236 V105 Q123 49 201 28 M135 230 V105 Q147 49 207 28 M171 228 V105 Q177 50 213 28 M220 26 V90';
    const eave = 'M98 103 Q220 83 342 103 L339 111 Q220 91 101 111Z';
    return cut(shell,p.glass) +
      pair(path(wing,p.roof,ink,2.4) +
        path('M17 127 L51 85 L110 74 L71 126Z',jade) +
        path('M25 121 L51 87 L65 85 L41 121Z M70 89 L79 85 L59 117 L54 117Z',mint) +
        line('M15 130 L51 85 L110 73 M42 128 L73 82 M74 126 L97 76 M16 130 L105 116',ink,5.5) +
        line('M15 128 L51 84 L110 72 M42 126 L73 81 M74 124 L97 75 M16 128 L105 114',gold,1.8) +
        path('M42 86 L51 62 L60 83 L52 88Z',p.gilt,ink,1.5) + dot(51,63,3.8,cream,brass,1)) +
      path('M102 233 V102 Q132 26 220 24 Q308 26 338 102 V233Z',p.glass,ink,4) +
      pair(path('M104 105 Q129 40 200 29 Q152 52 136 101Z',teal) +
        path('M173 94 Q176 51 214 27 Q188 69 190 95Z',teal) +
        fade(.48,path('M122 95 Q143 52 184 40 Q160 52 137 92Z M148 91 Q159 56 194 40 Q177 56 159 88Z M195 67 L205 45 L199 66Z',mint)) +
        line('M121 71 Q155 57 220 57 M106 93 Q154 78 220 78',petrol,4) +
        line('M121 70 Q155 56 220 56 M106 92 Q154 77 220 77',jade,1.4) +
        line(rib,ink,6) + line(rib,jade,2.4) +
        line('M102 105 Q124 41 201 27 M133 102 Q147 47 209 27 M169 100 Q177 45 213 27',gold,1.7)) +
      path(eave,petrol,ink,3.5) + line('M100 103 Q220 83 340 103 M102 110 Q220 90 338 110',gold,2.1) +
      pair(path('M97 110 L103 78 L111 108Z',p.gilt,ink,1.4) +
        dot(103,79,3.6,gold,cream,1) + dot(138,102,4.5,gold,ink,1.4)) +
      path('M189 32 L197 23 L210 19 L220 4 L230 19 L243 23 L251 32 Q220 25 189 32Z',p.gilt,ink,1.6) +
      path('M220 4 L220 27 L207 28Z',cream) + dot(220,7,3.8,gold,cream,1) +
      line('M199 25 Q220 20 241 25',brass,1.6) +
      path('M160 246 V170 A60 60 0 0 1 280 170 V246Z',p.sky,ink,7) +
      line('M158 235 V170 A62 62 0 0 1 282 170 V235',gold,2) +
      line('M166 233 V170 A54 54 0 0 1 274 170 V233',jade,2) +
      stars([[151,74,2.2],[183,83,1.2],[192,61,3.5],[208,46,1.3],[238,67,3],[259,86,1.3],
        [285,72,2.8],[189,132,2],[236,138,4.5],[218,151,1],[183,167,3.4],[263,158,1.3],[200,158,1]]) +
      path('M163 190 L181 175 L212 189 L233 179 L251 186 L277 168 V242 H163Z',teal) +
      path('M163 191 Q191 183 211 192 T277 184 V244 H163Z',petrol) +
      pair(path('M144 241 V186 Q151 180 157 186 Q155 158 166 145 Q176 157 172 183 Q185 168 190 190 Q194 177 200 178 Q208 182 207 201 L211 242Z',ink) +
        path('M156 237 L165 163 L175 225 L183 192 L195 214 L198 192 L204 240Z',petrol)) +
      path('M210 197 Q237 194 235 207 Q208 222 262 244 H178 Q173 225 214 212 Q243 201 210 197',jade) +
      path('M164 239 Q199 208 220 217 L220 243 H164Z M220 243 L220 217 Q241 208 276 239 V243Z',teal) +
      pair(line('M140 230 V118 L176 146 M142 123 L160 113 L181 132',jade,2)) +
      lantern(p,159,96,132,.88) + lantern(p,281,96,127,.88);
  }

  function moth(p) {
    // Two cut wings, each folded from a single piece of marbled gilt paper.
    const upper = 'M219 110 Q198 75 177 80 Q175 99 191 110 Q201 116 219 113Z';
    return fade(.09,dot(220,108,43,cream)+dot(220,108,36,cream)) +
      pair(path('M218 111 Q190 100 191 117 Q193 129 205 125 L200 140 Q216 129 218 111',p.gilt,ink,2) +
        path('M213 111 Q196 111 195 119 Q203 129 213 111',coral) +
        path(upper,p.light,ink,2.4) +
        path('M178 81 Q195 80 218 110 Q194 91 185 90 Q183 103 199 111 Q179 104 178 81',ivory) +
        path('M188 91 Q201 94 215 110 Q194 110 188 91Z',coral) +
        dot(195,99,4.7,petrol,cream,1.3) + dot(196,98,1.6,ivory) +
        line('M220 106 Q216 91 208 93',ink,2.2) + dot(208,93,1.6,cream)) +
      path('M220 101 Q228 108 220 125 Q212 108 220 101',gold,ink,2) +
      line('M220 107 V118',ivory,1.4);
  }

  function leaf(x,y,angle,size,tone) {
    const colors = [[petrol,teal],[teal,jade],['#447f5b','#94b664'],['#4c956f',mint],[navy,petrol]][tone];
    return group(`translate(${x} ${y}) rotate(${angle}) scale(${size})`,
      path('M0 0 Q11 -18 33 -3 Q15 14 0 0',colors[0],ink,1) +
      path('M0 0 Q11 -18 33 -3 Q19 -5 0 0',colors[1]));
  }

  function blossom(x,y,scale) {
    return at(x,y,path('M0 -3 C-8 -13 8 -13 4 -3 C14 -7 13 5 4 3 C12 11 0 14 0 5 C-5 15 -14 5 -5 2 C-16 0 -7 -9 0 -3',ivory,petrol,1.3) +
      dot(0,1,3,gold), scale);
  }

  function orange(p,x,y,r) {
    return at(x,y,dot(1,2,14,ink) + dot(0,0,13,p.fruit,brass,1.1) +
      path('M-10 8 Q4 13 10 -7 Q16 4 6 11 Q-3 16 -10 8',red) +
      path('M-11 -1 Q-10 -10 -3 -10 Q-6 -4 -11 -1',ivory) +
      dot(-6,-1,1.2,cream) + dot(2,7,1,gold) + dot(6,4,.9,gold) +
      line('M-1 -11 Q1 -15 -3 -20',brass,2.1) +
      path('M-2 -12 Q4 -22 15 -17 Q9 -10 -2 -12',jade,petrol,1.1),r/13);
  }

  function citrus(p,side) {
    const crown = 'M42 191 Q18 193 22 169 Q8 164 12 142 Q14 129 28 125 Q12 108 34 98 Q34 82 55 88 Q64 69 84 81 Q111 60 124 89 Q148 83 143 107 Q152 118 140 132 C161 136 171 162 150 178 Q147 201 120 196 L104 184 Q85 195 73 183 Q56 200 42 191Z';
    const fruits = side ?
      [[42,121,13],[71,97,11],[110,105,14],[80,140,15],[128,149,10],[45,167,11],[113,178,15]] :
      [[38,146,12],[66,111,15],[105,96,11],[120,130,14],[76,154,14],[139,164,11],[54,181,9]];
    const leaves = [[25,141,-130,.8,1],[25,133,-75,1,2],[50,99,-98,.84,3],
      [75,88,-156,.74,2],[92,93,-75,.94,1],[117,91,-33,1.03,2],[136,115,-43,.78,3],
      [46,151,-163,1.06,2],[52,128,-110,.82,1],[55,119,145,.95,2],[61,139,-41,1.03,3],
      [79,118,-66,.82,0],[94,118,-20,1,2],[106,136,-101,.87,1],[137,137,19,.98,2],
      [141,146,57,1.05,1],[96,154,-24,.72,3],[87,162,-88,.9,2],[44,171,166,.9,1],
      [67,174,152,.87,2],[72,177,70,.83,1],[111,173,27,1.02,2],[120,182,64,.85,1],
      [98,180,-39,1.06,1],[41,164,-32,.96,1],[75,100,25,.86,2],[128,119,-14,.69,1]];
    const trunk = path('M78 219 Q93 201 79 174 L42 137 Q57 143 79 160 L77 119 L86 140 L91 165 Q114 142 122 122 Q117 156 99 174 Q92 190 96 205 Q106 186 130 175 Q114 184 104 212 L107 219Z', '#8e4a32',ink,2.4) +
      path('M83 219 Q98 201 83 172 L61 151 L88 169 L86 147 L93 178 L89 185 L96 215 L104 198 L101 219Z',brass) +
      line('M84 218 Q96 206 88 188 M97 169 L113 151 M96 216 L105 197',gold,1.4);
    return cut(crown,petrol) +
      path('M25 168 Q6 144 36 130 Q28 110 56 119 Q43 93 73 91 Q88 79 103 103 Q135 90 134 125 L119 157 Q63 145 25 168Z',teal) +
      path('M27 169 Q34 151 59 154 Q54 133 80 128 Q107 115 108 142 Q156 125 151 170 L129 185 L93 171 L51 187Z',petrol) +
      trunk + leaves.map(args=>leaf(...args)).join('') +
      fruits.map(args=>orange(p,...args)).join('') +
      (side ? blossom(50,93,.7) + blossom(96,123,.62) + blossom(136,174,.77) + blossom(69,174,.66) :
        blossom(32,112,.7) + blossom(83,126,.66) + blossom(109,167,.8) + blossom(128,101,.62));
  }

  function planter(p) {
    const bowl = 'M44 221 H141 L132 245 Q126 256 106 263 L111 268 H119 L122 276 H63 L66 268 H75 L80 263 Q60 256 54 245Z';
    return fade(.45,path('M30 273 Q79 265 136 269 L165 280 L136 285 H60Z',ink)) +
      path(bowl,p.wood,ink,2.5) +
      path('M54 231 H69 Q74 254 87 263 Q65 257 59 243Z',coral) +
      path('M115 230 L135 226 Q129 253 104 263Z',wine) +
      path('M75 265 H109 L116 271 H68Z',p.gilt,ink,1) +
      line('M65 274 H120 M75 262 H109',gold,2.1) +
      path('M53 234 H133 L127 246 H58Z',petrol,ink,1.6) +
      times(6,i=>at(63+12*i,240,path('M-5 0 L0 -4 L5 0 L0 4Z',i%2 ? gold : cream))) +
      path('M42 219 Q52 211 93 211 Q133 211 144 219 L141 229 H45Z',p.gilt,ink,2) +
      path('M48 219 Q64 210 136 217 Q121 224 48 219',ink) +
      line('M46 224 H140 M59 249 H126',gold,2) +
      leaf(80,219,-131,1.05,2) + leaf(78,219,-164,.81,1) +
      leaf(104,218,-32,1.1,3) + leaf(109,220,-1,.88,2) + blossom(116,213,.65);
  }

  function borderGarden() {
    return path('M10 286 Q13 255 36 260 Q49 243 62 270 L91 288Z',petrol,ink,1.6) +
      leaf(39,285,-118,1.6,1) + leaf(46,285,-92,1.1,2) + leaf(44,287,-57,1.2,1) +
      leaf(37,285,-142,1.16,3) + leaf(46,287,-20,1.1,2) +
      leaf(130,286,-122,.77,2) + leaf(130,286,-79,1,1) + leaf(130,286,-34,1.2,3) +
      leaf(130,286,-6,.92,1) + blossom(29,275,.82) + blossom(47,280,.6) + blossom(141,272,.72);
  }

  function orchard(p) {
    return conservatory(p) + moth(p) +
      platform('#365e61') + tiles('#527c71') +
      path('M190 243 H250 L307 287 H133Z','#9f8558',gold,2) +
      path('M194 243 H246 L296 287 H144Z','#ddbb89') +
      path('M220 243 H246 L296 287 H220Z','#cfa778') +
      line('M186 253 H254 M165 271 H275',brass,1.5) +
      pair(planter(p)) + citrus(p,0) +
      group('translate(440 0) scale(-1 1)',citrus(p,1)) +
      pair(borderGarden()) +
      stars([[24,217,5],[42,200,1.3],[123,68,4],[153,205,5],[171,188,1.2],
        [282,183,3.8],[306,211,1.3],[321,66,2.8],[413,205,5.5],[395,215,1.4]]);
  }

  window.HotelPaper = function (room, uid) {
    const {defs, paints} = paper(uid);
    const scene = [lobby, stacks, orchard][room] || lobby;
    return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 440 330" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">' +
      '<defs>' + defs + '</defs>' + scene(paints) + '</svg>';
  };
})();

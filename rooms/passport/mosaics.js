/* Each spread is one continuous print. Unopened envelopes sit above the ink. */
(() => {
  const cream = '#fff0c9', gold = '#ffbf45', coral = '#ef5738', ink = '#102d39';
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const box = (x, y, w, h, fill, r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const shape = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  const line = (d, stroke, width = 2) =>
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
  const place = (x, y, scale, art) => group(`translate(${x} ${y}) scale(${scale})`, art);
  const star = (x, y, r, fill = cream) =>
    place(x, y, r / 10, shape('M0-12 2-2 9 0 2 2 0 12-2 2-9 0-2-2Z', fill));
  const stars = n => repeat(n, i => {
    const x = (97 * i + 19 * i * i + 27) % 481, y = (73 * i + 17) % 171;
    return i % 7 ? dot(x, y, i % 3 ? 1 : 1.6, cream) : star(x, y, 4 + i % 6);
  });
  const ripples = (y, fill) => repeat(36, i =>
    box((83 * i + 5) % 476, y + (19 * i) % (300 - y), 6 + i * 7 % 41, 2, fill, 1));

  function voyage() {
    const teal = '#0a7e89', mint = '#9bdfcb';
    const gull = line('M-16 0Q-6-3 0 5Q4-6 15-8', ink, 2.7);
    return box(0, 0, 480, 300, mint) +
      dot(364, 87, 67, coral) +
      shape('M0 49H152L116 43H78Q64 18 42 39Q27 31 16 43H0ZM309 92H480V75H435Q417 52 393 78H355Z', cream) +
      repeat(4, i => box(290, 109 + i * 9, 152, i + 1, mint)) +
      place(154, 39, 1.15, gull) + place(183, 62, .7, gull) + place(120, 74, .6, gull) +
      shape('M0 150L47 124 110 147 154 139 240 163 340 145 367 152 441 113 480 126V199H0Z', '#489996') +
      box(0, 164, 480, 136, teal) + ripples(166, '#6bc2b4') +
      shape('M0 147L41 136 68 142 81 158 117 171H0Z', ink) +
      shape('M29 142L38 78H54L62 142Z', cream) +
      shape('M34 104H57L59 121H32Z', coral) +
      box(34, 65, 24, 15, ink) + box(39, 67, 14, 9, gold) +
      shape('M29 65L46 53 63 65Z', ink) + line('M46 55V47M31 80H61', ink, 3) +
      // The funnels, deck rails and bow all lean into the same diagonal.
      shape('M235 80Q214 48 179 78Q154 54 106 98Q145 81 177 89L231 97Z', '#fff0c9bf') +
      group('rotate(-6 246 173)',
        line('M139 163V93L203 153M139 99L99 168M340 148V51L401 150M340 63L265 127', ink, 2) +
        shape('M339 52L304 59 339 67ZM138 93L117 98 138 104Z', coral) +
        repeat(2, i => place(198 + i * 58, 84,
          1, shape('M0 51L-10 0H22L32 51Z', coral) + shape('M-10 0H22L24 12H-8Z', ink))) +
        shape('M115 174V151H155V133H187V121H320V135H353V151H381V177Z', cream) +
        box(180, 118, 148, 5, ink) + box(148, 133, 211, 4, teal) +
        repeat(13, i => box(163 + 14 * i, 141, 9, 7, ink, 1)) +
        repeat(5, i => box(132 + i * 40, 155, 32, 8, gold, 4)) +
        line('M342 160H421V143H357M372 143V155M389 143V154M406 143V151', ink, 1.6) +
        shape('M79 170Q316 182 444 143L389 224H153Q114 216 79 170Z', ink) +
        shape('M123 208L402 204 387 226H157Z', coral) +
        repeat(16, i => dot(133 + i * 17, 187 - Math.max(0, i - 9) ** 2 * .33, 3, cream)) +
        line('M371 170L406 163', gold, 4)) +
      shape('M0 210Q49 240 103 220T209 225T317 215T427 202L480 183V300H0Z', '#154859') +
      shape('M0 232Q50 262 121 239T260 247T403 230T510 228V300H0Z', '#0d9293') +
      ripples(247, '#88d5bb') +
      line('M-9 214Q48 240 103 220T209 225T317 215T427 202L483 182', cream, 5) +
      shape('M0 280Q63 243 133 278T286 269Q322 252 369 273T480 258V300H0Z', ink) +
      line('M2 280Q39 258 72 264M285 269Q321 254 352 267M403 282Q448 282 474 264', mint, 3);
  }

  function metropolis() {
    const night = '#161d40', violet = '#523860', rose = '#da4f68', blue = '#2c7187';
    const tower = (x, y, cols, rows, color, light) =>
      place(x, y, 1, box(0, 0, cols * 10 + 7, 238 - y, color) +
        repeat(rows, row => repeat(cols, col =>
          (row * 7 + col * 3 + x) % 5 < 2 ? '' : box(6 + col * 10, 8 + row * 12, 4, 7, light))));
    return box(0, 0, 480, 300, '#22335b') + stars(62) +
      dot(100, 79, 53, gold) + dot(100, 79, 47, cream) +
      shape('M0 97H172L125 91H54L0 82ZM41 116H186L150 110H81Z', '#d97573') +
      shape('M190 180L344 0H373L208 180ZM405 172L454 0H464L426 177Z', '#fff0c91c') +
      repeat(21, i => box(i * 24 - 8, 92 + i * 31 % 65, 26, 150, violet)) +
      tower(-8, 79, 5, 10, night, rose) + tower(52, 126, 4, 6, blue, cream) +
      tower(120, 74, 5, 10, '#34264d', gold) + box(133, 63, 31, 12, '#34264d') +
      line('M149 65V42', rose, 2) + dot(149, 42, 3, cream) +
      tower(169, 114, 5, 7, blue, '#76d3ce') +
      // Stepped crown and illuminated ribs of the central skyscraper.
      shape('M217 210V91H232V65H244V47L258 22 272 47V65H284V91H299V210Z', night) +
      line('M258 26V6M248 64V49L258 29 268 49V64M237 89V70H279V89', gold, 2) +
      dot(258, 7, 3, coral) +
      repeat(7, i => box(226 + i * 10, 98 - (3 - Math.abs(3 - i)) * 12, 4, 105, i % 2 ? rose : gold)) +
      tower(295, 100, 5, 9, '#4b3160', cream) +
      tower(349, 61, 6, 12, night, '#65cac6') + box(357, 52, 50, 9, night) +
      line('M367 57V24M394 57V39', night, 3) + dot(367, 24, 3, rose) +
      tower(403, 127, 3, 5, blue, cream) + tower(444, 84, 4, 10, night, gold) +
      box(0, 203, 480, 97, '#15526c') +
      repeat(12, i => repeat(5, j => box(i * 43 - 13 + (j * 7 % 13), 219 + j * 16,
        30 - j * 4, 7 - j, [rose, gold, '#6ed0be'][i % 3]))) +
      ripples(233, '#162c50') +
      shape('M0 198H480V279H462Q454 223 392 223T322 279H302Q295 223 233 223T163 279H143Q137 223 73 223T3 279H0Z', night) +
      repeat(3, i => place(3 + 159.5 * i, 278, 1, line('M0 0Q8-55 70-55T140 0', rose, 3))) +
      box(0, 201, 480, 4, gold) +
      repeat(3, i => place(37 + 117 * i, 164, 1,
        box(7, 27, 98, 9, night, 4) + box(0, 0, 114, 31, coral, 6) +
        box(0, 4, 114, 17, cream) + repeat(7, j => box(6 + j * 15, 6, 11, 13, j % 3 ? gold : night, 2)) +
        box(4, 23, 106, 2, cream))) +
      shape('M384 182L480 157V193L384 186Z', '#ffe29070') + dot(384, 184, 4, cream) +
      line('M0 274L480 293M0 281L480 300', night, 4) +
      repeat(13, i => box(i * 40, 273 + i * 1.6, 5, 28, night)) +
      repeat(2, i => place(19 + 437 * i, 134, 1, line('M0 0V166', night, 6) +
        dot(0, 0, 14, night) + dot(0, 0, 10, gold) + dot(0, 0, 6, cream)));
  }

  function observatory() {
    const night = '#161c41', lilac = '#9b8ec9', blue = '#41649c', aqua = '#70c8c0';
    const fir = shape('M0-63L-12-34H-6L-18-15H-11L-22 0H22L11-15H18L6-34H12Z', night);
    return box(0, 0, 480, 300, night) +
      shape('M-25 151Q172-36 509 21Q231 15-25 199Z', '#303367') +
      stars(100) +
      line('M-7 130Q67-7 327 0M236 166Q430 117 493 34', '#6c71a4', 1.3) +
      dot(443, 87, 6, gold) + star(421, 45, 11) + star(182, 36, 9, gold) +
      group('translate(89 78) rotate(-23)',
        '<ellipse rx="79" ry="15" fill="none" stroke="#ffbf45" stroke-width="6"/>' +
        dot(0, 0, 41, coral) +
        shape('M-39-12A41 41 0 0 1 39-12Z', '#ff9960') +
        shape('M-39 13H39A41 41 0 0 1-39 13Z', '#bd4154') +
        line('M-77 3Q-52 28 72 7', gold, 6) + line('M-26-23H25', cream, 3)) +
      shape('M0 184L61 138 94 163 162 106 233 171 311 137 357 168 416 113 480 156V300H0Z', lilac) +
      shape('M0 184L61 138 42 167 72 160 94 163 162 106 138 154 173 140 233 171 307 138 357 168 416 113 404 148 440 142 480 156V300H0Z', blue) +
      shape('M0 161L112 207 181 174 255 196 362 157 415 185 480 157V300H0Z', '#273360') +
      // Brass telescope and the open shutter of the dome.
      shape('M155 168A94 94 0 0 1 343 168Z', aqua) +
      shape('M155 168A94 94 0 0 1 249 74Q196 91 196 168Z', cream) +
      shape('M249 74Q315 82 321 168H275Q275 95 249 74Z', night) +
      line('M222 165Q222 91 249 74M156 150H267', blue, 2) +
      shape('M280 165L286 126H293L309 165Z', blue) +
      group('translate(289 124) rotate(-40)',
        box(0, -13, 118, 26, gold) + box(0, 3, 118, 10, coral) +
        box(36, -19, 60, 38, cream) + box(36, 6, 60, 13, aqua) +
        box(102, -19, 15, 38, blue) + box(117, -22, 7, 44, gold) +
        box(125, -17, 4, 34, aqua)) +
      dot(289, 124, 13, blue) + dot(289, 124, 9, gold) + dot(289, 124, 4, night) +
      box(155, 169, 188, 65, cream) + box(266, 169, 77, 65, aqua) +
      box(147, 164, 204, 11, night) + box(147, 164, 204, 3, gold) +
      repeat(9, i => box(167 + 19 * i, 185, 11, 18, night, 5)) +
      box(235, 206, 26, 28, blue, 6) + box(240, 211, 16, 23, gold, 4) +
      shape('M0 247L110 225 160 215 210 231 345 224 393 245 480 207V300H0Z', '#387f89') +
      shape('M239 233L259 233 315 254 234 270 341 300H186L182 268 286 253Z', cream) +
      repeat(9, i => place(i * 57, 259 + i * 17 % 35, .63 + i * 7 % 11 / 15, fir)) +
      shape('M0 252L93 263 196 300H0ZM480 224L390 267 307 300H480Z', night) +
      place(30, 278, 1.9, fir) + place(92, 281, 1.4, fir) + place(458, 275, 1.95, fir);
  }

  function garden() {
    const green = '#15594e', leaf = '#559859', mint = '#a4d5ac', clay = '#ab4331';
    const sprig = (x, y, angle, scale, color) => group(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`,
      shape('M0 0Q-43-44 0-98Q40-54 0 0Z', color) + line('M0 0V-78M0-32L-13-50M0-44L12-60', green, 1.8));
    const flower = (x, y, size, color) => place(x, y, size,
      repeat(9, i => group(`rotate(${i * 40})`, shape('M0 0C-30-42 30-42 0 0Z', color))) +
      dot(0, 0, 12, green) + dot(0, 0, 8, gold) + dot(-2, -2, 3, cream));
    const pot = (x, y, scale) => place(x, y, scale,
      shape('M-42 0H42L31 64H-31Z', clay) + shape('M-42 0H12L10 64H-31Z', coral) +
      box(-47, -6, 94, 15, '#f58646', 2) + line('M-34 25H35M-32 31H34', gold, 3));
    return box(0, 0, 480, 300, mint) + dot(350, 60, 49, gold) +
      shape('M0 61H188L140 55H114Q91 32 68 51H0ZM291 78H480V61H422L392 71H324Z', cream) +
      shape('M0 134Q62 75 147 116T308 118Q411 69 480 108V230H0Z', '#7db678') +
      line('M3 99L231-10 481 95M124 221V79L234 22 357 79V219M0 99L124 79H357L480 95M234 22V-6M124 79L54 0M357 79L417 0M235 79V196M0 151H480', green, 5) +
      line('M131 76H348M131 78V154M242 80V145M361 76V132', cream, 2) +
      repeat(13, i => sprig(i * 42 - 12, 208, i * 37 % 80 - 40, .7 + i % 4 * .2, i % 2 ? green : leaf)) +
      box(0, 191, 480, 109, '#e2a565') +
      shape('M0 191H480V206H0ZM0 241L480 217V222L0 246Z', '#bf7049') +
      line('M0 266L480 233M0 296L480 255M90 191L3 300M345 191L403 300', clay, 2) +
      // Tall cut flowers in the left pot.
      line('M91 210Q134 95 76 48M77 209Q99 137 157 105M85 210Q72 157 26 119', green, 6) +
      sprig(94, 193, -36, 1.05, leaf) + sprig(100, 177, 52, .87, green) +
      sprig(86, 196, -71, .86, mint) + sprig(83, 188, 14, .8, '#86b83f') +
      flower(77, 52, 1.42, coral) + flower(157, 101, .97, cream) + flower(25, 115, .95, gold) +
      pot(87, 193, 1.15) +
      // An arched handle, ribbed body and flared rose on the watering can.
      line('M251 171C245 93 316 97 310 175M321 168C389 139 382 223 318 215', ink, 13) +
      line('M251 171C245 93 316 97 310 175M321 168C389 139 382 223 318 215', '#399da0', 6) +
      shape('M246 225L174 147 187 137 251 189Z', ink) +
      shape('M246 211L177 144 187 137 251 189Z', '#399da0') +
      shape('M181 151L165 148 188 123 192 141Z', gold) +
      line('M165 148L188 123', ink, 5) +
      box(227, 159, 107, 89, ink, 12) + box(227, 159, 81, 84, '#25878a', 9) +
      box(223, 157, 115, 10, mint, 4) + box(223, 236, 115, 8, green, 3) +
      repeat(4, i => box(238 + i * 16, 177, 4, 47, '#66bab1', 2)) +
      star(316, 181, 9) +
      sprig(418, 210, -30, 1.12, '#7db043') + sprig(416, 205, 43, 1.19, leaf) +
      sprig(420, 194, 11, 1.5, green) + sprig(421, 176, 70, .83, mint) +
      line('M414 205Q439 109 401 64M415 201Q385 158 365 103', green, 4) +
      flower(399, 58, 1.13, cream) + flower(363, 104, .84, coral) + flower(454, 133, .9, gold) +
      pot(422, 201, 1) +
      group('translate(253 275) rotate(-8)',
        box(-44, -3, 104, 7, ink) + box(15, -9, 73, 18, green, 9) + dot(76, 0, 4, gold) +
        shape('M-24-14Q-72-24-105 0Q-72 24-24 14Z', cream) + shape('M-24 0H-105Q-72 24-24 14Z', mint)) +
      sprig(485, 298, -76, 1.34, leaf) + sprig(462, 306, -38, .86, mint) + flower(449, 286, .89, coral) +
      sprig(-10, 308, 49, 1.18, green) + flower(38, 286, .72, cream);
  }

  function theater() {
    const plum = '#2c1836', red = '#b72536', wine = '#711e3b', black = '#17172d';
    const curtain =
      shape('M0 0H172Q144 105 60 158Q103 214 115 289H0Z', wine) +
      shape('M0 0H145Q116 111 49 151Q85 214 86 283H0Z', red) +
      shape('M12 0H45Q51 95 23 153Q16 225 33 288H0Q22 188 12 0ZM71 0H98Q100 71 42 152Q72 88 71 0Z', '#e64336') +
      shape('M50 0Q68 84 26 150Q50 209 58 286H42Q29 179 15 152Q50 97 50 0Z', wine) +
      line('M170 0Q142 106 60 158Q103 214 115 289M0 144Q32 163 63 148M0 152Q32 171 63 156', gold, 4) +
      line('M55 153L77 181V193', gold, 3) + dot(77, 190, 6, cream) +
      shape('M76 192L68 217H87L79 192Z', gold);
    const audience = (x, y, fill) => place(x, y, 1,
      dot(0, 0, 12, fill) + box(-22, 12, 44, 37, fill, 13));
    return box(0, 0, 480, 300, plum) +
      repeat(17, i => box(12 + i * 28, 0, 13, 226, i % 2 ? '#492043' : '#371d40')) +
      dot(240, 150, 94, wine) + dot(240, 150, 87, gold) + dot(240, 150, 81, '#e75640') +
      repeat(18, i => group(`rotate(${i * 20} 240 150)`,
        shape('M240 150L235 70H245Z', '#ffb541'))) +
      box(0, 218, 480, 82, '#a63b3b') +
      repeat(9, i => line(`M${120 + i * 30} 218L${i * 60} 276`, wine, 2)) +
      shape('M87 0L216 228H354L115 0ZM365 0L126 228H264L393 0Z', '#fff1be54') +
      '<ellipse cx="240" cy="224" rx="131" ry="15" fill="#ffcf61"/>' +
      '<ellipse cx="241" cy="225" rx="91" ry="7" fill="#cf6237"/>' +
      // Grand piano with a raised lid, gold casters and matching bench.
      shape('M161 159H224Q238 159 257 145Q273 135 315 139V175H161Z', black) +
      shape('M162 155L308 92Q320 87 315 99L166 159Z', black) +
      line('M168 151L310 91', cream, 2) + line('M275 111L267 147', black, 5) +
      box(153, 165, 165, 16, black, 3) + box(151, 165, 65, 9, cream) +
      repeat(10, i => box(156 + i * 6, 165, 3, 6, black)) +
      repeat(3, i => place([168, 219, 300][i], 178, 1,
        shape('M-7 0H7L3 41H-3Z', black) + dot(0, 42, 4, gold) + dot(0, 42, 2, plum))) +
      line('M241 181V203H255M244 206H254', black, 4) +
      box(115, 191, 42, 11, black, 4) + line('M122 198V220M150 198V220', black, 5) +
      star(314, 93, 10) + star(142, 126, 8) + star(350, 164, 6) +
      curtain + group('translate(480 0) scale(-1 1)', curtain) +
      repeat(3, i => place(160 * i, 0, 1,
        shape('M-15 0Q80 114 175 0Z', wine) + shape('M-15 0Q80 90 175 0Z', red) +
        line('M-15 0Q80 114 175 0', gold, 4) + line('M0 0Q80 76 160 0', coral, 5))) +
      line('M240 0V50', gold, 3) + dot(240, 49, 23, plum) + dot(240, 49, 20, gold) +
      dot(240, 49, 16, wine) + star(240, 49, 13) +
      box(0, 244, 480, 36, wine) + box(0, 244, 480, 4, gold) +
      repeat(21, i => dot(10 + i * 23, 255, 4, cream)) +
      repeat(13, i => audience(i * 40, 267 + i * 7 % 13, plum)) +
      repeat(12, i => audience(19 + i * 40, 281 + i * 11 % 10, black));
  }

  function island() {
    const teal = '#168b91', mist = '#b7ebdb', plum = '#603654';
    const cloud = (x,y,k) => place(x,y,k,
      dot(-26,0,15,cream)+dot(-8,-9,21,cream)+dot(14,-6,15,cream)+dot(31,2,11,cream)+box(-25,0,55,14,cream,6));
    const village = (x,y,s,c) => place(x,y,s,box(-19,-24,38,27,cream)+
      shape('M-25-24L0-44 25-24Z',c)+box(-5,-14,10,17,ink)+box(9,-15,6,7,gold));
    return box(0,0,480,300,'#8ad6cb')+
      dot(322,94,68,gold)+dot(322,94,54,'#ffdc80')+cloud(339,93,.83)+cloud(114,67,1.3)+cloud(40,102,.6)+
      line('M110 109q14-3 20 6 7-11 20-9M80 130q10-2 15 4 5-7 11-7',ink,2.4)+
      shape('M0 204V168L37 153 85 168 131 155 201 172 295 149 342 168 413 136 480 156V204Z','#5ba8a4')+
      box(0,183,480,117,teal)+ripples(187,'#90dcca')+
      shape('M43 235L105 197 164 161 215 90 256 90 297 151 351 190 420 224 394 239 274 256 110 252Z',plum)+
      shape('M43 235L105 197 164 161 215 90 227 91 196 173 156 224Z',ink)+
      shape('M198 110L215 90H256L287 140 263 120 259 144 239 104 211 137 216 110 182 136Z',coral)+
      shape('M225 90L209 58 234 76 251 33 244 77 275 58 248 90Z',coral)+
      repeat(12,i=>dot(185+i*9,10+((i*37)%57),2+i%4,i%2?gold:coral))+
      shape('M40 232Q126 164 208 209T370 204L420 224 395 243 267 262 121 254Z','#59985b')+
      shape('M40 232Q108 245 215 242T420 224L405 248 267 267 103 259Z','#efb069')+
      village(148,205,.72,coral)+village(102,223,.61,plum)+village(185,221,.83,gold)+village(360,226,.76,coral)+
      line('M415 61Q360 131 433 156T355 193',ink,1.5)+
      shape('M389 33L425 14 443 49 415 72Z',coral)+shape('M389 33L425 14 415 72Z',cream)+
      line('M389 33L443 49M425 14L415 72',ink,1.4)+
      repeat(5,i=>line('M'+(13+i*104)+' '+(277+i*17%19)+'h38',mist,3))+
      place(289,247,.8,line('M-15-5l-20-10m20 17-17 8m47-15 20-10M15 2l17 8',ink,4)+
        box(-24,-17,48,29,coral,14)+repeat(2,i=>dot(-10+i*20,-19,8,cream)+dot(-10+i*20,-19,4,ink))+
        line('M-6-4q6 5 12 0',ink,2));
  }

  function fair() {
    const plum='#37304d',sea='#2f7581',rose='#bb4055',aqua='#78c9ba';
    const spoke=i=>group('rotate('+(i*30)+' 317 115)',line('M317 115V32',cream,2));
    const tent=(x,y,k)=>place(x,y,k,
      box(-59,-51,118,52,cream)+repeat(4,j=>box(-59+j*30,-51,15,52,rose))+
      shape('M-67-49L0-115 67-49Z',coral)+shape('M-46-49L0-115-14-49ZM14-49L0-115 46-49Z',cream)+
      shape('M-23 0Q-15-52 0-45Q19-48 23 0Z',plum)+
      line('M0-115v-27',cream,2)+shape('M0-142l29 8-29 9Z',gold)+
      repeat(12,i=>dot(-61+i*11,-49,3,gold)));
    return box(0,0,480,300,plum)+stars(72)+dot(117,77,43,gold)+dot(103,64,39,plum)+
      shape('M0 178L87 152 165 175 270 148 360 143 480 123V225H0Z',sea)+
      box(0,209,480,91,ink)+dot(317,115,86,cream)+dot(317,115,82,plum)+
      repeat(12,spoke)+line('M260 223L317 115 369 223',aqua,9)+dot(317,115,16,coral)+star(317,115,11)+
      repeat(12,i=>{
        const a=i*Math.PI/6,x=317+Math.cos(a)*84,y=115+Math.sin(a)*84;
        return place(x,y,1,box(-10,-5,20,19,ink,4)+box(-9,-4,18,17,i%3?[gold,aqua][i%2]:coral,3)+box(-6,-1,12,7,cream,2));
      })+tent(15,217,.81)+tent(211,219,.82)+tent(116,216,1.14)+tent(441,223,.98)+
      box(0,222,480,5,gold)+ripples(232,sea)+
      repeat(4,i=>repeat(5,j=>box(55+i*114+j*5,235+j*11,31-j*4,4,j%2?rose:gold,2)))+
      line('M-5 5Q126 76 245 4',cream,1.5)+
      repeat(16,i=>dot(10+i*15,7+Math.sin(Math.PI*(i+1)/17)*34,3,i%2?gold:coral));
  }

  const scenes = [voyage, metropolis, observatory, garden, theater, island, fair];
  const titles = ['Sea voyage', 'City at night', 'Space observatory', 'Garden workshop', 'Grand theater', 'A day on the lava coast', 'The midnight fair'];

  function envelope(index, width) {
    const half = width / 2, paper = index % 2 ? '#f6e5c4' : '#f9ebce';
    const fold = '#c9ab7f', stamp = '#976342';
    return box(0, 0, width, 150, '#ecd8b4') +
      shape(`M0 150L${half} 62 ${width} 150Z`, paper) +
      line(`M0 150L${half} 62 ${width} 150`, fold, 1) +
      shape(`M0 0H${width}V25L${half} 91 0 25Z`, '#dfc59c') +
      shape(`M0 0H${width}V21L${half} 86 0 21Z`, paper) +
      line(`M0 21L${half} 86 ${width} 21`, fold, 1) +
      place(half, 78, 1,
        dot(0, 2, 20, '#d3b88c') + dot(0, 0, 20, stamp) + dot(0, 0, 18.5, paper) +
        dot(0, 0, 16, stamp) + dot(0, 0, 15, paper) +
        `<text x="0" y="7" text-anchor="middle" fill="${stamp}" font-family="Georgia,serif" font-size="21" font-weight="bold">${index + 1}</text>`) +
      line(`M${half - 21} 121h12m18 0h12`, fold, 1) + star(half, 121, 4, fold);
  }

  // A single path adds flecks of paper without filters or shared SVG IDs.
  const grain = line(repeat(670, i => {
    const x = (i * 193 + i * i * 31) % 481, y = (i * 43 + i * i * 7) % 307;
    return `M${x} ${y}h${i % 3 + 1}`;
  }), '#fff7da30', .85);

  window.passportMosaic = function (page, tiles = []) {
    const count = tiles.length || 8;
    let opened = 0, covers = '';
    for (let i = 0; i < count; i++) {
      const row = i < 4 ? 0 : 1;
      const width = 480 / (row ? count - 4 : 4);
      if (tiles[i]) opened++;
      else covers += place((i - row * 4) * width, row * 150, 1, envelope(i, width));
    }
    const grid = 'M0 150H480M120 0V150M240 0V150M360 0V150' +
      (count === 7 ? 'M160 150V300M320 150V300' : 'M120 150V300M240 150V300M360 150V300');
    const seams = opened === count ? '' :
      line(grid, '#fff0c966', 2.2) + line(grid, '#70533599', 1.15);
    const print = opened ? scenes[page]() + grain : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" viewBox="0 0 480 300" style="display:block;overflow:hidden" role="img" aria-label="${titles[page]}, ${opened} of ${count} parts revealed">${print}${covers}${seams}</svg>`;
  };
})();

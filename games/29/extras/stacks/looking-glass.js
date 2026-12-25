// The last plate of the Living Index.
(() => {
  'use strict';

  const ink = '#061a27', night = '#102d3c', blue = '#1c4955', teal = '#36716f';
  const brass = '#bd8746', gold = '#edbe70', light = '#fff0bd', paper = '#fff4d4';
  const cloth = ['#883932', '#344678', '#23664f', '#1f647f', '#944322', '#674576', '#246863', '#514178'];
  let impression = 0;

  const path = (d, fill, stroke = 'none', w = 1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line = (d, stroke, w = 1) => path(d, 'none', stroke, w);
  const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
  const star = (x, y, r, color = light) => group(`translate(${x} ${y}) scale(${r / 10})`,
    path('M0-10 2-2 9 0 2 2 0 10-2 2-9 0-2-2Z', color));

  // Tiny gilt stamps, in binding order. Only the ribbons change places.
  const stamps = [
    'M-6-4Q-2-4 0-2Q2-4 6-4V4Q2 3 0 5Q-2 3-6 4ZM0-1V3',
    'M2-5A5.2 5.2 0 1 0 5 3A5.6 5.6 0 0 1 2-5Z',
    'M0-3C-3-3-2 0-4 2Q-5 5 0 5T4 2C2 0 3-3 0-3ZM0-3Q0-6 4-6Q3-4 0-3Z',
    'M-6-1 0 1 6-2 3 4H-3ZM-3-2 0-5 3-2 0-1Z',
    'M-5 3Q-3 1-3-2A3 3 0 1 1 3-2Q3 1 5 3ZM-1 5H1',
    'M-5 5 3-3M-3 2Q-4-4 5-6Q5 1-3 2Z',
    'M-6 5-3-1 1-2Q3-6 6-3L4-2Q4 4-3 3Z',
    'M0-5A4 4 0 1 1 0 3A4 4 0 1 1 0-5ZM-4-1H4M0-5V5M-3 5H3'
  ];

  function bookmarks(shelves, here, glow) {
    const positions = [[189, 200, 26], [213, 199, 32], [237, 200, 28], [261, 204, 29]];
    return shelves.map((id, i) => {
      const current = id === here;
      const [left, y, length] = positions[i < 4 ? i : 7 - i];
      const x = i < 4 ? left : 610 - left;
      return group(`translate(${x} ${y})`,
        path(`M-9 0H9V${length}L0 ${length - 6}-9 ${length}Z`, cloth[id], current ? light : ink, 1.6) +
        line(`M-7 2V${length - 4}M7 2V${length - 4}M-6 4H6`, current ? light : brass, .9) +
        group('translate(0 14)', line(stamps[id], current ? paper : gold, 1.45)) +
        (current ? dot(0, 2, 15, glow) + star(0, 2, 8, paper) : ''));
    }).join('');
  }

  const frame = 'M24 4H476Q476 19 495 22V223Q476 226 476 241H24Q24 226 5 223V22Q24 19 24 4Z';
  function sky() {
    return path(frame, night, ink, 3) +
      path('M12 116Q224-82 488 82V213H12Z', blue) +
      line('M17 131Q217-77 490 96M133 21Q188 40 235 28T331 23T429 24Q463 17 490 46', teal, 1.4) +
      line('M127 28Q207 56 303 24Q401 53 478 29M162 15Q189 28 222 18M356 16Q395 31 425 16', brass) +
      path('M155 21h2v2h-2ZM210 29h3v3h-3ZM272 40h2v2h-2ZM345 26h3v3h-3ZM431 28h2v2h-2ZM475 60h3v3h-3ZM24 57h3v3h-3Z', light) +
      star(35, 36, 7) + star(171, 33, 6) + star(244, 22, 4) + star(304, 24, 15, gold) +
      star(304, 24, 9) + star(390, 27, 5) + star(458, 24, 6) + star(476, 81, 8) +
      star(118, 137, 6, gold) + dot(125, 149, 1.5, light) + dot(128, 120, 1.2, gold) +
      line('M296 16 312 32M296 32 312 16M282 24H290M318 24H326M304 38V44', gold, 1.4) +
      dot(87, 75, 58, gold) + dot(87, 75, 54, light) +
      line('M27 86A61 61 0 1 1 148 76M34 102A65 65 0 0 1 139 36', brass, 1.3) +
      line('M34 72H141M34 78H140M35 84H139M36 90H138M39 96H136M42 102H132M47 108H127M52 114H121', gold, 1.1);
  }

  function reader() {
    // The light on the face comes up from the page.
    return path('M10 221Q10 163 36 139L57 111 89 115Q105 126 109 146Q115 164 161 187L169 237H27Q24 224 10 221Z', ink) +
      path('M16 215Q17 161 48 136Q71 127 89 152Q56 142 44 175L53 164Q42 184 45 226ZM94 148Q114 168 139 180L108 207Q111 177 94 148Z', blue) +
      line('M19 219Q20 174 38 155M32 211Q32 182 43 166M52 204Q51 173 71 162M59 213Q61 179 78 165M85 163Q79 181 80 192M100 169 105 190', teal, 1.7) +
      path('M63 74Q89 35 116 49Q134 51 136 71L132 79Q132 84 136 93Q137 96 128 96L127 100 124 101 125 104 121 106Q119 116 111 114Q101 112 94 106L90 128 55 115Q70 96 63 74Z', gold, ink, 2.4) +
      path('M77 88Q91 104 111 114L94 106 88 122 67 114ZM91 82Q101 80 110 64L123 61 119 50 85 60Z', brass) +
      path('M131 65 135 71 131 80 135 94 127 95 120 90 125 89 120 84 129 82ZM125 98 120 107 115 112 102 106 114 106Z', paper) +
      path('M113 74Q124 71 131 80Q124 77 113 74ZM114 80Q121 86 130 82Q126 86 125 86L124 90 122 87Q118 87 114 80Z', ink) +
      line('M123 95 127 96M118 100 125 101M108 91 112 94M104 93 108 96M100 95 103 98M91 107 89 113M87 105 84 112', '#995333', 1.35) +
      path('M58 107C43 118 26 104 34 90C23 77 33 60 47 60C50 37 71 23 93 25Q119 24 129 41C141 46 145 58 138 69Q136 59 128 58Q135 64 129 73Q128 62 114 58Q113 73 97 76Q105 70 104 64C99 78 86 74 90 91L84 86 75 92Q64 103 63 116Q56 112 58 107Z', ink) +
      path('M41 83C28 67 48 59 54 68Q46 65 41 83ZM49 64C54 34 84 21 108 32C74 29 74 56 49 64ZM58 75C84 73 82 44 110 44C88 48 89 75 58 75ZM64 97Q61 84 74 78Q65 86 64 97Z', blue) +
      line('M54 56Q72 20 106 31M67 54C82 46 84 30 112 35M48 71C78 67 82 35 116 39M74 73C95 62 88 43 118 47M98 64Q113 42 129 55M40 89Q26 73 46 65M46 81Q58 84 69 80M39 92Q46 105 58 96', teal, 1.65) +
      line('M88 27Q116 23 127 43Q137 46 139 56M107 53Q124 48 130 62M108 60Q107 69 98 72M35 88Q29 79 33 73M54 83Q64 85 68 81', gold, 1.3) +
      path('M87 81C79 69 70 77 76 88Q83 98 87 90', gold, ink, 1.8) +
      line('M79 85Q76 75 82 81L84 85 81 87M22 65 58 84M28 61 51 87', brass, 1.6) +
      star(29, 68, 8, gold) + dot(29, 68, 2.1, paper) +
      path('M48 103Q70 122 94 122L103 145Q66 139 39 124Z', night, ink, 2.5) +
      line('M48 108Q66 123 92 126M43 121Q61 132 99 140M42 129Q69 145 102 148', gold, 1.8) +
      line('M46 116 56 116 60 125 69 122 74 131 83 127 91 135 96 132', brass, 1.4) +
      line('M82 91V105', ink, 1.8) + dot(82, 92, 2.6, light) +
      path('M82 99Q74 109 82 111Q90 109 82 99Z', light, ink, 1.5) +
      dot(91, 145, 8, brass) + dot(91, 145, 6, night) + star(91, 145, 5);
  }

  function volume(vellum) {
    const leaf = line('M146 58 131 212Q230 200 290 222M149 52 136 208Q235 196 292 219M163 49Q228 29 289 55M165 55Q225 37 268 53', brass, 1.25) +
      line('M151 53 141 153M158 60 150 151M169 59Q220 46 253 54M275 210 287 215M279 207 293 213', gold, 1.25) +
      path('M167 63 156 108 160 59Q184 54 204 55Z', brass) +
      path('M287 199Q299 204 305 219V199ZM286 55Q299 56 305 65V55Z', '#c18e50') +
      star(160, 59, 5, light);

    return path('M140 56Q230 29 305 63Q380 29 470 56L483 220Q386 210 323 230Q305 241 287 230Q224 210 127 220Z', '#713224', ink, 3.5) +
      line('M132 217Q223 207 290 228Q305 238 320 228Q387 207 478 217', gold, 2) +
      path('M146 53Q238 25 305 58Q372 25 464 53L478 215Q371 204 317 227Q305 233 293 227Q239 204 132 215Z', gold, ink, 1.8) +
      path('M153 46C203 30 265 30 305 55C345 30 407 30 457 46L471 205C412 196 349 200 305 221C261 200 198 196 139 205Z', vellum, brass, 1.6) +
      leaf + group('translate(610 0) scale(-1 1)', leaf) +
      line('M305 55V65M305 197V221', '#955834', 1.8) +
      path('M297 224Q305 228 313 224L305 231Z', brass);
  }

  function hands() {
    const hand = path('M111 194Q122 184 125 169L129 160Q131 155 135 158L137 154Q141 148 145 154L141 180Q147 176 149 168C152 160 160 158 162 163Q163 167 157 177L153 192Q151 205 136 212L129 218Z', gold, ink, 2.3) +
      path('M113 195 123 183Q122 196 141 203L131 216ZM136 161 134 181 130 188Z', brass) +
      path('M151 169Q156 160 160 163Q160 166 156 171ZM139 155 143 154 140 175Z', paper) +
      line('M135 159Q132 171 132 177M141 180Q137 184 138 190M151 177 156 178M146 193 143 196M143 189 140 192M125 179 128 180', '#985333', 1.4);
    return hand + group('translate(587 20) scale(-.86 .91)', hand) +
      path('M53 236Q90 202 113 188L141 216 121 236ZM451 236 464 215 490 192V220Q475 222 473 236Z', blue, ink, 2.6) +
      path('M95 201 112 186 142 216 126 231ZM460 221 490 193V208L471 229Z', night, ink, 1.8) +
      line('M99 201 126 228M111 190 138 216M464 221 489 197M470 226 489 207', gold, 2) +
      line('M66 233 91 212M82 234 97 221M97 234 106 227', teal, 2.5) +
      star(118, 209, 7) + star(478, 212, 5);
  }

  function eye() {
    return path(frame, ink, gold, 8) +
      line('M63 122H25M475 122H437M112 68 79 42M388 68 421 42M112 177 79 203M388 177 421 203M250 41V16M250 204V229', gold, 8) +
      path('M70 123Q250-41 430 123Q250 287 70 123Z', light) +
      dot(250, 123, 80, teal) + dot(250, 123, 62, gold) + dot(250, 123, 48, ink) +
      star(270, 99, 32, paper);
  }

  window.StackGlass = (shelves, here) => {
    const id = `stack-glass-${++impression}-`;
    const plate = sky() + group('scale(.92 1)', reader()) + volume(`url(#${id}paper)`) +
      bookmarks(shelves, here, `url(#${id}glow)`) + hands() +
      line(frame, gold, 1.8) +
      line('M29 10H471Q473 23 489 27V218Q473 222 471 235H29Q27 221 11 218V27Q27 23 29 10Z', brass, 1.4);

    // Each spread holds the same impression. At the vanishing point it looks back.
    let scene = eye();
    for (let depth = 0; depth < 4; depth++) {
      scene = `<use href="#${id}plate"/>` + group('translate(170 64) scale(.54)', scene);
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 245" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="${id}paper">
          <stop stop-color="${gold}"/><stop offset=".08" stop-color="${paper}"/>
          <stop offset=".42" stop-color="${light}"/><stop offset=".5" stop-color="#d5aa6a"/>
          <stop offset=".58" stop-color="${light}"/><stop offset=".92" stop-color="${paper}"/>
          <stop offset="1" stop-color="${gold}"/>
        </linearGradient>
        <radialGradient id="${id}glow">
          <stop stop-color="${paper}"/><stop offset=".32" stop-color="#ffbe47"/>
          <stop offset="1" stop-color="#ff9025" stop-opacity="0"/>
        </radialGradient>
        <g id="${id}plate">${plate}</g>
      </defs>
      ${scene}
    </svg>`;
  };
})();

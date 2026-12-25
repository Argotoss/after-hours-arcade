(function () {
  'use strict';

  // All pieces use the same local coordinates, including the two folds of the floor.
  window.LibraryPaper = function (room, uid) {
    const ink = '#17263f', blue = '#20314b', teal = '#267778', mint = '#79b5a2';
    const red = '#c94f38', gold = '#e8ad50', cream = '#ffe4ae', paper = '#fff2d1';
    const ref = name => 'url(#' + uid + '-' + name + ')';
    const repeat = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
    const path = (d, fill, stroke, weight = 1) =>
      `<path d="${d}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${weight}"` : ''}/>`;
    const line = (d, color, weight) => path(d, 'none', color, weight);
    const group = (transform, contents) => `<g transform="${transform}">${contents}</g>`;
    const at = (x, y, contents) => group(`translate(${x} ${y})`, contents);
    const turn = (angle, contents) => group(`rotate(${angle})`, contents);
    const circle = (x, y, r, fill, stroke, weight = 1) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${weight}"` : ''}/>`;
    const box = (x, y, w, h, fill, r = 0) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
    const flare = (x, y, r, color = cream) => at(x, y, group(`scale(${r / 10})`,
      path('M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10Z', color)));
    const gradient = (name, colors, direction = 'x2="0" y2="1"') =>
      `<linearGradient id="${uid}-${name}" x1="0" y1="0" ${direction}>` +
      colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('') +
      '</linearGradient>';
    const defs = '<defs>' +
      gradient('night', ['#131e3e', '#243e63', '#337378']) +
      gradient('slate', ['#447f85', '#205469', '#1b334d']) +
      gradient('brass', ['#ffe6a3', '#edb75c', '#c37835', '#99532e']) +
      gradient('lamp', ['#e68d37', '#ffcc67', '#fff0bd']) +
      gradient('brick', ['#e66c44', red, '#983538']) +
      gradient('curtain', ['#488f8c', '#1d636d', '#143348'], 'x2="1" y2="0"') +
      '</defs>';
    const brass = ref('brass'), lamp = ref('lamp'), slate = ref('slate');
    const night = ref('night'), brick = ref('brick');
    const pair = pieces => pieces + group('translate(440 0) scale(-1 1)', pieces);
    const shine = (x, y, radius) => at(x, y,
      circle(0, 0, radius, brass, ink, 1.4) +
      circle(-radius * .25, -radius * .3, radius * .3, paper));
    const books = (x, y, colors) => at(x, y, colors.map((color, i) => {
      const w = i % 2 ? 26 : 31;
      return at((i * 3) % 5, -i * 6, box(0, -6, w, 7, ink, 1) +
        box(0, -7, w, 6, color, 1) + box(4, -5.7, w - 5, 3.2, cream, .6) +
        line('M2-6V-2', gold, 1));
    }).join(''));
    const floor = () =>
      path('M56 248L221 233L383 248L428 279L414 294L282 297L220 302L154 297L27 294L12 280Z', ink) +
      path('M12 279L56 247L220 234L384 247L428 279L220 294Z', '#45646a') +
      path('M12 279L56 247L220 234V294Z', '#537b79') +
      path('M18 281L220 295V301L28 292Z', '#92603b') +
      path('M220 295L424 281L414 292L220 301Z', '#683f32') +
      line('M15 280L220 295L425 280M34 271L220 285L406 271', gold, 1.6) +
      line('M44 265L220 278L396 265M60 252L220 265L380 252M85 246L50 282M142 241L117 286M354 246L390 282M298 241L323 286', '#284752', 1.2) +
      path('M219 235L221 234L221 293L219 294Z', '#a7b59a');

    function gear(x, y, radius, color, rotation) {
      const teeth = repeat(14, i => turn(360 * i / 14,
        path('M-5-27L-3.5-36H3.5L5-27Z', color, ink, 1.6) +
        line('M-2-34H2', cream, 1.3)));
      const spokes = repeat(6, i => turn(i * 60,
        path('M-4-4L-2.8-25H2.8L4-4Z', color, ink, 1.8)));
      return at(x, y, group(`scale(${radius / 36}) rotate(${rotation})`,
        teeth + spokes + circle(0, 0, 26, 'none', ink, 10) +
        circle(0, 0, 26, 'none', color, 7) + line('M-28 0A28 28 0 0 1 16-23', cream, 1.4) +
        circle(0, 0, 9.5, color, ink, 2) + circle(0, 0, 4, ink) +
        line('M-1 1L1-1', cream, 1.4)));
    }

    function pendulum(x, y, angle, length) {
      return at(x, y, turn(angle,
        box(-5, 0, 10, length, ink) + box(-3, 0, 5, length, '#b67840') +
        box(-3, 0, 1.5, length, cream) +
        at(0, length,
          path('M-5-22H5V15L0 25L-5 15Z', brass, ink, 1.5) +
          circle(2, 3, 17, ink) + circle(0, 0, 16, brass, ink, 2) +
          circle(0, 0, 12, 'none', '#955336', 1.5) +
          path('M0-10L4-3L10 0L4 3L0 10L-4 3L-10 0L-4-3Z', gold) +
          line('M-12-5Q-10-11-3-13', paper, 2) + shine(0, 0, 3))));
    }

    function dial() {
      return at(220, 110,
        circle(3, 5, 65, ink) + circle(0, 0, 64, brass, ink, 2) +
        circle(0, 0, 59, teal, ink, 2) + circle(0, 0, 54, lamp, gold, 2) +
        repeat(12, i => turn(i * 30, circle(0, -56.7, 1.5, cream))) +
        circle(0, 0, 46, cream, '#bb7439', 1.1) +
        path('M0-45A45 45 0 0 0 0 45Z', '#ffedc5') +
        circle(0, 0, 32, 'none', '#c88242', 1.1) +
        repeat(60, i => turn(i * 6, i % 5 ?
          line('M0-52V-49', blue, 1.2) :
          path('M0-53L2.6-49L0-44L-2.6-49Z', ink) +
          path('M0-43L3.3-40L0-34L-3.3-40Z', i % 15 ? blue : red))) +
        circle(0, 19, 10, blue, '#b07839', 1.4) +
        path('M0 12A7 7 0 1 0 6 22A6.5 6.5 0 0 1 0 12Z', gold) +
        flare(4, 16, 2.4) + flare(0, -19, 6, '#d78a3f') +
        path('M-1 3L-17-10L-24-11L-28-20L-18-19L-15-14L1-4L28-23L36-24L31-17L4 2L10 7L6 10L0 5L-9 11L-12 7Z', ink) +
        line('M-23-16L-20-14M9-7L30-20', '#b4c3a6', 1) +
        line('M-5-11L17 37', red, 1.4) +
        circle(0, 0, 5, brass, ink, 2));
    }

    function attic() {
      const dormer =
        path('M31 136L80 96L120 136V256L31 269Z', teal, ink, 3) +
        path('M80 96L120 136V256L80 261Z', '#1e4b59') +
        path('M31 138L79 112L120 134V148L79 125L31 153Z', blue) +
        path('M15 147L53 110L79 74L100 109L135 142L80 116Z', slate, ink, 3) +
        path('M16 146L54 111L79 76L79 115Z', '#387f82') +
        line('M16 147L80 116L134 142M79 78V115', gold, 2.3) +
        line('M46 121L72 108M61 102L74 96M85 101L100 113M87 111L110 124', mint, 1.2) +
        line('M79 77V58', ink, 3) + shine(79, 64, 5) +
        path('M53 194V151A24 24 0 0 1 101 151V194Z', lamp, ink, 5) +
        path('M56 157V151A21 21 0 0 1 77 130V157Z', '#ffda80') +
        line('M77 128V194M53 155H101M53 176H101M58 139L77 155L96 139', blue, 3) +
        line('M65 157V192M89 157V192M37 154V264M112 149V251', '#b87640', 1.6) +
        path('M40 190H111L114 197L39 201Z', brass, ink, 2) +
        path('M33 203L119 198V253L33 265Z', '#192d42', ink, 2) +
        line('M39 206L114 202M40 260L112 250', teal, 2);
      return pair(
        line('M80 109Q111 71 147 50M116 85V68', ink, 2) +
        path('M103 101V57H128V90Z', '#934432', ink, 2) +
        path('M103 58H116V91L103 101Z', '#cc6540') +
        path('M99 60V51H131V60Z', brass, ink, 2) +
        line('M106 68H119M114 75H126M106 82H115', '#ffbc68', 1.6)) +
        path('M32 265V143L78 85L118 125V77L220 15L322 77V125L365 84L408 143V265Z', '#122338', ink, 3) +
        path('M122 260V78L220 22L319 78V260Z', night) +
        pair(path('M119 77L139 70V251L119 256Z', '#784031', ink, 2) +
          line('M125 86V250M133 80V247', '#c48642', 2) +
          path('M134 148L199 197H185L134 166Z', '#1d384b', ink, 2) +
          line('M139 151L193 193', gold, 1.3) +
          line('M142 91V129M148 95V172M156 105V156', gold, 1.2) +
          path('M142 121L138 132L142 141L146 132Z', gold, ink) +
          flare(149, 109, 5) + flare(148, 157, 4) + flare(180, 173, 3)) +
        line('M219 176V250', '#336267', 2) +
        path('M95 90L142 49L190 34L220 12L249 34L295 49L344 90L310 82L220 40L129 82Z', slate, ink, 3) +
        path('M96 89L142 49L190 34L220 12V39L129 81Z', '#347177') +
        line('M96 90L142 49L190 34L220 12L249 34L295 49L344 90M105 87L130 79L220 36L310 79L337 87', gold, 2) +
        pair(line('M139 72L153 47M156 64L168 42M176 55L186 36M199 44L205 26', '#102f45', 2)) +
        path('M213 21L220 3L227 21L220 29Z', brass, ink) +
        pair(dormer) + floor() +
        pair(path('M113 256V244L133 238L185 247V258L134 265Z', blue, ink, 1.6) +
          line('M115 247L133 241L184 249', gold, 2)) +
        gear(154, 87, 22, '#bc7640', -12) + gear(288, 82, 25, '#df9744', 9) +
        pendulum(168, 137, 8, 83) + pendulum(267, 137, -12, 94) +
        line('M183 154V210M188 155V210M254 155V201', '#e7aa56', 1.3) +
        path('M182 194L188 191L191 198V214L185 219L180 213V199Z', brass, ink, 1.6) +
        path('M254 190L259 199L254 210L249 199Z', brass, ink, 1.6) +
        dial() +
        path('M24 274L31 264L130 250L140 264L126 272L39 283Z', '#243544') +
        gear(43, 246, 17, '#bd683e', -4) + gear(114, 198, 22, '#dd934a', 14) +
        gear(81, 226, 32, gold, -7) + gear(120, 239, 14, '#6daba1', 18) +
        gear(335, 195, 25, '#cf7840', 13) + gear(373, 211, 21, gold, 3) +
        path('M309 250L398 250L419 271L330 275Z', '#253543') +
        path('M320 233H404L399 268H390L387 248L335 245L332 263H324Z', '#743b32', ink, 2) +
        path('M313 232L392 226L412 233V240L313 242Z', brass, ink, 2.2) +
        books(321, 232, [red, teal, '#964433']) +
        path('M364 230L366 224H385L389 230Z', brass, ink, 1.5) +
        line('M376 223V200L361 188', ink, 4) + line('M376 223V200L361 188', gold, 2) +
        path('M341 201Q340 180 360 184L363 190L348 204Z', teal, ink, 2) +
        circle(350, 199, 4, paper, gold, 1.5) + shine(376, 200, 3.7) +
        gear(392, 262, 15, '#cf8541', 9) +
        path('M32 269L113 259L133 265L41 278Z', '#ae6637', ink, 1.8) +
        line('M40 272L113 263', cream, 1.4);
    }

    function letter(x, y, scale, angle) {
      return group(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`,
        path('M-16-10H16V10H-16Z', paper, ink, 1.6) +
        path('M-15 9L0-2L15 9Z', '#f3c780') +
        path('M-15-9L0 3L15-9Z', cream, '#ab673d', 1) +
        circle(0, 2, 2.8, red));
    }

    function bird(x, y, scale, angle) {
      return group(`translate(${x} ${y}) rotate(${angle}) scale(${scale} ${Math.abs(scale)})`,
        path('M-9-4L-7-25L10-39L7-14L14-2Z', '#78bbb1', ink, 2) +
        path('M-7-4L7-32L3-6Z', teal) +
        path('M-18 1L-35-9L-25 5L-43 17L-12 12L4 15L19 4L26-4L17-10L10-9L5-4Z', cream, ink, 2) +
        path('M-24 5L-38 15L-9 10L0 3Z', '#e59747') +
        path('M-10 11L4 14L18 3L7 6Z', '#d2a66c') +
        path('M1 7L-29-4L-44-31L-13-19L8-4Z', paper, ink, 2) +
        path('M-42-29L-19-9L1 6L-27-5Z', '#eec37e') +
        path('M-38-27L-13-17L5-4L-18-11Z', '#ffedbe') +
        line('M-28-14L-19-9L-25-18', '#b7763b', 1.3) +
        letter(31, 10, .68, 16) +
        path('M21 0L23-6L33-3Z', gold, ink, 1.6) +
        circle(16, -4, 2.25, ink) + circle(16.6, -4.7, .7, paper));
    }

    function postbox(x, y, color, shadow) {
      return at(x, y,
        path('M-23 1L-11-7L28-5L34 2L5 7Z', '#223b4b') +
        path('M-17-48H17V-7L21-3V1H-21V-3L-17-7Z', color, ink, 2.5) +
        path('M6-48H16V-6L19-1H6Z', shadow) +
        path('M-18-47Q-18-60 0-60Q18-60 18-47L21-45V-42H-21V-45Z', color, ink, 2.4) +
        line('M-14-50Q-12-55-3-56M-13-38V-9', cream, 1.5) +
        line('M-19-44H19M-16-7H16', gold, 2.4) +
        box(-11, -38, 22, 7, ink, 2) + line('M-9-32H9', gold, 1.2) +
        box(-10, -28, 20, 17, shadow, 2) +
        letter(0, -20, .5, 0) + shine(0, -60, 3.6));
    }

    function parcel(x, y, scale, color) {
      return group(`translate(${x} ${y}) scale(${scale})`,
        path('M0 0V-23L12-28L42-26V-4L29 3Z', color, ink, 2) +
        path('M1-22L12-27L41-25L29-20Z', cream) +
        path('M29-20L41-25V-5L29 2Z', '#995231') +
        line('M1-12L29-9L41-15M14 1V-21L26-26M6-25L35-23V-1', '#fff0be', 1.8) +
        path('M18-16H25V-12H18Z', '#ffdfac') +
        line('M19-24Q10-30 15-32Q19-33 20-25Q26-34 28-29Q28-26 19-24Z', red, 1.5));
    }

    function post() {
      const windows = repeat(3, i => at(0, i * 18,
        box(0, 0, 9, 14, lamp, 2) + box(14, 0, 9, 14, i === 1 ? teal : lamp, 2) +
        line('M0 6H23', '#6c3430', 1.6)));
      const back =
        path('M75 132V79L96 67L120 77V138Z', '#903035', ink, 2.5) +
        path('M75 129V80L96 72V127Z', red) +
        path('M68 84L96 56L126 82L122 86L96 75L72 89Z', slate, ink, 2) +
        line('M74 84L96 69L120 82', gold, 1.7) +
        at(85, 84, windows);
      const wing =
        path('M199 66L169 61L116 65L129 76L152 77L136 81L149 91L167 91L157 96L176 103L204 84Z', brass, ink, 2.3) +
        path('M130 68L182 68L186 76L144 73Z', cream) +
        path('M146 82L181 77L182 83L155 87Z', cream) +
        path('M168 95L182 86L186 90L177 99Z', cream);
      const windowBay =
        path('M0 39V13A13 13 0 0 1 26 13V39Z', lamp, ink, 3) +
        line('M0 13H26M13 0V39M0 27H26', '#713531', 2.3) +
        line('M3 16V25M16 29V36', cream, 1.3) +
        box(-4, 38, 34, 5, '#713531', 1.3) + box(-3, 37, 32, 3, gold, 1.2);
      const cubbies =
        box(-4, -4, 85, 57, '#622b32', 2) +
        box(-2, -2, 81, 52, '#ce7b42', 1.5) +
        repeat(9, i => {
          const x = 26 * (i % 3), y = 17 * Math.floor(i / 3);
          return at(x, y, box(0, 0, 24, 14, ink, 1.5) +
            (i % 4 === 1 ? box(1, 1, 22, 12, teal, 1) + box(9, 4, 7, 3, gold, 1) :
              letter(12, 8, .57, (i % 3 - 1) * 7)));
        });
      return back + group('translate(435 -8) scale(-1 1)', back) +
        path('M26 268V134L73 111L116 117V87L152 73V43L221 20L289 43V73L323 87V116L371 91L410 112V268Z', '#832c33', ink, 3) +
        path('M116 255V85L152 72V43L220 24L289 43V72L324 85V255Z', brick) +
        path('M220 24L289 43V72L324 85V255H220Z', '#af3733') +
        path('M131 48L220 14L309 48L288 53L220 33L151 53Z', slate, ink, 3) +
        line('M137 49L220 22L302 49', gold, 3) +
        path('M218 21V3L254 8L221 14V21Z', red, ink, 1.5) +
        pair(path('M119 250V90L138 85V251Z', '#8e3331', ink, 2) +
          line('M123 245V94M133 243V92M157 57V67', gold, 1.8) +
          line('M142 111L163 104M146 116L159 111M173 54L183 51', '#fd9570', 1.5) +
          path('M118 186V145L136 126V186Z', '#21384a') +
          line('M123 150V181M130 143V181', '#f6bc5b', 2)) +
        path('M149 259V176C149 78 291 78 291 176V259Z', night, ink, 6) +
        path('M158 172A62 62 0 0 1 282 172Z', lamp, ink, 2.7) +
        path('M220 111A61 61 0 0 1 281 172H220Z', '#ffd880') +
        line('M220 172L166 145M220 172L186 121M220 172V110M220 172L254 121M220 172L274 145', '#703333', 3.2) +
        path('M194 172A26 26 0 0 1 246 172Z', teal, ink, 2) +
        flare(220, 159, 9, gold) +
        path('M148 252V172A72 72 0 0 1 292 172V252H281V172A61 61 0 0 0 159 172V252Z', brass, ink, 2.5) +
        pair(path('M157 176H181V254H157Z', '#612c33', ink, 2) +
          path('M169 183H181V243H169Z', teal) + line('M162 178V246', gold, 2) +
          line('M183 187H220M184 194H220', '#4e8080', 1.3)) +
        box(142, 168, 156, 11, '#8e2f30', 1.5) +
        box(141, 168, 158, 4, gold, 1) +
        repeat(11, i => at(143 + i * 14, 174,
          path('M0 0H14V5Q7 14 0 5Z', i % 2 ? cream : red, ink, 1.3))) +
        path('M25 267V134L73 113L130 124V255Z', brick, ink, 3) +
        path('M310 254V117L371 93L410 113V268Z', brick, ink, 3) +
        path('M25 266V147L72 119V260ZM372 260V98L409 118V268Z', '#a13b35') +
        line('M31 158V253M123 134V250M317 128V251M404 123V263', '#fc9b61', 2) +
        at(44, 142, windowBay) + at(86, 136, windowBay) +
        at(327, 125, windowBay) + at(366, 119, windowBay) +
        at(38, 195, cubbies) + at(324, 178, cubbies) +
        path('M309 170L406 159L413 166L310 180ZM31 188L123 181L130 189L31 197Z', brass, ink, 1.8) +
        path('M14 139L71 102L141 116L137 128L72 119L19 149ZM301 110L371 80L425 111L420 123L370 99L305 123Z', slate, ink, 3) +
        line('M16 144L71 112L137 123M304 117L371 90L422 116', gold, 2) +
        pair(wing) +
        circle(220, 74, 37, gold, ink, 3) + circle(220, 74, 32, teal, cream, 1.2) +
        flare(220, 48, 4) + flare(220, 100, 4) + letter(220, 74, 1.54, 0) +
        circle(220, 78, 4.7, red, '#782d2e', 1) + circle(219, 77, 1.5, '#ffb568') +
        floor() +
        path('M146 248L220 241L294 248L321 265L220 274L119 265Z', '#273c4c') +
        path('M149 245L220 238L291 245L305 256L220 265L135 256Z', '#c16e42', ink, 2) +
        line('M140 255L220 261L300 255', gold, 2) +
        pair(path('M126 252V209L145 205L168 209V253L144 259Z', '#8e3035', ink, 2) +
          path('M144 258V213L168 210V253Z', '#be4936') +
          path('M120 210L138 203L173 207V214L143 218L120 216Z', brass, ink, 1.8) +
          box(149, 225, 14, 21, teal, 2) + flare(156, 236, 5, gold) +
          line('M132 202V131Q132 102 153 102', ink, 9) +
          line('M132 202V131Q132 102 153 102', '#dc8d42', 5.2) +
          line('M131 201V133Q131 102 153 101', cream, 1.3) +
          box(126, 140, 11, 6, '#77352e', 1.2) + box(126, 177, 11, 6, '#77352e', 1.2) +
          path('M151 95L160 91V111L151 108Z', brass, ink, 1.8)) +
        letter(151, 199, .77, -9) + letter(290, 200, .68, 12) +
        path('M16 273L95 253L139 263L151 272L53 285ZM289 267L381 251L425 275L357 284Z', '#203548') +
        parcel(83, 269, 1.14, '#deb068') + parcel(91, 243, .76, '#edad57') +
        parcel(362, 273, 1.11, '#d58a45') + parcel(367, 247, .86, '#edb75d') +
        postbox(52, 276, brick, '#8b3132') + postbox(330, 271, teal, '#174452') +
        letter(102, 277, .78, 7) + letter(388, 278, .75, -11) +
        bird(63, 54, .99, -13) + bird(385, 45, -1.02, 10) +
        bird(297, 31, .56, -10) + letter(110, 31, .65, -18) +
        flare(34, 87, 7, gold) + flare(131, 41, 5, gold) +
        flare(341, 24, 6, gold) + flare(406, 75, 5, gold);
    }

    function bed() {
      return path('M17 271L75 255L162 258L183 274L137 286L47 282Z', '#223b4b') +
        path('M31 268V213Q36 181 64 193Q76 197 80 218V262Z', teal, ink, 3) +
        path('M38 235V214Q41 188 63 200Q71 205 72 225Z', slate, gold, 1.7) +
        path('M31 222L127 231L154 224L164 270L155 279H146L145 267L54 262L51 274H41L40 259L31 258Z', '#7a4233', ink, 2.7) +
        path('M32 237L72 216L158 229L144 250L40 249Z', paper, ink, 2) +
        path('M42 220Q42 212 50 209L78 208Q89 209 92 218L78 234L48 230Z', paper, '#9e6643', 1.5) +
        path('M44 219Q57 226 80 219L87 216L78 232L46 229Z', '#f3c586') +
        line('M54 213L60 215M77 213L73 217', '#e7aa65', 1.5) +
        path('M31 233Q42 228 52 231L134 237L155 232L155 257L132 264L40 253Z', '#ce7d47', ink, 2) +
        path('M59 233Q72 223 97 218L158 226L164 252L138 262L53 253Z', brick, ink, 1.8) +
        path('M58 233L134 241L158 226L98 219Q80 222 58 233Z', '#e9754d') +
        path('M135 241L158 226L164 252L138 262Z', '#8e3841') +
        line('M56 248L137 257L159 247M58 235L134 243L158 230', gold, 1.6) +
        path('M53 236Q57 226 92 217L108 219Q77 226 70 237L68 254L51 252Z', '#ffedb9', '#ad693d', 1.5) +
        path('M53 236L70 237L67 254L51 252Z', '#ffcb78') +
        repeat(4, i => flare(78 + 15 * i, 244 + i * 1.7, 4.1)) +
        repeat(3, i => flare(94 + i * 17, 231 + i * 1.6, 3.4)) +
        path('M25 206H37L40 267L30 273Z', brass, ink, 2) + shine(30, 204, 7) +
        path('M135 274L132 238L141 236Q151 241 157 226L165 225L169 268L160 273L158 263L145 269L144 278Z', teal, ink, 2.4) +
        line('M140 243L144 265L162 257L160 234', gold, 1.6) +
        shine(136, 236, 5) + shine(161, 224, 5) + flare(152, 252, 5);
    }

    function telescope() {
      const mount =
        path('M147 272L227 182H248L325 273L295 270L234 207L180 272Z', '#1d3848') +
        line('M168 269L237 161L313 268M237 166L240 263', ink, 12) +
        line('M168 269L237 161L313 268M237 166L240 263', '#b37442', 7) +
        line('M168 266L235 163L311 267', '#e9b360', 2) +
        path('M171 251L183 259L174 272L160 271ZM295 256L306 248L321 270L306 271Z', brass, ink, 2) +
        line('M192 231L237 240L287 231', ink, 6) +
        line('M192 231L237 240L287 231', gold, 2) +
        path('M216 154L226 185H249L263 149Z', teal, ink, 3) +
        box(222, 181, 32, 8, brass, 2);
      const tube =
        path('M10-18V-31H18V-18M57-21V-31H63V-21Z', brass, ink, 2) +
        path('M-3-32L69-39V-27L-3-28Z', brass, ink, 2) +
        box(64, -41, 9, 15, teal, 2) + box(-6, -34, 6, 9, '#141d31', 1) +
        box(-75, -8, 41, 16, brass, 2) +
        box(-79, -11, 10, 22, ink, 2) + line('M-76-8V8', mint, 2) +
        path('M-44-11L107-24V24L-44 11Z', brass, ink, 3) +
        path('M-40-8L105-20V-11L-40-4Z', '#ffeaba') +
        path('M-40 5L105 11V19L-40 9Z', '#bb6b37') +
        path('M10-16L82-22V21L10 15Z', teal, ink, 2) +
        path('M13-13L80-18V-11L13-7Z', mint) +
        path('M13 7L80 12V18L13 13Z', '#174451') +
        line('M24-15V15M67-19V19', gold, 2) +
        flare(46, 0, 10) + flare(34, 1, 3, gold) + flare(58, -1, 3, gold) +
        repeat(3, i => box(-37 + i * 6, -11, 2.5, 23, '#9c5635', 1)) +
        box(-48, -14, 10, 28, blue, 2) + box(-46, -13, 3, 26, gold, 1) +
        box(1, -18, 12, 36, ink, 2) + box(3, -17, 7, 34, brass, 2) +
        box(79, -24, 11, 48, ink, 2) + box(81, -23, 7, 46, brass, 1.5) +
        box(98, -28, 17, 56, ink, 3) + box(100, -26, 13, 52, brass, 2) +
        '<ellipse cx="113" cy="0" rx="8" ry="27" fill="#133650" stroke="#1b2538" stroke-width="2.6"/>' +
        '<ellipse cx="115" cy="0" rx="5" ry="22" fill="#4a9ea0"/>' +
        path('M113-15Q118-24 119-8L112 10Z', '#b8ebe1');
      return mount + at(236, 153, turn(-28, tube)) +
        circle(238, 166, 15, brass, ink, 3) + circle(238, 166, 9, teal, ink, 1.6) +
        shine(238, 166, 4) + line('M248 176L265 185', ink, 4) + shine(265, 185, 4);
    }

    function globe() {
      return at(358, 220,
        path('M-25 46L-20 41L-8 39L-4 23H6L10 39L20 41L25 46Z', brass, ink, 2) +
        turn(22, line('M0-35A35 35 0 0 0 0 35M0-36V36', ink, 6) +
          line('M0-35A35 35 0 0 0 0 35M0-36V36', gold, 3) +
          shine(0, -35, 4) + circle(0, 0, 27, night, ink, 2.5) +
          line('M0-27Q-30 0 0 27Q30 0 0-27M-25-10Q0 3 25-10M-20 18Q0 24 20 18', '#68a3a1', 1.25) +
          path('M-27-5Q-4 8 27-5L26 0Q0 14-27 0Z', brass, ink, 1.2) +
          line('M-20-13L-8-10L-2-18L8-10L17-13', cream, 1) +
          flare(-20, -13, 3) + flare(-8, -10, 3) + flare(-2, -18, 5) +
          flare(8, -10, 4) + flare(17, -13, 3) + flare(9, 14, 5)));
    }

    function observatory() {
      const sky = repeat(74, i => {
        const a = Math.PI * ((i * .618034) % 1);
        const r = Math.sqrt((i + 1) / 74);
        const x = Math.round(220 + 152 * r * Math.cos(a));
        const y = Math.round(177 - 142 * r * Math.sin(a));
        return circle(x, y, [.7, 1.2, .85, 1.5][i % 4], i % 3 ? cream : mint);
      });
      const shutter =
        path('M22 263L30 158L55 138L95 167L115 180V252Z', ref('curtain'), ink, 3) +
        path('M55 140L94 168L113 182V253L54 260Z', '#1f4a61') +
        path('M18 162L53 131L118 177L114 189L54 152L22 174Z', brass, ink, 2.4) +
        line('M29 163L54 143L112 181M53 154V248M93 177V246', '#9d6239', 2) +
        line('M37 166V234M62 164L84 180M101 191V244', mint, 1.6) +
        flare(73, 188, 8, gold);
      return path('M36 267V191L52 173C52-32 388-32 388 173L404 191V267Z', night, ink, 4) +
        path('M220 20C110 21 51 84 51 178L37 192V256L220 238Z', '#233e62') +
        path('M112 188L219 178L329 188V250L220 238L112 251Z', '#1c364e') +
        pair(line('M56 177Q66 95 161 51M73 174Q95 76 215 36', '#417187', 1.3) +
          line('M75 186L220 170M110 197L220 185M114 245L220 231', teal, 1.5)) +
        line('M220 29V232', '#47728a', 1.1) +
        sky +
        line('M198 79L216 50L241 60L262 46L300 78L272 87L241 60M92 121L113 142L132 134L156 151L182 133', '#91b5ad', 1.1) +
        [[198,79,6],[216,50,5],[241,60,8],[262,46,5],[300,78,6],[272,87,5],[92,121,5],
          [113,142,8],[132,134,3],[156,151,5],[182,133,4],[207,112,6],[233,97,5],
          [101,103,4],[127,69,4],[306,155,8],[331,138,4]].map(([x, y, r]) => flare(x, y, r)).join('') +
        path('M153 63A38 38 0 1 0 190 119A34 34 0 0 1 153 63Z', ink) +
        path('M152 59A38 38 0 1 0 189 115A34 34 0 0 1 152 59Z', lamp, '#fee4a0', 2.2) +
        path('M129 83Q117 125 178 121Q171 130 152 132Q115 125 121 93Z', '#f4b24f') +
        line('M130 102Q134 107 138 102M135 114Q139 118 144 114', '#77472e', 1.8) +
        circle(129, 111, 3.5, '#eb8d51') + flare(166, 90, 12, gold) + flare(180, 77, 4) +
        path('M43 180C43-45 397-45 397 180H379C379-20 61-20 61 180Z', slate, ink, 3) +
        line('M47 178C47-39 393-39 393 178M59 177C59-23 381-23 381 177', gold, 2) +
        pair(line('M52 119L68 125M79 70L92 82M131 31L139 46M170 18L174 34', ink, 2.8) +
          shine(65, 103, 4) + shine(109, 57, 4) + shine(154, 30, 4) +
          path('M62 110Q36 140 40 180L62 188L79 112Z', slate, ink, 2) +
          line('M53 166L69 114', gold, 1.6)) +
        path('M187 27L197 11H243L253 27L245 33H195Z', brass, ink, 2.5) +
        path('M194 26L200 17H240L246 26Z', teal, ink, 1.3) +
        shine(220, 14, 11) + flare(220, 14, 7, ink) +
        pair(shutter) + floor() + telescope() + bed() +
        path('M314 265L384 255L424 275L365 283L314 273Z', '#23394b') +
        globe() + books(378, 273, [red, '#347a7c', '#9c5037', blue]) +
        path('M381 248L376 226L389 223L393 245Z', paper, ink, 1.7) +
        path('M387 245L396 217L407 221L399 245Z', cream, ink, 1.7) +
        line('M378 234L390 231M394 226L404 229', red, 2.7) +
        path('M379 240H402L400 255H382Z', brass, ink, 1.8);
    }

    const art = room === 3 ? attic() : room === 4 ? post() : room === 5 ? observatory() : '';
    return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 440 330" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      defs + art + '</svg>';
  };
}());

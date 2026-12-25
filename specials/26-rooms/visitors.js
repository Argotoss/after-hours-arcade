(function () {
  'use strict';

  const ink = '#20314b', cream = '#ffe4ae', white = '#fff6db', gold = '#e8ad50';
  const red = '#c94f38', sea = '#267778', mint = '#a4e1c4', wine = '#762f37';
  const path = (d, fill, stroke = 'none', w = 1.8) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line = (d, color = ink, w = 1.8) => path(d, 'none', color, w);
  const oval = (x, y, rx, ry, fill, stroke = 'none', w = 1.8) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const dot = (x, y, r, fill, stroke, w) => oval(x, y, r, r, fill, stroke, w);
  const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
  const pair = art => art + group('translate(160 0) scale(-1 1)', art);
  const eye = (x, y, r) => oval(x, y, r, r * 1.23, ink) + dot(x - r * .3, y - r * .45, r * .34, white);
  const star = (x, y, s, color = white) => group(`translate(${x} ${y}) scale(${s})`,
    path('M0-5Q.5-.6 4 0Q.5 .5 0 5Q-.6 .6-4 0Q-.5-.7 0-5Z', color));

  // The cut line follows the separate pieces, including gaps between legs and tendrils.
  function paper(id) {
    let edge = '', definitions = '';
    function cut(d, fill, stroke = ink, w = 2, mirror = false) {
      const backing = path(d, fill === 'none' ? 'none' : white, white, w + 5.6);
      const face = path(d, fill, stroke, w);
      edge += mirror ? pair(backing) : backing;
      return mirror ? pair(face) : face;
    }
    function wash(name, a, b, c) {
      const key = id + '-' + name;
      definitions += `<linearGradient id="${key}" x1="20%" y1="0%" x2="78%" y2="100%"><stop stop-color="${a}"/><stop offset=".58" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
      return 'url(#' + key + ')';
    }
    const ivory = wash('ivory', '#fffbe6', cream, '#dda365');
    const brass = wash('brass', '#ffec9b', gold, '#b46232');
    const scarlet = wash('scarlet', '#f68456', red, '#902d39');
    const ocean = wash('ocean', '#68c6aa', sea, '#15455b');
    const finish = art => `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 160 160" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>${definitions}</defs><g stroke-linecap="round" stroke-linejoin="round">${edge}${art}</g></svg>`;
    return { cut, wash, ivory, brass, scarlet, ocean, finish };
  }

  function moth({ cut, wash, ivory, brass, scarlet, ocean }) {
    const silk = wash('silk', '#fffad6', '#ffe4ae', '#e6ae70');
    const lower = 'M70 74C46 55 15 65 15 90Q15 102 25 106Q24 112 31 116C38 122 22 131 15 124Q24 144 39 131L46 120Q54 116 57 108L70 96Z';
    const upper = 'M75 66C61 43 33 23 10 22L6 25Q6 48 13 61L11 65Q15 75 28 79L29 83Q46 88 68 81Z';
    const wings = d => cut(d, silk, ink, 2, true);
    return wings(lower) + pair(
      path('M16 87Q24 101 33 99Q39 113 54 103Q51 114 44 117C36 130 30 134 22 130C37 132 37 119 31 115Q25 111 26 105Q15 102 16 87Z', sea) +
      path('M29 90Q37 84 47 89Q46 101 37 100Z', gold) +
      line('M24 91Q26 97 31 97M40 107L44 110', white, 2)
    ) + wings(upper) + pair(
      path('M7 25Q12 30 20 53L32 71Q48 81 63 77L58 82L30 82L29 78Q17 74 12 65L14 61Q7 48 7 25Z', ocean) +
      line('M16 30Q44 48 63 70M18 45L33 52M19 58L34 60M35 42L38 53', '#ce9657', 1.3) +
      path('M22 44Q41 44 49 62Q43 73 32 67Q24 62 22 44Z', brass, ink, 1.3) +
      oval(36, 57, 8, 9, ink) + dot(38, 55, 6, cream) + dot(40, 53, 5, sea) +
      star(35, 57, .82) + dot(22, 68, 2.8, red) + dot(31, 76, 2, cream) +
      path('M17 25Q40 31 54 46L42 41L44 45Z', white) +
      line('M12 41L16 53M38 77L45 79', mint, 1.5)
    ) +
    cut('M65 43Q47 11 35 13L38 21L33 20L41 28L38 29Q54 30 65 43ZM95 43Q113 11 125 13L122 21L127 20L119 28L122 29Q106 30 95 43Z', brass) +
    pair(line('M62 38Q52 24 41 19', wine, 1.6)) +
    cut('M62 118L63 137Q51 137 50 146Q54 152 74 148L76 122ZM84 122L86 148Q106 152 110 146Q109 137 97 137L98 118Z', ink) +
    pair(line('M56 143Q60 139 66 141', '#79929d', 2.5) + line('M63 133L74 134', gold, 2.5)) +
    cut('M64 85Q50 96 40 86L33 94Q44 115 63 106ZM96 84Q113 84 124 102L114 109L98 101Z', scarlet) +
    cut('M42 89Q44 79 39 79L36 83Q32 73 28 77L28 80Q21 79 25 86Q21 88 34 95Z', ivory) +
    line('M36 96L43 88M110 101L117 95', gold, 3) +
    cut('M60 83L52 125L68 130L80 123L91 130L107 125L99 83Z', scarlet) +
    path('M62 91L79 105L97 91L90 84H68Z', wine) +
    path('M55 119L68 120L60 99ZM103 119L92 120L99 99Z', '#aa3736') +
    line('M55 121L67 125L80 118V99M80 118L92 125L104 121', gold, 2.4) +
    pair(dot(72, 106, 2.55, brass, wine, .8) + dot(72, 115, 2.55, brass, wine, .8)) +
    path('M54 76L47 82L57 85L54 91L66 91L70 97L80 93L90 97L94 91L106 91L103 85L113 82L106 76Z', ivory, ink) +
    path('M80 87L69 82L70 94L80 91L90 94L91 82Z', sea, ink) + dot(80, 89, 3.8, brass, ink, 1) +
    cut('M55 49Q57 33 80 32Q102 33 105 49L110 54L106 58L111 65L104 66L107 72Q98 82 80 83Q63 82 53 72L56 66L49 65L54 58L50 54Z', ivory) +
    pair(oval(62, 67, 6, 3.2, '#ed9869') + line('M62 50Q65 47 69 48', '#9c603c', 1.6)) +
    eye(68, 59, 5) + eye(92, 59, 5) +
    line('M76 67Q80 72 84 67', ink, 2.2) +
    cut('M58 37L56 16Q78 3 102 14L103 36Z', scarlet) +
    line('M59 17Q76 8 99 15', '#ffa267', 2.5) +
    path('M58 29Q78 22 102 27L103 37Q83 45 58 37Z', ink, ink) +
    line('M58 26Q79 19 102 24', gold, 3) + dot(80, 24, 6, brass, ink, 1.5) + star(80, 24, .92) +
    cut('M113 115V107Q113 101 122 101Q131 101 131 107V115', 'none', ink, 4) +
    cut('M114 104Q115 96 122 97Q131 98 127 105L122 109Z', ivory) +
    cut('M102 116L106 112L140 111L145 115L146 144L142 148L106 148L102 144Z', '#98462f') +
    path('M103 117L143 115L144 126L104 128Z', '#c5733c') +
    line('M112 115V146M135 114L136 146', gold, 4) +
    line('M104 128L145 126', wine, 1.7) + path('M120 124H128V132H120Z', brass, ink, 1.3) +
    path('M133 120L142 123L139 134L130 131Z', cream, wine, 1) + dot(136, 126, 2, red) +
    path('M103 138Q111 138 110 147L105 146L103 144ZM145 138Q138 138 139 147L142 147L145 144Z', brass);
  }

  function jelly({ cut, wash, brass, scarlet, ocean }) {
    const glass = wash('glass', '#e3ffe2', '#7ad7b9', '#308b89');
    const rain = wash('rain', '#d9ffff', '#59bbd1', '#24547c');
    const dome = 'M9 74C17 37 38 20 76 18Q130 19 144 74Q132 65 119 78Q107 70 95 81Q76 72 57 81Q43 70 31 78Q20 67 9 74Z';
    const hem = 'M9 74Q20 67 31 78Q43 70 57 81Q76 72 95 81Q107 70 119 78Q132 65 144 74';
    return cut('M55 75Q45 94 24 100C1 108 7 135 26 132Q37 131 37 118C27 129 12 118 29 111Q54 105 67 83Z', ocean) +
      line('M51 88Q43 99 24 105Q11 110 16 121', mint, 2.5) +
      cut('M64 78C22 123 73 119 43 146C89 138 39 118 80 87ZM84 81C120 111 68 136 112 148C90 127 138 114 99 78Z', glass) +
      path('M54 102Q47 113 62 124L64 132Q46 120 50 111ZM104 102L115 108L112 117L103 113Z', sea) +
      line('M59 96C39 117 77 126 51 142M103 91Q122 108 101 129', white, 1.9) +
      cut('M70 83C92 111 51 127 76 149C73 128 112 104 86 83Z', ocean) +
      line('M84 101C90 117 69 127 74 140', mint, 2.7) +
      cut('M104 79Q118 103 134 88Q144 82 145 94L132 103Q110 114 95 85Z', ocean) +
      cut('M137 92C139 102 154 110 153 122C151 143 121 140 120 122C119 111 133 101 137 92Z', rain) +
      path('M122 121Q131 111 151 121Q149 135 137 136Q125 135 122 121Z', '#3189a1') +
      line('M129 114Q121 125 133 130', white, 3.5) + star(142, 116, 1.27) +
      dot(143, 126, 2, '#98e8e3') + line('M129 98Q141 99 140 92', mint, 3.1) +
      cut('M69 24L68 14L76 5L84 14L82 24Z', brass) +
      path('M70 14L76 7L76 18Z', white) +
      cut('M9 74C17 37 38 20 76 18Q130 19 144 74Q140 91 121 84Q108 99 95 88Q76 103 57 88Q42 99 30 84Q15 90 9 74Z', ocean) +
      path('M15 74Q17 85 31 80Q43 92 57 83Q76 96 95 83Q108 92 121 80Q134 85 139 73L92 63Z', '#14455b') +
      path(dome, glass, ink, 2.1) +
      // Pale panels and the ribs visible through the sea glass.
      '<g opacity=".43">' +
        path('M31 77Q35 33 76 19Q50 41 57 80Q43 70 31 77ZM95 80Q101 33 76 19Q115 37 119 77Q107 70 95 80Z', '#d9ffd9') +
        path('M18 57Q31 26 76 19Q47 26 31 58ZM121 59Q106 25 76 19Q112 23 137 61Z', sea) +
        line('M31 77Q36 35 76 19Q115 35 119 77M47 74Q45 36 76 19Q104 35 105 74', sea, 1.5) +
      '</g>' +
      line('M21 51Q29 36 43 31M47 29L52 27', white, 3.5) +
      path('M64 22Q76 32 88 22L83 19L72 18Z', brass, ink, 1.4) +
      star(35, 54, 1.2) + star(108, 40, .9) + dot(123, 56, 3.2, mint, white, 1.2) +
      dot(39, 63, 2, white) + dot(115, 49, 1.5, white) +
      line(hem, '#155864', 4) + line(hem, cream, 1.75) +
      [[10,75],[31,79],[57,82],[95,82],[119,79],[143,75]].map(([x,y]) =>
        dot(x, y, 3.1, brass, ink, 1.4)).join('') +
      eye(61, 57, 5.2) + eye(90, 57, 5.2) +
      line('M56 56L53 53M95 56L98 53', ink, 2) +
      oval(52, 65, 6, 3.2, '#f4a081') + oval(100, 65, 6, 3.2, '#f4a081') +
      line('M71 65Q76 71 81 65', ink, 2.3) +
      path('M76 93Q54 81 56 94Q51 112 76 100Q99 112 97 95Q99 83 76 93Z', scarlet, ink) +
      line('M64 95L71 97M81 97L90 94', wine, 1.6) +
      dot(76, 97, 6, brass, ink) + star(76, 97, .8);
  }

  function bird({ cut, ivory, brass, scarlet }) {
    const wax = 'M55 81L57 75L63 72L67 68L75 68L78 71L85 72L87 77L86 83L88 89L82 93L79 99L71 98L66 101L59 97L58 92L54 89Z';
    const stripes = Array.from({ length: 8 }, (_, i) =>
      group('translate(' + 8 * i + ' ' + -1.65 * i + ')',
        path('M46 109L50 103L55 102L51 108Z', i % 2 ? '#347b87' : red))).join('');
    return cut('M58 95L65 117L42 136L25 126L39 146L76 120L73 93ZM90 92L85 121L97 149H127L115 143L104 142L98 117L103 89Z', brass) +
      path('M66 118L74 119L40 144L42 138ZM87 121L97 117L102 142L98 147ZM99 148L105 143L123 148Z', red) +
      line('M63 113L73 110M87 121L97 117M39 144L42 137M99 148L104 143', wine, 1.6) +
      // The fan of folded paper at the back is also the tail of the envelope.
      cut('M55 98L7 80L23 73L6 46L42 56L26 18L81 59Z', ivory) +
      path('M27 20L44 57L69 63ZM9 49L24 73L54 85Z', '#d99961') +
      path('M27 20L61 58L78 59ZM8 80L24 74L42 89Z', white) +
      line('M25 73L47 79M40 56L62 63M8 49L48 75', '#ac6a44', 1.4) +
      cut('M74 81L91 27L128 7L123 26L139 42L154 54L126 58L111 76L108 103L78 111Z', ivory) +
      path('M92 27L127 9L111 33L100 53Z', '#ebb876', ink, 1.5) +
      path('M111 33L127 9L122 26Z', cream) +
      path('M93 28L110 33L100 53L85 56Z', '#cc8151') +
      path('M111 34L123 27L137 42L129 49Z', white) +
      path('M100 54L110 74L125 58L114 65Z', '#efbe7b') +
      path('M136 41L154 54L129 57Z', scarlet, ink) +
      path('M136 43L151 53L133 51Z', gold) +
      line('M133 51L151 54M115 35L120 34', wine, 1.5) +
      eye(119, 44, 5.3) + oval(115, 55, 6, 3.2, '#ec8d70') +
      cut('M23 60L98 46L115 98L42 113Z', ivory) +
      path('M43 112L66 73L114 97Z', white, '#ac6a44', 1.7) + stripes +
      path('M25 62L98 48L74 92Z', '#d39965') +
      path('M23 60L98 46L72 86Z', white, ink, 2.1) +
      line('M34 61L90 50', cream, 1.8) +
      path('M62 88L59 105L67 101L71 106L75 88M78 87L90 99L89 92L95 92L81 81Z', scarlet, wine, 1.2) +
      path(wax, scarlet, wine, 1.9) + dot(71, 84, 11.6, '#b63935', '#fa9363', 1.6) +
      path('M71 80C65 71 56 81 71 91C87 78 75 73 71 80Z', white) +
      line('M59 80L64 75M76 95L81 91', '#ffc083', 1.6) +
      cut('M63 37L48 23L50 15L56 13L62 18L68 12L75 15L76 22Z', scarlet, wine, 1.8) +
      path('M50 17L62 20L63 35Z', '#fa9165') +
      line('M62 19L63 34', wine, 1.3);
  }

  function snail({ cut, wash, ivory, brass, scarlet, ocean }) {
    const dial = wash('dial', '#ffffe6', '#ffe8ad', '#e9b569');
    const marks = Array.from({ length: 12 }, (_, i) =>
      group('rotate(' + i * 30 + ' 56 80)', i % 3 ?
        line('M56 46V51', '#644738', 2.3) :
        path('M56 44L59 49L56 54L53 49Z', red, wine, 1))).join('');
    const lens = (x, y) =>
      cut(`M${x-15} ${y}a15 15 0 1 1 30 0a15 15 0 1 1-30 0Z`, '#fff0bd', ink, 3.6) +
      path(`M${x-12} ${y+4}q4-18 23-8q-8-16-20-4q-5 5-3 12Z`, '#b2ddca') +
      eye(x + 1, y + 2, 4.6) + line(`M${x-9} ${y-4}l4-4`, white, 3);
    return cut('M34 30A12 12 0 1 1 49 26', 'none', ink, 6) +
      line('M34 30A12 12 0 1 1 49 26', gold, 3) +
      cut('M39 38L38 32L32 32L30 23L52 18L55 28L50 30L53 36Z', brass) +
      line('M35 24L37 29M41 23L43 28M47 22L49 27', '#995635', 2) +
      cut('M7 80A49 49 0 1 1 105 80A49 49 0 1 1 7 80Z', brass, ink, 2.6) +
      dot(56, 80, 44, '#bf7433', '#ffec9b', 2.5) +
      dot(56, 80, 40, dial, ink, 2.3) +
      dot(56, 80, 26, 'none', '#dfab63', 1.4) +
      path('M19 72Q24 47 51 43L46 55Z', '#fff8d8') + marks +
      dot(56, 99, 7.6, brass, '#ad6035', 1.3) +
      line('M56 99L60 95', ink, 1.4) +
      path('M34 64L45 66L56 78L75 58L80 57L78 63L58 82L68 88L64 92L54 82L40 74Z', ink) +
      dot(56, 80, 5, scarlet, ink) + dot(55, 79, 1.8, white) +
      star(23, 52, 1.75) + star(30, 45, .8) +
      cut('M103 71L92 42C78 38 85 19 97 25Q105 29 101 38L114 66ZM125 69L136 36Q131 27 140 22C153 18 158 35 145 39L136 80Z', ocean) +
      dot(91, 30, 2.7, white) + dot(142, 27, 2.7, white) +
      cut('M6 121Q41 140 69 117L89 97Q77 67 106 56Q142 46 148 83Q150 103 131 111L144 144Q113 153 36 149Q12 147 6 121Z', ivory) +
      path('M10 126Q41 151 87 130L116 147L38 148Q20 145 10 126Z', '#dea35c') +
      line('M22 138Q39 145 62 140', white, 2.4) + dot(42, 133, 2.4, gold) + dot(50, 130, 1.7, gold) +
      line('M86 77L92 80M117 81Q121 77 125 80', ink, 3.9) +
      lens(104, 81) + lens(137, 80) +
      oval(98, 99, 5.4, 2.8, '#ed9869') + oval(139, 98, 4, 2.5, '#ed9869') +
      line('M116 98Q121 104 127 97', ink, 2.1) +
      path('M85 99Q62 98 49 116L63 116L57 133L91 111Z', scarlet, ink) +
      path('M84 101L62 116L64 121L87 110Z', wine) +
      line('M63 107L72 121M69 104L79 116', gold, 2.4) +
      path('M86 97Q103 111 135 105L140 118Q103 127 80 111Z', scarlet, ink) +
      path('M82 95Q93 95 94 107L86 116L76 109Z', scarlet, ink) +
      line('M100 106L98 117M106 108L104 119', gold, 2) +
      // Folded pages, two covers, and a ribbon tucked over the fore edge.
      cut('M82 113L87 108Q106 108 117 117Q129 106 145 105L150 113L151 139L120 149L86 142Z', ivory) +
      line('M90 112Q105 111 117 120Q131 110 143 109', '#ae693c', 1.4) +
      path('M82 113L117 121L149 110L151 139L120 149L86 142Z', ocean, ink, 2.2) +
      path('M117 121L149 110L151 139L120 149Z', '#194b5b', ink) +
      line('M88 119L113 125L115 143L91 138ZM125 124L145 117L146 136L126 143Z', gold, 1.25) +
      path('M136 114L141 112L142 128L139 125L136 130Z', scarlet, wine, 1) +
      star(102, 131, 1.25, cream) +
      path('M85 122Q72 118 73 131Q75 141 88 136Q93 133 87 129Q94 124 85 122Z', ivory, ink) +
      cut('M150 120Q140 120 144 128Q140 135 150 136Q158 131 150 120Z', ivory) +
      line('M83 129L87 129M144 128L148 127', '#a46343', 1.4);
  }

  const visitors = [moth, jelly, bird, snail];
  window.PaperVisitor = function (guest, uid) {
    const palette = paper(uid);
    return palette.finish((visitors[guest] || moth)(palette));
  };
}());

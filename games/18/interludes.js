/* Post-air still lifes. Each frame carries its own paints and silhouettes. */
const Interludes = {
  art(episode, angle) {
    const scene = Number(episode) === 2 ? 2 : Number(episode) === 1 ? 1 : 0
    const mood = Math.max(0, ['scandal', 'mystery', 'comic', 'honest'].indexOf(angle))
    const id = 'interlude-' + scene + '-' + mood + '-'
    const ink = '#211726', ivory = '#fff3c8', glint = '#fffbdc'
    const paint = name => 'url(#' + id + name + ')'
    const gold = paint('gold'), paper = paint('paper'), ruby = paint('ruby')
    const group = (t, body) => '<g transform="' + t + '">' + body + '</g>'
    const place = (x, y, scale = 1, angle = 0) => 'translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + scale + ')'
    const outline = (w, c) => w ? ' stroke="' + c + '" stroke-width="' + w + '"' : ''
    const path = (d, fill, w = 0, c = ink) => '<path d="' + d + '" fill="' + fill + '"' + outline(w, c) + '/>'
    const pen = (d, c = ink, w = 3) => path(d, 'none', w, c)
    const oval = (x, y, a, b, fill, w = 0, c = ink) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + fill + '"' + outline(w, c) + '/>'
    const dot = (x, y, r, fill, w = 0, c = ink) => oval(x, y, r, r, fill, w, c)
    const box = (x, y, a, b, fill, r = 0, w = 0, c = ink) => '<rect x="' + x + '" y="' + y + '" width="' + a + '" height="' + b + '" rx="' + r + '" fill="' + fill + '"' + outline(w, c) + '/>'
    const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('')
    const grad = (name, colors, x = 0, y = 1) =>
      '<linearGradient id="' + id + name + '" x2="' + x + '" y2="' + y + '">' +
      colors.map((c, i) => '<stop offset="' + i / (colors.length - 1) + '" stop-color="' + c + '"/>').join('') +
      '</linearGradient>'
    const skies = [
      ['#b52f61', '#f9584a', '#ff933e', '#ffda7c'],
      ['#472455', '#a42c66', '#e85457', '#ffaf51'],
      ['#ed4262', '#ff6941', '#ffa03d', '#ffe277'],
      ['#763169', '#e15162', '#ff8963', '#ffda8b']
    ]
    const shadow = ['#501c42', '#321c51', '#912035', '#59223d'][mood]
    const defs = grad('sky', skies[mood]) +
      grad('water', ['#ff9353', '#d7495b', '#872d57']) +
      grad('table', ['#ff7848', '#e64244', '#9c2149', shadow], .25, 1) +
      grad('gold', ['#a64724', '#ffb637', '#fff8ac', '#ffbf40', '#b74922', '#ffce5c'], 1, .2) +
      grad('paper', ['#fff8d7', '#ffe6ad', '#f9a36c'], .18, 1) +
      (scene !== 1 ? grad('ruby', ['#ff6543', '#ec213d', '#a5103d', '#660f40'], .25, 1) : '') +
      (scene !== 0 ? grad('velvet', ['#b33759', shadow, '#331a39'], .1, 1) : '') +
      (scene === 1 ?
        grad('chrome', ['#773c52', '#ffc783', '#fff7ce', '#da9573', '#663755', '#ffcf92'], 1, 0) +
        grad('tape', ['#5b3e57', '#34263f', '#201723'], .5, 1) : '') +
      (scene === 2 ?
        grad('band', ['#fff9c1', '#ffbc37', '#e77921', '#fff283', '#ffae28', '#ae3928', '#ffdc5a'], .18, 1) +
        '<clipPath id="' + id + 'cross"><rect x="463" y="52" width="79" height="90"/></clipPath>' : '')

    function star(x, y, size, rotation = 0) {
      return group(place(x, y, size, rotation),
        path('M0 -1.6 Q.07 -.2 .27 -.13 L1 0 Q.17 .08 .12 .35 L0 1.6 Q-.08 .22 -.26 .14 L-1 0 Q-.17 -.08 -.12 -.35Z', glint))
    }

    function sail(x, y, size) {
      return group(place(x, y, size),
        pen('M0 -62 V-2 M-28 -4 L0 -56 L23 -4', '#702842', 1.6) +
        path('M-3 -53 L-3 -8 H-26 Q-10 -25 -3 -53 M2 -48 Q5 -19 20 -8 H2Z', ivory) +
        path('M-3 -8 H-18 L-3 -30 M2 -8 H15 L2 -18', '#ffb472') +
        path('M-39 -5 H31 L19 3 H-26Z M1 -59 L15 -55 L1 -52Z', '#52203e') +
        pen('M-31 6 H28 M-19 10 H18', '#ffdaa0', 2))
    }

    // A cut-paper palm frond, with the light catching one side of its spine.
    function frond(x, y, size, angle, color = '#321a36') {
      return group(place(x, y, size, angle),
        path('M-10 -7 Q92 -42 196 37 Q171 25 148 24 L163 50 L132 21 L143 57 L115 14 L121 54 L99 9 L98 56 L84 5 L74 55 L69 3 L50 49 L54 1 L27 43 L39 -1 L3 34 L22 -3 L-12 17Z', color) +
        path('M0 -6 Q85 -25 172 23 Q107 -21 0 -6', '#bc4755'))
    }

    function terrace(sx, horizon, radius) {
      const sun = horizon - radius * .55
      return box(0, 0, 1000, horizon + 1, paint('sky')) +
        dot(sx, sun, radius * 1.4, '#ffc55935') + dot(sx, sun, radius * 1.15, '#ffe67850') +
        dot(sx, sun, radius, '#fff3a4') +
        group('translate(0 ' + horizon + ')',
          path('M-10 -52 L101 -58 L187 -52 L72 -48Z M191 -35 L263 -40 L383 -36 L274 -32Z M551 -75 L646 -77 L787 -70 L636 -72Z M702 -23 L830 -27 L1030 -20 L878 -17Z', '#fff5c159') +
          path('M0 -36 L42 -43 L95 -30 L132 -33 L208 -11 L319 -23 L391 -12 L465 -6 L530 -12 L603 -36 L661 -19 L703 -16 L735 -3 L878 -20 L976 -51 L1000 -46 V9 H0Z', '#c84957') +
          path('M0 -41 L99 -17 L149 -15 L189 -4 L254 -3 L324 -16 L404 -12 L487 -2 L590 -7 L643 -23 L698 -11 L760 -7 L797 1 L906 -10 L951 -29 L1000 -30 V10 H0Z', '#862d50') +
          box(0, 0, 1000, 100, paint('water')) + box(0, 0, 1000, 2, '#ffbe6e') +
          group('translate(' + sx + ' 0)',
            path('M-82 1 H72 L35 4 H-59Z M-42 6 H50 L72 9 H-63Z M-75 13 H35 L58 15 H-34Z M-35 19 H79 L25 22 H-67Z M-71 26 H41 L74 29 H-10Z M-47 34 H78 L-36 37Z M-91 45 L35 41 L76 44Z M-31 50 H57 L27 55Z', '#ffe693')) +
          pen('M9 10 H77 M109 28 H151 M177 11 H222 M276 19 H344 M327 7 H374 M653 11 H690 M712 26 H787 M833 8 H893 M891 34 H938 M968 16 H1001', '#ffbc79', 2.5)) +
        group('translate(' + (sx - radius * .95) + ' ' + (sun - radius * .38) + ')',
          path('M-26 -5 Q-16 -7 -12 0 Q-6 -4 1 -1 Q-7 -1 -13 5 Q-17 -2 -26 -5 M8 -11 Q15 -12 19 -8 Q23 -11 31 -10 Q24 -8 19 -4 Q16 -9 8 -11', '#712444'))
    }

    function table(y) {
      return group('translate(0 ' + y + ')',
        box(0, 0, 1000, 220, paint('table')) +
        box(0, -6, 1000, 10, '#451934') + box(0, -4, 1000, 3, '#ffbb5f') +
        path('M0 4 H475 L0 72Z M535 4 H731 L122 212 H0Z M805 4 H982 L379 184Z', '#ffaf543d') +
        path('M0 125 L482 58 L231 127 L562 108 L841 161 L1000 91 V235 H0Z', '#6d18444d') +
        pen('M0 12 H322 M704 12 H1000 M0 18 H139 M929 18 H1000', '#ffb466', 2))
    }

    function kiss(x, y, size, angle) {
      return group(place(x, y, size, angle),
        path('M-53 -4 C-29 -6 -26 -30 -4 -18 L1 -14 C17 -32 31 -8 53 -6 Q34 -2 23 -3 Q7 0 0 -1 Q-14 -4 -26 -2Z', '#cc183a') +
        path('M-49 0 Q-26 8 -8 4 Q10 7 28 1 L48 -2 C27 12 23 25 -4 23 Q-21 22 -33 10Z', '#e82b40') +
        path('M-36 -9 L-23 -12 L-30 -8 M-19 -16 L-14 -9 L-16 -17 M-12 8 L-7 19 L-8 9 M17 6 L14 16 L22 5 M26 -10 L32 -5 L32 -9', '#ff9868') +
        pen('M-41 -11 L-27 -20 M-19 20 L-12 23 M32 12 L42 4', '#dd283e', 1.7))
    }

    function invitation() {
      return group('translate(502 143) rotate(-7)',
        path('M-178 -25 L-9 -119 Q0 -125 12 -119 L178 -25 V104 H-178Z', '#821735', 5) +
        path('M-172 -23 L0 -116 L172 -23 L0 57Z', '#f9573e') +
        pen('M-166 -23 L0 -111 L167 -22', '#ffce68', 3) +
        path('M-154 -93 L145 -106 L155 69 L-147 78Z', '#55162e') +
        group('translate(0 -20) rotate(2)',
          box(-149, -89, 298, 173, paper, 4, 4) +
          path('M-146 -86 H145 L-146 -41Z', '#fff9dd') +
          path('M-146 9 L-2 68 L146 -6 V79 H-146Z', '#eea16c') +
          pen('M-124 -78 H124 Q124 -65 138 -65 V54 Q124 54 124 69 H-124 Q-124 54 -138 54 V-65 Q-124 -65 -124 -78Z', '#a65335', 2.5) +
          pen('M-132 26 V-59 L-118 -72 H-28 M28 -72 H118 L132 -59 V26 M-138 -78 H-116 L-138 -56Z M138 -78 H116 L138 -56Z', '#e1a34b', 2) +
          path('M-17 -68 L-24 -78 L-8 -74 L0 -84 L8 -74 L24 -78 L17 -68 L0 -60Z', '#be7333') +
          path('M0 -79 L5 -72 L0 -65 L-5 -72Z', ivory) +
          pen('M-98 -51 H-79 L-72 -56 L-65 -51 H-47 M47 -51 H65 L72 -56 L79 -51 H98', '#b56b38', 2.2) +
          // A hand-inked plus-one, with a brush flourish below the numeral.
          path('M-53 -15 H-36 L-33 -34 L-24 -35 L-27 -15 H-8 L-10 -6 H-28 L-31 12 L-40 13 L-37 -6 H-54Z M4 -32 Q26 -39 39 -50 L45 -48 L31 10 Q28 16 48 16 L46 21 H-6 L-5 16 Q13 16 15 10 L25 -32 L5 -26Z', '#532039') +
          path('M-79 32 Q-26 22 17 29 Q74 37 83 21 Q81 39 27 36 Q-37 29 -79 32Z', '#ac6139') +
          kiss(91, -8, .91, -19)) +
        path('M-177 -24 L-8 57 Q1 62 10 57 L177 -24 V102 H-177Z', ruby, 4) +
        path('M-174 -17 L-42 47 L-174 96Z M174 -17 L43 47 L174 96Z', '#ff5a3f') +
        path('M-176 100 L-22 31 Q0 20 24 31 L176 100Z', '#b61939', 3) +
        pen('M-170 -16 L-38 46 M170 -16 L38 46 M-159 98 L-18 35 Q0 27 20 35 L158 98', '#ffbc55', 3) +
        path('M-171 102 L1 45 L171 102Z', '#d72a39') +
        path('M-34 51 Q-39 30 -21 27 Q-13 15 4 22 Q28 16 30 35 Q44 43 33 60 Q35 80 13 80 Q-5 92 -18 79 Q-37 78 -34 51Z', '#8e1433', 3) +
        dot(0, 51, 26, '#e43536', 3, '#ff8745') + dot(0, 51, 21, '#a61833', 2, '#612039') +
        path('M0 65 C-4 60 -19 48 -12 42 Q-6 36 0 45 Q8 36 13 42 C19 49 6 59 0 65Z', '#ff8042') +
        pen('M-24 34 Q-17 23 -5 25 M15 71 L23 64', '#ffb85b', 3))
    }

    function wineGlass() {
      return group('translate(298 166) rotate(16)',
        oval(-231, 0, 14, 53, '#ffc58f77', 3.5) +
        path('M-232 -52 Q-224 -18 -209 -7 L-128 -7 Q-119 -8 -105 -22 V23 Q-118 8 -131 7 H-211 Q-226 19 -232 52 Q-219 1 -232 -52Z', '#efa280', 3.5) +
        pen('M-235 -43 Q-247 -27 -241 21 M-218 -5 H-129 L-119 -10', ivory, 4) +
        path('M2 -64 C-39 -64 -108 -60 -116 -14 C-132 52 -57 69 2 64Z', '#fbb58f85', 4) +
        path('M-112 -8 Q-58 -5 -5 -26 L6 49 L0 61 Q-113 65 -112 -8Z', '#8d0d39') +
        path('M-111 -8 Q-75 13 0 -5 L-3 -27 Q-47 -10 -111 -8', '#fa2841') +
        path('M-99 18 Q-69 45 -22 43 L-6 58 Q-75 58 -99 18', '#bd143a') +
        path('M-9 -57 Q-82 -55 -99 -25 L-79 -29 Q-58 -44 -14 -45Z', glint) +
        pen('M-109 -24 Q-88 -60 -14 -62 M-89 38 Q-63 56 -26 58', '#ffc57c', 4) +
        oval(0, 0, 19, 64, '#ff906844', 4) +
        path('M-16 -18 Q-4 -26 15 -22 L12 30 L3 61 Q-16 56 -16 -18Z', '#b30d38') +
        pen('M-13 -36 Q-3 -85 11 -43 M17 -17 Q20 25 9 49 M-8 51 L-13 33', ivory, 3.5) +
        path('M-1 14 Q13 15 22 36 L54 59 L4 65 Q17 45 -1 14', '#df1538') +
        pen('M9 24 Q16 45 39 48', '#ff755a', 3.5))
    }

    function lipstick() {
      return group('translate(807 178) rotate(-49)',
        path('M-18 -62 V-114 C-18 -126 18 -103 18 -84 V-57Z', ruby, 4) +
        path('M-15 -109 Q-13 -92 15 -81 V-68 L-15 -66Z', '#ff2a42') +
        path('M-17 -113 C-15 -126 19 -98 17 -86 Q-6 -89 -17 -113Z', '#ff8463', 2, '#a11b35') +
        pen('M-11 -98 V-71', '#ffb794', 4) +
        box(-23, -66, 46, 64, gold, 4, 4) +
        box(-19, -57, 7, 45, ivory) + box(10, -63, 5, 54, '#ac4531') +
        box(-28, -21, 56, 23, gold, 3, 3) +
        box(-31, -8, 62, 105, '#2b1c34', 6, 4) +
        box(-26, -4, 14, 95, '#6d3753', 2) + box(-23, -4, 3, 90, '#de755d') +
        box(9, -5, 16, 94, '#170f22') +
        box(-31, -3, 62, 14, gold, 2, 2.5) +
        pen('M-29 17 H28 M-27 89 H28', '#e88647', 2.5) +
        path('M-9 49 L0 34 L9 49 L0 64Z', gold) + path('M-4 49 L0 42 L4 49 L0 56Z', ink))
    }

    function plusOne() {
      return terrace(801, 68, 61) + sail(216, 91, .87) + sail(905, 88, .54) +
        frond(0, -16, 1.04, 8) + frond(-22, -9, .92, 40) +
        group('translate(1000 0) scale(-1 1)', frond(-10, -10, 1.13, 5) + frond(-12, -9, .85, 38)) +
        table(113) +
        path('M0 175 Q149 143 317 189 L321 125 L673 137 L721 249 L637 260 H0Z M617 235 L751 156 L929 229 L1000 207 V260 H657Z', '#571837') +
        oval(196, 209, 157, 21, '#411831') +
        invitation() +
        path('M-9 234 Q39 212 117 228 Q153 233 182 218 Q212 202 266 202 Q322 192 381 205 Q462 217 409 229 Q392 233 429 242 Q469 250 457 269 H-9Z', '#690f34', 3) +
        path('M-10 237 Q42 216 110 233 Q171 247 203 216 Q242 203 316 205 Q388 203 417 218 Q385 213 361 226 Q348 237 403 245 Q438 249 435 264 H-10Z', '#a80836') +
        path('M9 234 Q62 222 115 236 L77 235 Q61 230 9 234 M166 236 Q224 198 317 209 L236 218Z M317 238 Q345 238 373 252 L296 245Z', '#ed203d') +
        pen('M195 230 Q221 215 253 215 M22 234 L51 231 M359 214 L389 216 M273 249 H300', '#ff9b72', 3.5) +
        oval(433, 211, 13, 5, '#a91238', 2) + oval(393, 194, 7, 4, '#bf183a', 2) +
        wineGlass() +
        group('translate(952 169) rotate(30)',
          box(-29, -70, 58, 117, '#28182e', 7, 4) +
          box(-23, -65, 16, 106, '#693450', 3) + box(-20, -64, 4, 98, '#fd9069', 2) +
          box(-29, 28, 58, 10, gold, 1, 2) + oval(0, 45, 28, 6, '#160f22', 2)) +
        repeat(19, i => {
          const x = 680 + i * 19, y = 217 + 26 * Math.sin(i * .294)
          return oval(x + 2, y + 6, 12, 6, '#441735') + dot(x, y, 9.5, '#c97773', 2) +
            dot(x - 1, y - 2, 7, '#ffd79c') + dot(x - 3, y - 4, 3, glint)
        }) +
        lipstick() + star(96, 93, 10) + star(302, 105, 12) + star(353, 70, 8) +
        star(750, 145, 12, 8) + star(887, 213, 7) + star(529, 173, 7)
    }

    function microphone() {
      const chrome = paint('chrome')
      return group('translate(177 128) rotate(17)',
        // Weighted foot, stem and the brass swivel bracket.
        path('M-16 66 H16 V126 L46 137 Q54 141 54 156 H-54 Q-54 141 -46 137 L-16 126Z', chrome, 5) +
        box(-21, 93, 42, 17, gold, 3, 3) + pen('M-10 112 V127 L-41 142', ivory, 4) +
        path('M-84 -12 H-68 V29 Q-68 70 -18 70 H18 Q68 70 68 29 V-12 H84 V30 Q84 88 20 88 H-20 Q-84 88 -84 30Z', gold, 4) +
        pen('M-79 9 V30 Q-79 64 -47 78 M42 76 Q75 65 75 28', '#ffe995', 4) +
        box(-66, -101, 132, 160, '#382339', 43, 5) +
        box(-65, -102, 122, 158, chrome, 40, 4) +
        path('M23 -96 Q54 -88 54 -63 V22 Q54 42 23 51 Q40 37 40 22 V-61 Q40 -85 23 -96Z', '#784059') +
        path('M-60 -61 Q-58 -100 -14 -96 H14 Q-36 -91 -44 -55 L-54 27 L-60 12Z', '#fff7be') +
        path('M-57 -70 Q-44 -95 -21 -90 L14 -90 Q31 -87 36 -72Z', '#f8bf82') +
        repeat(5, i => box(-37 + i * 15, -90 + Math.abs(2 - i) * 2, 8, 17 - Math.abs(2 - i) * 2, ink, 4)) +
        repeat(6, i => {
          const y = -65 + i * 16
          return box(-54, y, 42, 10, ink, 5) + box(3, y, 41, 10, ink, 5) +
            pen('M-49 ' + (y + 11) + ' h32 M7 ' + (y + 11) + ' h31', '#fff6c1', 2)
        }) +
        repeat(5, i => box(-37 + i * 15, 31, 8, 16 - Math.abs(i - 2) * 2, '#382035', 4)) +
        pen('M-7 -67 V24 M-51 -84 Q-39 -97 -20 -97 H6', glint, 3) +
        path('M-5 -43 L9 -22 L-5 -1 L-19 -22Z', gold, 2.5) +
        path('M-5 -34 L2 -22 L-5 -10 L-12 -22Z', '#c12143', 2) +
        box(-87, -13, 22, 32, chrome, 5, 3) + box(62, -13, 27, 32, chrome, 5, 3) +
        pen('M-81 -9 V13 M81 -9 V14', ivory, 3) +
        dot(71, 3, 9, gold, 2.5) + pen('M68 6 L74 0', ink, 2.5) +
        pen('M-63 -48 V-18 M-49 42 Q-37 52 -22 52', '#ffec9e', 4))
    }

    function reel(x, phase) {
      return group('translate(' + x + ' 4) rotate(' + phase + ')',
        dot(0, 0, 33, '#99545a', 3) + dot(0, 0, 29, '#ffdda2', 2.5) +
        dot(0, 0, 21, ink, 2, '#b36a53') +
        repeat(6, i => group('rotate(' + i * 60 + ')',
          path('M-5 -23 V-14 L0 -12 L5 -14 V-23', '#ffe3ab', 1.6, '#a35c51') +
          pen('M-3 -22 V-16 H2', glint, 1.8))) +
        pen('M-25 -5 A25 25 0 0 1 -8 -24 M9 24 A25 25 0 0 0 25 6', glint, 3))
    }

    function screw(x, y, angle) {
      return group(place(x, y, 1, angle),
        dot(0, 0, 7.5, '#ab7b73', 2.5) + path('M-5 0 A5 5 0 0 1 5 0Z', '#ffe39e') +
        pen('M0 -4 V4 M-4 0 H4', ink, 2))
    }

    function cassette() {
      return group('translate(503 129) rotate(5.5)',
        box(-178, -97, 356, 209, '#17101f', 14, 5) +
        box(-178, -105, 356, 209, paint('tape'), 14, 5) +
        pen('M-174 84 V-90 Q-174 -101 -163 -101 H164 Q173 -101 174 -91', '#ffad6e', 4) +
        pen('M-169 91 H166 V-66', '#87536b', 2.5) +
        repeat(16, i => pen('M-170 ' + (-63 + i * 9) + ' h8 M162 ' + (-63 + i * 9) + ' h8', '#835368', 2.4)) +
        box(-156, -87, 312, 147, '#dc734f', 12, 4) +
        box(-155, -86, 310, 142, paper, 10) +
        path('M-155 -33 H155 V41 Q155 56 142 56 H-141 Q-155 56 -155 42Z', '#c31943') +
        box(-155, -30, 310, 18, '#ff6138') + box(-155, -12, 310, 17, '#ffb331') +
        box(-155, 5, 310, 10, '#ffdc69') + box(-155, 15, 310, 17, '#f76434') +
        pen('M-145 -39 H145 M-145 -35 H145', '#722340', 1.8) +
        // A felt-tip label in the paper strip, drawn as strokes to keep it font-free.
        box(-145, -77, 35, 33, '#3a2034', 4) +
        pen('M-136 -51 L-128 -71 L-120 -51 M-133 -57 H-123', ivory, 3.8) +
        pen('M-99 -48 H101', '#d48562', 1.5) +
        group('translate(1 -61) rotate(-3) skewX(-10)',
          pen('M-69 -12 L-42 -14 M-55 -13 L-56 12 M-24 -13 C-37 -14 -43 14 -29 13 C-16 13 -11 -13 -24 -13Z M-11 13 L0 -14 L10 12 M-6 4 L7 3 M38 -11 C22 -19 13 -6 22 -2 L32 2 C45 9 23 19 16 11 M42 -12 L68 -13 M55 -12 L54 13', '#372033', 4.5) +
          path('M-68 21 Q-24 13 61 19 L65 22 Q-28 18 -68 21Z', '#52223b')) +
        dot(127, -61, 13, '#9d1c37', 2.5) + dot(126, -62, 10, '#fe3a37') + dot(122, -66, 3.7, '#ffd29e') +
        box(-134, -34, 268, 80, '#81213c', 40, 3) +
        box(-134, -36, 268, 78, ink, 39, 3) +
        box(-128, -31, 256, 68, '#45283c', 34, 2, '#ab635c') +
        box(-50, -18, 100, 44, '#efa85c', 5, 3) +
        path('M-48 -16 H-19 Q-11 4 -19 24 H-48Z M48 -16 H33 Q27 4 33 24 H48Z', '#231628') +
        path('M-37 -16 L-10 -16 L-29 24 H-48Z M8 -16 H19 L0 24 H-10Z', '#fff7c552') +
        pen('M-30 -9 H30 M-30 17 H30', '#301929', 2) +
        repeat(7, i => box(-22 + 7 * i, -3, 2, i % 3 === 0 ? 13 : 7, '#50203c')) +
        reel(-91, 13) + reel(91, 41) +
        path('M-104 101 L-90 68 Q-88 65 -81 65 H81 Q88 65 90 68 L104 101Z', '#493047', 3) +
        pen('M-98 97 L-85 69 H85 L98 97', '#956078', 2.5) +
        repeat(4, i => pen('M-150 ' + (70 + 5 * i) + ' h41 M109 ' + (70 + 5 * i) + ' h41', '#805066', 2)) +
        [-1, 1].map(s => group('scale(' + s + ' 1)',
          dot(71, 86, 9, ink, 2.5, '#ca856a') + box(31, 79, 14, 15, ink, 4, 2, '#ca856a') +
          dot(71, 86, 4.5, '#110f1c'))).join('') +
        screw(0, 83, 24) + screw(-162, -89, 42) + screw(162, -89, -13) +
        screw(-162, 88, 3) + screw(162, 88, 27) +
        pen('M-157 106 H95 M101 106 H157', '#72415c', 2))
    }

    function coupe(x, y, size, angle, stain) {
      return group(place(x, y, size, angle),
        oval(0, 147, 45, 10, '#ffd89088', 3) +
        path('M-16 53 Q-6 61 -6 75 V125 Q-6 139 -31 146 Q0 153 31 146 Q6 140 6 125 V75 Q6 61 16 53Z', '#f3a578', 3) +
        pen('M-3 72 V127 Q-3 141 -24 145 M-35 149 Q-16 155 17 152', ivory, 3) +
        path('M-65 0 C-63 25 -44 46 -20 51 L-8 64 H8 L20 51 C44 46 63 25 65 0Z', '#ffe8ad69', 3.5) +
        path('M-58 12 Q-45 47 0 50 Q45 47 58 12Z', '#f57c2c') +
        path('M-44 15 Q-28 40 -7 46 Q17 45 45 15Z', '#ffbd33') +
        oval(0, 12, 58, 7, '#ffe178', 2, '#b64a2d') +
        oval(0, 0, 65, 8, '#fff3bb28', 3) +
        pen('M-61 -1 Q-26 -12 47 -4 M-50 13 Q-43 31 -21 40 M41 31 L48 20 M-8 52 H8', glint, 3.4) +
        dot(-10, 23, 3.2, glint) + dot(-18, 33, 2.6, glint) + dot(16, 29, 3.2, glint) +
        dot(4, 40, 2, glint) + dot(8, 5, 2.6, glint) + dot(-31, 7, 2.5, glint) +
        dot(-6, -12, 3.7, 'none', 1.7, glint) + dot(6, -32, 3.2, glint) + dot(16, -18, 2.1, glint) +
        (stain ? kiss(25, 4, .45, -5) : ''))
    }

    function recordedToast() {
      const cable = 'M130 219 C57 133 -27 174 8 217 C53 272 190 185 260 219 S276 287 196 264'
      const ribbon = 'M611 231 C682 254 764 240 828 203 C901 160 837 131 808 172 C766 234 915 275 1016 217'
      return terrace(830, 99, 73) + sail(699, 124, .78) + sail(978, 111, .6) +
        // Velvet stage curtains and a row of amber bulbs.
        path('M0 0 H618 Q550 61 399 66 L340 160 H0Z', paint('velvet')) +
        path('M0 0 H471 Q388 52 336 61 L299 157 H210 L246 26 L174 152 H91 L133 0 L40 150 H0Z', '#451b3c') +
        path('M0 0 H60 L3 157 H0Z M173 0 H222 L156 86Z M310 0 H364 Q339 35 245 94Z', '#a42d4a') +
        pen('M317 85 Q467 57 505 -4 M334 108 Q530 70 570 -4 M342 115 Q543 75 584 -4', '#e67948', 3.5) +
        group('translate(1000 0) scale(-1 1)', frond(-22, -9, 1.25, 6) + frond(-15, -13, .9, 37)) +
        path('M0 111 L61 105 L114 124 L205 103 L361 127 V162 H0Z', '#2f1933') +
        repeat(6, i => {
          const x = 25 + i * 55, y = 81 + Math.cos(i * 1.3) * 29
          return dot(x, y, 25, '#ff94442b') + dot(x, y, 14, '#ffad5255') +
            dot(x, y, 8, '#ffba53') + dot(x - 1, y - 1, 5, ivory)
        }) +
        table(144) +
        path('M0 191 L534 157 L897 181 L726 196 L1000 188 V260 H0Z', '#4b1a3e') +
        path('M0 236 Q121 205 257 222 L371 235 L533 233 L1000 250 V260 H0Z', '#2d1932') +
        path('M694 209 L789 195 L769 202 L898 208 L821 218 L737 220Z M863 230 L917 223 L1000 221 L974 235Z', '#b93c4a') +
        pen(cable, ink, 15) + pen(cable, '#83536a', 3.5) +
        microphone() +
        coupe(916, 64, 1.02, -13, true) + coupe(787, 65, 1.04, 13, false) +
        path('M260 225 L561 190 L700 242 L676 259 L316 242Z', '#180f21') +
        pen(ribbon, '#170f22', 13) + pen(ribbon, '#752844', 7) +
        path('M701 237 Q742 230 767 222 L758 234 L702 245Z M819 155 Q838 134 852 156 L849 164 Q837 143 819 155Z M829 220 Q855 238 900 238 L903 246 Q853 244 829 220Z', '#e47249') +
        cassette() +
        star(155, 37, 12, 14) + star(238, 135, 8) + star(396, 24, 9, 8) +
        star(651, 103, 6) + star(851, 79, 15) + star(873, 55, 6) + star(725, 115, 8) + star(955, 211, 7)
    }

    function rose(x, y, size, angle, light = false) {
      const shade = light ? '#cc4351' : '#9a123b'
      const mid = light ? '#ff9467' : '#eb263e'
      const rim = light ? '#ffe4a6' : '#ff8152'
      return group(place(x, y, size, angle),
        path('M-34 -8 Q-39 -25 -19 -28 Q-7 -42 10 -32 Q26 -35 29 -21 Q44 -12 34 4 Q40 17 21 24 Q17 38 -3 32 Q-20 39 -26 23 Q-43 19 -34 -8Z', shade, 3) +
        path('M-32 -11 Q-33 -25 -15 -25 Q-18 -14 -11 -8 Q-22 -8 -29 2Z M-15 -28 Q0 -42 15 -26 Q4 -29 -6 -21Z M11 -27 Q30 -32 29 -13 Q25 -6 15 -1 Q21 -14 11 -27Z M27 -4 Q39 -8 34 6 Q23 19 3 19 Q20 9 27 -4Z M-30 4 Q-23 0 -12 3 Q-11 13 3 19 Q-21 23 -30 4Z M-18 25 Q6 27 16 21 Q11 36 -9 31Z', mid) +
        path('M-16 -17 C-3 -28 19 -20 11 -8 C6 -4 0 -7 -3 -12 Q4 -8 8 -13 Q-1 -19 -10 -12 Q-8 -6 0 -3 Q-11 -1 -16 -17Z M-9 0 Q1 4 14 -6 Q13 5 0 11Z', rim) +
        pen('M-31 -14 Q-29 -23 -19 -23 M-12 -29 Q-2 -34 5 -31 M21 -23 Q28 -19 25 -14 M-26 7 Q-22 14 -12 15 M12 18 L23 14', rim, 3.5))
    }

    function flower(x, y, size, angle) {
      return group(place(x, y, size, angle),
        repeat(5, i => group('rotate(' + i * 72 + ')',
          path('M-3 1 C-21 -10 -16 -35 1 -31 Q19 -26 5 -2 L0 4Z', paper, 2.5) +
          path('M-2 0 Q-10 -9 -6 -22 Q-5 -12 5 -4Z', '#ff9972'))) +
        dot(0, 0, 7.5, '#d24933', 2) + dot(-2, -2, 4.5, '#ffca44'))
    }

    function leaf(x, y, size, angle) {
      return group(place(x, y, size, angle),
        path('M0 0 Q-40 -35 -3 -104 Q29 -55 0 0Z', '#18434c', 3) +
        path('M-2 -95 Q17 -52 1 -8 Q-9 -52 -2 -95Z', '#2a7970') +
        path('M-6 -87 Q-24 -49 -12 -32 L-4 -46 L-13 -44Z', '#34736a') +
        pen('M0 -5 L-3 -76 M-3 -40 L8 -56', '#e7aa55', 2))
    }

    function bouquet() {
      const spray = pen('M0 0 Q-7 -50 11 -78 M-1 -21 L-20 -44 M1 -45 L19 -56', '#633033', 3) +
        dot(12, -79, 6, ivory, 2) + dot(-21, -47, 6.5, '#ffbb82', 2) +
        dot(20, -58, 5, ivory, 2) + dot(-3, -63, 4.5, '#ffdbaf', 2)
      return path('M-16 214 Q127 187 237 213 L306 254 L5 275Z', '#321a36') +
        path('M103 212 Q142 165 234 203 C270 220 304 235 354 221 L325 243 L336 257 Q287 258 242 234 Q210 218 182 239Z', paper, 3.5) +
        path('M246 228 Q277 243 326 236 L314 243 L325 251 Q281 246 246 228Z', '#d67163') +
        path('M12 244 L-20 160 Q48 87 124 105 Q222 99 259 205 Q216 255 12 244Z', '#241932', 3) +
        leaf(69, 163, 1.31, -32) + leaf(100, 160, 1.18, 8) + leaf(119, 162, 1.06, 39) +
        leaf(172, 171, 1.17, 51) + leaf(196, 195, 1.04, 78) + leaf(153, 222, .94, 106) +
        leaf(77, 188, 1.21, -74) + leaf(75, 204, 1.13, -105) + leaf(104, 210, 1.08, -136) +
        group(place(32, 129, 1, -24), spray) + group(place(178, 160, 1, 21), spray) +
        group(place(225, 187, .88, 55), spray) +
        rose(48, 132, .93, -20, true) + rose(119, 117, .9, 26) +
        flower(164, 141, 1.1, 13) + rose(209, 171, 1.06, -23) +
        rose(132, 194, 1.52, 17, true) + flower(16, 189, 1.1, 25) +
        rose(70, 181, 1.43, -14) + flower(96, 238, .95, 11) +
        rose(15, 243, 1.19, 34) + rose(164, 242, .91, 18) +
        flower(205, 215, .83, 25) + leaf(203, 237, .92, 123) +
        path('M221 224 C215 189 267 171 277 199 Q284 226 240 228 Q273 230 281 267 H236Z', paper, 3.5) +
        path('M235 219 Q262 184 270 201 Q279 217 235 219 M240 234 Q254 241 261 262 H245Z', '#b35458') +
        path('M190 219 Q155 211 157 237 Q163 257 185 247 L203 233 L194 258 L177 270 H223 L234 224Z', paper, 3.5) +
        path('M201 225 Q164 221 165 237 Q170 253 201 225 M221 235 L213 262 H194Z', '#de7d64') +
        box(201, 214, 36, 27, gold, 8, 3.5) + dot(220, 226, 8, ruby, 2.5)
    }

    function cake() {
      const dove = path('M-45 0 L-57 -12 L-36 -9 Q-52 -21 -48 -42 Q-34 -36 -21 -20 Q-21 -38 -10 -36 Q-1 -35 -4 -24 L-12 -18 Q-16 5 -37 -3Z', ivory, 3) +
        path('M-45 -34 Q-40 -17 -21 -13 L-31 -12 Q-41 -17 -45 -34 M-35 -7 Q-19 -5 -14 -19 Q-16 -3 -35 -7', '#efa277') +
        path('M-6 -30 L2 -26 L-6 -23Z', '#f79832', 1.8) + dot(-10, -31, 2, ink)
      const tier = path('M-106 0 V57 Q-102 70 0 71 Q102 70 106 57 V0Z', paper, 4) +
        path('M62 7 L104 0 V56 Q98 64 43 67 Q72 43 62 7Z', '#e59275') +
        path('M-101 3 L-83 8 V61 L-100 56Z', '#fff8d8') +
        path('M-105 46 Q0 70 105 46 V57 Q0 80 -105 57Z', gold, 2, '#8e3b39') +
        oval(0, 0, 106, 14, '#ffe7b0', 3.5) +
        oval(0, -2, 92, 8, '#d17b67') +
        repeat(6, i => {
          const x = -102 + i * 34, y = 16 - (i - 2.5) ** 2 * 1.27
          return group(place(x, y), pen('M0 0 Q17 35 34 0', '#994957', 6) +
            pen('M0 -2 Q17 30 34 -2', '#fff9d6', 5) +
            dot(17, 25, 3.5, '#bc6340') + dot(17, 24, 2.3, '#ffdf6f'))
        }) +
        repeat(13, i => dot(-101 + i * 16.8, 15 - (i - 6) ** 2 * .255, 4.9, '#fff3cd', 1.4, '#a1584c'))
      return group('translate(858 0)',
        oval(5, 245, 128, 13, '#611834') +
        path('M-25 210 L-14 228 Q-12 236 -65 240 V249 H65 V240 Q12 236 14 228 L25 210Z', gold, 4) +
        oval(0, 245, 65, 8, gold, 3) +
        oval(0, 210, 133, 18, '#b34238', 4) + oval(0, 204, 133, 18, gold, 3) +
        group('translate(0 137)', tier) + group('translate(0 87) scale(.71 .84)', tier) +
        leaf(-25, 85, .58, -56) + leaf(24, 85, .51, 61) +
        group('translate(0 80)', dove + group('scale(-1 1)', dove) +
          path('M0 -41 C-7 -47 -17 -53 -10 -60 Q-4 -64 0 -57 Q6 -65 12 -59 Q18 -53 0 -41Z', ruby, 2.5)) +
        rose(-25, 84, .43, -12) + rose(2, 87, .4, 33, true) + flower(26, 83, .4, 7) +
        leaf(76, 127, .49, 41) + leaf(87, 132, .56, 70) + rose(82, 130, .67, 24) +
        flower(61, 143, .46, -19) + rose(102, 151, .43, 22, true) +
        leaf(-85, 188, .48, -54) + leaf(-77, 196, .6, 32) + rose(-85, 187, .72, -14) +
        rose(-57, 204, .51, 32, true) + flower(-111, 199, .55, 11))
    }

    function altar() {
      const curtain = path('M125 -6 H291 Q301 44 260 111 Q292 135 296 205 H179 Q170 167 224 111 Q179 66 125 -6Z', paper, 4) +
        path('M135 0 H180 Q212 75 235 104 Q210 84 135 0 M223 0 H249 Q264 41 245 102 Q244 49 223 0 M232 114 L245 115 Q219 149 217 203 H187 Q198 145 232 114 M252 116 Q287 145 290 191 L269 165Z', '#ef8b67') +
        path('M256 104 Q287 38 277 -6 H291 Q300 43 256 104 M251 112 Q236 149 241 198 L259 204Z', '#b9555b') +
        pen('M184 0 Q211 59 240 100 M256 0 Q267 40 251 102 M246 120 Q232 144 227 177', glint, 4) +
        path('M220 101 L266 103 L264 122 L221 117Z', gold, 3) +
        leaf(249, 119, .55, 37) + leaf(252, 117, .46, 86) +
        rose(242, 111, .55, 8) + flower(264, 124, .41, 31) +
        frond(3, -13, 1.24, 10) + frond(-22, -9, 1.12, 42)
      return pen('M222 196 A278 278 0 0 1 778 196', ink, 27) +
        pen('M222 196 A278 278 0 0 1 778 196', gold, 19) +
        pen('M221 196 A279 279 0 0 1 779 196', '#8e3943', 5) +
        pen('M241 196 A259 259 0 0 1 759 196', '#ffc854', 4.5) +
        curtain + group('translate(1000 0) scale(-1 1)', curtain)
    }

    function pillow() {
      const cord = 'M291 228 Q374 243 500 242 Q636 246 709 228'
      const tassel = dot(0, 0, 8, gold, 2) +
        path('M-5 5 Q-16 19 -16 49 L10 54 Q14 26 5 5Z', gold, 3) +
        pen('M-1 13 L-7 46 M4 15 L4 47', '#aa472c', 2.5) + box(-8, 3, 16, 7, '#ec8340', 2, 2)
      return path('M281 176 Q304 190 342 181 Q500 148 658 181 Q696 190 719 176 Q697 208 710 228 Q697 244 731 271 H269 Q301 246 290 228 Q303 208 281 176Z', paint('velvet'), 5) +
        path('M292 185 L372 218 L330 190 Q496 158 659 184 L616 204 L706 185 L684 206 Q616 232 507 228 L336 222Z', '#bf3552') +
        path('M296 202 L369 227 L311 221 L328 234 L293 227Z M700 197 L626 227 L684 221 L651 235 L708 225Z M299 234 L386 249 L340 246 L355 260 H310Z M685 235 L608 255 L669 247 L651 267 H715Z', '#3e193b') +
        path('M307 187 Q433 174 491 201 L407 191 L344 199 M684 189 L593 205 L644 189Z', '#fc6456') +
        pen(cord, ink, 10) + pen(cord, gold, 6) +
        pen('M346 236 Q464 246 567 242', ivory, 2) +
        group('translate(291 228) rotate(15)', tassel) + group('translate(709 228) rotate(-17)', tassel) +
        oval(500, 217, 146, 14, '#5e1536') + oval(504, 220, 94, 10, '#36142d')
    }

    function band(center) {
      return group('translate(' + center + ' 139)',
        dot(2, 5, 74, 'none', 28, ink) + dot(0, 0, 74, 'none', 29, ink) +
        dot(0, 0, 74, 'none', 23, paint('band')) +
        path('M-79 -31 L-59 -23 L-63 -10 L-84 -12Z M-51 -68 L-39 -50 L-32 -54 L-42 -74Z M50 -68 L39 -50 L52 -36 L70 -48Z M-16 84 L-12 62 L0 63 L3 85Z', '#fff4a1') +
        path('M-83 18 L-61 16 L-56 30 L-75 40Z M74 -41 L55 -31 L61 -18 L81 -24Z M20 82 L13 61 L27 57 L38 76Z', '#be4926') +
        dot(0, 0, 64.5, 'none', 2.5, '#a53b20') +
        pen('M-77 -25 A81 81 0 0 1 24 -77 M79 -16 A81 81 0 0 1 68 44', glint, 4.5) +
        pen('M-29 59 A66 66 0 0 0 52 41 M-70 39 A80 80 0 0 0 -37 71', '#ffde6e', 4) +
        pen('M-80 -3 L-80 8 M-8 -78 Q4 -80 11 -78', ivory, 3))
    }

    function diamond() {
      return group('translate(552 139) rotate(17) translate(0 -72)',
        path('M-24 0 L-34 -26 H34 L24 0 L14 9 H-14Z', gold, 4) +
        path('M-43 -34 L-24 -54 H24 L43 -34 L0 3Z', '#ffe6d4', 5) +
        path('M-41 -34 H-18 L0 0Z', '#ce6d91') +
        path('M41 -34 H18 L0 0Z', '#7b447c') +
        path('M-23 -52 L-17 -34 L0 -53 L17 -34 L23 -52Z', glint) +
        path('M-23 -52 L-40 -35 L-17 -34Z M0 -52 L-17 -34 H17Z', '#ffd395') +
        path('M23 -52 L40 -35 L17 -34Z M-16 -32 H14 L-5 -23Z', '#a8d7dc') +
        path('M0 0 L-16 -33 L-1 -22 L12 -33Z', glint) +
        path('M14 -33 L33 -33 L5 -10Z', '#ab83ba') +
        pen('M-41 -34 H41 M-23 -52 L-17 -34 L0 1 L17 -34 L23 -52 M-17 -34 L0 -53 L17 -34', '#6a3b54', 2) +
        path('M-36 -30 L-25 -26 L-14 -5 L-22 1Z M36 -30 L25 -26 L14 -5 L22 1Z', gold, 2.5) +
        dot(-32, -28, 5, '#ffe482', 2.5) + dot(32, -28, 5, '#ffe482', 2.5) +
        pen('M-19 -50 H3 M-9 -30 L-1 -12', glint, 3))
    }

    function wedding() {
      const left = band(448)
      // Repaint just the upper crossing to thread one band through the other.
      const rings = left + band(552) + '<g clip-path="url(#' + id + 'cross)">' + left + '</g>' + diamond()
      return terrace(496, 143, 101) + sail(328, 162, .87) + sail(674, 157, .62) +
        altar() + table(190) + pillow() + bouquet() + cake() + rings +
        star(387, 89, 15, 14) + star(413, 64, 6) + star(549, 26, 15, 8) +
        star(619, 42, 9) + star(601, 195, 11, -7) + star(238, 216, 8) + star(939, 87, 6)
    }

    const frame = scene === 0 ? plusOne() : scene === 1 ? recordedToast() : wedding()
    return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 1000 260" preserveAspectRatio="xMidYMid slice" overflow="hidden" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>' +
      defs + '</defs>' + frame + '</svg>'
  }
}

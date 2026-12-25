(() => {
  const edition = 'sleeve-' + Math.random().toString(36).slice(2) + '-';
  let impression = 0;

  // Ground, key ink, second ink, paper, spot color.
  const inks = [
    ['#3266bc', '#112945', '#77c5e1', '#fff1cd', '#ffbd47'],
    ['#ed682c', '#29202a', '#b43621', '#ffe8b1', '#ffbd43'],
    ['#ffe9ae', '#153447', '#e9a629', '#fff6d8', '#d9472f'],
    ['#ee7967', '#482236', '#bd3940', '#ffeac5', '#ffbc55'],
    ['#87d8bb', '#123c4b', '#29969a', '#fff5db', '#ff8152'],
    ['#60378b', '#211537', '#a16ae1', '#8cf9df', '#ff639f'],
    ['#ef8aa3', '#5a2143', '#c44169', '#fff1cd', '#ffbf52'],
    ['#de3937', '#211d30', '#991f35', '#ffe6ad', '#ff7950']
  ];

  const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
  const path = (d, fill, stroke = 'none', w = 0) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line = (d, ink, w) => path(d, 'none', ink, w);
  const circle = (x, y, r, ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/>`;
  const oval = (x, y, rx, ry, ink) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${ink}"/>`;
  const box = (x, y, w, h, ink, r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${ink}"/>`;
  const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
  const spark = (x, y, size, ink) => group(`translate(${x} ${y}) scale(${size / 10})`,
    path('M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12', ink));

  window.sleeve = function sleeve(id) {
    const n = Number(id);
    const [ground, dark, mid, paper, spot] = inks[n] || inks[0];
    const key = edition + (++impression);
    const dots = `url(#${key}-dots)`;
    const flecks = `url(#${key}-flecks)`;
    let art;

    switch (n) {
      default:
      case 0: { // Rain falling onto a tilted keyboard.
        art = circle(174, 54, 38, spot) +
          repeat(11, i => line(`M${i * 28 - 4} -5l-32 64m20-1l-45 89m21-5l-23 46`, mid, 2.5)) +
          path('M-8 98Q-5 60 33 65C39 9 122 6 132 58Q166 48 177 81Q206 74 219 103H-8Z', dark) +
          path('M-7 76Q8 47 39 54C50 3 121 11 131 51Q169 39 180 81H-7Z', paper) +
          path('M-6 69Q18 53 43 63Q45 40 77 30Q53 49 64 66Q101 54 116 81H-6Z', dots) +
          repeat(6, i => group(`translate(${19 + i * 39} ${i % 2 ? 110 : 122}) rotate(19)`,
            path('M0-14C-2-9-9 1-9 6A9 9 0 0 0 9 6Q9 0 0-14Z', i === 3 ? spot : mid))) +
          group('rotate(-14 120 174)',
            box(-36, 144, 320, 145, dark) +
            repeat(11, i => box(-19 + i * 26, 150, 23, 80, paper, 2)) +
            repeat(10, i => [0, 1, 3, 4, 5].includes(i % 7)
              ? box(i * 26 - 2, 148, 15, 48, dark, 1) + box(i * 26 + 1, 184, 9, 6, ground)
              : '') +
            line('M-30 221H280', mid, 5) + box(-32, 224, 320, 6, dots));
        break;
      }
      case 1: { // Steam, headlamp and a fan of rails.
        art = circle(145, 105, 94, spot) + circle(145, 105, 88, dots) +
          repeat(5, i => box(0, 113 + 13 * i, 240, 3 + i, mid)) +
          path('M142 62Q113 57 112 39Q79 47 65 34Q30 49-9 33V-4H86Q118 0 121 16Q155 20 142 62', paper) +
          path('M-5 23Q29 36 57 21Q76 38 101 30Q77 46 62 37Q30 52-5 36Z', dots) +
          path('M0 204L126 165L240 203V244H0Z', dark) +
          path('M-5 230L100 180L112 181L38 240H0ZM153 179L168 179L254 232V240H216Z', spot) +
          path('M20 97H80V81H100V150H22ZM14 97L21 86H86V97Z', dark) +
          box(30, 104, 20, 25, paper) + box(56, 104, 12, 25, spot) +
          path('M13 144H72V103H157V166H17ZM127 96L118 64H112V52H168V64H162L155 96Z', dark) +
          box(120, 59, 40, 4, ground) + box(83, 78, 20, 29, dark, 8) +
          repeat(3, i => circle(34 + 35 * i, 166, 19, dark) + circle(34 + 35 * i, 166, 12, ground) +
            circle(34 + 35 * i, 166, 7, dark)) +
          line('M30 166L104 166', paper, 4) +
          circle(142, 128, 50, dark) + circle(142, 128, 42, ground) + circle(142, 128, 38, dark) +
          circle(142, 122, 22, spot) + circle(142, 122, 16, paper) +
          path('M93 161H190L214 207H68Z', dark) +
          box(87, 163, 109, 8, mid) +
          repeat(7, i => line(`M${105 + i * 12} 177L${87 + i * 18} 199`, ground, 5)) +
          line('M0 136H58M0 147H43', paper, 3);
        break;
      }
      case 2: { // A striped tower casting two wedges of light.
        art = circle(121, 106, 90, mid) + circle(121, 106, 90, dots) +
          path('M0 19L118 64L240 19V103L120 73L0 103Z', paper) +
          path('M0 154L37 142L84 164L149 145L196 151L240 135V240H0Z', mid) +
          path('M85 184L104 78H139L157 184Z', paper, dark, 5) +
          path('M102 95L138 79L142 102L97 124ZM93 148L146 122L151 147L88 177Z', spot) +
          path('M130 82H138L155 182H130Z', dots) +
          path('M87 49L118 28V18H124V28L155 49ZM95 75H147L140 85H101Z', dark) +
          box(101, 48, 40, 29, dark) + box(108, 51, 26, 22, paper) +
          circle(121, 62, 9, mid) + box(115, 149, 12, 30, dark, 6) +
          path('M0 192L36 181L53 185L83 164L110 176L152 165L188 186L218 181L240 193V240H0Z', dark) +
          repeat(3, i => line(`M${-35 + i * 12} ${199 + i * 16}q15 14 31 0q15-14 31 0q15 14 31 0q15-14 31 0q15 14 31 0q15-14 31 0q15 14 31 0q15-14 31 0q15 14 31 0`, i === 1 ? mid : paper, 4)) +
          line('M21 115q10-4 18 5q6-10 18-9M175 36q8-2 14 4q6-9 16-9', dark, 4);
        break;
      }
      case 3: { // Diner china and a record for a saucer.
        art = circle(111, 106, 90, mid) + circle(111, 106, 90, dots) +
          box(0, 161, 240, 80, paper) +
          repeat(3, j => repeat(7, i => box(i * 44 - (j % 2) * 22, 161 + j * 27, 22, 27, ground))) +
          oval(119, 190, 110, 31, dark) + oval(119, 188, 94, 24, mid) +
          oval(119, 187, 89, 21, dark) + oval(119, 186, 72, 17, spot) +
          line('M169 119C231 77 233 165 168 160', dark, 25) +
          line('M169 119C231 77 233 165 168 160', paper, 15) +
          path('M39 106Q41 182 87 190H137Q177 181 182 106Z', paper, dark, 5) +
          path('M42 112Q67 130 72 150Q88 181 127 188H86Q48 180 42 112', spot) +
          oval(110, 105, 74, 23, dark) + oval(110, 104, 69, 19, paper) +
          oval(110, 108, 61, 13, dark) + line('M66 107Q85 100 105 102', ground, 4) +
          path('M77 88C99 59 44 58 86 21C72 51 127 58 77 88M114 94C146 55 81 60 131 9C108 49 175 51 114 94M149 88C170 61 133 60 166 32C152 57 198 65 149 88', paper) +
          path('M108 174Q133 158 122 144Q114 136 106 144A8 8 0 1 1 97 153Q90 135 113 133C142 132 144 168 108 174', mid) +
          circle(141, 143, 4, mid) + circle(141, 157, 4, mid) +
          spark(31, 62, 12, paper) + spark(201, 60, 16, spot);
        break;
      }
      case 4: { // A wheeling gull above the tide.
        art = circle(143, 103, 78, spot) +
          path('M65 103H221A78 78 0 0 1 65 103', dots) +
          path('M0 173Q38 187 86 176T167 174T240 166V240H0Z', mid) +
          repeat(4, i => line(`M${-24 + i * 6} ${183 + i * 16}q30 10 69 0t68 0t70 0t72 0`, i % 2 ? dark : paper, 4)) +
          path('M114 119Q144 52 230 19L199 61L182 63L186 70L171 75L160 104L140 128Z', dark) +
          path('M124 110Q144 74 193 48L162 76L144 113Z', paper) +
          path('M17 161L65 128L100 113Q65 67 5 35Q83 29 136 102Q155 114 171 99Q193 81 207 105L235 117L202 120Q189 125 178 122Q135 155 86 144L54 164L53 151Z', paper, dark, 4.5) +
          path('M6 35Q56 28 90 61L62 53L77 69L48 55L59 69ZM17 161L56 134L72 132L53 151ZM78 142Q120 139 143 123L168 126Q124 157 78 142', dark) +
          path('M207 105L235 117L203 117Z', spot, dark, 3) + circle(193, 104, 3.5, dark) +
          line('M20 96Q52 106 72 98M8 106Q34 116 54 113', paper, 3) +
          line('M82 23q9-2 16 6q6-10 17-11', dark, 4);
        break;
      }
      case 5: { // A two-tone cabinet beneath a striped neon sun.
        art = circle(119, 110, 98, spot) + circle(119, 110, 98, dots) +
          repeat(8, i => box(0, 75 + i * 15, 240, 3 + i, ground)) +
          box(0, 177, 240, 63, dark) +
          repeat(9, i => line(`M120 159L${i * 56 - 104} 244`, mid, 2)) +
          line('M0 183H240M0 195H240M0 215H240', mid, 2) +
          path('M45 42L83 23H193L202 60L191 79L192 129L208 148L188 214L149 230H42L48 173L33 158L51 130L57 78Z', dark) +
          path('M156 47L188 31L196 59L184 78L186 131L201 150L182 207L155 219L167 167L153 148L167 76Z', spot) +
          path('M177 66L190 49L179 94L180 137L192 151L172 175L180 153L169 142Z', mid) +
          path('M52 46H149L157 69H58Z', mid) +
          line('M68 58H94M115 58H140', paper, 4) + spark(105, 57, 8, paper) +
          box(62, 76, 91, 61, paper, 9) + box(67, 81, 81, 51, dark, 6) +
          group('translate(80 88)', ['010000010','001000100','011111110','110111011','111111111','101111101','001000100'].map((row, y) =>
            repeat(row.length, x => row[x] === '1' ? box(x * 6, y * 5, 6, 5, paper) : '')).join('')) +
          path('M54 141H148L159 159H41Z', mid) + box(68, 137, 5, 15, dark) +
          circle(70, 136, 8, spot) + oval(117, 151, 9, 4, paper) + oval(137, 150, 8, 4, spot) +
          path('M55 171H157L144 222H48Z', ground) + box(91, 178, 26, 27, dark, 3) +
          box(101, 184, 5, 12, spot) + spark(24, 75, 12, paper) + spark(217, 96, 13, paper);
        break;
      }
      case 6: { // A carved carousel pony in mid-leap.
        art = circle(121, 128, 96, mid) + circle(121, 128, 94, dots) +
          box(116, 0, 14, 240, dark) + box(119, 0, 8, 240, spot) +
          repeat(12, i => line(`M119 ${i * 21 + 7}l8-6`, paper, 4)) +
          repeat(6, i => path(`M${i * 40} 0v15q20 31 40 0V0Z`, i % 2 ? paper : spot, dark, 3)) +
          path('M77 113C15 82 36 160 4 145C14 182 46 173 53 149Q61 127 85 138', dark) +
          line('M24 161C46 155 32 115 64 121', spot, 5) +
          path('M118 109Q121 74 98 77Q118 56 135 65Q144 39 177 58L161 117Z', dark) +
          path('M73 109Q94 101 125 111Q135 83 155 70L153 47L170 62L181 46L182 73L211 103Q214 116 199 122L171 110L153 133L181 128L205 159L191 168L174 148L151 154L165 182L195 187L191 201L153 195L132 158L96 153L73 169L82 200L65 206L48 165L65 145Q48 123 73 109Z', paper, dark, 5) +
          path('M78 108Q104 105 129 111L118 140L92 143Z', spot, dark, 4) +
          path('M86 109H122L112 130H96Z', mid) + circle(104, 119, 5, paper) +
          path('M153 75Q170 82 185 70L172 62Z', dark) + circle(177, 85, 4, dark) +
          line('M202 95L190 118M164 121L142 99', mid, 6) +
          path('M58 195L79 188L83 203L65 208ZM181 184L197 187L192 203L178 200ZM184 158L198 148L207 160L192 170Z', dark) +
          spark(52, 69, 18, paper) + spark(87, 53, 8, spot) + spark(211, 52, 11, paper) +
          spark(25, 197, 10, paper) + spark(108, 188, 12, spot);
        break;
      }
      case 7: { // A pulse over the sleeping city.
        const heart = 'M120 196C98 176 25 134 25 86C25 35 86 23 120 66C154 23 215 35 215 86C215 134 142 176 120 196Z';
        art = repeat(24, i => group(`rotate(${i * 15} 120 110)`,
          path('M116 29L110-60H130L124 29Z', mid))) +
          group('translate(0 8)', path(heart, mid)) + path(heart, dark) +
          path('M120 182Q65 146 46 110Q72 137 120 142Q169 137 194 108Q176 146 120 182', dots) +
          path('M81 57A24 24 0 1 0 105 86A22 22 0 0 1 81 57', paper) +
          spark(159, 76, 10, spot) + spark(183, 62, 6, paper) + spark(103, 69, 4, paper) +
          line('M-6 119H66L79 103L94 136L117 83L137 152L155 111L166 119H246', ground, 13) +
          line('M-6 116H66L79 100L94 133L117 80L137 149L155 108L166 116H246', paper, 7) +
          path('M0 167H21V185H34V163H49V194H72V209H93V203H111V217H135V198H156V189H177V173H193V188H205V158H226V182H240V240H0Z', dark) +
          repeat(13, i => box(i * 19 + 4, 219 + (i % 3) * 5, 6, 6, i % 4 ? ground : paper)) +
          line('M41 164V148M215 163V138', dark, 3) + circle(215, 138, 3, paper);
        break;
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="100%" height="100%" aria-hidden="true" focusable="false" stroke-linejoin="round" overflow="hidden">
      <defs>
        <pattern id="${key}-dots" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <circle cx="2.5" cy="2.5" r="1.15" fill="${dark}" opacity=".46"/>
        </pattern>
        <pattern id="${key}-flecks" width="61" height="57" patternUnits="userSpaceOnUse" patternTransform="rotate(17)">
          <path fill="${paper}" d="M4 5h1v2H4zM17 38h3v.8h-3zM28 17h1v1h-1zM46 51h2v1h-2zM54 23h1v2h-1zM33 33h1v2h-1z"/>
          <path fill="${dark}" d="M4 25h2v1H4zM29 43h1v2h-1zM49 8h1v1h-1zM23 7h2v1h-2zM41 21h2v1h-2zM10 54h1v2h-1z"/>
        </pattern>
      </defs>
      ${box(0, 0, 240, 240, ground)}${art}
      <rect width="240" height="240" fill="${flecks}" opacity=".32"/>
    </svg>`;
  };
})();

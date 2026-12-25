// All lettering and print plates travel with the ticket, including in an SVG download.
function runSouvenir({mood, name, titles, date, serial}) {
  const pine = '#132e2b', cream = '#fff1d2';
  const [accent, plate] = mood === 'rush' ? ['#ff744f', '03'] :
    mood === 'puzzle' ? ['#ffcd67', '02'] : ['#a8d7b4', '01'];
  const serif = "Georgia, 'Times New Roman', serif";
  const mono = "'Courier New', Courier, monospace";
  const xml = value => String(value)
    .replace(/[^\u0009\u000a\u000d\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
  const path = (d, fill = pine, stroke = 'none', width = 1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const line = (d, width = 1, ink = pine) => path(d, 'none', ink, width);
  const circle = (x, y, r, fill = pine, stroke = 'none', width = 1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const star = (x, y, r, ink = cream) =>
    `<path transform="translate(${x} ${y}) scale(${r / 10})" fill="${ink}" d="M0 -10Q1 -1 9 0Q1 1 0 10Q-1 1 -9 0Q-1 -1 0 -10Z"/>`;
  const label = (x, y, text, size, tracking = 2, ink = pine, anchor = 'middle') =>
    `<text x="${x}" y="${y}" font-size="${size}" letter-spacing="${tracking}" fill="${ink}" text-anchor="${anchor}">${xml(text)}</text>`;

  // Use conservative widths for common print faces. Native SVG fitting keeps
  // unusually long words intact without needing a browser to measure them.
  function emWidth(value) {
    return Array.from(String(value)).reduce((sum, ch) => sum +
      (/[ilI.,'!:| ]/.test(ch) ? .38 : /[mwMW]/.test(ch) ? 1.1 :
        /[a-z0-9]/.test(ch) ? .65 : /[A-Z]/.test(ch) ? .82 : 1.1), 0);
  }

  function fitted(x, y, value, size, width, attrs = '') {
    const fit = emWidth(value) * size > width
      ? ` textLength="${width}" lengthAdjust="spacingAndGlyphs"` : '';
    return `<text x="${x}" y="${y}" font-size="${size}"${fit} ${attrs}>${xml(value)}</text>`;
  }

  function gameTitle(title) {
    const width = 442;
    const size = titles.length === 5 ? 20 : 22;
    const units = emWidth(title);
    if (units * 15 > width) {
      // Prefer two balanced lines over compressing an entire long phrase.
      const words = title.split(/\s+/);
      let split = 0, distance = units;
      for (let i = 1, left = 0; i < words.length; i++) {
        left += emWidth(words[i - 1]) + .38;
        const delta = Math.abs(units / 2 - left);
        if (delta < distance) {
          split = i;
          distance = delta;
        }
      }
      if (split) {
        const small = titles.length === 5 ? 14 : 17;
        return fitted(339, -3, words.slice(0, split).join(' '), small, width) +
          fitted(339, small - 1, words.slice(split).join(' '), small, width);
      }
    }
    return fitted(339, 7, title, Math.min(size, Math.max(16, Math.ceil(width / units))), width);
  }

  // The three plates share a 172 × 184 image area and the same three inks.
  function balloon() {
    const cloud = (x, y, scale) => `<g transform="translate(${x} ${y}) scale(${scale})">
      ${path('M0 0Q1 -10 12 -9C12 -24 35 -26 38 -11Q52 -14 55 0Z', cream, pine, 1.5)}
      ${line('M9 -4H36M4 4H42M20 8H51M27 -15Q33 -14 34 -9')}
    </g>`;
    return `
      ${path('M0 0H172V184H0Z', accent)}
      <g opacity=".36">${repeat(15, i => line(`M0 ${6 + 8*i}H172`, .7))}</g>
      ${circle(86, 74, 66, cream)}
      ${circle(86, 74, 62, 'none', pine, .9)}
      ${repeat(48, i => `<path transform="rotate(${i * 7.5} 86 74)" d="M86 14L87 41H85Z" fill="${accent}"/>`)}
      ${cloud(5, 48, .74)}${cloud(118, 101, .9)}${cloud(6, 116, .63)}
      ${path('M0 127L19 113L40 138L59 127L98 150L133 119L144 127L159 111L172 120V184H0Z', accent, pine, 1.7)}
      ${path('M0 127L19 113L10 132L31 129L40 138L59 127L48 145L0 155ZM98 150L133 119L125 141L159 111L151 132L172 120V162Z')}
      ${path('M0 142Q34 131 103 162Q136 175 172 166V184H0Z', cream, pine, 2)}
      ${repeat(6, i => line(`M0 ${148+i*6}Q38 ${136+i*8} 104 ${168+i*3}`, 1.4))}
      ${path('M34 184Q96 140 172 137V184Z')}
      ${repeat(6, i => line(`M${44 + i*21} 182Q${93+i*14} ${148+i*5} 171 ${141 + i*7}`, 1.8, accent))}
      ${path('M76 110L80 130H92L96 110Z', cream, pine, 2)}
      ${path('M76 128H96L94 141L90 144H82L78 141Z', pine, cream, 1.5)}
      ${line('M79 131H93M81 135H91M82 139H90', 1.3, accent)}
      ${path('M76 118C66 102 37 86 37 61C37 31 59 17 86 17S135 31 135 61C135 86 106 102 96 118Z', cream, pine, 3)}
      ${path('M76 116C62 87 30 41 78 18C47 46 72 92 81 116ZM96 116C110 87 142 41 94 18C125 46 100 92 91 116Z')}
      ${path('M86 18C64 26 69 72 83 116H89C103 72 108 26 86 18Z', accent, pine, 2)}
      ${line('M86 19V116M42 77Q86 93 130 77M51 92Q86 104 121 92', 1.3)}
      ${path('M38 59Q86 78 134 59L132 71Q86 88 40 71Z')}
      ${repeat(7, i => circle(47 + 13*i, 68 + 6 - (i-3)**2 * .7, 1.7, cream))}
      ${path('M73 112H99L96 121H76Z')}
      ${line('M79 116H93', 1.5, cream)}
      ${star(143, 23, 9, pine)}${star(24, 78, 6, pine)}
    `;
  }

  function key() {
    // Break the circular walls at alternating gates, with short radial spurs.
    const maze = repeat(9, i => {
      const r = 18 + i * 8;
      const sector = (2 * Math.PI * r / (i < 3 ? 3 : 5) - 9).toFixed(2);
      return `<g transform="rotate(${i * 47} 86 92)">
        <circle cx="86" cy="92" r="${r}" fill="none" stroke="${accent}" stroke-width="2.5" stroke-dasharray="${sector} 9"/>
        ${repeat(3, j => `<path transform="rotate(${j * 120 + 18} 86 92)" d="M86 ${92-r}v8" stroke="${accent}" stroke-width="2.5"/>`)}
      </g>`;
    });
    const silhouette = 'M78 75H94V123H110V133H103V140H110V152H94V162H78Z';
    const bow = 'M86 17C99 17 103 26 103 32C124 34 125 64 105 67C104 78 95 83 86 83S68 78 67 67C47 64 48 34 69 32C69 26 73 17 86 17Z';
    return `
      ${path('M0 0H172V184H0Z', accent)}
      ${path('M4 4H168V180H4Z')}
      ${maze}
      ${star(20, 23, 11)}${star(152, 162, 11)}
      ${star(152, 19, 6, accent)}${star(20, 165, 6, accent)}
      <g transform="rotate(39 86 92)">
        ${path(silhouette, cream, pine, 9)}
        ${path(silhouette, cream)}
        ${path('M87 86H94V123H110V127H91V148H110V152H94V162H87Z', accent)}
        ${line('M83 96V154M91 96V143M98 130V145M78 155H94', 1.6)}
        ${path(bow, cream, pine, 9)}
        ${path(bow, cream)}
        ${path('M86 22Q99 22 99 37Q113 37 113 50T99 63Q99 78 86 78T73 63Q59 63 59 50T73 37Q73 22 86 22Z', accent, pine, 1.7)}
        ${circle(86, 50, 20)}
        ${circle(86, 50, 16, 'none', cream, 1.4)}
        ${star(86, 50, 14)}
        ${repeat(4, i => `<g transform="rotate(${i * 90} 86 50)">${circle(86, 26, 2)}</g>`)}
        ${path('M73 80H99V89H73Z', cream, pine, 2.5)}
        ${line('M78 85H94M77 93H95', 2)}
      </g>`;
  }

  function rocket() {
    return `
      ${path('M0 0H172V184H0Z', accent)}
      ${path('M3 3H169V181H3Z')}
      ${repeat(28, i => circle(8 + i * 41 % 155, 8 + i * 67 % 167, i % 3 ? .8 : 1.5, cream))}
      ${circle(86, 92, 68, accent)}
      ${circle(86, 92, 72, 'none', accent)}
      ${repeat(11, i => {
        const y = 5 + i * 5.5;
        const span = Math.floor(Math.sqrt(68**2 - y**2));
        return line(`M${86-span} ${92+y}h${2*span}`, 1 + .26*i);
      })}
      ${line('M10 133L71 53M67 172L142 78M113 141L152 92M32 93L65 50', 2, cream)}
      ${star(27, 24, 12)}${star(54, 35, 6)}${star(150, 151, 11)}${star(128, 164, 6)}
      <g transform="rotate(38 86 92)">
        ${path('M72 120Q66 139 86 195Q106 139 100 120Z', cream, pine, 2.5)}
        ${path('M78 124Q77 148 86 169Q95 148 94 124Z', accent)}
        ${path('M68 79Q41 99 47 142Q55 122 77 115L95 115Q117 122 125 142Q131 99 104 79Z', accent, pine, 4)}
        ${line('M52 120Q55 106 66 97M120 120Q117 106 106 97', 2)}
        ${path('M70 111H102L100 128H72Z', pine, cream, 1.5)}
        ${line('M76 123H96', 2, accent)}
        ${path('M86 7Q48 52 69 114Q86 120 103 114Q124 52 86 7Z', cream, pine, 3.8)}
        ${path('M86 10Q104 55 90 116L102 113Q122 55 86 10Z', accent)}
        ${path('M86 8Q74 22 69 39Q86 44 103 39Q98 22 86 8Z', pine)}
        ${line('M86 17L78 33', 2.4, cream)}
        ${circle(86, 65, 16)}${circle(86, 65, 12, accent)}
        ${circle(86, 65, 9)}${line('M80 66Q80 60 87 59', 2.5, cream)}
        ${line('M66 99Q86 104 106 99M67 105Q86 110 105 105', 2.4)}
        ${path('M86 85Q78 103 86 137Q94 103 86 85Z', pine)}
      </g>`;
  }

  function illustration() {
    return mood === 'rush' ? rocket() : mood === 'puzzle' ? key() : balloon();
  }

  // The inward half-circles are cut into the paper, leaving the stub visible.
  function stamp() {
    const edge = (n, dx, dy) => repeat(n, () =>
      `l${2 * dx} ${2 * dy}a3 3 0 0 0 ${6 * dx} ${6 * dy}l${2 * dx} ${2 * dy}`);
    const paper = 'M0 0' + edge(21, 1, 0) + edge(26, 0, 1) +
      edge(21, -1, 0) + edge(26, 0, -1) + 'Z';
    return `<g transform="translate(34.2 79.2) scale(.96) rotate(-4 105 130)">
      <g transform="translate(3 4)" opacity=".22">${path(paper)}</g>
      ${path(paper, cream)}
      ${line('M10 10H200V250H10Z', 1.4)}
      ${path('M14 14H196V246H14Z')}
      <g transform="translate(19 19)">${illustration()}</g>
      ${line('M19 208H191M69 213V241', 1, accent)}
      <text x="44" y="238" font-family="${serif}" font-size="31" text-anchor="middle" fill="${cream}">${plate}</text>
      ${label(131, 232, 'ARCADE POST', 13, 1.2, cream)}
    </g>`;
  }

  const row = 188 / titles.length;
  const games = titles.map((title, index) => {
    const y = 139 + row * (index + .5);
    return `<g transform="translate(0 ${y})">
      ${index ? `<path d="M298 ${-row / 2}H783" stroke="${pine}" opacity=".36" stroke-dasharray="2 4"/>` : ''}
      ${circle(312, 0, 12, accent)}
      <g font-family="${mono}">${label(312, 4.5, String(index + 1).padStart(2, '0'), 13, 0)}</g>
      <g font-weight="600">${gameTitle(title)}</g>
    </g>`;
  }).join('');

  // Echo the serial in the decorative machine marks beside the printed number.
  const marks = repeat(24, i => {
    const digit = Number(serial[Math.floor(i / 4)]);
    const wide = digit & (8 >> (i % 4));
    return `M${532 + 4*i} 355v23${wide ? 'm1.3 -23v23' : ''}`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="816" height="408" viewBox="0 0 816 408" role="img" fill="${pine}" font-family="Helvetica Neue, Arial, sans-serif" font-weight="700" stroke-linejoin="round">
    <title>${xml(name)} — After Hours</title>
    <desc>${xml(date)} · ${xml(serial)} · ${titles.map(xml).join(' · ')}</desc>
    ${path('M14 2H258A12 12 0 0 0 282 2H802Q814 2 814 14V185A19 19 0 0 0 814 223V394Q814 406 802 406H282A12 12 0 0 0 258 406H14Q2 406 2 394V223A19 19 0 0 0 2 185V14Q2 2 14 2Z', cream, pine, 3)}
    ${path('M14 3.5H257A13 13 0 0 0 270 15V393A13 13 0 0 0 257 404.5H14Q3.5 404.5 3.5 394V224.5A20.5 20.5 0 0 0 3.5 183.5V14Q3.5 3.5 14 3.5Z', accent)}
    ${line('M251 12H13V178A28 28 0 0 1 13 230V396H251M289 12H803V178A28 28 0 0 0 803 230V396H289', 1.3)}
    <path d="M270 19V389" stroke="${pine}" stroke-dasharray="5 6" stroke-width="1.8"/>
    ${star(45, 42, 9, pine)}${star(225, 42, 9, pine)}
    ${label(135, 47, 'RUN COMPLETE', 15, 2.2)}
    ${stamp()}
    ${line('M35 365H60M210 365H235', 1.5)}
    ${label(135, 370, titles.length + ' GAMES PLAYED', 13, 1.3)}
    ${path('M317 29A13 13 0 1 0 328 48A14 14 0 0 1 317 29Z')}
    ${star(325, 35, 7, pine)}
    ${label(339, 49, 'AFTER HOURS', 17, 3, pine, 'start')}
    ${path('M648 28H783V56H648Z')}
    ${label(716, 47, 'ADMIT ONE', 14, 2.2, cream)}
    ${path('M298 121H783V129H298Z', accent)}
    <g opacity=".42">${line('M298 125' + 'q6 -7 12 0t12 0'.repeat(20), .9)}
      ${line('M298 125' + 'q6 7 12 0t12 0'.repeat(20), .9)}</g>
    ${fitted(297, 108, name, 52, 480, `font-family="${serif}" font-style="italic"`)}
    ${line('M298 129H783M298 335H783', 2)}
    ${games}
    ${line('M298 339H783')}
    ${fitted(298, 374, date, 18, 216)}
    ${line(marks, 1.45)}
    <g font-family="${mono}">${label(783, 375, 'Nº ' + serial, 21, 1.8, pine, 'end')}</g>
  </svg>`;
}

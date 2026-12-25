(() => {
  'use strict';
  // The three cutouts are numbered by the number of stars on the line.
  const prints = [
    ['nbGolf', 'Putt Planet', 'Golf', 'The line is empty. Three stars fill the basket.'],
    ['nbHub', 'Spin Fin', 'Laundry', 'One star on the line. Two in the basket.'],
    ['nbRoof', 'South Roof', 'Roof', 'Two stars on the line. One left in the basket.']
  ];
  const wash = 'www.spinfin.bay/', putt = 'www.puttplanet.bay/', roof = 'clubs.shoalnet.net/southroof/';
  const strip = wash + 'shorts/';
  // Bits 0–2 are the prints, 3–5 hold the order (then the film position),
  // 6 unlocks the viewer, 7–10 remember the last putt, 11 unlocks the letter.
  const ALL = 7, POSITION = 56, FILM = 64, PUTT = 1920, LETTER = 2048;
  const state = () => S.sections.nb || 0;
  const kept = n => !!(state() & (1 << n));
  const collected = () => (state() & ALL) === ALL;
  const playing = () => collected() && !!(state() & FILM);
  const finished = () => playing() && !!(state() & LETTER);
  const position = () => (state() & POSITION) >> 3;
  const count = () => prints.filter((_, n) => kept(n)).length;
  const orders = ['120', '210', '102', '201', '021', '012'];
  const order = () => playing() ? '012' : orders[position()] || orders[0];
  const setPosition = n => (state() & ~POSITION) | (n << 3);
  function save(next, focus, description) {
    S.sections.nb = next;
    persist();
    redraw();
    const el = screenEl.querySelector(focus);
    if (el) {
      if (description) el.setAttribute('aria-describedby', description);
      el.focus({preventScroll: true});
      el.scrollIntoView({block: 'nearest'});
    }
  }

  // Small, self-contained pictures in the style of the sites' indexed GIFs.
  const svg = (alt, body, box = '0 0 176 106') =>
    `<svg class="nbArt" viewBox="${box}" role="img" aria-label="${esc(alt)}" shape-rendering="crispEdges">${body}</svg>`;
  const star = (x, y, scale = 1, fill = '#ffea71') =>
    `<path transform="translate(${x} ${y}) scale(${scale})" fill="${fill}" d="M-1-7h2v3h2v2h5v2H6v2H4v2h1v4H3V7H1V6h-2v1h-2v1h-2V4h1V2h-2V0h-2v-2h5v-2h2z"/>`;
  const glint = (x, y, c = '#ffcdbb') =>
    `<path fill="${c}" d="M${x} ${y}h2v3h3v2h-3v3h-2v-3h-3v-2h3z"/>`;
  const sky = `<path fill="#141736" d="M0 0h176v106H0z"/>
    <path fill="#212553" d="M0 30h176v76H0z"/><path fill="#393665" d="M0 49h176v57H0z"/>
    <path fill="#754974" d="M0 64h176v42H0z"/><path fill="#ad6376" d="M0 74h176v32H0z"/>
    <path fill="#1d2142" d="M0 80V50h6v-8h4v8h9v12h17v6h16V57h17v13h19v-6h10v4h12V52h17v9h9V46h3v15h9v-6h12V43h10v9h6v54H0z"/>
    <path fill="#f3a965" d="M3 55h5v5H3zm9 0h4v5h-4zm10 13h8v4h-8zm20 4h3v4h-3zm75-15h6v4h-6zm24 8h4v4h-4zm11-5h5v6h-5zm11-8h4v4h-4z"/>
    <path fill="#474464" d="M0 89h176v17H0z"/><path fill="#292541" d="M0 93h176v13H0z"/>
    <path fill="#8480a5" d="M3 96h20v1H3zm33 5h11v1H36zm94-6h21v1h-21zm24 6h19v1h-19z"/>
    <path fill="#fff3c9" d="M6 17h1v1H6zm9 15h1v1h-1zm28-27h1v1h-1zm50 10h1v1h-1zm53 3h1v1h-1zm9 21h2v2h-2zm-49-33h2v2h-2z"/>
    ${glint(125, 28)}${glint(24, 39, '#ccbcff')}${glint(164, 8, '#bdbaf1')}`;
  const boot = `<path fill="#281931" d="M0 0h18v10h9v3h5v10H-1V0z"/>
    <path fill="#c9354a" d="M1 2h15v10h10v2h4v6H1z"/><path fill="#ff755f" d="M2 2h13v3H2zm1 4h3v7H3zm19 8h5v2h-5z"/>
    <path stroke="#fff3d4" stroke-width="2" d="M8 8l6 6m0-6l-6 6"/>`;
  function moon(x, lifted, carrying, waiting) {
    return `<g transform="translate(${x} ${lifted ? -4 : 0})">
      <path fill="#ffe397" d="M16 66h5v14h-5z"/>
      <g transform="translate(9 73) rotate(${lifted ? -12 : 0} 6 8)">${boot}</g>
      <path fill="#1b1736" d="M18 28h23v3h-7v4h-6v8h-3v11h3v5h6v4h9v-2h6v5h-4v4h-7v3H16v-3H9v-5H4v-7H1V43h3v-6h5v-5h9z"/>
      <path fill="#efa14c" d="M18 30h16v2h-5v4h-3v6h-3v13h3v5h6v4h13v2h-3v3h-7v2H17v-3h-7v-5H6v-6H3V44h3v-6h5v-4h7z"/>
      <path fill="#ffe571" d="M18 30h16v2h-5v4h-3v6h-3v13h3v5h6v4h11v2h-9v2H19v-3h-7v-5H9v-7H6V43h3v-5h4v-4h5z"/>
      <path fill="#fff6ae" d="M17 35h5v2h-5zm-4 3h3v3h-3zm-4 5h2v6H9z"/>
      <path fill="#e98663" d="M10 52h6v3h-6z"/><path fill="#492737" d="${waiting ? 'M15 47h2v2h4v-2h2v4h-8z' : 'M18 45h4v6h-4z'}M17 56h2v2h5v2h-6z"/>
      ${carrying ? '<path stroke="#ffdc70" stroke-width="3" fill="none" d="M18 63l12 10 11-7"/>' : ''}
    </g>`;
  }
  function basket(x, y, stars) {
    return `<g transform="translate(${x} ${y})">
      <path fill="#413250" stroke="#f4978d" stroke-width="2" d="M3 0l7-12h25l7 12z"/>
      ${[9, 23, 37].slice(0, stars).map(i => star(i, -5, .82)).join('')}
      <path fill="#392548" d="M-1 0h48v6h-3v11H2V6h-3z"/><path fill="#ce6270" d="M3 4h40v11H3z"/>
      <path fill="#ffac94" d="M0 1h46v4H0zm6 7h3v5H6zm6 0h3v5h-3zm6 0h3v5h-3zm6 0h3v5h-3zm6 0h3v5h-3zm6 0h3v5h-3z"/>
    </g>`;
  }
  const line = n => `<path d="M0 8L44 14L88 16L132 14L176 7" fill="none" stroke="#bca3cb"/>
    ${[[31, 12], [64, 15], [98, 15]].slice(0, n).map(([x,y]) =>
      star(x, y+9) + `<path fill="#f2ae93" d="M${x-1} ${y-2}h3v6h-3z"/>`).join('')}`;
  // The trade signs are also the order of the calls on the telephone card.
  const signs = [
    '<path fill="#e1cbc4" d="M149 35h2v53h-2z"/><path fill="#ed5169" d="M149 35h-24l8 7-8 7h24z"/><path fill="#ffe479" d="M145 33h9v4h-9z"/>',
    '<path fill="#f1ead3" d="M148 29h10v45h-10z"/><path fill="#da425c" d="M148 38l10-7v6l-10 7zM148 52l10-7v6l-10 7zM148 66l10-7v6l-10 7z"/><path fill="#7cb6d9" d="M146 26h14v6h-14zm0 44h14v6h-14z"/>',
    '<path fill="#e39386" d="M12 30h2v12h-2zm21 0h2v12h-2z"/><path fill="#67d5c9" d="M5 38l9 5 7-5h11l7 7-7 7H21l-7-5-9 5z"/><path fill="#102340" d="M31 42h3v3h-3z"/>',
    '<circle cx="23" cy="49" r="10" stroke="#fdc472" fill="none" stroke-width="5"/><path fill="#fdc472" d="M21 57h5v23h-5zM12 74h13v6H12zm4-6h9v3h-9z"/>'
  ];
  const glass = '<path fill="#a9d8fa" opacity=".17" d="M0 49L45 0h12L0 63zM0 71L65 0h4L0 76zM112 106l64-74v23l-45 51zM138 106l38-43v5l-33 38z"/>';
  const faintStars = height => `<path fill="#ded8ff" d="${Array.from({length:94}, (_,i) =>
    `M${(i * 43 + 5) % 175} ${(i * i * 7 + i * 5 + 2) % height}h1v1h-1z`).join('')}"/>`;
  const lightsOut = `<path fill="#060920" opacity=".79" d="M0 0h176v89H0z"/>${faintStars(47)}
    ${[[7,29],[17,4],[32,35],[46,3],[82,4],[96,39],[114,23],[133,4],[154,32],[167,14]].map(([x,y]) => glint(x,y,'#fff0a8')).join('')}`;
  const dot = n => `<g transform="translate(${n === 5 ? 119 : 105} 0)">
    <path fill="#15162e" d="M7 56h15v11h6v15H2V65h5zM18 82h4v12h-4z"/>
    <g transform="rotate(${n === 6 ? 36 : 0} 8 80)">
      <path fill="#15162e" d="M7 80h4v14H7z"/><path fill="#f55151" d="M6 87h6v8H2v-4h4z"/>
    </g>
    <path fill="#f7ad8e" d="M8 44h14v14H10v-4H6v-7h2zM3 74h4v6H3zm22 1h4v6h-4z"/>
    <path fill="#fce2c0" d="M7 42h4v-5h12v4h4v5h4v6h-6v4h-4V45H7z"/>
    <path fill="#f9fbdb" d="M10 40h8v2h-8z"/><path fill="#2f2641" d="M10 48h2v3h-2z"/>
    <path fill="#64c8c0" d="M10 57h11v4h4v5h3v10h-5v-8h-1v13H7V68H6v7H2V64h4v-4h4z"/>
    <path fill="#f3ffe5" d="M12 61h5v3h-5zm-2 9h9v7h-9z"/>
    <path fill="#f55151" d="M17 87h6v4h4v4H17z"/>
  </g>`;
  function scene(n, alt = prints[n]?.[3] || '', effect = '') {
    const x = [27, 44, 60, 74, 59, 54, 53, 53][n];
    const art = sky + (signs[n] || '') + (n === 7 ? lightsOut : '') + line(Math.min(3, n)) +
      moon(x, n === 1 || n === 3 || n === 6, n < 4, n === 4 || n === 7) +
      (n < 4 ? basket(x + 38, n % 2 ? 61 : 66, 3 - n) : basket(7, 79, 0)) +
      (n >= 5 ? dot(n) : '') + (n >= 4 && n < 7 ? glass : '');
    if (effect === 'upside') return svg('Finder image upside down. A red shape high in the sky.', `<g transform="rotate(180 88 53)">${art}</g><path stroke="#d3ffb3" d="M88 0v42m0 22v42M0 53h77m22 0h77"/>`);
    if (effect === 'glare') return svg('Lamp six has bleached the middle of the picture white.', art +
      '<g fill="#faffd6"><circle opacity=".55" cx="70" cy="50" r="86"/><circle opacity=".8" cx="70" cy="50" r="68"/><circle cx="70" cy="50" r="52"/><path fill="white" d="M0 45h176v10H0zM64 0h12v106H64z"/></g>');
    return svg(n < 3 ? 'A wooden moon with a red boot patched with an X. ' + alt : alt, art);
  }
  const flap = (open, close, front, back, opened = false) => `<div class="nbFlap">
    <details${opened ? ' open' : ''}><summary><span>${open}</span><span>${close}</span></summary>${back}</details>
    <div class="nbCover">${front}</div></div>`;
  const nav = (p, items, label) => `<nav class="nbNav" aria-label="${label}">${items.map(([id,text]) =>
    id === p.id ? `<b aria-current="page">${text}</b>` : L(id, text)).join('')}</nav>`;
  const status = () => L('nbSorter', playing() ? 'Photo strip · ready!' : 'Photo strip · ' + count() + '/3');
  function onward() {
    if (playing()) return L('nbShow', finished() ? 'Return to the short »' : 'Watch the short »');
    if (collected()) return L('nbSorter', 'All three! Put them in order »');
    const n = [1, 0, 2].find(i => !kept(i));
    return L(prints[n][0], 'Next stop · ' + prints[n][1] + ' »');
  }
  function savePrint(n) {
    return kept(n) ? `<div class="nbFiled" id="nbSlip" tabindex="-1">✓ ${prints[n][2]} print filed (${count()}/3)<br>${onward()}</div>`
      : act('nbKeep', 'Keep the ' + prints[n][2].toLowerCase() + ' print', n, 'nbButton');
  }
  actions.nbKeep = value => {
    const n = Number(value);
    if (prints[n]?.[0] === here()) save(state() | (1 << n), '#nbSlip');
  };

  const fin = svg('A goldfish swimming inside a washing machine', `
    <path fill="#124462" d="M3 0h48v56H3z"/><path fill="#fdf9dd" d="M5 2h44v50H5z"/>
    <path fill="#58bcb7" d="M7 5h21v6H7zm0 10h40v2H7zm28-9h4v4h-4z"/><path fill="#e45542" d="M41 6h4v4h-4z"/>
    <circle cx="27" cy="33" r="16" stroke="#104562" stroke-width="2" fill="#6ccfd1"/>
    <path fill="#228fa9" d="M14 31l9 3 12-4 6 2v5l-7 9H20l-6-9z"/>
    <path fill="#ff8651" d="M14 29l8 4 5-5h7l5 6-5 5h-8l-4-4-8 4z"/>
    <path fill="#fffadd" d="M26 29h3v9h-3zm10-6h3v3h-3zm-5-3h2v2h-2z"/><path fill="#183352" d="M33 31h2v3h-2z"/>`, '0 0 54 56');
  layouts.nbLaundry = (p,html) => `<div class="nbShop">
    <header class="nbSign">${fin}<div><strong>Spin Fin</strong><small>COIN LAUNDRY &nbsp; / &nbsp; BELLWETHER BAY</small></div>
    <div class="nbOpen">OPEN<br><b>24 hrs</b></div></header>
    ${nav(p, [['nbHub','Lost & found'],['nbPockets','Check the pockets'],['nbNight','Night book'],['nbSorter','Photo strip · ' + count() + '/3']], 'Spin Fin')}
    <div class="nbBody">${html}</div>
    <footer class="nbFoot">Fish drawn by Bee, age 23½ &nbsp; · &nbsp; ${L('directory', 'Town directory')} &nbsp; · &nbsp; ${L('home','Low Tide')}</footer></div>`;
  const backBoard = svg('Back of the board. A red boot patch, two screw eyes, a golf tee and a pencilled star.', `
    <path fill="#93bcb1" d="M0 0h176v106H0z"/><path fill="#659488" d="M0 85h176v21H0z"/>
    <path fill="#825136" d="M16 10h146v86H16z"/><path fill="#e1ae6c" d="M13 7h146v86H13z"/>
    <path stroke="#c89258" stroke-width="2" d="M13 15h99m8 0h38M31 25h128M16 65h67m10 0h66M13 84h77m15 0h38M13 45h146"/>
    <path stroke="#f2ce91" d="M13 50h110m12 0h24M25 35h134M13 73h122"/>
    <g fill="#6b5549" stroke="#fff0b0" stroke-width="2"><circle cx="24" cy="18" r="4"/><circle cx="148" cy="18" r="4"/></g>
    <g transform="translate(39 46) scale(1.5)">${boot}</g>
    <g transform="rotate(20 110 44)"><path fill="#fff8d8" d="M99 23h21v6l-7 6-3 35-5-35-6-6z"/><path fill="#e94b4e" d="M99 24h21v5H99z"/></g>
    ${star(133,66,1.35,'#655049')}${star(133,66,.85,'#e1ae6c')}`);
  page('nbHub', wash, 'Spin Fin Lost & Found · One moon in a boot', 'nbLaundry', () => `
    <div class="nbSplit nbLead">
      <div>
        <div class="nbKicker">FOUND &nbsp; № 47 &nbsp; / &nbsp; TUES 24 AUG</div>
        <h1>Anyone lost a moon?</h1>
        <p>Four feet of plywood in one red boot. Left on the folding table. I turned round to get change for a chap and there she was, standing on my sandwiches.</p>
      </div>
      <div class="nbSnapshot">
        ${flap('Turn the board over', 'See the front',
          scene(1) + `<p>${prints[1][3]} The boot’s almost exactly the size of my head.</p>`,
          backBoard + '<p>A golf tee, a star in pencil and four little words scratched in the varnish. <b>DON’T LET DOT SEE.</b></p>')}
        ${savePrint(1)}
      </div>
      <div>
        <p>${L('nbGolf','Putt Planet')} says she belongs on their ninth hole. ${L('nbRoof','The South Roof astronomers')} say she’s theirs. Neither lot can explain the washing basket.</p>
        ${finished()
          ? `<p><b>Saturday, 12:52 am · CLAIMED</b> &nbsp; I’ve just seen the pictures. Congratulations to the two worst liars on the bay. ${L('nbLetter','Dot left us a note.')} — Bee</p>`
          : '<p><b>Friday, 11:58 pm</b> &nbsp; She’s gone! Whoever collected her left me a picture viewer with three empty slots. There’s a matching print on each site. Look for the <b>white X on the boot</b>.</p>'}
      </div>
    </div>
    <div class="nbAside"><b>Under the counter</b> &nbsp; ${L('nbPockets','A swimming cap with teeth')} &nbsp; · &nbsp; ${L('nbNight','Who ironed the money?')} &nbsp; · &nbsp; ${status()}</div>`,
    {tags: 'laundrette laundromat plywood red boot lost and found moon laundry photograph'});

  const bug = svg('Hot Dog, a stick insect with six very long legs, on a bramble.', `
    <path fill="#c6ede4" d="M0 0h132v78H0z"/><path fill="#a5d7c6" d="M0 62h132v16H0z"/>
    <path fill="#436650" d="M0 62l132-9v6L0 68zM8 62L0 49v-7l19 15zM12 66l12 12h17L28 65zm99-10l11-12 10-1v6z"/>
    <path stroke="#4c562e" stroke-width="2" fill="none" d="M39 42L24 25L10 34M61 42L64 22L82 14M84 41l10-17h11M103 35l12-15 9 2M98 36l-1-19 6-5"/>
    <path fill="#79963c" d="M17 37h79v9H23l-6-4zM89 33h16v3h5v9h-5v4H89z"/>
    <path fill="#b9cb69" d="M21 39h66v3H21zM91 34h11v4H91z"/>
    <path stroke="#3d592e" stroke-width="2" fill="none" d="M39 44L28 62h-9M62 43l9 17h8M85 44l12 14h9"/>
    <g class="nbMac">
      <path fill="none" stroke="#cf7526" stroke-width="8" d="M39 42L28 29M61 42l2-15M84 41l8-14M39 44L31 57M62 43l7 13M85 44l9 10"/>
      <path fill="none" stroke="#ffd04f" stroke-width="6" d="M39 42L28 29M61 42l2-15M84 41l8-14M39 44L31 57M62 43l7 13M85 44l9 10"/>
      <path fill="#ffbf35" d="M22 33h67v18H18z"/><path fill="#ffec89" d="M22 35h66v2H22zM85 30h6v22h-6z"/>
      <path fill="#bf6623" d="M30 41h3v3h-3zm12 0h3v3h-3zm12 0h3v3h-3zm12 0h3v3h-3zm12 0h3v3h-3z"/>
      <path fill="#fcb332" d="M85 30h5v-6h5v-3h10v3h4v6h6v5H85z"/><path fill="#fff198" d="M87 31h26v2H87z"/>
    </g>
    <path fill="#192c30" d="M96 37h3v4h-3zm7 0h2v4h-2zm-4 6h2v1h6v-1h1v3h-9z"/>`, '0 0 132 78');
  page('nbPockets', wash+'pockets.htm', 'Spin Fin · Check the pockets', 'nbLaundry', () => `
    <div class="nbKicker">THE REST OF THE BIN &nbsp; / &nbsp; 23–27 AUG</div>
    <h1>Check the pockets</h1>
    <p>Mondays we turn everything inside out. Fridays we stop laughing and try to give it back. — Bee</p>
    <div class="nbTickets">
      <details><summary>46 &nbsp; A bathing cap with teeth</summary>
        <p>Teeth are painted on. Put your fist inside and it looks like a shark. Rather a good shark.</p>
        <p><b>Claimed.</b> Dot’s signed up for the six o’clock sea swim. She plans to come up between the serious ladies on lap two.</p></details>
      <details><summary>45 &nbsp; One enormous pair of trousers</summary>
        <p>Left pocket held nine golf balls. Right pocket held a list in a child’s hand. <i>BREAD, MILK, TELL DAD I MOVED HIS BALL.</i></p>
        <p>The paper’s dated the morning after the ${L('nbRuling','Junior & Parent Open')}. Oh, crumbs.</p></details>
      <details><summary>44 &nbsp; A tiny raincoat with six sleeves</summary>
        <p>Found a sew-in name tape in the collar. “HOT DOG, c/o Thelma.” Thelma came in, took out her spectacles and gave us the bad news.</p>
        <p>“That’s his good coat.”</p><p>Hot Dog is a stick insect. He spends winters above ${L('bakery','Taffy’s')} on a potted bramble.</p>
        <div class="nbPet">
          <input type="checkbox" id="nbOilskin"><label for="nbOilskin">Try on the good coat</label>
          ${bug}
          <div aria-live="polite"><b>It came with a little hat!</b> Thelma says he can keep it on in the house.</div>
        </div></details>
    </div>
    <p>${L('nbHub','« Item 47 has its own page now')} &nbsp; · &nbsp; ${L('forum','Try the community boards')}</p>`);

  page('nbNight', wash+'night.htm', 'Spin Fin · The night book', 'nbLaundry', () => `
    <div class="nbKicker">CARBON COPY &nbsp; / &nbsp; ENTRY BOOK 19</div>
    <h1>Night shift, please read</h1>
    <div class="nbBook">
      <p><b>Mon 23 · 2:10 am · Dot</b><br>Somebody’s ironed the money again. If you find a wet note, pin it to the corkboard. I’ve had to buy a birthday card to put this one in.</p>
      <details><summary>Hold the note up to the light</summary>
        <div class="nbCash"><span>5</span><b>BEE</b><span>5</span></div>
        <p>The heat’s transferred the lettering on the apron straight onto the money. Right. That’s my apron. — Bee</p></details>
      <p><b>Wed 25 · 12:45 am · Bee</b><br>Two children in here drawing on the steamed glass. Both children are thirty-one. I’ve put the little chairs out.</p>
      <details><summary>Rub a pencil over the page they tore out</summary>
        <div class="nbRubbing">3 IN THE BASKET<br>2 IN THE BASKET<br>1 IN THE BASKET<br>ALL THREE OUT TO DRY<br><small>buy more red paint. hide sawdust.</small></div>
        <p>${L('nbSorter','See if it fits the picture viewer »')}</p></details>
      <p><b>Fri 27 · 10:50 pm · Dot</b><br>Last night shift after twenty-one years. As of Monday you get me at breakfast. Somebody showed me the morning rota. There are <em>two</em> people on it!</p>
    </div>
    <p>${L('nbPockets','Is that Dot’s bathing cap?')} &nbsp; · &nbsp; ${L('radio','91.3 FM keeps us company')}</p>`);

  function thumbnail(i, slot) {
    const n = Number(i), [id, label, name] = prints[n];
    const head = `<b>${slot + 1} · ${name}</b>`;
    return `<div class="nbThumb">${head}${kept(n) ? scene(n) : '<div class="nbBlank">?</div>'}
      ${kept(n) ? `<span>${n} on line<br>${3 - n} in basket</span>` : L(id, label + ' »')}</div>`;
  }
  page('nbSorter', wash+'sort.htm', 'Spin Fin · Three on a strip', 'nbLaundry', () => `
    <div class="nbKicker">BEE’S PICTURE VIEWER &nbsp; v. 1.03</div>
    <h1>Three on a strip</h1>
    ${!collected() ? `<p>Find the same red boot on all three sites. Keep each picture here with the button under it. A little white X is painted on the boot where the ankle bends.</p>`
      : playing() ? '<p>Perfect. One star out of the basket with each step. The rest of the pictures came up too!</p>'
      : '<p>Swap the prints into walking order, left to right. The stars are going out to dry. Just one change per step.</p>'}
    <div class="nbStrip" id="nbOrder">${[...order()].map(thumbnail).join('')}</div>
    ${!collected() ? `<div class="nbTickets">${[1, 0, 2].filter(i => !kept(i)).map(i =>
      `<p>${L(prints[i][0], prints[i][1])} &nbsp; ${['Try the switch on the floodlight.', 'See the snapshot on item 47.', 'Turn the view through the telescope the right way up.'][i]}</p>`).join('')}</div>`
      : playing() ? `<div class="nbControls">${L('nbShow','Watch the short »','nbWatch')}${finished() ? L('nbLetter','The extra exposure') : ''}</div>`
      : `<div class="nbControls">
        ${act('nbSwap','Swap 1 &amp; 2',0,'nbButton')}${act('nbSwap','Swap 2 &amp; 3',1,'nbButton')}${act('nbRun','Run strip »','','nbButton')}
      </div>
      <div id="nbRetry" class="nbReply" tabindex="-1" hidden>
        <b>The moon’s walking in circles.</b> She takes one star OUT of her basket at each stop. The line starts empty.
      </div>
      <p>Need the running order? Try a pencil on ${L('nbNight','Wednesday’s page of the night book')}.</p>`}
    <p>${L('nbHub','« Back to the folding table')}</p>`);
  actions.nbSwap = value => {
    if (!collected() || playing()) return;
    const i = Number(value), tiles = [...order()];
    if (i !== 0 && i !== 1) return;
    [tiles[i], tiles[i + 1]] = [tiles[i + 1], tiles[i]];
    save(setPosition(orders.indexOf(tiles.join(''))), `[data-act="nbSwap"][data-val="${i}"]`, 'nbOrder');
  };
  actions.nbRun = () => {
    if (!collected() || playing()) return;
    if (order() === '012') save((setPosition(0) | FILM) & ~LETTER, '.nbWatch');
    else {
      const error = screenEl.querySelector('#nbRetry');
      error.hidden = false;
      error.focus();
    }
  };

  const planet = svg('A golf ball with a planetary ring and a pennant', `
    ${star(9,12,.66)}${star(85,39,.63,'#ff83e0')}${glint(71,12)}
    <circle cx="45" cy="33" r="21" fill="#8095d2"/><circle cx="42" cy="30" r="19" fill="#f3fffe"/>
    <path d="M37 18h4v3h-4zm12 2h3v3h-3zM28 29h3v3h-3zm9-3h4v3h-4zm10 3h4v3h-4zm8 4h3v4h-3zm-19 4h4v3h-4zm9 5h4v3h-4z" fill="#96c7ed"/>
    <path fill="#90ff54" d="M22 30L1 41v6l10 2 28-5 34-13 16-11-2-5-21 1 11 3-10 6-33 12-24 5z"/>
    <path fill="#ff54ab" d="M43 0h19l-4 4 4 4H43z"/><path fill="#fff591" d="M42 0h2v18h-2z"/>`, '0 0 91 56');
  layouts.nbLinks = (p,html) => `<div class="nbPlanet">
    <header class="nbGolfSign">${planet}<div><strong>PUTT <i>PLANET</i></strong><small>18 HOLES &nbsp; * &nbsp; 2 SUNS &nbsp; * &nbsp; FREE PARKING</small></div></header>
    ${nav(p, [['nbGolf','Clubhouse'],['nbPutt','Play hole 9!'],['nbRuling','Official ruling'],['nbMinutes','Floodlight dispute']], 'Putt Planet')}
    <div class="nbBody">${html}</div>
    <footer class="nbFoot">Web by MARS_1 &nbsp; / &nbsp; ${status()} &nbsp; / &nbsp; ${L('nbHub','Spin Fin')} &nbsp; / &nbsp; ${L('forum','Bay forums')}</footer>
  </div>`;
  page('nbGolf', putt, 'Putt Planet · The moon is OURS', 'nbLinks', () => `
    <div class="nbSplit nbLead">
      <div>
        <div class="nbKicker">27.08.04 &nbsp; :: &nbsp; STOP THE PRESSES</div>
        <h1>That moon is OURS!!</h1>
        <p>See ${L('nbHub','item 47 at the laundry')}. Plywood? Yellow? That’s a DEAD RINGER for the moon we took off hole nine to make room for the mechanical gull.</p>
      </div>
      <div class="nbSnapshot">
        ${flap('Switch off lamp 6', 'Turn lamp 6 back on',
          scene(0, '', 'glare') + '<p>Fig. 1 &nbsp; Our superior night visibility.</p>',
          scene(0) + `<p>Oh. Ours had sunglasses. And feet, plural. ${prints[0][3]}</p>` + savePrint(0), kept(0))}
      </div>
      <div>
        <p>Here’s the view from the kiosk on Tuesday. Admittedly the new floodlight makes the picture look a bit like a fried egg.</p>
        ${finished()
          ? `<p><b>12:16 am · UPDATE</b> Thirty-seven people stood still looking at ${L('nbMap','the sky')} with ice cream melting on their shoes. We’re turning the lights off every first Friday. — Mars</p>`
          : `<p>Before anyone asks, we did attend the ${L('nbMinutes','meeting about lamp six')}. Nobody mentioned the giant bedsheet in advance. — Mars</p>`}
      </div>
    </div>
    <div class="nbAside"><b>HOT LINKS</b> &nbsp; ${L('nbPutt','Beat the mechanical gull')} &nbsp; / &nbsp; ${L('nbRuling','The 61-stroke scandal')} &nbsp; / &nbsp; ${L('nbRoof','The opposition')}</div>`,
    {tags: 'mini golf miniature golf putt planet lamp moon floodlights'});

  // The kiosk's miniature golf demo. Every choice leaves a different trace.
  const shots = [
    ['Ready on the tee', 'Feed the gull a ball and see what comes out. Pick a lane and a swing.'],
    ['Six inches', 'You’ve frightened an ant. It’s going back for its friends.'],
    ['In the drink', 'That duck has been waiting for a shot like that all day. Try the rail on the other side.'],
    ['Out of bounds', 'A little splash in somebody’s large orange drink. From the picnic tables, a slow clap.'],
    ['On the welcome mat', 'You are politely waiting outside. The gull is politely waiting inside.'],
    ['Return to sender', 'Straight into the tin stomach. It sounds exactly like the school bell. The open beak is on the right.'],
    ['Through the roof!', 'Mars has reluctantly added a third skylight to the kiosk. Ease up a bit.'],
    ['Stopped at the rail', 'Excellent direction. Half a sandwich more muscle and you’d have it.'],
    ['HOLE IN ONE!', 'The gull swallows. There’s an undignified clonk. A perfect white egg rolls out of its backside and into the cup.'],
    ['Too hot!', 'Off the right rail, over the beak, neatly into a bowl of crisps at table four. Dial it down one.']
  ];
  function course(shot, shoe = false) {
    const paths = ['', 'M88 94L72 82', 'M88 94L29 57', 'M88 94L1 16',
      'M88 94V75', 'M88 94V54L82 81', 'M88 94V5',
      'M88 94L137 72', 'M88 94L152 49L111 36M64 49L41 49', 'M88 94L152 49L53 5'];
    const [x,y] = [[88,94],[72,82],[29,57],[4,16],[88,75],[82,81],[88,5],[137,72],[41,49],[53,5]][shot];
    const alt = shoe ? 'A small red shoe nudges the ball back down the green to the starting mat.'
      : 'A mechanical gull faces the right rail. The cup is behind it on the left. ' +
      ['Ball on the mat.', 'Ball just left of the mat.', 'Ball in the pond.', 'Ball off the left edge.',
        'Ball short of the gull.', 'Ball rebounding off the middle.', 'Ball straight over the gull.',
        'Ball short of the right rail.', 'A bank shot off the right rail into the beak, then the cup.',
        'A bank shot past the beak.'][shot];
    return svg(alt, `
      <path fill="#152139" d="M0 0h176v106H0z"/><path fill="#9273a0" d="M7 4h162v80l-24 19H31L7 84z"/>
      <path fill="#fffaa5" d="M9 5h158v76l-24 19H33L9 81z"/>
      <path fill="#218a62" d="M14 9h148v69l-22 18H36L14 78z"/>
      <path fill="#299c69" d="M14 17h148v11H14zm0 22h148v11H14zm0 22h148v11H14zm9 22h130l-12 10H35z"/>
      <path fill="#5ad2e6" d="M14 41h13v6h12v17h-9v5H14z"/><path fill="#bcf5f4" d="M17 49h10v2H17zm7 12h10v2H24z"/>
      <path fill="#e1ae6e" d="M154 24h7v44h-7zM56 59h60v5H56z"/><path fill="#72394f" d="M155 30h5v4h-5zm0 10h5v4h-5zm0 10h5v4h-5zm0 10h5v4h-5z"/>
      <ellipse cx="41" cy="49" rx="8" ry="5" fill="#142545"/><path fill="#fffbd8" d="M40 15h2v31h-2z"/>
      <path fill="#ff565d" d="M42 15h17l-5 5 5 5H42z"/>
      <path fill="#142444" d="M48 30h36V19h5v-4h18v5h5v24h-5v7H65v-4h-5v-6H48z"/>
      <path fill="#fcfadd" d="M51 32h35V21h5v-4h14v5h5v18h-5v8H68v-3h-6v-6H51z"/>
      <path fill="#b3bfca" d="M58 31h30v4h-8v4H68v-3H58z"/><path fill="#101a39" d="M100 23h5v5h-5z"/>
      <path fill="#fdb844" d="M109 26h17v4h9v3h-26zm0 13h20v3h-20zM77 48h4v7h6v3H77zm18 0h4v7h6v3H95z"/>
      <path fill="#e8e6bf" d="M76 90h24v7H76z"/>
      ${paths[shot] ? `<path fill="none" stroke="#ffe88b" stroke-width="2" stroke-dasharray="3 3" d="${paths[shot]}"/>` : ''}
      <circle cx="${x}" cy="${y}" r="3.5" fill="white" stroke="#12172d"/>
      ${shot === 8 ? glint(33,34) + glint(54,50) + star(127,16,.72) : ''}
      ${shoe ? `<path stroke="#ffed81" stroke-width="2" stroke-dasharray="4 3" d="M81 86L46 55"/>
        <g transform="translate(52 64) rotate(28)">${boot}</g>` : ''}`);
  }
  const lastShot = () => {
    const n = (state() & PUTT) >> 7;
    return n < shots.length ? n : 0;
  };
  const radios = (name, title, labels, checked) => `<fieldset><legend>${title}</legend>
    ${labels.map((s, i) => `<label><input type="radio" name="${name}" value="${i}"${checked === i ? ' checked' : ''}> ${s}</label>`).join('')}</fieldset>`;
  page('nbPutt', putt+'gull.htm', 'Putt Planet · Play hole 9', 'nbLinks', () => {
    const n = lastShot(), choice = n ? n - 1 : 4;
    return `<div class="nbKicker">MARS_1 PRESENTS &nbsp; / &nbsp; TEE-CAM 2.0</div>
      <h1>Hole 9. Feed the gull!</h1>
      <div class="nbSplit">
        <div class="nbCourse">${course(n)}
          <div id="nbResult" tabindex="-1"><b>${shots[n][0]}</b> &nbsp; ${shots[n][1]}</div>
        </div>
        <form id="nbPuttForm">
          ${radios('nbLane', 'Aim', ['Left', 'Middle', 'Right'], Math.floor(choice / 3))}
          ${radios('nbPower', 'Swing', ['Tap', 'Firm', 'Belt it'], choice % 3)}
          <div class="nbControls"><button class="nbButton" type="submit">Putt!</button>${n ? act('nbTee','New ball','','nbButton') : ''}</div>
          <details><summary>Bribe the caddie with a chip</summary><p>Bank off the right rail. Firm. Do I get vinegar?</p></details>
        </form>
      </div>
      <p class="nbAside">${L('nbRuling','How could anyone take 61 tries?')} &nbsp; / &nbsp; ${L('nbGolf','Back to the clubhouse')}</p>`;
  });
  forms.nbPuttForm = data => {
    const n = Number(data.get('nbLane')) * 3 + Number(data.get('nbPower')) + 1;
    if (shots[n]) save((state() & ~PUTT) | (n << 7), '#nbResult');
  };
  actions.nbTee = () => save(state() & ~PUTT, '#nbResult');

  page('nbRuling', putt+'ruling.htm', 'Putt Planet · The 61-stroke scandal', 'nbLinks', () => `
    <div class="nbKicker">JUNIOR &amp; PARENT OPEN &nbsp; / &nbsp; JULY 18, 2004</div>
    <h1>Sixty-one strokes on one hole?</h1>
    <div class="nbSplit">
      <div><p>Pip and her dad were a full lap behind. Every time he went round the back of the gull to check the cup, his ball turned up on the mat again.</p>
        <p>We had a man out to look at the motor. He had a man out to look at the wiring. Then somebody showed us the other camera.</p>
        <p>${L('nbPockets','A message in the pocket of a pair of trousers')} finally settled it.</p>
      </div>
      <div class="nbSnapshot">
        ${flap('Cut to camera B', 'Back to camera A', course(0) + '<p>3:27 pm &nbsp; / &nbsp; The ball’s back.</p>',
          course(0, true) + '<p><b>3:26 pm</b> &nbsp; / &nbsp; That little shoe belongs to Pip.</p><p>“He said he could stay till we finished. I don’t get another Sunday with him till September.”</p><p>Play suspended at 61. They can come back and finish it any Sunday they like.</p>')}
      </div>
    </div>
    <p class="nbAside">${L('nbPutt','Take a shot yourself »')}</p>`);

  const scope = svg('South Roof star wheel', `
    <g fill="none" stroke="#d7bb79">
      <circle cx="32" cy="32" r="30"/><circle cx="32" cy="32" r="26"/>
      <ellipse cx="32" cy="32" rx="26" ry="12" transform="rotate(-27 32 32)"/>
      <path d="M32 0v64M0 32h64M12 12l40 40M52 12L12 52"/>
    </g>${star(45,21,.58)}${star(20,35,.75)}${glint(33,45,'#fef4d4')}`, '0 0 64 64');
  layouts.nbSociety = (p,html) => `<div class="nbSocietyPage">
    <header class="nbRoofSign">${scope}<div><small>BELLWETHER BAY &nbsp; / &nbsp; EST. 1961</small><strong>South Roof</strong>Amateur Astronomical Society</div></header>
    ${nav(p, [['nbRoof','Observing log'],['nbMap','Sky atlas'],['nbMinutes','Minutes'],['nbGolf','Putt Planet']], 'South Roof')}
    <div class="nbBody">${html}</div>
    <footer class="nbFoot">Hosted by ShoalNet Clubs &nbsp; · &nbsp; ${status()} &nbsp; · &nbsp; ${L('nbHub','Lost & found')} &nbsp; · &nbsp; ${L('cam','HarborCam')}</footer>
  </div>`;
  page('nbRoof', roof, 'South Roof · A second moon over the bay', 'nbSociety', () => `
    <div class="nbSplit nbLead">
      <div>
        <div class="nbKicker">FIELD NOTES &nbsp; / &nbsp; 24 AUGUST</div>
        <h1>A second moon</h1>
        <p>At 20:14 a man in a boiler suit carried a crescent moon across the roof opposite. I turned the little finder telescope on it and took one photograph.</p>
      </div>
      <div class="nbSnapshot">
        ${flap('Turn the photograph upright', 'Look through the finder',
          scene(2, '', 'upside') + '<p>Plate 12b. Possibly a red hat.</p>',
          scene(2) + `<p>Ah. A boot! ${prints[2][3]} Our moon wore a silk bow tie and my mother’s earrings.</p>` + savePrint(2), kept(2))}
      </div>
      <div>
        <p>We made just such a moon for our junior pageant. If it’s the one in ${L('nbHub','the laundry window')}, I should like it back.</p>
        ${finished()
          ? `<p><b>Postscript, 12:23 am.</b> Our objection to lamp six is withdrawn. Please see ${L('nbMap','my new plate of the night sky')}. — Nell</p>`
          : '<p><i>Nell, secretary</i> &nbsp; · &nbsp; Please remember that our finder shows everything upside down.</p>'}
      </div>
    </div>
    <div class="nbAside">In this circular &nbsp; · &nbsp; ${L('nbMap','One sky, two charts')} &nbsp; · &nbsp; ${L('nbMinutes','A ruling on the glare from Putt Planet')}</div>`,
    {tags: 'stars skywatch astronomers telescope washed stars roof finder moon red boot'});

  const points = [[32,61],[66,56],[75,16],[119,23],[113,59],[106,79],[82,90],[52,82],[32,75],[24,67],[141,58],[71,70],[80,46],[115,38]];
  const chart = svg('The same group of stars viewed on different charts. Descriptions follow the picture.', `
    <path fill="#101d39" d="M0 0h176v106H0z"/>
    <path stroke="#283858" fill="none" d="M0 20h176M0 40h176M0 60h176M0 80h176M0 100h176M20 0v106M40 0v106M60 0v106M80 0v106M100 0v106M120 0v106M140 0v106M160 0v106"/>
    <path fill="#8499bb" d="M12 9h1v1h-1zm5 12h1v1h-1zm23 21h2v1h-2zm21-15h1v1h-1zm31-16h1v1h-1zm58 15h1v1h-1zm-11 60h1v1h-1zm18-6h2v2h-2zM13 85h1v1h-1zm41 8h1v1h-1zm107-48h2v2h-2zM9 34h1v1H9zm41-20h1v1h-1zm78 63h1v1h-1zM68 97h2v2h-2zm67-93h1v1h-1z"/>
    <g class="nbOfficial" fill="#204b69" stroke="#81c6da" stroke-width="1.2">
      <path d="M32 61L141 58L106 79L82 90L52 82Z"/><path d="M32 61L75 16L66 56zM75 16L113 59L80 46zM75 16L71 70"/>
    </g>
    <g class="nbJunior" stroke="#ffb38f" stroke-width="1.4" fill="#733d5d">
      <path d="M32 61L66 56L75 16L119 23L115 38L113 59L106 79L82 90L52 82L32 75L24 67Z"/>
      <path fill="#df7871" d="M75 16L119 23L115 38L72 31zM24 67L32 61L43 59L52 82L32 75zM106 79L82 90L88 71L113 59Z"/>
      <path d="M80 46l3-7m8 10l3-7M59 69l4 4 8-3" fill="none"/>
    </g>
    <g class="nbDarkSky">
      <path fill="#080d26" d="M0 0h176v106H0z"/>${faintStars(103)}
      <path stroke="#bce6ff" d="M86 17l-39 16m30-13L61 27"/>
    </g>
    ${points.map(([x,y],i) => i % 3 ? `<circle cx="${x}" cy="${y}" r="1.5" fill="#fffada"/>` : glint(x-1,y-4,'#fffada')).join('')}`);
  page('nbMap', roof+'atlas.htm', 'South Roof · The disputed constellation', 'nbSociety', () => `
    <div class="nbKicker">JUNIOR SECTION &nbsp; / &nbsp; DRAW YOUR OWN CONSTELLATION</div>
    <h1>The disputed constellation</h1>
    <p>Each entrant received the same fourteen stars. The committee asked to have a go as well.</p>
    <fieldset class="nbChart">
      <legend>Lay a tracing over the chart</legend>
      <input type="radio" name="nbTracing" id="nbBare"${finished() ? '' : ' checked'}><label for="nbBare">No lines</label>
      <input type="radio" name="nbTracing" id="nbSenior"><label for="nbSenior">Committee</label>
      <input type="radio" name="nbTracing" id="nbKids"><label for="nbKids">Pip, 8</label>
      ${finished() ? '<input type="radio" name="nbTracing" id="nbBlackout" checked><label for="nbBlackout">11:08 pm</label>' : ''}
      ${chart}
      <div aria-live="polite">
        <p class="nbBareText">Plate V. We have removed a small flake of pastry that appeared on the original as a fifteenth star.</p>
        <p class="nbSailText"><b>The Homebound.</b> A cutter under full sail. Motion to adopt as the society’s letterhead carried by four votes to one.</p>
        <p class="nbSockText"><b>My Dad’s Sock.</b> “Everybody knows one always goes missing in the wash. I think the big silver pipe goes right up there.”<br>Motion to change the letterhead again carried unanimously.</p>
        ${finished() ? `<p class="nbBlackoutText"><b>11:08 pm, 27 August.</b> Same patch of sky with the lights out. That streak is a meteor. The first one Mars and I have ever seen together. He was always down there looking at the grass. — Nell<br>${L('nbGolf','A surprise announcement from Putt Planet »')}</p>` : ''}
      </div>
    </fieldset>
    <p>${L('nbRuling','Pip’s other great achievement')} &nbsp; · &nbsp; ${L('nbPockets','More things lost in the wash')}</p>`);
  page('nbMinutes', roof+'meeting.htm', 'South Roof · The great floodlight dispute', 'nbSociety', () => `
    <div class="nbKicker">JOINT MEETING &nbsp; / &nbsp; THURSDAY 19 AUGUST</div>
    <h1>On the matter of lamp six</h1>
    <p>Minutes agreed by South Roof and ${L('nbGolf','Putt Planet')}. Our only carbon copy spent a week on somebody’s breakfast table.</p>
    <div class="nbCarbon">
      <input type="checkbox" id="nbMargins"><label for="nbMargins">Show the notes in the margins</label>
      <ol>
        <li>Nell submits that the glare is sufficient to read a newspaper on the roof at midnight.
          <div class="nbPencil">Then how come every morning you pinch my bit with the crossword? — M</div></li>
        <li>Mars objects to the Society’s use of a bedsheet bearing the words GOOD MORNING, SUNSHINE.
          <div class="nbPencil">You can have it back when you learn to fold a fitted one. — N</div></li>
        <li>It is agreed to switch off every lamp on Friday the 27th at precisely 11:08 pm for a private engagement.
          <div class="nbPencil">I’ve sorted the timer. Buy red paint on your way home, love. — M</div></li>
        <li>In future both parties will receive their own copies of these minutes.
          <div class="nbPencil">YES, we live at the same address. NO, I will not share a copy with my husband. Look at the state of it. — N</div></li>
      </ol>
    </div>
    <p>${L('nbNight','Who else needed red paint?')} &nbsp; · &nbsp; ${L('nbRoof','Back to the observing log')}</p>`);

  layouts.nbShort = (p,html) => `<div class="nbCinema">
    <header class="nbReel">SPIN FIN &nbsp; <b>★</b> &nbsp; AFTER HOURS &nbsp; / &nbsp; VOL. 1</header>
    <div class="nbBody">${html}</div>
    <footer class="nbFoot">${L('nbSorter','The three prints')} &nbsp; · &nbsp; ${L('nbHub','Spin Fin')} &nbsp; · &nbsp; ${L('home','Low Tide')}</footer></div>`;
  const locked = () => `<h1>Viewer waiting</h1>
    <p>${playing() ? L('nbShow','See the last frame of the short first »') : L('nbSorter','Load and arrange the three prints »')}</p>`;
  const frames = [
    ['11:00 · The kiosk', 'Three stars sit in the basket. The moon stands on one red boot.', 'Friday night. Dot comes out after her last late shift at the laundry. The first shop window lights up.'],
    ['11:01 · The barber', 'The moon lifts her boot. One star is pegged to the washing line.', 'She takes a step. So does the moon. A star goes up on the line.'],
    ['11:02 · The fish shop', 'The moon lands. Two stars hang up. One is left in the basket.', 'A little further along, another window. “You can stop hiding, Mars. I can see your knees.”'],
    ['11:03 · The locksmith', 'Three stars hang above an empty basket. The moon is mid-stride.', 'A painted moon in each window. One cartoon you have to walk to see. Nell’s up on a ladder, dangling the stars on fishing line.'],
    ['11:05 · The empty shop', 'The moon has set her basket down. Her eye is shut.', '“Is she tired?” Dot asks. Somebody behind the glass says, “She can’t go on her own. She’s only got one boot.”'],
    ['11:06 · Across the glass', 'A grey-haired woman in a turquoise smock and red shoes appears beside the moon.', 'When little kids were scared to walk home, Dot drew this moon in the steam on the laundry window. “You be her other foot,” she’d tell them. “See her safely home for me.”'],
    ['11:07 · The corner', 'Dot and the moon step out together, leaving the basket behind them.', 'Mars and Nell were two of those kids. They made up the fight over the moon to put Dot off the scent. The last window’s a mirror. Dot takes a step. There they go together.'],
    ['11:08 · Lights out', 'The sky over the two walkers fills with stars.', 'For the first time since it opened, Putt Planet goes completely dark. Dot looks up. “Goodness. How big was that basket?”']
  ];
  const frameNumber = () => Math.min(position(), frames.length - 1);
  function viewer() {
    if (!playing()) return locked();
    const i = frameNumber(), [title,alt,caption] = frames[i];
    return `<div class="nbReelTitle"><h1>The other foot</h1><b>${i+1} / ${frames.length}</b></div>
      <figure class="nbMovie">${scene(i, alt)}
        <figcaption id="nbCaption"><b>${title}</b><br>${caption}</figcaption>
      </figure>
      <div class="nbControls">
        ${i ? act('nbFrame','« Back',i - 1,'nbButton nbPrevious') : L('nbSorter','« Prints','nbPrevious')}
        ${i < frames.length - 1 ? act('nbFrame','Next frame »',i + 1,'nbButton nbNext') : L('nbLetter','One extra exposure »','nbNext nbWatch')}
      </div>
      <div class="nbTransport">${i > 1 ? act('nbFrame','Rewind to start',0,'nbTextButton') : ''}${finished() && i < frames.length - 1 ? L('nbLetter','Read Dot’s note') : ''}</div>`;
  }
  actions.nbFrame = value => {
    const n = Number(value), prev = frameNumber();
    if (!playing() || !frames[n]) return;
    save(setPosition(n) | (n === frames.length - 1 ? LETTER : 0), n < prev && n > 0 ? '.nbPrevious' : '.nbNext', 'nbCaption');
  };
  page('nbShow', strip+'view.htm', 'Spin Fin · The other foot', 'nbShort', viewer, {requires: playing});

  const phone = svg('The laundrette telephone. A faded card of shop names is tucked behind its clear cover.', `
    <path fill="#638e97" d="M0 0h176v106H0z"/><path fill="#395967" d="M0 11h176v2H0zm0 38h176v2H0zm0 38h176v2H0zM30 0h2v106h-2zm38 0h2v106h-2zm38 0h2v106h-2zm38 0h2v106h-2z"/>
    <path fill="#193853" d="M47 6h88v100H47z"/><path fill="#e69a5e" d="M45 3h83v100H45z"/><path fill="#ffc77e" d="M46 4h80v4H46z"/>
    <path fill="#a34e43" d="M53 19h68v24H53zm0 29h32v46H53z"/>
    <path fill="#162844" d="M50 11h71v7h4v16h-5v4h-18V26H69v12H49v-5h-3V17h4z"/>
    <path fill="#375065" d="M51 13h68v3H51zm-2 5h4v10h-4z"/>
    ${Array.from({length:12},(_,i) => `<path fill="#ffefc8" d="M${56+(i%3)*9} ${51+Math.floor(i/3)*10}h7v7h-7z"/>`).join('')}
    <path fill="#fff2b6" d="M89 47h32v44H89z"/><path fill="#785749" d="M92 51h18v2H92zm0 6h26v1H92zm0 5h22v1H92zm0 5h25v1H92zm0 5h17v1H92zm0 5h24v1H92z"/>
    <path d="M55 38v10q-24 0-22 21T54 98" fill="none" stroke="#15213d" stroke-width="3"/>${glint(118,81,'#ffffe8')}`);
  page('nbLetter', strip+'last.htm', 'Spin Fin · One extra exposure', 'nbShort', () => finished() ? `
    <div class="nbKicker">SATURDAY 28 AUG &nbsp; / &nbsp; 12:48 AM</div>
    <h1>One extra exposure</h1>
    <div class="nbSplit">
      <div><p>Bee,</p>
        <p>Here’s the bit I never told you lot. I couldn’t leave the till to see you home. As soon as you set off with your moon I’d ring the kiosk.</p>
        <p>When you passed, they rang the barber. He’d ring the fish shop. On it went, all the way down. The last shop waited for your hall light, then gave me two rings and hung up.</p>
        <p>So all that time you thought you were walking the moon home, the whole street was walking you.</p>
        <p>Go and look behind the card on the phone.</p>
        <p>Love, Dot</p>
      </div>
      <div class="nbSnapshot">
        ${flap('Slide the card out', 'Put the card back', phone, `<div class="nbPhoneCard"><del>MARS</del> &nbsp; ✓✓ &nbsp; ’83<br><del>NELL</del> &nbsp; ✓✓ &nbsp; ’83<br><del>BEE</del> &nbsp; ✓✓ &nbsp; ’90<hr><b>DOT</b> &nbsp; ✓✓<br><small>27 AUG 04 &nbsp; 11:41 PM</small></div>
          <p>That’s my writing at the bottom. Two rings at 11:41. She’d gone back to the start twice to see it all again. — Bee</p>`)}
      </div>
    </div>
    <div class="nbTransport">${L('nbShow','« Back to the viewer')}${L('nbNight','Dot’s last shift')}${L('nbMap','Nell’s sky at 11:08 pm')}</div>` : locked(),
    {requires: finished});
})();

// Tiny Foundry • enamel, cast iron and polished brass. Everything lives in the SVG.
(function (window) {
  'use strict';

  const ink = '#0b2025', shade = '#07191e', gold = '#f6c469', gilt = '#fff0b0';
  const brown = '#804320', cream = '#fff6db', mint = '#85ffe1';
  const materials = {
    // A material is a vertical gradient, or a radial gradient prefixed with '*'.
    iron:   '0:#a8b7ac 10:#677f7d 33:#40585a 67:#324449 91:#1b3037 100:#58716d',
    steel:  '0:#ecedce 14:#b6c8b9 43:#698a89 60:#3a525a 79:#657e7a 100:#25383f',
    tread:  '0:#253f45 15:#53696a 48:#395157 74:#30484c 100:#192f34',
    track:  '0:#152b32 49:#32494d 100:#0b1c21',
    brass:  '0:#fff4af 15:#ffd881 42:#e8a248 71:#b86b2b 92:#f2b456 100:#ffe08b',
    warm:   '0:#ffe594 28:#ffbd53 70:#d78029 100:#93471f',
    brassX: '0:#844123 13:#d38134 33:#ffcd71 49:#fff1b1 78:#eda749 100:#8c4621',
    copper: '0:#ffd192 17:#ff9c6c 48:#e76439 79:#ad3924 100:#f38a48',
    roseX:  '0:#8e3523 17:#f87a4b 38:#ffd39a 68:#ea6634 100:#8f3425',
    ivory:  '0:#fffce2 40:#ffefb5 84:#edc578 100:#c18c47',
    sea:    '0:#80f2d6 19:#30b9ad 54:#147e7d 86:#075261 100:#063641',
    jade:   '0:#d0f7a2 16:#7ad596 42:#20a37f 76:#037466 100:#044442',
    blue:   '0:#7eaabd 22:#46718b 54:#32516d 95:#192d46 100:#3e6074',
    red:    '0:#ffb170 18:#fa6a42 42:#df432e 76:#ab2728 100:#681d25',
    purple: '0:#d5b3f2 23:#9472b6 68:#544370 100:#2a294b',
    flame:  '0:#ffe397 27:#ffae44 74:#ed591f 100:#ab3522',
    ice:    '0:#e3ffff 28:#aaf3ef 55:#53c9da 82:#2e94b1 100:#205573',
    lamp:   '*0:#ffffea 22:#daffe5 54:#60f4cc 86:#17b59e 100:#08746d',
    jewel:  '*0:#fffed1 18:#ffa27c 58:#ec4131 100:#8e1e2b',
    glass:  '*0:#cffff4 27:#77eeda 51:#19bcbf 78:#147789 100:#103d57',
    enamel: '*0:#3d9d97 54:#21696b 92:#0b414d 100:#052932',
    well:   '*0:#355b5e 65:#203a40 100:#0c202a',
    solar:  '*0:#fffad3 22:#ffde72 61:#ffad32 100:#e45422',
    dark:   '*0:#475961 37:#263e49 84:#112733 100:#061821'
  };
  let uid = 0;
  function paint(id, name) {
    const spec = materials[name];
    const radial = spec.startsWith('*');
    const tag = radial ? 'radialGradient' : 'linearGradient';
    // A perfectly horizontal conveyor path has a zero-height object bounding box.
    const axis = name === 'tread' ? 'gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="28" y2="72"'
      : radial ? 'cx="38%" cy="28%" r="74%"'
      : name.endsWith('X') ? 'x2="100%" y2="0%"' : 'x2="0%" y2="100%"';
    const colors = spec.replace('*', '').split(' ').map(stop => {
      const [offset, color] = stop.split(':');
      return `<stop offset="${offset}%" stop-color="${color}"/>`;
    }).join('');
    return `<${tag} id="${id}-${name}" ${axis}>${colors}</${tag}>`;
  }

  function svg(kind, body) {
    const id = 'tfArt' + (++uid).toString(36);
    const used = new Set();
    const drawing = body.replace(/@([a-zA-Z]+)/g, (_, key) => {
      used.add(key);
      return 'url(#' + id + '-' + key + ')';
    });
    const defs = Array.from(used, name => paint(id, name)).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" class="tf-art tf-art--${kind}" viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${drawing}</svg>`;
  }

  function style(fill, stroke, weight) {
    return 'fill="' + (fill || 'none') + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (weight || 1) + '"' : '');
  }
  const p = (d, f, s, w) => `<path d="${d}" ${style(f, s, w)}/>`;
  const line = (d, s, w) => p(d, null, s, w);
  const c = (x, y, r, f, s, w) => `<circle cx="${x}" cy="${y}" r="${r}" ${style(f, s, w)}/>`;
  const oval = (x, y, rx, ry, f, s, w) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${style(f, s, w)}/>`;
  const box = (x, y, w, h, r, f, s, sw) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${style(f, s, sw)}/>`;
  const group = (content, attrs) => `<g ${attrs}>${content}</g>`;
  const at = (x, y, art, scale = 1) => group(art, `transform="translate(${x} ${y}) scale(${scale})"`);
  const rot = (angle, art, x = 50, y = 50) => angle ? group(art, `transform="rotate(${angle} ${x} ${y})"`) : art;
  const pair = art => art + group(art, 'transform="translate(100 0) scale(-1 1)"');
  const many = (n, fn) => Array.from({length: n}, (_, i) => fn(i)).join('');
  const around = (n, art, offset = 0) => many(n, i => rot(offset + i * 360 / n, art));
  const motion = (name, art) => group(art, 'class="tf-art__' + name + '"');
  const dirs = { E: 0, S: 90, W: 180, N: 270 };

  function bolt(x, y, r = 3, angle = -38) {
    return c(x, y + .8, r + .7, shade) + c(x, y, r, '@brass', brown, .7) +
      rot(angle, line(`M${x - r * .62} ${y}h${r * 1.24}`, '#58331c', r * .47), x, y);
  }
  function gem(x, y, r, fill = '@lamp') {
    return c(x, y, r + 1.25, '@brass', ink, 1.75) + c(x, y, r, fill, ink, 1) +
      c(x - r * .27, y - r * .37, r * .22, '#fffde3');
  }
  function gleam(x, y, size = 1) {
    return at(x, y, motion('glint', p('M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10Z', '#fffdf1')), size);
  }
  function cog(fill, teeth, cutouts) {
    // One continuous outline keeps the root of each machined tooth seamless.
    const tip = (i, phase, r) => {
      const a = (i + phase) * Math.PI * 2 / teeth;
      return (50 + r * Math.cos(a)).toFixed(2) + ' ' + (50 + r * Math.sin(a)).toFixed(2);
    };
    const contour = 'M' + many(teeth, i => [tip(i, -.30, 34), tip(i, -.20, 45),
      tip(i, .20, 45), tip(i, .30, 34)].join(' ') + ' ') + 'Z';
    return at(0, 3, p(contour, brown, ink, 3.6)) + p(contour, fill, ink, 2.8) +
      c(50, 50, 30, null, brown, 2) + c(50, 49, 28.5, null, gilt, 1.4) +
      (cutouts ? around(5, p('M40 28Q50 23 60 28L55 36Q50 34 45 36Z', ink, brown, 1.5)) : '') +
      c(50, 50, 14, '@brass', brown, 2) + c(50, 50, 8.5, ink, gilt, 1.6);
  }
  function wheel(x, y, size, fill, animation, teeth, phase) {
    const gear = rot(phase, cog(fill, teeth, teeth >= 10));
    return at(x - size / 2, y - size / 2, motion(animation, gear), size / 100);
  }

  // Conveyor lugs share a continuous phase through straight runs and branches.
  function treads(d, width, reverse = false) {
    const band = (paint, weight, dash, gap, phase) =>
      `<path d="${d}" fill="none" stroke="${paint}" stroke-width="${weight}" stroke-linecap="butt" stroke-dasharray="${dash} ${gap}" stroke-dashoffset="${phase}" style="--tf-art-phase:${phase}px"/>`;
    return motion(reverse ? 'return' : 'feed',
      band('@tread', width, 16, 4, 0) + band('#758988', width - 3, 1.5, 18.5, 0) +
      band('#1a3036', width - 2, 2, 18, -14) + band('#243b3e', width * .73, 2, 18, -5));
  }
  const chevron = (x, y, scale = 1, fill = cream) => at(x, y,
    p('M-10-15H0L13 0 0 15H-10L2 0Z', fill, '#092f38', 3.2), scale);
  function rail(y) {
    return box(0, y, 100, 11, 0, ink) + box(0, y + 1.7, 100, 7.5, 0, '@iron') +
      box(0, y + 2, 100, 2.1, 0, '#9cada0') +
      many(2, i => {
        const x = 14 + i * 72;
        return box(x - 9, y - 1.5, 18, 14, 3, '@brass', ink, 2.2) +
          line(`M${x - 6} ${y + 1.2}h12`, gilt, 1.3) + bolt(x, y + 5.2, 3.1);
      });
  }
  function belt() {
    return box(0, 19, 100, 66, 0, '#091d23') + box(0, 25, 100, 50, 0, '@track') +
      treads('M0 50H100', 43) + rail(17) + rail(72) +
      chevron(54, 50, 1.1, mint) + chevron(76, 50, 1.1);
  }
  function turn() {
    const outside = 'M17 0H83Q83 17 100 17V83Q83 83 83 100H17Z';
    const edge = 'M22.5 0V100M77.5 0Q77.5 22.5 100 22.5M77.5 100Q77.5 77.5 100 77.5';
    return p(outside, '@track') + line(edge, ink, 11) + line(edge, '@iron', 8) +
      line('M20 0V100M75 0Q75 20 100 20M75 100Q75 75 100 75', '#9baca0', 2) +
      treads('M50 0V16Q50 50 84 50H100', 41) +
      treads('M50 100V84Q50 50 84 50H100', 41) +
      box(14, 33, 17, 34, 5, '@brass', ink, 2) + bolt(22.5, 40) + bolt(22.5, 60) +
      c(39, 50, 12, '@iron', ink, 2.5) + bolt(39, 50, 6, 40) +
      rot(90, chevron(50, 15, .76, mint), 50, 15) +
      rot(-90, chevron(50, 85, .76, mint), 50, 85) +
      chevron(65, 50, 1.04, mint) + chevron(84, 50, 1.04);
  }

  function branch(reverse = false) {
    return box(53, 17, 47, 66, 0, ink) + box(57, 19, 43, 62, 0, '@iron') +
      box(56, 27, 44, 46, 0, '@track') + treads('M60 50H100', 43, reverse) +
      box(83, 17, 13, 11, 2, '@brass', ink, 2) + box(83, 72, 13, 11, 2, '@brass', ink, 2);
  }
  function divider() {
    const outlet = chevron(85, 50, 1.07);
    return rot(180, branch(true)) + branch() + rot(90, branch()) +
      p('M19 37 33 16 68 16 80 37 80 66 64 80H36L19 64Z', '@brass', ink, 3) +
      c(50, 50, 30, '@iron', ink, 3) + c(50, 50, 25, '@enamel', gold, 2) +
      line('M31 50H45Q50 50 50 55V68M45 50H67', ink, 12) +
      line('M31 50H45Q50 50 50 55V68M45 50H67', mint, 6) +
      motion('switch', c(50, 50, 10, '@brass', ink, 2) +
        line('M46 46 54 54', '#68391f', 3.6) + line('M45 48 52 55', gilt, 1.25)) +
      bolt(35, 22, 2.8) + bolt(65, 22, 2.8) + outlet + rot(90, outlet) + chevron(13, 50, .72, mint);
  }
  function jumper() {
    const bridge = 'M13 70V47C28-7 70-7 87 47V70L77 80H64L60 58Q50 35 40 58L36 80H23Z';
    const arc = 'M11 53C31 10 53 10 72 49';
    return rot(180, branch(true)) + branch() +
      at(0, 3, p(bridge, shade, ink, 4)) + p(bridge, '@purple', ink, 3) +
      line('M17 43C32-1 67-1 83 43', '#efc8ff', 2.5) +
      pair(box(16, 64, 21, 17, 5, '@brass', ink, 2.5) + bolt(26, 72, 4.4)) +
      p('M35 85V68L41 61H59L65 68V85Z', '@iron', ink, 2.7) +
      box(36, 70, 28, 12, 2, shade) +
      p('M37 81 42 71H49L44 81ZM50 81 55 71H62L57 81Z', gold) +
      line(arc, ink, 15) + line(arc, mint, 8.5) +
      line('M16 45Q28 24 41 23', cream, 2.8) +
      chevron(66, 50, 1.13, mint) + chevron(85, 50, 1.13);
  }
  function sorter() {
    // Keep the main route wide and straight. The narrower brass chute is the overflow.
    const bypass = 'M23 49Q56 49 56 74V77H65L50 96 35 77H44V74Q44 60 23 60Z';
    const through = 'M11 42H67V30L95 50 67 70V58H11L17 50Z';
    return rot(180, branch(true)) + branch() + rot(90, branch()) +
      box(13, 14, 68, 61, 10, '@iron', ink, 3.2) +
      box(16, 11, 62, 58, 8, '@jade', ink, 2.6) +
      line('M20 24V20Q20 15 26 15H69', '#c4f6b0', 2) +
      box(15, 32, 63, 34, 5, '@well', ink, 2.3) +
      bolt(25, 23, 3.7) + bolt(69, 23, 3.7) +
      box(34, 17, 26, 11, 5, ink) + box(37, 19, 20, 6, 3, '@lamp') +
      p(bypass, '@warm', ink, 3.5) + line('M47 69V80H42L50 90', gilt, 2.1) +
      p(through, cream, ink, 4) + p('M17 54H71V61L87 50H20Z', mint);
  }

  // A fixed upright tool face sits over a separate rotating set of ports.
  function outlet() {
    return p('M72 29H91L99 37V63L91 71H72Z', ink) +
      box(76, 33, 20, 34, 5, '@sea', '#4ebaaa', 1.5) +
      line('M82 34H92M82 66H92', mint, 2) +
      p('M73 43H81V35L97 50 81 65V57H73Z', cream, '#0b353c', 2.8);
  }
  function inlet() {
    return box(79, 33, 19, 36, 5, ink) + box(81, 32, 16, 34, 4, '@iron', ink, 2) +
      box(83, 37, 15, 26, 3, '#091e24') +
      line('M93 41V59M88 41V59', '#586e6b', 2.6);
  }
  function casting(face, dir, color) {
    const shell = 'M24 7H76L92 23V76L76 92H24L8 76V23Z';
    const panel = 'M26 13H74L86 25V73L74 85H26L14 73V25Z';
    return at(0, 4, p(shell, '#0b191f', shade, 4)) +
      rot(dir, rot(90, inlet()) + rot(180, inlet()) + rot(270, inlet())) +
      p(shell, '@iron', ink, 3) + line('M9 35V24L25 8H75L91 24', '#bec7b0', 2) +
      p(panel, color, shade, 2.2) + line('M15 66V26L27 14H73L84 25', '#ffc569', 1.4) +
      box(22, 21, 56, 58, 12, '@well', ink, 2.4) +
      pair(bolt(19, 21, 3.7) + bolt(19, 77, 3.7, 35)) +
      pair(box(26, 6, 12, 8, 2, '@brass', ink, 1.5) + box(26, 84, 12, 8, 2, '@brass', ink, 1.5)) +
      face + rot(dir, outlet());
  }
  function press() {
    const pillar = box(21, 27, 11, 47, 3, '@brassX', ink, 2.2) +
      box(19, 60, 15, 14, 3, '@copper', ink, 2) +
      line('M22 64H31M22 69H31', brown, 1.5);
    const ram = box(42, 27, 16, 17, 2, '@brassX', ink, 2.4) +
      p('M35 37H65L70 43V50H30V43Z', '@brass', ink, 2.7) +
      line('M33 47H67', gilt, 2.4) + line('M42 40H58', brown, 2);
    return pair(pillar) + box(26, 66, 48, 10, 3, '@steel', ink, 2.2) +
      p('M32 68 37 60H63L68 68Z', '@brass', ink, 2.3) +
      motion('hot', box(39, 56, 22, 5, 2, '#fc883b', '#8e3617', 1.5) +
        line('M42 57.5H58', '#ffed91', 1.5)) +
      motion('ram', ram) +
      box(23, 21, 54, 13, 4, '@steel', ink, 2.7) + line('M28 24H72', '#f4ecc5', 1.5) +
      bolt(30, 27.5, 3.5) + bolt(70, 27.5, 3.5) + gem(50, 27.5, 4.5, '@jewel');
  }
  function lathe() {
    const chuck = c(50, 50, 47, '@steel', ink, 7) + c(50, 50, 33, '@well', ink, 5) +
      motion('drive', around(3, box(40, 7, 20, 33, 3, '@ivory', ink, 5)));
    const spindle = 'M34 33H43Q51 44 59 33H66V58H59Q51 47 43 58H34Z';
    return box(24, 63, 52, 12, 3, '@steel', ink, 2.6) +
      line('M28 66H72', '#f4ecc5', 2) + line('M31 71H69', ink, 2.4) +
      pair(box(24, 29, 13, 36, 4, '@copper', ink, 2.6) +
        line('M27 34V51', '#ffd39a', 2.1)) +
      at(27, 26, group(chuck, 'transform="scale(.19 .39)"')) +
      oval(65, 45.5, 6, 16, '@steel', ink, 2.5) +
      p(spindle, '@brass', ink, 2.5) +
      line('M37 38H42Q51 46 60 38H63', '#fff8c5', 3.1) +
      line('M38 52H42Q51 45 60 52H63', brown, 2) +
      p('M41 66 44 58 53 50 59 66Z', '@ice', ink, 2.4) +
      box(39, 62, 22, 8, 2, '@copper', ink, 2) + bolt(50, 66, 3.1) +
      motion('hot', line('M50 33 47 26M56 33 61 24M61 35 69 31', '#ffce67', 2.4)) +
      gleam(54, 37, 1.22);
  }
  function dye() {
    const drop = 'M50 17C48 27 30 39 30 54A20 20 0 0 0 70 54C70 39 52 27 50 17Z';
    return c(50, 50, 30, '@brass', ink, 2.6) + c(50, 50, 25, '@well', brown, 2) +
      pair(box(18, 39, 10, 22, 3, '@brassX', ink, 2.2) + line('M20 44H26M20 56H26', brown, 2)) +
      p(drop, '@red', ink, 3.1) +
      p('M33 50Q39 58 51 51T67 49Q72 69 50 72Q33 71 33 50Z', '@copper') +
      p('M35 56Q48 62 59 56T67 57Q64 72 49 72Q36 69 35 56Z', '@sea') +
      line('M50 26Q47 33 42 39', '#ffdd91', 2.6) +
      oval(41, 46, 3.8, 5.6, '#fff3c9') +
      motion('bubble', c(55, 62, 3.15, mint) + c(60, 54, 1.7, cream)) +
      motion('bubble-alt', c(44, 64, 2.2, cream) + c(50, 57, 1.65, '#fff0ce'));
  }
  function combiner() {
    return c(50, 50, 31, '@well', ink, 2.4) +
      line('M25 51Q25 23 52 23M75 48Q75 77 48 77', '#b48343', 2.5) +
      wheel(38, 39, 46, '@brass', 'drive', 10, 4) + wheel(63, 60, 37, '@copper', 'driven', 8, 17.5) +
      gem(38, 39, 4.1) + gem(63, 60, 3.2, '@jewel') +
      box(30, 65, 12, 6, 3, '@lamp', ink, 1.6) + box(58, 29, 12, 6, 3, '@lamp', ink, 1.6);
  }

  function terminal(goal, dir, item) {
    const outline = 'M24 7H76L92 23V76L76 92H24L8 76V23Z';
    const destination = box(34, 0, 32, 17, 5, ink) + box(36, 1, 28, 12, 4, '@red', brown, 1) +
      p('M39 4H61L50 15Z', cream, '#661e16', 1.7);
    const housing = goal ? '@red' : '@jade';
    const trim = goal ? '#ffae6e' : '#9bf3cb';
    const panel = at(0, 4, p(outline, shade, shade, 3)) + p(outline, housing, ink, 3) +
      line('M10 40V24L25 9H75L90 24V40', trim, 2.2) +
      pair(bolt(19.5, 20, 4.2) + bolt(19.5, 78, 4.2, 35)) +
      c(50, 50.8, 36, '#17282b', ink, 2) + c(50, 49, 35, '@brass', brown, 1.5) +
      c(50, 49, 30.7, '@well', ink, 2.4) +
      line('M25 34Q33 20 50 20Q67 20 75 34', '#6b9291', 1.6) +
      line('M28 69Q48 88 72 69', trim, 1.4) +
      at(20.3, 19.3, illustration(item), .594);
    if (goal) return panel + around(4, destination);
    const sourcePort = box(69, 30, 31, 40, 6, ink) + box(74, 34, 25, 32, 5, '@enamel', '#57ceae', 1.5) +
      p('M73 43H81V35L98 50 81 65V57H73Z', cream, '#053339', 2.8);
    // Offset only the case. Its contents always stay upright relative to the board.
    const dx = [-6, 0, 6, 0][dir / 90], dy = [0, -6, 0, 6][dir / 90];
    return at(2 + dx, 1 + dy, panel, .96) + rot(dir, sourcePort);
  }
  function block() {
    const body = 'M23 8H77L91 22V78L77 92H23L9 78V22Z';
    const brace = box(14, 42, 72, 16, 4, '@iron', ink, 2.8) +
      line('M19 45H81', '#98a69a', 1.7) + line('M24 54H76', '#253437', 2);
    return at(0, 4, p(body, shade, shade, 3)) + p(body, '@iron', ink, 3) +
      box(17, 16, 66, 68, 9, '@track', ink, 2.6) +
      many(5, i => line('M24 ' + (28 + 11 * i) + 'H76', '#101f25', 4)) +
      rot(45, brace) + rot(-45, brace) +
      around(4, box(32, 7, 36, 9, 2, '#263438', ink, 1.8) +
        many(3, i => p('M' + (33 + 11 * i) + ' 15l4-7h6l-4 7Z', '#c28a49'))) +
      pair(bolt(21, 21, 4.8) + bolt(21, 79, 4.8, 30)) + c(50, 50, 12, '@iron', ink, 2.6) +
      bolt(50, 50, 7);
  }

  // Components. Broad facets and dark seams remain distinct on a moving belt.
  function brass() {
    const silhouette = 'M5 56 18 32 65 15 85 23 96 53 89 65 37 86 8 73Z';
    return at(0, 3, p(silhouette, ink, ink, 3.8)) +
      p(silhouette, '@brass', ink, 3.2) +
      p('M18 32 65 15 85 23 36 42Z', '@ivory', '#a46323', 1.8) +
      p('M18 33 36 42 37 81 7 70 7 56Z', '@warm', '#b26b20', 1.5) +
      p('M37 43 84 25 94 52 89 62 37 82Z', '@brass', '#a86121', 1.5) +
      p('M37 69 94 49 90 61 37 82 9 71 7 59Z', '#ae571e') +
      line('M8 57 37 69 93 48M18 33 36 42 83 24M36 42V67', '#fff1aa', 2.7) +
      line('M42 54 62 47M42 60 53 56', '#9c541e', 2.4) +
      p('M35 32 50 25 65 26 49 33Z', '#d4852a', '#a35b22', 1.3) +
      line('M43 31 51 28 57 28', gilt, 1.7) + gleam(80, 26, .95);
  }
  function copper() {
    const spool = oval(34, 45, 23, 33, '@copper', ink, 3.7) +
      box(32, 12, 35, 66, 2, '@copper') +
      line('M34 12H67M34 78H67', ink, 3.4) +
      many(5, i => {
        const x = 33 + i * 7;
        return line(`M${x} 12c-29 1-29 65 0 66`, '#8e361f', 3.2) +
          line(`M${x + 2.2} 15q-11 0-16 20`, '#ffba7d', 2.35);
      }) +
      oval(66, 45, 23, 33, '@roseX', ink, 3.5) +
      oval(66, 45, 16, 25, '@copper', '#86321d', 2.5) +
      oval(67, 45, 10, 17, '#251e22', '#ffbc80', 2) +
      line('M51 31Q56 17 65 17M52 62Q57 74 68 73', '#ffdda3', 2.6);
    const wire = 'M74 66C91 83 80 96 56 88S22 84 12 89';
    return rot(-14, spool, 50, 45) +
      line(wire, ink, 10) + line(wire, '#f9794c', 6) +
      line('M74 64C90 81 81 93 56 86S22 82 12 87', '#ffc089', 2.1) +
      c(12, 89, 3.5, gilt, brown, 1.2) + gleam(29, 32, .75);
  }
  function glass() {
    const outline = 'M60 4 87 30 76 74 40 95 14 67 21 29Z';
    return p(outline, '@ice', ink, 4.6) +
      p('M60 6 79 30 54 40 27 30Z', '#c4fbfa') +
      p('M23 30 54 40 39 91 16 66Z', '#6ddcdf') +
      p('M23 30 34 49 39 91 16 66Z', '#2e9db8') +
      p('M54 40 85 30 74 73 39 92Z', '#2286a4') +
      p('M54 40 85 30 65 50 39 92Z', '#8af0eb') +
      p('M60 6 85 30 54 40Z', '#6ecbdb') +
      p('M60 6 50 19 34 35 24 30Z', '#f4ffff') +
      line('M23 30 54 40 85 30M54 40 60 8M54 40 39 91', '#ddffff', 2.3) +
      line('M17 65 23 31 58 7', '#f3ffff', 3) +
      gleam(80, 28, 1.15) + gleam(29, 56, .63);
  }
  function gear() {
    return motion('spin', cog('@brass', 10, true) +
      line('M26 36Q35 21 52 22', '#ffefa8', 2.3) +
      c(50, 50, 8.5, '@well', '#ffe6a0', 2)) + gleam(77, 26, .73);
  }
  function spring() {
    // Each front run crosses the darker back of the next winding.
    const wire = 'M21 88Q18 79 50 74C89 68 94 57 69 54S18 54 20 64S80 61 80 44S20 32 20 44S80 39 80 24S21 11 20 23Q19 30 33 30';
    const fronts = 'M21 88Q18 79 50 74C71 71 82 65 81 60M20 64C22 74 80 59 80 44M20 44C22 54 80 37 80 24M20 23Q19 30 33 30';
    const shine = 'M22 86Q21 79 52 72M21 62Q24 70 54 60M21 42Q24 50 55 38M22 21Q20 26 32 28';
    return rot(9, motion('coil', line(wire, ink, 15) + line(wire, '#a7462b', 9.5) +
      line(fronts, ink, 14) + line(fronts, '@roseX', 9.6) + line(shine, '#ffd6a5', 3) +
      c(21, 88, 4.6, '#ffd49a', brown, 1.6) + c(33, 30, 4.6, '#ffd49a', brown, 1.6))) +
      gleam(75, 43, .76);
  }
  function lens() {
    return c(50, 52, 43, ink, ink, 3) + c(50, 49, 42, '@brass', ink, 3.6) +
      c(50, 49, 36, '@iron', brown, 2.3) + c(50, 49, 32, '@glass', ink, 2.5) +
      line('M24 37Q36 11 65 24', '#e7fff5', 3.5) +
      p('M21 49Q22 25 51 20L69 27 26 61Z', '#a0fff0') +
      p('M49 73 77 48Q75 78 49 77Z', '#57dcda') +
      line('M27 50 56 26', '#effff7', 5.2) +
      line('M38 61 67 35', '#75f8e6', 2.6) +
      c(50, 49, 30.5, null, '#d1fff6', 1.5) +
      around(4, bolt(50, 10.5, 2.6), 45) + gleam(72, 26, 1.03);
  }
  function sun() {
    const ray = p('M40 23 50 3 60 23 51 32Z', '@brass', ink, 2.8) +
      p('M50 6V25L57 23Z', '#e67723') + line('M44 21 50 8', '#fff6b8', 1.8);
    return motion('spin', around(8, p('M44 22 50 10 56 22 50 34Z', '@copper', ink, 2.9), 22.5) + around(8, ray)) +
      c(50, 50, 30.5, '@brass', ink, 3.2) + c(50, 50, 25.5, '@solar', '#ad481d', 2) +
      line('M32 40Q41 23 60 31', '#fff7b2', 3) +
      p('M50 32Q53 47 67 50Q53 53 50 68Q47 53 33 50Q47 47 50 32Z', '#fff4af', '#bd5d21', 1.7) +
      c(50, 50, 6, '@jewel', brown, 1.6) + gleam(73, 28, .9);
  }
  function ribbon() {
    const tail = p('M43 42Q34 61 12 79L29 78 35 92Q46 75 51 49Z', '@red', ink, 3) +
      line('M31 80Q40 69 46 53', '#ff9961', 2.5);
    const loop = p('M48 42C35 26 20 12 11 18S1 59 12 64Q24 71 47 53Z', '@red', ink, 3.6) +
      p('M43 47C21 33 12 39 10 51Q10 68 43 50Z', '#8b2330', '#611d25', 2.2) +
      p('M11 52Q21 47 41 49Q22 62 13 59Z', '#e64532') +
      line('M10 40Q10 16 20 20Q30 24 39 35', '#ffbe82', 3.1) +
      line('M17 30Q25 30 36 39', '#ff9170', 2.1);
    return rot(-7, motion('silk', pair(tail)) + pair(loop) +
      box(39, 35, 22, 23, 6, '@brass', ink, 3) + gem(50, 46, 6.4, '@glass') +
      gleam(57, 37, .82));
  }
  function moon() {
    const arc = 'M66 8C32 19 36 70 89 65A43 43 0 1 1 66 8Z';
    return at(0, 3, p(arc, '#4d8faa', ink, 4)) + p(arc, '@ivory', ink, 3.9) +
      p('M48 13C13 34 32 86 80 71Q51 99 23 69Q0 30 48 13Z', '#74c8d8') +
      line('M48 13C16 26 16 62 44 76', '#f6ffff', 3) +
      line('M58 14C36 33 49 66 82 66', '#e9a43f', 2) +
      c(30, 52, 4.5, '#37778c', '#ebffff', 1.3) + c(37, 65, 2.5, '#37778c') +
      p('M72 16 77 29 91 34 78 39 72 53 66 39 53 34 66 28Z', '@brass', ink, 3.3) +
      gleam(72, 34, .78) + gleam(42, 18, .8);
  }
  function rotor() {
    const vane = p('M41 44C25 23 44 2 64 7Q73 9 77 18C62 16 55 25 57 40L51 48Z', '@brass', ink, 3.4) +
      p('M43 40Q37 14 67 13Q49 17 51 40Z', '@warm') +
      line('M39 30Q38 14 56 10Q66 9 71 14', '#fff6bf', 3.1) +
      line('M48 40Q46 25 58 19', brown, 2.2);
    return motion('spin', around(5, vane) +
      c(50, 50, 16, '@copper', ink, 3.1) + c(50, 50, 12, '@brass', brown, 2) +
      p('M42 50 46 43H54L58 50 54 57H46Z', '@well', gilt, 2)) +
      gleam(61, 11, .83);
  }
  function bell() {
    const skirt = 'M12 72Q23 63 24 44C25 12 75 12 76 44Q77 63 88 72Q50 83 12 72Z';
    return rot(-9, motion('silk',
      c(50, 15, 9, null, ink, 9) + c(50, 15, 9, null, gold, 4.8) +
      line('M43 11Q46 4 54 7', cream, 2) +
      oval(50, 75, 38, 10, '#5e2521', ink, 3.8) +
      c(50, 83, 11.5, '@brass', ink, 3) + line('M43 84Q43 89 51 90', gilt, 2.1) +
      p(skirt, '@red', ink, 3.6) +
      p('M20 68Q30 58 31 43Q32 29 46 26Q33 40 36 70Z', '@copper') +
      line('M30 50Q29 28 47 25', '#ffe4ac', 3.7) +
      line('M22 63Q50 70 78 63', '#ffbc57', 3.3) +
      box(39, 16, 22, 8, 4, '@brass', ink, 2.2) +
      p('M14 67Q50 76 86 67L90 76Q50 86 10 76Z', '@brass', ink, 2.9) +
      line('M16 70Q50 78 84 70', gilt, 2.5) + gleam(31, 37, .95)));
  }
  function prism() {
    const cut = 'M5 38 24 11H76L95 38 50 94Z';
    return p(cut, '@ice') +
      p('M5 38 24 11 31 38Z', '#ff9988') + p('M24 11H50L31 38Z', '#ffe985') +
      p('M31 38 50 11 69 38Z', '#d2ffe3') + p('M50 11H76L69 38Z', '#7fe9ff') +
      p('M69 38 76 11 95 38Z', '#e3b4ff') +
      p('M5 38H25L50 94Z', '#fa4b59') + p('M25 38H39L50 94Z', '@warm') +
      p('M39 38H53L50 94Z', '#7cf9ad') + p('M53 38H69L50 94Z', '@ice') +
      p('M69 38H81L50 94Z', '#4275dc') + p('M81 38H95L50 94Z', '#a24dde') +
      line('M25 38 50 94 69 38M24 11 5 38H95L76 11M32 38 50 11 69 38', '#fffde3', 2.6) +
      line(cut, ink, 3.7) + gleam(27, 24, 1.34) + gleam(78, 42, .84);
  }

  // Finished clockwork. A winding key, jeweled pivots and brass edge bands
  // tie the disparate silhouettes to the same little workshop.
  function eye(x, y, radius, iris = '@ivory') {
    return c(x, y, radius, iris, ink, 2.8) + motion('blink',
      c(x, y, radius * .62, '#0b2028') +
      c(x - radius * .19, y - radius * .24, radius * .23, '#fffdf0'));
  }
  function key(x, y, scale = 1, angle = 0) {
    return at(x, y, rot(angle, box(-4, -18, 8, 21, 2, '@brassX', ink, 2.5) +
      motion('wind', c(-7, -21, 9.5, '@brass', ink, 2.6) + c(7, -21, 9.5, '@brass', ink, 2.6) +
        c(-7, -21, 3.9, ink) + c(7, -21, 3.9, ink)) +
      box(-7, -7, 14, 8, 2, '@brass', ink, 1.8), 0, 0), scale);
  }
  function bird() {
    const feet = 'M42 70 40 86 31 90H48M63 71 63 86 55 90H74';
    const wing = p('M64 54Q40 35 14 67Q27 67 34 63L26 75Q42 75 49 67L45 75Q65 71 64 54Z', '@sea', ink, 3) +
      p('M60 54Q42 42 21 64Q37 60 47 54Q45 61 36 68Q55 63 60 54Z', '#78e1cc') +
      line('M32 64Q42 63 51 56M44 69Q51 66 57 59', '#116574', 2.1) +
      bolt(56, 55, 4.1);
    return key(40, 35, .9, -17) +
      line(feet, ink, 7.5) + line(feet, gold, 3.7) +
      p('M34 57 5 35 10 54 4 57 30 70Z', '@blue', ink, 3.2) +
      line('M12 46 28 59M14 56 26 61', '#66cfcc', 2) +
      p('M77 28 97 38 76 46Z', '@brass', ink, 3.2) +
      p('M20 53Q25 37 47 34C51 6 86 11 85 35Q84 47 79 58C69 88 34 86 20 53Z', '@sea', ink, 3.8) +
      p('M43 74Q64 56 61 42Q75 46 83 39C80 68 64 85 43 74Z', '@copper', '#863e22', 1.7) +
      line('M44 73Q62 60 61 42Q76 46 82 40', '#ffdd86', 2.5) +
      line('M55 27Q65 12 78 24', '#a8fff0', 2.6) + eye(69, 32, 7.6) +
      motion('wing', wing);
  }
  function watch() {
    const ticks = many(12, i => rot(30 * i,
      line(i % 3 === 0 ? 'M50 30V36' : 'M50 31V34', '#6a3a22', i % 3 === 0 ? 3.4 : 2), 50, 57));
    return c(50, 13, 9, null, ink, 9) + c(50, 13, 9, null, '#efae51', 4.7) +
      line('M43 10Q46 3 54 6', '#fff6b8', 2) +
      box(40, 14, 20, 10, 3, '@brass', ink, 2.5) +
      line('M45 16V21M50 16V21M55 16V21', brown, 1.6) +
      rot(39, box(45, 12, 10, 12, 3, '@brass', ink, 2.2), 50, 57) +
      c(50, 58, 39, brown, ink, 3.6) + c(50, 56, 38, '@brass', ink, 2.7) +
      c(50, 57, 32, '#632f20', brown, 1.4) + c(50, 57, 29, '@ivory', '#fff0bd', 2) + ticks +
      c(50, 71, 7.5, '@brass', '#ab682c', 1.4) +
      line('M50 66V71L54 72', ink, 2.1) +
      line('M38 46 50 57 65 39', ink, 4.7) +
      at(50, 57, motion('second',
        box(-25, -25, 50, 50, 0, 'none') + line('M-7 2 24 -7', '#d03a2d', 2.3) + c(20, -6, 2.5, '#d03a2d'))) +
      c(50, 57, 4.3, '@brass', ink, 1.9) + gleam(22, 32, .9);
  }
  function bug() {
    const legs = 'M29 43 13 32 10 20M29 52 11 51 5 57M29 64 16 75 16 85';
    const feeler = 'M43 22Q43 10 29 7';
    const shell = p('M48 38Q20 29 19 58Q18 86 45 93C50 88 50 59 48 38Z', '@jade', ink, 3.3) +
      p('M41 40Q22 38 23 62Q27 51 40 49Z', '#8ee2ad') +
      line('M38 42Q25 42 24 61M25 67Q28 80 40 85', '#c4f6b0', 2.4) +
      line('M44 43Q47 67 43 87', gold, 2.1) +
      oval(35, 57, 5.2, 6.7, '@enamel', '#f7cb75', 1.8) + c(37, 73, 3.4, '@brass', ink, 1.4);
    return motion('legs', pair(line(legs, ink, 7) + line(legs, '#e99d49', 3.5) +
      c(14, 32, 3.4, '@brass', ink, 1.5) + c(11, 51, 3.4, '@brass', ink, 1.5) +
      c(16, 75, 3.4, '@brass', ink, 1.5))) +
      pair(line(feeler, ink, 5.4) + line(feeler, gold, 2.2) + c(28, 7, 3.7, '@brass', ink, 1.8)) +
      oval(50, 28, 17, 15, '@dark', ink, 3) + pair(eye(41, 23, 4.8, '@lamp')) +
      oval(50, 61, 29, 34, '@well', ink, 3) +
      motion('shells', pair(shell)) +
      p('M26 40Q31 26 50 27Q69 26 74 40Q60 37 50 46Q40 37 26 40Z', '@brass', ink, 2.9) +
      gem(50, 37, 5.6, '@jewel') + gleam(70, 49, .88);
  }
  function fox() {
    const ear = p('M12 47 8 7Q28 12 40 30Z', '@copper', ink, 3.7) +
      p('M17 38 14 15 33 31Z', '@dark', '#ffb670', 2.3) +
      line('M21 33 19 26 26 31', '#d96438', 2.4);
    const cheek = p('M8 57Q31 53 46 73L50 90 23 76 29 74 12 68 19 66Z', '@ivory', ink, 2.6) +
      line('M20 60Q36 62 44 77', '#ffefd4', 2.2);
    const brow = p('M17 45Q28 33 45 44Q31 44 28 51Z', '#ffd17c', brown, 1.5) +
      line('M35 32Q44 35 45 46L49 68', '#ffcc73', 2.1) +
      p('M20 48Q40 42 41 59Q27 63 20 48Z', '#492722', ink, 2) +
      eye(33.5, 53.8, 5.3, '@lamp');
    return key(50, 29, .79) + pair(ear) + p('M7 56 19 35 38 23 62 23 81 35 93 56 85 68 53 92H47L15 68Z', '@copper', ink, 3.7) +
      p('M31 27 50 20 69 27 50 66Z', '@flame', '#933922', 1.7) +
      pair(cheek + brow) + gem(50, 33, 5.6, '@glass') +
      p('M38 77Q50 68 62 77L55 87 50 90 45 87Z', '@ivory', brown, 2.3) +
      p('M41 76Q50 72 59 76Q56 85 50 85Q44 85 41 76Z', '@dark', ink, 2.6) +
      line('M45 77 50 76', cream, 1.8);
  }
  function orrery() {
    const track = 'M10 42a40 25 0 1 0 80 0a40 25 0 1 0-80 0';
    const orbit = rot(-23, line(track, ink, 7) + line(track, gold, 3.8), 50, 42);
    const planet = (x, y, radius, material) =>
      c(x, y, radius, material, ink, 3) +
      c(x - radius * .27, y - radius * .32, radius * .25, cream);
    // Project the orbits onto the tilted plane. The inverse projection keeps
    // the two revolving planets round and their specular highlights upright.
    const satellite = (x, material) => at(x, 0, motion('planet',
      group(planet(0, 0, 9.3, material), 'transform="scale(1 1.6)"')));
    const planets = at(50, 42, rot(-23, group(motion('orbit',
      satellite(-40, '@glass') + satellite(40, '@jewel')), 'transform="scale(1 .625)"'), 0, 0));
    return p('M41 51 45 76 29 84 29 90H71V84L55 76 59 51Z', '@brassX', ink, 3.2) +
      box(36, 72, 28, 8, 4, '@brass', ink, 2.2) +
      box(22, 85, 56, 10, 4, '@brass', ink, 2.8) +
      line('M28 88H72', gilt, 2.2) +
      rot(39, oval(50, 42, 17, 39, null, ink, 6.3) + oval(50, 42, 17, 39, null, '#d78344', 3), 50, 42) +
      orbit + line('M50 10V64', ink, 5) + line('M50 10V64', gold, 2.5) +
      gem(50, 10, 5.3) + planet(50, 42, 19, '@solar') +
      line('M34 39Q38 25 51 26', '#fff7b5', 2.6) +
      rot(-23, line('M10 42A40 25 0 0 0 90 42', ink, 6.4) +
        line('M10 42A40 25 0 0 0 90 42', gold, 3.6), 50, 42) + planets +
      planet(70, 68, 6.8, '@jade') + gleam(39, 27, .93);
  }
  function fish() {
    const tail = p('M33 51Q18 30 5 29L11 51 5 73Q21 71 33 55Z', '@sea', ink, 3.7) +
      line('M11 36 25 49 15 48M11 67 25 56 15 57', '#9bf2d4', 2.4);
    const scale = (x, y) => at(x, y,
      p('M0 0Q-10 7 0 14Q9 7 0 0Z', '@warm', '#9d4b28', 1.7) +
      line('M-2 7Q-2 4 0 3', gilt, 1.5));
    return motion('tail', tail) +
      p('M32 39Q34 25 55 16L52 22 70 19 64 34Z', '@sea', ink, 3.2) +
      line('M41 33 50 23M51 31 61 24', '#89ecd5', 2.1) +
      p('M35 65Q39 81 56 83L53 72Z', '@sea', ink, 3) +
      p('M21 51Q37 24 68 29Q88 32 96 48L89 53 94 58C73 83 42 79 21 55Z', '@copper', ink, 3.5) +
      p('M27 58Q54 73 91 56Q72 82 44 70Z', '@ivory') +
      line('M37 41Q49 30 68 33', '#ffe1a1', 2.5) +
      scale(44, 38) + scale(54, 35) + scale(37, 47) + scale(49, 49) + scale(59, 47) +
      p('M66 31Q56 53 70 72Q56 70 55 52Q55 38 66 31Z', '@brass', '#76371f', 1.9) +
      p('M63 56Q56 63 42 61Q47 74 62 68Z', '@sea', ink, 2.1) +
      eye(78, 45, 8.8) + line('M81 57Q86 59 91 54', '#652928', 2.2) + bolt(28, 52, 4.1);
  }
  function owl() {
    const wing = p('M21 46Q6 64 13 86Q33 78 32 57Z', '@blue', ink, 3.2) +
      line('M16 77Q17 66 25 58M20 79 27 68', '#8cc3cc', 2.2);
    const face = c(31.5, 42, 20.7, '@brass', ink, 3.3) + c(31.5, 42, 16, '@well', brown, 2.1) +
      eye(31.5, 42, 12.5, '@solar') + line('M17 32Q27 20 40 27', '#fff4af', 2.1) +
      bolt(20, 54, 2.4);
    const feather = (x, y) => at(x, y,
      p('M-6 0Q0 3 6 0Q5 7 0 9Q-5 7-6 0Z', '@ivory', '#a26334', 1.3));
    return pair(box(26, 83, 17, 10, 5, '@brass', ink, 2.5) +
        line('M32 87V92M37 87V92', brown, 1.6)) +
      p('M14 9 37 20Q50 17 63 20L86 9 83 34 78 67Q73 90 50 90Q27 90 22 67L17 34Z', '@purple', ink, 3.8) +
      pair(p('M19 16 33 23 22 29Z', '#fff0b0') + wing) +
      p('M28 55H72Q69 86 50 86Q31 86 28 55Z', '@warm', ink, 2.3) +
      feather(39, 64) + feather(50, 66) + feather(61, 64) + feather(44, 74) + feather(56, 74) +
      pair(face) +
      p('M41 55 50 48 59 55 50 66Z', '@brass', ink, 2.7) +
      p('M50 51 56 55 50 62Z', '#c76325') + gem(50, 23, 4.3, '@glass');
  }
  function train() {
    const wheelAt = (x, y, r) => at(x, y, c(0, 0, r, '@red', ink, 3.4) +
      c(0, 0, r - 3.2, null, '#ffb272', 1.6) +
      motion('wheels', many(4, i => rot(i * 45, line(`M0 ${3 - r}V${r - 3}`, '#7a2520', 2.2), 0, 0))) +
      c(0, 0, r * .34, '@brass', ink, 1.7));
    return motion('steam', c(28, 15, 6, '#d5efdc', ink, 2.3) + c(38, 9, 5.8, cream, ink, 2.2)) +
      p('M18 45 18 37 12 29V23H36V29L30 37V45Z', '@iron', ink, 3.2) +
      box(11, 21, 26, 9, 2, '@brass', ink, 2.6) +
      box(39, 30, 13, 17, 6, '@brassX', ink, 2.5) +
      box(57, 25, 33, 42, 3, '@jade', ink, 3.2) +
      box(52, 17, 42, 11, 4, '@red', ink, 3.1) +
      line('M57 20H90', '#ffc189', 2.3) +
      box(64, 32, 18, 18, 4, '@well', '#ffd79a', 2.7) +
      p('M66 43V36L68 34H79Z', '#78ccc5') +
      box(13, 41, 49, 26, 7, '@sea', ink, 3.1) +
      line('M21 45H55', '#a3ead2', 2.4) +
      box(22, 40, 7, 26, 2, '@brass', ink, 1.7) + box(46, 40, 7, 26, 2, '@brass', ink, 1.7) +
      box(9, 48, 9, 16, 2, '@brass', ink, 2.5) +
      box(9, 63, 85, 11, 3, '@red', ink, 3.2) + line('M13 66H89', '#ffc68b', 1.9) +
      p('M12 73H22V89H3Z', '@brass', ink, 2.7) +
      wheelAt(30, 80, 11.6) + wheelAt(52, 80, 11.6) + wheelAt(78, 78, 15.4) +
      motion('linkage', line('M30 81H52L78 78', ink, 7) + line('M30 81H52L78 78', '#ffd174', 3.5) +
        c(30, 81, 2.8, '@ivory', brown, 1) + c(78, 78, 2.8, '@ivory', brown, 1));
  }
  function dragon() {
    const horn = 'M57 29Q69 22 76 6Q78 23 64 38Z';
    const mane = 'M52 27 85 20 78 33 96 32 86 47 97 53 83 61 93 74 77 75 86 89 58 81Z';
    return p(mane, '@red', ink, 3.6) +
      line('M64 35 79 25 72 41 87 36M77 54 89 53M70 67 83 70M65 74 76 82', '#ffb453', 2.5) +
      p('M38 31Q24 21 30 8Q36 21 49 24Z', '@brass', ink, 2.8) +
      p('M20 51Q24 28 44 25Q67 21 76 45L70 60Q62 76 79 90H42Q50 80 45 67L21 74 8 67 6 55Z', '@jade', ink, 3.6) +
      p('M48 62Q58 67 54 75L51 89H69Q57 81 62 62Z', '@ivory', brown, 2.1) +
      line('M53 72 59 74M53 81 62 83', '#aa632c', 1.8) +
      p(horn, '@brass', ink, 3) + line('M61 29Q68 25 73 16', '#fff5a8', 2.2) +
      p('M52 40Q67 31 84 36L71 50 58 53Z', '@sea', ink, 2.6) +
      line('M62 44 76 39 69 46', '#86e6b3', 2.1) +
      p('M12 61 50 57Q45 76 19 76L9 68Z', '#66242a', ink, 2.8) +
      p('M15 61 26 61 20 71ZM35 59 42 58 38 66Z', cream, '#502520', 1.6) +
      p('M7 59Q7 46 19 48L28 52Q37 56 49 55Q36 63 7 63Z', '@jade', ink, 2.5) +
      oval(16, 55, 3.6, 2.5, ink) + line('M11 52 18 50', '#dafca9', 1.9) +
      eye(40, 43, 9.4, '@solar') +
      p('M25 33Q38 35 56 26Q49 40 36 39Z', '@brass', ink, 2.1) +
      gem(61, 55, 5, '@jewel') +
      motion('whisker', line('M45 62Q30 84 15 79Q4 77 6 87', ink, 6) +
        line('M45 62Q30 84 15 79Q4 77 6 87', gold, 3.2));
  }
  function pump() {
    const piston = box(31, 14, 12, 49, 2, '@brassX', ink, 3) +
      box(12, 6, 50, 14, 6, '@red', ink, 3.5) + line('M18 10H55', '#ffb980', 2.9) +
      box(29, 5, 16, 17, 3, '@brassX', ink, 2.2);
    const spout = 'M52 37H70Q92 37 92 60H78Q78 51 69 51H52Z';
    return p(spout, '@copper', ink, 3.6) + line('M58 41H70Q85 41 87 54', '#ffcc89', 2.8) +
      box(74, 55, 22, 9, 3, '@brass', ink, 2.8) +
      p('M85 68Q75 79 75 84A10 10 0 0 0 95 84Q95 79 85 68Z', '@ice', ink, 3) +
      line('M80 85Q79 83 83 78', '#e7ffff', 2.6) +
      motion('coil', piston) +
      box(18, 35, 38, 49, 7, '@sea', ink, 3.6) +
      box(25, 45, 24, 28, 4, '@glass', ink, 2.6) +
      line('M29 63V50M42 51H46M39 57H46M42 63H46', '#cbfff4', 2.4) +
      box(13, 30, 48, 12, 4, '@brass', ink, 2.9) +
      box(14, 76, 46, 11, 4, '@brass', ink, 2.8) +
      box(7, 84, 60, 10, 4, '@copper', ink, 3) + bolt(17, 89, 3) + bolt(57, 89, 3) +
      gleam(24, 34, .82);
  }
  function bloom() {
    const leaf = p('M48 82Q17 87 8 59Q36 54 48 82Z', '@jade', ink, 3.2) +
      line('M15 63Q31 68 43 79', '#ccf399', 2.7) +
      line('M26 69 30 77M36 74 34 68', '#116554', 2);
    const petal = p('M39 36Q27 13 50 6Q73 13 61 36L50 45Z', '@warm', ink, 3.6) +
      p('M50 10Q41 15 44 31L50 25 57 31Q59 15 50 10Z', '#ffda49') +
      line('M42 20Q43 13 50 10', '#fff8b6', 3);
    return box(44, 51, 12, 35, 4, '@brassX', ink, 3) + motion('shells', pair(leaf)) +
      p('M33 78H67L62 95H38Z', '@copper', ink, 3.3) +
      box(30, 76, 40, 9, 3, '@brass', ink, 2.8) + bolt(50, 90, 3.7) +
      at(12, -2, motion('spin', around(10, petal)), .76) +
      c(50, 36, 20.5, '@copper', ink, 3.1) + c(50, 36, 17, '@dark', '#ffca76', 2.1) +
      pair(eye(42.8, 33, 5.3, '@lamp')) +
      line('M44 43Q50 49 56 43', gilt, 2.9) + gleam(33, 25, .75);
  }
  function carillon() {
    const chime = (x, y, size) => at(x, y, motion('silk',
      line('M0-29V-16', gold, 3.8) + c(0, 3, 4.5, '@copper', ink, 2.1) +
      p('M-12 0Q-8-4-8-12C-8-24 8-24 8-12Q8-4 12 0Z', '@brassX', ink, 2.7) +
      line('M-10-2H10', gilt, 2.4)), size);
    return box(13, 20, 74, 54, 6, '@dark', ink, 3) +
      pair(box(9, 23, 9, 48, 3, '@brassX', ink, 2.6)) +
      chime(28, 51, .85) + chime(72, 51, .85) + chime(50, 56, 1.16) +
      p('M6 26Q7 16 24 15L50 5 76 15Q93 16 94 26Z', '@purple', ink, 3.6) +
      line('M15 20 27 18 50 9 73 18 85 20', '#ffe49c', 2.3) +
      box(6, 22, 88, 9, 3, '@brass', ink, 2.7) + gem(50, 20, 6.7, '@jewel') +
      pair(box(15, 85, 16, 10, 4, '@brass', ink, 2.6)) +
      box(6, 64, 88, 25, 5, '@purple', ink, 3.5) +
      box(14, 69, 72, 15, 2, '@ivory', ink, 2.4) +
      many(6, i => at(24 + i * 10.4, 69, line('M0 0V15', brown, 1.6) +
        (i === 2 ? '' : box(-2.8, 0, 5.6, 9.5, 1, ink)))) + gleam(66, 24, .89);
  }
  function motor() {
    const windings = many(3, i => at(i * 5, 0,
      line('M19 29C2 31 2 72 19 74', ink, 8) +
      line('M19 29C2 31 2 72 19 74', '#f27f46', 5.4) +
      line('M9 42Q11 32 19 30', '#ffdda3', 2.4)));
    const vents = motion('wheels', around(6,
      p('M38 12Q50 7 62 12L55 31H45Z', ink, '#93aaa1', 2.8)));
    return box(16, 73, 62, 16, 4, '@iron', ink, 3.3) +
      line('M21 83H72', '#91aba5', 2.4) + bolt(24, 82, 3.7) + bolt(69, 82, 3.7) +
      box(31, 10, 23, 12, 3, '@brass', ink, 2.6) +
      box(24, 16, 36, 16, 4, '@red', ink, 2.8) + line('M28 20H56', '#ffcb8b', 2.3) +
      windings + box(19, 24, 51, 55, 9, '@sea', ink, 3.4) +
      many(4, i => at(0, i * 11, line('M24 35H61', ink, 5) + line('M24 33H61', '#65c9b8', 2))) +
      oval(69, 51.5, 17, 27.5, '@steel', ink, 3.4) +
      at(55, 27.5, group(vents, 'transform="scale(.28 .48)"')) +
      oval(70, 51.5, 8, 13, '@brass', ink, 2.4) +
      box(70, 44, 23, 15, 4, '@steel', ink, 2.8) + oval(92, 51.5, 4.7, 7.5, '@iron', ink, 2.2) +
      p('M37 29H52L41 46H53L29 74 34 55H23Z', '@warm', ink, 3.1) +
      line('M46 32H39L28 51H38', '#fff6b8', 2.7) + gleam(79, 45, .73);
  }
  function starglass() {
    const leg = line('M50 55 26 91', ink, 12) + line('M50 55 26 91', gold, 6.6) +
      line('M42 64 29 84', gilt, 2) + box(19, 86, 14, 9, 3, '@copper', ink, 2.5);
    const barrel = box(10, 33, 39, 16, 3, '@brass', ink, 2.8) +
      box(4, 30, 11, 22, 3, '@iron', ink, 3) + line('M7 34H12', '#b6d2c2', 2.2) +
      p('M31 29 80 22 80 60 31 53Z', '@purple', ink, 3.5) +
      line('M38 32 77 26M38 50 77 55', '#ffdf90', 2.1) +
      box(27, 27, 10, 28, 3, '@brassX', ink, 2.6) +
      p('M55 29 59 38 69 41 59 45 55 54 51 45 41 41 51 38Z', gilt, '#56315a', 1.8) +
      box(72, 20, 13, 42, 4, '@brassX', ink, 2.8) +
      oval(85, 41, 11, 21, '@brass', ink, 3.2) + oval(86, 41, 7.7, 16.8, '@glass', ink, 2.1) +
      line('M82 40Q83 28 87 28M83 47 90 38', '#d2fffd', 2.6);
    return box(45, 50, 10, 37, 3, '@steel', ink, 3.2) + pair(leg) +
      rot(-28, barrel, 50, 41) + gem(50, 56, 8.3, '@jewel') +
      p('M24 7 28 17 38 21 28 25 24 35 20 25 10 21 20 17Z', '@brass', ink, 2.8) +
      gleam(24, 21, .94) + gleam(75, 12, .91);
  }
  function skyheart() {
    const wing = p('M36 40Q20 36 6 16Q1 32 13 43L5 40Q6 54 19 59L11 58Q16 72 35 71Z', '@ice', ink, 3.4) +
      p('M8 22Q12 38 29 45L33 41Q17 35 8 22Z', '#fffce1') +
      line('M13 43Q19 48 28 50M19 59 31 61', '#17546a', 2.4) +
      line('M10 45Q16 53 29 54M17 62 30 65', '#ceffff', 2.5);
    const heart = 'M50 35C40 15 17 22 20 44C22 61 39 74 50 87C61 74 78 61 80 44C83 22 60 15 50 35Z';
    return pair(motion('wing', wing)) + key(50, 37) +
      p('M40 76 50 96 60 76Z', '@brass', ink, 3.1) +
      p(heart, '@brass', ink, 3.8) + at(6, 6, p(heart, '@red', '#7f2e21', 2.4), .88) +
      line('M27 42Q29 23 44 36M56 36Q64 29 70 35', '#ffcb9c', 3.2) +
      at(30, 33, motion('spin', cog('@brass', 8, false)), .4) +
      gem(50, 53, 8.5) + gleam(30, 34, 1.01) + gleam(54, 49, .76);
  }

  const products = { brass, copper, glass, gear, spring, lens, sun, ribbon, moon, rotor, bell, prism,
    bird, watch, bug, fox, orrery, fish, owl, train, dragon, pump, bloom, carillon, motor, starglass, skyheart };
  const owns = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
  function illustration(id) {
    return owns(products, id) ? products[id]() : '';
  }
  function product(id) {
    return svg('product', illustration(id));
  }
  function machine(type, dir, item) {
    const angle = owns(dirs, dir) ? dirs[dir] : 0;
    let drawing;
    switch (type) {
      case 'belt': drawing = rot(angle, belt()); break;
      case 'turn': drawing = rot(angle, turn()); break;
      case 'press': drawing = casting(press(), angle, '@blue'); break;
      case 'lathe': drawing = casting(lathe(), angle, '@purple'); break;
      case 'dye': drawing = casting(dye(), angle, '@sea'); break;
      case 'combiner': drawing = casting(combiner(), angle, '@copper'); break;
      case 'divider': drawing = rot(angle, divider()); break;
      case 'jumper': drawing = rot(angle, jumper()); break;
      case 'sorter': drawing = rot(angle, sorter()); break;
      case 'source': drawing = terminal(false, angle, item); break;
      case 'goal': drawing = terminal(true, angle, item); break;
      case 'block': drawing = block(); break;
      default: drawing = '';
    }
    return svg('machine', drawing);
  }

  window.FoundryArt = { machine, product };
})(window);

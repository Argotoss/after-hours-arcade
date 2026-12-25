/* Floodlight • a hand-cut festival print. */
(function () {
  'use strict';

  let serial = 0;
  const many = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');
  const clamp = (v, min, max, fallback) => Number.isFinite(+v) ? Math.min(max, Math.max(min, +v)) : fallback;
  const escape = value => String(value).replace(/[\u0000-\u001f\u007f\ufffe\uffff]/g, ' ')
    .replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c]);
  const group = (transform, art) => `<g transform="${transform}">${art}</g>`;
  const mirror = art => art + group('translate(1000 0) scale(-1 1)', art);
  const path = (d, fill, opacity = 1) => `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`;
  const line = (d, stroke, width = 1) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;
  const disc = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

  window.FloodlightStage = function ({ route, mood, light, fault, bpm, step, encore, band, frozen } = {}) {
    const id = `flstage-${++serial}-`;
    const url = key => `url(#${id}${key})`;
    const scene = Math.round(clamp(route, 0, 2, 0));
    const phase = Math.round(clamp(step, 0, 3, 0));
    const energy = clamp(mood, 0, 100, 50) / 100;
    const beat = 60 / clamp(bpm, 45, 240, 120);
    const cues = ['wash', 'beam', 'halo', 'dark'];
    const cue = cues.includes(light) ? light : 'wash';
    const dark = cue === 'dark', cool = cue === 'halo', beam = cue === 'beam';
    const trouble = typeof fault === 'string' && !!fault.trim();
    const [pop, shadow, trim] = [
      ['#f74b28', '#8e2835', '#ffb338'],
      ['#29cfbc', '#105263', '#ff7142'],
      ['#ba80ff', '#593784', '#ff6285']
    ][scene];
    const ink = '#12121c', black = '#090b14';
    const paper = dark ? '#9eb6c5' : cool ? '#e1ffed' : '#fff1be';
    const edge = dark ? '#5d728e' : cool ? '#79dbc9' : trim;
    const plate = dark ? '#38415b' : cool ? '#375f88' : pop;
    const base = dark ? '#21263c' : shadow;
    const lamp = dark ? '#353a50' : cool ? '#b7fbff' : beam ? '#fffad3' : '#ffcc64';
    const glow = dark ? '#546780' : cool ? '#8bd5e6' : beam ? '#fff09a' : '#ff9340';
    const title = `${typeof band === 'string' && band.trim() ? band.trim() : 'A four-piece band'} at Floodlight on the ${['Boiler', 'River', 'Beacon'][scene]} Stage${encore ? ', encore' : ''}. ` +
      `${['Warm stage lights', 'Crossing spotlights', 'A cool pool of light', 'The stage in darkness'][cues.indexOf(cue)]}. ` +
      `${energy > .7 ? 'The crowd throws its hands up' : energy > .35 ? 'The audience sways' : 'The crowd watches quietly'}.${trouble ? ' Equipment fault.' : ''}`;

    // Keep the print texture fixed as the lights and crowd change.
    const scuffs = many(72, i => `M${i * 47 % 149} ${i * i * 19 % 113}l${i % 7 + 1} -1 -${i % 3 + 1} 2z`);
    const gradient = (name, a, b) => `<linearGradient id="${id}${name}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    const defs = `<defs>
      ${gradient('sky', '#101126', base)}${gradient('wall', base, plate)}
      ${gradient('sun', dark ? '#425274' : paper, dark ? '#273148' : glow)}
      <linearGradient id="${id}ray" x2="0" y2="1"><stop stop-color="${paper}" stop-opacity=".95"/><stop offset="1" stop-color="${glow}" stop-opacity=".2"/></linearGradient>
      <pattern id="${id}dots" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">${disc(2, 2, 1.25, ink)}</pattern>
      <pattern id="${id}chips" width="149" height="113" patternUnits="userSpaceOnUse" patternTransform="rotate(-9)">${path(scuffs, paper, .28)}${group('translate(-4 8)', path(scuffs, black, .45))}</pattern>
      </defs>`;

    const sky = path('M0 0H1000V520H0Z', url('sky')) +
      many(49, i => {
        const x = (i * 391 + 16) % 999, y = (i * i * 13 + 19) % 167;
        return i % 7 ? disc(x, y, i % 2 + .6, paper) :
          group(`translate(${x} ${y})`, path('M0-7 1-1 6 0 1 1 0 8-1 1-6 0-1-1Z', paper));
      }) +
      path('M54 26A31 31 0 1 0 76 74Q33 74 54 26Z', paper) +
      mirror(path('M0 261 39 252 42 233 76 227 91 254 109 217 169 214V393H0Z', ink) +
        path('M0 280 32 275 34 301 78 296 109 270 142 300V410H0Z', black) +
        line('M-8 131Q92 217 180 120M-8 137Q97 236 183 122', black, 2) +
        many(10, i => disc(3 + 16 * i, 140 + 12 * i - i * i * 1.22, 2.8, i % 3 ? lamp : edge)));

    const sun = path('M166 93H834V367H166Z', url('wall')) +
      path('M166 93H834V367H166Z', url('dots'), .4) +
      group('translate(500 240)', many(20, i => group(`rotate(${18 * i - 6})`,
        path('M-17 0-9-112-23-139-1-124 0-172 9-121 26-131 14-99 30 0Z', edge, cool || dark ? .12 : .52)))) +
      disc(500, 229, 118, base) + disc(496, 226, 114, url('sun')) +
      path('M389 263H607L502 267ZM397 277H599L589 282H401ZM406 292H589L580 300H412ZM422 311H578V318H428ZM446 327H553V334H450Z', plate) +
      mirror(path('M170 100H307L229 233 254 208 186 367H160Z', ink) +
        path('M180 134 268 115 189 252 211 187 181 223Z', base));

    const deck = path('M169 327 833 324 918 395 88 394Z', base) +
      path('M178 340 810 331 889 388 118 393Z', url('dots')) +
      path('M93 384 911 380 934 423H80Z', black) +
      path('M102 386 911 381 849 388 583 387 516 392 246 388Z', edge);

    // All swinging shapes have a static outer group with its origin on the hinge.
    const move = (which, art, beats, delay = 0) => frozen && which === 'pan' ? art :
      `<g style="animation:${id}${which} ${(beat * beats).toFixed(3)}s ease-in-out ${(-beat * delay).toFixed(3)}s infinite alternate;transform-origin:0 0">${art}</g>`;
    const sweep = beam ? 6 : cool ? 1 : 3;
    const bounce = Math.round(1 + energy * (encore ? 10 : 7));
    const motion = `<style>
      @keyframes ${id}pan {from{transform:rotate(-${sweep}deg)}to{transform:rotate(${sweep}deg)}}
      @keyframes ${id}nod {to{transform:rotate(-2.2deg)}}
      @keyframes ${id}lift {to{transform:translateY(-${bounce}px)}}
      @keyframes ${id}hit {to{transform:rotate(15deg)}}
      @keyframes ${id}drift {to{transform:translate(9px,17px)}}
      @media (prefers-reduced-motion:reduce){.flstage g[style]{animation:none!important}}
    </style>`;

    const emblem = [
      'M8-36-26 5-6 4-16 37 26-11 5-8 22-36Z',
      'M-25-21-9-28 9-21 25-28V-16L9-9-9-16-25-9ZM-25-2-9-9 9-2 25-9V3L9 10-9 3-25 10ZM-25 17-9 10 9 17 25 10V22L9 29-9 22-25 29Z',
      'M1-36 8-11 25-22 13-5 30 1 11 8 21 24 6 14 0 36-6 13-23 23-12 6-31 0-10-6-21-23-6-13Z'
    ][scene];
    const rig = mirror(
      line('M64 341 154 83M7 369 152 106M134 156 131 41M158 110V37', black, 3) +
      path('M130 42Q112 34 101 43L68 38 84 54 62 64 102 66 131 59Z', plate) +
      path('M129 43 112 38 101 44 87 44 113 49Z', paper) +
      path('M158 36 160 74 119 83 126 67 112 50Z', edge) +
      path('M76 131 159 120 156 352 131 332 121 348 101 331 74 345Z', black) +
      path('M82 142 154 131 149 337 119 309 81 332Z', plate) +
      path('M81 176 142 137 153 176 86 295 118 268 83 330Z', url('dots')) +
      group('translate(117 224) rotate(-8)', disc(1, 4, 33, ink) + path(emblem, paper)) +
      path('M77 130 155 116 156 131 75 142ZM149 80 189 80 189 371 145 380Z', ink) +
      line('M152 95 150 373M182 91 184 370', base, 5) +
      many(8, i => group(`translate(152 ${99 + i * 33})`,
        line('M0 0 30 33M30 0 0 33M0 1H30', i % 2 ? plate : edge, 2.5))) +
      line('M182 82Q202 178 261 88M195 91Q271 210 319 89M280 88Q373 158 406 79', black, 3) +
      line('M181 84Q219 155 261 91M288 89Q346 154 418 85', black, 1.5) +
      line('M204 90V134M233 92 227 144', ink, 5) +
      many(6, i => group(`translate(${198 + Math.max(0, i - 2) * 3} ${124 + i * 17}) rotate(${-2 - i * 2})`,
        path('M-3-3H41V15L33 17H-3Z', black) + path('M31-1H39V13L31 15Z', base) +
        line('M0-1H30M32 2V12', i % 3 ? '#444052' : edge, 1.8)))) +
      path('M107 110 147 74 485 13 530 15 849 74 898 107 849 115 148 116Z', black) +
      path('M135 90 481 15 530 15 867 89 510 36Z', base) +
      path('M148 77 487 11 527 13 854 75 628 40 501 22 427 30 438 26Z', edge) +
      path('M179 86 486 31 387 57 410 56 322 77 209 83ZM496 29 602 45 585 44 775 81 650 65Z', plate) +
      line('M154 86H852M147 107H857', base, 4) +
      many(17, i => line(`M${159 + 40 * i} 104l20-17 20 17`, i % 3 === 1 ? edge : plate, 3)) +
      path('M144 108 855 106 881 111 752 113 622 111 145 116Z', black) +
      group('translate(500 67) rotate(6)', disc(-2, 1, 39, ink) + disc(0, 0, 33, plate) +
        disc(0, 0, 29, black) + group('scale(.71)', path(emblem, paper)));

    const aims = [0, 23, -18, 12];
    const heads = [262, 340, 418, 500, 582, 660, 738].map((x, i) => {
      const offset = (i - 3) * aims[phase] / 3;
      const target = beam ? 1000 - x + offset * 3 : cool ? 494 + offset : x + (3 - i) * 22 + offset * 2;
      const width = cool ? 46 : beam ? 60 : 100;
      const on = !dark && !(trouble && i >= 5) && (!cool || i === 2 || i === 4 || i === 3);
      const cone = path(`M-7 0 7 0 ${target - x + width} 243 ${target - x - width} 243Z`,
        url('ray'), beam ? .76 : cool ? .55 : .47);
      const shell = line('M-15-19V-1H15V-19', black, 4) + path('M-12-17H12L15 0-15 1Z', ink) +
        path('M-10-15H-7L-9-4-12-2Z', base) +
        `<ellipse rx="13" ry="6.5" fill="${on ? lamp : '#37364a'}" stroke="${black}" stroke-width="3"/>` +
        (on ? path('M-10 1 0-4 9 0 3 3Z', paper) : '');
      return {
        rays: on ? group(`translate(${x} 125)`, move('pan', cone, 4, i % 2 ? 3 : 0)) : '',
        lamp: group(`translate(${x} 125) rotate(${Math.round(Math.atan((x - target) / 243) * 57.3)})`, shell)
      };
    });
    const lighting = heads.map(head => head.rays).join('') +
      (cool ? line('M390 228a110 110 0 1 0 220 0 110 110 0 1 0-220 0', paper, 4) : '') +
      (dark || cool ? '' : mirror(path('M215 320 212 309 431 125 552 132Z', url('ray'), beam ? .64 : .21))) +
      rig + heads.map(head => head.lamp).join('') +
      (trouble ? group('translate(837 152)', path('M0-20 21 17H-21Z', '#ff6236') +
        path('M-3-8H3L2 5H-2ZM-2 8H2V12H-2Z', ink)) : '');

    const backline = mirror(
      path('M187 285 239 283 242 352 184 357Z', black) +
      path('M191 298 234 297 235 348 191 351Z', base) +
      disc(212, 323, 20, ink) + disc(212, 323, 11, black) +
      path('M190 297 234 297 235 348 191 351Z', url('dots')) +
      line('M190 290H221M187 350V288L239 285', edge, 2) +
      many(3, i => disc(216 + i * 7, 291, 1.8, paper)) +
      path('M200 274 222 273 228 284H195Z', ink) + disc(211, 275, 6, lamp) +
      path('M177 372 268 358 221 370 329 365 204 378Z', plate)) +
      path('M497 310 654 309 675 329 490 334Z', black) + line('M499 314 655 312', edge, 3);

    const cymbal = (x, y, angle) => group(`translate(${x} ${y})`,
      line(`M0-7V${315 - y}M-12 ${315 - y}l12-16 13 16`, ink, 3) +
      group(`rotate(${angle})`, path('M-28 1-7-3-3-7H4L8-3 27 1 11 4H-18Z', ink) +
        path('M-25 0-5-3 3-4 23 0Z', edge)));
    const drummer = group('translate(587 208)',
      path('M-9 10-17 16-21 49 19 50 22 17 10 11 8 4-8 4Z', ink) +
      path('M-13 13-21 19-28 38-42 23-45 26-35 47-25 49-16 41ZM13 13 25 18 32 28 45 12 50 15 34 39 25 39 16 31Z', ink) +
      path('M-18 17-11 13-13 31-23 42ZM19 19 25 28 19 26ZM-8 18 2 24 11 17 4 28Z', plate) +
      group('translate(-43 25)', move('hit', line('M3 5-12-33', ink, 3) + disc(0, 0, 5, ink), 1)) +
      group('translate(47 15)', move('hit', line('M-3 3 14-32', ink, 3) + disc(0, 0, 5, ink), 1, 1)) +
      move('nod', path('M-12 0-15-9-10-19-3-17 3-22 8-16 14-18 13-10 18-6 13-3 10 8 1 14-7 11Z', ink) +
        path('M-9-6-4-8 0-4 9-6 4 0 6 6 0 10-5 7-6 2Z', edge) + line('M-11-3 7-2', ink, 3), 1)) +
      cymbal(537, 237, 9) + cymbal(643, 218, -8) + cymbal(630, 248, -6) +
      many(4, i => group(`translate(${[543, 570, 603, 633][i]} ${[276, 255, 253, 271][i]}) rotate(${[2, 8, -9, -3][i]})`,
        path('M-16-3H16V23H-16Z', ink) + path('M-13 2H13V17H-13Z', plate) +
        line('M-9 2V18M8 2V18M-14 15H14', ink, 3) + line('M-15-1H14M-15 19H15', paper, 1.5))) +
      disc(587, 285, 31, black) + disc(587, 285, 28, edge) + disc(587, 285, 25, ink) +
      group('translate(587 285) scale(.48)', path(emblem, paper));

    // The vocalist holds a wired mic. The cable is drawn behind the front line.
    const cable = line('M426 225C381 247 446 313 389 348Q371 367 402 368C453 370 516 343 542 366S644 374 674 363', black, 3);
    const singer = group('translate(465 371)',
      path('M-25-77-42-49-54-12-70-5-70 2-36 1-32-12-22-31-3-51 8-30 33-10 37 2 69 2 64-5 50-11 28-45 19-85Z', black) +
      path('M-23-64-36-43-46-17-41-18-28-39-10-58ZM7-55 22-34 34-27 21-45 16-69ZM34-14 46-13 51-8 39-9Z', plate) +
      line('M-65-2H-39M40-2H64M-48-13-37-11', paper, 2) +
      group('translate(0 -75)', move('nod',
        path('M-19-61-32-56-35-38-27-4-35 17-6 7 11 10 28 18 22-6 20-38 25-53 11-68-10-70Z', black) +
        path('M-26-52-16-58-4-32 10-58 17-52 8-20 18 1-8-4-23 2-16-26Z', plate) +
        path('M-14-51 2-32-7-10-5-29ZM10-40 5-14 17-22 11-3 21 4Z', ink) +
        path('M-24-54-15-62-8-39ZM-7-29 1-32-4-22 2-23-10-10-6-22-12-21Z', paper) +
        line('M-24-2 17 0', ink, 5) + line('M-8-2H-1', paper, 4) +
        path('M9-63 23-71 40-96 52-132 50-140 55-150 61-148 63-152 70-147 69-136 63-128 55-91 35-56 20-46Z', black) +
        path('M22-65 44-98 53-126 58-124 49-93 33-63 25-57ZM55-142 58-147 61-142 63-146 66-143 61-137Z', edge) +
        line('M51-128 63-124', plate, 5) +
        path('M-15-66-22-76-19-96-9-105 9-102 21-89 16-70 5-61 1-51-13-56Z', black) +
        path('M-15-92-4-93-10-86-3-87-9-78 3-78-7-69-16-72-16-79-23-80-17-84Z', edge) +
        path('M-22-90-12-105 0-109 13-106 11-111 30-97 27-102 40-85 28-89 44-72 26-76 31-66 16-74 17-65 4-74 6-84-7-78-1-96Z', black) +
        path('M-12-102 3-106 17-100 0-102ZM12-97 29-87 20-88 30-78 18-84Z', plate) +
        path('M-25-52-35-45-42-61-39-71-34-72-31-81-42-83-50-74-51-56-46-32-35-26-25-37Z', black) +
        path('M-42-37-47-58-45-73-39-78-35-76-41-68-44-57-37-39Z', edge) +
        line('M-49-65-40-62', plate, 4) +
        group('translate(-24 -79) rotate(-17)', path('M-23-3H0V3H-23Z', ink) + disc(-1, 0, 6, black) +
          line('M-20-2H-7M-2-4 2-3', paper, 1.6)), 2)));

    const guitar = group('translate(305 357)',
      path('M-21-76-44-48-49-12-62-5-61 0-35 0-30-10-28-39-7-50 13-22 17-5 19 1 46 1 43-5 30-10 27-32 15-76Z', black) +
      path('M-38-39-40-14-35-20-33-42-16-57ZM-1-50 15-31 22-12 19-37 12-51Z', plate) +
      group('translate(0 -68)', move('nod',
        path('M-8-54-27-47-36-33-28-17-24 13 17 4 12-21 22-35 16-53 6-56Z', ink) +
        path('M-28-43-18-48-24-12-32-27ZM-14-47-1-38 8-47 10-29-9-17Z', plate) +
        path('M-8-52-18-64-11-64-18-77-9-74-9-87 1-83 12-91 14-82 29-82 24-74 32-68 23-66 20-52 14-46 6-47Z', black) +
        path('M3-66 18-72 15-66 23-64 19-61 16-52 9-55Z', edge) +
        path('M-11-76 5-79 13-85 13-78 22-78 8-74Z', plate) +
        line('M-19-46 5 1', paper, 3) +
        group('translate(-3 5) rotate(-28)',
          path('M7-10 78-7 92-10 104-4 96 4 78 3 9 7Z', black) +
          line('M14-4H80M80-4 97-5', edge, 3) +
          path('M-3-16Q8-23 20-18L13-10 18-7 21 2 27 7Q11 19 5 12L-7 19Q-30 25-32 5L-28-12-15-19Z', black) +
          path('M-7-12 11-15 6-7 19 6 5 7-8 14Q-31 18-27-5L-18-13Z', paper) +
          path('M-16-9 3-8 15 4-12 6-5 1Z', plate) +
          line('M-14-3H73M-8-6V6M2-6V4', ink, 2) +
          many(5, i => line(`M${24 + 9 * i}-7v9`, paper, 1.4))) +
        path('M-27-40-39-17-35-5-4 7 2 0-9-8-23-15-17-32ZM12-43 26-34 36-22 48-31 53-27 42-11 33-9 13-24Z', ink) +
        path('M-35-12-21-11-6-4-3 2-23-3ZM36-18 46-29 49-36 56-35 57-28 51-22 43-15Z', edge), 1)));

    const bass = group('translate(706 360)',
      path('M-15-75-22-49-35-12-48-6-49 1-21 0-18-9 1-43 20-27 32-10 35 0 58 0 56-6 44-11 33-40 16-75Z', ink) +
      path('M-13-53-27-13-21-18-5-47ZM15-52 29-37 37-16 24-33Z', plate) +
      group('translate(0 -70)', move('nod',
        path('M-19-52-33-44-37-29-30-27-30 3-36 20-6 15 26 19 16-2 19-30 26-42 4-56Z', black) +
        path('M-19-48-9-44-3-34 9-50 14-30 5-10-8-7-22-15Z', plate) +
        line('M-20-33 10-28M-20-25 8-20', ink, 4) +
        path('M-25-70-24-83-14-91-2-90 9-82 17-65 9-51-3-44-14-51-21-52-21-60-28-62Z', ink) +
        disc(12, -89, 11, black) + disc(19, -82, 9, black) +
        path('M-23-78-17-82-17-75-10-68-9-54-19-58-18-66-23-66Z', edge) +
        path('M-14-88 6-87 11-75-2-82-16-84ZM8-68 20-72 28-58 18-62 26-50 12-55Z', plate) +
        line('M-25-71-10-70', ink, 3) + disc(-5, -63, 3, paper) +
        line('M8-50-21 2', edge, 3) +
        group('translate(-8 4) rotate(-40)',
          path('M4-5 94-5 99-10 114-9 112-3 94 3 5 4Z', black) +
          line('M9-1H94L110-7', paper, 2.3) +
          many(4, i => disc(97 + i * 5, -10 + i, 2, ink)) +
          path('M-5-15Q3-11 9-15L25-18Q27-13 16-8L13 4 21 12Q12 16 2 11L-13 17Q-30 13-27-3Q-26-20-5-15Z', ink) +
          path('M-19-11-3-9 16-14 8-6 11 7-2 5-11 12-21 8Z', edge) +
          path('M-11-6 11-5 9 3-7 5Z', paper) + line('M-14-1H24M-4-6V5', ink, 2)) +
        path('M-30-41-43-20-40-8-14 5-7-2-28-16-22-30ZM13-43 26-29 43-44 53-42 38-19 27-15 16-21Z', ink) +
        path('M-38-15-21-8-11-1-17 1-35-8ZM32-25 44-43 44-49 52-54 57-47 49-40 43-30Z', paper), 2, 1)));

    const monitors = mirror(group('translate(292 382)',
      path('M-39 1-26-22 18-24 37 3Z', black) +
      path('M-31-2-22-18 14-19 20-3Z', base) +
      path('M-31-2-22-18 14-19 20-3Z', url('dots')) +
      line('M-25-21 16-22', edge, 2))) +
      path('M527 385 535 366 580 364 595 385Z', ink) + line('M535 368 579 366', plate, 3);
    const players = backline + drummer + cable + guitar + bass + singer + monitors;

    // Layer the audience in depth. Reusing the same faces and hands keeps each
    // change of cue cheap, and a steady crowd keeps its place between songs.
    const profiles = [
      'M-27 70-24 22-10 14-8 9-12 1-10-10-4-15 6-14 12-7 11 4 7 11 9 15 23 21 29 70Z',
      'M-27 70-24 26-14 15-21 17-15 4-14-6-10-13 1-17 10-13 15-2 14 6 19 18 13 16 24 24 28 70Z',
      'M-26 70-24 23-8 14-8 8-14 1-11-3-15-9-8-8-9-16-3-13 1-18 5-12 13-14 11-8 17-6 12 0 11 7 7 11 9 15 24 20 28 70Z',
      'M-25 70-21 22-9 16-9 8-16 5-16-4-12-8-13-13-4-17 2-16 8-19 15-11 13-5 17 2 12 9 8 10 9 14 23 20 27 70Z'
    ];
    const hands = [
      'M-6 1-9-9-12-24-9-25-3-15 1-16 4-12 10-25 13-24 9-8 5-1Z',
      'M-6 0-10-11-8-19-4-19-2-22 3-20 8-17 9-10 6 1Z',
      'M-6 1-8-11-5-17-4-30 0-30 1-18 8-15 10-9 5 0Z',
      'M-6 0-10-12-9-19 9-18 9-9 5 0Z'
    ];
    const parts = `<defs>${profiles.map((d, i) => `<g id="${id}fan${i}">` +
      path(d, 'currentColor') + path(['M-10-7-5-14 6-13 10-8-3-10Z', 'M-13 1-10-11 0-16 7-13-5-10Z',
        'M-12-7-6-6-8-14-2-10 1-15 3-9Z', 'M-12-8-9-14-3-15 3-13 8-17 13-10 5-12Z'][i], edge, .8) +
      (i === 1 ? path('M-16 17-11 4-10 14Z', plate) : '') + '</g>').join('')}
      ${hands.map((d, i) => `<g id="${id}arm${i}">` +
        path('M-8 24-19-7-13-46-4-45-5-12 8 21Z', 'currentColor') +
        group('translate(-9 -44)', path(d, 'currentColor') +
          (i === 3 ? path('M-16-27 15-26 15-8-16-9Z', black) + path('M-13-24H12V-11H-13Z', plate) +
            disc(0, -18, 5, lamp) + path('M-13-12-5-16 2-12 8-15 12-11Z', ink) :
            path('M-5-1 5 0 5 4-5 3Z', i === 1 ? paper : plate))) +
        '</g>').join('')}</defs>`;
    const crowdRow = (n, y, size, color, row) => {
      const bodies = [], arms = [];
      for (let i = 0; i < n; i++) {
        const seed = i * 139 + row * 73;
        const x = Math.round((i + (row === 1 ? .35 : 0)) * 1000 / (n - 1));
        const top = y + Math.round(9 * Math.sin(seed) - 13 * Math.abs(x - 500) / 500);
        const scale = (size * (.9 + seed % 9 * .025)).toFixed(2);
        const pos = `translate(${x} ${top}) scale(${scale})`;
        bodies.push(group(pos, `<use href="#${id}fan${seed % 4}"/>`));
        if ((seed * 43 % 101) >= 4 + energy * 58 + (encore ? 12 : 0)) continue;
        const sign = seed % 3 ? 1 : -1;
        const reach = row === 2 && x > 320 && x < 640 ? .81 : 1;
        const gesture = seed % 7 === 0 ? 3 : (i + row + phase) % 3;
        arms.push(group(`${pos} scale(${sign} ${reach}) translate(-12 5) rotate(${seed % 37 - 22})`,
          `<use href="#${id}arm${gesture}"/>`));
      }
      return `<g color="${color}">` + move('lift', arms.join('') + bodies.join(''), row === 2 ? 2 : 1, row * .63) + '</g>';
    };
    const audience = parts + path('M0 413H1000V520H0Z', ink) +
      crowdRow(56, 408, .66, base, 0) + crowdRow(34, 439, 1.07, ink, 1) +
      crowdRow(20, 492, 1.95, black, 2);
    const confetti = !encore || dark ? '' : move('drift', many(88, i => {
      const x = (i * 197 + 37) % 1000;
      const y = (i * 101 + 49) % 296;
      if (x > 248 && x < 750 && y > 155) return '';
      return group(`translate(${x} ${y}) rotate(${i * 73 % 180})`,
        path('M0 0 4 1 3 10-1 8Z', [paper, plate, edge][i % 3]));
    }), 5);

    return `<svg xmlns="http://www.w3.org/2000/svg" class="flstage" role="img" aria-label="${escape(title)}" width="100%" viewBox="0 0 1000 520" preserveAspectRatio="xMidYMid meet" style="display:block;width:100%;height:auto;overflow:hidden">
      ${defs}${motion}${sky}${sun}${lighting}${deck}${players}${confetti}${audience}
      ${path('M0 0H1000V520H0Z', url('chips'), .53)}
    </svg>`;
  };
})();

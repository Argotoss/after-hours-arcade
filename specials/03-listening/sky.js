(() => {
  'use strict';

  window.GardenSky = function (ctx, w, h) {
    if (!(w > 0 && h > 0)) return;
    const { min, max, sin, cos, abs, PI } = Math;
    const unit = min(h / 540, w / 820);
    const scale = max(.68, unit);
    const water = .63 * h;
    const textEdge = w < 730 ? .69 : w < 920 ? .57 : .48;
    let seed = 83127;
    function rand() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    function smooth(t) {
      t = min(1, max(0, t));
      return t * t * (3 - 2 * t);
    }
    function gradient(y0, y1, stops) {
      const g = ctx.createLinearGradient(0, y0, 0, y1);
      for (const [t, ink] of stops) g.addColorStop(t, ink);
      return g;
    }
    function fill(ink) {
      ctx.fillStyle = ink;
      ctx.fill();
    }
    function stroke(ink, width) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    function oval(x, y, rx, ry, ink, angle = 0) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, angle, 0, 2 * PI);
      fill(ink);
    }
    function haze(x, y, rx, ry, ink, opacity, angle = 0) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(rx, ry);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, ink);
      g.addColorStop(.42, ink + '87');
      g.addColorStop(1, ink + '00');
      ctx.globalAlpha *= opacity;
      ctx.fillStyle = g;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }

    ctx.save();
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.fillStyle = gradient(0, water, [
      [0, '#060e20'], [.33, '#10213b'], [.62, '#163b53'],
      [.84, '#29616c'], [1, '#5e9d92']
    ]);
    ctx.fillRect(0, 0, w, h);
    haze(.57*w, .565*h, .43*w, .225*h, '#6bdfc1', .42);
    haze(.98*w, .35*h, .34*w, .29*h, '#7774b5', .22);

    // A broken stream of stardust curls above the visitor's patch of sky.
    const stream = t => .55 - .65*t + .044*sin(7*t + .32);
    function openness(x, y) {
      const text = smooth((x - textEdge + .075) / .16);
      const below = smooth((y - .38) / .15);
      const dist = Math.hypot((x - .74) / .15, (y - .265) / .145);
      return (.09 + .91 * max(text, below)) * (.08 + .92 * smooth((dist - .54) / .58));
    }
    for (let i = 0; i < 145; i++) {
      const t = .23 + rand() * .88;
      const y = stream(t) + (rand() + rand() - 1) * .145;
      const angle = Math.atan((-.65 + .308 * cos(7*t + .32)) * h / w);
      const ink = y > stream(t) ? '#488d9f' : i % 3 ? '#786498' : '#687fbd';
      haze(t*w, y*h, (.025 + rand()*.105)*w, (.006 + rand()*.056)*h,
        ink, (.04 + rand()*.09)*openness(t, y), angle);
    }
    for (let i = 0; i < 40; i++) {
      const t = .35 + rand()*.6, offset = (rand() - .5)*.135;
      const len = .02 + rand()*.18;
      ctx.beginPath();
      for (let k = 0; k <= 18; k++) {
        const f = k / 18, x = t + len*f;
        ctx.lineTo(x*w, h*(stream(x) + offset + .009*sin(f*4 + i)));
      }
      for (let k = 17; k >= 0; k--) {
        const f = k / 18, x = t + len*f;
        ctx.lineTo(x*w, h*(stream(x) + offset + .009*sin(f*4 + i) + .008*sin(f*PI)));
      }
      ctx.globalAlpha = .045 * openness(t, stream(t) + offset);
      fill(i%3 ? '#91bbd7' : '#080f36');
    }
    ctx.globalAlpha = 1;

    function star(x, y, size, ink, light) {
      const r = size * scale;
      ctx.globalAlpha = light;
      if (size > .94) haze(x, y, 7*r, 7*r, ink, .24);
      if (size > 1.38) {
        ctx.beginPath();
        ctx.moveTo(x, y - 3.9*r);
        ctx.quadraticCurveTo(x + .22*r, y - .28*r, x + 2.6*r, y);
        ctx.quadraticCurveTo(x + .22*r, y + .28*r, x, y + 3.9*r);
        ctx.quadraticCurveTo(x - .22*r, y + .28*r, x - 2.6*r, y);
        ctx.quadraticCurveTo(x - .22*r, y - .28*r, x, y - 3.9*r);
        fill(ink);
      }
      oval(x, y, r, r, ink);
      ctx.globalAlpha = 1;
    }
    const starlight = ['#b2d8ec', '#fff1cb', '#c4f7ed', '#cdc8fa'];
    for (let i = 0; i < 150 + w*h/1300; i++) {
      const x = rand(), dust = i % 3 === 0;
      const y = dust ? stream(x) + (rand() + rand() - 1)*.16 : rand()*.53;
      const r = .32 + rand()**4 * (dust ? .52 : 1);
      star(w*x, h*y, r, starlight[i%4], (.32 + rand()*.67)*openness(x, y));
    }
    for (const [x, y, r] of [[.548,.122,1.52],[.614,.223,1.12],[.811,.071,1.49],
      [.929,.184,1.72],[.886,.345,1.22],[.972,.299,.92],[.48,.377,1.47]]) {
      star(x*w, y*h, r, '#fff3d4', openness(x, y));
    }

    // Long strokes of low mist, then the shadow behind the caption.
    for (let i = 0; i < 42; i++) {
      const x = rand(), y = .4 + rand()*.185;
      haze(x*w, y*h, (.035 + rand()*.19)*w, (.002 + rand()*.011)*h,
        '#abe9d0', (.04 + rand()*.09)*openness(x, y), -.015);
    }
    haze(w*.14, h*.145, w*textEdge*1.12, .48*h, '#031225', .92);

    // Each ridge has a hand-set skyline and small, irregular rock outcrops.
    function profile(knots, roughness, phase) {
      return x => {
        let j = 1;
        while (j < knots.length - 1 && x > knots[j][0]) j++;
        const [a, u] = knots[j-1], [b, v] = knots[j];
        const f = (x - a) / (b - a);
        const t = x*w / (22*scale) + phase;
        const rock = sin(t) + .52*sin(2.85*t + .5) + .29*cos(6.7*t) + .16*sin(14*t);
        return (u + (v-u)*(.48*f + .52*smooth(f)) + roughness*rock)*h;
      };
    }
    function land(top, floor, ink) {
      ctx.beginPath();
      ctx.moveTo(0, floor);
      for (let x = 0; x < w; x += 1.6) ctx.lineTo(x, top(x/w));
      ctx.lineTo(w, top(1));
      ctx.lineTo(w, floor);
      ctx.closePath();
      fill(ink);
    }
    const far = profile([[0,.455],[.11,.495],[.18,.462],[.255,.526],[.308,.501],
      [.35,.51],[.39,.483],[.485,.557],[.54,.574],[.607,.531],[.633,.54],
      [.71,.467],[.741,.486],[.766,.479],[.822,.503],[.934,.39],[1,.438]], .005, 7);
    land(far, water+1, gradient(.42*h, water, [[0,'#1c3c56'],[1,'#346465']]));
    // Narrow, sea-green facets catch the light on the inward-facing slopes.
    for (const [peak, foot] of [[.18,.245],[.308,.342],[.39,.474],[.607,.548],
      [.71,.644],[.766,.745],[.934,.81]]) {
      const y = far(peak);
      ctx.beginPath();
      ctx.moveTo(peak*w,y);
      for (let i = 1; i <= 30; i++) {
        const x = peak + (foot-peak)*i/30;
        ctx.lineTo(x*w, far(x));
      }
      ctx.lineTo(foot*w, water);
      ctx.lineTo((peak*.53+foot*.47)*w, y + .083*h);
      ctx.lineTo((peak*.66+foot*.34)*w, y + .076*h);
      ctx.lineTo((peak*.84+foot*.16)*w, y + .042*h);
      fill(gradient(y, y+.108*h, [[0,'#6dc8bd40'],[1,'#72c2bd00']]));
    }
    haze(.54*w, .583*h, .45*w, .084*h, '#9ad9b7', .41);
    const middle = profile([[0,.481],[.07,.502],[.145,.552],[.245,.502],
      [.376,.563],[.49,.602],[.585,.611],[.71,.56],[.792,.534],[.85,.56],
      [.94,.481],[1,.462]], .0035, 28);
    land(middle, water+1, gradient(.48*h, water, [[0,'#102b44'],[1,'#204b52']]));
    haze(.61*w, water, .52*w, .072*h, '#7bc9a9', .34);

    // The station sits on a narrow headland between the two middle beds.
    const shore = profile([[0,.512],[.056,.536],[.142,.594],[.24,.583],
      [.35,.61],[.43,.589],[.474,.57],[.52,.57],[.585,.61],[.65,.626],
      [.745,.605],[.842,.568],[.889,.58],[.945,.535],[1,.503]], .0018, 41);
    const pines = (top, ink, height) => {
      ctx.beginPath();
      for (let x = -2; x < w+3; x += (.8 + rand()*3)*scale) {
        const u = min(1, max(0, x/w));
        const y = top(u) + 1;
        const size = height * (.15 + rand()**2) * (.15 + .85*smooth((abs(u-.55)-.07)*5));
        const r = size*(.09 + .14*rand());
        ctx.moveTo(x-r, y);
        ctx.lineTo(x-r*.43, y-size*.49);
        ctx.lineTo(x-r*.68, y-size*.43);
        ctx.lineTo(x, y-size);
        ctx.lineTo(x+r*.7, y-size*.32);
        ctx.lineTo(x+r*.43, y-size*.38);
        ctx.lineTo(x+r, y);
      }
      fill(ink);
    };
    pines(shore, '#102e39', .036*h);
    land(shore, water+1, gradient(.52*h, water, [[0,'#102e39'],[1,'#0e3338']]));

    const s = min(h*.112, w*.089, 78) / 60;
    ctx.save();
    ctx.translate(.5*w, shore(.5) + s);
    ctx.scale(s, s);
    const steel = '#0c2634';
    ctx.fillStyle = steel;
    ctx.fillRect(-37,-6,25,8);
    ctx.fillRect(-34,-8,17,3);
    ctx.fillRect(-31,-17,1,10);
    ctx.fillRect(-13,-3,27,6);
    ctx.beginPath();
    ctx.moveTo(-11,0);
    ctx.lineTo(-2,-24);
    ctx.lineTo(3,-24);
    ctx.lineTo(11,0);
    ctx.lineTo(6,0);
    ctx.lineTo(0,-16);
    ctx.lineTo(-6,0);
    fill(steel);
    ctx.beginPath();
    ctx.moveTo(-6,-10);
    ctx.lineTo(6,-10);
    ctx.lineTo(-7,-3);
    stroke(steel, 1.5);
    ctx.fillStyle = '#ffcb88';
    for (const x of [-32,-28,-24]) ctx.fillRect(x,-5,2,1.5);
    haze(-28,-4,12,6,'#ffa961',.32);
    ctx.translate(0,-22);
    ctx.rotate(.54);
    ctx.beginPath();
    ctx.moveTo(-25,-14);
    ctx.bezierCurveTo(-17,9,17,9,25,-14);
    ctx.closePath();
    fill(steel);
    oval(0,-14,25,4.7,'#2b525c');
    stroke('#87bab2',.9);
    ctx.beginPath();
    ctx.moveTo(-21,-14);
    ctx.lineTo(0,-36);
    ctx.lineTo(21,-14);
    ctx.moveTo(0,-36);
    ctx.lineTo(0,-10);
    stroke(steel,1.25);
    oval(0,-36,2.4,1.9,steel);
    haze(0,-38,7,7,'#ffb888',.48);
    oval(0,-38,1.16,1.16,'#ffca91');
    ctx.restore();

    // Still water reflects the headland. Shorter marks recede towards the shore.
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, water, w, h-water);
    ctx.clip();
    ctx.fillStyle = gradient(water, .85*h, [
      [0,'#427c7b'], [.19,'#25565e'], [.6,'#133b4a'], [1,'#0c2936']
    ]);
    ctx.fillRect(0, water, w, h-water);
    haze(.64*w, water, .24*w, .19*h, '#6feaca', .31);
    haze(.83*w, .661*h, .21*w, .17*h, '#838abb', .2);
    const reflection = u => water + (water-shore(u))*.67 + sin(u*w*.47)*1.3;
    land(reflection, water, '#09283297');
    const reflectedBase = reflection(.5);
    for (let i = 0; i < 24; i++) {
      const t = i/24;
      const width = t < .32 ? 7-11*t : 21*sin((t-.32)*4.45);
      const drift = (rand()-.5)*8 + 14*t*t;
      ctx.globalAlpha = (.22 + rand()*.32)*(1-.68*t);
      oval(.5*w + drift*s, reflectedBase + t*31*s, width*s, .86*s, '#092a34');
    }
    ctx.globalAlpha = 1;
    haze(.5*w - 28*s, water, 10*s, .079*h, '#efbc78', .22);
    const glints = ['#89dbc3', '#89a9c5', '#55adab', '#051b2e', '#021d2a'];
    for (let i = 0; i < w*1.35; i++) {
      const t = rand()**1.55, x = rand()*w, y = water + t*.206*h;
      const len = (1 + rand()**2*(10 + 35*t))*scale;
      ctx.globalAlpha = (.05 + rand()**3*.25)*(1 - .63*t);
      oval(x,y,len,.27 + t*.55,glints[i%5]);
    }
    for (let i = 0; i < 145; i++) {
      const t = rand()**1.6, amber = i < 17;
      const x = amber ? .5*w - 28*s : (.65 + .04*t)*w;
      const spread = amber ? (6 + t*14)*s : (.06 + .12*t)*w;
      ctx.globalAlpha = (.08 + rand()*.44)*(1-t);
      oval(x + (rand()-rand())*spread, water + t*h*(amber ? .085 : .173),
        (.65 + rand()*(amber ? 4 : 11))*scale, .3 + rand()*.5,
        amber ? '#ffca85' : '#adedda');
    }
    ctx.restore();

    const bank = profile([[0,.608],[.04,.63],[.11,.677],[.208,.698],[.24,.72],
      [.33,.74],[.421,.786],[.51,.816],[.655,.82],[.753,.776],
      [.852,.715],[.936,.691],[1,.607]], .004, 56);
    pines(bank, '#0b2b32', .055*h);
    land(bank, h, gradient(.634*h, .832*h, [[0,'#0b2b32'],[1,'#071e28']]));

    // Each tuft is a fan of tapered, wind-bent blades.
    function grass(x, y, height, ink, blades) {
      const bend = .38*sin(x*.047) + .36*rand();
      ctx.beginPath();
      for (let i = 0; i < blades; i++) {
        const f = rand()-.5, rise = height*(.32 + rand()*.68);
        const base = x + f*height*.52;
        const tip = base + (bend + f*1.35)*rise;
        const mid = base + (tip-base)*.24;
        const thickness = max(.45,rise*.083);
        ctx.moveTo(base-thickness, y);
        ctx.quadraticCurveTo(mid-thickness*.68,y-rise*.64,tip,y-rise);
        ctx.quadraticCurveTo(mid+thickness*.68,y-rise*.64,base+thickness,y);
      }
      fill(ink);
    }
    for (let i = 0; i < w*.21; i++) {
      const u = rand(), y = bank(u) + rand()*.064*h;
      const height = (.012 + rand()**2*.074)*h * (.42 + abs(u-.55));
      grass(u*w, y, height, i%3 ? '#0b2930' : '#164142', 6);
    }
    const moss = profile([[0,.768],[.078,.802],[.134,.79],[.23,.818],[.31,.799],
      [.438,.822],[.55,.806],[.636,.825],[.72,.802],[.805,.814],[.94,.786],[1,.772]], .004, 72);
    land(moss, h, gradient(.78*h, h, [[0,'#18413e'],[.32,'#102e2f'],[1,'#05181c']]));
    for (let i = 0; i < w*.44; i++) {
      const u = rand(), x = u*w, y = moss(u) + rand()*.037*h;
      const r = (2 + 11*rand()**2)*scale;
      oval(x, y, r, r*.56, i%2 ? '#245046' : '#123835');
      if (i%3 === 0) grass(x,y,(6 + rand()*19)*scale,'#2c594a',6);
    }
    const soil = profile([[0,.83],[.11,.845],[.21,.84],[.33,.853],[.49,.842],
      [.6,.85],[.71,.837],[.825,.853],[.915,.84],[1,.825]], .0035, 65);
    land(soil, h, gradient(.825*h,h,[[0,'#0c292a'],[.52,'#081d22'],[1,'#06181c']]));
    for (let i = 0; i < w*.62; i++) {
      const u = rand(), t = rand()**2, x = u*w, y = soil(u) + t*.099*h;
      const r = (.65 + rand()**2*7)*scale;
      ctx.globalAlpha = (1-t)*.8;
      oval(x, y, r, r*(.24 + rand()*.42), i%3 ? '#061a20' : '#214338', rand()*.65 - .3);
      if (i%3 === 0) {
        const height = (5 + rand()**2*25)*scale;
        grass(x, y, height, i%2 ? '#091f24' : '#153831', 5);
      }
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < w*.055; i++) {
      const u = rand(), x = w*u, y = moss(u) + (rand()-.61)*.088*h;
      const r = (.36 + rand()*.87)*scale;
      if (i%4 === 0) haze(x, y, 7*r, 7*r, '#b6e783', .22);
      oval(x,y,r,r*.79, i%4 ? '#88b6888c' : '#cbe899cc');
    }
    // A soft ink wash under the beat numbers and at the edges of the frame.
    ctx.fillStyle = gradient(.87*h,h,[[0,'#06181c00'],[1,'#06181c']]);
    ctx.fillRect(0,.87*h,w,.13*h);
    const edges = ctx.createLinearGradient(0,0,w,0);
    edges.addColorStop(0,'#01142066');
    edges.addColorStop(.15,'#03102200');
    edges.addColorStop(.85,'#03102200');
    edges.addColorStop(1,'#01142059');
    ctx.fillStyle = edges;
    ctx.fillRect(0,0,w,h);
    ctx.restore();
  };
})();

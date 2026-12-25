"use strict";

// The painted skyline is cached on its own canvas. Only the trains, active
// windows and rails need to be drawn on each animation frame.
const Skyline = (() => {
  const towers = [
    [.060, .724, .076, "Quay"], [.150, .510, .058, "Lantern"],
    [.238, .765, .071, "Market"], [.324, .584, .065, "Arcade"],
    [.409, .394, .058, "Summit"], [.495, .740, .079, "Central"],
    [.580, .535, .063, "Studio"], [.666, .686, .070, "Terrace"],
    [.753, .448, .058, "Beacon"], [.844, .773, .075, "Docks"],
    [.937, .575, .066, "Harbor"]
  ];
  const warm = ["#ffba80", "#ffcb91", "#ffe4a6", "#f7967c"];
  const cool = ["#78bdde", "#78d8e6", "#b1f4ef", "#879fd6"];
  const quiet = ["#353f6c", "#313b63", "#27355b", "#29355d", "#475080"];
  function randomSource(seed) {
    return () => {
      seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
      return seed / 4294967296;
    };
  }
  function glow(c, x, y, radius, color) {
    const grad = c.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, color);
    grad.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = grad;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function paint(c, w, h, water) {
    const rand = randomSource(437),
      pick = a => a[Math.floor(rand() * a.length)],
      narrow = w < 640, flat = water < 350,
      size = Math.min(1.45, w / 1300, water / 610),
      unit = Math.max(.54, size), skyline = water * .765;
    function rect(x, y, width, height, color) {
      c.fillStyle = color;
      c.fillRect(x, y, width, height);
    }
    function disk(x, y, r, color) {
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      c.fillStyle = color; c.fill();
    }
    function line(x, y, x2, y2, color, weight = 1) {
      c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2);
      c.lineWidth = weight; c.strokeStyle = color; c.stroke();
    }
    function poly(points, color) {
      c.beginPath();
      for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i+1]);
      c.closePath(); c.fillStyle = color; c.fill();
    }
    function fade(start, end, stops) {
      const grad = c.createLinearGradient(0, start, 0, end);
      stops.forEach(([pos, color]) => grad.addColorStop(pos, color));
      return grad;
    }
    function aerial(x, y, ht, color = "#151e41", light = false) {
      rect(x - .8 * unit, y - ht, 1.6 * unit, ht, color);
      rect(x - 2 * unit, y - ht * .31, 4 * unit, ht * .32, color);
      if (light) {
        glow(c, x, y - ht, 8 * unit, "#ff6d6dbc");
        disk(x, y - ht, 1.55 * unit, "#ff9b83");
      } else {
        for (let n = 0; n < 3; n++) line(x - 6 * unit, y - ht + n*4*unit, x + 7 * unit, y - ht + n*4*unit, color, unit);
      }
    }

    rect(0, 0, w, h, fade(0, skyline, [
      [0, "#0b1536"], [.23, "#1a2756"], [.48, "#384984"],
      [.69, "#7168a0"], [.88, "#c77f99"], [1, "#faab8e"]
    ]));
    // The thin horizon and low cloud bands catch the last light.
    for (let i = 0; i < Math.min(540, Math.floor(w * water / 2700)); i++) {
      const x = rand()*w, y = rand()*water*.68, r = (.28 + Math.pow(rand(), 4)*1.25)*unit;
      const color = pick(["#ffdfb4", "#e7eeff", "#d9dafe"]);
      c.globalAlpha = .3 + rand()*.64;
      disk(x, y, r, color);
      if (r > 1.26 * unit && rand() > .34) {
        line(x-r*2.7, y, x+r*2.7, y, color, .72);
        line(x, y-r*3.1, x, y+r*3.1, color, .72);
        glow(c, x, y, r*5.5, "#a9c8ff55");
      }
    }
    c.globalAlpha = 1;
    if (!flat) {
      const sx=w*.446, sy=water*.206;
      const tail=c.createLinearGradient(sx,sy,sx+78*unit,sy-27*unit);
      tail.addColorStop(0, "#ffefd2bc"); tail.addColorStop(1, "#d5dfff00");
      line(sx,sy,sx+78*unit,sy-27*unit,tail,1.3*unit);
      disk(sx,sy,1.7*unit,"#fff3d4");
      glow(c,sx,sy,9*unit,"#ffeda458");
    }
    const moonX = w * (narrow ? .685 : .700),
      moonY = water * (narrow ? .258 : flat ? .32 : .236),
      radius = Math.max(14, Math.min(w * .061, water * .061, 68));
    glow(c, moonX, moonY, radius*4, "#ffe6b330");
    glow(c, moonX, moonY, radius*1.7, "#ffdfb345");
    disk(moonX, moonY, radius, fade(moonY-radius, moonY+radius, [[0, "#fff8d7"], [1, "#ffd991"]]));
    for (const [x, y, r] of [[-.35, -.3, .18], [.18, .42, .12], [.46, .22, .09], [-.56, .06, .08], [.23, -.6, .08], [-.33, .13, .045]]) {
      disk(moonX+x*radius, moonY+y*radius, r*radius, "#eeb58029");
    }
    function cloud(cx, cy, width, ht, tint) {
      let x = cx - width/2;
      for (let j = 0; j < 19; j++) {
        const px = x + j * width/19;
        const ry = rand()*ht*.22 + Math.sin(j/19 * Math.PI) * ht * (.5+rand()*.45);
        rect(px, cy - ry, width*(.10+rand()*.18), ry, tint);
      }
      rect(x + width*.11, cy + 2, width*.6, unit*1.6, tint);
      rect(x - width*.1, cy - unit*4, width*.23, unit*1.4, tint);
    }
    cloud(w*.785, moonY + radius*.64, w*.19, radius*.18, "#4e568759");
    cloud(w*.05, water*.35, w*.2, 8*unit, "#8681b230");
    cloud(w*.245, water*.44, w*.2, 10*unit, "#bc9abc26");
    cloud(w*.528, water*.46, w*.145, 7*unit, "#d994af30");
    cloud(w*.965, water*.383, w*.19, 9*unit, "#bd90b033");
    for (let i = 0; i < 21; i++) {
      const y = water * (.51 + rand()*.23);
      cloud(rand()*w, y, w*(.05+rand()*.17), unit*(4+rand()*12), pick(["#fcb19f26", "#78568925", "#b0729a24"]));
    }

    // Jagged headlands and the far shore.
    for (let layer = 0; layer < 2; layer++) {
      const pts = [0, water];
      for (let i = 0; i <= 105; i++) {
        const t = i / 105;
        const d = Math.sin(t*23+layer)*.037 + Math.sin(t*9+layer*2)*.034 + Math.cos(t*57+layer*5)*.021 + rand()*.024;
        pts.push(w*t, water*(.665 + layer*.06 + d));
      }
      pts.push(w, water);
      poly(pts, layer ? "#494b7d" : "#6a5a89");
    }
    const reflected = [];
    function distant(layer) {
      const rows = [
        ["#595584", "#675b8a", "#655687", "#515284"],
        ["#35446f", "#414976", "#374574", "#464b77"],
        ["#202e56", "#242f58", "#28385e", "#303961"]
      ][layer];
      for (let x = -15; x < w;) {
        const bw = Math.floor((9 + rand() * 22 + layer * 8)*unit);
        const y = water * (.69 + layer*.061 + rand()*.096 - rand()*.15);
        const color = pick(rows);
        rect(x, y, bw + 1, water-y, color);
        if (rand() > .44) rect(x+bw*.24, y-unit*6, bw*.5, unit*7, color);
        if (rand() > .72) aerial(x+bw*.4, y, (8+rand()*19)*unit, color, rand() > .52);
        rect(x, y, Math.max(1, bw*.12), water-y, "#141f4830");
        const dx = (5 + layer)*unit, dy = (5.4 + layer)*unit;
        for (let iy = y+4*unit; iy < water; iy+=dy) {
          for (let ix = x+2.2*unit; ix < x+bw-2*unit; ix += dx) {
            if (rand() > .26) continue;
            c.globalAlpha = .32 + layer*.13;
            rect(ix, iy, unit*(1.9+layer*.38), unit*2.2, pick(rand() < .61 ? warm : cool));
          }
        }
        c.globalAlpha = 1;
        if (layer === 2) reflected.push([x, pick(warm)]);
        x += bw + rand()*3*unit;
      }
    }
    distant(0);
    // Lattice radio tower, drawn in silhouette behind the rail network.
    function mast(x, y, ht) {
      const dark = "#3e3869", lit = "#ee887f", span = Math.min(ht*.105, w*.038);
      function width(t) { return span*(.095 + .91 * Math.pow(t, 2.4)); }
      for (let i=0; i<16; i++) {
        const a=i/16, b=(i+1)/16, ax=width(a), bx=width(b), ay=y+ht*a, by=y+ht*b;
        line(x-ax, ay, x-bx, by, dark, unit*2);
        line(x+ax, ay, x+bx, by, dark, unit*2);
        line(x+ax, ay, x-bx, by, i%3 === 0 ? lit : dark, unit);
        line(x-ax, ay, x+bx, by, dark, unit);
        line(x-ax, ay, x+ax, ay, dark, unit);
        if (i%2 === 0) line(x+ax, ay, x+bx, by, lit, unit*1.3);
      }
      for (const t of [.22,.57]) {
        const bw = width(t)*4.5;
        rect(x-bw/2, y+t*ht, bw, 9*unit, dark);
        rect(x-bw/2, y+t*ht+2*unit, bw, 2*unit, "#ffd09c");
      }
      aerial(x, y, ht*.24, dark, true);
    }
    mast(w*.25, water*.414, water*.385);
    distant(1);
    // A strand of amber lights on the far viaduct.
    const deck = water*.825;
    for (let i = 0; i < 7; i++) {
      const x = i*w/6;
      rect(x, deck-49*unit, unit*5, water-deck+52*unit, "#292e55");
      c.strokeStyle = "#2f375d"; c.lineWidth = unit*2;
      c.beginPath(); c.moveTo(x, deck-45*unit); c.quadraticCurveTo(x+w/12, deck+23*unit, x+w/6, deck-45*unit); c.stroke();
      for (let j=0; j<18; j++) {
        const t = j/18, py = deck - (45-136*t*(1-t))*unit;
        line(x+w*t/6, py, x+w*t/6, deck, "#36365c", unit*.7);
        disk(x+w*t/6, py, unit*1.2, "#ffc094");
      }
    }
    rect(0, deck, w, 6*unit, "#27284c");
    distant(2);

    const points = towers.map(([tx, ty, tw, name], i) => {
      const limit = water - Math.max(64*unit, flat ? 40 : 70);
      const px = Math.round(tx*w), py = Math.min(limit, Math.round(ty*water));
      const bw = Math.max(19, Math.min(175, Math.round(w * tw)));
      const top = py + Math.max(9, 15*unit);
      const major = [1,4,6,8,10].includes(i), face = Math.round(bw*.8);
      const left = Math.round(px - bw/2), right = left + face;
      const stripe = [1,6,9].includes(i);
      const hi = [2,4,6,8].includes(i) ? cool : warm;
      const color = hi === warm ? "#252743" : "#18294c";
      const shadow = hi === warm ? "#171c37" : "#141e3c";
      const trim = hi === warm ? "#a66574" : "#4c6997";
      const count = Math.max(3, Math.min(8, Math.floor(face/(10*unit))));
      const gap = Math.max(2, 5*unit);
      const dx = (face - gap*2) / count;
      const dy = Math.min((water-top-gap*3)/5.7, (stripe ? 13 : 11.5)*unit);
      const wy = top + gap*1.8;
      const windowWidth = dx*(stripe ? .84 : .58);
      const windowHeight = dy*(major ? .54 : .47);
      const floors = [];
      const drawWindow = (column, row) => [left+gap+column*dx+dx*.17, wy+dy*row, windowWidth, windowHeight];
      const dark = "#131a36";
      if (major) {
        // Stepped flanks and vertical strips of neon.
        const side = i%2 ? -1 : 1;
        const x = side === -1 ? left-bw*.16 : left+bw;
        rect(x, top+dy*3, bw*.16, water-top-dy*3, shadow);
        for (let j=top+dy*4; j<water; j+=dy) rect(x+bw*.05,j,bw*.06,dy*.43, pick(quiet));
      }
      const ventX = i%2 ? left+bw*.72 : left+bw*.10;
      if ([0,3,7,10].includes(i)) {
        const ch = Math.min(19*unit, bw*.38);
        rect(ventX, top-ch, bw*.18, ch, shadow);
        rect(ventX-1, top-ch, bw*.18+2, 2*unit, trim);
        for (let j=1; j<=3; j++) rect(ventX+1, top-ch+ch*.18*j, bw*.14, unit*1.3, "#454368");
      }
      if ([1,4,6,8,9].includes(i)) aerial(ventX+bw*.08, top, Math.min(51*unit, bw*.66), shadow, i !== 9);
      if (i===2 || i===5) {
        const wx = left+bw*.76, tank = bw*.19;
        line(wx, top-17*unit, wx, top, dark, unit*1.6);
        line(wx+tank*.8, top-17*unit, wx+tank*.8, top, dark, unit*1.6);
        rect(wx-tank*.1, top-22*unit, tank, 14*unit, shadow);
        poly([wx-tank*.2, top-22*unit, wx+tank*.4, top-27*unit, wx+tank, top-22*unit], dark);
        rect(wx-tank*.1, top-16*unit, tank, 2*unit, trim);
      }
      if (i===10 && bw>48) {
        // A little dish aimed over the bay.
        const ax=left+bw*.85, ay=top-13*unit;
        line(ax,ay,ax,top,dark,unit*3);
        c.beginPath(); c.arc(ax,ay,11*unit,-.58,Math.PI-.58);
        c.fillStyle=shadow; c.fill();
        line(ax-10*unit,ay+6*unit,ax+10*unit,ay-6*unit,"#a3aace",unit*1.6);
        line(ax,ay,ax-6*unit,ay-9*unit,shadow,unit*1.6);
        disk(ax-6*unit,ay-9*unit,1.8*unit,"#ffae84");
      }
      rect(left, top, bw, water-top, color);
      rect(right, top, bw-face, water-top, shadow);
      rect(left, top, bw, water-top, fade(top, water, [[0, "#060e2400"], [1, "#060e246e"]]));
      rect(left-2*unit, top, bw+4*unit, 4*unit, shadow);
      rect(left-2*unit, top, face+3*unit, 1.7*unit, trim);
      rect(left, top+4*unit, face, unit, "#42466f");
      rect(px-unit*1.8, py, unit*3.6, top-py, "#121632");
      rect(px-unit*.7, py, unit*1.4, top-py, "#ffdb95");
      for (let row=0; wy+row*dy+windowHeight < water; row++) {
        if (row < 5) floors.push([]);
        if (stripe) rect(left, wy+dy*row-1, face, windowHeight+2, "#111936");
        for (let k=0; k<count; k++) {
          const box = drawWindow(k, row);
          const light = rand() > (row<5 ? .81 : .58);
          rect(...box, light ? pick(hi) : pick(quiet));
          if (light && dx > 8) rect(box[0], box[1], box[2], unit, "#ffefc85e");
          if (row < 5) floors[row].push(box);
        }
        if (rand() > .25) rect(right + bw*.055, wy+row*dy, bw*.067, windowHeight, rand() > .86 ? pick(hi) : "#273052");
        if (row%5===4) rect(left-1, wy+(row+1)*dy-2*unit, face+2, unit*2.3, dark);
      }
      if (major && bw > 32) {
        rect(right-1, top+5*unit, unit*1.6, (water-top)*.88, trim);
        rect(right-1, top+5*unit, unit*1.6, (water-top)*.35, pick(hi));
      }
      if ((i===4 || i===8) && bw>40) {
        // Art deco setbacks and tapering bands of illuminated glass.
        for (let j=0;j<3;j++) {
          const inset=unit*(2.5+j*3), y=top+(28+j*27)*unit;
          rect(left-inset,y,inset,water-y,shadow);
          rect(left-inset,y,1.2*unit,(water-y)*.57,trim);
          rect(left-inset,y,inset,1.6*unit,hi[1]);
        }
        for (let j=0;j<2;j++) {
          const x=right+unit*(3+j*4);
          rect(x,top+unit*5,unit*1.3,(water-top)*(.41-j*.18),hi[0]);
        }
      }
      if ((i===1 || i===7) && bw>49) {
        const x=right+unit, a=bw-face-2*unit, floor=dy*1.8;
        for (let j=0; j<8; j++) {
          const y=top+dy*5.5+j*floor;
          if (y+floor>water-22*unit) break;
          rect(x-1,y,a+unit*2,2*unit,"#515579");
          line(x,y,x+a,y+floor,"#515579",1.3*unit);
          line(x,y,x,y+floor,"#303a5e",unit);
          line(x+a,y,x+a,y+floor,"#303a5e",unit);
        }
      }
      if (i===5) {
        const cap=wy+dy*5+2*unit, cr=Math.min(face*.205,(water-cap-38*unit)*.44);
        if (cr>5) {
          const cx=left+face*.5, cy=cap+cr+3*unit;
          rect(left,cap,face,cr*2+unit*6,shadow);
          rect(left,cap,face,unit*1.6,trim);
          glow(c,cx,cy,cr*2,"#fdb46270");
          disk(cx,cy,cr+unit*1.7,"#0f142d");
          disk(cx,cy,cr,"#ffdaa0");
          for (let j=0;j<12;j++) {
            const a=j*Math.PI/6;
            disk(cx+Math.cos(a)*cr*.82,cy+Math.sin(a)*cr*.82,cr*.05,"#6e4662");
          }
          line(cx,cy,cx-cr*.44,cy-cr*.24,dark,cr*.13);
          line(cx,cy,cx+cr*.35,cy-cr*.54,dark,cr*.11);
          disk(cx,cy,cr*.105,dark);
        }
      }
      if ([0,3,6,10].includes(i) && water-top > 87*unit && bw>34) {
        const sideX = right+1, sideY = top+dy*2;
        const sign = i%2 ? "#fd887c" : "#72e0db";
        rect(sideX-1, sideY-1, unit*8, 39*unit, dark);
        rect(sideX+1, sideY+1, unit*5, 35*unit, sign);
        for (let j=0; j<5; j++) rect(sideX+1, sideY+6*unit+j*6.6*unit, 5*unit, unit*1.5, shadow);
        glow(c, sideX, sideY+16*unit, 18*unit, sign+"44");
      }
      reflected.push([px, pick(hi)]);
      return { x: px, y: py, name, floors, left, face, top, wy, dy, bw, base:water-24*unit };
    });

    // Quayside silhouettes, telephone wires and lamps.
    const front = "#0e1632";
    for (let x = -3; x < w;) {
      const a = (12+rand()*42)*unit, b = Math.min((9+rand()*31)*unit, water*.07);
      rect(x, water-b, a, b+2, front);
      if (rand() < .5) rect(x+2, water-b-6*unit, a*.46, 7*unit, front);
      if (rand() < .53) for (let k=4; k<a-5; k+=7*unit) rect(x+k, water-b+3, unit*3.2, unit*2, pick(quiet));
      x += a-1;
    }
    for (let i = 0; i < 9; i++) {
      const x = i*w/8 - w*.045, y = water-(43+Math.cos(i)*8)*unit;
      rect(x, y-2, unit*2.4, water-y+4, front);
      rect(x-unit*5, y+1, unit*12, unit*2, front);
      for (let m=0; m<2; m++) {
        c.beginPath(); c.moveTo(x, y+unit*3*m);
        c.quadraticCurveTo(x+w/16, y+(28+m*6)*unit, x+w/8, water-(42+Math.cos(i+1)*8)*unit+unit*3*m);
        c.lineWidth = unit*.95; c.strokeStyle = front; c.stroke();
      }
    }
    rect(0,water-5*unit,w,6*unit,"#090f28");
    for (let i=0;i<32;i++) {
      const x = w*i/32;
      disk(x, water-7*unit, unit*1.2, "#ffcb85");
      glow(c, x, water-7*unit, 7*unit, "#ffae6e77");
    }
    rect(0, water, w, h-water, fade(water, h, [[0, "#293666"], [.22, "#1b254b"], [.64, "#0e1632"], [1, "#0d122c"]]));
    for (const [x, tint] of reflected) {
      const ht = (h-water)*(.3 + rand()*.7);
      for (let i = 0; i < 18; i++) {
        const f = rand()**1.65;
        c.globalAlpha = (1-f)*(.08 + rand()*.38);
        rect(x + (rand()-.6)*unit*(9+25*f), water+1+f*ht, unit*(3+rand()*17), unit*(.5+rand()), tint);
      }
    }
    c.globalAlpha=1;
    rect(0,water,w,h-water,fade(water,h,[[0,"#11183305"],[.25,"#0b112696"],[1,"#090f27dc"]]));
    if (!flat && w>880) {
      // A late ferry, with a trail of broken reflections.
      const x=w*.118, y=water+Math.min(49*unit,(h-water)*.30);
      c.save(); c.translate(x,y); c.scale(unit,unit);
      for (let i=0;i<13;i++) rect(-74+rand()*65,rand()*8,8+rand()*21,1,"#707fab50");
      poly([-39,-7,42,-7,31,1,-34,1],"#0b122c");
      rect(-29,-14,50,8,"#26304a");
      rect(-30,-15,53,1.6,"#8183a5");
      rect(-5,-21,18,6,"#182341");
      rect(-7,-22,22,1.5,"#767b99");
      for (let i=0;i<8;i++) rect(-26+i*6,-12,4,3,"#ffcd85");
      for (let i=0;i<3;i++) rect(-3+i*5,-19,3,2.4,"#9ed0d9");
      line(1,-22,1,-30,"#172043",1.7);
      disk(1,-30,1.25,"#ff886f");
      disk(35,-7,1.45,"#94f3d9"); glow(c,35,-7,7,"#56ffd390");
      for (let i=0;i<13;i++) rect(-27+rand()*46,3+rand()*12,3+rand()*6,1,"#fcc87b45");
      c.restore();
    }
    return points;
  }
  return { paint, glow };
})();

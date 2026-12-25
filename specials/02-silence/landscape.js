// The Reed Valley, drawn in a 1000 by 800 page coordinate system.
// The land stretches to the frame. The moon, buildings and figures keep their proportions.
window.SilenceValley = function (ctx, w, h, s) {
  'use strict';
  const c = ctx, era = s.step | 0, orbit = Math.max(0, era - 6);
  const aspect = 0.8 * w / h, unit = Math.min(1.14, Math.sqrt(aspect));
  const tau = 2 * Math.PI, ink = '#09272d', dark = '#0a3639', pine = '#115354';
  const gold = '#ffcb79', ivory = '#fff2bd', mint = '#a4e1c4';
  const { sin, cos, abs, floor, sqrt } = Math;
  let state;
  function layer(salt) { state = ((s.seed | 0) ^ Math.imul(salt, 0x9e3779b9)) >>> 0; }
  function rand(a = 0, b = 1) {
    let t = state = (state + 0x6d2b79f5) | 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return a + (b - a) * ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function pick(palette) { return palette[floor(rand(0, palette.length))]; }
  function ramp(g, stops) {
    for (let i = 0; i < stops.length; i += 2) g.addColorStop(stops[i], stops[i + 1]);
    return g;
  }
  function vertical(y0, y1, ...stops) {
    return ramp(c.createLinearGradient(0, y0, 0, y1), stops);
  }
  function draw(path, fill, edge, weight = 1) {
    if (typeof path === 'string') path = new Path2D(path);
    if (fill) { c.fillStyle = fill; c.fill(path); }
    if (edge) { c.lineWidth = weight; c.strokeStyle = edge; c.stroke(path); }
  }
  function poly(points, fill, edge, weight) {
    const p = new Path2D();
    p.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) p.lineTo(points[i], points[i+1]);
    if (fill) p.closePath();
    draw(p, fill, edge, weight);
  }
  function line(points, color, weight) { poly(points, null, color, weight); }
  function rect(x, y, width, height, color) {
    c.fillStyle = color; c.fillRect(x, y, width, height);
  }
  function oval(x, y, rx, ry, fill, edge, weight) {
    const p = new Path2D();
    p.ellipse(x, y, rx, ry, 0, 0, tau);
    draw(p, fill, edge, weight);
  }
  function glow(x, y, r, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, color.slice(0, 7) + '00');
    rect(x - r, y - r, r*2, r*2, g);
  }
  function at(x, y, scale, paint) {
    c.save(); c.translate(x, y); c.scale(scale / aspect, scale); paint(); c.restore();
  }
  function clip(shape, paint) {
    c.save(); c.clip(typeof shape === 'string' ? new Path2D(shape) : shape); paint(); c.restore();
  }

  const leftBank = 'M483 372 C561 385 396 401 389 433 C379 479 583 506 561 553 C547 588 323 603 298 687 C274 769 451 768 347 846';
  const rightBank = 'M498 372 C609 391 435 412 443 432 C458 467 772 490 791 552 C820 640 577 639 585 690 C594 751 1086 739 1080 847';
  const leftLand = leftBank + ' L-10 846 V286 L50 301 101 293 156 322 188 324 256 354 287 344 341 355 362 349 431 365 453 362Z';
  const rightLand = rightBank + ' L1100 847 V246 L966 262 940 275 915 270 873 283 819 311 785 299 738 337 690 329 632 357 593 352 554 366 536 361Z';

  function gleam(x, y, r, color) {
    poly([x, y-r*1.6, x+r*.16, y-r*.17, x+r, y, x+r*.16, y+r*.17,
      x, y+r*1.6, x-r*.16, y+r*.17, x-r, y, x-r*.16, y-r*.17], color);
  }
  // Flat cloud shelves, each cut with a second, slightly offset plate of colour.
  function cloud(x, y, width, height, color, bright) {
    c.save(); c.translate(x, y); c.scale(width/200, height/20);
    draw('M0 0 L40 -2 Q45 -9 63 -7 Q67 -17 87 -13 C92 -22 122 -23 129 -13 Q153 -15 161 -7 L203 -6 166 -4 135 -4 Q125 -2 160 0 L181 1 124 2 50 2Z', color);
    draw('M26 -1 L73 -3 Q76 -6 86 -5 M103 -10 C110 -13 123 -12 128 -8 L153 -7 M59 5 H114 M119 5 H144', null, bright, 1.15);
    c.restore();
  }
  function heavens() {
    if (!orbit) return;
    layer(151);
    // Orbital habitats replace the birds above the skyline.
    for (let i = 0; i < orbit; i++) {
      const start = 25 + i*31;
      const p = new Path2D();
      p.moveTo(20, start + 140); p.bezierCurveTo(340, start - 75, 710, start - 70, 1050, start + 48);
      draw(p, null, '#b8e4d357', 1);
      if (i === 1 || i === 3) {
        c.save(); c.translate(0, 6);
        draw(p, null, '#ffcb8188', 2);
        c.setLineDash([2,4]); c.translate(0, -3);
        draw(p, null, '#f4c9857d', 5); c.restore();
      }
      const t = rand(.33, .85), u = 1-t;
      const x = 20*u*u*u + 1020*u*u*t + 2130*u*t*t + 1050*t*t*t;
      const y = start + 140*u*u*u - 225*u*u*t - 210*u*t*t + 48*t*t*t;
      at(x, y, unit, () => {
        c.rotate(-.27 + t*.6);
        glow(0,0,20,'#b3ffea77');
        poly([-19,0,-8,-3,6,-3,16,0,4,3,-6,2], ink, mint, .7);
        oval(0,0,9,5,null,gold,1);
        gleam(6,0,4,ivory);
      });
    }
    if (orbit >= 3) at(828, 93, unit, () => {
      c.rotate(-.26);
      const r = 21 + 5*(orbit-3);
      oval(0,0,r*2,r*.46,null,'#f1ce9480',2);
      oval(0,0,r,r,vertical(-r,r,0,'#efaa78',.47,'#79625a',1,'#203f49'));
      const ring = new Path2D();
      ring.ellipse(0,0,r*2,r*.46,0,0,Math.PI);
      draw(ring,null,'#f9d09e',2.2);
    });
  }

  function sky() {
    layer(1);
    rect(0, 0, 1000, 800, vertical(0, 395, 0, orbit ? '#051e30' : '#103847',
      .27, orbit ? '#194552' : '#447174', .52, orbit ? '#876b67' : '#d88453',
      .81, s.noise > 70 ? '#fa985d' : '#ffbe6b', 1, '#ffe6a1'));
    for (let i = 0; i < 145 + orbit*23; i++) {
      const x = rand(0,1000), y = rand(0,195);
      const paint = pick(['#ffedb9bb', '#fff4bd75', '#d2f3dd9c', '#fdf9dd59']);
      if (i % 16 === 0) gleam(x, y, rand(1.6,3.8), paint);
      else oval(x, y, rand(.42,1.3), .87, paint);
    }
    heavens();
    layer(2);
    for (let i = 0; i < 40; i++) {
      const y = rand(108,340);
      rect(rand(-70,950), y, rand(15,195), rand(.45,1.9), y < 181 ? '#fbcd9442' : '#ffe0a25c');
    }
    cloud(35,183,314,26,'#d78952','#ffd199');
    cloud(530,165,305,23,'#d7885b9c','#ffbe82a1');
    cloud(659,130,165,14,'#dc9e708a','#fcc98979');
    at(397, 216, unit, () => {
      glow(0, 0, 220, '#ffb452c5');
      for (const r of [87, 91, 109, 141]) oval(0, 0, r, r, null, '#ffe6a58f', r === 109 ? 1.5 : .85);
      for (let i = 0; i < 132; i++) {
        const a = i*tau/132, r = i%11 === 0 ? 119 : 112;
        line([110*cos(a),110*sin(a), r*cos(a),r*sin(a)], '#ffd79c9e', .8);
      }
      oval(0, 0, 81, 81, vertical(-81, 81, 0, '#fff7ce', .6, '#ffedaf', 1, '#ffd178'));
      for (let i = 0; i < 25; i++) {
        const y = rand(8,78), x = sqrt(81*81-y*y);
        rect(-x,y,rand(.3,1.9)*x,rand(.5,2),'#fbb46f57');
      }
    });
    cloud(135,218,237,17,'#e79555','#ffdc90');
    cloud(433,237,311,23,'#f5ae63','#ffe3a3');
    cloud(233,274,206,16,'#f8aa58','#ffdb93');
    cloud(353,294,260,11,'#ffcb71','#ffe6a2');
    if (!orbit) for (const [x,y,z] of [[306,195,.8],[326,204,.54],[346,181,1],[373,174,.65],[389,194,.56],[357,208,.42],[407,181,.35]]) {
      at(x, y, unit*z, () => draw('M-12 -4 Q-3 -5 0 0 Q4 -7 13 -7 Q4 -4 0 3 Q-4 -2 -12 -4', ink));
    }
  }

  // Break long slopes into short, uneven cuts without shifting the large peaks.
  function ridge(profile, base, roughness, rock, sun) {
    const rim = [profile[0],profile[1]];
    for (let j = 2; j < profile.length; j += 2) {
      const x = profile[j-2], y = profile[j-1], dx = profile[j]-x, dy = profile[j+1]-y;
      const n = Math.ceil(dx/4);
      for (let i = 1; i <= n; i++) {
        rim.push(x+dx*i/n, y+dy*i/n + (i===n ? 0 : rand(-roughness,roughness)));
      }
    }
    poly([...rim, 1020,500, -20,500], base);
    if (!rock) return;
    for (let j = 2; j < rim.length; j += 2) {
      const x = rim[j-2], y = rim[j-1], dx = rim[j]-x, dy = rim[j+1]-y;
      const facing = x < 400 ? 1 : -1;
      const reach = rand(4,44), splay = rand(.25,.95) * facing;
      const tone = dy*facing > 0 ? sun : rock;
      poly([x,y, x+dx,y+dy, x+dx+reach*splay*.34,y+reach*.49,
        x+reach*splay,y+reach, x+reach*splay*.28,y+reach*.41], tone);
    }
  }
  function ranges() {
    layer(3);
    ridge([-10,170,137,227,175,185,253,240,301,254,354,319,382,302,422,337,445,321,
      481,353,503,334,519,344,553,315,577,326,640,255,721,292,806,174,925,221,1010,118],
      vertical(160,378,0,'#ab6350',.7,'#e19457',1,'#ffc877'), 4, '#a35b434a','#ffd18462');
    ridge([-10,213,38,235,64,222,87,235,118,200,131,207,172,151,188,176,200,172,
      225,210,239,216,253,208,284,254,308,265,321,293,359,328,373,322,391,345,416,350,
      449,367,484,370,529,356,558,338,585,345,611,314,630,309,690,240,702,248,728,223,
      756,231,807,163,822,175,855,130,890,164,903,159,930,187,964,161,1010,173],
      vertical(135,379,0,'#294653',.42,'#625055',.83,'#b36a4a',1,'#e4a365'),
      3.3, '#192f3e5a', '#faae6854');
    // The lee faces stay in blue shadow. A broken snow line catches the last light.
    draw('M171 152 L187 176 200 172 226 210 239 216 253 208 284 254 308 265 322 293 347 316 304 294 277 263 263 256 246 230 251 252 217 217 214 235 198 201 189 209 180 179 158 199Z', '#e99758');
    draw('M122 219 L172 151 188 176 200 172 225 210 203 192 208 206 192 189 181 202 175 179 170 190 166 177 151 195 147 191Z M231 228 L253 208 272 237 253 224 254 236 248 222Z', '#ffe1a0');
    draw('M173 162 L158 217 144 232 131 272 141 264 126 302 173 245 161 250 178 215 167 224 184 193Z M202 202 L208 246 228 280 210 265 233 308 187 268 194 252 182 244Z', '#29445295');
    draw('M608 318 L690 240 703 248 726 224 757 232 807 163 822 175 855 130 837 190 818 198 809 223 797 213 783 249 789 223 756 271 763 248 717 286 729 257 709 267 696 262 658 296 676 270Z', '#d8874b');
    draw('M751 244 L807 163 822 176 855 130 889 166 870 157 865 169 854 150 837 184 825 182 810 204 804 184 792 206 789 197Z M663 274 L689 240 703 248 726 224 752 232 728 233 714 249 704 254 690 249Z', '#ffdb91');
    draw('M860 156 L879 181 889 180 903 213 924 231 895 223 889 242 880 220 860 205 865 187Z M801 202 L783 261 766 276 772 259 738 305 786 275 800 248 808 252 816 211 809 221Z', '#234251b0');
    cloud(-15,283,248,13,'#c68657','#ffd08e');
    cloud(696,275,287,17,'#cf8753','#f7b371');
    cloud(288,343,213,9,'#eba35c','#ffd58a');
    ridge([-10,259,29,273,79,265,122,291,174,273,217,310,239,303,319,342,350,336,
      415,367,449,364,489,382,553,356,580,358,630,329,680,321,747,278,778,289,
      834,243,861,248,899,217,923,220,959,171,1010,146],
      vertical(188,397,0,'#123b48',.42,'#24565c',.76,'#52756a',1,'#c18a55'),
      3.7, '#042e3c33', '#d7894733');
    draw('M0 277 L79 265 142 300 171 294 236 329 263 328 310 349 271 342 302 360 204 333 171 317 125 311Z M755 312 L836 255 902 226 877 247 922 223 847 274 874 268 778 314Z', '#16445288');
    cloud(52,340,235,9,'#a58155','#e7b36a');
    cloud(682,319,211,11,'#8e7753','#d6ae6e');
    cloud(403,371,188,4,'#ffd77d','#ffecae');
  }
  function water() {
    layer(4);
    rect(0, 372, 1000, 428, vertical(372, 800, 0, '#ffe99f', .2, '#ecad62',
      .36, '#75ae95', .52, '#3ba197', .78, '#166a70', 1, dark));
    draw('M483 372 C584 391 363 402 409 453 C444 483 653 513 600 558 C560 592 310 601 297 698 L458 759 Q377 681 488 644 C657 586 805 564 659 502 C527 465 435 444 447 428 Q532 387 516 372Z',
      vertical(372,738,0,ivory,.29,gold,.57,'#ffb858c9',.85,'#fdb46266',1,'#ffbc5f00'));
    // Sample the winding channel in depth bands. Each band has its own broken reflection.
    const channel = [[372,490,7],[383,514,12],[406,456,24],[430,416,28],[460,471,45],
      [486,578,69],[520,656,96],[549,676,122],[582,635,140],[613,556,157],[652,464,145],
      [689,441,149],[722,504,188],[756,645,254],[800,710,373]];
    for (let i = 1; i < channel.length; i++) {
      const [y0,x0,w0] = channel[i-1], [y1,x1,w1] = channel[i];
      for (let j = 0; j < (y1-y0)*2.8; j++) {
        const t = rand(), y = y0+(y1-y0)*t, r = w0+(w1-w0)*t;
        const u = rand(-1.04,1.04), x = x0+(x1-x0)*t + u*r;
        const z = .15 + (y-370)/230, len = z*rand(4,39);
        const shimmer = abs(u+.39) < rand(.18,.65);
        const color = shimmer ? pick(['#ffeda6cc','#ffe091','#fff0ad','#ef9d4dbb'])
          : pick(['#0b595e4d','#10586066','#b0e1b688','#ffc4777d','#e2f5c074']);
        poly([x-len*.5,y,x+len*.35,y-z*.53,x+len*.5,y,x-len*.27,y+z*rand(.5,1.7)], color);
      }
    }
    draw(leftLand, vertical(312, 730, 0, '#255d59', .2, '#628462', .48, '#ae763f', .74, '#4b6550', 1, ink));
    draw(rightLand, vertical(269, 730, 0, '#123e45', .37, '#34776b', .6, '#1c5752', 1, dark));
    for (const shore of [leftBank,rightBank]) {
      draw(shore, null, '#0f4349b3', 7);
      draw(shore, null, '#ffcd76', 2);
      c.save(); c.translate(0, 4); c.setLineDash([17,5,3,7,9,3]);
      draw(shore, null, '#ffebaa', 1); c.restore();
    }
  }
  function fir(x, y, z, fill, light) {
    const r = z*rand(.125,.25), lean = rand(-.36,.36)*r;
    poly([x-r*.1,y, x-r*.1,y-z*.14, x-r,y-z*.1, x-r*.49,y-z*.35,
      x-r*.85,y-z*.31, x-r*.35,y-z*.54, x-r*.66,y-z*.5, x-r*.22,y-z*.73,
      x-r*.38,y-z*.69, x+lean,y-z, x+r*.43,y-z*.68, x+r*.23,y-z*.71,
      x+r*.66,y-z*.46, x+r*.38,y-z*.49, x+r*.86,y-z*.27, x+r*.52,y-z*.31,
      x+r,y-z*.09, x+r*.12,y-z*.15, x+r*.12,y], fill);
    if (light && z>18) {
      poly([x+lean,y-z, x+r*.46,y-z*.68, x,y-z*.77, x+r*.68,y-z*.46,
        x,y-z*.59, x+r*.87,y-z*.27, x,y-z*.4],light);
    }
  }
  function forest(profile, height, palette, lit) {
    for (let i = 2; i < profile.length; i+=2) {
      const dx = profile[i]-profile[i-2], dy = profile[i+1]-profile[i-1];
      for (let d=0; d<dx; d+=rand(.08,.27)*height) {
        const x = profile[i-2]+d, y = profile[i-1]+dy*d/dx;
        fir(x,y+rand(0,height*.22),rand(.44,1.3)*height,pick(palette),lit);
      }
    }
  }
  function banks() {
    layer(7);
    const far = ['#204f4c','#1d5553','#2f655b'];
    const firs = ['#0b3e40','#124b47','#225e54'];
    forest([-6,299,50,316,100,308,156,334,193,338,255,362,288,352,365,364,412,371], 20, far);
    forest([569,371,616,367,684,342,733,348,787,318,830,325,908,293,1003,256], 23, far);
    forest([855,323,911,296,1010,262], 47, [dark,pine], '#397565');
    clip(leftLand, () => {
      draw('M-20 312 Q136 323 210 361 Q285 381 411 380 Q365 402 296 401 L212 424 91 405 -5 389Z', '#2f6558');
      draw('M0 345 Q160 403 300 393 L407 391 Q379 410 296 413 Q159 418 116 458 L-12 453Z', '#457458');
      draw('M-10 378 Q113 400 225 408 Q118 418 81 466 L10 508Z', '#275953');
      draw('M-5 420 Q144 461 268 416 Q321 404 415 407 L418 450 Q223 484 108 552 H-5Z', '#987943');
      // Narrow contours of barley and flax on the hill behind the hearth.
      for (let i=0; i<10; i++) {
        c.save(); c.translate(-6*i,5.6*i);
        draw('M138 431 Q210 433 272 413 Q344 397 427 408', null,
          i%3 === 1 ? '#efb362' : '#d59a50', i%3 === 1 ? 2 : 1);
        c.restore();
      }
      draw('M8 522 Q126 449 288 466 Q393 465 491 494 L579 547 Q436 511 364 544 Q247 610 103 580 L-10 663Z', '#63734d');
      draw('M298 637 Q385 587 420 532 L505 513 583 539 Q480 589 409 612 L339 651Z', '#aa803d');
      for (let i=0; i<7; i++) {
        c.save(); c.translate(i*10,i*3);
        draw('M333 619 Q422 575 438 533 Q475 508 537 524', null, '#efb455', 2);
        c.restore();
      }
      draw('M-4 553 Q101 531 213 560 T415 554 Q408 587 343 617 Q169 595 63 653 H-8Z', '#344f42');
      draw('M30 534 Q137 535 212 559 Q305 588 384 559 L341 578 Q212 622 81 587Z', '#936137');
      draw('M21 548 Q132 523 275 574 Q354 600 413 534 Q443 495 342 445', null, '#dea358', 9);
      draw('M21 548 Q132 523 275 574 Q354 600 413 534 Q443 495 342 445', null, '#f7be69', 2);
      forest([-20,354,73,376,175,393,239,406],30,firs,'#739459');
      forest([-15,439,53,426,93,444,133,434],52,[dark,pine],'#367a63');
      forest([277,428,330,414,390,423],15,far);
      forest([421,498,450,511,494,519],23,firs,'#a29e54');
    });
    clip(rightLand, () => {
      draw('M441 419 Q545 388 645 389 Q769 338 910 322 L1010 270 V488 L410 481Z', '#215852');
      draw('M464 445 L552 403 663 413 Q734 398 801 375 L913 370 1010 305 V580Z', '#346e59');
      draw('M570 451 Q746 430 822 392 Q922 324 1001 353 V570Z', '#12494a');
      draw('M581 452 Q705 399 787 427 Q922 461 1010 401 L1010 647 875 617Z', '#216054');
      draw('M523 396 Q675 403 732 361 M524 404 Q666 413 760 366 M636 434 Q745 391 832 396',null,'#b19b548a',1.8);
      forest([473,425,525,410,593,403,672,395,742,370],19,far,'#829458');
      forest([475,446,543,432,588,434],23,firs,'#ac994d');
      forest([677,437,758,404,802,410,892,363,1007,313],43,firs,'#44836a');
      forest([743,474,819,453,911,423,1010,438],54,[dark,'#145346','#184f46'],'#597d51');
      forest([816,514,926,457,1003,472],72,[ink,dark],'#306551');
      draw('M798 526 L889 486 1010 489 V727 L571 721 Q707 665 798 526Z', '#153f3d');
      forest([629,689,711,646,767,608,804,547,860,519,930,526],48,[dark,pine],'#5b814d');
    });
    for (let i = 0; i < 80; i++) {
      const x=rand(65,400), y=rand(583,617);
      if (x + (y-580)*1.6 < 423) {
        line([x-3,y,x+rand(2,15),y-rand(0,3)],pick(['#c79946','#a47a39','#5f7c4c']),rand(1,2.4));
      }
    }
  }
  function pennant(x, y, height, paint) {
    line([x,y,x,y-height], ink, 1.7);
    y -= height;
    oval(x,y,1.8,1.8,gold);
    poly([x,y+2, x-10,y+6, x-23,y+4, x-29,y+7, x-20,y+11, x-24,y+15, x-12,y+16, x,y+12], paint, ink, .8);
    line([x-3,y+5,x-3,y+12,x-8,y+13], gold, 1.5);
  }
  function smoke(x, y, z, color) {
    at(x,y,z,() => {
      draw('M-3 0 Q1 -15 -10 -21 C-29 -33 -11 -43 -21 -52 Q-29 -59 -56 -64 C-32 -66 1 -59 -7 -42 Q-15 -28 -3 -20 Q6 -13 3 0Z',color);
      draw('M-9 -9 Q-7 -16 -18 -21 C-34 -31 -15 -40 -29 -49 Q-35 -53 -52 -55',null,color,1.5);
    });
  }
  function cottage(x, y, size, kind) {
    at(x,y,unit*size,() => {
      const facade = pick(['#d7924f','#e3ad69','#ac703e','#ce8344']);
      const roof = pick(['#ad5131','#98402a','#ac6538','#bd6f3a','#824433']);
      const bright = rand() < .39+s.kin*.005 ? ivory : '#693627';
      oval(-4,1,29,4.2,'#1136349e');
      if (kind === 0) {
        draw('M-21 -23 H21 V-2 Q5 5 -21 -1Z',facade,ink,1.2);
        draw('M-21 -23 H-6 V2 L-21 -1Z','#633c2f');
        draw('M2 2 V-10 Q8 -17 13 -10 V1Z',ink);
        rect(-14,-12,5,5,bright);
        draw('M-27 -20 Q-10 -31 -2 -47 L2 -47 Q8 -32 27 -20 Q3 -12 -27 -20Z', roof, ink,1.6);
        draw('M-27 -20 Q-8 -33 -2 -47 L-6 -19Z','#633829');
        draw('M-26 -21 Q0 -15 26 -21 M-21 -24 Q-4 -21 20 -24 M-4 -43 L5 -43',null,gold,1);
        for (let i=0; i<5; i++) line([i*.8,-38,3+i*4,-20], '#f3af5b99',.95);
      } else {
        rect(-23,-24,46,24,ink);
        rect(-21,-22,27,21,'#704431');
        poly([6,-22,15,-37,24,-22,24,0,6,0],facade,ink,1);
        rect(-17,-14,6,9,bright); rect(-6,-14,6,9,bright);
        rect(11,-15,8,15,ink);
        poly([-29,-20,-16,-41,15,-41,4,-20],roof,ink,1.8);
        poly([4,-20,15,-41,29,-20,24,-21,15,-33,9,-20],ink);
        line([-29,-20,4,-20,15,-41,29,-20],gold,1.4);
        for (let i=0;i<6;i++) line([-14+i*4.8,-39,-24+i*4.8,-23], '#efa65491',1);
        line([-19,-43,18,-43], '#edaf60',2);
      }
    });
  }
  function hall() {
    // Stepped earthen plinth, dark timber colonnade, hammered copper roof.
    for (let i=0; i<3; i++) {
      const r=94-i*9, y=-i*9;
      rect(-r,y-9,r*2,10, i===1 ? '#79503b' : '#9d6340');
      rect(-r,y-9,r*2,2.4,'#e5a159');
      rect(-r,y-8,43-i*5,8,'#393c34');
      for (let j=-r+7; j<r; j+=12) rect(j,y-6,1,6,'#4e392e');
    }
    rect(-61,-72,123,45,'#162f2b');
    rect(-50,-64,103,34,'#673920');
    rect(-49,-61,100,14,'#dc7933');
    rect(-9,-63,26,38,ink);
    for (let x=-56; x<62; x+=14) {
      rect(x-2,-63,5,35,'#c47a3e'); rect(x-1,-61,1.6,32,gold);
      rect(x-3,-32,7,5,'#e4a254');
      if (abs(x)>12) rect(x+4,-57,5,8,ivory);
    }
    for (let i=0; i<8; i++) {
      rect(-15-i*1.6,-25+i*3.25,34+i*3.2,3.8,'#704433');
      rect(-15-i*1.6,-25+i*3.25,34+i*3.2,1.45,'#ffb95e');
    }
    draw('M-79 -68 Q-47 -68 -27 -104 H30 Q49 -73 80 -69 L68 -59 H-68Z',ink,ink,2);
    draw('M-79 -69 Q-49 -77 -29 -105 H29 Q46 -78 80 -69 Q43 -61 14 -64 L-35 -64Z','#a5482a', '#f9af53',1.8);
    draw('M-79 -69 Q-49 -77 -29 -105 L-38 -73 -34 -64Z','#60352b');
    for (let i=0;i<13;i++) {
      const x=-26+i*4.5;
      line([x,-102,x*1.42+3,-82,x*2+9,-67],i%3===0 ? '#faac52' : '#d97b39',1.5);
    }
    draw('M-78 -69 Q0 -59 80 -69 M-39 -111 L-30 -105 30 -105 40 -111',null,gold,3);
    draw('M-40 -114 L-32 -107 H32 L40 -114 M-84 -76 L-78 -68 -66 -65 M85 -76 L79 -68 65 -65',null,ink,2);
    oval(0,-88,9,9,ink,gold,2);
    gleam(0,-88,5.5,gold);
    pennant(-70,-22,78,'#bd4024');
    pennant(70,-22,69,'#d85829');
  }
  function person(x, y, z, cloak, staff) {
    at(x,y,z,() => {
      line([-2,-9,-3,0,0,0],ink,2.4); line([3,-11,4,0,6,0],ink,2.4);
      line([1,-21,1,-29],ink,4);
      oval(1,-29,3.8,4.7,ink);
      draw('M4 -31 L6 -28 4 -28 4 -26 2 -25 3 -30Z',gold);
      draw('M-3 -25 Q-7 -22 -7 -16 L-10 -5 Q-2 -3 8 -6 L5 -23 2 -26Z',cloak,ink,1.5);
      draw('M-5 -23 Q2 -25 5 -22 L8 -7 M-3 -19 L-6 -7',null,'#f8a24e',.95);
      draw('M4 -22 L7 -16 11 -19',null,ink,2.2);
      if (staff) {
        line([10,0,12,-36],ink,1.8);
        line([13,-36,12,-21],gold,.7);
        oval(12,-36,2,2,gold);
      }
    });
  }
  function hearth() {
    layer(14);
    at(307,570,unit,() => {
      oval(0,0,64,16,'#6c422c');
      oval(0,-2,61,14,'#de8f44',gold,1.5);
      oval(0,-2,42,10,'#753528');
      const lamps = Math.min(12, Math.floor(Math.log10(Math.max(1,s.pop))*2));
      for (let i=0; i<lamps; i++) {
        const a = Math.PI+(i+.5)*Math.PI/lamps, x=58*cos(a), y=14*sin(a);
        line([x,y,x,y-9],ink,1.8);
        glow(x,y-10,7,'#ffb03dca');
        oval(x,y-10,1.9,3,ivory);
      }
      for (let i=0; i<17; i++) {
        const a=i*tau/17;
        oval(cos(a)*42,-2+sin(a)*10,4,2.6,ink,'#efa452',.9);
      }
      glow(0,-17,69,'#ff9123ce');
      draw('M-20 -9 Q0 -3 20 -9 L10 0 H-10Z',ink,gold,1);
      draw('M-14 -10 C-22 -21 -7 -23 -11 -34 L-5 -28 Q0 -35 -3 -48 Q13 -35 7 -25 L14 -31 Q20 -19 11 -10Z','#f86123', '#ffbc3d',1.7);
      draw('M-9 -10 Q-11 -20 -6 -23 L-5 -17 Q3 -22 1 -34 Q10 -16 7 -10Z','#fff2a1');
      for (let i=0; i<21; i++) {
        const y=rand(-54,-16);
        oval(rand(-14,12)+(y+14)*.3,y,rand(.4,1.4),rand(.7,1.9),ivory);
      }
    });
    const gathering = [[263,568,.71],[280,581,.56],[326,583,.68],[353,568,.79],
      [366,577,.57],[300,593,.45],[251,578,.48],[335,589,.44],[389,566,.55]];
    const count=Math.min(gathering.length,3+Math.round(s.kin*.07));
    for (let i=0; i<count; i++) {
      const [x,y,z]=gathering[i];
      person(x,y,z*unit,pick(['#a23823','#283d31','#79371e','#b9732e']),i%3===0);
    }
  }
  function palace(x,y,z) {
    at(x,y,z*unit,() => {
      rect(-48,-65,96,65,'#c2864d'); rect(-48,-65,25,65,'#664839');
      for (let i=0;i<8;i++) {
        const a=i*11-42;
        draw('M'+a+' -16 v-29 q4 -10 8 0 v29Z',ink);
        rect(a+2,-41,3,14,gold);
      }
      rect(-52,-68,104,9,ink); rect(-54,-69,108,3,gold);
      rect(-35,-81,70,12,'#bf7943');
      draw('M-38 -79 Q-37 -115 0 -122 Q38 -115 38 -79Z','#186163',ink,2.2);
      draw('M-3 -122 Q-35 -102 -29 -80 M0 -122 Q-10 -98 -7 -80 M0 -122 Q24 -101 21 -80 M0 -122 Q38 -102 38 -80 H-38', null, gold,2);
      line([0,-122,0,-140],ink,2);
      oval(0,-136,4,4,gold);
      if (era===4) pennant(0,-126,39,'#c34527');
    });
  }
  function tower(x, y, z, width) {
    const height=z*unit, r=width*.5*unit/aspect;
    const modern=era>=6;
    const front=modern ? pick(['#296465','#386f70','#285358','#27575a']) : pick(['#995a39','#bd7848','#8c5132']);
    const shade=modern ? '#0c363f' : '#593a30';
    const light=orbit ? mint : gold;
    const tip=y-height;
    if (orbit) {
      const taper=rand(.2,.8);
      poly([x-r,y,x-r*.86,tip+height*.19,x-r*taper,tip+8,x+r*.45,tip,
        x+r*.89,tip+height*.28,x+r,y],front,ink,1.3);
      poly([x-r,y,x-r*.86,tip+height*.19,x-r*taper,tip+8,x+r*.12,tip+10,x+r*.17,y],shade);
      line([x+r*.5,tip,x+r*.8,tip+height*.24,x+r,y],light,1.1);
      line([x-r*taper,tip+8,x+r*.45,tip,x,tip-height*.13],gold,1.6);
      for (let i=0; i<3; i++) {
        const yy=tip+height*(.25+i*.26);
        oval(x,yy,r*1.24,2.9*unit,ink,i===0 ? gold : '#79ccb1',1.3);
      }
      if (z>145) {
        line([x,tip+3,x,tip-38],ink,2);
        gleam(x,tip-38,4,ivory);
        glow(x,tip-37,14,'#94ffe9a8');
      }
    } else {
      rect(x-r,tip,r*2,height,front);
      rect(x-r,tip,r*.74,height,shade);
      rect(x-r,tip,r*2,2,gold);
      if (!modern) {
        poly([x-r,tip,x-r*.28,tip-13,x+r,tip],shade,ink,1);
        rect(x-r,tip+6,r*2,2,ink);
      } else {
        rect(x-r*.69,tip-7,r*1.11,7,shade);
        line([x+r*.75,tip,x+r*.75,y],gold,1.1);
      }
    }
    for (let yy=tip+13;yy<y-4;yy+=9) {
      if (rand()<.52) rect(x-r*.6,yy,r*.42,2.7,light);
      if (rand()<.68) rect(x+r*.27,yy,r*.35,2.7,rand()<.5?light:ink);
    }
  }
  function skyline() {
    layer(18);
    if (era <= 4) {
      palace(137,438,.87); palace(299,439,.63);
      palace(756,421,.64);
      if (era===4) { palace(890,423,1.1); palace(61,464,1.14); }
      return;
    }
    for (let i=0; i<2; i++) {
      for (let x=10; x<396; x+=rand(16,30)) {
        const height=rand(.4,1)*(era===5 ? 66 : 136+orbit*17)*(x>310 ? .52 : 1);
        tower(x,423+i*59+rand(-9,12),height,rand(24,46));
      }
      for (let x=721; x<1005; x+=rand(18,34)) {
        tower(x,424+i*43+rand(-10,11),rand(35,era===5?74:125+orbit*16),rand(27,51));
      }
    }
    if (era===5) {
      for (const [x,top] of [[85,292],[135,329],[264,277],[291,302],[811,330]]) {
        smoke(x,top,unit*rand(1,1.85),'#21404698');
        poly([x-9,417,x-6,top,x+6,top,x+9,417],'#8b4c35',ink,1.4);
        line([x+4,top,x+7,410],'#f09b52',2.2);
        for (const d of [0,7,34,41]) rect(x-8,top+d,16,3,ink);
      }
    }
    for (let x=8; x<423; x+=rand(25,41)) tower(x,534+rand(-12,10),rand(44,100),rand(32,59));
    if (era===6) {
      at(254,450,unit,() => {
        draw('M-46 0 L-8 -123 H10 L51 0 M-25 -50 H29 L-15 -98 H17 L-26 -45 39 -5 M-37 -6 L25 -52',null,ink,5);
        c.translate(0,-143); c.rotate(-.53);
        draw('M-74 -23 Q0 80 74 -23Z','#477c76',ink,4);
        draw('M-74 -23 Q0 12 74 -23 Q0 -53 -74 -23Z','#e7b968',ink,3);
        draw('M-74 -23 Q0 -10 74 -23 M-57 -21 L0 -76 54 -22 M0 -9 V-76',null,ink,2);
        oval(0,-76,5,5,ink);
        gleam(0,-76,4,ivory);
      });
    } else if (orbit) {
      const x=225, top=201-orbit*14;
      line([x,top+45,x,-3],mint,1.6);
      line([x+5,top+45,x+5,-3],'#a0d4c082',1);
      tower(x,464,(464-top)/unit,55);
      for (let i=0;i<=orbit;i++) {
        const y=top+48+i*27, r=52-i*3;
        oval(x,y,r,8,ink,gold,2); oval(x,y-4,r-3,6,'#448577',mint,1.5);
        rect(x-6,y-15,12,17,ink);
      }
      draw('M-20 394 Q97 349 226 378 T452 402 M712 379 Q860 436 1020 358',null,ink,8);
      draw('M-20 392 Q97 347 226 376 T452 400 M712 377 Q860 434 1020 356',null,mint,1.6);
    }
    for (let i=0;i<5;i++) cottage(30+i*46,572+rand(-9,12),1,1);
  }
  function settlement() {
    layer(9);
    if (era >= 3) skyline();
    const homes = [[37,469,.63],[86,473,.65],[130,462,.57],[156,448,.45],[183,456,.54],
      [291,450,.53],[322,443,.49],[354,457,.64],[381,472,.47],[333,486,.77],
      [65,511,.9],[114,509,.76],[371,512,.69],[410,524,.75],[463,542,.68]];
    if (era <= 4) {
      if (era > 0) {
        for (let i=0; i<10; i++) cottage(152+i*18,407+rand(0,13),.44,1);
        for (let i=0; i<6; i++) cottage(513+i*22,435+rand(0,16),.43,1);
      }
      if (era >= 2) {
        draw('M58 453 Q178 396 363 434 L397 460',null,'#3b3d34',18);
        draw('M58 446 Q178 388 363 426 L397 452',null,'#f5b657',3);
        for (const [x,y] of [[85,452],[253,426],[354,441]]) at(x,y,.76*unit,() => {
          rect(-16,-65,32,65,'#a1653e'); rect(-16,-65,12,65,'#423930');
          rect(-19,-64,38,19,ink); rect(1,-60,12,10,gold);
          poly([-24,-64,0,-94,24,-64],'#98432b',gold,1.3);
          pennant(0,-90,26,'#d85829');
        });
      }
      for (const [x,y,z] of homes) cottage(x,y,z,era>=2 || rand()<.49 ? 1 : 0);
      smoke(112,487,.95*unit,'#ffe9b770');
      smoke(344,457,.66*unit,'#ffe9b766');
      at(220,535,unit*(era>=3 ? .88 : 1),hall);
      for (const [x,y,z] of [[26,566,1.24],[87,557,.98],[132,579,1.17],[189,596,1.11],[56,609,1.3],[373,552,.74]]) {
        cottage(x,y,z,era>=2 || x===132 ? 1 : 0);
      }
      forest([-15,579,48,604,123,620],56,[ink,dark,pine],'#51704c');
      forest([107,595,150,609,190,618,217,616],35,[dark,pine],'#757d48');
    }
    if (era >= 5) at(207,551,unit*.68,hall);
    hearth();
  }
  function crag() {
    layer(19);
    draw('M448 436 L484 444 508 433 538 438 561 430 591 450 666 448 692 433 731 436 747 450 799 467 831 506 797 559 750 533 709 528 669 515 600 501 551 482 489 463Z',ink);
    draw('M449 436 L484 444 508 433 538 438 561 430 592 450 561 465 529 460 516 476 506 452 491 463Z','#477258');
    draw('M449 436 L486 444 507 433 501 448 506 468 491 463Z M512 435 L530 439 512 449 514 464Z M541 443 L561 430 554 454 539 472Z','#d08a42');
    draw('M672 450 L692 433 731 436 747 450 799 467 774 465 802 491 766 478 755 498 728 465 703 472 697 456Z','#3c785d');
    draw('M745 484 L779 504 791 541 764 521 772 532 740 519Z M722 472 L739 486 729 507 740 522 712 511 701 485Z M542 461 L590 475 621 498 572 487Z','#1b5451');
    forest([491,449,525,454,567,449],25,[ink,dark],'#90a460');
    forest([703,450,746,460,781,469,805,488],41,[ink,pine],'#809858');
    draw('M515 465 Q563 437 646 446 Q712 445 741 481 L701 505 644 507 589 490Z','#877042');
    oval(621,474,100,23,'#d79848');
    oval(621,474,84,19,'#664631',gold,2);
    oval(621,474,66,15,'#343c32','#f3ac50',1.7);
    for (let i=0;i<38;i++) {
      const a=i/38*tau, x=621+94*cos(a), y=475+22*sin(a);
      line([x,y,x+7*cos(a),y+3*sin(a)],ink,1.4);
    }
    for (let i=0;i<55;i++) {
      const y=514+rand(0,81), x=618+rand(-1,1)*(600-y)*.34;
      rect(x-rand(3,14),y,rand(6,25),rand(.7,1.8),pick(['#0d514e8a','#26515080','#f3c07d95']));
    }
    for (const [x,y,z] of [[532,468,.46],[543,471,.54],[697,476,.63],[715,481,.5]]) person(x,y,z*unit,ink,true);
  }
  function trail() {
    layer(20);
    const tail='M901 -22 C756 63 664 126 619 289';
    const plume=vertical(-8,288,0,'#ffdea000',.44,'#ffd18459',1,'#fffecebd');
    draw('M855 -22 Q699 74 648 192 L619 289 Q713 98 952 -22Z',plume);
    draw(tail,null,'#ffb8532b',19);
    draw(tail,null,'#ffb84d8a',6);
    draw(tail,null,ivory,2.4);
    draw('M853 -12 C715 80 668 130 620 286 M935 -15 Q717 98 628 270',null,'#ffdb8fa1',1.2);
    for (let i=0;i<95;i++) {
      const t=rand(), u=1-t, d=rand(-1,1)*(7+34*u);
      const x=901*u*u*u+2268*t*u*u+1992*t*t*u+619*t*t*t+d;
      const y=-22*u*u*u+189*t*u*u+378*t*t*u+289*t*t*t+rand(-11,11);
      if (i%10===0) gleam(x,y,rand(2,5),ivory);
      else line([x,y,x+rand(.4,2.6),y-rand(1.2,5)],pick([gold,ivory,'#ffebc185']),rand(.5,1.7));
    }
    at(619,289,unit,() => {
      glow(0,0,66,'#ffdf78bf');
      glow(0,0,32,'#fffaaeec');
      oval(0,0,19,19,null,'#fff6b8bf',1.1);
      gleam(0,0,21,'#fffad3');
      c.rotate(Math.PI*.25);
      gleam(0,0,10,'#fffbe0');
    });
  }
  function stone() {
    crag();
    trail();
    at(619,404,1,() => {
      const light = s.bond >= 50 ? '#aaffec' : '#ffe499';
      glow(0,-16,115,'#ffbd5190');
      glow(0,-42,74,'#fff49c77');
      oval(0,-12,69,69,null,'#ffdd8ca6',1.2);
      oval(0,-12,61,61,null,'#ffe8a27a',.9);
      for (let i=0; i<32; i++) {
        const a=i*tau/32, r=i%4 ? 72 : 79;
        line([69*cos(a),-12+69*sin(a),r*cos(a),-12+r*sin(a)],light,1.1);
      }
      if (orbit || s.bond > 60) {
        for (let i=0; i<3; i++) oval(0,-18+i*24,86-i*9,13-i*2,null,'#a4ffdcac',1.4);
      }
      for (let i=0; i<Math.floor(s.craft/20); i++) {
        const a=-Math.PI*.5+(i-2)*.39;
        const x=61*cos(a), y=-12+61*sin(a);
        glow(x,y,10,'#aaffeca6');
        gleam(x,y,4.7,ivory);
      }
      // The fissure and the inset compass share the game's four-point emblem.
      draw('M-34 70 L-26 -45 0 -89 24 -62 35 65 15 78 -4 83Z','#09272e',light,2.7);
      draw('M0 -88 L24 -61 35 64 16 77 17 10 5 -11Z','#1f6464');
      draw('M-26 -45 L0 -88 -8 -29 -26 18Z','#447f70');
      draw('M-26 -45 L-22 49 -6 79 -32 68Z','#123f44');
      draw('M0 -89 L24 -62 12 -46 7 -55 -8 -30Z','#519482');
      draw('M0 -89 L-8 -28 -2 -22 M4 22 L-2 42 5 54 -4 82 M-26 -44 L-12 -20 -21 44 M24 -62 L12 -46 24 11 19 63', null,light,1.6);
      draw('M0 -31 L18 0 0 31 -18 0Z',ink,light,1.7);
      oval(0,0,15,15,null,light,1.35);
      glow(0,0,33,'#f8bc4e80');
      gleam(0,0,16,light);
      oval(0,0,3,3,ivory);
      for (const x of [-14,14]) {
        line([x,35,x,54],gold,1.3);
        oval(x,59,1.7,1.7,light);
      }
      glow(0,-89,26,'#ffdf82bc');
      gleam(0,-89,5,ivory);
    });
  }
  function crossing() {
    if (era===0) {
      draw('M366 431 L401 441 404 437 367 428Z',ink,gold,1);
      line([399,437,399,448,395,449],ink,2);
      return;
    }
    draw('M389 451 Q414 445 456 450 M396 458 Q430 451 471 457',null,'#3b575577',3);
    for (let i=0; i<7; i++) oval(398+i*10,457-2*sin(i*.49),3.6,1.6,'#645943ab');
    if (era>=3 && era<5) {
      draw('M373 423 H470 L465 443 H447 C442 425 400 423 397 446 H380Z','#934e32',ink,2);
      draw('M379 421 H466 M398 445 C399 420 446 421 448 444',null,gold,2);
    } else {
      draw('M368 430 Q415 418 471 430',null,ink,6);
      draw('M368 428 Q415 416 471 428',null,gold,1.8);
      line([392,428,392,448,399,444,399,428],ink,2.4);
      line([441,427,441,442,446,444,446,427],ink,2.4);
      if (era>=5) {
        draw('M378 425 L391 411 407 423 419 407 433 424 448 411 463 425 M389 410 Q420 403 449 410',
          null,orbit ? mint : ink,2.3);
      }
    }
    if (era<5) {
      for (let x=380;x<=460;x+=10) line([x,423,x,416],ink,1.4);
      line([378,417,462,417],ink,1.1);
      person(406,423,.32,ink);
      person(429,423,.29,'#ba4a28');
    }
  }
  function boat(x,y,z,rig) {
    at(x,y,z*unit,() => {
      draw('M-51 -6 Q-25 -1 0 -2 T54 -5 M-37 5 Q-11 7 28 3 M-46 9 H-17 M8 8 H32',null,'#f9ebb1',1.8);
      for(let i=0;i<8;i++) {
        const x=rand(-31,5);
        rect(x,rand(1,17),rand(9,39),rand(.7,2.3),pick(['#194c4699','#f7a94c99']));
      }
      if (rig===0 || rig===1) {
        line([0,-6,0,-66],ink,2.5);
        line([-34,-10,0,-61,32,-10],ink,.85);
        draw('M-3 -57 Q-33 -48 -30 -19 Q-11 -26 -3 -20Z',rig===1 ? '#c7472b' : '#f6d487',ink,1.6);
        draw('M3 -49 Q19 -38 23 -18 L4 -21Z','#f3ab53',ink,1.2);
        draw('M-22 -41 L-4 -46 M-29 -27 L-4 -32',null,rig===1 ? gold : '#bd6239',1.6);
        if (rig===1) pennant(0,-49,21,'#ce3e22');
        else poly([0,-66,-16,-62,0,-58],'#c04d2c');
        person(17,-8,.52,ink);
      } else if (rig===2) {
        person(7,-7,.67,'#b7492c');
        line([10,-21,25,5],ink,1.9);
        line([22,-1,26,6],ink,3.8);
        person(-14,-7,.39,ink);
      } else if (rig===3) {
        rect(-24,-24,42,18,'#d7a458'); rect(-27,-27,48,4,ink);
        rect(-17,-44,8,17,ink); rect(-18,-45,10,3,gold);
        for (let x=-18;x<16;x+=9) rect(x,-21,6,6,ink);
        oval(0,-7,11,11,'#974226',ink,2);
        for(let i=0;i<8;i++) line([0,-7,10*cos(i*tau/8),-7+10*sin(i*tau/8)],gold,1.4);
      } else {
        draw('M-31 -11 L-5 -29 17 -24 27 -11Z',orbit ? '#92daba' : '#f3c585',ink,2);
        draw('M-14 -20 L-3 -26 13 -22 18 -17Z',ink);
        if (orbit) {
          draw('M-28 -11 L-3 -48 14 -56 6 -29Z',dark,mint,1.7);
          line([-16,-25,7,-42],gold,1.7);
          gleam(14,-56,4,ivory);
        }
      }
      draw('M-46 -16 Q-9 -6 21 -10 Q37 -11 43 -19 Q39 -4 23 0 H-27 Q-41 -4 -46 -16Z',ink);
      draw('M-45 -15 Q-8 -3 26 -10 Q37 -12 42 -18',null,gold,2.4);
      line([-31,-5,-16,-3,21,-4],'#cc6433',1.6);
    });
  }
  function riverLife() {
    layer(21);
    crossing();
    boat(701,608,.92,era<4 ? 0 : era===4 ? 1 : era===5 ? 3 : 4);
    boat(508,501,.36,2);
    if (era>=1) boat(528,640,.63,era===4 ? 1 : era>=6 ? 4 : 2);
    if (era===4) {
      boat(591,575,.65,0);
      boat(445,657,.85,1);
    }
    for (let i=0; i<10; i++) {
      const x=rand(444,685);
      gleam(x,rand(578,648),rand(1.7,4.2),'#fbf2bb');
    }
  }
  function needles(x,y,size) {
    c.save(); c.translate(x,y); c.scale(size,size);
    draw('M-65 3 Q-64 -3 -48 -6 Q-55 -13 -32 -12 Q-31 -21 -16 -18 Q-7 -31 10 -24 Q24 -25 28 -15 Q49 -17 46 -9 Q64 -5 68 2 L47 1 36 6 22 3 12 7 -9 5 -19 9 -34 4 -55 7 -51 3Z','#08282b');
    for (let i=0;i<34;i++) {
      const x=rand(-54,55), y=-21*(1-abs(x)/60)+rand(-2,17), z=rand(3,10);
      const color=pick(['#0b3232','#144b40','#144538','#092826','#103932']);
      poly([x-z,y,x-z*.49,y-z*.54,x-z*.66,y-z*.77,x-.5,y-z*.53,
        x,y-z,x+z*.26,y-z*.42,x+z,y-z*.5,x+z*.55,y-z*.12,x+z,y+1],color);
      if (i%2===0) line([x-z*.75,y-z*.6,x-z*.33,y-z*.77,x,y-z*.46],i%6 ? '#377656' : '#db9a4d',1.25);
    }
    c.restore();
  }
  function oldPines() {
    layer(22);
    // The branch silhouette is part of the frame. Only the small needle cuts vary.
    draw('M1031 745 C924 673 1004 585 952 527 Q901 479 927 443 Q944 415 941 374 Q939 354 908 335 L877 304 907 325 930 331 929 304 947 342 Q973 363 961 420 Q935 476 975 505 Q1012 531 1013 583Z','#062228');
    draw('M984 562 Q943 516 905 512 Q865 512 842 480 L804 454 848 473 879 494 902 497 878 465 913 494 947 504Z M949 407 Q920 412 877 391 Q845 389 810 400 L771 386 810 392 850 378 836 358 853 362 861 376 Q914 394 949 391Z M956 398 Q967 348 1010 332 L1002 355 962 386Z', '#08282b');
    draw('M991 676 Q966 634 977 585 Q979 539 936 510 Q904 478 929 444 Q950 405 946 373 M947 373 Q934 345 907 331 M928 405 L875 385 845 386 818 395 M973 548 Q926 509 884 506 L848 480',null,'#b56c39',2.8);
    draw('M988 661 Q972 628 986 591 Q991 557 949 520 M932 501 Q918 479 934 449 M949 431 Q970 391 953 362',null,'#24534c',3.3);
    for (const [x,y,z] of [[1004,288,1.14],[921,294,.9],[868,312,1.08],[942,337,.86],
      [1000,347,.7],[810,363,.82],[765,386,.74],[839,383,.92],[900,390,.58],
      [998,421,1.25],[843,454,.86],[800,468,.65],[875,480,.66],[921,510,.58]]) needles(x,y,z);
    draw('M-15 498 Q10 448 22 410 C47 359 -19 350 9 295 L43 248 24 299 Q15 318 39 338 L83 308 107 280 97 310 133 301 94 322 48 349 Q72 403 25 450 L9 508Z',ink);
    draw('M-4 463 Q51 399 32 358 Q-5 321 16 293 M37 340 L65 332 99 311',null,'#af6637',2);
    for (const [x,y,z] of [[24,225,1.01],[75,253,1.02],[14,267,.85],[117,292,.79],[66,306,.83],[8,335,.74]]) needles(x,y,z);
  }
  function reeds(x,y,height,count) {
    for (let i=0;i<count;i++) {
      const a=rand(-height*.36,height*.36), b=rand(.3,1.12)*height;
      const base=x+rand(-height*.26,height*.26), tip=base+a;
      const color=pick(['#b7793d','#cb984a','#d7ad5a','#619068','#36745c']);
      const p=new Path2D();
      p.moveTo(base,y); p.quadraticCurveTo(base+a*.17,y-b*.65,tip,y-b);
      draw(p,null,color,rand(.65,1.65));
      poly([base,y,base+a*.08-5,y-b*.42,base+a*.2-12,y-b*.63,base+a*.08,y-b*.43],color);
      const r=rand(3,7), dx=r*a/b;
      if (i%3) poly([tip,y-b+r,tip+dx-2,y-b-r*.4,tip+dx*3,y-b-r*1.9,
        tip+dx+2,y-b-r*.4],i%4 ? color : gold);
    }
  }
  function foreground() {
    layer(24);
    draw('M-10 549 L65 591 158 600 186 611 225 607 243 627 306 643 344 662 367 663 409 692 441 697 451 712 475 730 468 743 536 764 594 808 H-10Z M1010 532 L907 539 874 580 831 591 806 627 750 644 687 682 669 706 627 739 597 770 583 810 H1010Z', '#153f3d');
    forest([-12,592,72,616,110,608,145,630,194,638,223,654],67,[ink,'#0e423a','#175245'],'#598458');
    forest([675,725,729,680,796,663,871,613,937,567,1011,550],88,[dark,'#0d403d','#185441'],'#408268');
    oldPines();
    draw('M-7 591 L128 610 155 635 213 633 276 660 330 665 374 677 412 687 448 697 438 709 464 715 441 731 470 753 568 792 584 806 H-7Z M1010 575 L901 633 803 650 766 683 702 693 659 732 632 780 597 810 H1010Z','#061f25');
    draw('M196 634 L262 648 289 642 315 656 374 665 420 689 454 699 440 709 407 693 380 688 343 685 302 674 282 658Z M697 695 L769 671 801 648 837 642 811 663 758 693 747 717 731 723 744 699Z','#346252');
    draw('M286 642 L316 656 371 665 416 687 457 699 437 701 380 681 365 672 323 663Z M709 692 L753 676 785 659 831 643 792 665 747 685Z','#c58344');
    draw('M337 690 L402 699 429 716 383 705 409 726 363 704Z M438 727 L468 713 449 732 470 747 444 739Z M808 686 L844 661 854 665 830 684 835 699 784 719Z', '#19423b');
    for (const [x,y,z,n] of [[107,649,65,21],[239,672,43,16],[278,671,61,17],[324,670,34,11],
      [735,702,49,21],[790,704,71,26],[897,687,103,23],[998,625,94,15],[682,775,42,19]]) reeds(x,y,z,n);
    person(355,675,1.53*unit,'#8a4128',true);
    person(387,684,.97*unit,'#b97133');
    if (s.kin>35) person(411,694,1.54*unit,'#134247',true);
  }

  function paper() {
    // Print grain on a small repeating tile, without a readback of the scene.
    layer(25);
    const edge=c.createRadialGradient(481,379,316,488,392,668);
    edge.addColorStop(0,'#03192100'); edge.addColorStop(1,'#03192169');
    rect(0,0,1000,800,edge);
    const doc=c.canvas.ownerDocument;
    if (!doc) return;
    const tile=doc.createElement('canvas'), n=173;
    tile.width=tile.height=n;
    const brush=tile.getContext('2d'), fibers=brush.createImageData(n,n);
    for (let i=0; i<fibers.data.length; i+=4) {
      const pale=rand()<.48;
      fibers.data[i]=pale?255:12;
      fibers.data[i+1]=pale?223:27;
      fibers.data[i+2]=pale?151:31;
      fibers.data[i+3]=floor(rand(0,28));
    }
    brush.putImageData(fibers,0,0);
    const print=c.createPattern(tile,'repeat');
    if (print) {
      c.save(); c.scale(1/aspect,1); rect(0,0,1000*aspect,800,print); c.restore();
    }
  }

  c.save();
  c.scale(w / 1000, h / 800);
  c.lineJoin = 'round'; c.lineCap = 'round';
  sky();
  ranges();
  water();
  banks();
  settlement();
  stone();
  riverLife();
  foreground();
  paper();
  c.restore();
  return [{x:.619, y:.505, id:'star'}, {x:.307, y:.69, id:'hearth'}, {x:.702, y:.746, id:'river'}];
};

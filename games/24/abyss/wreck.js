'use strict';
window.AbyssWreck = (() => {
  const tau = 2 * Math.PI, heel = -.067;
  const ink = '#061722', bronze = '#956543', gilt = '#dbad69', frost = '#8ed5c4';
  const zero = -2.86, sweep = 2.58;
  const sheer = 'M-387 -57 Q-244 -88 -94 -79 L111 -82 Q290 -54 463 -113';
  const shell = sheer + ' Q426 -77 413 -10 C389 104 274 137 124 157 L-179 175 Q-308 156 -351 83 L-367 46 -349 37 -379 14 -365 9 -389 -9 -372 -23Z';
  const dome = 'M-59 -129 C-54 -253 133 -255 152 -129Z';
  const barrel = 'M1 -10 L132 -19 141 -24 171 -24 171 24 141 24 132 19 1 10Z';
  let plate, wasOpen, openedAt;

  function path(c, d, fill, edge, width = 1) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(p); }
    return p;
  }
  function arc(c, x, y, r, color, width, a = 0, b = tau) {
    c.beginPath(); c.arc(x, y, r, a, b);
    c.strokeStyle = color; c.lineWidth = width; c.stroke();
  }
  function dot(c, x, y, r, color) {
    c.beginPath(); c.arc(x, y, r, 0, tau);
    c.fillStyle = color; c.fill();
  }
  function stud(c, x, y, r = 2.3) {
    dot(c, x, y + .8, r + .7, '#04141dc9');
    dot(c, x, y, r, '#806145');
    dot(c, x - r * .27, y - r * .36, r * .57, '#e1c689');
  }
  function pipe(c, d, w) {
    path(c, d, null, ink, w + 4);
    path(c, d, null, '#634634', w);
    path(c, d, null, '#ae8251', w * .55);
    c.save(); c.translate(0, -w * .22);
    path(c, d, null, '#ebcc8d', w * .13);
    c.restore();
  }

  function spars(c) {
    // Slack standing rigging, a snapped yard and the remains of a rope ladder.
    const stays = 'M-383 -55 Q-285 -105 -252 -246 Q-226 -159 -85 -120 M-271 -77 Q-244 -149 -252 -246 Q-199 -146 -33 -107 M-207 -72 Q-225 -138 -249 -224 M-249 -225 Q-167 -149 -35 -157 M132 -128 Q224 -57 302 -165 Q342 -93 437 -105 M301 -162 Q305 -115 363 -83';
    path(c, stays, null, '#09212b', 3.4);
    path(c, stays, null, '#628079', 1.15);
    path(c, 'M-209 -68 L-256 -250 -249 -262 -242 -217 -233 -209 -190 -68Z', '#273c3e', ink, 3);
    path(c, 'M-251 -241 L-201 -69 M-305 -186 L-173 -211 M-287 -149 L-151 -171 M275 -64 L305 -169 M274 -144 L340 -132', null, ink, 8);
    path(c, 'M-251 -241 L-201 -69 M-305 -188 L-173 -213 M-287 -151 L-151 -173 M275 -66 L305 -171 M274 -146 L340 -134', null, '#947554', 3);
    path(c, 'M-248 -232 Q-268 -217 -321 -229 L-293 -216 -303 -209 Q-270 -205 -245 -220Z', '#34706c', '#56877a');
    path(c, 'M-306 -187 Q-298 -129 -341 -70 M-285 -190 Q-270 -133 -316 -73 M-170 -210 C-153 -177 -177 -161 -150 -136 M338 -133 Q340 -114 331 -106', null, '#456363', 2);
    for (let i = 0; i < 10; i++) {
      const x = -305 + 1.5 * i - .54 * i * i, y = -180 + i * 11;
      if (i !== 6) path(c, 'M' + x + ' ' + y + 'l23 -3', null, '#536c65', 1.6);
    }
    for (const [x,y] of [[-250,-242],[-302,-186],[-174,-211],[-153,-171],[302,-162],[338,-133]]) {
      dot(c,x,y,5.4,ink); arc(c,x,y,4.2,bronze,2); dot(c,x-1,y-2,1.3,gilt);
    }
    // A bronze screw tilted out of its bearings, seen through the torn stern.
    c.save(); c.translate(-411,45); c.rotate(-.16); c.scale(.68,1);
    arc(c,0,0,73,'#193b41',7,-2.8,1.99);
    arc(c,0,0,75,'#639788',2,-2.58,.2);
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      path(c,'M-8 0 Q-44 -52 -7 -66 Q23 -72 22 -55 Q-2 -34 9 -6Z','#4a5143',ink,3);
      path(c,'M-8 -8 Q-31 -57 -5 -64 L12 -63 Q-16 -46 -8 -8','#a38454');
      path(c,'M-9 -63 Q8 -70 19 -60',null,frost,2);
    }
    c.restore();
    pipe(c,'M-417 44 L-299 47',20);
    dot(c,-411,44,14,ink); stud(c,-412,43,9);
  }

  function observatory(c) {
    const {grad, polygon, ellipse} = window.Seascape;
    const brass = grad(c,-81,-133,-81,-73,['#e1ba76','#71543b','#303d3b','#172f36']);
    path(c,'M-107 -73 L-88 -122 -53 -137 149 -135 179 -122 200 -69Z',brass,ink,5);
    for (let i=0; i<10; i++) {
      const x = -81 + 26 * i, d = (i-4.5)*1.6;
      polygon(c,[[x,-117],[x+19,-117],[x+d+20,-91],[x+d,-91]],i===7 ? ink : '#123845','#a78050',2);
      polygon(c,[[x+2,-115],[x+16,-115],[x+d+1,-99]],'#508e89');
    }
    path(c,'M-88 -125 L176 -125 M-85 -86 L187 -86',null,'#c79855',3);
    path(c,'M-3 -207 L-3 -231 9 -233 19 -211Z','#776043',ink,3);
    pipe(c,'M2 -228 L-6 -254',4);
    dot(c,-6,-254,4,gilt);
    const glass = path(c,dome,grad(c,22,-222,55,-128,['#548f8c','#216069','#10354a','#081d30']),ink,8);
    c.save(); c.clip(glass);
    path(c,'M-58 -134 L-8 -235 19 -230 -36 -130Z M-24 -132 L23 -231 33 -230 -13 -130Z','#a6f2d121');
    path(c,'M-37 -159 L-5 -181 14 -174 48 -199 68 -177 92 -190 121 -166 M14 -174 L6 -150 32 -144 68 -177',null,'#a9d7bd77',1.25);
    for (const [x,y] of [[-37,-159],[-5,-181],[14,-174],[48,-199],[68,-177],[6,-150],[32,-144],[92,-190],[121,-166]]) {
      dot(c,x,y,2,'#faeabb');
    }
    path(c,'M-58 -165 Q47 -143 152 -165 M-42 -193 Q45 -176 133 -193',null,'#263f42',5);
    path(c,'M-58 -167 Q47 -145 152 -167 M-42 -195 Q45 -178 133 -195',null,'#bda474',1.8);
    for (let i=-2; i<=2; i++) {
      const rib = 'M45 -225 Q' + (45+i*36) + ' -206 ' + (45+i*38) + ' -127';
      path(c,rib,null,ink,7); path(c,rib,null,'#ac8655',3);
    }
    path(c,'M-40 -130 L-23 -153 -14 -148 -1 -168 -8 -143 3 -131 M72 -128 L89 -151 96 -137 125 -161 119 -127',ink);
    c.restore();
    path(c,dome,null,'#b99866',3.5);
    path(c,'M-59 -136 C-55 -201 10 -239 80 -217',null,frost,2);
    pipe(c,'M-70 -131 L162 -131',10);
    for (let x=-63;x<160;x+=16) stud(c,x,-130,1.6);

    // Refractor, drawtube collars and an oxidised objective.
    c.save(); c.translate(75,-166); c.rotate(-.36);
    dot(c,0,0,29,ink); arc(c,0,0,23,bronze,7);
    path(c,barrel,grad(c,0,-23,0,24,['#5a553f','#dbb16b','#a97740','#705038','#243d40','#436160']),ink,4);
    path(c,'M7 -6 L125 -16 123 -9 21 0Z','#f1cd833d');
    for (const [x,r] of [[23,14],[46,16],[109,20],[135,23],[150,26],[167,27]]) {
      ellipse(c,x,0,r*.31,r,ink);
      ellipse(c,x+2,0,r*.28,r-1,grad(c,0,-r,0,r,[frost,bronze,'#47342b','#927147']));
      ellipse(c,x+5,0,r*.19,r-3,'#554a37');
    }
    ellipse(c,171,0,10,26,ink);
    ellipse(c,172,-1,7,22,grad(c,168,-19,176,19,['#8edbd1','#246875','#132c3b']));
    ellipse(c,171,-10,2.4,8,'#cff8da',.14);
    stud(c,0,0,14);
    c.restore();
  }

  function hull(c, random) {
    const {grad, polygon, ellipse} = window.Seascape;
    // Raised poop deck, bent rails and the forward breakwater.
    path(c,'M-347 -53 L-334 -91 -291 -94 -272 -83 -245 -83 -221 -61Z M207 -61 L239 -83 330 -85 360 -74Z','#395252',ink,4);
    path(c,'M-339 -92 L-291 -96 -264 -83 M222 -75 L246 -86 334 -87',null,'#ab9a69',4);
    path(c,'M-380 -56 L-383 -79 -338 -82 M-288 -87 L-292 -115 -182 -101 -142 -114 -115 -100 M199 -72 L200 -103 271 -104 M321 -82 L322 -104 380 -110 412 -130 427 -108 M361 -91 L360 -108 M386 -93 L384 -112 M-263 -83 L-266 -111 M-235 -75 L-238 -108 M-207 -72 L-209 -105 M-151 -73 L-154 -110 M232 -78 L231 -104 M265 -79 L265 -104',null,'#45615b',3);
    const side = path(c,shell,grad(c,0,-97,0,171,['#877854','#a17243','#674c39','#254348','#102c39','#071522']),ink,7);
    c.save(); c.clip(side);
    path(c,'M-397 -18 Q-84 -62 172 -42 Q338 -36 458 -90 L413 -24 Q151 13 -372 29Z','#13323e');
    path(c,'M-375 92 Q69 132 410 27 L409 169 -333 209Z','#071b29a6');
    // Overlapping rolled plates. A few rows remain visible above the silt.
    for (let i=-6; i<=6; i++) {
      const x=i*69, rake=i*-5;
      polygon(c,[[x,-101],[x+66,-101],[x+rake+48,148],[x+rake,148]],i%2 ? '#f5bc6310' : '#032d3d22');
      polygon(c,[[x,-101],[x+rake,147],[x+rake+51,80]],'#02162629');
      polygon(c,[[x,-101],[x+rake,147]],null,'#071c28ab',3);
      for (let j=0;j<14;j++) stud(c,x+5+rake*j/14,-88+j*17,1.55);
    }
    for (let i=0; i<310; i++) {
      const x=random()*858-394, y=random()*217-89, w=2+random()**3*29, h=random()*14;
      polygon(c,[[x,y],[x+w,y-2],[x+w*.48,y+h],[x+2,y+h*.34]],['#1b756e53','#54a99b46','#091c273d','#f1c18221'][i%4]);
    }
    for (const d of ['M-383 -17 Q-181 -51 134 -42 Q344 -34 443 -84','M-376 27 Q-100 1 153 3 Q353 2 425 -40','M-355 91 Q88 122 417 23']) pipe(c,d,5);
    for (const [x,y,r] of [[-320,1,11],[-276,-5,13],[-227,-9,14],[-175,-13,15],[151,-19,15],[205,-19,14],[257,-22,14],[306,-28,13],[351,-39,12]]) {
      dot(c,x,y+2,r+6,ink); arc(c,x,y,r+2,'#93734a',4);
      arc(c,x,y,r+3,'#ebc982',2,3.54,5.6);
      if (x!==-276 && x!==205) {
        dot(c,x,y,r-2,grad(c,x,y-r,x,y+r,['#367278','#0b2835','#04141f']));
        ellipse(c,x-r*.29,y-r*.39,r*.42,1.6,'#a8e1c7',-.45);
      }
    }
    path(c,'M-293 37 L-256 46 -231 31 -236 45 -192 34 -207 55 -179 67 -203 69 -191 92 -222 84 -236 98 -256 78 -292 85 -278 69 -307 54Z',ink,'#847558',3);
    path(c,'M-269 39 L-258 71 -264 87 M-221 34 L-229 63 -214 90 M-293 53 L-271 57 M-248 63 L-207 63',null,'#314b4a',6);
    pipe(c,'M-376 -39 L-319 -46 Q-196 -64 -148 -56 Q-125 -55 -110 -40',8);
    pipe(c,'M87 52 L164 49 Q185 48 195 30 Q204 13 228 13 L288 10',9);
    pipe(c,'M85 70 L164 67 Q196 67 210 42 Q216 29 233 29 L286 26',6);
    for (let x=235;x<=281;x+=18) path(c,'M'+x+' 4l2 29',null,'#534335',4);
    path(c,'M291 13 Q391 -13 440 -86 Q397 -8 375 11 L389 9 Q365 34 306 49 L337 27 276 46Z','#ba9155','#463e32',2);
    path(c,'M302 14 Q368 -2 422 -66 M288 40 L355 15 330 35',null,'#e5bf7d',2);
    path(c,'M-360 5 L-322 40 -333 41 -310 72 -330 62 -317 123 M321 -87 L327 -58 311 -38 318 -8 303 21',null,'#0b2029',3);
    c.restore();
    pipe(c,sheer,10);
    path(c,'M-381 -62 Q-280 -87 -175 -83 M116 -87 Q289 -61 462 -119',null,'#91c4aa',2.5);
    path(c,'M377 -84 Q437 -111 467 -115 L451 -96 Q399 -50 398 -9 Q400 -55 421 -79 L365 -65Z','#997245',ink,3);
    path(c,'M390 -90 L467 -116 446 -98',null,'#ffdb8d',3);
    // Eight-point sighting star cast into the stem.
    c.save(); c.translate(390,-68); c.rotate(-.32);
    for (let i=0; i<8; i++) {
      c.rotate(tau/8);
      polygon(c,[[-5,0],[0,i%2 ? -27 : -16],[5,0]],i%2 ? '#bb935b' : '#527573',ink,1.2);
    }
    dot(c,0,0,10,ink); arc(c,0,0,9,gilt,2); dot(c,0,0,4,frost);
    c.restore();
  }

  function seabed(c, random) {
    const {grad,polygon,ellipse} = window.Seascape;
    const drift = [[-493,182],[-440,134],[-386,121],[-341,82],[-315,103],[-286,108],[-214,136],[-169,110],[-127,106],[-60,143],[39,129],[129,114],[193,95],[224,107],[271,82],[311,86],[370,52],[397,73],[437,91],[481,161]];
    polygon(c,drift.concat([[415,226],[-438,226]]),grad(c,0,84,0,226,['#21424a','#102c39','#061a28ee','#061a2800']));
    for (let i=1;i<drift.length;i++) {
      const [x,y]=drift[i-1], [u,v]=drift[i];
      polygon(c,[[x,y],[u,v],[x+15,y+42]],i%2 ? '#44706e55':'#010e1b58');
      polygon(c,[[x,y],[u,v],[u-12,v+6]],'#6498876b');
      for (let j=0;j<9;j++) {
        const f=random(), a=x+(u-x)*f, b=y+(v-y)*f+random()**3*47;
        ellipse(c,a,b,1+random()*5,1+random()*2,j%2 ? '#61988977':'#0a1b29aa',-.2);
      }
    }
    // Pale branching hydroids and mineral runs along exposed edges.
    function branch(x,y,len,a,n) {
      const u=x+Math.sin(a)*len, v=y-Math.cos(a)*len;
      polygon(c,[[x,y],[u,v]],null,n ? '#407c76':'#6aa693',n*1.25+1);
      if (!n) { dot(c,u,v,1.5+random(),random()>.7 ? '#cee6bf':'#93c4a4'); return; }
      branch(u,v,len*.74,a+random()*.72+.04,n-1);
      branch(u,v,len*.68,a-random()*.83-.07,n-1);
    }
    for (const [x,y,h] of [[-349,95,21],[-331,-91,9],[-160,119,15],[315,92,17],[361,67,23],[228,-84,10],[118,-131,6],[-292,-18,6]]) {
      for (let j=-1;j<=1;j++) branch(x+j*5,y,h*(.7+random()*.5),j*.56,3);
    }
    for (const [x,y,w] of [[-350,-63,69],[-230,-77,73],[-65,-136,48],[116,-136,35],[201,-72,71],[312,-80,49],[-305,29,60],[200,68,31]]) {
      for (let i=0;i<27;i++) {
        const a=x+random()*w,b=y+random()*6;
        polygon(c,[[a-4,b],[a+5,b-3],[a+1,b+3+random()**3*24]],'#43827691');
        ellipse(c,a,b-1,2+random()*5,1+random()*2,i%3 ? '#609d8c':'#a2c9a9',-.28);
      }
    }
  }

  function housing(c) {
    const {grad,polygon} = window.Seascape;
    const rim = grad(c,-47,-99,50,112,['#d5af6b','#86643f','#4b493c','#987246','#332e2b']);
    dot(c,0,6,118,'#04101ac9');
    c.save();
    for (let i=0;i<8;i++) {
      c.rotate(tau/8);
      polygon(c,[[87,-25],[117,-18],[133,-7],[133,7],[117,18],[87,25]],rim,ink,4);
      polygon(c,[[100,-20],[117,-16],[130,-6],[114,-11]],'#e4bd7c');
      stud(c,119,0,5);
    }
    c.restore();
    dot(c,0,0,114,ink); arc(c,0,0,106,rim,11);
    arc(c,0,0,111,'#efd59a',2,3.34,5.45);
    arc(c,0,0,97,'#2d4d4c',5);
    arc(c,0,0,88,rim,12);
    arc(c,0,0,93,'#c4975a',2); arc(c,0,0,82,'#e6bb72',2);
    arc(c,0,0,77,'#365754',3);
    for (let i=0;i<32;i++) {
      const a=i*tau/32;
      stud(c,88*Math.cos(a),88*Math.sin(a),i%4 ? 1.8 : 3.7);
      if (i<=17 || i>=31) stud(c,106*Math.cos(a),106*Math.sin(a),2.7);
    }
    arc(c,0,0,105,ink,14,zero-.02,zero+sweep+.02);
    for (let i=0;i<=24;i++) {
      const a=zero+sweep*i/24;
      arc(c,0,0,105,'#987850',i%4 ? 6 : 11,a-.013,a+.013);
    }
    for (const sign of [-1,1]) {
      c.save(); c.scale(sign,1);
      for (let i=0;i<3;i++) arc(c,0,0,96,ink,10,.16+i*.18,.29+i*.18);
      c.restore();
    }
  }

  // Rasterise the weathering and rigging once. The moving parts share the
  // same local origin, so the lens stays centred under any camera transform.
  function illustration() {
    const canvas = document.createElement('canvas');
    canvas.width=1536; canvas.height=900;
    const c=canvas.getContext('2d'), random=window.Seascape.random(7229);
    c.scale(1.5,1.5); c.translate(512,300);
    c.lineJoin='round'; c.lineCap='round';
    spars(c); observatory(c); hull(c,random); seabed(c,random); housing(c);
    return canvas;
  }

  function iris(c, amount, color, t) {
    const {grad,glow,polygon} = window.Seascape;
    const radius=75, inner=amount*radius, step=tau/9;
    if (amount>0) {
      c.save(); c.beginPath(); c.arc(0,0,radius,0,tau); c.clip();
      dot(c,0,0,radius,'#020c1a');
      glow(c,-10,34,94,'#1dbec1',.58);
      for (let i=0;i<5;i++) {
        const r=72-i*12;
        arc(c,-i*2,4*i,r,'#61cbb448',3,.34,3.27);
        arc(c,-i*2,4*i,r-3,'#092334',4,3.15,5.9);
      }
      polygon(c,[[-33,-78],[5,-77],[48,79],[31,79]],'#7dffe816');
      polygon(c,[[11,-77],[20,-77],[58,79],[54,79]],'#7dffe820');
      for (let i=0;i<15;i++) {
        const k=(i*.373+t*.105)%1;
        dot(c,Math.sin(i*42+k*3)*52,69-k*143,1+i%3*.45,'#bcffe094');
      }
      c.restore();
    }
    if (amount>=1) return;
    // Both sides of each vane follow the same quadratic, one tooth apart.
    // The true inner arc recedes as the wheel turns, uncovering the shaft.
    const bend=(radius-inner)*.39, mid=(radius+inner)*.5;
    const blade = new Path2D();
    blade.moveTo(inner,0);
    blade.quadraticCurveTo(mid,-bend,radius,0);
    blade.arc(0,0,radius,0,step);
    blade.quadraticCurveTo(mid*Math.cos(step)+bend*Math.sin(step),
      mid*Math.sin(step)-bend*Math.cos(step),inner*Math.cos(step),inner*Math.sin(step));
    if (inner>0) blade.arc(0,0,inner,step,0,true);
    blade.closePath();
    c.save(); c.rotate(.18+amount*1.18);
    const steel=grad(c,9,-18,48,42,['#18323c','#556359','#354944','#806347','#1e3338']);
    for (let i=0;i<9;i++) {
      c.rotate(step); c.fillStyle=steel; c.fill(blade);
      c.strokeStyle=ink; c.lineWidth=2; c.stroke(blade);
      c.beginPath(); c.moveTo(inner,1); c.quadraticCurveTo(mid,2-bend,radius-1,2);
      c.strokeStyle='#e7c48993'; c.lineWidth=1.35; c.stroke();
    }
    c.restore();
    if (inner>1) arc(c,0,0,inner,color,1.6);
    if (amount<.2) {
      c.save(); c.scale(1-amount*5,1-amount*5);
      dot(c,0,0,24,ink); arc(c,0,0,21,bronze,4); arc(c,0,0,17,color,1.6);
      glow(c,0,0,37,color,.36);
      polygon(c,[[0,-15],[4,-4],[12,0],[4,4],[0,15],[-4,4],[-12,0],[-4,-4]],color);
      dot(c,0,0,3.1,'#fffad3'); c.restore();
    }
  }

  function draw(c,{x,y,t=0,still=false,signal=0,pressure=0,band=1/12,aligned=false,open=false}) {
    const {glow,polygon} = window.Seascape;
    if (!plate) plate=illustration();
    // A restored open vault starts fully open. Only a live release vents gas.
    if (!open || still || (openedAt!==undefined && t<openedAt)) openedAt=undefined;
    else if (wasOpen===false) openedAt=t;
    wasOpen=open;
    const age=openedAt===undefined ? 2 : t-openedAt;
    const u=open ? Math.min(1,Math.max(0,(age-.12)/1.08)) : 0;
    const amount=u*u*(3-2*u), clock=still ? 0 : t;
    const lit=aligned || open, color=lit ? '#80ffda' : '#ffba57';
    const pulse=.5+.5*Math.sin(clock*2.7);
    const echo=Math.max(0,Math.min(1,signal));
    c.save(); c.translate(x,y); c.rotate(heel);
    c.lineCap='round'; c.lineJoin='round'; c.setLineDash([]);
    c.drawImage(plate,-512,-300,1024,600);
    // Ribbon weed rooted in the sediment bends with the current.
    for (const [ax,ay,h] of [[-386,135,62],[-181,133,44],[280,98,63],[401,92,76]]) {
      for (let i=-2;i<=2;i++) {
        const height=h*(.72+.26*Math.cos(i*4+ax));
        const tip=ax+i*height*.22+height*.15*Math.sin(clock*.84+ax+i*.52);
        c.beginPath(); c.moveTo(ax+i*4,ay);
        c.bezierCurveTo(ax+i*6-8,ay-height*.43,tip+10,ay-height*.7,tip,ay-height);
        c.quadraticCurveTo(tip+14,ay-height*.53,ax+i*4+5,ay);
        c.fillStyle=i%2 ? '#28605eda' : '#153d48ed'; c.fill();
      }
    }
    if (echo>0) {
      c.save(); c.globalAlpha*=echo*.76;
      path(c,shell,null,'#8edac6',2);
      path(c,dome,null,'#c1ffec',2);
      c.save(); c.translate(75,-166); c.rotate(-.36);
      path(c,barrel,null,'#b5ffdf',2);
      glow(c,171,0,66,'#73ffe3',.54); c.restore();
      arc(c,0,0,113,'#bbffed',3); c.restore();
    }
    iris(c,amount,color,clock);
    const reading=open ? 1 : Math.max(0,Math.min(1,pressure));
    const a=zero+sweep*reading;
    if (!open) {
      const centre=zero+sweep*.5;
      arc(c,0,0,105,'#ffcd7959',14,centre-sweep*band,centre+sweep*band);
      for(const sign of [-1,1]){
        const edge=centre+sign*sweep*band;
        arc(c,0,0,105,'#ffdf95',17,edge-.012,edge+.012);
      }
    }
    if (reading>0) arc(c,0,0,105,color,3.5,zero,a);
    c.save(); c.rotate(a);
    polygon(c,[[95,0],[106,-6],[116,0],[106,6]],color,ink,1.6);
    glow(c,106,0,28,color,.5); c.restore();
    for (const sign of [-1,1]) {
      c.save(); c.scale(sign,1);
      for (let i=0;i<3;i++) {
        arc(c,0,0,96,lit || i===0 ? color : '#84613c',5,.18+i*.18,.27+i*.18);
      }
      glow(c,89,37,48,color,(lit ? .32 : .12)+pulse*.07+echo*.24);
      c.restore();
    }
    glow(c,0,0,146,color,.04+echo*.26+(lit ? .12 : .035)*pulse);
    if (open && age<1.85) {
      c.save(); c.globalAlpha*=Math.sin(Math.PI*age/1.85);
      arc(c,0,0,77+age*61,'#acffeb9e',2.5);
      glow(c,0,0,178,'#85ffea',.36);
      for (let i=0;i<28;i++) {
        const f=(age-(i%7)*.075)/1.32;
        if (f<0 || f>1) continue;
        const bx=Math.sin(i*71)*67+Math.sin(i+f*7)*12;
        const by=Math.cos(i*71)*52-f*(114+i%5*21);
        const r=(1-f)*(.8+i%6);
        arc(c,bx,by,r,'#9bffdfbd',1.2);
        dot(c,bx-r*.34,by-r*.45,r*.34,'#e9fff0');
      }
      c.restore();
    }
    c.restore();
  }
  return {draw};
})();

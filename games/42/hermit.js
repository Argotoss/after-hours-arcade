(function () {
  'use strict';
  const ink = '#582433', red = '#a33931', cream = '#fff1be';
  const tau = Math.PI * 2;
  const paths = new Map();
  let whorl;

  function shellWhorl() {
    if (whorl) return whorl;
    whorl = new Path2D();
    for (let i=0;i<=230;i++) {
      const a = i*.061;
      const r = 5 + 192*(1-Math.pow(1-i/230,1.58));
      const x = r*Math.cos(a), y = .84*r*Math.sin(a);
      if (i) whorl.lineTo(x,y); else whorl.moveTo(x,y);
    }
    return whorl;
  }

  window.paintHermit = function (ctx, t, mood) {
    const happy = mood === 'happy', sad = mood === 'sad', walking = mood === 'walk';
    const beat = t * (walking ? 10 : happy ? 7 : 2.6);
    const bob = Math.sin(beat);
    const lift = happy ? 4*bob*bob : walking ? 3*bob*bob : 1 + bob;
    const c = ctx;
    c.save();
    c.lineJoin = c.lineCap = 'round';
    function paint(p, fill, width = 0, stroke = ink) {
      if (fill) { c.fillStyle = fill; c.fill(p); }
      if (width) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
    }
    function shape(d, fill, width, stroke) {
      if (!paths.has(d)) paths.set(d, new Path2D(d));
      paint(paths.get(d), fill, width, stroke);
    }
    function oval(x,y,rx,ry,fill,width,stroke,angle = 0) {
      const p = new Path2D();
      p.ellipse(x,y,rx,ry,angle,0,tau);
      paint(p,fill,width,stroke);
    }
    function shade(y,h,a,b,d) {
      const g = c.createLinearGradient(0,y,0,y+h);
      g.addColorStop(0,a); g.addColorStop(.55,b); g.addColorStop(1,d);
      return g;
    }
    function spots(points, color) {
      for (const [x,y,r] of points) oval(x,y,r,r*.86,color);
    }
    function glint(x,y,r) {
      c.save();
      c.translate(x,y);
      c.scale(r,r);
      shape('M0 -1 Q.1 -.13 .9 0 Q.1 .13 0 1 Q-.1 .13 -.9 0 Q-.1 -.13 0 -1Z','#fffdf0');
      c.restore();
    }

    // Three articulated pairs, each following its neighbour through a step.
    for (const side of [-1,1]) {
      c.save();
      c.scale(side,1);
      for (let i=0;i<3;i++) {
        const phase = beat + i*2.1 + (side < 0 ? Math.PI : 0);
        const stride = walking ? Math.sin(phase) : .15*Math.sin(phase);
        const step = walking ? Math.max(0,Math.cos(phase)) : 0;
        c.save();
        c.translate(117-i*18,83+i*32-8*step);
        c.rotate(.08+i*.24 + stride*.095);
        c.scale(1-i*.09,1);
        shape('M-8 -17 Q39 -47 78 -22 Q93 -13 86 8 Q81 21 55 15 L3 22Z',
          shade(-30,48,'#ffb051','#ef6332','#bd3730'),5);
        c.translate(69,-5);
        c.rotate(-stride*.26-.11*step);
        shape('M-10 4 C-11 -22 14 -25 28 -12 C51 7 55 42 46 58 Q42 65 34 54 C26 37 10 29 -5 22Z',
          shade(-20,75,'#ffad4e','#f36b33','#d43f30'),5);
        shape('M-7 1 Q-2 17 14 20 Q38 29 44 55 Q28 31 -4 20Z','#bc382b');
        shape('M-3 -5 Q9 -20 24 -7',null,5,'#ffcf76');
        shape('M17 29 Q29 18 42 18 M26 37 Q36 29 46 29',null,4,'#ffac53');
        spots([[26,0,2.4],[32,5,1.4],[22,6,1.5]],cream);
        c.restore();
      }
      c.restore();
    }

    c.save();
    c.translate(0,-lift);
    // Glazed spiral with tapering bands on the outer whorl.
    oval(0,0,211,179,shade(-178,355,'#fff6ca','#ffdb95','#bd6945'),6);
    oval(0,0,206,174,null,3,'#fff2c0');
    c.save();
    c.scale(204,172);
    for (let i=0;i<27;i++) {
      c.rotate(tau/27);
      shape('M.993 -.101 Q.80 -.11 .53 .12 Q.81 -.01 .993 .045 Q1 -.04 .993 -.101Z',
        i%3 === 0 ? '#a64c38' : '#c56842');
      shape('M.992 -.085 Q.89 -.083 .77 -.026 Q.86 -.053 .996 -.038Z','#ec9b60');
      shape('M.983 .06 Q.9 .054 .80 .083 Q.91 .072 .983 .09Z','#fff0bc');
      spots([[.927,-.039,.012],[.902,-.015,.006],[.965,-.015,.007]],'#fbc382');
      spots([[.934,.095,.008],[.954,.10,.005]],'#b9653e');
    }
    c.restore();
    oval(0,0,199,167,null,3,'#823b32');
    oval(0,0,193,161,null,4,'#ffe9b0');
    const spiral = shellWhorl();
    paint(spiral,null,17,'#873a31');
    paint(spiral,null,12,'#dc7949');
    paint(spiral,null,7,'#ffcb83');
    c.translate(-1.3,-1.7);
    paint(spiral,null,3,'#fff1c1');
    shape('M-184 -69 Q-170 -98 -132 -124 M-118 -134 Q-105 -142 -95 -146',null,4,'#fff6d3');
    c.restore();

    // The larger claw leads. The little finger trails its wrist by a beat.
    for (const side of [-1,1]) {
      c.save(); c.scale(side,1);
      const swing = Math.sin(beat + side*1.1);
      c.translate(198,74 + (sad ? 20+swing*2 : happy ? -23+swing*10 : swing*5));
      shape('M-90 37 Q-48 54 -27 13 C-15 -4 16 1 16 30 Q12 76 -71 84Z',
        shade(10,65,'#fb913a','#e5552f','#9d302e'),5);
      shape('M-43 42 Q-25 46 -20 66 M-35 36 Q-15 41 -10 59',null,4,'#ffad53');
      oval(-9,33,23,14,'#dc462a',4,ink,-.22);
      shape('M-24 34 Q-12 26 6 29',null,4,'#ffae53');
      const size = side < 0 ? 1.02 : .94;
      c.scale(size,size);
      c.rotate((sad ? .28 : -.08) + swing*(happy ? .21 : .08));
      c.save();
      c.rotate((happy ? .095 : .035) * Math.sin(beat+side*1.1-.72) - .045);
      shape('M-17 8 Q-46 -12 -40 -48 Q-35 -76 -11 -78 Q1 -77 -4 -66 Q-13 -50 2 -36 L12 -11Z',
        shade(-80,85,'#ffb749','#ff8034','#ce3d2c'),5);
      shape('M-32 -44 Q-29 -64 -15 -67',null,6,'#ffe190');
      shape('M-38 -37 Q-24 -45 -11 -42',null,3,'#ffac55');
      c.restore();
      shape('M-35 -14 Q-30 -30 -17 -31 Q0 -29 9 -49 Q13 -57 10 -71 Q10 -82 23 -76 C47 -63 56 -30 47 -1 C39 27 16 42 -10 36 Q-43 29 -35 -14Z',
        shade(-78,116,'#ffb642','#ff7731','#d13a2a'),5);
      shape('M-32 4 Q10 37 43 -13 Q36 20 9 29 Q-21 35 -32 4Z','#b52f2c');
      shape('M11 -44 Q27 -51 34 -62 Q29 -70 15 -74 Q19 -56 11 -44Z','#ffcf69');
      shape('M10 -42 Q28 -46 39 -56',null,3,'#f77c34');
      shape('M21 -65 Q36 -53 37 -31',null,7,'#ffdf84');
      shape('M-24 -14 Q-18 -21 -7 -21',null,5,'#ffc460');
      spots([[24,-15,4],[32,-20,2],[20,-6,2.4],[-14,3,3],[-7,8,2]],'#ffca6c');
      spots([[4,-16,2],[11,-19,1.5],[10,-11,2.5],[29,-2,2]],red);
      if (happy) glint(35,-40,4+2*swing);
      c.restore();
    }

    c.save();
    c.translate(0,-lift);
    shape('M-151 123 C-163 185 -131 222 -80 236 Q0 257 80 236 C131 222 163 185 151 123 Q0 74 -151 123Z',
      shade(135,112,'#ffb54d','#fd8638','#d0432a'),6);
    shape('M-146 149 Q-136 206 -80 222 Q0 246 80 222 Q136 206 146 149 C141 199 113 224 76 233 Q0 254 -76 233 C-113 224 -141 199 -146 149Z','#cf4328');
    shape('M-117 198 Q-91 220 -49 219 Q0 223 49 219 Q91 220 117 198 C105 253 -105 253 -117 198Z',
      shade(199,43,'#ffa444','#ffb853','#ffd26e'));
    shape('M-41 232 Q-23 238 -13 237 M-6 238 L4 238',null,3,'#ffe098');

    // Both eyes track the same point, including when drawn in mirror space.
    const cycle = (t + .48) % 7.7;
    const blink = Math.min(1, Math.min(Math.abs(cycle-2.64),
      Math.abs(cycle-6.14),Math.abs(cycle-6.46)) * (sad ? 7 : 10));
    const look = walking ? 3.8*Math.sin(t*1.6) :
      2.7*Math.tanh(3*Math.sin(t*1.33)) + .7*Math.sin(t*2.7);
    for (const side of [-1,1]) {
      c.save(); c.scale(side,1);
      shape('M93 161 Q120 150 138 156 Q137 180 121 189 Q130 165 93 161Z','#ffbd5b');
      shape('M104 162 Q116 162 122 169',null,4,'#ffe093');
      oval(98,207,happy?22:19,happy?10:9,'#e94d3b',0,ink,-.16);
      oval(96,205,15,6,'#ff7053',0,ink,-.16);
      spots([[89,206,2.8],[99,204,2],[107,203,1.5],[121,179,3],[128,171,2],[109,176,2]],'#ffda82');
      spots([[110,186,2.1],[117,189,1.5],[102,182,2.6],[91,191,1.5]],'#cb482b');
      shape('M64 224 Q79 222 86 217',null,3,'#ffda82');
      c.translate(53,189+(sad?3:0));
      if (blink < .21) {
        shape(happy ? 'M-22 4 Q0 -15 22 4' : 'M-22 -3 Q0 13 22 -3',null,5.5);
      } else {
        c.save();
        c.scale(1,blink);
        oval(0,3,29,29,'#c44629');
        oval(0,0,27,27,'#ffdda0',5);
        oval(-.4,-1.7,24.5,22.9,'#fff8dd');
        c.save();
        c.translate(-1.6+side*look, sad ? 2.8 : happy ? -1 : .65*Math.sin(t*1.9));
        oval(0,0,19.5,21.5,'#512137');
        oval(0,1.5,17.4,18.3,shade(-13,33,'#472033','#772934','#d97b37'));
        oval(0,-2.1,16.3,16,'#2b172d');
        oval(-side*6.4,-8.6,7.4,7.4,'#fffef1');
        const shimmer = .6*Math.sin(t*4.4+side*.3);
        glint(side*7,4.7,(happy ? 7 : 5.3) + shimmer);
        oval(-side*10,3.7,2.5,2.5,cream);
        oval(-side*3,16.6,4.3,1.3,'#ffba63',0,ink,.2*side);
        c.restore();
        if (happy) {
          shape('M-20 18 Q2 8 21 17 Q3 40 -20 18Z','#ff9d40');
          shape('M-20 18 Q2 8 21 17',null,3.5);
        }
        c.restore();
      }
      if (sad) {
        shape('M-26 -32 Q-15 -25 1 -27',null,5);
        if (blink > .85) oval(13,16,5.2,2.6,'#fffdf3',0,ink,-.62);
      }
      c.restore();
    }
    if (sad) shape('M-15 225 Q0 208 15 225',null,5);
    else if (happy) {
      shape('M-23 209 Q0 215 23 209 Q19 234 0 234 Q-19 234 -23 209Z',ink,4);
      shape('M-14 225 Q0 214 14 225 Q0 239 -14 225Z','#ff7971');
      shape('M-7 224 Q-4 222 0 222',null,2.4,'#ffb598');
    } else {
      shape('M-18 212 C-11 227 11 227 18 212',null,5);
      shape('M-21 213 L-16 210 M16 210 L21 213',null,3.5);
    }
    c.restore();
    c.restore();
  };
})();

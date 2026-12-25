// The family register. Portraits and seals share a die of radius 60.
(() => {
  'use strict';
  const {min, max, cos, sin, PI} = Math, tau = PI * 2;
  const ink = '#071e29', kohl = '#10212a', bronze = '#c87c46', gold = '#edbb71';
  const ivory = '#fff0bd', jade = '#83cfb9', verdigris = '#256866';
  const numerals = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];

  function pens(c) {
    function draw(path, fill, edge, weight=1) {
      const p = typeof path === 'string' ? new Path2D(path) : path;
      if (fill) { c.fillStyle = fill; c.fill(p); }
      if (edge) { c.strokeStyle = edge; c.lineWidth = weight; c.stroke(p); }
      return p;
    }
    function disc(x,y,r,fill,edge,weight) {
      const p = new Path2D();
      p.arc(x,y,r,0,tau);
      return draw(p,fill,edge,weight);
    }
    function line(x1,y1,x2,y2,color,width=1) {
      c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2);
      c.strokeStyle = color; c.lineWidth = width; c.stroke();
    }
    function gradient(g, colors) {
      colors.forEach((v,i) => g.addColorStop(i / (colors.length-1), v));
      return g;
    }
    function linear(x,y,u,v,...colors) {
      return gradient(c.createLinearGradient(x,y,u,v),colors);
    }
    function glow(x,y,r,color) {
      disc(x,y,r,gradient(c.createRadialGradient(x,y,0,x,y,r),[color,color.slice(0,7)+'00']));
    }
    function local(x,y,scale,paint) {
      c.save(); c.translate(x,y); c.scale(scale,scale); paint(); c.restore();
    }
    function spark(x,y,r,color) {
      local(x,y,r,() => draw('M0 -1Q.06 -.05 .73 0Q.06 .06 0 1Q-.06 .06 -.73 0Q-.06 -.06 0 -1Z',color));
    }
    c.lineJoin = c.lineCap = 'round';
    c.setLineDash([]);
    return {c,draw,disc,line,linear,glow,local,spark};
  }

  // Shadow, half-tone, skin, reflected light. The four families of profiles
  // are separately cut at the bridge, nose, mouth and jaw.
  const complexions = [
    ['#632d27','#a54e2f','#e39352','#ffe1a0'],
    ['#52242a','#843a2b','#bf6136','#f3b675'],
    ['#652d28','#ac5841','#e89969','#ffe4ac'],
    ['#432129','#672f29','#a74e30','#e39356']
  ];
  const profiles = [
    'Q28 -23 25 -14Q25 -10 32 -2Q34 1 26 2L26 5L28 7L25 9Q28 12 25 13L25 17Q24 23 11 21',
    'Q26 -25 27 -17L25 -13Q29 -10 35 0Q35 3 27 3L29 8L27 10L29 13L28 15L29 19Q28 26 11 24',
    'Q24 -22 24 -13Q25 -8 32 -4Q36 1 26 3L27 6L30 8L27 10L28 12L25 15L26 17Q26 23 11 22',
    'Q27 -25 26 -18L24 -14Q31 -8 33 0Q35 4 25 3L27 7L26 9L27 12L25 14Q28 24 11 23'
  ];

  function face(p,i) {
    const {c,draw,disc,line,linear} = p;
    const [shade,mid,skin,light] = complexions[[0,1,1,0,2,1,3,0,2,3,1,0][i]];
    const cut = [0,1,2,3,0,1,2,3,1,2,3,0][i];
    const edge = 'M20 -32'+profiles[cut];
    const shape = 'M-28 33Q-9 20 -21 2C-42 -34 -2 -54 20 -32'+profiles[cut]+'Q9 29 23 36L-10 47Z';
    const model = linear(-21,9,26,-11,shade,mid,skin,light);
    c.save();
    c.clip(draw(shape,model,kohl,2));
    draw('M-17 -10Q-4 18 24 22L5 28L-7 23L-17 36H-30Z',shade);
    draw('M-14 5Q-11 23 10 34L-7 31L-18 25Z',mid);
    draw('M-6 -5L12 0L21 -1L4 13Z',mid+'88');
    draw('M3 0L19 -3L13 3Z M25 -13L35 -1L29 -2Z',light+'ca');
    draw('M25 -12L22 -1L26 2H33L28 5L20 2Z',mid);
    draw('M21 2Q23 -1 28 2Z',shade);
    draw('M4 -13Q17 -22 25 -14L20 -10Z',mid+'ac');
    draw('M3 -12Q12 -21 23 -16L22 -14Q16 -16 3 -12Z',kohl);
    draw('M5 -11Q14 -9 17 -11L23 -9L16 -4Z',kohl);
    draw('M13 -8L21 -8L16 -5Z',ivory);
    disc(19,-7.6,2,kohl);
    disc(19.8,-8.1,.56,ivory);
    draw('M18 8Q23 5 30 7L26 10L29 12Q23 14 18 8Z','#8a3627');
    draw('M18 8L26 9M24 15L27 15',null,shade,1.3);
    line(23,11,26,11,light,1.2);
    if ([2,3,10,11].includes(i)) {
      draw('M4 -7L9 -6M3 -3L10 -5M13 3Q19 5 19 11M11 -22L23 -23',null,shade+'a9',1);
    }
    if (i===1 || i===8) {
      for (let k=0;k<15;k++) {
        const x = k*2-4, y = 9+9*sin(k*.11);
        line(x,y,x-1,y+2.7,shade+'be',1);
      }
    }
    c.restore();
    draw(edge,null,shade,1.9);
    draw('M-8 -3C-18 -14 -23 -3 -16 6Q-10 13 -8 5',linear(-19,0,-8,0,mid,skin),shade,1.4);
    draw('M-16 2Q-19 -7 -12 -3L-14 1L-11 4',null,shade,1.6);
  }

  function robes(p,i) {
    const {draw,disc,line,linear} = p;
    const thread = linear(-26,30,31,43,bronze,ivory,gold,bronze);
    const cloth = i===1 || i===2 || i===8 ? ['#542627','#9f402e','#dc7a3d'] :
      i===4 || i===5 || i===11 ? ['#081927','#183243','#315c61'] : ['#08242f','#196164','#5cafa1'];
    draw('M-61 62Q-56 38 -21 26Q-1 35 14 29Q42 29 54 62Z',linear(-38,37,48,37,...cloth),kohl,2);
    if (i<4 || i===11) {
      // Hammered collar, with the same bead setting at both ends of the line.
      draw('M-21 22Q-7 31 14 27L23 38Q-4 45 -32 30Z',thread,kohl,1.6);
      draw('M-23 26Q-4 35 17 31M-26 29Q-4 39 19 34',null,'#793e2c',1.25);
      for(let j=0;j<9;j++) line(-27+5*j,29+j*1.7-j*j*.12,-28+5.4*j,33+j*1.7-j*j*.12,kohl,1);
      for(let j=-3;j<=3;j++) line(j*9,40-j*j*.55,j*16,60,cloth[0],1.7);
      disc(0,39,5.4,gold,kohl,1.3);
      disc(0,39,3,i===11 ? ivory : verdigris);
    } else if (i<6) {
      draw('M-22 21L11 36L15 25L29 32L18 60L1 55Z','#e7d6a5',kohl,2);
      draw('M-38 27L-25 19L5 60L-26 41L-20 37Z M20 23L32 32L20 40L28 42L16 57Z',cloth[1],thread,1.8);
      if(i===5) draw('M1 34L15 33L15 39L20 54L8 60L9 42Z','#9a452f',kohl,1.8);
      disc(-21,46,2.7,thread);
    } else if (i===6) {
      draw('M-25 18Q-1 27 15 24L20 36Q-5 41 -28 30Z',cloth[1],kohl,2);
      for(let j=0;j<8;j++) line(-22+j*5,22+sin(j*.32)*5,-22+j*5,30+sin(j*.32)*6,cloth[2],1.4);
    } else {
      draw('M-42 32L-34 11Q-16 31 20 27L34 34L27 43Q-16 49 -42 32Z',linear(-29,0,30,0,'#1b4755','#decca0','#fff2c8'),ink,2.4);
      draw('M-38 26Q-5 46 28 34',null,ink,4);
      draw('M-20 35Q0 40 14 37',null,jade,2.2);
      draw('M-35 42L-12 56M24 45L15 56',null,thread,2.5);
    }
  }

  function bust(p,i) {
    const {draw,disc,line,linear,spark} = p;
    const pale = [2,8,11].includes(i);
    const hair = pale ? '#adb5a0' : i===9 ? '#602727' : kohl;
    const strand = pale ? '#fff1c7' : i===9 ? '#e48143' : '#44616a';
    const metal = linear(-28,-28,18,-9,'#b76b37',ivory,bronze,gold);
    const wrap = linear(-37,-34,18,-27,'#0e383d','#277e77','#a4d5ba');
    const rust = linear(-30,-31,20,-28,'#6a3027','#b44d29','#ef9950');
    const sweep = 'M-34 16C-42 -12 -36 -48 -4 -45Q18 -44 24 -26Q13 -34 9 -30Q7 -18 -8 -9L-8 0Q-16 -13 -18 1L-14 17Z';
    const locks = 'M-33 -5Q-33 -36 -9 -41M-29 1Q-21 -31 10 -36M-28 8Q-21 -18 6 -29';
    // Alternate long braids, bobs and close crops behind the neck.
    if ([0,7,11].includes(i)) {
      disc(-31,-22,19,hair,kohl,2);
      for (let k=0;k<4;k++) disc(-32,-22,5+3.6*k,null,k%2 ? strand : bronze,1.35);
      draw('M-42 -12Q-21 -5 -27 36L-16 30L-12 -6Z',hair,kohl,2);
    } else if (i===4 || i===6 || i===9) {
      draw('M-35 -19C-42 10 -33 15 -52 26Q-41 32 -33 24L-39 35Q-18 33 -13 18L-6 -15Z',hair,kohl,2);
      draw('M-29 -14Q-31 16 -44 23M-24 -2Q-22 19 -33 27',null,strand,1.8);
    } else if (i===10) {
      disc(-8,-9,40,'#123c48',jade,2);
    } else disc(-13,-10,28,hair,kohl,1.5);
    face(p,i);
    if (i===0 || i===11) {
      // The caster and the last keeper wear variations on one river diadem.
      draw(sweep,hair,kohl,1.7);
      draw(locks,null,strand,1.7);
      draw('M-34 -8Q-10 -25 22 -32L25 -26Q3 -26 -32 -3Z',metal,kohl,1.45);
      draw('M-27 -9Q-3 -26 22 -29',null,ivory,1);
      for(let j=0;j<6;j++) disc(-22+j*6.6,-11-j*4.8+j*j*.35,1.4,ink);
      draw('M13 -30L19 -38L25 -29L19 -21Z',metal,kohl,1.4);
      disc(19,-29,3,verdigris);
      if (i===11) {
        draw('M-30 -17L-18 -51L-10 -26L9 -56L12 -28Z','#174553',ivory,1.8);
        draw('M-17 -41L-12 -21L7 -46L3 -25',null,jade,2.1);
        spark(19,-29,7,ivory);
        draw('M5 -4L13 3L11 12',null,ivory,1.6);
      }
    } else if (i===1 || i===2 || i===4) {
      draw(sweep,hair,kohl,1.8);
      draw(locks,null,strand,1.75);
      if (i===1) {
        draw('M-43 27L-36 -18Q-26 -45 -2 -45Q14 -43 25 -25Q-25 -37 -26 25Z',wrap,kohl,2);
        draw('M-38 -19Q-20 -24 22 -29L26 -22Q-2 -18 -36 -9Z',metal,kohl,1.6);
        draw('M-36 17Q-36 -1 -26 -11M-25 -29Q-4 -43 9 -37',null,jade,2);
        draw('M-3 6Q14 25 29 16L26 27Q4 29 -3 6Z',kohl);
      } else if (i===2) {
        draw('M-36 5C-51 -23 -25 -55 0 -49Q23 -45 27 -21Q6 -29 -14 -12L-24 6Z',rust,kohl,2);
        draw('M-38 -5Q-25 -35 15 -41M-32 -31Q-6 -38 21 -27M-34 3Q-23 -29 18 -24',null,gold,2);
        draw('M-35 -19L-29 -15L-28 -27L-22 -23L-19 -34L-13 -29',null,ivory,1.8);
      } else {
        draw('M-48 12L-31 -19Q1 -22 23 -35L28 -26Q0 -15 -29 -10L-32 19L-37 10Z',rust,kohl,2);
        draw('M-29 -15Q4 -19 25 -30',null,gold,2);
        spark(7,-24,8,ivory);
      }
    } else if (i===3 || i===5) {
      if(i===3) {
        draw('M-34 9Q-44 -30 -12 -41Q-23 -26 -6 -15L-9 -4Q-23 -12 -17 12Z',hair,kohl,1.7);
        draw('M-31 -8Q-29 -27 -22 -31M-26 -7L-21 -19',null,'#ad9c78',1.8);
      } else {
        draw('M-32 12C-43 -17 -34 -36 -17 -39Q-8 -52 6 -43C25 -49 34 -30 20 -25Q6 -30 0 -22L-7 -4L-8 4Q-19 -13 -18 9Z',hair,kohl,2);
        draw(locks,null,strand,1.6);
        draw('M-35 -15L18 -32',null,bronze,5);
        for(const x of [3,20]) {
          disc(x,-31-x*.22,9,ink,metal,2.6);
          line(x-4,-28-x*.22,x+3,-35-x*.22,jade,2);
        }
      }
      draw(i===3 ? 'M-10 0Q0 15 13 14Q23 19 25 13Q36 24 15 44Q0 37 -6 22Z' :
        'M-10 1Q0 12 17 17L28 15Q29 36 4 25Q-2 22 -10 1Z',hair,kohl,1.5);
      draw('M9 10Q19 2 28 6L34 11L23 9Q15 14 9 10Z',hair,kohl,1.4);
      draw('M-1 14Q7 24 15 24M8 16L18 21',null,strand,1.7);
      if (i===3) {
        draw('M-10 -5L7 -8M24 -1Q31 12 35 27',null,bronze,1.8);
        disc(17,-8,11,'#6de3cf44',kohl,3.8);
        disc(17,-8,11,null,ivory,1.8);
        draw('M9 -9L16 -16M10 -5L15 -10M7 32L20 34',null,gold,1.8);
      }
    } else if (i===6) {
      draw('M-36 25Q-47 -40 -9 -45Q21 -47 30 -18L14 -19L11 -26L8 -18L-4 -17L-9 12L-17 26Z',hair,kohl,2);
      draw('M-31 19Q-38 -16 -22 -32M-7 -40Q12 -41 21 -25M-1 -38L7 -24',null,strand,2);
      draw('M-18 0Q-16 -39 4 -44',null,metal,5);
      disc(-14,0,14,ink,bronze,2.4);
      disc(-14,0,9,wrap,ivory,1.8);
      draw('M-13 9Q-8 23 17 18',null,ink,2.4);
      disc(16,18,3,gold,kohl,1.7);
    } else if (i===7 || i===9) {
      draw(sweep,hair,kohl,2);
      for (let j=0;j<8;j++) {
        const x=-34+7.5*j, y=-13-24*sin(j*.36)-j;
        disc(x,y,9-j*.42,hair,kohl,1.3);
        draw('M'+(x-5)+' '+y+'q2 -6 8 -4',null,strand,1.8);
      }
      if (i===7) {
        draw('M-22 -12Q-30 -34 -14 -46Q-8 -29 -22 -12Q-39 -12 -43 -27Q-29 -30 -22 -12Z',verdigris,jade,1.7);
        draw('M-22 -12L-17 -34M-22 -12L-34 -21',null,gold,1.6);
      } else {
        draw('M-26 -3Q-18 -26 13 -32L21 -25',null,gold,2);
        for(let j=0;j<3;j++) disc(5+j*4,1+j*2,1.45,jade);
      }
    } else if (i===8) {
      draw('M-34 0L-40 -25L-29 -21L-34 -41L-22 -33L-23 -46L-8 -41Q23 -52 29 -27L19 -29Q7 -17 -10 -19L-16 -7Z',hair,kohl,2);
      draw('M-24 -19Q-2 -19 11 -36M-32 -32Q-16 -25 3 -39M1 -22L19 -33',null,strand,2.2);
      draw('M-33 10L-17 7L-7 -14L11 -20',null,kohl,5);
      draw('M-33 10L-17 7L-7 -14L11 -20',null,gold,2);
      disc(-16,6,6,verdigris,ivory,1.8);
    } else {
      draw('M-32 20Q-63 -16 -18 -45Q14 -57 28 -28Q3 -31 -4 -15L-8 9L-19 22Z',wrap,kohl,2);
      draw('M-29 10Q-45 -16 -16 -39Q0 -45 16 -38M-22 12Q-34 -12 -13 -25',null,jade,1.9);
      draw('M-12 -11Q21 -24 36 -16Q43 -6 32 7L13 3Z','#46dbd24d',ivory,1.8);
      disc(-15,-1,10,ink,gold,2);
      spark(-15,-1,7,jade);
    }
    robes(p,i);
    if ([0,2,4,7,9,11].includes(i)) {
      disc(-12,7,3.1,ivory,kohl,1.4);
      disc(-12,14,6.6,null,kohl,4.2);
      disc(-12,14,6.6,null,gold,2.5);
      if(i===9) disc(-19,15,7,null,jade,2.3);
      else draw('M-12 15L-8 22L-12 28L-16 22Z',jade,kohl,1.6);
    }
  }

  function cameo(p,x,y,r,index) {
    const {c,local,linear,disc,line} = p;
    local(x,y,r/60,() => {
      const rim = linear(-38,-51,38,51,ivory,bronze,gold,'#84472e',ivory);
      disc(0,0,59,ink,rim,2);
      c.save();
      const field = index<7 ? ['#943f2b','#ffd483','#ae5b37'] : ['#0e434c','#78c8ae','#325765'];
      c.clip(disc(0,0,55,linear(0,-55,0,55,...field)));
      for (let j=0;j<52;j++) {
        const a = j*tau/52;
        line(38*cos(a),38*sin(a),56*cos(a),56*sin(a),'#fff4bf78',j%3 ? .85 : 2);
      }
      if ([2,3,4,5,9,11].includes(index)) c.scale(-1,1);
      disc(9,-10,39,'#ffde95',ivory,1.5);
      bust(p,index);
      c.restore();
      disc(0,0,55,null,rim,2);
    });
  }

  window.SilencePortrait = function(ctx,w,h,s,index) {
    if (!(w>0 && h>0)) return;
    ctx.save();
    ctx.clearRect(0,0,w,h);
    cameo(pens(ctx),w/2,h/2,min(w,h)/2,index == null ? s.step : Number(index));
    ctx.restore();
  };

  // The seals hint at future trades from the river pilot to the last keeper.
  const marks = [
    'M-20 15Q-12 9 -13 -10C-13 -31 13 -31 13 -10Q12 9 20 15Z M-5 20Q0 29 5 20',
    'M-29 6Q-3 13 29 3L17 18H-17Z M-6 7V-27L19 -3L-6 1M-22 -1L-12 -17V-3Z M-23 24Q-10 20 0 24T23 24',
    'M-13 -23H13V-18Q4 -11 17 -6Q29 3 10 19L13 24H-13L-10 19Q-29 3 -17 -6Q-4 -11 -13 -18Z M-17 -5H17M-19 6H19M-16 -4L-8 5L0 -4L8 5L16 -4',
    'M-29 0Q0 -32 29 0Q0 32 -29 0Z M-12 -17L-17 -24M0 -21V-29M12 -17L17 -24M0 21V27',
    'M-6 -6L0 -30L6 -6L29 0L6 6L0 30L-6 6L-29 0Z M-6 -6L6 6M6 -6L-6 6',
    'M-5 -27H5L7 -20L11 -18L18 -21L24 -14L19 -8L21 -4L28 -2V7L20 9L18 13L20 19L12 24L6 20L2 21L-1 28L-10 26L-11 19L-16 16L-22 18L-27 9L-21 4V-1L-27 -5L-24 -14L-17 -13L-13 -18L-13 -24Z',
    'M-24 -21L16 8Q-21 26 -24 -21Z M-10 10L-16 24H6L-3 11M-5 -9L5 -21M10 -12Q17 -9 16 -3M15 -22Q29 -16 26 -3',
    'M0 26Q-1 -17 -10 -27Q13 -16 0 4Q6 -8 27 -9Q26 10 1 11M0 16Q-24 21 -27 -3Q-10 -2 0 16Z M-12 26H12',
    'M0 -29L6 -7L28 5L4 13L-6 29L-9 10L-29 -2L-8 -8Z M-29 -2L28 5M0 -29L-6 29',
    'M-26 13C-6 -4 5 6 26 -13M-26 -13C-6 4 5 -6 26 13',
    'M-26 9Q-14 4 0 9T26 9M-21 18Q-12 14 0 18T21 18M-14 26H14M-15 3C-18 -21 18 -21 15 3M0 -21V-28M-14 -16L-19 -22M14 -16L19 -22M-22 -5L-28 -8M22 -5L28 -8',
    'M-15 20L-12 -13L1 -29L14 -9L16 20L2 26Z M1 -29L2 26M-15 20L2 14L16 20M-26 1H-19M20 1H27'
  ];

  function seal(p,x,y,r,index) {
    const {local,disc,spark,line,draw,linear} = p;
    local(x,y,r/60,() => {
      const tint = linear(-32,-42,33,45,'#82b2a1','#386862','#accaac','#497e77');
      disc(0,0,59,ink,tint,max(1.35,40/r));
      disc(0,0,51,linear(0,-51,0,51,'#17464b','#0e303c','#0a2630'),tint,1.2);
      for(let j=0;j<24;j++) {
        const a = tau*j/24, inner = j%3 ? 46 : 40;
        line(inner*cos(a),inner*sin(a),50*cos(a),50*sin(a),'#82bfaa87',1.4);
      }
      const width = max(2.4,49/r);
      if (index===3 || index===5) disc(0,0,index===3 ? 10 : 12,null,jade,width);
      if (index===4) disc(0,0,20,null,'#719889',2);
      if (index===9) {
        disc(-11,0,16,null,jade,width);
        disc(11,0,16,null,jade,width);
      }
      draw(marks[index],null,'#9ccbbb',width);
      if(index===3 || index===5 || index===11) spark(0,0,8,gold);
      if(index===1) spark(19,-22,6,gold);
      if(index===6) disc(5,-21,4,gold);
      disc(0,-55,3.8,ink,gold,1.7);
      disc(0,55,2.4,bronze);
    });
  }

  function page(p,w,h,s) {
    const {c,draw,linear,glow,local,disc,spark,line} = p;
    let seed = (s.seed|0)^0x3c27835;
    const rand = () => {
      seed = (Math.imul(1664525,seed)+1013904223)|0;
      return (seed>>>0)/4294967296;
    };
    const d = min(w,h), scale = min(1.7,max(.7,d/520));
    c.fillStyle = linear(0,0,0,h,'#061523','#0b2936','#0c3440','#0b2936','#051421');
    c.fillRect(0,0,w,h);
    glow(w*.66,h*.28,d*.81,'#24736266');
    glow(w*.13,h*.81,d*.68,'#2572785e');
    glow(w*.86,h*.9,d*.44,'#e5974e44');

    // Fine meridians and a gilded crescent in the upper margin.
    const mx = w*.823, my = min(h*.093,61*scale);
    for(let i=0;i<8;i++) {
      const arc = new Path2D();
      arc.ellipse(mx,my,w*(.16+.125*i),d*(.105+i*.094),-.28,0,tau);
      draw(arc,null,i%3 ? '#9acaaf12' : '#cda97622',.85);
    }
    const stars = min(1800,Math.floor(w*h/415));
    for (let i=0;i<stars;i++) {
      const x=rand()*w, y=rand()*h, intensity=rand()**8;
      const color=rand()<.66 ? '#a6cbbc' : '#ffd384';
      if (intensity>.85) {
        spark(x,y,(2+rand()*2.2)*scale,color+'bd');
        glow(x,y,7*scale,color+'34');
      } else disc(x,y,(.33+intensity)*scale,color+(intensity>.18 ? 'b8' : '62'));
    }
    if(mx-47*scale>330) {
      local(mx,my,scale,() => {
        glow(0,0,73,'#f8bc5660');
        for(let i=0;i<48;i++) {
          const a=tau*i/48, length=i%6===0 ? 37 : i%2 ? 26 : 29;
          line(23*cos(a),23*sin(a),length*cos(a),length*sin(a),'#efc378ae',.8);
        }
        disc(0,0,21,ink,'#d9aa6e',.85);
        draw('M7 -17C-24 -20 -27 17 -1 18Q14 18 18 4C3 23 -18 -6 7 -17Z',linear(-13,-12,7,17,ivory,gold,bronze));
        spark(6,-4,9,ivory);
        for (const sign of [-1,1]) {
          line(33*sign,0,78*sign,0,'#e4b57594',.8);
          disc(48*sign,0,2.4,gold);
          spark(82*sign,0,5,gold);
        }
      });
    }

    // A band of distant hills, reed beds and the river reflected in the sky.
    for (let layer=0;layer<3;layer++) {
      const ridge = new Path2D();
      ridge.moveTo(0,h);
      for (let i=0;i<=64;i++) {
        const x=i/64;
        const y=.867+layer*.03+.012*sin(i*.36+layer)+.02*sin(i*.15-layer)+.016*rand();
        ridge.lineTo(x*w,h*y);
      }
      ridge.lineTo(w,h);
      draw(ridge,['#1a4b4d','#12363f','#0a2733'][layer],['#bc9d6373','#699d8877','#529b8977'][layer],.8);
    }
    for (let j=0;j<90;j++) {
      const x=rand()*w, y=h*(.92+rand()*.08);
      line(x,y,x+rand()*w*.095,y,Math.abs(x/w-.78)<.12 ? '#ffbd7177' : '#66988a5c',.85);
    }
    for(const side of [-1,1]) {
      local(side===1 ? 0 : w,h,scale,() => {
        c.scale(side,1);
        for(let k=0;k<23;k++) {
          const x=rand()*135, rise=(.35+rand()*.65)*(140-x*.59), lean=rand()*66-38;
          const reed=new Path2D();
          reed.moveTo(x,2);
          reed.quadraticCurveTo(x+lean*.2,-rise*.7,x+lean,-rise);
          draw(reed,null,k%4 ? '#071f29' : '#44756a',1.8);
          if(k%3===0) line(x+lean,-rise,x+lean*1.14,-rise-12,k%2 ? '#0c2529' : '#99603e',3.3);
        }
      });
    }
  }

  function connect(p,a,b,live,w,row) {
    const {c,draw,disc,spark,local,glow} = p;
    const [x,y] = a, [u,v] = b;
    const vein = live ? gold : '#749b88', leaf = live ? '#c57539' : '#36776e';
    const light = live ? ivory : '#a2c6a9';
    const unit = min(row,w*.234)/100;
    function bud() {
      disc(0,0,6.1,ink,vein,1.1);
      draw('M0 -9L4 0L0 9L-4 0Z',leaf,light,.8);
      spark(0,0,4,ivory);
      if(live) glow(0,0,14,'#ffc4606e');
    }
    if(y===v) {
      local(x,y,1,() => {
        c.scale((u-x)/100,unit);
        const branch = 'M0 0C30 0 34 -9 50 0C66 9 70 0 100 0';
        draw(branch,null,ink,6);
        draw(branch,null,vein,2.1);
        draw('M0 0C30 0 34 9 50 0C66 -9 70 0 100 0',null,leaf,1.4);
        for (let j=0;j<2;j++) {
          local(j*100,0,j ? -1 : 1,() => {
            draw('M39 -4C55 -7 44 -23 60 -27M49 -16Q47 -25 37 -27M50 -19Q56 -16 61 -19',null,vein,1.1);
            draw('M50 -19Q51 -31 63 -30Q60 -23 50 -19Z M47 -20Q36 -19 36 -29Q43 -29 47 -20Z M53 -18Q58 -24 65 -20Q61 -15 53 -18Z',leaf,vein,.7);
            draw('M48 -10Q38 -6 36 -17Q42 -18 48 -10Z',vein);
            disc(48,-29,1.5,light);
          });
        }
      });
      local((x+u)/2,y,unit,bud);
    } else {
      const out = (x>w/2 ? 1 : -1)*w*.151;
      for(const inset of [1,.92]) {
        const path = new Path2D();
        path.moveTo(x,y);
        path.bezierCurveTo(x+out*inset,y,x+out*inset,v,u,v);
        draw(path,null,inset===1 ? vein : leaf,inset===1 ? 1.65 : 1);
      }
      local(x+out*.75,(y+v)/2,unit,() => { c.rotate(PI/2); bud(); });
    }
  }

  function aureole(p,x,y,r) {
    const {disc,glow,line,spark} = p;
    glow(x,y,r*1.9,'#ffb4519c');
    disc(x,y,r*1.105,'#4e3028',gold,1.15);
    disc(x,y,r*1.052,null,bronze,.85);
    for (let j=0;j<40;j++) {
      const a = j*tau/40;
      if (sin(a)>.74) continue;
      const dx=cos(a)*r, dy=sin(a)*r, reach=j%2 ? 1.16 : 1.21;
      line(x+dx*1.11,y+dy*1.11,x+dx*reach,y+dy*reach,j%2 ? bronze : gold,1);
      if(j%10===0) {
        disc(x+dx*1.11,y+dy*1.11,r*.095,ink,gold,1);
        spark(x+dx*1.11,y+dy*1.11,r*.107,ivory);
      }
    }
  }

  window.SilenceLineage = function(ctx,w,h,s,names,years) {
    if (!(w>0 && h>0)) return [];
    const font = max(13,min(21,w*.025,h*.029));
    const small = max(9,min(12,font*.68));
    const label = font + small + 4;
    const top = max(81,h*.12), bottom = max(87,h*.13);
    const row = (h-top-bottom)/3;
    const radius = max(9,min(w*.081,(row-label-4)/2.25));
    const first = max(.221*h,top + (row-label)*.5);
    const pitch = min(row,(.779*h-first)*.5);
    // Double back at each edge, so a branch never crosses a name or date.
    const points = numerals.map((_,i) => {
      const k = Math.floor(i/4), col = k===1 ? 3-i%4 : i%4;
      return [w*(.149+.234*col),first+pitch*k];
    });
    ctx.save();
    ctx.beginPath(); ctx.rect(0,0,w,h); ctx.clip();
    const p = pens(ctx);
    page(p,w,h,s);
    points.forEach((a,i) => {
      if (i) connect(p,points[i-1],a,i<=s.step,w,pitch);
    });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    function caption(text,x,y,color,size,family) {
      ctx.font = size+'px '+family;
      ctx.lineWidth = 2.6; ctx.strokeStyle = '#091f29cd';
      ctx.strokeText(text,x,y,w*.216);
      ctx.fillStyle = color; ctx.fillText(text,x,y,w*.216);
    }
    points.forEach(([x,y],i) => {
      const current = i===s.step, known = i<=s.step;
      const serif = '"Iowan Old Style", Palatino, Georgia, serif';
      const baseline = y + radius + font + max(1,radius*.066);
      if (known) {
        if (current) aureole(p,x,y,radius);
        cameo(p,x,y,radius,i);
        caption(names[i],x,baseline,current ? '#ffda95' : '#f3e8c9',font,serif);
        caption(years[i],x,baseline+small+3,'#c7ded1',small,'Menlo, Consolas, monospace');
      } else {
        seal(p,x,y,radius*.84,i);
        const number = max(11,font*.83), base = y + radius*.91 + number + 2;
        const offset = min(w*.091,max(number*1.37,radius*.6));
        for(const side of [-1,1]) p.disc(x+side*offset,base-number*.34,1.1,'#a67e52');
        caption(numerals[i],x,base,'#a9c5b7',number,serif);
      }
    });
    ctx.restore();
    return points.map(([x,y],i) => ({x:x/w,y:y/h,id:String(i)}));
  };
})();

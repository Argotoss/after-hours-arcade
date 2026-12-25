(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const ink = '#213e50', timber = '#794537', cream = '#fff0bd';
  const towns = [
    { x: -33, roof: '#ce5540', shade: '#943d36', houses: [[14,-11,.86],[43,-6,1.02],[64,5,.73],[-5,9,1.2],[-39,12,.87]] },
    { x: 25, roof: '#bb4c43', shade: '#793a41', houses: [[-46,-9,.82],[-15,-8,1.12],[56,0,.92],[-52,9,.86],[0,13,1.05]] },
    { x: 36, roof: '#cf633b', shade: '#973e30', houses: [[-39,-11,1.08],[-66,0,.68],[-8,-5,.9],[-33,10,1.02],[61,9,.71]] },
    { x: -32, roof: '#df6041', shade: '#97433e', houses: [[10,-12,.94],[42,-6,1.14],[-60,5,.74],[62,7,.71],[4,12,1.13]] }
  ];

  function tint(a,b,f) {
    const r = 1-f;
    return 'rgb('+Math.round(r*a[0]+f*b[0])+','+Math.round(r*a[1]+f*b[1])+','+Math.round(r*a[2]+f*b[2])+')';
  }

  window.paintVillage = function (ctx,x,y,id,progress,time) {
    const c = ctx, k = id & 3, town = towns[k];
    const p = Math.min(1,Math.max(0,Number(progress)||0)), t = Math.max(0,Number(time)||0);
    const wet = p*p*(3-2*p);
    const turf = tint([208,154,76],[105,169,82],wet);
    const sun = tint([246,196,104],[183,212,97],wet);
    const moss = tint([159,102,57],[49,121,83],wet);
    const leaf = tint([181,110,52],[41,124,91],wet);
    const tip = tint([229,160,63],[119,188,77],wet);
    const glass = tint([219,133,58],[255,239,124],wet);
    const gold = '#ffcb54';
    const flutter = Math.sin(t*3.1+k);
    c.save();
    c.translate(x,y);
    c.lineCap = c.lineJoin = 'round';

    function finish(fill,edge,w) {
      if (fill) { c.fillStyle = fill; c.fill(); }
      if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(); }
    }
    function poly(points,fill,edge=ink,w=1.5) {
      c.beginPath(); c.moveTo(points[0],points[1]);
      for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
      c.closePath(); finish(fill,edge,w);
    }
    function line(points,color=ink,w=1) {
      c.beginPath(); c.moveTo(points[0],points[1]);
      for (let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
      finish(null,color,w);
    }
    function oval(a,b,rx,ry,fill,edge=null,w=1,angle=0) {
      c.beginPath(); c.ellipse(a,b,rx,ry,angle,0,TAU); finish(fill,edge,w);
    }
    function rect(a,b,width,height,fill,edge=null,w=1) {
      c.fillStyle = fill; c.fillRect(a,b,width,height);
      if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.strokeRect(a,b,width,height); }
    }
    function glow(a,b,r,alpha) {
      const halo = c.createRadialGradient(a,b,0,a,b,r);
      halo.addColorStop(0,'rgba(255,244,146,'+alpha+')');
      halo.addColorStop(.42,'rgba(255,196,74,'+(alpha*.6)+')');
      halo.addColorStop(1,'rgba(255,176,68,0)');
      oval(a,b,r,r,halo);
    }
    function windowPane(a,b,s=1) {
      oval(a,b,4.6*s,5*s,'#ffb43538');
      rect(a-1.9*s,b-2.6*s,3.8*s,5.2*s,glass,ink,1);
      line([a,b-2.4*s,a,b+2.4*s],timber,.65);
      line([a-1.8*s,b-.4*s,a+1.8*s,b-.4*s],timber,.6);
      line([a-2.5*s,b+2.9*s,a+2.5*s,b+2.9*s],cream,.95);
      if (p>.55) oval(a-1*s,b-1.5*s,.65*s,.8*s,'#fffcd6');
    }
    function pennant(a,b,hue) {
      line([a,b,a,b-9],ink,1.3);
      const d = flutter*1.6;
      poly([a,b-9,a+6,b-9+d,a+14,b-8-d,a+10,b-5-d,a+13,b-3-d,a+6,b-3+d,a,b-4],hue,ink,1.1);
      line([a+1,b-8,a+5,b-8+d],cream,.85);
    }
    function chimney(a,b) {
      for (let i=0;i<3;i++) {
        const u=(i/3+t*.21+.4)%1;
        c.save();
        c.globalAlpha *= (1-u)*.58;
        oval(a+9*u+1.6*Math.sin(u*7+t),b-3-15*u,1.4+3*u,1.6+1.7*u,'#fff6dc');
        c.restore();
      }
    }
    function house(a,b,s) {
      c.save(); c.translate(a,b); c.scale(s,s);
      const plaster = a<0 ? '#ffe4ab' : '#fff1c8';
      oval(3,0,17,3.5,'#233e473d');
      if (s>=1 && b<1) chimney(7,-27);
      poly([-12,-1,-12,-15,-4,-24,13,-13,13,-2,3,1],plaster);
      poly([3,1,3,-14,13,-15,13,-2],a<0?'#ce8653':'#e19e61',ink,1.1);
      line([-11,-1,3,.4,12,-2],'#714431',1.65);
      line([-11,-12,-5,-19,2,-11],'#e8ae70',1.7);
      rect(5,-26,4,10,'#b85c43',ink,1.1);
      rect(4,-27,6,2,'#763e35',ink,.85);
      poly([-5,-24,5,-25,16,-14,3,-12],town.roof);
      poly([3,-12,16,-14,14,-11,4,-10],town.shade,null);
      line([1,-19,8,-20,11,-17],town.shade,.9);
      line([4,-16,11,-17],'#f78950',1);
      line([2,-21,4,-19,5,-19],town.shade,.8);
      line([-4,-23,5,-24,14,-15],'#ffb06a',1.25);
      line([-14,-13,-5,-24,4,-13],ink,4.2);
      line([-14,-13,-5,-24,4,-13],town.roof,2.4);
      if (k===1 || k===2) {
        line([-11,-12,2,-12],timber,1.25);
        line([-11,-12,-11,-3],timber,1.15);
        line([-5,-21,-5,-17],timber,1.1);
        line([4,-10,12,-11],timber,1.1);
      } else {
        line([-12,-12,-9,-12],'#e29159',1.25);
        line([-11,-10,-10,-10],'#e29159',1.1);
      }
      oval(-5,-15,1.6,1.75,glass,ink,1);
      rect(-10,-8,5,7,'#704234',ink,.85);
      oval(-7.5,-8,2.5,2.1,'#704234',ink,.85);
      rect(-9.5,-8,4,2,'#704234');
      oval(-6.3,-4.7,.6,.6,cream);
      windowPane(-1,-6,.85); windowPane(8,-6,.85);
      line([-10,.2,-5,.8],'#f4c985',1.6);
      if (s>=1 && wet>.32) {
        rect(5,-4,6,1.7,timber);
        line([5,-4,7,-5,9,-4,11,-5],leaf,1.5);
        oval(7,-5.7,1.15,1.05,'#fff6d5'); oval(10,-5.8,1,1,'#ff634e');
      }
      c.restore();
    }
    function tree(a,b,s) {
      c.save(); c.translate(a,b); c.scale(s,s);
      oval(1,0,7,2.1,'#263b413d');
      line([0,0,0,-13],ink,3.6); line([-.5,-1,-.5,-11],timber,1.7);
      if (k===3 || (k===1 && a>0)) {
        c.rotate(.035*Math.sin(t*1.35+a));
        c.scale(.92+wet*.13,.91+.19*wet);
        if (k===3) {
          poly([-9,-5,-4,-13,-7,-13,-3,-20,-5,-19,0,-31,5,-19,3,-20,7,-13,4,-13,9,-5,1,-7],moss,ink,1.5);
          poly([-7,-7,-2,-15,-5,-14,-1,-22,-3,-21,0,-28,1,-14,3,-10,0,-11,-1,-8],tip,null);
          line([-4,-16,0,-18,4,-16],leaf,1.5);
          line([-5,-10,-2,-12],sun,1.2);
        } else {
          c.beginPath(); c.moveTo(0,-4);
          c.bezierCurveTo(-10,-4,-4,-30,0,-34);
          c.bezierCurveTo(4,-29,10,-4,0,-4);
          finish(leaf,ink,1.6);
          oval(-1.6,-18,2.8,10,tip,null,1,.1);
          line([-3,-18,-2,-23],sun,1.2);
        }
        c.restore();
        return;
      }
      c.translate(0,-12);
      c.rotate(.05*Math.sin(t*1.7+a));
      c.scale(.83+.24*wet,.9+.2*wet);
      c.beginPath();
      c.moveTo(-2,6);
      c.bezierCurveTo(-9,6,-9,-2,-6,-5);
      c.bezierCurveTo(-6,-14,3,-17,5,-8);
      c.bezierCurveTo(9,-5,9,3,4,4);
      c.quadraticCurveTo(1,7,-2,6);
      finish(leaf,ink,1.5);
      oval(-1.6,-5,5.1,6.8,tip);
      oval(-3,-7,2.35,3.6,sun,null,1,.4);
      oval(-4,0,2.4,2.6,tip);
      if (p>.47) {
        oval(-4,-3,1.45,1.5,'#f95839',timber,.55);
        oval(3,-6,1.25,1.3,'#fdc633',timber,.55);
        oval(4,.3,1.3,1.35,'#f95a37',timber,.55);
      }
      line([0,6,0,0,-3,-3],timber,1.2);
      c.restore();
    }

    function windmill() {
      poly([-13,0,-8,-34,8,-34,13,0,0,2],cream,ink,1.9);
      poly([5,-33,8,-33,12,-1,5,1],'#d5905a',null);
      poly([-12,-32,-6,-41,0,-44,7,-40,12,-32],town.roof,ink,1.8);
      rect(-3,-10,6,11,timber,ink,1.4);
      windowPane(0,-20);
      for (let j=-12;j<=12;j+=4) line([j,-14,j,-18],timber,1);
      line([-13,-18,13,-18],ink,1.3);
      line([-13,-14,13,-14],ink,2.5);
      line([-11,-14,11,-14],'#e3a15e',1);
      c.save(); c.translate(0,-33); c.rotate(.56+t*.23+wet*4);
      for (let j=0;j<4;j++) {
        c.rotate(TAU/4);
        poly([0,-6,4,-6,6,-23,0,-24],cream,ink,1.3);
        line([0,0,0,-25],ink,1.9);
        for (let r=10;r<23;r+=5) line([1,-r,4,-r],'#bf7853',.85);
        line([1,-22,5,-21],town.roof,2.1);
      }
      oval(0,0,3.5,3.5,'#ed923c',ink,1.6); c.restore();
    }
    function clockTower() {
      pennant(0,-59,town.roof);
      poly([-10,0,-10,-39,10,-39,10,0,0,2],cream,ink,1.9);
      rect(6,-38,3,38,'#d59260');
      poly([-13,-38,-6,-48,0,-60,6,-48,13,-38],'#3e7d83',ink,1.9);
      poly([0,-57,5,-48,11,-39,3,-39],'#285363',null);
      line([-9,-41,-5,-47,-3,-48,-1,-54],'#89c2a8',1.4);
      oval(0,-59,2.3,2.3,'#ffb93d',ink,1.2);
      line([-11,-38,11,-38],timber,2.7);
      if (wet>.02) glow(-1,-28,15,.74*wet);
      oval(-1,-28,7.1,7.1,'#ffe7a3',ink,1.7);
      c.save(); c.translate(-1,-28);
      for (let j=0;j<4;j++) { c.rotate(TAU/4); line([0,-5,0,-6],timber,1.1); }
      c.rotate(wet*TAU+.35); line([0,0,0,-4.7],ink,1.45);
      c.rotate(-2.1-wet*5.7); line([0,0,0,-3.3],ink,1.6);
      oval(0,0,1.1,1.1,town.roof);
      c.restore();
      rect(-11,-18,22,3,town.roof,ink,1.2);
      windowPane(-4,-9,1.2); windowPane(3,-9,1.2);
    }
    function wheel() {
      house(-4,-5,1.42);
      c.save(); c.translate(2,-7); c.rotate(.2+t*.12+wet*4.2);
      oval(0,0,15,15,null,ink,4.5);
      oval(0,0,15,15,null,'#bf683b',2.2);
      for (let j=0;j<10;j++) {
        c.rotate(TAU/10); line([0,0,0,-15],ink,2.8);
        line([0,0,0,-15],'#e29452',1.35);
        rect(-3,-17,6,3,'#cd7747',ink,1);
      }
      oval(0,0,4,4,'#e89b4f',ink,1.4); oval(0,0,1.5,1.5,ink);
      c.restore();
    }
    function lighthouse() {
      poly([-13,0,-7,-43,7,-43,13,0,0,2],cream,ink,1.8);
      for (let h=0;h<2;h++) {
        let u=-36+h*19, r=7.5+h*2.7;
        poly([-r,u,r,u,r+1.5,u+10,-r-1.5,u+10],town.roof,null);
      }
      poly([4,-42,6,-42,12,0,6,0],'#75352b45',null);
      rect(-7,-55,14,12,'#ffcd58',ink,1.8);
      const sweep = Math.sin(t*1.65);
      if (wet>.05) {
        c.save(); c.globalAlpha *= wet*.56;
        poly([0,-50,42*sweep,-58,42*sweep,-43,0,-47],'#fff4a8',null);
        c.restore();
      }
      line([0,-55,0,-43],ink,1.4);
      poly([-10,-54,0,-63,10,-54],town.roof,ink,1.8);
      rect(-11,-44,22,4,'#34596a',ink,1.4);
      windowPane(0,-24,.9);
      rect(-3,-9,6,10,timber,ink,1.2);
      glow(0,-49,11+6*wet,.63+.23*wet);
      oval(sweep*2,-49,2.3+1.4*wet,3.2+1.1*wet,'#fff6b8');
    }

    function cascade() {
      // Narrow runnel on the terrace widens into a curtain over the cliff.
      poly([30,0,45,2,47,10,37,15,34,19,21,22,25,14,34,10],'#835b40',null);
      line([32,1,37,9,28,15,23,20],'#f4cc88',2);
      oval(22,21,4.6,2.5,'#527079',ink,1.1);
      oval(36,18,4,2.6,'#587f83',ink,1.1);
      if (p<=.02) return;
      c.save();
      c.globalAlpha *= Math.min(1,p*4);
      poly([33,0,43,1,45,10,34,15,33,20,24,22,27,15,36,9],'#52c3bd',null);
      line([42,5,39,11,32,14,29,18],'#b5f6db',1.8);
      const fall = 16+19*wet;
      c.beginPath(); c.moveTo(24,21); c.lineTo(33,18);
      c.bezierCurveTo(37,23,32,31,34,18+fall);
      c.lineTo(30,14+fall); c.lineTo(28,20+fall);
      c.lineTo(25,15+fall); c.lineTo(23,18+fall);
      c.quadraticCurveTo(27,30,24,21);
      finish('#43bccc',null);
      line([24,21,28,20,31,19,34,20],'#dcffeb',2.4);
      line([26,23,27,29,26,13+fall],'#9fe7d2',1.8);
      for (let j=0;j<4;j++) {
        const f=(t*1.12+j*.23)%1;
        const a=26+j*2+.6*Math.sin(f*9);
        line([a,22+f*(fall-4),a+.3,25+f*(fall-4)],'#ecfff8',1.25);
        oval(23+j*3.1,19-f*3,1.3*(1-f),1.2*(1-f),'#e0fff6');
      }
      c.restore();
    }
    function vine(a,b,len,phase) {
      const h=len*(.25+.75*wet);
      const sw=1.5*Math.sin(t*1.6+phase);
      line([a,b,a-1,b+h*.4,a+sw,b+h],ink,1.35);
      for (let j=0;j<5;j++) {
        const f=(j+1)/5, sign=j%2?1:-1;
        const s=(1.03-.5*f)*(.6+.4*wet);
        oval(a+sign*2*s+sw*f,b+h*f,3.4*s,1.85*s,j%2?tip:moss,ink,.55,-sign*.68);
      }
      if (p>.78) oval(a+sw,b+h,1.55,1.55,gold,timber,.6);
    }
    function fence(a,b,n,slant) {
      c.save(); c.translate(a,b);
      for (let i=0;i<2;i++) {
        const v=-2-i*2.7;
        line([0,v,n*6,v+n*slant],timber,1.6);
        line([0,v-.6,n*6,v+n*slant-.6],'#ffd994',.7);
      }
      for (let i=0;i<=n;i++) {
        const h=i*slant;
        line([i*6,h,i*6,h-6.4],ink,2.8);
        line([i*6-.25,h-.7,i*6-.25,h-6.4],'#f9d38c',1.65);
      }
      c.restore();
    }
    function flowers(a,b,i) {
      const q=Math.min(1,Math.max(0,(p-(i*7%18)/26)*3.1));
      const d=(1.1*Math.sin(t*1.85+i)+.5)*q;
      line([a-2,b-2,a,b,a+2,b-3],moss,1.2);
      if (q<=0) return;
      const top=b-6*q;
      line([a,b,a+d,top],leaf,1.2);
      oval(a-1,b-2*q,2.2*q,1.1*q,leaf,null,1,.65);
      const bloom=['#fe6254','#fffbe1','#ffc638','#fc8970'][(i+k)%4];
      oval(a+d,top,2.4*q,2.2*q,bloom,timber,.45);
      oval(a-1.6*q+d,top-.9*q,1.3*q,1.2*q,bloom);
      oval(a+1.1*q+d,top-1.6*q,1.2*q,1.2*q,bloom);
      oval(a+d,top,.9*q,.9*q,i%4===2?timber:'#ffeb9c');
    }
    function bush(a,b,s) {
      c.save(); c.translate(a,b); c.scale(s,s*(.63+.37*wet));
      c.beginPath(); c.moveTo(-10,0);
      c.bezierCurveTo(-11,-5,-8,-8,-5,-7);
      c.bezierCurveTo(-4,-13,4,-13,5,-7);
      c.bezierCurveTo(9,-8,12,-3,10,0);
      c.quadraticCurveTo(0,3,-10,0); finish(leaf,ink,1.4);
      oval(-1,-7,4.4,3.7,tip);
      oval(-6,-4,3.2,2.6,tip);
      oval(5,-3,3.4,3,tip);
      line([-4,-8,-2,-9],sun,1.45);
      if (p>.35) {
        oval(-5,-4,1.45,1.55,cream); oval(2,-7,1.4,1.5,'#ffb4a1');
        oval(5,-3,1.5,1.5,'#fc5b41');
      }
      c.restore();
    }
    function butterfly(a,b,phase) {
      c.save();
      c.translate(a+5*Math.sin(t*1.45+phase),b+3*Math.sin(t*2.35+phase));
      c.rotate(.38*Math.sin(t*3+phase));
      const size=Math.min(1,(p-.73)*5);
      const wing=.35+.65*Math.abs(Math.sin(t*8+phase));
      c.scale(size,size);
      oval(-1.7*wing,-1,2.3*wing,2.7,gold,timber,.7,-.6);
      oval(1.7*wing,-1,2.3*wing,2.7,cream,timber,.7,.6);
      line([0,-1.3,0,1.7],ink,1.15);
      c.restore();
    }

    // Narrow tips give the four foundations different profiles.
    const toe = [-7,6,-13,1][k], spur=[-53,43,-59,52][k];
    const dir = spur<0?-1:1;
    poly([spur-dir*10,26,spur+dir*11,21,spur+dir*5,38,spur-dir*3,45],'#294e5f',ink,1.6);
    poly([spur-dir*7,30,spur+dir*5,29,spur-dir*3,43],'#457585',null);
    // The broken basalt underside and two shelves of turf.
    poly([-92,4,-86,23,-68,34,-53,35,-39,49,-18,52,toe,61,11,57,20,47,38,47,51,36,68,34,81,22,91,5,0,-12],'#275264',ink,2.4);
    poly([-90,7,-85,22,-68,32,-62,21,-45,15],'#548387',null);
    poly([-62,19,-53,34,-39,47,-31,30,-35,16],'#3c727f',null);
    poly([-39,47,-19,50,toe,59,-14,34,-31,28],'#437784',null);
    poly([-11,23,toe,59,9,55,18,40,9,21],'#326575',null);
    poly([10,55,19,45,36,45,51,33,45,17,25,30],'#203f54',null);
    poly([48,31,68,32,79,20,83,10,56,15],'#386470',null);
    poly([-83,19,-69,31,-63,23,-72,20],'#75a29b',null);
    poly([-55,24,-40,42,-44,27],'#60938e',null);
    poly([-34,34,-27,46,-19,49,-23,34],'#598e8e',null);
    poly([7,29,12,39,6,52,21,42,23,25],'#477781',null);
    poly([54,23,62,32,70,23],'#518489',null);
    line([-62,22,-57,30,-52,32,-49,37],ink,1.3);
    line([-38,45,-34,36,-38,30],ink,1.1);
    line([-15,31,-11,44,-4,49],ink,1.1);
    line([4,53,10,46,13,39],ink,1.2);
    line([45,37,48,30,54,24],ink,1.1);
    line([-29,36,-27,40],'#8caf9f',1.2);
    line([-78,23,-73,26],'#9ec3a8',1.3);
    line([17,34,14,39],'#699d99',1.4);
    poly([-94,0,-89,15,-70,23,-40,25,-20,32,8,31,29,25,53,24,76,19,92,10,94,0],moss,ink,1.8);
    poly([-94,0,-79,-12,-49,-17,-15,-22,27,-22,64,-15,85,-9,94,0,82,10,56,16,30,18,7,24,-19,24,-44,18,-70,16,-88,9],turf,ink,1.8);
    line([-90,1,-79,8,-62,12,-43,13,-19,20,6,20],sun,3);
    line([-84,14,-72,18,-57,19],'#f2c573',1.1);
    line([-32,24,-17,28,-6,28],turf,2.1);
    line([45,20,62,18,78,13],turf,1.9);
    vine(-66,17,14,k); vine(-35,20,20,k+1);
    vine(-29,21,12,k+2); vine(6,24,19,k+4);
    vine(58,16,15,k+5); vine(65,15,9,k+7);
    // Short, scattered brush marks follow the contours of the meadow.
    for (let j=0;j<43;j++) {
      const a=((j*53+13*k)%166)-83;
      const b=((j*41)%21-7)*(1-.006*Math.abs(a));
      line([a,b,a+1.6+j%3,b-.45],j%3?'#fff5b34a':'#5f542c36',1.05);
    }
    c.save(); c.translate(town.x*.75,-4);
    poly([-48,-6,-44,1,-30,5,1,7,34,4,45,1,49,-7],moss,ink,1.3);
    poly([-48,-6,-38,-17,-14,-22,15,-23,43,-17,49,-7,31,-2,0,1,-30,-1],sun,ink,1.35);
    c.restore();
    line([-72,3,-42,1,-15,3,7,5,41,3,68,6],'#f8ce88',4);
    line([7,5,17,10,14,16,2,22],'#f8ce88',5);
    line([14,11,19,12,17,15,12,14],'#be8e58',1.15);
    line([9,17,13,19],'#be8e58',1.1);
    line([4,19,7,21],'#be8e58',1.05);
    if (k===2) cascade();
    fence(-75,4,3,-.25);
    fence(k===2?53:40,9,3,-.7);
    bush(-82,0,.94); bush(82,1,.94);
    tree(-76,-2,.87); tree(72,-3,.99);
    tree(town.x<0?-54:49,-14,1.1);
    for (const h of town.houses) if (h[1]<0) house(...h);
    c.save(); c.translate(town.x,k===2?-4:-13);
    [windmill,clockTower,wheel,lighthouse][k]();
    c.restore();
    for (const h of town.houses) if (h[1]>=0) house(...h);
    tree(-77,9,.65); tree(k===2?-12:32,12,.65); tree(79,7,.58);
    bush(-62,12,.76); bush(k===2?51:44,14,.83);
    bush(-21,17,.67);
    for (let i=0;i<18;i++) {
      const a=-80+i*9.3, b=20-Math.abs(a)*.147+Math.sin(i*1.8)*1.8;
      if (Math.abs(a-6)<4 || (k===2 && Math.abs(a-30)<7)) continue;
      flowers(a,b,i);
    }
    if (p>.73) {
      butterfly(town.x<0?55:-59,-33,k+1);
      butterfly(town.x<0?-81:81,-21,k+4);
    }
    c.restore();
  };
})();

/* Wake Cache | Two tides, one landing. All coordinates are native pixels. */
(function () {
  'use strict';
  var W = 480, H = 216, scenes = new WeakMap();

  function paper(canvas) {
    var sheet = canvas.ownerDocument.createElement('canvas');
    sheet.width = W;
    sheet.height = H;
    return sheet;
  }

  function paint(canvas, future, s, t, layer) {
    var c = canvas.getContext('2d'), seed = 1559, tide = future ? 113 : 124;
    var ink = future ? '#0a102d' : '#332745';
    var dark = future ? '#141e45' : '#553654';
    var edge = future ? '#57e9e5' : '#ffba73';
    var cream = future ? '#c1fff0' : '#fff1be';
    var coral = future ? '#f26daf' : '#ec5b50';
    var accent = ({pink:'#ff84bd',sky:'#72eaff',gold:'#ffd071'})[s.color] || (future ? '#86ffe6' : '#ffcb68');
    var sun = 183, skyY = future ? 62 : 83;
    c.imageSmoothingEnabled = false;

    function rnd(n) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return Math.floor(seed / 4294967296 * n);
    }
    function box(x,y,w,h,col) {
      c.fillStyle = col;
      c.fillRect(Math.round(x),Math.round(y),w,h);
    }
    function line(x,y,X,Y,col,width) {
      var dx=X-x, dy=Y-y, n=Math.max(Math.abs(dx),Math.abs(dy),1);
      for (var k=0;k<=n;k++) box(x+dx*k/n,y+dy*k/n,width||1,width||1,col);
    }
    function oval(x,y,rx,ry,col) {
      for (var j=-ry;j<=ry;j++) {
        var dx=Math.round(rx*Math.sqrt(1-j*j/(ry*ry)));
        box(x-dx,y+j,dx*2+1,1,col);
      }
    }
    function grad(y,Y,stops) {
      var g=c.createLinearGradient(0,y,0,Y);
      stops.forEach(function (col,i) { g.addColorStop(i/(stops.length-1),col); });
      box(0,y,W,Y-y,g);
    }
    function glow(x,y,r,col) {
      var g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,col); g.addColorStop(1,col.slice(0,7)+'00');
      box(x-r,y-r,2*r,2*r,g);
    }
    function rope(x,y,X,Y,sag,col) {
      for (var j=x;j<=X;j++) {
        var a=(j-x)/(X-x);
        box(j,y+(Y-y)*a+sag*4*a*(1-a),1,1,col);
      }
    }
    function ring(x,y,r,base,trim) {
      for (var j=0;j<64;j++) {
        var a=j*Math.PI/32;
        box(x+r*Math.cos(a)-1,y+r*Math.sin(a)-1,3,3,(j+3)%16<6?trim:base);
      }
    }
    function star(x,y,col) {
      box(x-2,y,5,1,col); box(x,y-2,1,5,col); box(x,y,1,1,cream);
    }
    function cloud(x,y,w,h) {
      var p=future ? ['#282d61','#35396e','#48497e','#5b639b'] : ['#a86099','#d37099','#f28b91','#ffca9b'];
      var parts=[];
      for (var j=0;j<13;j++) {
        var f=j/12;
        var r=2+Math.floor(h*(.5+rnd(55)/100)*Math.sin(Math.PI*f));
        parts.push([x+Math.round(w*f),y-rnd(4)-Math.floor(r*.6),4+rnd(9)+Math.round(w/14),r]);
      }
      for (var z=3;z>=0;z--) {
        parts.forEach(function (a) {
          oval(a[0]-z*2,a[1]+z*2,a[2],a[3],p[z]);
        });
      }
      box(x-24,y+4,w+44,2,p[2]); box(x-18,y+6,w+29,1,p[3]);
      for (var n=0;n<parts.length;n+=2) {
        var a=parts[n];
        oval(a[0]+2,a[1]+3,Math.floor(a[2]*.8),Math.ceil(a[3]*.6),p[1]);
        box(a[0]-a[2],y+3,a[2],1,p[3]);
      }
      for (var l=0;l<10;l++) box(x+rnd(w+32)-23,y+8+rnd(6),3+rnd(25),1,p[3]);
    }
    function sky() {
      grad(0,tide,future ? ['#090f31','#20245a','#493977','#69609a','#e48fa7'] :
        ['#68509c','#b36dab','#ed849a','#ffad7e','#ffda91']);
      glow(sun,skyY,110,future ? '#548ee54a' : '#ffbe6d9c');
      for (var j=0;j<126;j++) {
        var x=rnd(W), y=rnd(88);
        if (future) {
          if (j%25===1) star(x,y,'#8dccf7');
          else box(x,y,1,1,j%3?'#668bcc':'#a7f3ff');
        } else box(x,y+21,rnd(7)+1,1,'#ffbca126');
      }
      cloud(-20,26,99,19); cloud(88,53,40,9); cloud(263,36,112,23); cloud(412,15,66,14);
      cloud(224,72,48,9); cloud(-30,71,81,12);
      glow(sun,skyY,57,future ? '#6fe9ff66' : '#ffed81ae');
      oval(sun,skyY,22,22,future ? '#88dfef' : '#ffeb9e');
      oval(sun,skyY-2,21,20,future ? '#c0fff0' : '#fff6c1');
      if (future) {
        oval(sun+7,skyY-6,19,19,'#373471');
        glow(sun+7,skyY-6,19,'#66519960');
        for (x=126;x<242;x++) {
          var orbit=(x-sun)/58;
          if (Math.abs(orbit)>.34) box(x,skyY-17*orbit-6*Math.sqrt(1-orbit*orbit),1,1,'#80e7ff67');
          box(x,skyY-17*orbit+6*Math.sqrt(1-orbit*orbit),1,1,'#7dfdffae');
        }
        star(224,54,'#9bfff8');
      } else {
        for (var b=0;b<5;b++) box(161+b,90+b*3,45-2*b,1,'#ffb672ac');
      }
      for (j=0;j<20;j++) {
        x=108+rnd(117); y=skyY+6+rnd(24);
        box(x,y,6+rnd(44),1+rnd(2),future?'#7273a574':'#ffb47c9c');
      }
      for (j=0;j<2;j++) {
        for (x=0;x<W;x++) {
          y=Math.floor(tide-10+j*7+Math.sin(x*.042+j*4)*4+Math.sin(x*.097)*2-9*Math.cos(x/44));
          box(x,y,1,tide-y,future?(j?'#283367':'#50477d'):(j?'#96628a':'#c47a93'));
        }
      }
      for (x=0;x<W;) {
        var w=3+rnd(7),h=2+rnd(9);
        if (x<123 || x>233) h+=rnd(10);
        box(x,tide-h,w,h,future?'#182758':'#845577');
        if (rnd(3)===0) box(x+1,tide-h-3,1,4,ink);
        if (rnd(2)) box(x+1,tide-h+2,2,1,edge);
        x+=w+1;
      }
    }
    function tower(x,top,w) {
      var h=tide-top, half=Math.floor(w/2);
      box(x+half,top-12,1,13,'#635e9f');
      box(x+half,top-13,1,2,coral);
      box(x+3,top-5,w-6,7,'#284576');
      box(x,top,w,h,'#12244f'); box(x+1,top,half,h,'#215080');
      box(x,top,w,2,'#83fff2'); box(x,top,1,h,'#53b9d1');
      box(x+w-3,top+3,1,h-3,'#57468b');
      for (var y=top+5;y<tide-1;y+=4) {
        if (rnd(3)) box(x+2,y,half-2,1,rnd(3)?'#4ebed5':'#497aae');
        if (rnd(3)) box(x+half+2,y,2,1,rnd(4)?'#638cd3':coral);
      }
      glow(x+half,top,17,'#44e8ff40');
    }
    function shore() {
      if (future) {
        [[2,54,23],[30,35,16],[48,64,16],[70,72,24],[95,62,12],[113,88,14],
          [237,82,17],[256,57,15],[277,69,21],[301,30,18],[322,46,16],[342,68,31],[385,42,19],[410,27,23],[443,60,21],[465,33,17]].forEach(function(a){tower(a[0],a[1],a[2]);});
        [38,310,422].forEach(function(x,i) {
          var y=[44,39,35][i];
          for (var u=-20;u<=20;u++) {
            var d=Math.round(4*Math.sqrt(1-u*u/400));
            box(x+u,y+d,1,1,'#77ffeb');
            if (Math.abs(u)>10) box(x+u,y-d,1,1,'#52b3de');
          }
          glow(x,y,27,'#65ffe52c');
        });
        // A pair of transit decks among the old radio pylons.
        for (var v=0;v<134;v++) {
          var level=67+Math.floor(v*v/740);
          box(v,level,1,6,'#16204b'); box(v,level,1,1,'#7ffff2');
          box(v,level+4,1,1,'#538ed4');
          if (v%26===9) box(v,level+6,3,tide-level-6,'#142550');
        }
        box(62,41,3,27,'#276da3'); box(63,24,1,29,edge);
        for (var r=0;r<4;r++) {
          var span=5+r*3;
          box(64-span,39+r*6,span*2,4,'#254e83');
          box(64-span,39+r*6,span*2,1,r===1?coral:cream);
        }
        glow(64,43,26,'#2bfaff47');
        for (var u=0;u<50;u++) {
          box(282+u,38+u+Math.floor(u/3),1,3,'#334585');
          box(282+u,38+u+Math.floor(u/3),1,1,edge);
        }
        box(280,36,3,61,'#20568d'); box(280,36,1,61,'#79fff0');
        box(278,32,7,5,edge); glow(281,34,13,'#4fffee70');
      }
      for (var k=0;k<8;k++) {
        var bx=267+k*28, by=tide-10-rnd(5);
        var wall=future?'#202c53':['#e59178','#b66872','#f3ac7f'][k%3];
        box(bx,by,24,16,wall); box(bx+15,by,9,16,dark);
        box(bx+17,by-9,3,8,dark);
        for (var i=0;i<10;i++) {
          box(bx-2+i,by-i,28-i*2,1,ink);
          box(bx+i,by-i,13-i,1,future?'#357497':'#ac4e5e');
          box(bx-2+i,by-i,2,1,edge);
        }
        box(bx+3,by+3,7,6,ink); box(bx+4,by+4,2,4,cream); box(bx+7,by+4,2,4,edge);
        box(bx+16,by+3,5,11,ink);
      }
      box(261,tide-3,219,4,ink);
      for (var p=264;p<W;p+=8) box(p,tide-4,5,1,edge);
      // The beacon on the end of the breakwater is slowly going under.
      var base=tide-3;
      for (var n=0;n<49;n++) {
        var rise=Math.floor(6*Math.sin(n/16))+rnd(3);
        box(214+n,base-rise,1,rise+4,dark);
      }
      for (var row=0;row<21;row++) {
        var dx=Math.floor(row/7);
        box(230-dx,92+row,8+dx*2,1,ink);
        box(231-dx,92+row,5+dx,1,row>7&&row<13?coral:cream);
      }
      box(227,90,14,3,ink); box(229,83,10,7,ink);
      box(231,84,6,5,cream); box(233,84,1,5,edge);
      box(227,82,14,2,ink); box(230,80,8,2,dark); box(233,76,2,5,ink);
      glow(234,86,16,future?'#57ffeb83':'#ffb65c7d');
      if (!future) {
        box(227,113,14,4,dark); box(232,110,3,6,ink);
        for (var m=0;m<8;m++) {
          var px=282+23*m;
          box(px,78-rnd(7),1,37,dark);
          if (m<7) rope(px,82,px+23,82,4,dark);
        }
      }
    }
    function sea() {
      grad(tide,H,future ? ['#34739a','#243c74','#17295b','#111b42'] :
        ['#f49983','#c6708d','#804f87','#3c396e']);
      // Reflect the actual skyline, compressing it into broken horizontal facets.
      c.globalAlpha=.48;
      for (var j=0;j<H-tide;j++) {
        var drift=(rnd(5)-2)*Math.floor(1+j/16);
        c.drawImage(canvas,0,Math.max(0,tide-1-Math.floor(j*.93)),W,1,drift,tide+j,W,1);
      }
      c.globalAlpha=1;
      for (j=0;j<950;j++) {
        var x=rnd(W), yy=tide+rnd(H-tide), w=1+rnd(5+Math.floor((yy-tide)/7));
        box(x,yy,w,1,rnd(2)?(future?'#76daf135':'#ffcf984e'):'#241f583b');
      }
      glow(sun,tide+14,63,future?'#4ef5ed41':'#ffbd687f');
      for (j=0;j<170;j++) {
        var d=rnd(H-tide), span=13+Math.floor(d/3);
        box(sun+rnd(span*2)-span-4,tide+d,1+rnd(14),1,
            j%3 ? (future?'#7bfff086':'#ffd78fa0') : cream);
      }
      if (future) {
        [10,37,64,100,234,264,281,310,349,420].forEach(function(col,k) {
          var light=(k===3||k===7)?'#ff65bc':'#44fff2';
          glow(col,tide+4,29,light+'47');
          for (var n=0;n<50;n++) {
            var dist=rnd(79), wig=3+Math.floor(dist*.17);
            box(col+rnd(wig*2)-wig-2,tide+dist,1+rnd(9),1,light+(n%4?'63':'bc'));
          }
        });
      }
      for (j=0;j<120;j++) {
        var depth=rnd(69), start=rnd(W), lineY=H-depth;
        var len=2+rnd(15);
        box(start,lineY,len,1,'#191d4b68');
        box(start+len-3,lineY-1,4,1,future?'#6cd7f179':'#ffbaa387');
      }
    }
    function boat(x,y) {
      var white=future?'#91bfcf':'#ffe0ab', band=future?'#2cd4d2':'#cf4c4a';
      oval(x+59,y+2,72,3,'#211d493f');
      for (var j=0;j<10;j++) box(x+rnd(83),y+4+rnd(13),rnd(38)+6,1,j%3 ? '#30214e85':band);
      box(x+59,y-56,2,34,ink); box(x+51,y-48,18,1,ink);
      line(x+60,y-51,x+12,y-19,dark); line(x+60,y-51,x+105,y-21,dark);
      box(x+60,y-57,2,2,cream);
      box(x+61,y-55,12,5,coral); box(x+70,y-54,5,2,coral);
      for (j=0;j<5;j++) {
        var puff=Math.floor((j*5+t*3)%25);
        oval(x+34-puff,y-49-Math.floor(puff/2),2+Math.floor(puff/3),2+Math.floor(puff/5),future?'#7cd6f228':'#89476b35');
      }
      box(x+30,y-44,10,17,ink); box(x+31,y-41,8,7,band); box(x+31,y-38,8,2,cream);
      box(x+42,y-39,45,14,ink); box(x+44,y-38,41,12,white);
      for (j=0;j<6;j++) box(x+46+j*6,y-36,5,6,j===5||s.photo?cream:dark);
      box(x+39,y-41,50,3,ink); box(x+40,y-41,47,1,edge);
      box(x+9,y-27,96,16,ink); box(x+11,y-26,92,14,white);
      for (j=0;j<12;j++) {
        box(x+14+j*7,y-24,5,7,ink);
        box(x+15+j*7,y-23,3,5,j%4===0 ? cream : future?'#45c5d3':'#845678');
      }
      box(x+6,y-29,103,3,band);
      box(x+8,y-32,81,1,white);
      for (j=0;j<12;j++) box(x+9+7*j,y-32,1,3,white);
      box(x+102,y-21,17,1,ink);
      for (j=0;j<4;j++) box(x+103+j*5,y-20,1,5,ink);
      box(x,y-15,122,4,white);
      for (j=0;j<13;j++) {
        box(x+j,y-12+j,122-j*2,1,j<9?ink:band);
      }
      for (j=0;j<6;j++) box(x+15+17*j,y-9,3,2,edge);
      box(x+110,y-20,1,7,ink); box(x+109,y-21,3,2,cream);
      ring(x+29,y-13,4,coral,cream); ring(x+94,y-13,4,coral,cream);
      glow(x+110,y-21,12,'#fffaae54');
      if (future || s.ending==='home') {
        box(x+4,y-15,115,2,accent);
        glow(x+75,y-20,31,accent+'51');
        glow(x+112,y-20,16,accent+'80');
      }
      box(x-4,y,136,1,cream);
    }
    function flags() {
      var hues=future ? ['#4de5de','#8a78dc','#eb72b5','#aaffff'] : ['#fa514b','#ffd45d','#3caeaf','#fef1bc'];
      // Stitched pennants suspended between the two piles closest to shore.
      for (var n=0;n<3;n++) {
        var x=[10,71,134][n], y=[152,179,194][n]+(future?10:0);
        if (n) {
          var lastX=[10,71][n-1], lastY=[152,179][n-1]+(future?10:0);
          rope(lastX,lastY+6,x,y+6,10,ink);
          rope(lastX,lastY+7,x,y+7,10,ink);
          for (var k=1;k<5;k++) {
            if (future && !s.photo && (k+n)%2) continue;
            var f=k/5, sx=lastX+f*(x-lastX), sy=lastY+7+f*(y-lastY)+40*f*(1-f);
            for (var j=0;j<10;j++) {
              box(sx-5+Math.floor(j/2),sy+j,10-2*Math.floor(j/2),1,hues[(n+k)%4]);
            }
            box(sx-4,sy,7,1,cream);
          }
        }
        box(x-5,y,13,65,ink); box(x-3,y+1,6,63,dark);
        box(x-6,y,15,4,ink); box(x-4,y,11,1,edge); box(x+5,y+1,1,30,edge);
        for (var v=0;v<3;v++) box(x-6,y+6+v*3,15,2,v===0?cream:future?'#3f708c':'#bd705f');
        for (var i=0;i<5;i++) box(x-3+rnd(7),y+18+rnd(18),1,3+rnd(8),ink);
      }
    }
    function buoy(x,y) {
      box(x-13,y+1,27,2,'#19163f8f');
      box(x-1,y-22,2,18,ink);
      for (var k=0;k<10;k++) box(x+1+k,y-22+Math.floor(k/3),1,7-Math.floor(k*.6),future?edge:coral);
      oval(x,y-3,7,5,ink); oval(x,y-4,6,4,coral);
      box(x-6,y-4,13,2,cream); box(x-3,y-7,3,1,cream);
      box(x-8,y+1,7,1,edge); box(x+3,y,9,1,cream);
      box(x-4,y+4,10,1,coral); box(x-6,y+7,7,1,edge);
      if (s.map) { glow(x,y-22,12,accent+'8e'); star(x,y-22,cream); }
    }
    function wharf() {
      // The quay cat keeps its old seat when the photograph is restored.
      var wood=future?'#294363':'#9b514d', rim=future?'#4487a2':'#df9663';
      function crate(x,y) {
        box(x-8,y+20,50,5,'#12143066');
        box(x,y,39,23,ink); box(x+1,y+1,36,19,wood); box(x+29,y+2,8,19,dark);
        for (var j=0;j<4;j++) {
          box(x+1,y+2+5*j,36,1,ink); box(x+1,y+3+5*j,27,1,rim);
        }
        line(x+3,y+19,x+25,y+3,ink,3); line(x+3,y+18,x+25,y+2,rim,2);
        box(x+1,y,37,2,rim); box(x+1,y+2,3,19,wood);
        box(x+26,y+1,3,20,wood); box(x+26,y+1,1,20,rim);
        box(x+2,y+2,1,1,cream); box(x+26,y+18,1,1,cream);
      }
      crate(428,164); crate(387,174);
      if (!future || s.photo) {
        var fur=future?'#4acec9':ink;
        if (future) glow(403,164,22,'#60fff88c');
        oval(405,167,7,6,fur); oval(401,162,5,8,fur);
        box(396,163,3,11,fur); box(395,172,8,2,fur);
        oval(399,155,6,5,fur); box(394,148,2,6,fur); box(402,149,2,5,fur);
        box(396,150,2,3,fur); box(401,150,2,3,fur);
        box(393,154,2,3,edge); box(396,155,2,1,cream); box(397,160,8,2,coral);
        line(409,170,418,171,fur,3); line(418,171,420,163,fur,3);
        box(419,161,3,4,cream); box(398,163,2,6,cream);
        if (future) for (var k=151;k<174;k+=3) box(394,k,21,1,'#15357149');
      }
      if (future) {
        for (var p=0;p<19;p++) box(378+rnd(81),187+rnd(15),5+rnd(14),1,p%2?'#235480':'#4a9eb0');
      } else {
        for (var u=0;u<3;u++) {
          oval(360,192-u*3,16,5,ink); oval(360,191-u*3,14,4,rim); oval(360,191-u*3,10,2,dark);
        }
        rope(360,185,390,198,6,rim); rope(360,186,390,199,6,rim);
      }
    }
    function pier() {
      var deck=future?166:150;
      for (var y=deck;y<H;y++) {
        var start=317-Math.floor((y-deck)*1.48);
        box(start,y,W-start,1,future?'#1f3554':'#96535f');
        if ((y-deck)%8===0) box(start,y,W-start,2,ink);
        if ((y-deck)%8===2) box(start,y,W-start,1,future?'#427595':'#e98e70');
        box(start-5,y,6,1,ink);
        if (rnd(2)) box(start+rnd(112),y,6+rnd(30),1,dark);
      }
      for (var x=310;x<W;x+=32) box(x,deck-15,8,16,ink);
      box(299,deck-18,181,9,ink); box(299,deck-18,181,2,edge);
      box(302,deck-15,178,2,dark);
      for (x=304;x<478;x+=17) {
        box(x,deck-14,2,2,edge);
        line(x,deck-10,x+12,deck-1,ink,2);
      }
      for (x=335;x<505;x+=43) line(x,deck,x-59,215,ink);
      if (future) {
        // The last few courses of decking are visible under the moving tide.
        for (var a=deck-5;a<H;a++) {
          var ax=324-Math.floor((a-deck)*1.48)+rnd(7);
          box(ax,a,W-ax,1,a%6===0?'#3d90b5ad':'#163560aa');
          box(ax+rnd(123),a,4+rnd(30),1,a%3?'#1b4573':'#53bdcd');
        }
      }
      var last;
      [[320,deck-21],[281,deck+6],[227,198]].forEach(function(a) {
        var x=a[0], y=a[1];
        if (last) {
          rope(x,y+6,last[0],last[1]+6,13,ink);
          rope(x,y+7,last[0],last[1]+7,13,ink);
        }
        box(x-4,y,10,36,ink); box(x-3,y+1,3,31,dark);
        box(x-5,y,12,3,ink); box(x-4,y,10,1,edge);
        box(x-5,y+5,12,2,future?'#40849a':'#c27864');
        last=a;
      });
    }
    function booth() {
      var foot=future?148:136, wall=future?'#224564':'#c2695a', trim=future?'#427c91':'#f1ae72';
      box(400,29,2,33,ink); box(395,37,12,1,ink); box(392,42,18,1,ink);
      line(385,56,400,34,ink); line(400,34,418,56,ink);
      box(398,28,5,3,s.radio?accent:coral);
      rope(401,39,484,20,19,ink);
      for (var k=1;k<8;k++) {
        var f=k/8, fx=401+83*f, fy=39-19*f+76*f*(1-f);
        box(fx,fy,1,4,ink); box(fx-1,fy+3,3,3,s.lit?cream:dark);
        if (s.lit) glow(fx,fy+4,7,accent+'7a');
      }
      box(369,83,93,foot-82,ink); box(372,86,86,foot-88,wall);
      for (var j=88;j<foot-1;j+=5) box(372,j,86,1,dark);
      box(428,83,30,foot-84,dark);
      box(370,85,4,foot-84,trim); box(425,84,4,foot-83,trim);
      box(457,85,3,foot-84,ink);
      box(376,92,46,29,ink); box(378,94,42,24,trim); box(380,96,38,21,ink);
      if (s.lit || !future) {
        box(381,97,36,19,s.lit?'#f68c46':'#975374');
        box(382,98,34,12,s.lit?accent:'#d87673');
      }
      box(397,95,3,23,ink); box(379,107,39,2,dark);
      box(373,118,52,5,ink); box(374,118,50,2,cream);
      box(432,93,20,foot-93,ink); box(434,95,16,foot-96,wall);
      box(436,98,12,14,dark); box(446,118,2,2,cream);
      ring(444,113,8,coral,cream);
      box(361,80,107,7,ink);
      for (j=0;j<24;j++) {
        var left=360+j, len=109-j*2;
        box(left,80-j,len,1,j%5===0?ink:future?'#243967':'#91445c');
        box(left,80-j,Math.floor(len*.6),1,j%5===0?dark:future?'#30557b':'#c75357');
        box(left,80-j,3,1,trim);
      }
      box(380,55,66,4,ink); box(382,55,61,1,edge);
      for (var tile=0;tile<5;tile++) {
        var xx=380+tile*13;
        line(xx,59,xx-17,79,dark);
        line(xx+1,59,xx-16,79,future?'#42819b':'#df7770');
      }
      box(358,80,113,3,ink); box(358,80,110,1,edge);
      for (j=0;j<8;j++) {
        box(374+j*6,86,6,6,j%2?coral:cream);
        box(375+j*6,92,4,2,j%2?coral:cream);
      }
      if (future) {
        for (j=0;j<43;j++) {
          var sx=373+rnd(83);
          box(sx,129+rnd(17),1+rnd(7),1,j%3?dark:'#337292');
        }
        box(365,143,109,3,'#2c6987'); box(372,143,56,1,edge); box(444,146,34,1,edge);
        line(412,100,405,104,'#6582ae'); line(405,104,415,112,'#6582ae');
      }
      if (s.photo) {
        box(383,99,10,13,cream); box(384,100,8,9,'#b67b99');
        box(384,106,8,3,'#467794'); box(385,101,3,3,'#ffde87'); box(387,98,2,3,coral);
      }
      if (s.ending==='home') {
        box(405,110,9,7,dark); oval(409,106,3,4,ink);
        box(412,106,1,2,cream); glow(405,109,23,'#ffc47149');
      }
      // The lantern is the common registration point for the two photographs.
      box(352,84,20,3,ink); line(355,85,370,97,ink,2); box(353,86,3,7,ink);
      box(348,92,13,12,ink); box(346,92,17,2,ink); box(350,90,9,2,ink);
      box(350,94,9,8,s.lit?accent:future?'#416781':'#ce7650');
      box(352,94,2,7,s.lit?'#fffbd1':future?'#84cacc':'#ffad65');
      box(349,103,11,2,ink); box(353,105,3,2,ink);
      if (s.lit) {
        glow(354,98,31,accent+'a1'); glow(354,98,14,accent+'cc');
        box(352,95,5,6,'#fffbd3');
      }
    }
    // The guestbook stamp changes the actual use of the landing in 2087.
    function landing() {
      if (!future || !s.ending) { booth(); return; }
      if (s.ending==='home') {
        // Slip the booth out of its old foundations and onto a barge.
        c.save(); c.translate(-79,-3);
        box(344,145,131,5,ink); box(344,145,129,2,cream);
        for (var y=0;y<13;y++) {
          box(345+y,150+y,130-2*y,1,y<8?'#263055':'#bd4a67');
        }
        for (var j=0;j<7;j++) box(364+14*j,152,5,3,accent);
        box(346,163,122,1,'#93f1d9'); box(359,166,63,1,'#6cebdd');
        ring(366,152,5,coral,cream); ring(453,152,5,coral,cream);
        booth(); c.restore();
        return;
      }
      booth();
      if (s.ending==='private') {
        box(372,86,54,31,'#15133ab3');
        for (var j=0;j<7;j++) box(378+j*7,95,2,21,'#304363');
        oval(411,69,8,8,accent); oval(415,66,8,8,'#252e59');
        glow(410,68,17,accent+'43');
        return;
      }
      // The old roof carries a glowing 04 and a row of destinations.
      box(384,59,55,18,ink); box(385,60,53,16,accent); box(386,61,51,14,'#192449');
      box(390,64,8,9,cream); box(392,66,4,5,ink);
      box(400,64,2,5,cream); box(406,64,2,9,cream); box(400,68,8,2,cream);
      for (var k=0;k<3;k++) {
        box(412,64+3*k,3,2,k===0?accent:edge);
        box(418,64+3*k,17-k*2,1,k===0?cream:'#87e0dd');
      }
      glow(412,66,31,accent+'3d');
      for (var i=0;i<4;i++) {
        var px=315+i*12, py=154-(i%2)*3;
        oval(px,py-15,3,3,'#fec399');
        box(px-4,py-18,8,2,ink); box(px-3,py-20,6,3,ink);
        box(px-3,py-12,7,9,[coral,edge,accent,'#a896ef'][i]);
        box(px-2,py-3,2,5,ink); box(px+2,py-3,2,5,ink);
      }
    }
    function signals() {
      if (s.radio) {
        c.save();
        if (future && s.ending==='home') c.translate(-79,-3);
        glow(400,29,12,accent+'78'); star(400,29,cream);
        for (var wave=0;wave<3;wave++) {
          var radius=5+(Math.floor(t*5)+wave*5)%15;
          for (var n=-radius;n<=radius;n++) {
            var x=Math.round(radius*Math.cos(n/radius)), y=Math.round(radius*Math.sin(n/radius));
            box(400+x,29+y,1,1,accent); box(400-x,29+y,1,1,accent);
          }
        }
        c.restore();
      }
      if (s.ending==='public') {
        for (var k=0;k<16;k++) {
          var lx=21+(k*83)%439+Math.round(4*Math.sin(k+t*.6));
          var ly=92-Math.floor((k*37+t*3)%98);
          glow(lx,ly,10,accent+'83'); box(lx-2,ly-2,5,5,accent);
          box(lx-1,ly-1,3,3,cream); box(lx-1,ly+3,3,1,ink);
        }
      } else if (s.ending==='private') {
        // A single folded letter drifts alongside the returning boat.
        var py=161+Math.round(Math.sin(t*2)), px=158+Math.round(3*Math.sin(t*.6));
        glow(px,py,22,accent+'92');
        for (var fold=0;fold<6;fold++) box(px-10+fold,py+fold,21-2*fold,1,fold<3?cream:accent);
        line(px-5,py,px+2,py-6,cream); line(px+2,py-6,px+6,py,cream);
        box(px-6,py+7,15,1,accent);
      } else if (s.ending==='home') {
        for (var k2=0;k2<8;k2++) {
          var hx=151+k2*19, hy=144+Math.round(Math.sin(k2*.66)*5);
          glow(hx,hy,8,accent+'93'); star(hx,hy,accent);
        }
      }
    }
    function motion() {
      for (var j=0;j<46;j++) {
        var x=rnd(W), y=tide+3+rnd(H-tide-5);
        var f=Math.sin(t*2.7+j*7.9);
        if (x<300-(y-tide)*.77 && f>.18) box(x+3*f,y,1+Math.floor(f*6),1,j%4?edge:cream);
      }
      if (future) {
        var railX=Math.floor((t*6+43)%168)-36;
        for (var car=0;car<34;car++) {
          var tx=railX+car;
          if (tx>=0 && tx<134) {
            var ty=67+Math.floor(tx*tx/740);
            box(tx,ty-4,1,4,'#32578d');
            box(tx,ty-4,1,1,edge); if (car%5) box(tx,ty-3,1,2,cream);
          }
        }
      }
      if (!future || s.map) boat(23,144+Math.round(Math.sin(t*1.6)));
      if (!future || s.photo) {
        for (j=0;j<5;j++) {
          x=111+j*11+Math.round(9*Math.sin(t*.25));
          y=[32,26,38,31,42][j]+Math.round(2*Math.sin(t+j));
          var flap=Math.round(Math.sin(t*3+j));
          line(x-4,y-1-flap,x,y+1,ink); line(x,y+1,x+4,y-1-flap,ink);
        }
      }
      if (s.lit) {
        c.save();
        if (future && s.ending==='home') c.translate(-79,-3);
        glow(354,98,18+Math.round(3*Math.sin(t*3)),accent+'58');
        for (j=0;j<42;j++) {
          var dist=j/42, xx=350-92*dist, yy=tide+1+(future?35:23)*dist;
          box(xx+rnd(14)-9+Math.sin(j+t*2)*3,yy,1+rnd(7),1,j%3?accent+'cd':'#ffffda');
        }
        c.restore();
      }
      buoy(102,177+Math.round(Math.sin(t*1.9)));
      buoy(206,192+Math.round(Math.sin(t*1.6+1)));
      signals();
    }
    if (layer) motion();
    else { sky(); shore(); sea(); pier(); landing(); flags(); wharf(); }
  }

  window.WakeHarbor = function (canvas, year, state, time) {
    var s=state||{}, future=year===2087, ctx=canvas.getContext('2d');
    var key=[year,!!s.lit,!!s.photo,!!s.radio,!!s.map,s.ending,s.color].join('/');
    var saved=scenes.get(canvas);
    if (!saved || key!==saved.key) {
      var sheet=paper(canvas);
      paint(sheet,future,s,0,false);
      saved={key:key, sheet:sheet};
      scenes.set(canvas,saved);
    }
    ctx.save();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='source-over';
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(saved.sheet,0,0);
    paint(canvas,future,s,time||0,true);
    ctx.restore();
  };
}());

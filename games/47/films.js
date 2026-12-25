(() => {
  'use strict';
  const tau = Math.PI * 2, { sin, cos } = Math;
  // Ink, shade, middle distance, mist, zenith, sky, horizon, gleam,
  // paper, gold, vermilion, petal, secondary light.
  const plates = [
    '041526 09263c 104460 24748b 071933 144664 4898a7 5bc7cf c4f7ed 92e6df 388fa7 6db5ca 67d7e6',
    '120e35 241949 44366e 89619a 1c1649 5d458b f99a87 ffa585 fff1bd ffd066 dc4b55 ff967b 51dddb',
    '1c1837 3e2346 773a53 b46056 392147 b64858 ffc46a f99547 fff1bc ffc348 e64135 ff8861 85e1bd',
    '081435 132456 18478a 367fd0 191d63 3956be 65e5e0 52f1cd d9fff5 ffea8c f75589 ffaaa0 57e8ff',
    '21183f 492653 844168 bf6780 353585 8474d0 ffa978 ffce80 fff4ce ffd848 f3444b ff8796 3ce6cd',
    '0b1c2a 103840 195b5b 488783 182447 456993 fbb47e ffad70 fff3c9 ffc149 e75339 ff8660 80ecbf',
    '1b1146 342065 64439b a478cf 291260 824cbb f9a1ae ff9aab fff6ce ffd055 f85774 ff98ca 5ff5ee'
  ].map(row => row.split(' ').map(s => [0,2,4].map(i => parseInt(s.slice(i,i+2),16))));
  const paths = new Map();
  function shape(d) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    return paths.get(d);
  }
  function noise(n) { const a = sin(n * 78.233 + 4.12) * 43758.545; return a - Math.floor(a); }

  window.drawFilm = function drawFilm(c, level, time, lit) {
    const scene = Math.max(0, Math.min(5, level | 0)), t = time || 0;
    const k = Math.max(0, Math.min(1, +lit || 0));
    const col = plates[0].map((rgb,i) => 'rgb(' + rgb.map((v,j) => Math.round(v + (plates[scene+1][i][j]-v)*k)).join(',') + ')');
    const [ink,shade,mid,mist,top,sky,rim,glow,paper,gold,red,pink,ice] = col;
    c.save();
    c.lineJoin = c.lineCap = 'round';
    function paint(p, f, s, w) {
      if (f) { c.fillStyle=f; c.fill(p); }
      if (s) { c.strokeStyle=s; c.lineWidth=w || 1; c.stroke(p); }
    }
    const path = (d,f,s,w) => paint(shape(d),f,s,w);
    function oval(x,y,a,b,f,s,w,angle=0) {
      c.beginPath(); c.ellipse(x,y,a,b,angle,0,tau);
      if (f) { c.fillStyle=f; c.fill(); }
      if (s) { c.strokeStyle=s; c.lineWidth=w || 1; c.stroke(); }
    }
    const dot = (x,y,r,f) => oval(x,y,r,r,f);
    function line(x,y,u,v,s,w=1) {
      c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.strokeStyle=s; c.lineWidth=w; c.stroke();
    }
    function box(x,y,a,b,f) { c.fillStyle=f; c.fillRect(x,y,a,b); }
    function fade(a,fn) { const old=c.globalAlpha; c.globalAlpha=old*a; fn(); c.globalAlpha=old; }
    function at(x,y,size,rot,fn) { c.save(); c.translate(x,y); if(rot)c.rotate(rot); c.scale(size,size); fn(); c.restore(); }
    function wash(y,h,...colors) {
      const g = c.createLinearGradient(0,y,0,h);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      return g;
    }
    function aura(x,y,r,color,strength) {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color); g.addColorStop(1,color.replace('rgb(','rgba(').replace(')',',0)'));
      fade(strength,()=>box(x-r,y-r,2*r,2*r,g));
    }
    function star(x,y,r,f) {
      at(x,y,r,0,()=>path('M0 -1 Q.06 -.12 .68 0Q.06 .12 0 1Q-.06 .12 -.68 0Q-.06 -.12 0 -1',f));
    }
    function sun(x,y,r) {
      aura(x,y,r*2.15,glow,.48);
      fade(.26,()=>{oval(x,y,r+6,r+6,null,paper,.85);oval(x,y,r+12,r+12,null,paper,.5);});
      oval(x,y,r,r,wash(y-r,y+r,paper,paper,glow));
    }
    function clouds(seed,y,depth,color) {
      fade(.39,()=>{
        for(let i=0;i<9;i++){
          const x=((noise(i+seed)*1210+4*t)%1210)-165;
          at(x,y+noise(i+seed+27)*depth,.34+noise(i+seed+74)*.72,0,()=>{
            path('M-136 2Q-117 -1 -72 -2Q-63 -16 -37 -11C-27 -44 18 -38 29 -15Q52 -22 64 -6L133 0L42 2L83 6H-67L-33 3Z',color);
            path('M-97 11H-49M-20 13H40M80 9H104',null,color,1.3);
          });
        }
      });
    }
    function flight(x,y,s,count,f) {
      for(let i=0;i<count;i++){
        at(x-20*i+8*sin(t*.4),y+9*sin(i*1.83)-i*1.7,s*(.63+noise(i)*.67),0,()=>{
          c.scale(1,.7+.43*sin(t*3+i*.88));
          path('M-9 -4Q-4 -5 0 -1Q3 -6 10 -5Q4 -4 0 2Q-4 -3 -9 -4',f);
        });
      }
    }
    function pines(x,y,count,height,f,tilt) {
      for(let i=0;i<count;i++){
        at(x+i*15,y+tilt*i+noise(i)*6,(.36+noise(i+89)*.78)*height/60,0,()=>{
          path('M-1 0V-10L-15 -8L-6 -22L-12 -20L-5 -34L-8 -32L0 -60L8 -34L5 -36L12 -21L6 -23L16 -9L1 -11V0Z',f);
        });
      }
    }
    function grass(x,y,n,angle) {
      for(let i=0;i<n;i++){
        at(x+i*12,y+angle*i,.45+noise(i+6)*.8,.4*sin(i*2)+.08*sin(i+t),()=>{
          path('M0 4Q2 -17 -11 -34Q0 -24 1 -12Q3 -45 15 -52Q3 -29 3 -9Q8 -24 23 -27Q10 -17 5 4',ink);
          if(i%3===0){line(1,-5,-4,-41,ink,1.4);oval(-5,-44,2.4,6,ink,null,0,-.16);}
        });
      }
    }
    function hills(y,amp,seed,color) {
      c.beginPath(); c.moveTo(-20,290);
      for(let i=-1;i<=38;i++) c.lineTo(i*25,y+amp*(sin(i*.65+seed)*.39+cos(i*.31+seed)*.41-noise(i+seed)*.46));
      c.lineTo(950,290);c.closePath();c.fillStyle=color;c.fill();
    }
    function water(y,x) {
      box(0,y,900,270-y,wash(y,270,mist,mid,ink));
      for(let i=0;i<100;i++){
        const a=noise(i+6), b=i%3===0;
        const u=(b?x+(noise(i+57)-.5)*(94+130*a):noise(i+57)*900)+5*sin(t+i);
        const v=y+1+a*(269-y);
        fade(b?.65:.28,()=>line(u,v,u+noise(i+9)*(b?54:29)+3,v,b?glow:ice, .65+a*1.3));
      }
    }
    function moonFerry(){
      sun(525,112,89);
      fade(.25,()=>{
        path('M493 36Q540 19 577 53Q537 35 493 36M584 59Q610 82 604 124Q598 76 584 59',glow);
        for(const [x,y,r] of [[552,63,12],[568,76,5],[545,46,3],[587,116,8],[476,77,9],[487,66,4],[588,97,3]])dot(x,y,r,glow);
      });
      clouds(4,64,76,glow);
      flight(675,67,.85,5,shade);
      fade(.2,()=>{ hills(173,40,9,mid); });
      hills(188,37,5,mid);
      pines(0,122,10,57,shade,5.8);pines(759,181,11,45,shade,-4.5);
      path('M0 94L30 99 48 129 93 131 127 158 177 163 212 187 265 193 270 216H0ZM900 123L842 132 810 159 762 166 738 180 668 198 900 215Z',shade);
      at(728,184,.83,0,()=>{
        path('M-18 2L-10 -69H10L18 2ZM-16 -84L0 -97L16 -84ZM-14 -82H14V-64H-14Z',ink);
        box(-8,-81,16,12,paper);box(-1,-81,2,12,shade);
        path('M-8 -53H8L10 -39H-10ZM-12 -25H12L14 -12H-14Z',red);
        line(-19,-66,19,-66,ink,4);aura(0,-75,29,gold,.72);
        fade(.16,()=>path('M-8 -81L-170 -115L-170 -71L-8 -69Z',gold));
      });
      water(196,503);
      fade(.48,()=>path('M308 212Q381 221 542 212L489 220L530 222L420 224L451 228L347 219L388 218Z',ink));
      at(443+6*sin(t*.23),197+1.6*sin(1.3*t),1,.012*sin(t),()=>{
        path('M-122 -26Q-78 -3 73 -15Q104 -17 121 -35Q109 -3 78 7Q-5 18 -89 6Q-116 1 -122 -26',ink,gold,1.5);
        path('M-111 -15Q-45 8 103 -13Q44 6 -68 1Z',mid);
        path('M-30 -12L-33 -140L-28 -141L-26 -13Z',ink);
        path('M-24 -133Q48 -113 83 -36Q53 -44 -23 -25Q-6 -73 -24 -133',wash(-130,-24,red,pink,gold),shade,2);
        path('M-37 -115Q-43 -72 -39 -29Q-73 -36 -98 -27Q-58 -63 -37 -115',wash(-120,-30,pink,red),shade,2);
        path('M-30 -140Q-46 -149 -77 -138L-62 -135L-70 -128Q-47 -139 -30 -134Z',red);
        path('M-21 -114Q24 -93 58 -53M-19 -78Q18 -76 66 -46M-21 -43Q18 -55 71 -42',null,shade,1.3);
        path('M-15 -124Q36 -102 72 -44M-42 -93Q-60 -61 -85 -35',null,gold,1.45);
        star(9,-64,10,paper);
        for(let i=0;i<8;i++)dot(-81+i*22,-6+4*sin(i*.45),1.35,gold);
        path('M-73 -11L-69 -33Q-68 -40 -61 -37L-53 -16Z',ink);
        dot(-65,-42,5,ink);
        line(-72,-29,-112,20,ink,2.4);
        line(95,-20,95,-41,shade,2);dot(95,-42,5,gold);
        aura(95,-42,20,gold,.75);
      });
      path('M0 216Q80 225 160 261L221 270H0ZM900 228Q804 223 721 270H900Z',ink);
      grass(-8,223,13,3.8);grass(757,265,14,-2.5);
    }
    function gear(x,y,r,n,col,rot) {
      at(x,y,r,rot,()=>{
        for(let i=0;i<n;i++){ c.rotate(tau/n);box(-.069,-1.06,.138,.18,col); }
        oval(0,0,.84,.84,null,col,.19);
        for(let i=0;i<6;i++) { c.rotate(tau/6);box(-.045,0,.09,.82,col); }
        oval(0,0,.17,.17,null,col,.1);
      });
    }
    function orchard(){
      sun(617,117,64);clouds(43,54,93,pink);hills(183,28,5,mist);hills(215,28,3,mid);
      for(let i=0;i<13;i++){
        const x=i*79;
        at(x,229-14*sin(i*.77),.43+noise(i+39)*.55,0,()=>{
          path('M-8 0L-3 -74L-24 -98L1 -81L24 -120L5 -71L8 0Z',shade);
          oval(0,-96,37,42,mid);
          oval(-25,-85,24,25,mid);oval(23,-81,20,20,mid);
          for(let j=0;j<6;j++)dot(-30+noise(j+i)*58,-74-noise(j+i*2+2)*46,3,j%2?pink:gold);
        });
      }
      fade(.55,()=>{gear(217,185,69,21,mid,t*.05);gear(713,178,43,14,mid,-t*.07);});
      at(446,244,1,0,()=>{
        path('M-117 10Q-45 -4 -28 -52Q-58 -113 -136 -100Q-164 -101 -183 -146Q-151 -107 -111 -120Q-140 -138 -128 -188Q-119 -133 -81 -126L-98 -158Q-64 -122 -33 -109Q-19 -153 -64 -190Q-5 -161 -2 -122Q28 -180 112 -183Q67 -173 53 -143Q92 -115 153 -167Q150 -135 115 -120Q163 -112 191 -145Q178 -85 76 -107Q43 -109 36 -72Q16 -18 102 7Z',shade);
        gear(-78,-142,57,18,glow,t*.1);gear(28,-151,45,15,gold,-t*.128);gear(101,-97,36,13,pink,t*.16);
        gear(-15,-76,39,14,gold,-t*.12);
        path('M-113 -5Q-19 -20 -10 -67Q-12 -23 23 -6M12 -35Q13 -16 63 -6',null,mist,2);
        at(-78,-142,1,0,()=>{
          dot(0,0,40,ink);oval(0,0,37,37,shade,gold,2);oval(0,0,30,30,null,mist,1);
          for(let i=0;i<24;i++){
            c.rotate(tau/24);line(0,-34,0,i%2?-32:-28,i%2?mist:paper,i%2?1:2.5);
          }
          at(0,0,1,-1.06+t*.03,()=>path('M0 6L-3 -12L0 -21L3 -12Z',glow));
          at(0,0,1,.6+t*.36,()=>path('M0 8L-2 -18L0 -29L2 -18Z',paper));
          dot(0,0,4,gold);
        });
        for(const [x,y,r] of [[28,-151,27],[101,-97,22],[-15,-76,23]]){
          oval(x,y,r,r,null,paper,1);dot(x,y,5,ink);dot(x,y,2,paper);
        }
        for(let i=0;i<56;i++){
          const a=noise(i)*tau,r=.65+noise(90+i)*.38;
          at(cos(a)*180*r,-143+sin(a)*74*r,.65+noise(i+31)*.7,a+.27*sin(t+i),()=>{
            path('M0 0Q-1 -17 27 -9Q17 7 0 0',i%3===0?red:i%3===1?mid:mist);
          });
        }
        for(const [x,y] of [[-172,-96],[-120,-57],[-46,-183],[8,-47],[69,-152],[147,-93],[184,-126]]){
          line(x,y-27,x,y,shade,1.5);aura(x,y,29,gold,.6);dot(x,y,9,red);dot(x-2,y-2,7,gold);dot(x-4,y-4,2,paper);
          oval(x+5,y-10,6,2.7,ice,null,0,-.58);
        }
      });
      path('M0 213Q152 260 316 230Q427 209 592 235Q730 260 900 204V270H0Z',ink);
      grass(6,231,15,1.2);grass(743,244,14,-2.1);
      for(let i=0;i<21;i++){
        const x=268+noise(i+19)*365+18*cos(t*.72+i),y=(noise(i+85)*250+t*(6+noise(i+14)*10))%250;
        at(x,y,.23+noise(i+45)*.34,i+t*.74,()=>path('M0 0Q-1 -17 27 -9Q17 7 0 0',i%2?gold:red));
      }
    }
    function sea(){
      sun(641,79,45);
      fade(.22,()=>{
        path('M53 0L175 228L299 265L143 0ZM183 0L321 267H352L221 0ZM738 0L572 270H600L789 0ZM831 0L656 270H743L900 31V0Z',ice);
        path('M-25 32Q84 7 211 40T461 34T729 29T973 21M-25 41Q103 19 205 47T470 39T737 37T977 27',null,paper,1.3);
      });
      hills(183,36,23,mist);
      water(168,636);
      for(let i=0;i<24;i++){
        const x=89+noise(i+9)*140+12*sin(t*.71+i),y=77+noise(i+51)*96;
        at(i<15?x:x+582,y,.25+noise(i+4)*.52,.17*sin(i+t),()=>{
          path('M-17 0Q-7 -10 8 -2L16 -9L15 9L8 2Q-8 9 -17 0Z',i%3?mist:gold);
          dot(-10,-1,1.1,paper);
        });
      }
      at(445+10*sin(t*.2),131+6*sin(t*.72),1,-.04+.026*sin(t*.54),()=>{
        path('M-199 -15C-200 -60 -102 -84 -33 -63C47 -40 84 14 150 1Q174 -6 181 -32Q168 -61 134 -74Q178 -84 198 -55Q220 -79 262 -66Q216 -48 207 -20C190 42 129 61 39 61C-71 77 -187 58 -199 -15Z',wash(-70,62,ice,mid,shade),paper,1.3);
        fade(.47,()=>{
          path('M-180 -44L-104 -63L-124 -33L-74 7L-46 -44L9 -21L-9 -52L69 -9L46 21L115 9L155 35L177 -18L188 -49L160 -69L198 -54L240 -63L202 -29L166 17L111 11L93 -1L73 13L7 -17L-41 7L-67 -55L-123 -32Z',ice);
          path('M-130 -29L-65 -53L-75 7L-125 -31L-99 -59M-32 -61L-45 -43L-11 -7L13 -28L44 9L80 -6L116 11L147 4L169 20L190 -24L198 -54',null,paper,1.25);
        });
        path('M-198 -6Q-129 43 -24 23Q44 11 133 33Q59 63 -48 64Q-169 63 -198 -6',wash(0,69,ice,paper,glow));
        path('M-196 -8Q-148 20 -90 14',null,ink,2);
        path('M-188 8Q-160 39 -102 47M-175 11Q-136 43 -68 49M-150 18Q-118 38 -83 38',null,mist,1);
        path('M-49 14Q13 16 70 85Q16 84 -53 31',mid,ice,1.5);
        path('M-47 21L1 34L56 79L2 52L-36 35L7 43Z',mist);
        path('M-50 23Q12 48 59 81M-190 -33Q-167 -55 -124 -58',null,ice,1.5);
        dot(-108,-5,6,ink);dot(-110,-7,2.2,paper);
        for(let i=0;i<44;i++) dot(noise(i)*120-127,-12-noise(i+33)*34,.6+noise(i+2)*1.6,ice);
        star(-64,-53,7,paper);star(29,-19,5,paper);star(185,-26,5,paper);
      });
      for(let i=0;i<29;i++){
        const y=245-(noise(i+34)*245+12*t)%245;
        const x=(i%2?175:665)+noise(i+80)*71+8*sin(i+y*.04);
        const r=1+noise(i)*5;
        fade(.56,()=>{oval(x,y,r,r,null,ice,.9);dot(x-r*.36,y-r*.41,.8,paper);});
      }
      path('M0 217L44 203L100 219L158 212L223 244L295 270H0ZM900 190L835 222L801 215L705 254L629 270H900Z',shade);
      for(let i=0;i<22;i++){
        const x=i<11?i*18:900-(i-11)*18;
        at(x,259+noise(i+23)*25,.34+noise(i+4)*1.37*(1-i%11*.062),.55*sin(i*8),()=>{
          path('M-15 0L-13 -65L1 -89L15 -64L14 0Z',mid,ice,1);
          path('M-13 -65L1 -89L6 -54L15 -64L7 -16L6 -54Z',ice);
          path('M-13 -65L6 -54L8 0L-13 0Z',shade);
          path('M1 -89L6 -54L8 0M-13 -65L6 -54L15 -64',null,glow,.9);
        });
      }
      path('M0 227L78 248L110 240L252 270H0ZM900 228L835 235L782 255L729 261L680 270H900Z',ink);
    }
    function kite(x,y,r,a,f){
      at(x,y,r,a,()=>{
        path('M0 35C39 74 -23 87 2 123Q11 138 -5 167',null,f,1.9);
        path('M0 -36L-27 -7L0 39L27 -7Z',f,paper,1.3);
        path('M0 -36L0 -7L-27 -7ZM0 -7L27 -7L0 39Z',gold);
        path('M-27 -7H27M0 -36V39',null,shade,1.2);
        path('M0 -23L-14 -7L0 19L14 -7Z',shade,paper,1);
        star(0,-5,9,paper);
        path('M9 65L21 55L22 72L7 63L-3 72L-4 55ZM-5 101L-15 93L-15 110L-5 103L6 111L6 92Z',f);
      });
    }
    function city(){
      sun(381,115,67);
      clouds(31,35,104,paper);
      flight(570,49,.68,4,shade);
      for(let layer=0;layer<3;layer++){
        const step=28+17*layer;
        for(let i=0;i*step<950;i++){
          const x=i*step-12, a=noise(i+layer*11), y=99+layer*43+a*66+47*sin(x/900*3.14);
          const f=[mist,mid,shade][layer];
          box(x,y,step+1,275-y,f);
          fade(.26,()=>box(x+step*.67,y,step*.33,275-y,ink));
          at(x+step/2,y,step/53,0,()=>{
            if(i%3===0) { oval(0,0,25,27,f);line(0,-24,0,-42,f,2);dot(0,-41,3,gold); }
            else path('M-32 1L0 -33L32 1Z',f);
            path('M-29 1H29M-27 4H27',null,layer===2?pink:glow,1);
            if(i%3!==0)path('M0 -33L-32 1L-14 -2Z',red);
            for(let j=0;j<4;j++)for(let m=0;m<3;m++) box(-18+j*10,8+m*14,4,8,(i+j+m)%3===0?gold:ink);
          });
        }
      }
      path('M0 191Q134 295 276 213M661 239Q784 291 900 147',null,ink,2.1);
      for(let i=0;i<15;i++){
        const p=(i+.5)/15;
        for(const [x,y,a] of [[276*p,191+208*p-186*p*p,.6-1.1*p],[661+239*p,239+104*p-196*p*p,.45-1.25*p]]){
          at(x,y,.76,a,()=>path('M-8 0H8L2 20Z',[gold,red,pink,ice][i%4]));
        }
      }
      for(const [x,y,r,a,f] of [[170,77,.53,-.42,pink],[296,61,.64,.41,gold],[617,63,.88,-.25,ice],[743,101,.44,.49,pink],[465,78,1.57,.28,red]]){
        const u=x+7*sin(t*.6+y),v=y+6*cos(t*.85+x);
        c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u+29,v+82,423,221);c.strokeStyle=paper;c.lineWidth=.85;c.stroke();
        kite(u,v,r,a+.09*sin(t+y),f);
      }
      path('M264 270L378 243H466L551 270Z',ink);
      path('M399 245L403 226L408 218L414 219L424 215L426 219L415 224L420 237L414 237L417 245H411L408 237L405 245Z',ink);
      dot(409,212,6,ink);
      path('M411 219Q400 213 388 219T360 214Q371 228 391 223L409 221',red);
      path('M378 244H466',null,gold,2);
    }
    function mountain(){
      sun(395,107,79);
      path('M0 166L94 111L141 122L219 41L313 144L354 169L470 140L535 73L602 123L692 82L728 107L796 36L900 137V270H0Z',mist);
      path('M163 99L219 41L268 95L230 73L236 89L209 74L190 102L192 83ZM735 100L796 36L857 96L816 73L818 87L795 64L780 90L784 68Z',glow);
      clouds(7,84,63,paper);
      hills(145,76,15,mist);hills(176,65,21,mid);
      flight(330,45,.54,4,ink);
      pines(0,203,19,64,shade,.66);pines(655,223,18,72,shade,-1.49);
      path('M0 270L155 214L238 204L350 136L548 138L579 165L665 184L807 248L900 244V270Z',shade);
      at(453,166,1,0,()=>{
        path('M-41 -96C74 -143 135 -26 218 -14Q255 -10 291 -35C239 22 161 -14 139 16C100 65 34 71 -47 57C-123 43 -188 24 -167 -23Q-141 -79 -41 -96Z',wash(-116,60,ice,mid,shade),ink,2);
        path('M-77 -67L-33 -125L-28 -99L10 -138L7 -106L54 -125L41 -98L101 -99L78 -80L141 -74L123 -55L179 -47L158 -33L211 -26L198 -14',red,ink,2);
        path('M-48 -81L-33 -125L-28 -99M-7 -102L10 -138L7 -106M24 -98L54 -125L41 -98M55 -86L101 -99L78 -80M106 -63L141 -74L123 -55',gold);
        path('M-18 -89Q82 -90 155 -11Q115 -29 84 2Q58 -18 25 15Q-33 10 -54 -53Z',mid,ink,2);
        path('M-37 -65Q20 -86 137 -21Q111 -30 84 -3Q67 -34 -37 -65ZM-33 -58Q18 -49 67 -8Q44 -9 24 6Q10 -42 -33 -58Z',mist);
        path('M-44 -63Q33 -86 84 2M-40 -69Q72 -74 155 -11M-47 -59Q-4 -46 25 15',null,ice,1.5);
        for(let i=0;i<20;i++){
          at(94+7*i,-3-8*cos(i*.33),.62+noise(i)*.45,-.03*i,()=>{
            path('M-4 -1Q0 6 5 -1',null,i%4?ice:gold,1.4);
          });
        }
        at(-101,-12+1.7*sin(t*1.5),1,0,()=>{
          path('M-24 -42Q-66 -56 -64 -108Q-50 -79 -2 -67L-7 -46ZM8 -56Q41 -78 48 -121Q63 -86 30 -47Z',gold,ink,2);
          path('M-35 -38Q-76 -42 -113 -80Q-98 -36 -68 -19L-117 -9Q-117 22 -61 24L3 24Q68 20 57 -50L84 -96Q47 -81 25 -63Q3 -78 -35 -38Z',wash(-81,23,ice,mid),ink,2);
          path('M-89 -51Q-72 -39 -37 -31L-59 -23ZM26 -46Q46 -73 73 -83L49 -52Z',red);
          path('M-64 -16Q-47 -33 -22 -23L-41 -20ZM-9 -17L11 -5L-9 7L-1 -5Z',ice);
          path('M-54 -12Q-41 1 -22 -12M-105 5Q-67 16 -31 9',null,ink,3);
          oval(-101,-2,4,2,ink);
          path('M-21 -36L-6 -43L4 -35L-12 -29Z',gold);
          path('M-96 7Q-137 1 -144 -18T-178 -30Q-192 -18 -176 -16M-102 8Q-148 6 -159 -14',null,gold,1.4);
        });
        for(let i=0;i<10;i++){
          const a=(i*.1+t*.23)%1;
          fade(.3*(1-a),()=>dot(-202-a*68+7*sin(a*12),-15-a*74,4+a*14,paper));
        }
        path('M-208 25Q-116 40 -17 24C91 6 172 69 271 8C188 110 -114 74 -208 25Z',mid,ink,2);
        path('M-156 39Q147 85 245 28',null,ice,2);
        for(let i=0;i<22;i++){
          at(-120+15*i,37+10*sin(i*.158),1,.15-i*.013,()=>path('M0 0L6 -6L11 0L6 5Z',i%3?mist:gold));
        }
        path('M-72 34Q-75 -1 -43 0Q-16 -4 5 15Q14 36 -20 36Z',mid,ink,2);
        path('M-63 25L-72 43L-53 34ZM-43 26L-49 45L-32 35ZM-23 27L-26 46L-12 36Z',gold,ink,1.4);
      });
      hills(255,24,17,ink);
      pines(-4,260,15,103,ink,.64);pines(706,278,15,104,ink,-1.8);
    }
    function door(x,y,s,a,f){
      at(x,y,s,a,()=>{
        aura(0,-57,113,f,.48);
        path('M-36 0V-87A36 36 0 0 1 36 -87V0Z',shade,gold,2);
        path('M-29 0V-87A29 29 0 0 1 29 -87V0Z',wash(-115,0,paper,f,paper));
        path('M-29 0V-87Q-26 -114 9 -125L9 16Z',mid,ink,2);
        path('M-24 -54V-87Q-22 -105 3 -114V-53ZM-24 -45L3 -43V5L-24 -5Z',shade,f,1.3);
        star(-10,-81,11,gold);
        path('M-10 -38L-16 -22L-10 -9L-4 -22Z',null,f,1.4);
        path('M-42 -6V-87A42 42 0 0 1 42 -87V-6M-46 -86H-32M32 -86H46',null,f,1);
        path('M-5 -129L0 -140L5 -129L0 -122Z',gold);
        for(let i=0;i<5;i++){
          const u=15+noise(i+4)*11, v=-((i*17+10*t)%88);
          star(u,v,1.8+1.3*sin(t+i),paper);
        }
        dot(0,-44,3.8,gold);
        path('M-39 0H39L49 7H-49Z',ink,gold,1);
      });
    }
    function doors(){
      sun(450,114,92);
      fade(.47,()=>{
        oval(450,115,126,126,null,ice,.7);
        oval(450,115,136,135,null,paper,.8);
        at(450,115,1,.028*t,()=>{
          for(let i=0;i<64;i++){
            c.rotate(tau/64);
            line(0,119,0,i%4?123:134,gold,i%4?1:1.75);
            if(i%8===0)star(0,147,6,paper);
          }
        });
        path('M0 145Q209 -17 436 128T900 33M0 148Q209 -14 436 131T900 36M0 60Q213 191 462 97T900 101',null,glow,1);
      });
      clouds(40,69,57,pink);
      for(let i=0;i<34;i++){
        const x=noise(i)*940-20,y=145+noise(i+33)*128;
        const r=18+noise(i+12)*27;
        oval(x,y,53+noise(i+49)*90,r,wash(y-r,y+r,y<210?pink:mist,y<210?mist:mid));
      }
      for(const [x,y,s,a,f] of [[111,165,.65,-.18,pink],[228,110,.51,.15,ice],[302,225,.79,-.08,gold],[797,202,.98,.18,pink],[658,116,.64,.13,gold],[585,217,.56,-.1,ice],[450,186,1.24,0,gold]]){
        const h=y+3*sin(t*.83+x);
        if(x!==450)at(x,h,s,a,()=>{
          path('M-51 6L-24 34L-18 25L0 60L17 19L25 31L49 6Z',shade);
          path('M-51 6L-24 34L-23 13L0 60L-2 7L17 19L25 31L22 7Z',mid);
          line(0,50,0,78,gold,1.2);star(0,80,7,paper);
        });
        door(x,h,s,a,f);
      }
      for(let i=0;i<8;i++){
        const w=56+5*i,y=199+i*7+i*i*.49,x=450+23*sin(i*.62);
        box(x-w,y,w*2,7+i*.55,shade);box(x-w,y,w*2,2+i*.33,paper);
      }
      for(let i=0;i<18;i++){
        const x=i<9?i*41:900-(i-9)*41,y=225+noise(i+37)*41;
        const r=23+noise(i+84)*31;
        oval(x,y+28,65,r,wash(y+28-r,y+44,mid,ink));
      }
      path('M440 235L449 215L457 214L468 232L458 233L459 241H455L452 232L448 241H444L446 233Z',ink);
      dot(453,209,6,ink);
      path('M450 215Q434 207 428 217T396 219Q413 233 432 221Q439 216 455 218Z',red);
    }

    box(0,0,900,270,wash(0,221,top,sky,rim));
    for(let i=0;i<90;i++) {
      const x=noise(i*7)*900,y=noise(i+40)*146;
      fade(.52+.3*sin(t*1.5+i),()=>i%8?dot(x,y,.4+noise(i+8)*.8,paper):star(x,y,2+noise(i)*4,paper));
    }
    [moonFerry,orchard,sea,city,mountain,doors][scene]();
    for(let i=0;i<33;i++){
      const x=noise(i+46)*900+11*sin(t*.48+i);
      const y=(noise(i+67)*270+270-(t*(3+noise(i)*7))%270)%270;
      fade((.22+.6*k)*(.7+.3*sin(i+t*2)),()=>i%5===0?star(x,y,4.7,gold):dot(x,y,.85+noise(i)*1.3,i%2?gold:paper));
    }
    c.restore();
  };
})();

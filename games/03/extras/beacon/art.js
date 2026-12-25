/* Northpass, painted at 800 × 450. Each ridge, pine and window is seeded
   so the same place is recognizable as the weather and light change. */
const scenery = (() => {
  const view = document.getElementById('landscape');
  const paper = document.createElement('canvas');
  paper.width = view.width = 800;
  paper.height = view.height = 450;
  const g = paper.getContext('2d', {alpha:false});
  const screen = view.getContext('2d', {alpha:false});
  const {sin, cos, abs, sqrt, PI, floor, round, max, min} = Math;
  const ink = '#09132a', deep = '#101c38', slate = '#34436a';
  let seed = 1401;
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
  function box(x,y,w,h,c) {
    g.fillStyle=c; g.fillRect(round(x),round(y),round(w),round(h));
  }
  function poly(c,...p) {
    g.fillStyle=c; g.beginPath();
    for(let i=0;i<p.length;i+=2) g.lineTo(round(p[i]),round(p[i+1]));
    g.closePath(); g.fill();
  }
  function line(x,y,a,b,c,n=1) {
    g.strokeStyle=c; g.lineWidth=n; g.beginPath();
    g.moveTo(round(x)+.5,round(y)+.5); g.lineTo(round(a)+.5,round(b)+.5); g.stroke();
  }
  function glow(x,y,r,color,ctx=g) {
    const grad=ctx.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color); grad.addColorStop(1,'transparent');
    ctx.fillStyle=grad; ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function fade(y,end,colors) {
    const gr=g.createLinearGradient(0,y,0,end);
    colors.forEach((v,i)=>gr.addColorStop(i/(colors.length-1),v));
    return gr;
  }
  function star(x,y,r,c) {
    box(x-r,y,r*2+1,1,c); box(x,y-r,1,2*r+1,c); box(x,y,1,1,'#fffae4');
  }
  function sky(hour) {
    const morning = hour===6;
    const bg=fade(0,272,morning ?
      ['#293660','#8d719a','#fb9d8d','#ffdc99','#e7c39c'] :
      ['#07152f','#103356','#245682','#9577a0','#f39691']);
    box(0,0,800,450,bg);
    glow(720,235,240,morning?'#ffda79af':'#ffb29167');
    // A veil of vertical, folded light with an irregular, sharply defined hem.
    for(let x=0;x<800;x++) {
      const t=x+hour*37;
      const wave=sin(t*.018+sin(t*.013)*1.6);
      const y=114+wave*26+sin(t*.014+1)*20+10*sin(t*.041)-max(0,x-500)*.15;
      const intensity=(.56+.21*sin(x*.075)+.23*rand())*min(1,x/370);
      const h=65+30*sin(x*.019)+rand()*27;
      const glow=g.createLinearGradient(0,y-h,0,y+11);
      glow.addColorStop(0,'#2ca6d000');glow.addColorStop(.4,'#1eaeb44f');
      glow.addColorStop(.85,'#41f2cbc9');glow.addColorStop(.89,'#8ff5d9bb');
      glow.addColorStop(1,'#6ff6e600');
      g.globalAlpha=intensity*(morning?.2:1);
      box(x,y-h,1,h+11,glow);
      g.globalAlpha=intensity*.53*(morning?.2:1);
      box(x,y-h+30+10*sin(x*.03),1,h+11,glowShift(y-h+33+10*sin(x*.03),y+33+10*sin(x*.03)));
    }
    function glowShift(from,to) {
      const a=g.createLinearGradient(0,from,0,to);
      a.addColorStop(0,'#3f89b300');a.addColorStop(.9,'#52dcefb8');a.addColorStop(1,'#2c90bf00');
      return a;
    }
    g.globalAlpha=morning?.25:1;
    for(let i=0;i<510;i++) {
      const x=rand()*800,y=rand()*166;
      if(i%20===0) {glow(x,y,6,'#a4effc66');star(x,y,i%80===0?2:1,'#dbfaff');}
      else box(x,y,1,1,rand()>.42?'#8ebcd46e':'#c8ebfac4');
    }
    g.globalAlpha=1;
    if(!morning) {
      const mx=678-hour*17,my=85-hour*5;
      glow(mx,my,62,'#feffcb4d');glow(mx,my,32,'#ecfbbc35');
      for(let y=-15;y<=15;y++)for(let x=-15;x<=15;x++) {
        if(x*x+y*y<=221 && (x-7)**2+(y+5)**2>155) box(mx+x,my+y,1,1,rand()>.84?'#ffdfae':'#fff4d1');
      }
    } else {
      glow(655,145,118,'#ffe7a4be');
      for(let j=-19;j<=19;j++) {let d=sqrt(19*19-j*j);box(655-d,145+j,d*2,1,'#fff0c4');}
    }
    for(let n=0;n<63;n++) {
      const x=rand()*810,y=145+rand()*100,w=rand()*111;
      const color=n%3?'#ffc2c218':'#1c346322';
      poly(color,x,y,x+w*.4,y-rand()*5,x+w,y-2,x+w*.78,y+1,x+w*.15,y+rand()*4);
    }
  }
  function mountain(x,y,w,h) {
    const end=y+h;
    poly('#425688',x-w,end,x-w*.62,y+h*.54,x-w*.44,y+h*.46,x-w*.24,y+h*.18,x-w*.17,y+h*.19,x,y,
      x+w*.21,y+h*.16,x+w*.29,y+h*.17,x+w*.62,y+h*.6,x+w,end);
    poly('#7584ad',x,y,x+w*.21,y+h*.16,x+w*.29,y+h*.17,x+w*.62,y+h*.6,x+w,end,x+w*.27,end,x+w*.28,y+h*.68,x+w*.1,y+h*.38,x+w*.18,y+h*.38);
    poly('#bcc6df',x-w*.44,y+h*.46,x-w*.24,y+h*.18,x-w*.17,y+h*.19,x,y,x+w*.21,y+h*.16,x+w*.29,y+h*.17,x+w*.62,y+h*.6,x+w*.28,y+h*.29,x+w*.29,y+h*.36,x+w*.18,y+h*.22,x+w*.16,y+h*.29,x,y+h*.07,x-w*.16,y+h*.33,x-w*.13,y+h*.23);
    poly('#e7cbd4',x,y,x+w*.21,y+h*.16,x+w*.29,y+h*.17,x+w*.47,y+h*.39,x+w*.24,y+h*.22,x+w*.15,y+h*.21);
    for(let i=0;i<22;i++) {
      const dx=rand()*.45,dy=rand()*.36;
      const a=x+dx*w,b=y+(dx*1.03+dy+.08)*h;
      const v=w*(.04+rand()*.16);
      poly(i%2?'#47568064':'#ffd9cf41',a,b,a+v,b+v*.9,a+v*.33,b+v*.52);
    }
  }
  function pine(x,y,h,base,snow) {
    const w=h*.19;
    box(x-h*.016,y-h,h*.034+1,h,base);
    for(let i=0;i<9;i++) {
      const t=i/10,dy=y-h+h*t,dx=w*(.25+.88*t);
      const b=dy+h*(.14+.025*rand());
      poly(base,x,dy,x-dx,b,x-dx*.4,b-1,x,b+h*.023,x+dx,b);
      if(h>26) {
        for(const s of [-1,1]) {
          const a=x+s*dx*(.94+rand()*.38);
          poly(base,x,dy,a,b-3,a-s*dx*.24,b-3,a+s,b+1,x,b+1);
          if(snow && rand()>.11) poly(snow,x,dy+h*.018,a,b-3,a-s*dx*.33,b-3,x+s*dx*.27,b-h*.05);
        }
      }
    }
  }
  function ridge(y,amp,phase,h,base,snow) {
    const peak=x=>y+sin(.014*x+phase)*amp+.32*amp*sin(x*.029+phase);
    for(let x=-4;x<806;x+=3) {
      const top=peak(x)+rand()*3;
      box(x,top,4,451-top,base);
      if(rand()>.16) pine(x,top+3,h*(.45+rand()*.7),base,snow);
    }
  }
  function terrain() {
    for(let x=-30;x<850;x+=75+rand()*47) mountain(x,144+rand()*67,80+rand()*47,120);
    mountain(423,127,148,142); mountain(322,163,140,130);
    mountain(735,150,151,121);mountain(794,116,132,136);
    box(0,144,800,164,fade(144,306,['#769fdf00','#767ead9d','#dba3b7']));
    ridge(240,15,2,12,'#405684');
    ridge(261,18,0,16,'#273d65');
    box(0,234,800,100,fade(234,323,['#8cb7f800','#b08cbd77','#d7aadf8a']));
    for(let i=0;i<118;i++) {
      const x=rand()*800,y=272+10*sin(.04*x)+rand()*34;
      box(x,y,3+rand()*5,4,'#334367');box(x,y,3+rand()*5,1,'#adb5ca');
      glow(x+2,y+2,5,'#ff802341');box(x+1,y+2,2,1,'#ffc689');
    }
    ridge(312,17,1,30,'#1b3050','#4a6390');
    // The railway viaduct, following the valley below the observatory.
    for(let i=0;i<13;i++) {
      let x=25+i*36;
      box(x,316,5,46,ink);line(x,317,x+36,354,deep,3);line(x+36,317,x,354,deep,3);
    }
    box(0,314,496,6,deep);box(0,314,496,1,'#c7cdef');
    for(let i=0;i<4;i++) {let x=327+i*30;box(x,301,1,14,ink);box(x-1,301,3,3,'#765b76');}
    poly('#273956',0,340,143,324,245,343,312,353,379,328,419,306,538,279,712,285,800,256,800,450,0,450);
    poly('#7895bd',265,370,370,333,416,304,495,288,648,274,800,297,800,384,445,371);
    poly('#a5badd',370,334,422,301,497,285,687,277,776,309,748,319,600,310,483,329,501,312);
    for(let i=0;i<260;i++) {
      const x=rand()*420+380,y=331+rand()*30-(x-381)*.04;
      box(x,y,rand()*13+1,rand()*2,'#39588468');
    }
    for(let i=0;i<45;i++) {
      let x=335+rand()*138;
      pine(x,365-(x-335)*.31,18+rand()*44,'#122440','#57709d');
    }
    for(let i=0;i<29;i++) {
      let x=701+rand()*110;
      pine(x,307+rand()*22,32+rand()*69,'#162a4a','#5b78a0');
    }
  }
  function cable(x,y,a,b,sag,color) {
    g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo((x+a)/2,(y+b)/2+sag,a,b);
    g.strokeStyle=color;g.lineWidth=.85;g.stroke();
  }
  function mast() {
    const x=684,y=128;
    line(x,y+15,x-73,287,'#43557e');line(x,y+15,x+61,298,'#2c3b64');
    for(let i=0;i<14;i++){
      const a=3+i*.55;
      const c=floor(i/2)%2?'#b8c2db':'#be5d55';
      line(x-a,y+11*i,x+a+1,y+11*i+11,'#3c4463',1.3);
      line(x+a,y+11*i,x-a-1,y+11*i+11,'#304064',1.3);
      box(x-a,y+11*i,2,12,c);box(x+a,y+11*i,2,12,c);
      line(x-a,y+11*i,x+a,y+11*i,'#1b2945');
    }
    box(x-1,y-17,2,19,ink);box(x-2,y-18,4,4,'#ff7564');
    for(const n of [0,5,11]) {
      box(x-10-n/2,y+n*11,21+n,3,deep);box(x-10-n/2,y+n*11,21+n,1,'#ccd5e5');
    }
    box(667,159,13,2,deep);box(665,149,4,17,'#bdc9e6');box(664,149,2,17,'#536081');
    box(690,182,12,2,deep);box(700,173,4,20,'#a7b9d1');
    box(663,210,2,28,slate);box(662,218,16,2,deep);
  }
  function windowAt(x,y,w,h) {
    box(x-2,y-2,w+4,h+5,ink);
    box(x,y,w,h,fade(y,y+h,['#ffc166','#fff5a8','#ef9141']));
    box(x,y+h-2,w,2,'#e46e32'); box(x-2,y+h+1,w+5,2,'#8293b3');
    glow(x+w/2,y+h/2,w*1.45,'#ff8b3342');
    box(x+w/2,y,1,h,'#442e3c'); box(x,y+3,w,1,'#7e473c');
  }
  function station() {
    // A foundation sunk into the snow, ribbed cladding, workshop and cupola.
    mast();
    box(466,288,242,14,ink);box(473,300,224,6,'#344265');
    box(488,246,128,45,'#233254');box(607,246,43,48,'#384a70');
    box(497,223,108,25,'#4e6085');
    box(505,211,91,15,'#334162');
    box(518,200,65,13,'#192949');box(524,202,54,10,'#7b8faf');
    for(let i=0;i<10;i++) box(528+i*5,204,2,8,slate);
    for(let x=500;x<605;x+=4) box(x,224,1,25,'#333f62');
    for(let x=510;x<604;x+=16) windowAt(x,230,10,9);
    box(495,219,114,5,ink);box(492,218,118,2,'#ccd3dd');
    box(501,211,101,4,slate);box(502,210,99,2,'#dcdbe7');
    box(486,245,134,6,ink);box(486,244,134,2,'#92acca');
    for(let x=492;x<616;x+=6) box(x,251,1,37,'#192845');
    for(let x=510;x<601;x+=18) windowAt(x,258,12,17);
    box(487,279,125,3,slate);
    // Warm shafts of light on the snow
    poly('#ffd38194',492,296,523,296,470,318,419,323);
    poly('#ffb15a90',545,299,572,299,547,312,498,315);
    poly('#ffb15a62',622,296,633,297,641,328,624,328);
    for(const [x,y,w] of [[455,267,59],[606,254,70],[659,270,49]]) {
      const h=298-y;
      box(x,y,w,h,'#352f45');box(x+w*.7,y,w*.3,h,'#1c2a43');
      for(let i=0;i<h;i+=4) box(x,y+i,w,1,'#131f38');
      box(x-4,y-2,w+8,5,ink);
      poly('#7186ac',x-6,y-2,x+7,y-14,x+w-5,y-14,x+w+6,y-2);
      poly('#c5d3e6',x-6,y-2,x+6,y-15,x+w-5,y-15,x+w-3,y-12,x+20,y-12,x+12,y-5,x+w+4,y-5,x+w+6,y-2);
      for(let i=0;i<10;i++) box(x+rand()*w,y-2,1,rand()*5,'#aac4df');
      for(let i=0;i<2;i++) windowAt(x+6+i*16,y+9,11,11);
      box(x+w-16,y+h-21,11,21,ink);box(x+w-14,y+h-19,7,10,'#ffaf58');
      box(x+w-13,y+h-18,5,3,'#fff9b8');
      glow(x+w-11,293,19,'#ff873051');
    }
    box(473,239,6,18,deep);box(472,238,8,3,ink);box(471,237,10,1,'#acbddc');
    for(let i=0;i<24;i++) {box(445+i*12,285,2,18,ink);}
    box(444,286,279,2,'#15223d');box(443,285,280,1,'#ced4e9');
    box(445,294,276,1,ink);box(444,299,279,4,ink);box(444,298,278,2,'#c7cce3');
    for(let i=0;i<10;i++) {
      const x=607+i*4,y=302+i*3;
      box(x,y,29,3,'#35486c');box(x,y,29,1,'#9bafce');
      if(i%3===0) {box(x,y-11,1,12,ink);box(x+29,y-11,1,12,ink);}
    }
    line(607,291,645,318,ink,1.3);line(635,291,673,318,ink,1.3);
    for(let i=0;i<7;i++) {
      let x=450+38*i;box(x,305,9,2,'#52668c');
      box(x+1,307,3,2,'#52668c');
    }
    glow(494,280,69,'#ff97452d');glow(601,277,65,'#fe824723');
    box(643,209,3,34,ink);box(642,210,5,2,slate);
    poly('#f37b4c',645,211,657,212,669,208,667,214,670,218,659,220,645,219);
    box(650,212,3,7,'#fff3cb');
  }
  function dish() {
    // Trunnion and counterweight
    poly('#14233e',519,209,539,168,561,168,589,211);
    poly('#687da6',526,205,542,175,547,178,537,206);
    poly('#a6b0ca',577,207,557,174,562,174,587,207);
    poly('#06152e',540,206,551,181,568,206);
    box(539,177,24,12,'#334269');box(544,178,11,10,'#91a7c7');
    box(541,190,20,3,'#14223d');
    g.save();g.translate(550,149);g.rotate(-.53);
    // Outer rim, deep blue hull, ribs and the pale, foreshortened interior.
    function arc(rx,ry,offset=0) {
      const p=[];
      for(let k=0;k<=64;k++){let a=PI*k/64;p.push(rx*cos(a),ry*sin(a)+offset);}
      return p;
    }
    poly('#0c1832',...arc(75,41,-5));
    poly('#37496f',...arc(74,38,-5));
    poly('#697ea6',...arc(73,33,-4));
    for(let i=-6;i<=6;i++) {
      const x=i*12;
      const y=32*sqrt(1-(x/74)**2)-5;
      line(x,-5,x*.44,y+6,'#192948',2);line(x+1,-5,x*.44+1,y+5,'#8a9ebf');
    }
    poly('#cedbee',...arc(76,15,-7),...arc(-76,-15,-7));
    poly('#253f66',...arc(73,11,-7),...arc(-73,-12,-7));
    poly('#758bb4',...arc(70,9,-6),...arc(-70,-9,-6));
    poly('#afbed6',...arc(69,8,-6));
    for(let i=-4;i<=4;i++) line(i*15,-8-7*sqrt(1-(i/5)**2),0,-5,'#52688d');
    for(let i=-1;i<=1;i++) {
      line(i*60,-4,0,-55,'#132643',2);
      line(i*60,-5,0,-56,'#acb8d5');
    }
    box(-4,-59,8,13,ink);box(-5,-59,10,4,'#a7bcde');box(-2,-62,4,4,'#ff684f');
    box(-6,-48,12,3,deep);box(-2,-12,4,7,ink);
    g.restore();
  }
  function foreground() {
    poly('#617ca4',0,344,196,370,364,366,467,335,551,339,629,329,700,342,800,325,800,450,0,450);
    poly('#8eaad0',349,379,477,337,545,342,621,330,653,333,722,346,580,358,510,361);
    poly('#364f7c',190,410,364,363,437,353,406,368,536,349,600,355,707,375,800,345,800,450,190,450);
    // The path to the keeper's quarters.
    poly('#435b86',611,332,673,332,612,345,540,351,489,368,532,354,598,346);
    for(let i=0;i<90;i++) {
      const x=rand()*800,y=355+rand()*86;box(x,y,1+rand()*29,1+rand()*2,'#819bc744');
    }
    for(let i=0;i<60;i++) {
      const x=rand()*800;
      if(x>431&&x<688) continue;
      pine(x,416+rand()*43,51+rand()*84,'#122440','#455c83');
    }
    for(const [x,y,h] of [[746,386,89],[787,414,196],[704,416,117],[91,408,176],[25,424,241],[390,431,84],[436,448,92],[737,442,117],[780,430,148]]) pine(x,y,h,'#08172c','#30486c');
    poly('#0d1e37',0,363,143,362,288,391,400,381,521,417,740,373,800,359,800,450,0,450);
    poly('#061226',0,386,263,381,485,430,619,412,800,371,800,450,0,450);
    // Telegraph poles and sagging wire
    for(const [x,y,h,w] of [[700,251,122,36],[521,310,98,29],[318,328,104,27]]) {
      box(x-3,y,6,h,ink);box(x-2,y,1,h,'#495779');
      for(const i of [0,11]) {
        box(x-w/2,y+i+5,w,3,ink);box(x-w/2,y+i+5,w,1,'#7f95bc');
        box(x-w/2+3,y+i+2,2,5,ink);box(x+w/2-5,y+i+2,2,5,ink);
      }
    }
    for(let i=0;i<2;i++) {
      cable(312,330+i*12,509,312+i*12,53,ink);
      cable(509,312+i*12,685,253+i*12,43,ink);
      cable(685,253+i*12,805,225+i*12,39,ink);
    }
    for(let x=460;x<809;x+=26) {
      const y=410-(x-460)*.1+sin(x*.036)*5;
      box(x,y-18,4,31,ink);box(x-1,y-19,6,2,'#7d92ac');
      if(x>460) line(x-25,410-(x-486)*.1+sin((x-26)*.036)*5-10,x,y-10,ink,2);
    }
  }
  const flakes=Array.from({length:265},()=>[rand()*800,rand()*450,.4+rand()*1.7]);
  const twinkles=Array.from({length:49},()=>[rand()*800,rand()*142,rand()*19]);
  let hour=0,lamps=0,lastPaint=-1;
  function build(t=0,count=0) {
    lamps=count;hour=t;
    if(lastPaint!==t){
      seed=1401;sky(t);seed=410;terrain();station();dish();foreground();
      if(t===6) box(0,0,800,450,'#f596701c');
      lastPaint=t;
    }
    paint(0);
  }
  function paint(time) {
    const c=screen;
    c.drawImage(paper,0,0);
    for(const [x,y,a] of twinkles){
      c.globalAlpha=.46+.39*sin(time*1.2+a);
      c.fillStyle='#ffe6bc';c.fillRect(round(x),round(y),2,1);
    }
    c.globalAlpha=1;
    const bright=.6+.33*sin(time*3);
    for(const [x,y,r] of [[684,111,12],[684,182,7],[519,98,6]]) {
      c.globalAlpha=bright;
      glow(x,y,r,'#ff3e1a',c);c.fillStyle='#fff3c8';c.fillRect(x-1,y-1,2,2);
    }
    c.globalAlpha=1;
    for(let i=0;i<lamps;i++){
      const x=327+i*30;
      glow(x,302,13,'#ff8420c4',c);c.fillStyle='#fff2a1';c.fillRect(x-1,301,3,3);
    }
    const tx=308+lamps*30;
    c.fillStyle='#0c152c';c.fillRect(tx-39,308,40,6);
    c.fillStyle='#ffc170';
    for(let i=0;i<9;i++) c.fillRect(tx-38+4*i,309,2,2);
    glow(tx,310,10,'#ffb54eac',c);c.fillStyle='#fff2b0';c.fillRect(tx,309,2,2);
    const speed=[1,1.25,1.65,1.85,1.4,1.1,.4][hour];
    for(const [x,y,d] of flakes){
      if(hour===6&&d>1.2) continue;
      const a=((x-time*(14*d+6)*speed+5*sin(time+d*x))%805+805)%805;
      const b=(y+time*(d*12+4))%454;
      c.globalAlpha=d*.34;c.fillStyle='#deefff';
      c.fillRect(round(a),round(b),round(d),1);
      if(d>1.3){c.globalAlpha=.24;c.fillRect(round(a)+1,round(b)-1,round(d*speed),1);}
    }
    c.globalAlpha=1;
  }
  build();
  return {build,paint};
})();

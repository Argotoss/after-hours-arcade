/* A 480 × 288 pixel stage. All the drawing runs on whole pixels. */
(() => {
  const ink='#241c30', deep='#34243b', wine='#543045', brick='#8a4543', rust='#bc6041', sun='#ffb759', gold='#ffdc84', milk='#fff0bb', wood='#814234', blue='#415472', ice='#81abab', jade='#346164', moss='#519179'
  let backdrop, previous=''
  function studio(ctx){
    const r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
    const b=(x,y,w,h,c,out=ink,d=1)=>{r(x,y,w,h,out);r(x+d,y+d,w-d*2,h-d*2,c)}
    const ln=(x,y,u,v,c,n=1)=>{
      const m=Math.max(Math.abs(x-u),Math.abs(y-v),1)
      for(let i=0;i<=m;i++)r(x+(u-x)*i/m,y+(v-y)*i/m,n,n,c)
    }
    const oval=(x,y,w,h,c)=>{
      for(let i=-h;i<=h;i++){
        const s=Math.floor(w*Math.sqrt(1-i*i/((h+.2)*(h+.2))))
        r(x-s,y+i,2*s+1,1,c)
      }
    }
    function poly(points,c){
      const ys=points.map(p=>p[1])
      for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
        const cuts=[]
        for(let i=0;i<points.length;i++){
          const [x1,y1]=points[i], [x2,y2]=points[(i+1)%points.length]
          if((y1<=y&&y2>y)||(y2<=y&&y1>y))cuts.push(x1+(x2-x1)*(y-y1)/(y2-y1))
        }
        cuts.sort((a,b)=>a-b)
        for(let i=0;i<cuts.length;i+=2)r(cuts[i],y,Math.max(1,cuts[i+1]-cuts[i]),1,c)
      }
    }
    const rope=(x,y,u,v,s,c,n=1)=>{for(let i=0;i<=u-x;i++){const t=i/(u-x);r(x+i,y+t*(v-y)+4*s*t*(1-t),n,n,c)}}
    const label=(x,y,str,c,n=1)=>letters(str,(i,j)=>r(x+i*n,y+j*n,n,n,c))
    return {r,b,ln,oval,poly,rope,label}
  }
  function background(ctx,spec){
    const {r,b,ln,oval,poly,rope,label}=studio(ctx)
    let seed=127
    function rand(n){seed=(seed*16807)%2147483647;return Math.floor(seed/2147483647*n)}
    const pick=a=>a[rand(a.length)]
    const site=spec.site, yr=spec.year
    r(0,0,480,288,deep)
    // Wood cladding and dark rafters.
    for(let i=0;i<26;i++){
      const x=i*20
      r(x,0,19,198,pick(site>1?['#544b57','#494759','#4b4c5c']:['#8d4942','#854240','#954e42','#8d4641']))
      r(x+1,0,1,190,'#b96445')
      r(x+18,0,2,190,wine)
      for(let j=0;j<13;j++)r(x+rand(17),rand(188),1,rand(32)+3,pick(['#58273926','#ffad5124']))
    }
    for(const i of [25,118,180]){r(0,i,480,11,wine);r(0,i+1,480,2,rust);r(0,i+3,480,5,wood);r(0,i+9,480,2,deep)}
    for(let i=0;i<38;i++){r(i*13,0,13,16+rand(6),'#39213b55')}
    for(const x of [0,172,332,464]){b(x,0,14,195,wood,deep,2);r(x+2,0,3,195,rust);r(x+10,0,3,195,wine)}
    // West window. The city grows into the hills over the decades.
    b(-13,10,188,144,'#b96540',ink,3);b(-8,14,178,132,deep,wine,3)
    const sky=site>=4?['#262144','#343465','#494679','#704c8c','#9e5284','#ce6583','#ea8c89','#fab16c']:['#a65574','#c76172','#dd6c6d','#f07c66','#fc955e','#ffad5c','#ffc76c','#ffdc7f']
    for(let i=0;i<sky.length;i++){
      r(0,18+i*11,165,11,sky[i])
      for(let j=0;j<28;j++)r(rand(164),18+i*11-rand(3),rand(4)+1,1,sky[i])
    }
    oval(116,76,23,23,'#ffd979');oval(116,76,20,20,'#fff3a7')
    function cloud(x,y,w,c,d){
      for(let i=0;i<8;i++){const n=rand(w-6);r(x+n,y-rand(5),6+rand(Math.max(1,w-n)),4,c)}
      r(x,y,w,2,c);r(x+4,y+2,w-8,1,d);r(x+w+4,y,5,1,c)
    }
    cloud(-8,56,66,'#ffb16b','#ffd883');cloud(54,48,38,'#ffad6e','#ffd787');cloud(122,38,34,'#e67675','#ff9e71')
    cloud(133,65,21,'#ffd079','#ffdf85');cloud(63,77,34,'#ffd276','#fff49a')
    r(105,83,59,1,'#ffcc6d');r(23,69,67,1,'#ffbd67')
    for(let i=0;i<3;i++){
      const points=[[0,146]]
      for(let x=0;x<180;x+=4)points.push([x,94+i*11+Math.round(Math.sin(x*.06+i*1.1)*7+Math.sin(x*.16)*3)+rand(4)])
      points.push([171,146]);poly(points,['#d9755e','#a45359','#693953'][i])
    }
    const years=Math.min(36,Math.floor((yr-1975)*.8))
    for(let i=0;i<20;i++){
      const x=i*9-3,y=121-rand(16)-rand(years+1),w=rand(8)+7
      r(x,y,w,146-y,pick(['#58304b','#6f3650','#784057']))
      r(x,y,2,146-y,'#aa4b4b');r(x+1,y-2,w-4,2,wine)
      for(let j=0;j<7;j++)for(let k=3;k<w-2;k+=4)if(rand(4)===1)r(x+k,y+j*5+2,2,2,sun)
    }
    for(let i=0;i<25;i++){
      const x=rand(170),y=126+rand(14)
      oval(x,y,rand(9)+6,rand(10)+4,'#402741')
    }
    for(const [x,y] of [[43,61],[148,87]]){
      r(x,y,3,143-y,deep);r(x,y,1,143-y,'#753d43')
      r(x-8,y+5,19,2,deep);r(x-7,y+11,16,2,deep)
      for(const i of [-6,-2,5,8])r(x+i,y+2,2,4,deep)
    }
    for(const i of [0,5]){
      rope(-20,54+i,42,66+i,5,deep);rope(42,66+i,148,91+i,10,deep);rope(148,91+i,187,78+i,6,deep)
    }
    for(const [x,y] of [[71,61],[85,57],[78,64]]){ln(x,y,x+2,y+2,wine);ln(x+2,y+2,x+5,y,wine)}
    for(const x of [7,79,161]){
      r(x,15,7,128,deep);r(x,18,1,122,'#ae5844');r(x+5,18,1,121,'#80423e')
    }
    r(0,49,167,5,deep);r(0,49,167,1,'#8e4a44')
    b(-3,139,181,13,wood,ink,2);r(0,140,175,3,'#ec9450');r(0,143,175,2,rust);r(0,152,170,7,'#3a223a88')
    // Exposed joists and utility cables.
    r(0,0,480,11,ink);r(0,9,480,3,'#5c3140');r(0,12,480,3,deep)
    for(const [x,y] of [[40,1],[174,1],[336,1],[444,1]]){r(x,y,12,15,wine);r(x,y,3,13,brick);r(x+7,y,3,16,ink)}
    for(const [x,y,w,h] of [[159,-10,235,0],[271,-8,345,20],[317,-7,405,0],[343,1,485,3]]){
      rope(x,y,w,h,34,ink,3);rope(x,y,w,h,33,'#674153')
    }
    // Corkboard, notes, chart and a calendar with a torn page.
    b(185,36,140,82,wood,ink,2);b(189,40,132,74,'#b46644',deep)
    r(188,38,132,2,'#e6864b')
    for(let i=0;i<410;i++)r(191+rand(128),42+rand(70),rand(2)+1,1,pick(['#813d383d','#ffd06e4d','#5f2c3c4d']))
    function page(x,y,w,h,c,pin,n=0){
      r(x+2,y+3,w,h,'#4422377d');r(x,y,w,h,c);r(x,y,w,2,'#fff8c650')
      if(n===0)for(let i=0;i<5;i++)r(x+3,y+6+i*3,rand(w-10)+4,1,'#7c554a77')
      oval(x+Math.floor(w/2),y+1,2,2,ink);r(x+Math.floor(w/2)-1,y-1,3,3,pin);r(x+Math.floor(w/2)-1,y-1,1,1,milk)
    }
    page(195,52,29,25,'#efd18b','#df4e37');page(205,74,19,16,'#ee9453',blue,1)
    page(229,48,45,36,'#e4bf87',jade,1)
    for(let i=0;i<5;i++)r(233,55+5*i,36,1,'#b89575')
    for(let i=0;i<6;i++)r(234+i*6,54,1,25,'#b89575')
    const points=[[233,75],[238,70],[245,72],[251,65],[256,67],[264,59],[269,56]]
    points.slice(1).forEach(([x,y],i)=>ln(...points[i],x,y,'#b74836',2))
    page(282,48,33,44,'#e9d8a6','#a94438',1)
    r(282,48,33,8,'#b53e39');r(285,46,3,5,ink);r(309,46,3,5,ink)
    label(288,60,String(yr).slice(-2),deep,2)
    for(let i=0;i<6;i++)for(let j=0;j<3;j++)r(286+i*4,78+j*4,2,2,i===5?rust:'#97725e')
    page(239,89,18,16,'#ed9354',blue,1);page(264,87,20,19,'#ffdd70',rust,1)
    // Slotted tool wall, chrome spanners and screwdrivers.
    b(333,32,151,108,'#6a3e48',ink,3)
    for(let i=0;i<24;i++)for(let j=0;j<17;j++){r(339+i*6,37+j*6,2,2,'#9b554e');r(339+i*6,36+j*6,2,2,'#43283b')}
    for(let i=0;i<4;i++){
      const x=347+12*i,y=56+i*3
      r(x-2,y,6,43-i*6,deep);r(x-1,y,4,39-i*6,'#ac9390');r(x-1,y,1,37-i*6,'#f1cc98')
      for(const yy of [y,y+38-i*6]){
        oval(x+1,yy,5,5,deep);oval(x,yy-1,4,4,'#caa78b')
        r(x-2,yy-6,4,6,'#653848');r(x-2,yy-6,1,4,'#efca90')
      }
      r(x-3,y-9,6,2,ink);r(x-1,y-9,2,5,ink)
    }
    for(let i=0;i<4;i++){
      const x=401+i*11,y=48+rand(5),c=[rust,'#cb3f34',moss,sun][i]
      r(x+2,y,3,50,ink);r(x+2,y+14,1,34,ice);b(x-1,y,8,21,c);r(x+1,y+2,2,12,'#ffdd9566')
      r(x-3,y+20,12,3,deep)
    }
    for(let i=0;i<3;i++){
      const x=451+i*5
      rope(x-3,45,x+15,45,45,ink,3)
      rope(x-3,45,x+15,45,41,[rust,'#607e84',brick][i],2)
    }
    // Shelves, magazines, parts bins and cardboard cartons.
    function shelf(x,y,w){
      b(x,y,w,10,wood,ink,2);r(x+2,y+1,w-4,2,'#d67c45');r(x+3,y+4,w-8,1,'#ab593e')
      for(const j of [x+6,x+w-12]){r(j,y+9,5,16,deep);ln(j,y+19,j+9,y+10,ink,2)}
    }
    function books(x,y,n){
      for(let i=0;i<n;i++){
        const w=rand(7)+6,h=rand(16)+21
        b(x,y-h,w,h,pick([rust,jade,blue,brick,'#9e7b5d','#93504b',wine]))
        r(x+1,y-h+1,1,h-3,'#ffd0895e');r(x+2,y-h+5,w-4,2,'#d8a673')
        if(i%2===0)r(x+2,y-6,w-4,1,'#df9f69')
        x+=w
      }
    }
    shelf(324,24,164);books(346,24,6)
    b(409,-5,50,29,'#996144',ink,2);r(427,0,8,11,'#cc8c55');b(413,11,15,8,'#e4bd8d',wood);r(415,13,10,1,wine);r(415,15,7,1,wine)
    shelf(321,129,166);books(327,129,4)
    for(let i=0;i<2;i++){
      b(375,101+i*14,52,14,'#49616a',ink,2);r(378,103+i*14,45,1,ice)
      b(391,105+i*14,16,6,'#e5c597',deep)
    }
    b(431,100,44,29,'#a96243',ink,2);r(434,102,39,2,'#cf874c');r(448,102,7,11,'#d79e60');b(435,116,15,7,'#e5b884',brick);r(438,118,8,1,wine)
    // Task light in the rafters.
    for(const x of [203,294]){r(x,0,3,24,ink);r(x+1,0,1,20,'#825453')}
    b(194,18,113,11,deep,ink,2);r(198,20,105,2,'#91716a');r(189,25,123,6,ink);r(194,29,113,4,sun);r(196,29,109,3,milk)
    poly([[197,33],[304,33],[357,194],[144,194]],'#ffba4f13')
    // Workbench planks converging toward the back of the room.
    r(0,185,480,103,ink)
    const rows=[187,201,218,240,265,280]
    for(let i=0;i<5;i++){
      const y=rows[i],h=rows[i+1]-y
      r(0,y,480,h-1,['#ae593d','#bf663e','#c36a40','#c56b42','#ac563c'][i])
      r(0,y,480,1,'#ee8b4e');r(0,y+h-2,480,1,'#78363b')
      for(let j=0;j<100;j++){
        const x=rand(480),t=y+1+rand(h-3),w=rand(31)+1
        r(x,t,w,1,pick(['#ffb65744','#8b363a4d','#662f372b']))
      }
      for(let j=0;j<4;j++){const x=rand(480),t=y+rand(h-6)+3;oval(x,t,8,2,'#84403355');r(x-5,t,11,1,'#ab563f')}
    }
    r(0,280,480,8,wood);r(0,280,480,2,'#ef8e4f');r(0,283,480,2,'#8a4238')
    for(const x of [0,26,87,115])poly([[x,147],[x+24,147],[x+230,279],[x+154,279]],'#ffbb5016')
    // Small parts cabinet at the back of the bench.
    b(351,146,69,50,'#58434b',ink,2)
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      const x=354+i*16,y=149+14*j
      b(x,y,15,13,blue);r(x+1,y+1,13,2,'#809296');r(x+4,y+4,7,4,'#e3b88a');r(x+6,y+5,3,1,wine);r(x+3,y+10,9,2,deep)
    }
    b(425,146,62,54,'#973c36',ink,2);r(428,148,52,4,'#ff8150')
    for(let i=0;i<3;i++){const y=155+14*i;b(428,y,57,13,'#c14b37',deep);r(430,y+2,50,1,'#fb8751');b(442,y+4,29,6,'#a79484');r(444,y+5,25,1,'#ead3ae')}
    // Oscilloscope with luminous phosphor trace.
    oval(412,213,58,8,'#562b38')
    b(365,164,88,49,'#866250',ink,2);r(369,165,80,3,'#f1bc7d')
    b(357,170,87,46,'#c6946c',ink,2);r(360,172,80,2,'#f5cb91');r(360,173,2,38,'#f6d79e')
    b(365,176,49,32,'#77534c',deep,1);b(368,179,43,26,'#163640',ink,2)
    for(let i=0;i<7;i++)r(371+i*6,181,1,22,'#24565a')
    for(let i=0;i<4;i++)r(370,182+6*i,39,1,'#24565a')
    for(let i=0;i<38;i++)r(370+i,191+Math.sin(i*.35)*5+Math.cos(i*.78)*2,1,2,'#89e7a3')
    for(let i=0;i<2;i++)for(let j=0;j<3;j++){
      const x=422+11*i,y=181+11*j
      oval(x,y,5,5,'#f1c992');oval(x,y-1,4,4,ink);oval(x-1,y-2,3,3,'#514854');r(x-1,y-4,1,3,'#ece0ae')
    }
    r(417,210,7,2,ink);r(425,210,3,2,'#62f595')
    // Articulated enamel lamp.
    oval(61,208,47,7,'#6a3037');oval(52,204,33,7,ink);oval(52,201,31,6,jade);oval(50,199,28,5,'#57958b')
    r(37,194,21,5,ink);r(39,194,17,3,'#53716f')
    function arm(x,y,u,v){
      ln(x,y,u,v,ink,6);ln(x+1,y+1,u+1,v+1,'#456874',3);ln(x+1,y+1,u+1,v+1,'#9bb2a0')
    }
    arm(42,193,12,124);arm(52,192,22,121);arm(14,122,87,87);arm(21,130,91,95)
    ln(23,138,35,162,ink,3);for(let i=0;i<9;i++)ln(23+i,139+i*2,27+i,137+i*2,'#a3786a')
    for(const [x,y] of [[48,193],[20,126],[90,93]]){
      oval(x,y,8,8,ink);oval(x,y,6,6,jade);oval(x-1,y-1,4,4,ice);oval(x,y,2,2,ink)
    }
    ln(92,94,105,109,ink,10);ln(94,94,106,108,ice,5)
    poly([[85,120],[124,104],[191,208],[110,225]],'#ffe97c23')
    poly([[89,102],[98,90],[107,87],[126,91],[143,107],[85,133],[81,121]],ink)
    poly([[90,103],[99,92],[107,89],[125,93],[139,106],[87,129],[84,121]],jade)
    poly([[89,103],[97,94],[109,90],[121,94],[108,98],[86,122]],'#69a89b')
    ln(95,99,104,93,'#c0d29e',2);ln(82,127,138,102,ink,5);ln(83,127,139,102,'#6e9a8f',3)
    poly([[87,132],[141,107],[135,118],[109,131],[94,135]],'#ffda78')
    oval(116,124,9,5,gold);oval(116,123,7,4,milk)
    // Pencil jar, books and a pot of succulents.
    for(let i=0;i<5;i++){
      const x=102+i*4
      ln(x,174,x-13+i*5,141+rand(12),ink,4)
      ln(x+1,171,x-12+i*5,143+rand(10),pick([sun,'#ff7b37',rust,ice]),2)
    }
    b(99,165,26,33,'#803731',ink,2);r(101,167,18,27,'#bf553b');r(103,168,4,25,'#ea7444');r(102,170,20,2,'#713238')
    b(123,181,44,13,blue,ink,2);b(130,170,39,12,brick);r(133,173,29,6,'#efbb7f');r(127,184,30,7,'#f0ce8e')
    for(let i=0;i<9;i++){
      const x=155+rand(26),y=125+rand(17)
      ln(168,155,x,y,deep,5);ln(168,153,x+1,y+1,jade,3)
      oval(x,y,4,7,deep);oval(x-1,y,3,6,pick([jade,moss,'#789d59']));r(x-2,y-4,1,5,'#b3c974')
    }
    b(155,146,30,20,brick);b(152,143,35,6,rust);r(157,150,15,13,'#c96542')
    // Wires, coiled leads and the machine's contact shadow.
    for(const [x,y,u,v,sag,c,w] of [[286,203,381,211,12,ink,4],[323,206,447,206,25,ink,3],[325,204,444,206,25,'#966253',1],[144,194,253,202,18,ink,4],[378,208,467,202,22,'#ac4133',2]]){
      rope(x,y,u,v,sag,c,w)
    }
    poly([[151,202],[322,198],[359,216],[337,237],[349,250],[316,260],[170,258],[136,247],[127,226]],'#46263a88')
    oval(242,235,104,19,'#552b36')
    oval(246,233,96,12,'#321d31')
    // Coffee cup and a cork coaster.
    oval(93,241,36,7,'#833c36');oval(85,240,26,6,ink);oval(85,238,25,5,wood)
    b(96,208,17,22,'#e1ba8e',ink,2);b(97,212,11,13,wood,ink)
    b(66,201,36,39,'#9f6a58',ink,2);r(68,203,29,33,'#e8c392');r(69,205,23,29,'#ffe3ae');r(70,208,3,23,'#fff5cd')
    oval(84,202,17,4,ink);oval(84,203,16,3,'#ffe6b4');oval(84,203,14,2,'#613245');r(73,202,13,1,'#a35941')
    for(let i=0;i<7;i++)r(81-Math.min(i,5),214+i,6+Math.min(i,5)*2,1,i<4?'#f57a3e':'#f29a41')
    r(76,222,16,2,'#cb5138');r(79,225,10,2,'#a13e37')
    for(let i=0;i<3;i++)for(let j=0;j<14;j++)r(77+i*6+Math.sin(j*.5+i)*2,196-j,2,1,'#fff3c568')
    // An open engineering notebook in the near corner.
    poly([[-5,222],[48,227],[132,267],[103,291],[-4,291]],ink)
    poly([[-5,225],[47,230],[128,267],[101,291],[-4,291]],'#c08b68')
    poly([[-5,221],[46,226],[125,264],[97,287],[-4,285]],'#ffe4aa')
    poly([[-5,224],[17,221],[89,260],[56,288],[-4,288]],'#efc38b')
    for(let i=0;i<10;i++){ln(-1,233+i*5,51,261+i*5,'#c58a65');ln(32+i*4,231+i*3,45+i*5,237+i*3,'#b48568')}
    ln(17,223,88,260,'#825349',2);ln(88,260,55,287,'#825349',2)
    for(let i=0;i<8;i++){const x=85-i*4,y=263+i*3;ln(x-4,y-2,x+3,y+2,wine,2);r(x-4,y-2,2,1,milk)}
    ln(13,264,67,242,ink,5);ln(15,264,67,243,sun,3);ln(17,264,65,244,'#fff099')
    // A loose circuit board, chips and a screwdriver.
    poly([[372,234],[447,226],[482,252],[412,271]],ink)
    poly([[375,234],[446,228],[480,251],[412,267]],jade)
    poly([[377,234],[444,229],[476,249],[411,264]],'#498168')
    for(let i=0;i<6;i++){
      ln(386+i*7,235,404+i*7,249,'#8ab477');ln(403+i*7,249,417+i*7,246,'#bbbc6c')
      ln(423+i*6,259-i,428+i*6,263-i,gold,2)
    }
    for(const [x,y] of [[394,235],[418,245],[432,233]]){
      for(let j=0;j<5;j++)r(x+2+j*3,y-1,1,11,milk)
      b(x,y,18,9,deep);r(x+1,y+1,14,1,'#78747b');r(x+2,y+3,2,2,'#e3b777')
    }
    for(let i=0;i<5;i++){const x=445+rand(20),y=245+rand(9);b(x,y,5,6,blue);r(x+1,y+1,3,1,ice)}
    ln(314,268,392,248,ink,5);ln(315,269,386,251,'#af9984',2);ln(316,269,386,250,'#ffe4a6')
    ln(350,257,391,247,ink,10);ln(352,258,391,248,'#9f3734',7);ln(354,258,390,249,'#ed5b33',5);ln(356,258,389,250,'#ffb755',2)
    for(const x of [348,352,356])ln(x,258,x+2,266,deep,2)
    for(let i=0;i<14;i++){const x=310+rand(161),y=262+rand(15);if(x>368){r(x,y,4,3,ink);r(x+1,y,2,1,'#d7b49b')}}
    for(let i=0;i<72;i++){const x=rand(360),y=rand(196);r(x,y,1,1,'#ffe18660')}
  }
  globalThis.drawGarage=(canvas,spec)=>{
    const ctx=canvas.getContext('2d')
    const key=spec.site+'-'+spec.year
    if(!backdrop||key!==previous){
      backdrop=document.createElement('canvas');backdrop.width=480;backdrop.height=288
      background(backdrop.getContext('2d'),spec);previous=key
    }
    ctx.drawImage(backdrop,0,0)
    ctx.save();ctx.translate(241,252);drawHardware(ctx,spec);ctx.restore()
  }
})()

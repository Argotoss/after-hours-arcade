// The Away End · cup nights at Rookery Lane.
const CupArt=(()=>{
  'use strict';
  const ink='#0b162c',cream='#fff7d6',amber='#ffbd37';

  function fixture({round=0,opp,stage='draw',upset=false,season=1}={}){
    round=Math.max(0,Math.min(3,round|0));
    season=Math.max(1,season|0);
    const rival=Football.clubs[opp|0];
    const [name,light,dark]=rival&&Number(opp)>0?rival:['','d5e5f7','385d92'];
    const champions=stage==='champions',lost=stage==='loss',won=champions||stage==='win';
    return {round,season,name,light:'#'+light,dark:'#'+dark,champions,lost,won,upset:!!upset,
      seed:89341+season*1357+(opp|0)*2671+round*9817};
  }

  function draw(canvas,options){
    const f=fixture(options),p=Art.pen(canvas,640,164,f.seed);
    const {box,line,rnd,dot,oval,c}=p;
    function wash(x,y,r,colour){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,colour);g.addColorStop(1,colour.slice(0,7)+'00');
      box(x-r,y-r,r*2,r*2,g);
    }
    function spark(x,y,r,colour){
      box(x-r,y,r*2+1,1,colour);box(x,y-r,1,2*r+1,colour);
      if(r>2)box(x-1,y-1,3,3,colour);
      dot(x,y,'#ffffff');
    }
    p.wash=wash;p.spark=spark;
    sky(p,f);
    neighbourhood(p,f);
    stadium(p,f);
    if(f.lost){
      box(0,0,640,164,'#1d334851');
      for(let i=0;i<380;i++){
        const x=rnd(646),y=rnd(164);
        line(x,y,x-2,y+3+rnd(4),'#9bd4ef61');
      }
    }
    // The presentation table projects out over the rail.
    const x=468;
    wash(x,74,85,f.champions?'#ffbf4690':f.lost?'#6aabde40':'#7fcaff86');
    box(x-64,150,129,14,ink);
    box(x-62,151,125,13,'#23345a');
    for(let i=-59;i<=59;i+=9)box(x+i,153,4,11,'#172441');
    box(x-62,154,125,2,'#ac733b');box(x-62,154,125,1,'#ffd56d');
    oval(x,149,63,5,'#405f81');oval(x,149,53,4,'#152339');
    oval(x,149,40,4,'#08132a');
    trophy(p,f,x);
    if(f.won){
      const colours=[amber,cream,'#f67b54','#91dcff',f.champions?'#ffe177':f.light];
      for(let i=0;i<(f.champions?220:f.upset?143:80);i++){
        const a=226+rnd(420),b=rnd(164);
        if(Math.abs(x-a)<35&&b>21&&b<143)continue;
        const colour=colours[rnd(colours.length)];
        line(a,b,a+rnd(5)-2,b+rnd(4),colour,rnd(5)?1:2);
      }
    }
  }

  function sky(p,f){
    const {c,box,dot,line,oval,rnd,wash,spark}=p;
    const sky=c.createLinearGradient(0,0,0,88);
    const colours=f.lost?['#0b182c','#243954','#546881','#8191a0']:
      f.champions?['#100f36','#303979','#ac5681','#ffb768']:
      [['#091535','#153a70','#407bb0','#eb9979'],['#080e30','#1f3872','#635e9f','#ffb780'],
        ['#061333','#09416d','#247d9d','#acbec2'],['#110e37','#203571','#6a67a4','#f39e82']][f.round];
    colours.forEach((v,i)=>sky.addColorStop(i/3,v));
    box(0,0,640,164,sky);
    for(let i=0;i<155;i++){
      const x=rnd(640),y=rnd(59);
      if(i%23===0)spark(x,y,1,'#abcdea');
      else dot(x,y,i%3?'#98bee4a6':'#fffad4');
    }
    const mx=367+f.round*5,my=23+(f.season%3)*3;
    wash(mx,my,57,'#8bd3ff95');wash(mx,my,24,'#cbf3ff98');
    oval(mx,my,13,13,'#9ccced');oval(mx,my-1,12,12,'#e1f4fd');
    oval(mx-2,my-2,10,10,'#fffde6');
    for(const [a,b,r] of [[-7,1,2],[-4,4,2],[4,-6,1],[6,0,3],[2,6,1]])
      oval(mx+a,my+b,r,r,'#c7e4f46b');
    // Broken moonlit shelves of cloud, with a second bank in wet weather.
    function cloud(x,y,w,h,top,base){
      const phase=rnd(50);
      for(let i=0;i<w;i++){
        const shape=Math.sin(Math.PI*i/w)*(.72+.18*Math.cos((i+phase)*.18)+.1*Math.sin(i*.42));
        const height=Math.round(h*shape),dy=Math.round(Math.sin(i*.12)*1.3);
        box(x+i,y+dy-height,1,height+1,base);
        if(height>2)box(x+i,y+dy-height,1,Math.ceil(height/4),top);
      }
      for(let i=0;i<7;i++)box(x+rnd(w)-5,y+1+rnd(3),4+rnd(17),1,base);
    }
    for(const [x,y,w,h] of [[-19,18,139,24],[157,41,134,25],[272,20,71,11],[320,38,53,5],
      [412,17,40,4],[517,32,89,13],[565,15,106,23],[206,55,195,10],[491,56,169,12]]){
      cloud(x+rnd(14)-6,y+rnd(5)-2,w,h,'#6fa0dc72','#142d59a8');
    }
    if(f.lost)for(let x=-32;x<630;x+=85)cloud(x,26+rnd(17),114+rnd(50),24,'#3f5975cc','#132840c7');
    for(let i=0;i<48;i++)box(rnd(640),45+rnd(22),6+rnd(30),1,'#fda89a36');
    if(f.champions){
      for(let i=0;i<17;i++){
        const t=Math.PI*(i+.1)/17;
        p.poly([468,84,468+Math.round(165*Math.cos(t)),84-Math.round(165*Math.sin(t)),
          468+Math.round(165*Math.cos(t+.055)),84-Math.round(165*Math.sin(t+.055))],'#ffcd7724');
      }
    }
    function burst(x,y,r,col){
      wash(x,y,r*1.35,col+'5b');
      for(let i=0;i<22;i++){
        const a=i*Math.PI/11,d=r*(.6+rnd(42)/100);
        for(let j=2;j<=9;j++){
          if(rnd(5)===0)continue;
          const dx=Math.cos(a)*d*j/9,dy=Math.sin(a)*d*j/9+j*j*.047;
          dot(x+dx,y+dy,j<5?cream:col);
          if(j===9&&i%3===0)dot(x+dx,y+dy+2,cream);
        }
      }
      spark(x,y,2,cream);
    }
    if(f.won){
      burst(554,28,21,'#ffd16a');
      if(f.upset||f.champions){burst(409,21,17,'#ffb165');burst(285,27,22,'#76e0ff')}
      if(f.champions){burst(584,46,13,'#fe9296');burst(335,12,11,'#8bfcff');burst(156,30,27,amber)}
      if(f.upset){
        // Long, curling trails from the pyrotechnics at the home end.
        for(const [x,y,d] of [[342,8,-1],[431,11,1],[579,9,-1]]){
          for(let j=0;j<39;j++){
            const u=x+d*Math.round(j*.45+2*Math.sin(j/9));
            const v=y+Math.round(j*j/32);
            if(j<15||rnd(3))dot(u,v,j<8?cream:amber);
            if(!rnd(3))dot(u+rnd(7)-3,v+rnd(4),'#ffc5768f');
          }
          spark(x,y,2,cream);
        }
      }
    }else if(!f.lost){
      for(const [x,y] of [[390,34],[397,30],[404,29],[385,39],[400,36],[412,34]]){
        box(x,y,2,1,ink);dot(x+2,y+1,ink);box(x+3,y,2,1,ink);
      }
    }
  }

  function neighbourhood(p,f){
    const {box,line,oval,poly,dot,rnd,wash}=p;
    for(let x=0;x<640;x++){
      const y=61+Math.round(4*Math.sin(x/34)+3*Math.sin(x/15))+rnd(3);
      box(x,y,1,48,'#2d4870');
      if(rnd(6)===0)dot(x,y+3,'#fec483');
    }
    for(let x=0;x<640;x+=8){
      const y=65+rnd(6);
      box(x,y,7+rnd(7),28,'#233958');box(x+4,y-4,2,5,'#233958');
      box(x+2,y+2,2,2,rnd(3)?'#bc8d7e':'#fcd392');
    }
    // The clock over the terraces shows an evening kick-off.
    function clockTower(x,y){
      box(x-7,y,15,48,'#182845');box(x-6,y,4,45,'#345577');
      poly([x-7,y,x,y-19,x+7,y],ink);line(x-6,y-1,x,y-19,'#7597b1');
      box(x,y-23,1,7,ink);box(x-2,y-21,5,1,ink);
      box(x-9,y,19,3,ink);box(x-8,y+13,17,2,ink);
      for(const a of [-7,6])box(x+a,y-4,2,6,ink);
      wash(x,y+7,11,'#ffb43c65');
      oval(x,y+7,4,4,ink);oval(x,y+7,3,3,'#ffda88');
      line(x,y+7,x-3,y+7,ink);line(x,y+7,x-1,y+9,ink);
      for(let i=-4;i<=4;i+=4)box(x+i,y+17,2,7,'#e9ad6b');
    }
    clockTower(570,55);clockTower(183,54);
    for(let x=-5;x<640;){
      const w=14+rnd(9),y=77+rnd(7),wall=['#383754','#593e51','#3e4261'][rnd(3)];
      box(x,y,w,23,wall);
      poly([x-1,y,x+4,y-8,x+w-5,y-8,x+w+1,y],ink);
      box(x+4,y-8,w-8,1,'#7489a3');box(x+2,y-11,3,7,ink);box(x+1,y-12,5,1,'#6584a6');
      box(x,y,w,2,'#121c34');box(x,y+2,2,21,'#292740');
      for(let a=4;a<w-2;a+=6)for(let b=4;b<19;b+=7){
        box(x+a-1,y+b-1,4,5,'#1c223b');
        if(rnd(4)){box(x+a,y+b,2,3,rnd(3)?'#ffb460':'#ffdf94');box(x+a,y+b+1,2,1,'#c87747')}
      }
      if(rnd(3)===0)wash(x+5,y+9,13,'#ff8b353c');
      x+=w;
    }
    // Pierced brick arches leave the lit parlour windows visible below the train.
    for(let x=13;x<443;x+=34){
      for(let i=-17;i<17;i++){
        const h=Math.abs(i)>13?34:20-Math.round(Math.sqrt(169-i*i));
        box(x+i,67,1,h,'#1c2a48');
        box(x+i,65+h,1,3,'#0e1d36');
        if(h<34)box(x+i,64+h,1,2,i<0?'#94605a':'#6c5360');
      }
      box(x-17,85,5,2,'#815b59');box(x+12,85,5,2,'#815b59');
      box(x-1,70,3,4,'#8b6970');box(x-16,88,1,12,'#435779');
      for(let j=0;j<5;j++)box(x-17+j%2,73+j*3,3,1,j%2?'#354262':'#473f5b');
      wash(x,90,13,'#f1965730');
      if(x%68===13){
        box(x-17,77,5,1,ink);box(x-14,78,2,3,cream);wash(x-13,79,10,'#ffb65399');
      }
    }
    box(0,65,473,4,ink);box(0,68,470,1,'#a57369');box(0,65,472,1,'#718baa');
    for(let x=0;x<455;x+=10)box(x,62,1,4,ink);
    box(0,62,461,1,'#16283d');
    const engine=403-f.round*12+f.season%8;
    for(let car=0;car<5;car++){
      const x=engine-43*(car+1);
      box(x,54,42,10,ink);box(x+1,55,40,7,car%2?'#784458':'#743b4a');
      box(x+1,54,40,1,'#9da4b2');box(x,61,42,1,'#eba35f');
      for(let j=0;j<7;j++){
        box(x+2+j*5,56,4,4,ink);box(x+2+j*5,56,3,3,rnd(4)?'#f6c981':'#af7c67');
        if(rnd(2))dot(x+3+j*5,58,ink);
      }
      box(x+37,55,3,7,'#243444');box(x+37,56,2,3,cream);
    }
    box(engine-3,56,4,8,'#e7ab53');box(engine,59,2,2,cream);wash(engine+1,60,10,'#ffbf7399');
    poly([engine+1,59,engine+28,64,engine+1,61],'#ffdc863b');
  }

  function stadium(p,f){
    const {box,dot,line,poly,oval,rnd,wash,spark}=p;
    function tower(x,y,side){
      for(const d of [-1,1]){
        line(x+d*2,y+7,x+d*6,101,ink,2);
        line(x+d*2+1,y+7,x+d*6+1,101,'#597596');
      }
      for(let j=y+10;j<98;j+=8){
        const w=2+Math.floor((j-y)/17);
        line(x-w,j,x+w,j+8,ink);line(x+w,j,x-w,j+8,ink);
        box(x-w,j,w*2+2,1,'#324967');
      }
      poly([x-side*12,y+6,x+side*12,y+6,x+side*144,134,x+side*35,128],'#a2dbff24');
      poly([x,y+6,x+side*11,y+6,x+side*97,132,x+side*54,134],'#b3dcff1c');
      for(let i=0;i<32;i++){
        const depth=10+rnd(52);
        dot(x+side*Math.round(depth*(.5+rnd(70)/100)),y+depth,'#d7f0ff98');
      }
      box(x-14,y-1,29,14,ink);box(x-16,y+12,33,2,ink);box(x-14,y-1,29,1,'#7294be');
      wash(x,y+5,45,'#78c9ffa1');wash(x,y+5,22,'#bbfaffbf');
      for(let j=0;j<3;j++)for(let i=0;i<6;i++){
        const u=x-12+i*5,v=y+1+j*4;
        if(f.lost&&i===1&&j===0)continue;
        box(u,v,4,3,'#9bdefb');box(u,v,3,2,'#ffffe8');
      }
      box(x-24,y+5,49,1,'#cef4ff84');spark(x+8,y+5,3,'#ffffff');
    }
    tower(308,23,1);tower(610,18,-1);
    if(f.round>1){tower(226,34,1);tower(634,47,-1)}
    for(const [x,w] of [[11,226],[580,75]]){
      box(x,84,w,24,ink);
      poly([x-6,86,x+4,78,x+w-5,78,x+w+6,86],'#273c5c');
      for(let i=4;i<w-4;i+=5)line(x+i,79,x+i-4,85,'#405679');
      box(x+3,78,w-7,1,'#99bad4');box(x-6,85,w+12,3,ink);
      box(x-6,85,w+12,1,'#bc7955');box(x,88,w,2,'#603e43');
      for(let a=x+4;a<x+w;a+=16){
        box(a,89,9,1,cream);wash(a+4,90,10,'#ffc47199');box(a-3,87,1,21,'#45627e');
      }
    }
    // Per-column offsets keep the scarves and heads from forming a regular grid.
    const rows=4+f.round;
    box(0,109-rows*3,640,rows*3+2,ink);
    for(let j=rows;j>0;j--)for(let i=0;i<640;i+=3){
      const x=i+rnd(2),y=109-j*3+rnd(3),visiting=x>526;
      if(f.lost&&rnd(5)===0)continue;
      const coat=[ink,'#37537a','#1a263f',visiting?f.dark:'#46517a',visiting?f.light:amber,'#aa5851'][rnd(6)];
      box(x-1,y+1,4,4,coat);
      box(x,y,2,2,['#d89969','#ffd199','#a66955','#714b43','#2f3956'][rnd(5)]);
      if(f.won&&rnd(5)===0)line(x,y+2,x+2,y-2,coat);
      if(!rnd(f.won?36:f.lost?128:72))spark(x,y,1,'#f1ffff');
    }
    for(let x=0;x<640;x+=20){
      box(x,109,20,6,ink);box(x,110,19,4,[amber,'#963e48','#6497b8','#efc394','#537c95'][x/20%5]);
      for(let i=0;i<4;i++)box(x+2+i*4,111,2,2,'#05224870');
    }
    box(0,115,640,49,'#346460');
    for(let i=-12;i<=12;i++){
      const a=i*30;
      poly([410+a,115,440+a,115,464+a*1.8,164,410+a*1.8,164],i%2?'#307260':'#2b6459');
    }
    for(let i=0;i<580;i++)box(rnd(640),116+rnd(48),2+rnd(4),1,rnd(2)?'#bcdcad33':'#173e562e');
    const chalk='#bedbbf';
    box(0,118,640,1,chalk);
    line(381,118,361,164,chalk);
    for(let i=0;i<180;i++)dot(374+Math.round(43*Math.cos(i*.036)),134+Math.round(8*Math.sin(i*.036)),chalk);
    box(373,134,3,1,cream);
    line(547,122,636,122,chalk);line(547,122,607,161,chalk);
    // White posts and a net receding towards the railway end.
    for(let i=0;i<8;i++)line(590+4*i,112+2*i,590+4*i,124+2*i,'#c7e9dd9c');
    for(let j=0;j<=4;j++)line(590,112+j*3,618,126+j*3,'#d7f0e090');
    line(587,111,614,125,cream,2);line(587,111,587,123,cream,2);
    line(614,125,614,137,cream,2);box(615,125,7,1,cream);box(621,125,1,13,cream);
    function flag(x,y,w,d,a,b){
      line(x,109,x+d*3,y,ink,2);line(x+1,108,x+d*3+1,y,'#b3bace');
      dot(x+d*3,y-1,cream);
      for(let i=1;i<=w;i++){
        const u=x+d*(3+i),v=y+Math.round(Math.sin(i*.28)*2+i*.13);
        const h=Math.round(w*.51);
        box(u,v,1,h,a);box(u,v+Math.floor(h*.37),1,Math.floor(h*.28),b);
        box(u,v,1,1,'#fff5b598');box(u,v+h-1,1,1,ink);
        if(Math.cos(i*.28)<-.36)box(u,v,1,h,'#11213b40');
      }
    }
    flag(345,f.lost?85:73,24,1,amber,ink);flag(393,81,15,-1,amber,ink);
    flag(543,f.lost?73:68,24,1,f.champions?amber:f.light,f.champions?ink:f.dark);
    flag(276,77,19,-1,amber,ink);flag(158,64,26,1,amber,ink);
    if(f.round>=2){flag(579,82,17,1,f.light,f.dark);flag(331,82,13,-1,cream,amber)}
    // Close supporters frame the presentation table.
    line(0,151,640,143,ink,3);line(0,150,640,142,'#869ba4');
    for(let i=0;i<640;i+=27)box(i,151-Math.round(i/80),3,18,ink);
    for(let i=0;i<640;i+=10+rnd(6)){
      const y=147+rnd(11)-Math.floor(Math.abs(465-i)/60);
      const coat=rnd(2)?ink:'#111e37',colour=i>550&&!f.champions?f.light:amber;
      if((f.won||rnd(5)===0)&&!f.lost&&rnd(3)===0){
        line(i-5,y+7,i-11,y-6,coat,3);line(i+5,y+7,i+11,y-7,coat,3);
        box(i-11,y-8,25,4,colour);box(i-11,y-7,25,1,ink);
        for(const a of [-12,11])box(i+a,y-8,3,8,colour);
      }
      oval(i,y,4,5,coat);oval(i,y+11,10,8,coat);
      if(!rnd(3)){box(i-4,y-2,9,2,colour);box(i-1,y-6,3,2,colour)}
      if(!rnd(4))box(i-5,y+4,11,2,colour);
    }
  }

  function trophy(p,f,x){
    const {box,oval,line,dot,poly,wash,spark}=p;
    const gold=['#602e29','#964626','#c5732b','#ec9b39','#ffc755','#ffe18b','#fff5c3','#fffef0'];
    const silver=['#1b2c49','#354875','#526d99','#7d9eca','#a0cae8','#c7e7f2','#e1faff','#fffef1'];
    const metal=f.champions?gold:f.lost?['#172440','#273655','#425877','#647c9d','#86a7c8','#aacadb','#cbe2f4','#e7f2ff']:silver;
    // Turn the silhouette a scanline at a time. The bands are interrupted
    // reflections of the floodlights, dark stands and the grass below.
    const bands=[[-1,0],[-.96,6],[-.9,3],[-.83,1],[-.74,4],[-.63,7],[-.48,6],[-.38,5],
      [-.23,4],[-.12,3],[.08,2],[.25,1],[.43,2],[.51,4],[.59,6],[.67,4],[.72,2],[.84,1],[.93,5],[1,0]];
    function turn(profile,palette=metal){
      for(let j=1;j<profile.length;j++){
        const [y0,r0]=profile[j-1],[y1,r1]=profile[j];
        for(let y=y0;y<y1;y++){
          const r=Math.round(r0+(r1-r0)*(y-y0)/(y1-y0));
          const lean=Math.sin((y-39)*.07)*r*.07;
          box(x-r-2,y,r*2+5,1,ink);
          let a=-r;
          for(let i=1;i<bands.length;i++){
            const t=bands[i][0],b=Math.round(t*r+lean*(1-t*t));
            const shade=bands[i-1][1];
            if(b>a)box(x+a,y,b-a,1,palette[shade]);
            a=b;
          }
          dot(x+r,y,palette[1]);
        }
      }
    }
    function curve(y,w,sag,col,h=1){
      for(let a=-w;a<=w;a++)box(x+a,y+Math.round(sag*(1-a*a/(w*w))),1,h,col);
    }
    function bead(y,r,palette){
      turn([[y,r-1],[y+1,r],[y+3,r],[y+4,r-1]],palette);
      curve(y,r,1,palette[6]);curve(y+3,r,1,palette[0]);
      box(x-r+4,y+1,Math.max(3,Math.floor(r*.42)),1,palette[7]);
    }
    // Polished walnut, stepped foot and the brass engraver's plate.
    turn([[125,24],[129,30],[139,31],[142,35],[146,36],[149,34]],
      ['#1a1424','#2e1b2b','#452538','#633044','#814139','#995643','#bd704b','#dc9057']);
    bead(125,29,gold);bead(140,34,gold);
    curve(146,36,2,'#241625',2);curve(148,35,2,ink);
    box(x-18,130,37,11,ink);box(x-17,131,35,9,'#a85d32');
    box(x-16,131,33,8,'#fac264');box(x-15,131,31,1,cream);
    for(const d of [-1,1]){dot(x+d*14,135,ink);dot(x+d*14,134,cream)}
    for(let i=0;i<=f.round;i++){
      const a=x+6*i-f.round*3;
      box(a-1,134,3,3,'#894527');box(a-2,135,5,1,'#763124');box(a,133,1,5,'#763124');
    }
    turn([[96,12],[103,8],[110,7],[114,9],[119,18],[122,24],[125,25]]);
    bead(120,23,metal);bead(111,11,gold);bead(102,12,metal);
    for(const d of [-1,1]){
      const a=f.champions||d<0?amber:f.light,b=f.champions||d<0?ink:f.dark;
      // Folded silk strips are drawn behind the cast scrolls.
      const tail=f.lost?5:13;
      for(let i=0;i<2;i++){
        const length=(i?58:74)+(d<0?4:-3);
        for(let j=0;j<length;j++){
          const shift=Math.round((i?4:tail)*Math.sin(j*.083+i)*j/length);
          const u=x+d*(45+shift+Math.round(j*.15)-(i?8:0));
          const v=42+j;
          box(u-4,v,9,1,ink);box(u-3,v,7,1,i?b:a);
          box(u-2,v,1,1,cream+'aa');
          if(j%23>14)box(u-3,v,7,1,'#18234a52');
          if(j===length-6||j===length-4)box(u-3,v,7,1,i?a:b);
        }
      }
      const path=[[27,51],[34,47],[37,40],[43,36],[50,36],[55,41],[56,49],[54,59],
        [48,69],[38,76],[36,82],[39,86],[44,85],[45,81],[42,80]];
      function scroll(points,width,offset,col){
        const k=Math.floor(width/2);
        for(let j=1;j<points.length;j++){
          const [sx,sy]=points[j-1],[tx,ty]=points[j];
          line(x+d*sx-k,sy-k+offset,x+d*tx-k,ty-k+offset,col,width);
        }
      }
      for(const shape of [path,[[26,82],[32,82],[38,76]]]){
        scroll(shape,9,0,ink);scroll(shape,6,0,metal[1]);
        scroll(shape,4,-1,metal[4]);scroll(shape,2,-2,metal[7]);
      }
      oval(x+d*43,82,3,3,gold[2]);oval(x+d*43,81,2,2,gold[6]);
      const u=x+d*45;
      poly([u-12,31,u,35,u+11,31,u+10,43,u,40,u-10,44],ink);
      poly([u-10,33,u,36,u+9,33,u+8,41,u,39,u-9,42],a);
      line(u-8,37,u+7,38,b,2);box(u-3,34,6,8,b);box(u-2,34,4,6,a);
      box(u-2,34,3,1,cream);
    }
    // Bellied bowl, moulded shoulder and a fluted lower band.
    turn([[45,32],[50,31],[53,28],[59,29],[69,32],[77,32],[84,29],[91,24],[96,17],[100,11],[103,10]]);
    curve(49,30,3,metal[0],2);curve(52,28,2,metal[6]);
    curve(54,28,2,metal[2]);curve(80,30,4,metal[0],2);curve(81,30,4,gold[4]);
    curve(82,30,4,gold[6]);curve(83,29,4,metal[1]);
    for(let a=-25;a<=25;a+=5){
      const y=87-Math.round(a*a/160);
      line(x+a,y,x+Math.round(a*.44),97-Math.round(a*a/115),metal[1]);
      line(x+a+1,y,x+Math.round(a*.44)+1,96-Math.round(a*a/115),metal[5]);
    }
    bead(98,15,gold);
    // A stitched ball in an enamel roundel, between chased laurel leaves.
    for(const d of [-1,1]){
      line(x+d*8,81,x+d*19,73,gold[1],2);
      line(x+d*19,73,x+d*20,62,gold[2]);
      for(let i=0;i<5;i++){
        const u=x+d*(13+Math.round(Math.sin(i*.48)*7)),v=79-4*i;
        line(u,v,u+4*d,v-3,gold[4],2);line(u,v,u-d*2,v-4,gold[5]);
      }
    }
    oval(x,70,13,13,metal[0]);oval(x,69,12,12,gold[6]);oval(x,70,11,11,gold[3]);
    oval(x,69,10,10,ink);oval(x,69,8,8,cream);
    for(let i=0;i<5;i++){
      const t=i*Math.PI*.4;
      const u=Math.round(Math.sin(t)*7),v=Math.round(Math.cos(t)*7);
      line(x,69,x+u,69-v,ink);oval(x+u,69-v,2,2,ink);
    }
    poly([x,65,x+4,68,x+2,72,x-2,72,x-4,68],ink);
    turn([[24,5],[28,8],[31,16],[35,22],[41,28],[44,33]]);
    for(let i=-5;i<=5;i++){
      line(x+i*3,32,x+i*5,40,metal[2]);line(x+i*3-1,32,x+i*5-1,40,metal[6]);
    }
    bead(39,30,gold);bead(43,34,metal);bead(25,9,gold);
    oval(x,18,8,8,ink);oval(x,18,6,7,gold[2]);oval(x-1,17,5,6,gold[4]);
    oval(x-2,15,3,3,gold[6]);box(x-3,13,3,2,'#ffffff');
    if(!f.lost){
      for(const [a,b,r] of [[-21,44,5],[19,80,3],[-13,120,2],[51,37,2],[-3,14,3]]){
        wash(x+a,b,4*r,'#fff3ae82');spark(x+a,b,r,cream);
      }
    }
  }

  // The bevels are solid shapes. No shared paint-server IDs, even when the
  // same souvenir appears twice in a collection.
  function medal(options){
    const f=fixture(options);
    const [edge,shade,metal,glint]=f.champions?['#713522','#c67728','#ffca4b','#fff5b7']:
      f.lost?['#5b332f','#915749','#da956b','#ffddaa']:
      f.won?['#6f4129','#b07635','#efbb63','#fff0bc']:['#283954','#5b789a','#b5d3e2','#f1ffff'];
    const result=f.champions?'cup champions':f.lost?'defeat':f.won?'victory':'cup draw';
    const title='Rookfield FC'+(f.name?' v '+f.name:'')+' · Season '+f.season+
      ' · Cup round '+(f.round+1)+' · '+result+(f.upset?' · Upset':'');
    const label=title.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
    const path=(colour,d)=>'<path fill="'+colour+'" d="'+d+'"/>';
    const stroke=(colour,w,d)=>'<path fill="none" stroke="'+colour+'" stroke-width="'+w+'" d="'+d+'"/>';
    const disc=(colour,r,x=80,y=69)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+colour+'"/>';
    const mirror=art=>'<g transform="translate(160 0) scale(-1 1)">'+art+'</g>';
    const pair=art=>art+mirror(art);
    const turn=(deg,art)=>'<g transform="rotate('+deg+' 80 69)">'+art+'</g>';
    const text=(s,y,size,col)=>'<text x="80" y="'+y+'" font-size="'+size+'" fill="'+col+'">'+s+'</text>';
    function tail(a,b){
      return path(ink,'M38 85 12 150 35 144 48 159 75 102Z')+
        path(a,'M41 88 17 145 36 140 47 153 72 102Z')+
        path(b,'M47 91 26 143 36 140 41 146 63 101Z')+
        path(glint,'M41 89 17 145 20 144 44 89Z')+
        path('#0a182850','M35 105 27 123 52 142 60 124Z');
    }
    let art=tail(amber,ink)+mirror(tail(f.light,f.dark));
    // Knurled edge with alternating raised and recessed facets.
    let edgePath='';
    for(let i=0;i<80;i++){
      const a=i*Math.PI/40,r=i%2?62:67;
      edgePath+=(i?'L':'M')+Math.round(80+r*Math.sin(a))+' '+Math.round(69-r*Math.cos(a));
    }
    edgePath+='Z';
    art+='<g transform="translate(0 3)">'+stroke(ink,4,edgePath)+path(edge,edgePath)+'</g>';
    art+=stroke(ink,2,edgePath)+path(shade,edgePath);
    for(let i=0;i<40;i++){
      art+=turn(i*9,path(i<9||i>23?glint:metal,'M80 2 75 7 80 12Z')+
        path(i<9||i>23?metal:edge,'M80 2 85 7 80 12Z'));
    }
    art+=disc(edge,60)+disc(metal,58)+stroke(glint,2,'M23 70A57 57 0 0 1 124 33')+
      disc(ink,55)+disc('#1a2e49',53)+path(ink,'M27 69H133A53 53 0 0 1 27 69Z');
    for(const [i,letter] of [...'ROOKFIELD'].entries()){
      art+=turn((i-4)*12,text(letter,26,12,edge)+text(letter,25,12,glint));
    }
    art+=disc(shade,42)+disc(glint,41)+disc(ink,39)+disc('#b07020',37);
    art+=path(f.dark,'M80 32A37 37 0 0 1 80 106Z');
    for(let j=0;j<20;j++){
      art+=turn(j*18,path(j<10?f.light:amber,'M80 69 80 32 85 32.5Z'));
    }
    art+=disc('#101e34',31)+stroke(metal,1.5,'M49 69A31 31 0 0 1 111 69');
    // The pair of enamel side panels uses the two clubs' actual colours.
    function wing(a,b){
      return path(metal,'M37 41Q17 66 38 101L48 93Q31 67 47 47Z')+
        path(a,'M38 44Q21 67 38 98L45 92Q30 67 44 48Z')+
        path(b,'M31 57Q27 69 31 81L39 78Q37 69 39 60Z')+
        path(glint,f.upset?'M37 58 29 70H34L31 79 39 66H34Z':'M34 61 36 67 40 69 36 71 34 77 32 71 28 69 32 67Z');
    }
    art+=wing(amber,ink)+mirror(wing(f.light,f.dark));
    // Raised scroll handles, finial and fluted bowl echo the full-size cup.
    const handle='M64 57C49 40 46 69 64 72Q68 73 65 77';
    art+=pair(stroke(edge,7,handle)+stroke(metal,5,handle)+stroke(glint,1.8,handle));
    const bowl='M61 52H99L96 59C101 73 91 79 84 82V86L93 90V94H67V90L76 86V82C69 79 59 73 64 59Z';
    art+=stroke(edge,4,bowl)+path(metal,bowl)+
      path(shade,'M89 54H98L95 59Q101 74 83 82V87L92 91H82L80 80Q90 74 89 54Z')+
      path(glint,'M67 54H75Q68 68 76 78Q63 71 68 59Z M70 91 77 86 79 87 76 91Z')+
      path(edge,'M65 57H95V60H65Z M74 81H86V85H74Z M66 91H94V95H66Z')+
      path(glint,'M64 57H96V58H64Z M74 81H86V82H74Z M66 91H94V93H66Z')+
      path(shade,'M60 52 66 47 76 44 80 41 84 44 94 47 100 52V55H60Z')+
      path(metal,'M60 51 77 44 80 41 86 46 90 51Z')+
      path(glint,'M65 51 77 45 74 51Z M60 51H100V53H60Z')+
      disc(edge,5,80,40)+disc(metal,4,80,39)+disc(glint,2,79,38);
    art+=disc(edge,10,80,69)+disc(glint,9,80,68)+disc(ink,8,80,68)+disc(cream,6.6,80,68);
    for(let i=0;i<5;i++){
      art+='<g transform="rotate('+(72*i)+' 80 68)">'+path(ink,'M76 62 80 64 84 62 80 60Z M79.4 63H80.6V66H79.4Z')+'</g>';
    }
    art+=path(ink,'M80 65 83 67 82 71H78L77 67Z');
    // One punched star for each round reached.
    for(let i=0;i<=f.round;i++){
      art+='<g transform="translate('+(80+11*i-5.5*f.round)+' 101)">'+
        path(ink,'M0 -6 2 -2 6 -2 3 1 4 5 0 3 -4 5 -3 1 -6 -2 -2 -2Z')+
        path(glint,'M0 -4.5 1 -1 4.5 -1 2 1 3 4 0 2 -3 4 -2 1 -4.5 -1 -1 -1Z')+'</g>';
    }
    const banner='M18 106H142L136 119 142 132H18L24 119Z';
    art+=stroke(ink,5,banner)+path(shade,banner)+path(metal,'M18 106H142L136 118 140 128H20L24 118Z')+
      path(glint,'M18 106H142L141 108H19Z M18 106 26 118 22 128H20L24 118Z')+
      path(ink,'M26 110H134L131 118 134 127H26L29 118Z')+
      text('SEASON '+f.season,125,Math.min(16,144/(7+String(f.season).length)),edge)+
      text('SEASON '+f.season,124,Math.min(16,144/(7+String(f.season).length)),glint);
    art+=path('#fffef3','M31 22 33 29 40 31 33 33 31 40 29 33 22 31 29 29Z M112 48 113 52 117 53 113 54 112 58 111 54 107 53 111 52Z');
    return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 160 160" role="img" aria-label="'+
      label+'" focusable="false"><title>'+label+'</title><g aria-hidden="true" font-family="Arial, sans-serif" font-weight="900" text-anchor="middle">'+art+'</g></svg>';
  }
  return {draw,medal};
})();

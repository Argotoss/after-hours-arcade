// Low-resolution, hand-built scenery. Drawing at native pixel size keeps the edges crisp.
const Art=(()=>{
  function pen(canvas,w,h,seed=48761){
    canvas.width=w;canvas.height=h;
    const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
    const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
    function box(x,y,a,b,k){c.fillStyle=k;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b))}
    const dot=(x,y,k)=>box(x,y,1,1,k);
    function line(x,y,a,b,k,r=1){
      const len=Math.max(1,Math.abs(a-x),Math.abs(b-y));
      for(let i=0;i<=len;i++)box(Math.round(x+(a-x)*i/len),Math.round(y+(b-y)*i/len),r,r,k);
    }
    function oval(x,y,a,b,k){
      for(let j=-b;j<=b;j++){
        const d=Math.round(a*Math.sqrt(1-j*j/(b*b)));
        box(x-d,y+j,2*d+1,1,k);
      }
    }
    function poly(points,k){
      let low=999,high=-999;
      for(let i=1;i<points.length;i+=2){low=Math.min(low,points[i]);high=Math.max(high,points[i])}
      for(let y=low;y<high;y++){
        const xx=[];
        for(let i=0;i<points.length;i+=2){
          const j=(i+2)%points.length, a=points[i+1],b=points[j+1];
          if((a<=y&&b>y)||(b<=y&&a>y)) xx.push(points[i]+(points[j]-points[i])*(y-a)/(b-a));
        }
        xx.sort((a,b)=>a-b);
        for(let i=0;i<xx.length;i+=2)box(Math.round(xx[i]),y,Math.round(xx[i+1])-Math.round(xx[i]),1,k);
      }
    }
    function glow(x,y,r,k){
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,'#ffb86900');
      box(x-r,y-r,2*r,2*r,g);
    }
    return {c,rnd,box,dot,line,oval,poly,glow};
  }
  const glyphs={R:'75565',O:'75557',K:'55655',E:'74647',Y:'55222',L:'44447',A:'25755',N:'57775',C:'74447',F:'74644',B:'65656',T:'72222',H:'55755',U:'55557',P:'75744',S:'74717',I:'72227',D:'65556'};
  function words(box,text,x,y,k){
    for(const letter of text){
      const shape=glyphs[letter];
      if(shape)for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(+shape[j]&(4>>i))box(x+i,y+j,1,1,k);
      x+=4;
    }
  }
  function landscape(canvas,s){
    const {c,rnd,box,dot,line,oval,poly,glow}=pen(canvas,640,146);
    const night='#172036',rust='#a15146',cream='#ffe6a4',slate='#41405a';
    const sky=c.createLinearGradient(0,0,0,85);
    ['#696195','#ba7596','#f88b7b','#ffbe76','#ffe599'].forEach((col,i)=>sky.addColorStop(i/4,col));
    box(0,0,640,146,sky);
    glow(419,55,90,'#ffd57bfd');oval(419,55,17,17,'#ffeaa0');oval(419,55,15,15,'#fff6bd');
    function cloud(x,y,w,b,a,f){
      for(let i=0;i<w;i++){
        const wave=.6+.26*Math.cos(i*.216)+.12*Math.cos(i*.6);
        const t=Math.floor(Math.sin(i/w*3.14)*b*wave);
        box(x+i,y-t,1,t+1,a);
        box(x+i,y,1,1,f);
        if(t>5)box(x+i,y-1-Math.floor(t*.3),1,Math.ceil(t*.3),f+'75');
      }
      for(let i=0;i<8;i++)box(x+rnd(w)-6,y+1+rnd(4),4+rnd(14),1,f);
    }
    [[195,25,123,24],[254,34,99,15],[310,14,55,8],[489,16,130,21],[542,30,110,24],[35,43,120,28]].forEach(p=>cloud(...p,'#ad6689','#fa947c'));
    [[285,44,85,11],[320,48,66,8],[365,31,37,5],[456,40,73,9],[483,47,105,14],[576,55,71,12],[113,59,101,15],[19,20,81,12]].forEach(p=>cloud(...p,'#f28a7d','#ffc078'));
    for(let i=0;i<60;i++)box(rnd(640),39+rnd(27),3+rnd(23),1,'#ffd290aa');
    box(393,55,21,1,'#ffcd79');box(425,61,24,1,'#ffcc7c');
    for(const [x,y] of [[351,31],[359,26],[372,35],[382,32],[448,17],[455,21],[468,19],[391,40]]){
      box(x,y,2,1,slate);dot(x+2,y+1,slate);box(x+3,y,2,1,slate);
    }
    for(let i=0;i<640;i++){
      const y=65+Math.round(4*Math.sin(i/23)+6*Math.cos(i/49)+2*Math.sin(i/7))+rnd(2);
      box(i,y,1,40,'#b36371');
      box(i,74+Math.round(4*Math.cos(i/26))+rnd(3),1,31,'#894f68');
    }
    for(let i=0;i<165;i++){
      const x=rnd(640),y=66+rnd(11);
      box(x,y,5+rnd(8),21,'#864d63');box(x+3,y-3,1,4,'#864d63');
      if(i%3)box(x+2,y+2,2,1,'#f49b6a');
    }
    function chimney(x,y){
      box(x,y,5,39,'#75445b');box(x,y,1,37,'#e78761');box(x-1,y,7,2,'#633d56');
      for(let j=0;j<7;j++)box(x+2+j*3,y-3-j*2,3+j*2,2,'#f3a18a90');
    }
    chimney(306,43);chimney(314,50);chimney(594,44);
    // Starlings over the old church
    function tower(x,y){
      const k='#523954';
      box(x-6,y,13,28,k);box(x-5,y,3,28,'#a45152');box(x-7,y,15,2,k);
      poly([x-6,y,x,y-23,x+6,y],k);line(x-6,y-1,x,y-23,'#97525a');
      box(x,y-27,1,9,k);box(x-2,y-25,5,1,k);
      for(const d of [-6,6])box(x+d,y-4,1,6,k);
      oval(x+1,y+6,3,3,'#f7b76b');line(x+1,y+4,x+1,y+6,k);line(x+1,y+6,x+2,y+7,k);
      for(let i=0;i<3;i++)box(x-3+i*4,y+12,2,5,night);
    }
    tower(492,54);
    function house(x,y,w){
      const roof=['#50334a','#433049','#633b50'][rnd(3)], wall=['#a8554f','#b85b4b','#8b474b','#bd6e51'][rnd(4)];
      box(x,y,w,23,wall);
      box(x,y,5,23,'#734055');
      poly([x-2,y,x+4,y-8,x+w-5,y-8,x+w+1,y],roof);
      line(x+3,y-8,x+w-5,y-8,'#e38562');
      box(x-1,y,w+1,2,'#482d42');box(x+3,y-12,3,8,roof);box(x+2,y-12,5,1,night);
      for(let k=3;k<w-2;k+=5)for(let j=3;j<=10;j+=7){
        box(x+k,y+j,3,5,'#60354a');box(x+k,y+j,2,3,rnd(4)?'#fda861':'#413049');
        dot(x+k,y+j,'#ffe190');
      }
    }
    for(let x=0;x<650;){const w=14+rnd(13);house(x,77+rnd(7),w);x+=w}
    function tree(x,y,r,dark=false){
      const pal=dark?['#172031','#253044','#354343','#556044']:['#332e41','#514044','#805139','#b7693b'];
      box(x-1,y,3,r+6,pal[0]);
      for(let j=0;j<28;j++){
        const a=rnd(100)*.063, dx=Math.floor(Math.sin(a)*r*rnd(10)/11),dy=Math.round(Math.cos(a)*r*rnd(10)/10);
        oval(x+dx,y+dy,2+Math.floor(r*.35),2+Math.floor(r*.28),pal[dy<0?2:1]);
        box(x+dx-2,y+dy-3,4,2,pal[dy<0?3:2]);
      }
      for(let j=0;j<r*3;j++)box(x-r+rnd(r*2),y-r+rnd(r*2),2,1,pal[rnd(4)]);
    }
    for(let i=0;i<62;i++)tree(rnd(640),87+rnd(8),4+rnd(6),i%4===0);
    // Ground, alternating swathes and line markings
    box(0,96,640,50,'#3b5f49');
    const field=(x,y)=>[Math.round(382+(x-382)*(1+(y-103)*.014)),y];
    const turf=['#728642','#637f43'];
    for(let i=0;i<16;i++){
      const x=206+22*i;
      poly([...field(x,103),...field(x+22,103),...field(x+22,148),...field(x,148)],turf[i%2]);
    }
    for(let i=0;i<1100;i++)box(185+rnd(422),104+rnd(43),1+rnd(4),1,rnd(2)?'#e0b64426':'#1c483c20');
    const chalk='#eedb96';
    const mark=(x,y,a,b)=>line(...field(x,y),...field(a,b),chalk);
    mark(206,104,558,104);mark(382,104,382,146);mark(558,104,558,146);
    for(let i=0;i<160;i++) dot(382+Math.round(35*Math.cos(i*.04)),125+Math.round(6*Math.sin(i*.04)),chalk);
    box(381,125,3,1,cream);
    for(const [x,y] of [[484,111],[525,118]]){
      mark(x,y,558,y);mark(x,y,x,250-y);mark(x,250-y,558,250-y);
    }
    // Perimeter crowd and old timber grandstand
    function crowd(x,y,w,rows){
      for(let j=0;j<rows;j++)for(let i=0;i<w;i+=3){
        const sx=x+i+rnd(2),sy=y+j*3+rnd(2);
        box(sx,sy,2,2,['#ea9f58','#97503e','#f3c586','#563445'][rnd(4)]);
        box(sx-1,sy+2,4,3,[night,'#d78928','#e9ae42','#293245','#423348','#90444a'][rnd(6)]);
      }
    }
    box(0,94,640,9,night);crowd(0,93,640,2);
    function stand(x,y,w,rows,label){
      box(x,y+3,w,99-y,'#2a2335');box(x,y+4,w,3,'#17192a');
      crowd(x+2,98-rows*3,w-4,rows);
      for(let i=2;i<w;i+=19){box(x+i,y,2,99-y,'#181e30');box(x+i,y,1,98-y,'#9b6150')}
      poly([x-6,y+3,x+4,y-4,x+w-3,y-4,x+w+6,y+3],slate);
      line(x+3,y-4,x+w-4,y-4,'#ffc471');box(x-5,y+2,w+10,3,'#252339');
      box(x-5,y+2,w+10,1,'#b9583c');
      if(label){
        const mid=x+Math.floor(w/2);
        box(mid-29,y-5,58,11,night);box(mid-28,y-4,56,9,'#e29638');
        box(mid-27,y-3,54,7,night);words(box,'ROOKERY LANE',mid-23,y-2,'#ffd56d');
      }
    }
    const tier=s.ground[0];
    stand(308,81-tier*3,113+tier*12,4+tier,true);
    if(tier)stand(192,87-tier*3,100,2+tier,false);
    if(tier>1)stand(465,81,82,4,false);
    if(s.ground[3]){house(428,87-s.ground[3]*3,31);box(428,91,31,7,night);words(box,'CLUB',436,92,cream)}
    for(let x=0;x<640;x+=24){
      box(x,99,23,4,[cream,'#963e38','#cf873b','#e2c99e','#48626b'][x/24%5]);
      for(let i=0;i<5;i++)box(x+2+i*4,100,2+rnd(3),2,'#382e3f88');
    }
    function flag(x,y){
      box(x,y,1,22,night);
      poly([x+1,y,x+9,y-1,x+15,y+1,x+11,y+4,x+15,y+7,x+7,y+6,x+1,y+7],'#ffb72f');
      box(x+1,y+3,11,2,night);
    }
    flag(301,79);flag(432+tier*12,78);flag(533,77);
    // The selected cup pennant hangs above the east terrace. Its cloth is
    // stitched in the two clubs' actual colours, with the original score.
    const tribute=typeof CupTown!=='undefined'?CupTown.flying(s):null;
    if(tribute){
      const x=490,y=41,thread='#'+Football.clubs[tribute.opp][1];
      box(x-1,y,2,53,night);box(x,y,1,44,'#e1a355');oval(x,y-2,2,2,cream);
      for(let j=0;j<39;j++){
        const dy=Math.round(1.7*Math.sin(j/6));
        const cut=j<31?0:Math.round((j-31)*.52);
        box(x+1+j,y+dy+cut,1,21-2*cut,night);
        box(x+1+j,y+1+dy+cut,1,18-2*cut,j<19?'#fbbb32':thread);
        box(x+1+j,y+4+dy+cut,1,12-2*cut,night);
      }
      c.fillStyle=cream;c.font='bold 8px monospace';c.textAlign='center';
      c.fillText(tribute.pens?tribute.pens.join('-')+'P':tribute.us+'-'+tribute.them,x+19,y+13,29);
      if(tribute.champions){
        box(x-8,y+7,5,4,'#ffd85b');box(x-6,y+11,1,3,'#ffd85b');box(x-8,y+14,5,1,cream);
      }
    }
    // Goal and stanchions
    for(let i=0;i<8;i++)line(590+i*3,109+i*2,590+i*3,118+i*2,'#e7d2a183');
    for(let i=0;i<5;i++)line(590,109+i*2,611,123+i*2,'#e7d2a183');
    line(588,108,588,117,cream);line(588,108,609,122,cream);line(609,122,609,132,cream);
    line(609,122,616,122,cream);line(616,122,616,131,cream);line(588,108,594,108,cream);
    line(593,108,616,122,'#d3c7a6');
    // Steel floodlight pylons
    function lights(x,y,n){
      for(let j=0;j<2;j++){
        line(x-2+j*4,y+8,x-5+j*10,100,night,2);
        line(x-1+j*4,y+8,x-4+j*10,99,'#835161');
      }
      for(let i=y+10;i<94;i+=8){
        const r=Math.floor(2+(i-y)/26);line(x-r,i,x+r,i+8,night);line(x+r,i,x-r,i+8,night);
      }
      box(x-13,y-1,28,12,night);box(x-14,y+11,30,2,night);
      for(let j=0;j<2;j++)for(let i=0;i<5;i++){
        box(x-11+i*5,y+1+j*5,4,4,'#ffbf5d');box(x-11+i*5,y+1+j*5,3,3,'#fffbd3');
      }
      glow(x,y+5,n,'#ffca6388');glow(x,y+5,16,'#fff18666');
      for(let i=0;i<5;i++)box(x-11+i*5,y+1,3,3,'#fffed9');
    }
    lights(264,22,34);lights(553,14,37);
    if(tier===3){lights(465,32,28);lights(164,33,24)}
    for(let i=0;i<s.ground[1];i++){box(458+i*8,107,3,2,'#fc812d');dot(459+i*8,106,cream)}
    for(let i=0;i<s.ground[2];i++)box(465+12*i,103,10,1,'#384956');
    for(const [x,y,r] of [[636,46,19],[625,69,18],[609,82,8],[641,90,20],[181,76,21],[217,85,12],[102,57,38],[36,50,45]])tree(x,y,r,true);
    // Foreground, the rail and the away end
    poly([0,105,142,107,258,146,0,146],night);
    for(let i=0;i<4;i++){line(0,103+i*7,250-i*10,145,'#b26845',2)}
    for(let i=0;i<28;i++){
      const x=270+rnd(385),y=143+rnd(11);
      oval(x,y,3,4,night);box(x-6,y+4,13,7,night);box(x-3,y-1,7,1,rnd(2)?'#be7531':'#373246');
    }
    line(290,144,640,136,night,2);line(290,143,640,135,'#ab6544');
    for(let x=320;x<640;x+=31)box(x,143-Math.floor((x-290)/43),2,14,night);
    const march=s.cupTown?.level||0;
    for(let i=0;i<3*march;i++){
      const x=304+i*29,y=135-Math.floor(i/2);
      box(x,y,4,5,night);box(x-2,y+5,9,13,night);box(x-1,y,6,2,'#efaa29');
      for(const d of [-1,1])line(x+2+d*4,y+7,x+2+d*9,y-4,night,2);
      box(x-9,y-5,23,3,'#fcbd38');box(x-5,y-5,3,3,night);box(x+8,y-5,3,3,night);
    }
    if(s.rain){box(0,0,640,146,'#273b6266');for(let i=0;i<430;i++){let x=rnd(640),y=rnd(146);line(x,y,x-1,y+3,'#abaad75e')}}
  }
  function face(canvas,id,age=25,headOnly=false){
    const {box,oval,line,dot}=pen(canvas,32,32,id);
    const ink='#192237',skin=['#d79469','#9b5743','#e5a377','#af674b','#f2b989','#804534'][id%6],hair=['#693b32','#302839','#412d30','#ba6039','#9a522e'][id%5];
    if(!headOnly){
      box(0,0,32,32,['#62778a','#56877d','#956464','#6f6483'][id%4]);
      for(let i=0;i<9;i++)line(i*5,0,i*5-24,32,'#ffffff0d',2);
      oval(16,33,16,10,ink);oval(16,34,14,9,'#e79c31');box(9,25,14,6,ink);box(12,21,8,6,skin);
    }
    box(8,7,16,15,ink);box(10,18,12,7,ink);box(9,8,14,13,skin);box(11,19,10,5,skin);
    box(7,14,3,5,skin);box(22,14,3,5,skin);box(10,19,3,3,'#5e2a2a57');box(9,10,2,9,'#5e2a2a47');
    for(let x of [12,19]){box(x-1,12,4,1,hair);box(x,14,2,2,ink);dot(x,14,'#fff3d4')}
    box(16,16,2,2,'#6c2d275c');box(15,20,4,1,ink);
    box(8,6,16,5,hair);box(10,4,13,4,hair);box(12,3,8,2,hair);box(8,9,2,5,hair);box(22,9,2,4,hair);
    if(id%3===0){box(9,10,6,2,hair);box(18,2,6,4,hair)}
    if(age>27||id===10){box(11,20,2,3,hair);box(20,20,2,3,hair);box(12,22,9,2,hair);box(14,19,6,1,hair)}
    if(id===73||id===52){box(8,4,16,5,'#ecad36');box(7,8,18,3,ink);box(13,1,6,4,'#ffcd65');box(14,7,4,3,'#ffbe3a')}
  }
  return {landscape,face,pen};
})();

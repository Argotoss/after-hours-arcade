/* Every scene is drawn on a small integer grid. No texture or font requests. */
const Art = (() => {
  'use strict';
  const ink='#251841', white='#fffdf3', gilt='#ffb337', gold='#ffe65f', blush='#ff8198', mint='#5cffe3';
  const random = seed => n => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return Math.floor((seed / 4294967296) * n);
  };
  function tools(c) {
    const g=c.getContext('2d'), w=c.width, h=c.height;
    g.clearRect(0,0,w,h);
    g.imageSmoothingEnabled=false;
    const rect=(x,y,a,b,color)=>{
      g.fillStyle=color;
      g.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b));
    };
    const dot=(x,y,col)=>rect(x,y,1,1,col);
    const line=(x,y,a,b,col,t=1)=>{
      const n=Math.max(Math.abs(x-a),Math.abs(y-b),1);
      for(let j=0;j<=n;j++) rect(x+(a-x)*j/n,y+(b-y)*j/n,t,t,col);
    };
    const oval=(x,y,rx,ry,col)=>{
      for(let i=-ry;i<=ry;i++){
        const d=Math.round(rx*Math.sqrt(1-i*i/((ry+.25)*(ry+.25))));
        rect(x-d,y+i,2*d+1,1,col);
      }
    };
    const egg=(x,y,rx,ry,col,edge=ink,t=1)=>{
      oval(x,y,rx,ry,edge); oval(x,y,rx-t,ry-t,col);
    };
    const poly=(pts,col,edge=ink,t=1)=>{
      const yy=pts.map(p=>p[1]);
      for(let y=Math.min(...yy);y<=Math.max(...yy);y++){
        const hits=[];
        pts.forEach(([a,b],j)=>{
          const [k,l]=pts[(j+1)%pts.length];
          if((b>y)!=(l>y)) hits.push(Math.round(a+(k-a)*(y-b)/(l-b)));
        });
        hits.sort((a,b)=>a-b);
        for(let j=0;j<hits.length;j+=2)rect(hits[j],y,hits[j+1]-hits[j]+1,1,col);
      }
      if(edge) pts.forEach(([x,y],j)=>line(x,y,...pts[(j+1)%pts.length],edge,t));
    };
    const shine=(x,y,col=white,r=2)=>{
      rect(x-r,y,r*2+1,1,col);rect(x,y-r,1,2*r+1,col);
      if(r>2)rect(x-1,y-1,3,3,col);
    };
    const star=(x,y,r=5,col=gold,edge=ink)=>{
      const pts=[];
      for(let j=0;j<10;j++){
        const f=j*Math.PI/5, d=j%2?r*.56:r;
        pts.push([x+Math.round(Math.sin(f)*d),y-Math.round(Math.cos(f)*d)]);
      }
      poly(pts,col,edge); if(r>=4)rect(x-1,y-1,2,1,white);
    };
    const grad=(stops,y,end)=>{
      const fill=g.createLinearGradient(0,y,0,end);
      stops.forEach((v,i)=>fill.addColorStop(i/(stops.length-1),v));
      rect(0,y,w,end-y,fill);
    };
    return {g,w,h,rect,dot,line,oval,egg,poly,shine,star,grad};
  }
  function clouds(a,random,y,n,base,light) {
    const {w,rect,oval}=a;
    for(let i=0;i<n;i++){
      const x=random(w+80)-40, b=y+random(14);
      const size=random(5)+2;
      for(let k=0;k<4;k++) oval(x+k*7,b-random(size),size+random(7),size+random(3),base);
      rect(x-12,b+3,42,2,base); rect(x+2,b+5,25,1,light);
      rect(x+12,b+7,20,1,light);
    }
  }
  function house(a,x,y,w,h,roof,wall,lit=true) {
    const {rect,poly,line}=a;
    rect(x,y-h,w,h,'#23204f');rect(x+1,y-h,w-2,h,wall);
    poly([[x-2,y-h],[x+Math.floor(w/2),y-h-Math.floor(w*.5)],[x+w+1,y-h]],roof,'#242053');
    line(x-1,y-h-1,x+Math.floor(w/2),y-h-Math.floor(w*.5),'#efa1a4');
    rect(x+2,y-h+2,2,3,lit?'#fff39c':'#594782');
    rect(x+w-4,y-h+2,2,3,lit?'#ffac72':'#453474');
    if(w>12)rect(x+6,y-5,3,5,'#35264e');
  }
  function bay(c) {
    const a=tools(c),{rect,dot,oval,poly,line,shine,star,grad}=a, rnd=random(2918);
    grad(['#201760','#493391','#a659ba','#ff95a0','#ffd278'],0,54);
    for(let i=0;i<105;i++)dot(rnd(480),rnd(38),['#f5c3eb','#b89cfa','#fffbd7'][i%3]);
    [[16,13],[219,28],[270,12],[315,23],[365,8],[423,25],[465,12],[188,9],[245,18]].forEach(([x,y],i)=>shine(x,y,i%2?white:'#ffef86',i%3+1));
    oval(344,17,10,10,'#fbafb335');oval(344,17,8,8,'#fff6bb');
    oval(347,14,7,7,'#653d9f');
    line(291,5,275,14,'#dc9de1');line(283,10,275,14,white);shine(275,14,'#fff8b2',2);
    clouds(a,rnd,30,10,'#ca6fbc','#fe9aac');
    clouds(a,rnd,39,12,'#fc90a0','#ffc181');
    for(let i=0;i<8;i++){
      const x=rnd(480),w=rnd(50)+42;
      poly([[x-w,54],[x-10,46-rnd(4)],[x,45-rnd(5)],[x+w,54]],'#89549e',null);
    }
    grad(['#a15eab','#6d50ad','#453b95','#282566'],54,77);
    for(let i=0;i<450;i++){
      const x=rnd(480),y=rnd(23);
      rect(x,54+y,rnd(10)+1,1,['#ea85b5','#faa2a4','#b886e7','#8464c8','#5f5ec2'][rnd(3)+Math.floor(y/10)]);
    }
    for(let j=0;j<22;j++)rect(338+rnd(j+1)-j/2,54+j,rnd(10)+1,1,j<9?'#ffdb85':'#fc8da3');
    poly([[480,37],[450,42],[423,42],[408,50],[373,55],[361,59],[380,62],[480,65]],'#252059',null);
    for(let i=0;i<12;i++){
      const x=370+i*10;
      house(a,x,55+Math.floor(Math.sin(i)*2),9+rnd(7),5+rnd(5),'#622e68','#705290',true);
      rect(x+2,57+rnd(4),3,1,'#ffb369');
      rect(x+4,62+rnd(4),6,1,'#fe98a9');
    }
    // A rotating lighthouse, frozen at the instant its beam reaches the bay.
    poly([[398,18],[309,27],[303,39],[399,20]],'#fff59b40',null);
    poly([[399,17],[327,31],[398,20]],'#fff4ad66',null);
    poly([[390,49],[395,21],[403,21],[408,49]],'#ffe0c5','#291d55');
    poly([[402,22],[403,22],[407,48],[402,48]],'#d592c0',null);
    for(const y of [26,38]){
      const x=y===26?394:392;
      rect(x,y,2*(399-x)+1,5,'#dc5466');rect(402,y,399-x-2,5,'#993e6c');
    }
    rect(397,43,4,6,'#352452');rect(397,32,2,3,'#352452');
    rect(391,21,17,3,'#2b1f54');rect(393,15,13,6,'#2c214e');rect(394,16,11,5,'#fff9b0');
    rect(396,16,1,5,'#cc795a');rect(402,16,1,5,'#cc795a');
    poly([[391,15],[399,9],[407,15]],'#f46664','#241847');
    rect(399,6,1,4,ink);dot(399,5,gold);shine(394,18,white,2);
    for(let i=0;i<9;i++){
      const x=412+rnd(69),y=50+rnd(8),r=5+rnd(18);
      poly([[x-5,y],[x,y-r],[x+5,y]],'#252052',null);
    }
    house(a,406,53,18,9,'#b65169','#ef947a');house(a,425,57,14,8,'#88336d','#865387');
    for(let j=0;j<10;j++)oval(376+j*13,57+rnd(4),6+rnd(5),2+rnd(4),'#201d4b');
    for(let j=0;j<10;j++)rect(375+rnd(80),61+rnd(7),3+rnd(8),1,'#ed85a4');
    // Pier, trawlers and harbor lights.
    for(const [x,y] of [[288,60],[319,55],[251,57]]) {
      poly([[x-5,y],[x+5,y],[x+2,y+2],[x-3,y+2]],'#201649',null);
      rect(x,y-10,1,10,'#2a225a');
      poly([[x+1,y-9],[x+5,y-2],[x+1,y-2]],'#ffe2be',null);
      rect(x,y+3,5,1,'#fdac9e');
    }
    rect(0,65,215,3,'#1b1848');rect(0,65,215,1,'#c77396');
    for(let i=3;i<218;i+=15)rect(i,61,3,16,'#1b1848');
    for(let j=0;j<4;j++) {
      const x=230+j*11,y=27+(j%3)*3;
      line(x-3,y-1,x,y+1,ink);line(x,y+1,x+3,y-1,ink);
    }
    star(15,46,5,gold,'#5e266a');star(214,17,5,gold,'#5e266a');
  }
  function sky(c,kind) {
    const a=tools(c),{w,h,grad,rect,oval,shine,dot,poly}=a, rnd=random(166+kind);
    const colors=[
      ['#f68b82','#ffb18e','#ffebac','#ffcf98','#ed8886','#fff4cf','#ee726b'],
      ['#4fbce0','#81e5e9','#d2fff0','#8cdae3','#55adc8','#eaffff','#62cfc5'],
      ['#8c76d5','#c6a2f9','#ffdef8','#ba9eec','#9772d1','#fff1ff','#bb77d8']
    ][kind];
    grad(colors.slice(0,3),0,h*.8);
    for(let j=0;j<14;j++){
      const x=rnd(w),y=rnd(h-10);
      if(j%4===0)shine(x,y,white,1+rnd(2));else dot(x,y,'#ffffffaa');
    }
    for(const [x,y] of [[6,17],[w-18,9],[w-7,37],[-5,42]]) {
      oval(x,y,9,3,colors[5]);oval(x+7,y-3,6,5,colors[5]);oval(x+13,y,6,3,colors[5]);
      rect(x-7,y+3,20,1,colors[5]);rect(x+1,y+5,18,1,colors[5]);
    }
    for(let i=0;i<8;i++){
      const x=rnd(w);oval(x,h-9,15,4+rnd(7),colors[3]);
    }
    rect(0,h-10,w,10,colors[4]);
    for(let j=0;j<42;j++)rect(rnd(w),h-10+rnd(9),rnd(6)+1,1,colors[3]);
    oval(Math.floor(w/2),h-4,38,5,colors[5]); oval(Math.floor(w/2),h-5,24,3,colors[6]+'99');
    for(const x of [6,w-10]) {
      const y=h-5;
      poly([[x,y],[x-5,y-5],[x-2,y-5],[x,y-3],[x+1,y-8],[x+3,y-8],[x+2,y-4],[x+5,y-6],[x+4,y-2]],colors[6],null);
    }
  }
  function pet(c,kind,item='',blink=false) {
    const {rect,oval,egg,star,shine,dot,line,poly}=tools(c);
    const pink='#ff698a',tan='#ffb049',aqua='#58e9ea',blue='#389bdd',violet='#9d74e4',purple='#6641ad';
    const cheeks=(x,y,d)=>{ for(const k of [-1,1]) oval(x+(d+3)*k,y+2,2,1,blush); };
    const face=(x,y,d=6,mood='smile')=>{
      cheeks(x,y,d);
      for(const k of [-1,1]){
        const u=x+d*k;
        if(blink||mood==='sleep') {
          line(u-2,y-1,u,y+1,ink);line(u,y+1,u+2,y-1,ink);
        } else {
          oval(u,y,2,3,ink);
          rect(u-1,y-2,2,2,white);dot(u+1,y+1,'#917acc');
        }
      }
      if(mood==='cat'){
        line(x-3,y+3,x-2,y+4,ink); line(x-2,y+4,x,y+2,ink);
        line(x,y+2,x+2,y+4,ink); line(x+2,y+4,x+3,y+3,ink);
        rect(x-1,y+1,3,1,ink);
      } else if(mood==='sleep') {
        oval(x,y+3,1,1,ink);
      } else {
        rect(x-2,y+2,5,2,ink);rect(x-1,y+4,3,1,ink);rect(x-1,y+3,3,1,pink);
      }
    };
    const feet=(d,col,y=47)=>{
      for(const k of [-1,1]){
        const x=28+k*d;
        egg(x,y,5,3,col,ink,1);rect(x-2,y-1,3,1,white);
      }
    };
    const mirror=(points,side)=>points.map(([x,y])=>[side<0?x:56-x,y]);
    function cherry(x,y){
      line(x,y-2,x+2,y-7,ink);line(x+2,y-7,x+5,y-8,ink);
      egg(x-2,y-5,3,1,'#87cf5a');egg(x,y,4,4,'#ed4462');rect(x-2,y-2,2,2,white);
    }
    function butter(){
      poly([[21,11],[29,7],[37,10],[37,15],[29,18],[21,15]],'#f7a932');
      poly([[21,11],[29,7],[37,10],[29,14]],'#ffe445');
      line(23,11,29,8,'#ffffb3');rect(29,15,1,2,'#ac5934');
    }
    switch(kind){
      case 'crumb': {
        // Toast ears, a melting pat of butter, and a cinnamon-stripe tail.
        egg(46,34,8,10,'#ee8336',ink,2);oval(48,32,4,7,tan);
        rect(48,28,5,2,'#b65532');rect(47,34,5,2,'#b65532');
        feet(10,'#ffeeb1');
        egg(28,36,16,12,'#dc742f',ink,2);
        oval(28,36,14,10,tan);oval(28,40,9,6,'#ffe2a5');
        for(const s of [-1,1]){
          poly(mirror([[10,24],[9,9],[12,7],[17,9],[23,16]],s),tan,ink,2);
          poly(mirror([[12,21],[12,11],[20,17]],s),'#ff8086','#a24542');
        }
        egg(28,26,20,16,'#f0823b',ink,2);
        oval(28,24,18,12,'#ffb540');
        oval(28,28,16,11,'#ffda79');
        oval(28,31,14,8,'#fff2bb');
        rect(24,18,2,4,'#d67539');rect(28,19,2,4,'#d67539');rect(32,18,2,4,'#d67539');
        rect(14,19,4,2,'#ffea97');rect(12,21,2,2,'#ffea97');
        for(const s of [-1,1]){
          line(28+s*15,30,28+s*21,28,ink);
          line(28+s*15,32,28+s*21,34,ink);
          egg(28+s*10,41,4,4,'#ffbd50');oval(28+s*10,42,3,2,'#fff2c3');
          dot(28+s*10,43,'#c6794f');
        }
        face(28,28,7,'cat');butter();
        break;
      }
      case 'bloop': {
        // Six coral gills and a little frequency finder.
        feet(9,blue);
        for(const s of [-1,1]){
          const tail=mirror([[13,27],[4,23],[2,18],[5,15],[10,16],[15,21],[11,14],[12,10],[16,10],[20,19]],s);
          poly(tail,'#fb7699',ink,2);
          line(28+s*20,19,28+s*15,24,'#ffbcbb',2);
          egg(28+s*20,28,6,4,pink,ink,2);rect(28+s*21-2,26,4,1,'#ffc2c6');
          egg(28+s*19,35,5,4,'#f875aa',ink,2);
        }
        egg(28,37,15,12,blue,ink,2);
        oval(28,38,12,8,aqua);oval(28,41,9,6,'#b6fff1');
        egg(28,27,18,14,'#409ed4',ink,2);oval(28,25,16,11,aqua);oval(28,28,15,9,'#94fff0');
        oval(28,31,12,6,'#ccffec');
        for(const s of [-1,1]){
          egg(28+s*12,39,4,4,aqua);rect(28+s*12-1,37,3,1,white);
          dot(28+s*11,24,'#389bd3');dot(28+s*12,22,'#389bd3');
          dot(28+s*9,22,'#389bd3');
        }
        rect(19,19,4,2,white);rect(17,21,2,2,white);
        line(27,15,27,11,ink,2);line(27,11,31,8,ink,2);
        star(32,7,6,gold);face(28,28,6);
        break;
      }
      case 'velvet': {
        // Bat wings double as a cape.
        for(const s of [-1,1]) {
          poly(mirror([[18,30],[11,23],[5,21],[2,22],[3,32],[7,40],[11,37],[17,41]],s),purple,ink,2);
          poly(mirror([[5,25],[10,27],[17,34],[12,33],[8,36]],s),blush,ink);
          line(28+s*18,29,28+s*16,34,ink);
        }
        feet(7,'#eb95c9',46);
        egg(28,35,13,13,purple,ink,2);oval(28,38,8,7,'#ce96ed');
        for(const s of [-1,1]){
          poly(mirror([[10,22],[7,10],[8,6],[12,6],[23,14],[20,20]],s),violet,ink,2);
          poly(mirror([[13,21],[10,10],[20,16]],s),'#fc8bbd','#5f306d');
        }
        egg(28,25,18,14,purple,ink,2);oval(28,23,16,10,violet);
        oval(28,26,15,10,'#c19af5');
        oval(23,28,9,8,'#ffe1f6');oval(33,28,9,8,'#ffe1f6');
        line(27,21,29,21,'#c19af5');face(28,27);
        rect(25,30,1,2,white);rect(31,30,1,2,white);
        for(const s of [-1,1]) {
          poly(mirror([[13,36],[26,39],[25,45],[18,43]],s),'#ea538d');
          line(28+s*10,38,28+s*6,39,'#ffabd1');
        }
        star(28,41,4,gold);
        oval(28,16,4,4,gold);oval(30,14,3,3,violet);
        rect(18,16,3,1,'#efc1ff');
        break;
      }
      case 'rex': {
        poly([[15,33],[6,33],[2,30],[2,38],[10,43],[20,43]],'#ff94ac',ink,2);
        for(let i=0;i<4;i++)star(10+i,32-i*5,4,gold);
        feet(9,'#fa7596',48);egg(27,37,15,12,'#ee6593',ink,2);oval(29,37,11,10,'#ffe4b2');
        for(let i=0;i<3;i++)rect(23,39+i*3,11,1,'#eaae6b');
        egg(30,25,18,14,'#fb6999',ink,2);oval(30,24,16,11,'#ffa0b2');
        egg(39,30,13,8,'#ff94a0',ink,2);oval(39,32,11,4,'#fff3d4');
        oval(26,27,11,9,'#ffa0b2');
        egg(29,18,16,8,'#fff2da',ink,2);oval(24,16,7,4,white);
        for(const x of [18,31,39])oval(x,20,3,3,white);
        line(21,16,24,15,blue);line(30,18,32,19,pink);line(36,15,38,14,'#9b69c1');
        cherry(29,10);face(28,29,7);
        egg(18,39,4,3,blush);egg(39,39,4,3,blush);
        break;
      }
      case 'gumball': {
        feet(10,'#48cece',48);
        for(const s of [-1,1]){
          line(28+s*13,36,28+s*20,34,ink,3);egg(28+s*21,33,5,4,white,ink,2);
        }
        poly([[16,31],[40,31],[44,46],[12,46]],'#ee4269',ink,2);
        rect(16,43,26,2,'#b33770');rect(17,39,24,2,'#ff887b');
        egg(28,24,18,16,'#65b9dc',ink,2);oval(28,22,16,12,'#bafff7');
        const colors=['#ff5984','#668aec',gold,'#75e778','#db65ce'];
        for(let i=0;i<3;i++){
          for(let j=0;j<5-i;j++)egg(16+j*6+i*3,22+i*5,3,3,colors[(i*3+j)%5],'#653369');
        }
        oval(28,24,12,7,'#ffefd4');face(28,23,6);
        line(15,18,19,15,white,2);dot(14,21,white);
        egg(28,11,12,4,'#f5446b',ink,2);rect(21,9,13,1,'#ffb19a');star(28,7,5,gold);
        egg(28,41,5,4,'#f7d96c');rect(25,40,7,2,ink);
        break;
      }
      case 'whale': {
        poly([[40,31],[44,25],[46,18],[51,15],[52,21],[50,25],[54,25],[50,31],[42,37]],'#b883ef',ink,1);
        egg(25,32,21,14,'#8650bb',ink,2);oval(25,30,19,11,'#ce98fb');
        oval(24,37,17,7,'#ffdcf6');oval(25,31,17,7,'#c997f8');
        egg(36,38,6,4,'#9971e2');line(32,36,36,38,'#f6d1fb');
        face(20,32,7,'sleep');rect(13,23,5,2,'#f6d7ff');
        line(24,18,20,12,'#9afdf7',2);line(25,18,30,11,'#9afdf7',2);
        for(const [x,y,r] of [[17,11,5],[24,8,6],[32,11,5]])oval(x,y,r+1,r,ink);
        for(const [x,y,r] of [[17,11,4],[24,8,5],[32,11,4]])oval(x,y,r+1,r,white);
        shine(9,14,gold);star(38,20,4,gold);
        break;
      }
      case 'skate': {
        for(const x of [15,39]) {
          egg(x,43,7,7,'#ee6c85',ink,2);egg(x,43,3,3,gold);
          rect(x-1,42,3,3,'#ea4978');
        }
        poly([[13,28],[7,18],[10,15],[20,19],[32,24],[42,15],[50,13],[48,26],[45,31]],'#3c8ffe',ink,2);
        poly([[10,33],[3,30],[1,35],[6,36],[2,41],[15,39]],gilt,ink);
        rect(5,34,11,2,gold);rect(11,35,33,7,ink);
        egg(29,29,19,12,'#386cd5',ink,2);oval(29,27,17,9,'#5ee1ee');
        oval(29,32,15,6,'#f5fff0');
        poly([[11,26],[15,14],[20,9],[32,9],[41,14],[45,24]],'#f75478',ink,2);
        rect(23,10,6,15,gold);rect(23,10,2,13,white);rect(15,21,29,4,ink);
        rect(17,21,25,1,'#fe98af');face(29,29,7);star(45,28,5,gold);
        break;
      }
      case 'jelly': {
        for(let i=0;i<5;i++){
          const x=11+i*8,y=42+(i%2)*6;
          line(x,31,x+3,y-4,ink,5);line(x+3,y-4,x,y,ink,5);
          line(x+1,31,x+4,y-4,i%2?pink:aqua,3);line(x+4,y-4,x+1,y,i%2?pink:aqua,3);
          rect(x+1,y+1,2,2,gold);
        }
        egg(28,23,20,17,'#513693',ink,2);
        const tile=['#e455a8','#a974fa','#62eaef','#ffbc65','#fa8bcb'];
        for(let j=0;j<4;j++)for(let i=0;i<8;i++){
          if((j===0&&(i<2||i>5))||(j===1&&(i===0||i===7)))continue;
          rect(13+i*4,10+j*4,3,3,tile[(i+2*j)%5]);
        }
        oval(28,29,17,8,'#e9b9fb');
        for(let j=0;j<5;j++)egg(12+j*8,34,5,4,'#ac7fef');
        oval(28,29,14,6,'#f8cbff');face(28,28,6);
        shine(18,15,white,3);shine(42,21,white,2);star(39,7,5);
        break;
      }
      case 'moth': {
        for(const s of [-1,1]){
          const x=28+16*s;
          egg(x,36,10,11,'#4e68b0',ink,2);
          oval(x,35,7,8,'#53dfd7');oval(x,36,4,5,'#98fff1');
          poly(mirror([[23,26],[18,16],[9,10],[2,10],[1,18],[4,27],[11,32],[21,31]],s),'#56d8cc',ink,2);
          poly(mirror([[18,25],[12,17],[5,14],[6,23],[11,28]],s),'#adfff2','#337bac');
          star(x,23,4,'#ffffb5');line(28+3*s,17,28+7*s,9,ink,2);
          oval(28+8*s,8,2,2,gold);shine(x,37,white,2);
        }
        egg(28,36,7,13,purple,ink,2);rect(23,38,11,2,'#dd78be');rect(25,43,7,2,'#dd78be');
        egg(28,31,10,7,'#fff5b4');egg(28,23,11,10,'#975bd4',ink,2);
        oval(28,24,9,7,'#d3a9ff');face(28,24,4);
        oval(28,13,5,5,gold);oval(30,11,4,4,'#975bd4');
        star(28,34,4,gold);
        break;
      }
      case 'wick': {
        for(const s of [-1,1]){
          line(28+9*s,35,28+13*s,43,ink,2);
          egg(28+13*s,44,5,3,'#ff9265');
          egg(28+14*s,31,6,5,'#ffba31',ink,2);
        }
        star(28,26,20,gilt);star(28,25,17,gold,null);
        oval(28,27,11,9,'#fff2a1');
        face(28,26,5);rect(23,14,11,2,'#fffbbc');
        shine(8,16,white,2);shine(48,11,gold,2);
        break;
      }
    }
    if(item==='snack')cherry(44,11);
    if(item==='play') {
      line(20,12,15,7,ink,2);egg(11,7,7,3,pink);egg(20,5,4,3,'#66f8d3');egg(15,7,2,2,gold);
    }
    if(item==='dream'){
      rect(38,13,6,1,ink);line(43,13,38,18,ink);rect(38,18,6,1,ink);
      rect(45,3,8,2,ink);line(51,4,45,10,ink,2);rect(45,11,8,2,ink);
    }
  }
  function icon(c,type) {
    const {rect,egg,dot,oval,line,poly,star,shine}=tools(c);
    switch (type) {
      case 'dock':
        rect(3,8,12,9,ink);rect(4,8,10,8,'#ffecb3');
        rect(11,2,3,7,ink);rect(12,3,1,5,blush);
        poly([[0,9],[9,1],[17,9],[14,9],[9,5],[3,10]],'#ff6c7f');
        rect(7,11,4,6,ink);rect(8,12,2,4,'#5387ba');
        rect(5,9,2,2,'#35b5de');rect(11,9,2,2,'#35b5de');break;
      case 'club':
        for(const x of [4,14])egg(x,7,3,4,gold);
        poly([[3,2],[14,2],[13,9],[10,12],[10,14],[14,15],[14,17],[4,17],[4,15],[7,14],[7,12],[4,9]],gilt);
        rect(5,3,7,6,gold);rect(6,4,2,4,white);rect(4,15,9,1,'#a35b4f');break;
      case 'book':
        rect(3,1,13,16,ink);rect(4,2,11,14,'#5bdca8');
        rect(6,2,1,12,'#218b87');rect(4,13,11,1,ink);rect(5,14,9,2,white);
        star(10,7,4,gold);break;
      case 'mail':
        rect(1,3,16,12,ink);rect(2,4,14,10,'#fff2ca');
        line(1,14,7,8,'#b76770');line(16,14,10,8,'#b76770');
        poly([[1,3],[16,3],[9,10]],white);rect(7,8,4,3,'#ec456b');break;
      case 'sound':
      case 'mute':
        poly([[1,7],[5,7],[10,3],[10,15],[5,11],[1,11]],'#a4d8ff');
        if(type==='mute'){
          line(12,7,16,11,'#aa3055',2);line(16,7,12,11,'#aa3055',2);
        } else {
          line(13,6,15,8,ink);line(15,9,13,12,ink);rect(12,8,1,2,ink);
        }break;
      case 'snack':
        poly([[1,8],[3,5],[8,4],[13,5],[16,8],[13,14],[9,17],[5,15]],'#f34b71');
        poly([[8,5],[5,2],[3,3],[5,5],[1,6],[6,7],[8,9],[9,6],[14,7],[13,4],[10,4],[11,1],[8,2]],'#64d992');
        for(const [x,y] of [[4,9],[7,12],[11,9],[12,12],[9,14]])rect(x,y,1,2,'#fff4be');
        break;
      case 'play':
        egg(9,9,8,8,'#ff5a78');oval(9,9,7,5,gold);
        poly([[5,3],[7,7],[9,9],[13,9],[16,7],[16,11],[12,12],[8,11],[5,9],[2,5]],'#5ec7ed',null);
        rect(5,4,3,2,white);dot(4,6,white);break;
      case 'dream':
        poly([[12,1],[8,1],[3,4],[1,9],[3,14],[7,16],[12,16],[16,12],[16,10],[13,12],[9,11],[7,8],[8,4]],gold);
        line(3,10,5,14,gilt);shine(14,5,'#8e4a95',2);break;
      case 'heart':
        poly([[2,4],[5,3],[9,6],[12,3],[15,3],[17,5],[17,9],[9,16],[1,9],[1,5]],'#ff6381');
        rect(3,5,3,2,white);break;
      case 'lamp':
        rect(4,14,10,2,ink);rect(8,7,2,8,ink);rect(13,8,1,5,ink);
        poly([[2,9],[5,2],[12,2],[15,9]],gold);rect(6,4,2,4,white);break;
      case 'bubble':
        egg(9,7,8,6,white);poly([[5,12],[4,16],[10,13]],white);
        for(const x of [5,8,11])rect(x,6,2,2,'#5c4099');break;
      default:star(9,9,8,gold);
    }
  }
  function dock(c) {
    const a=tools(c),{rect,dot,line,poly,oval,grad,shine,w,h}=a, rnd=random(723);
    const y=h-31;
    grad(['#413a9e','#bc70cb','#fd9ab1','#ffcc92'],0,y);
    for(let i=0;i<80;i++)dot(rnd(w),rnd(35),white);
    for(let i=0;i<9;i++)shine(rnd(w),rnd(42),'#fffbc8',1+rnd(2));
    oval(w-38,19,9,9,'#fff9b4');oval(w-35,16,8,8,'#8655b4');
    clouds(a,rnd,y-23,5,'#e285bc','#ffd2b5');
    for(let i=0;i<12;i++){
      const x=rnd(w);
      poly([[x-40,y],[x,y-6-rnd(9)],[x+40,y+1]],'#9c5e9d',null);
    }
    grad(['#9b69b5','#5648ae','#363272'],y,h);
    for(let i=0;i<200;i++)rect(rnd(w),y+rnd(26),rnd(8)+1,1,['#ea8aba','#ffb9ac','#c68cd3'][rnd(3)]);
    for(let i=0;i<5;i++)house(a,2+i*11,y,9+rnd(6),6+rnd(5),'#523178','#985178');
    rect(0,y,w*.2,3,'#412563');
    for(let i=0;i<10;i++)rect(w*.1+rnd(20),y+rnd(14),4,1,gold);
    for(let i=0;i<6;i++) {
      const x=w-56+i*11;
      poly([[x-10,y],[x,y-12-rnd(14)],[x+10,y]],'#352665',null);
    }
    rect(w-56,y,w,2,'#352665');house(a,w-45,y,21,11,'#873a72','#cd7e89');
    // String of bulbs on the boathouse porch.
    for(let x=0;x<w;x++){
      const b=2+Math.round(10*Math.abs(Math.sin(x*Math.PI/70)));
      dot(x,b,'#302057');
      if(x%10===5){
        rect(x,b+1,1,2,ink);oval(x,b+3,2,2,'#33205c');oval(x,b+3,1,1,[gold,blush,mint][((x-5)/10)%3]);
        dot(x,b+2,white);
      }
    }
    poly([[66,h-17],[w-66,h-17],[w-29,h],[29,h]],'#c87b79',ink);
    for(let i=0;i<5;i++){
      const x=66-9*i;
      rect(x,h-16+i*4,w-x*2,1,'#ffe19f');rect(x-6,h-13+i*4,w-2*x+12,1,'#6a3b68');
    }
    for(const x of [57,w-62,36,w-41]){
      const near=x===36||x===w-41, b=near?h-15:h-28;
      rect(x-1,b,8,22,ink);rect(x,b+1,6,20,'#955365');rect(x,b+1,2,20,'#f59677');
      oval(x+2,b,4,2,ink);oval(x+2,b,3,1,'#ffcc97');
      rect(x,b+4,6,2,'#facc93');rect(x,b+7,6,1,'#facc93');
    }
    for(let i=0;i<40;i++)rect(rnd(w-128)+64,h-15+rnd(16),rnd(8)+1,1,'#e69282');
    oval(w/2,h-12,32,4,'#643766aa');
  }
  function map(c,steps,path) {
    const a=tools(c),{g,w,h,rect,line,poly,oval,dot,star}=a;
    rect(0,0,w,h,'#fff6d8');
    for(let j=6;j<h;j+=8)rect(0,j,w,1,'#dcd9c8');
    rect(9,0,1,h,'#f7b19c');
    // Routes on a torn sheet of binder paper.
    for(let j=4;j<h;j+=16)oval(4,j,2,2,'#9581b1');
    const blue='#375097', red='#d74f6e', shadow='#847bb5';
    rect(16,17,28,20,blue);rect(17,18,26,18,'#d9b6ae');rect(19,19,21,15,blue);
    rect(21,21,17,11,'#acf0d7');rect(26,37,8,2,blue);rect(23,39,14,2,blue);
    star(29,26,5,gold,blue);
    poly([[19,43],[42,43],[47,50],[15,50]],'#ffcdac',blue);
    for(let i=0;i<5;i++)rect(20+i*4,45,2,2,blue);
    rect(w-45,13,33,40,blue);rect(w-44,14,31,38,'#f7b58d');
    poly([[w-48,14],[w-42,9],[w-16,9],[w-9,14]],red,blue);
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      const x=w-41+i*10,y=17+j*10;
      rect(x,y,6,7,blue);rect(x+1,y+1,4,5,i===2&&j===0?gold:'#c1d9ee');rect(x,y+3,6,1,blue);
    }
    rect(w-32,45,8,8,blue);
    line(w-48,53,w-8,53,blue);
    const stops=[[44,31],[72,21],[114,40],[156,20],[w-46,31]];
    for(let i=1;i<stops.length;i++){
      const [x,y]=stops[i-1],[u,v]=stops[i];
      for(let j=0;j<8;j++){
        const f=j/8;
        rect(x+(u-x)*f,y+(v-y)*f,3,2,i<=steps?red:shadow);
      }
    }
    for(let j=0;j<3;j++){
      const [x,y]=stops[j+1];
      oval(x,y,13,13,j<steps?'#29896c':blue);oval(x,y,12,12,j<steps?'#adf5be':'#fffcdd');
      const sym=document.createElement('canvas');sym.width=sym.height=18;
      icon(sym,path[j]);g.drawImage(sym,x-9,y-9);
      if(j<steps){
        line(x+6,y-11,x+9,y-8,'#246341',2);line(x+9,y-8,x+14,y-14,'#246341',2);
      }
    }
    for(const [x,y] of [[54,48],[94,11],[132,13],[171,45],[20,8]])star(x,y,3,'#ffe383','#a66955');
    for(let j=0;j<7;j++){
      const x=70+j*12;
      line(x,55,x+4,52,blue);line(x+4,52,x+9,55,blue);
    }
    dot(18,17,red);
  }
  function room(c,on,form,stars) {
    const a=tools(c),{rect,dot,oval,poly,line,grad,star,shine,g,w,h}=a, rnd=random(2453);
    const warm=on&&!stars;
    const dusk=warm?'#aa5c73':on?'#2f437b':'#37376e';
    rect(0,0,w,h,dusk);
    for(let x=2;x<w;x+=9){
      rect(x,0,2,h,warm?'#cb7a77':on?'#394f8a':'#47457a');
      for(let y=5;y<h;y+=12)dot(x+5,y,warm?'#eba080':'#5c5084');
    }
    // A window full of other people's first nights away from home.
    rect(151,3,69,62,ink);rect(153,5,65,58,'#96769e');
    gradWindow();
    function gradWindow() {
      const wash=g.createLinearGradient(0,6,0,58);
      wash.addColorStop(0,'#1c2264');wash.addColorStop(.8,'#ab60a1');wash.addColorStop(1,'#ffad88');
      rect(155,7,61,53,wash);
      for(let i=0;i<36;i++)dot(155+rnd(61),7+rnd(33),white);
      oval(195,17,6,6,'#fff6ae');oval(197,15,5,5,'#4e387a');
      for(let x=155;x<216;x+=12){
        const y=29+rnd(16);
        rect(x,y,12,60-y,'#27204b');
        for(let i=0;i<2;i++)for(let j=y+3;j<57;j+=7)rect(x+2+i*5,j,3,4,rnd(3)?'#464379':'#ffbe80');
      }
      rect(154,31,63,2,'#79587e');rect(185,6,2,56,'#775880');rect(149,60,73,4,ink);rect(150,60,71,2,'#baa0af');
      for(const x of [146,212]) {
        poly([[x,0],[x+11,0],[x+10,22],[x+7,38],[x+10,57],[x-1,57],[x+2,37]],'#604c96');
        rect(x+2,36,6,3,gilt);rect(x+4,2,2,33,'#9475bf');
      }
    }
    rect(0,69,w,24,ink);rect(0,71,w,13,warm?'#d28969':'#674977');rect(0,74,w,2,warm?'#ffbf74':'#976889');
    rect(0,84,w,3,warm?'#7b4656':'#3e2e60');
    // Kettle, half unpacked books and a paper cup.
    for(let j=0;j<3;j++) {
      rect(8+j*3,63-5*j,28,6,ink);rect(9+j*3,64-5*j,26,4,['#b74a71','#5363a1','#448c9a'][j]);
      rect(13+j*3,65-5*j,22,2,'#f1cda8');
    }
    for(let i=0;i<3;i++){
      const x=14+i*18,y=8+[4,0,6][i];
      rect(x,y,15,16,'#f7dcc3');rect(x+1,y+1,13,11,'#676198');rect(x+5,y-2,5,4,'#edcd8b');
      if(i===1)star(x+7,y+6,5,gold);else{
        oval(x+7,y+5,3,3,'#ffb676');rect(x+1,y+8,13,4,'#5cb5b6');
      }
    }
    if(warm) {
      const halo=g.createRadialGradient(63,46,2,63,46,66);
      halo.addColorStop(0,'#fff6a2ce');halo.addColorStop(1,'#ffb85100');rect(0,0,136,82,halo);
    }
    if(on&&stars) {
      // The paper stars are back in their old places, right down to the tilted one.
      const spots=[[6,6],[9,17],[8,32],[17,40],[30,34],[39,45],[27,49],[11,47],[19,5],[35,4],[54,6],[67,11],[76,5],[73,22],[83,13],[95,5],[105,13],[114,7],[126,14],[133,5],[142,13],[142,32],[143,52]];
      spots.forEach(([x,y],i)=>{
        const r=i%3+2;
        oval(x,y,r+3,r+3,'#77fce52b');oval(x,y,r+1,r+1,'#78fbee35');
        if(i===22)poly([[138,50],[142,50],[145,46],[145,51],[148,53],[144,54],[141,58],[141,54]],'#f6ffba',null);
        else star(x,y,r,i%4===0?'#fffcb2':'#aaffe2',null);
      });
    }
    oval(62,71,11,3,ink);oval(62,70,10,2,warm?'#fd945f':'#a35d7b');rect(60,46,4,24,ink);rect(61,46,2,23,'#f09a6e');
    oval(62,46,7,6,warm?'#fffbd9':'#8c69a2');
    poly([[45,48],[52,30],[72,30],[78,48]],warm?'#ffda67':'#66578d');
    poly([[48,47],[54,31],[64,31],[62,47]],warm?'#fff5b1':'#8575a8',null);
    rect(72,49,1,10,ink);oval(72,60,1,1,gilt);
    const body=warm?'#f9d8b7':on?'#b8b8d7':'#9a8eb7';
    rect(97,61,33,9,ink);rect(99,62,29,6,body);
    rect(82,20,59,45,ink);rect(84,22,55,41,body);
    rect(88,25,47,33,'#5b4574');rect(89,26,45,31,'#151946');
    rect(128,60,5,2,on?'#43b681':'#a74e71');
    if(on) {
      const s=document.createElement('canvas');s.width=s.height=56;pet(s,'wick');
      g.drawImage(s,89,29,23,23);pet(s,form);g.drawImage(s,110,29,23,23);
      shine(111,34,white,1);rect(96,53,30,1,'#7effcc');
    } else {
      rect(95,32,4,2,'#a9b5fc');
    }
    poly([[88,69],[134,69],[141,78],[79,78]],body);
    for(let j=0;j<3;j++)for(let i=0;i<11;i++)rect(89-2*j+4*i,71+j*2,3,1,'#756586');
    oval(149,76,6,4,ink);oval(149,75,5,3,body);rect(149,72,1,3,ink);
    rect(165,65,6,6,ink);rect(166,66,4,4,dusk);rect(155,63,12,11,ink);rect(156,64,10,9,'#78bbcf');
    rect(159,65,3,6,'#baf2dc');
    rect(182,65,35,17,ink);rect(183,66,33,15,'#af725c');rect(183,67,33,2,'#dca475');
    poly([[182,65],[174,58],[190,59],[198,65]],'#d59b6f');
    poly([[200,65],[208,59],[224,58],[217,65]],'#edaf77');
    rect(193,71,13,6,'#ffe2b4');rect(195,73,8,1,'#8f5c69');
    if(!on)rect(0,0,w,h,'#1a12492e');
  }
  function render(root,options={}) {
    root.querySelectorAll('canvas[data-art]').forEach(c=>{
      const {art,type,item}=c.dataset;
      if(art==='pet')pet(c,type,item);
      if(art==='icon')icon(c,type);
      if(art==='sky')sky(c,Number(type));
      if(art==='dock')dock(c);
      if(art==='map')map(c,options.steps,options.path);
      if(art==='room')room(c,options.on,options.form,options.stars);
    });
  }
  return {bay,pet,render};
})();

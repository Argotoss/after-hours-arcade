'use strict';
// All artwork is drawn on integer grids. Keep the two animated scenes small.
const Pixel = (() => {
  const N='#151938',W='#fff7e0',Y='#ffdc51',O='#f39837',R='#e64649',P='#8a4464',B='#338ecb',C='#6de7e8';
  const create=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  function brush(canvas){
    const c=canvas.getContext('2d'); c.imageSmoothingEnabled=false;
    const r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
    const dot=(x,y,k)=>r(x,y,1,1,k);
    const line=(x,y,a,b,k)=>{const d=Math.max(1,Math.ceil(Math.abs(x-a)),Math.ceil(Math.abs(y-b)));for(let i=0;i<=d;i++)dot(x+(a-x)*i/d,y+(b-y)*i/d,k)};
    function oval(x,y,a,b,k){for(let j=-b;j<=b;j++){const h=Math.round(Math.sqrt(1-j*j/(b*b))*a);r(x-h,y+j,2*h+1,1,k)}}
    const box=(x,y,w,h,k,edge=N)=>{r(x+1,y,w-2,h,edge);r(x,y+1,w,h-2,edge);r(x+1,y+1,w-2,h-2,k)};
    const star=(x,y,k)=>{r(x,y-2,1,5,k);r(x-2,y,5,1,k)};
    const grad=(x,y,w,h,colors)=>{let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));r(x,y,w,h,g)};
    const blit=(img,x,y,w=img.width,h=img.height)=>c.drawImage(img,Math.round(x),Math.round(y),Math.round(w),Math.round(h));
    return {c,r,dot,line,oval,box,star,grad,blit};
  }
  function random(seed){return n=>{seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}}
  const cache={};
  function icon(type){
    if(cache[type])return cache[type];
    const out=create(16,16),{r,dot,line,oval,box,star}=brush(out);
    switch(type){
      case 'mail':
        box(0,2,16,12,'#ffb84c');r(1,3,14,9,'#ffec92');line(1,12,7,6,O);line(14,12,8,6,O);
        for(let i=0;i<6;i++)r(1+i,3+i,14-2*i,1,W);line(1,3,7,9,'#95521e');line(14,3,8,9,'#95521e');break;
      case 'book':
        box(2,1,12,14,'#53ae83');r(3,2,2,12,'#20716f');r(6,2,6,1,'#aeffd0');r(4,11,9,3,N);r(4,12,9,1,W);r(7,5,4,2,Y);r(9,12,2,4,R);break;
      case 'help':
        oval(7,7,7,7,N);oval(7,7,6,6,'#54c0e8');oval(7,8,5,5,'#4374cc');r(5,3,5,2,W);r(4,4,2,2,W);r(9,4,2,3,W);r(7,6,3,2,W);r(6,7,2,2,W);r(6,10,2,2,W);break;
      case 'on':case 'off':
        box(0,5,6,7,Y);
        for(let j=0;j<5;j++){r(4+j,5-j,1,7+j*2,N);if(j<4)r(4+j,6-j,1,5+j*2,O)}
        r(6,5,1,6,'#ffed97');
        if(type==='on'){r(10,6,1,5,W);r(13,5,1,7,W);dot(12,4,W);dot(12,12,W)}
        else for(let j=0;j<2;j++){line(10,5+j,15,10+j,'#ff7964');line(15,5+j,10,10+j,'#ff7964')}break;
      case 'reset':
        oval(8,8,7,6,N);oval(8,8,6,5,'#a9f899');oval(8,8,4,3,N);r(0,8,8,7,'#2c5ca1');r(3,12,6,2,N);r(4,12,6,1,'#a9f899');
        for(let j=0;j<5;j++){r(j,5+j,9-2*j,1,N);if(j<3)r(2+j,6+j,5-2*j,1,'#a9f899')}break;
      case 'folder':
        box(0,2,8,5,Y);box(0,4,16,10,O);r(1,5,14,2,'#fff6b8');r(1,7,14,5,Y);r(2,7,12,1,W);break;
      case 'camera':
        box(1,5,10,8,'#a1bbd8');r(2,6,8,2,W);oval(4,4,3,3,N);oval(4,4,2,2,C);oval(9,4,3,3,N);oval(9,4,2,2,'#c7e5ff');for(let j=0;j<5;j++)r(11+j,8-j,1,2+2*j,N);r(13,7,2,4,'#c7e5ff');dot(3,10,R);break;
      case 'talk':
        box(4,5,12,9,C);r(11,12,3,3,N);r(11,12,2,2,C);box(0,1,13,9,W);r(2,9,3,3,N);r(3,9,2,2,W);r(3,4,7,1,B);r(3,6,5,1,B);break;
      case 'fire':
        oval(7,10,6,5,N);oval(7,10,5,4,R);for(let j=0;j<7;j++){r(7-j/2,1+j,2+j/2,2,R);r(2+j/3,4+j,2,2,'#ff6436')}r(11,4,2,5,O);oval(7,11,3,3,O);r(6,8,2,4,Y);oval(7,12,2,2,'#fff197');break;
      case 'star':
        for(let j=0;j<2;j++){const k=j?Y:N;for(let i=0;i<6;i++)r(7-Math.floor(i/2)+j,i+j,2+2*Math.floor(i/2)-j*2,2,k);for(let i=0;i<5;i++)r(j+i,5+i,16-i*2-j*2,2,k);for(let i=0;i<5;i++){r(4-i/2+j,10+i-j,5-i,1,k);r(8+i/2,10+i-j,5-i,1,k)}}r(5,6,3,1,W);break;
      case 'lock':
        box(3,0,10,11,'#aac7d9');r(6,3,4,5,N);box(1,6,14,10,Y);r(2,7,12,2,W);r(7,9,2,5,N);r(6,10,4,2,N);break;
      case 'go':
        r(1,6,9,5,N);r(2,7,8,3,W);for(let i=0;i<7;i++){r(7+i,2+i,1,13-2*i,N);if(i<5)r(8+i,5+i,1,7-2*i,'#56bb84')}break;
      case 'heart':
        oval(4,6,4,4,N);oval(11,6,4,4,N);for(let i=0;i<8;i++)r(i,7+i,16-2*i,1,N);oval(4,6,3,3,'#ff6576');oval(11,6,3,3,'#ff6576');for(let i=0;i<7;i++)r(1+i,7+i,14-2*i,1,R);r(3,4,2,2,W);break;
      case 'disk':
        box(1,1,14,14,'#638ad8');r(4,2,8,5,'#e1eeff');r(5,3,2,3,N);r(4,9,8,5,W);r(5,10,6,1,'#819abd');r(5,12,6,1,'#819abd');break;
      default:star(8,8,Y);
    }
    cache[type]=out;return out;
  }
  function duck(){
    const out=create(32,26),{r,oval,dot,line}=brush(out);
    oval(18,18,12,7,N);oval(12,9,9,9,N);
    r(28,11,4,9,N);r(25,14,6,8,N);dot(27,12,N);
    oval(18,18,11,6,'#e59428');oval(18,17,11,5,Y);r(27,13,4,5,Y);r(28,14,2,5,Y);
    oval(12,9,8,8,Y);oval(12,8,7,7,'#ffea64');r(8,3,5,1,'#fffbb0');r(6,4,3,2,'#fffbb0');
    oval(9,8,2,3,N);dot(8,7,W);oval(14,11,2,1,'#ffad5c');
    oval(4,12,4,2,N);r(1,11,7,3,'#fc7934');r(0,11,7,1,'#ffb331');r(2,13,5,1,'#ca4a32');
    oval(20,17,5,3,'#eea332');oval(20,16,5,3,'#ffed78');r(19,14,5,1,'#fff6a1');line(21,17,26,15,Y);return out;
  }
  const deb=duck();
  function crab(){
    const out=create(42,35),{c,r,oval,line,dot}=brush(out);
    for(let i=0;i<2;i++){
      c.save();if(i){c.translate(42,0);c.scale(-1,1)}
      for(let j=0;j<3;j++){r(6+j*3,21+j*3,8,4,N);r(5+j*3,22+j*3,4,5,N);r(6+j*3,22+j*3,7,2,R);r(6+j*3,22+j*3,2,4,'#ff8957')}
      r(5,11,5,9,N);r(6,15,8,5,N);r(6,13,3,5,'#e33d49');r(7,16,5,3,'#f96149');
      oval(6,9,6,6,N);oval(6,9,5,5,'#f54a45');oval(5,8,4,4,'#ff844f');r(3,6,3,1,'#ffe7a0');
      r(3,2,4,6,N);r(4,3,2,5,'#ff8551');r(8,4,4,6,N);r(9,5,2,4,'#ff7548');
      c.clearRect(7,2,1,5);c.restore();
    }
    oval(20,20,13,10,N);oval(20,20,12,9,'#c93045');oval(20,18,12,8,'#f45146');oval(20,17,11,6,'#ff754c');
    for(let x of [15,25]){r(x-2,8,5,7,N);oval(x,9,5,6,N);oval(x,9,4,5,W);oval(x+1,9,2,3,N);dot(x+1,7,W)}
    r(11,18,4,2,'#ffad76');r(26,18,4,2,'#ffad76');r(15,20,11,2,N);r(17,21,7,4,N);r(18,23,5,2,'#ff8b89');dot(14,19,N);dot(26,19,N);
    return out;
  }
  const crabby=crab();
  function brand(out){
    const {blit,r}=brush(out);
    const letters={B:['111110','110011','110011','111110','110011','110011','110011','111110'],a:['00000','00000','01110','00011','01111','11011','11011','01111'],y:['00000','00000','11011','11011','11011','11011','01111','00011','11011','01110'],o:['00000','00000','01110','11011','11011','11011','11011','01110'],r:['0000','0000','1101','1111','1100','1100','1100','1100'],d:['00011','00011','01111','11011','11011','11011','11011','01111'],s:['00000','00000','01111','11000','01110','00011','10011','11110']};
    const cells=[];let x=49;
    for(const ch of 'BayBoards'){let glyph=letters[ch];glyph.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')cells.push([x+i*3+Math.floor((9-j)/3),7+j*3,j])}));x+=(glyph[0].length+1)*3}
    for(const [a,b] of cells)r(a-2,b-2,8,11,'#111a3f');
    for(const [a,b] of cells)r(a-1,b+3,6,4,'#394d88');
    for(const [a,b] of cells)r(a-1,b+1,5,4,'#141e4d');
    for(const [a,b,j] of cells)r(a,b,3,3,j<5?'#fffbdd':j<7?'#ffe9a7':'#ffc660');
    blit(crabby,0,2,47,40);
  }
  function face(mood=0,hat=0){
    const out=create(24,24),{r,oval,dot,line,box}=brush(out);
    oval(12,14,10,9,N);oval(12,14,9,8,[O,'#db5979','#449bcc'][mood]);oval(12,13,9,7,[Y,'#ff91ae','#75ebde'][mood]);
    r(5,11,2,2,W);
    if(mood===0){r(7,11,2,4,N);r(15,11,2,4,N);r(9,18,6,1,N);r(8,16,1,2,N);r(15,16,1,2,N)}
    if(mood===1){r(7,11,2,3,N);r(15,11,2,3,N);r(8,17,8,3,N);r(9,17,6,1,W);line(6,9,10,12,N);line(17,9,13,12,N)}
    if(mood===2){for(const x of [8,16]){oval(x,13,3,3,N);oval(x,13,2,2,W);dot(x+1,13,N)}oval(12,18,2,2,N)}
    if(hat===0){box(5,1,15,7,W);r(6,5,13,3,N);r(7,8,10,1,N);r(10,3,4,1,Y);dot(12,2,O)}
    else if(hat===1){for(const x of [5,11,17]){r(x,1,2,5,N);r(x,2,1,3,Y)}box(4,4,16,5,Y);r(10,5,3,2,R)}
    else{box(5,4,14,5,P);r(2,7,19,2,N);r(6,5,12,2,'#ca80fe');r(11,1,2,4,N);r(6,1,12,1,'#eb4978');r(10,0,4,2,Y)}
    return out;
  }
  function portrait(type){
    const out=create(32,32),{r,grad,oval,box,dot,star,blit,line}=brush(out);
    let scheme=({mod:['#734ead','#346ea3'],cat:['#6a77cc','#f898a5'],crab:['#4080bb','#62d5c9'],duck:['#5851a1','#9e83d6'],bot:['#3b5f87','#92cbd9'],fish:['#31558c','#64d8d1'],gull:['#3297d0','#ffe3a2'],fire:['#433967','#e45f6f'],alien:['#262151','#8046a2']})[type]||['#426695','#ef9f87'];
    grad(0,0,32,32,scheme);star(4,5,'#fff7b2');star(27,23,'#d7f6ff');dot(24,4,W);dot(6,26,W);
    if(type==='crab')blit(crabby,0,3,32,27);
    if(type==='duck')blit(deb,0,4);
    if(type==='mod')blit(face(0,0),2,0,28,30);
    if(type==='fire')blit(icon('fire'),1,0,30,30);
    if(type==='cat'){
      for(const x of [4,20])for(let i=0;i<10;i++){r(x+4-i/2,i+4,i+1,2,N);if(i>3)r(x+5-i/2,i+5,i-2,2,'#db7c97')}
      oval(16,19,13,10,N);oval(10,17,4,4,'#affe87');oval(22,17,4,4,'#affe87');r(10,14,2,6,N);r(21,14,2,6,N);r(15,21,3,2,'#f8a5ba');r(0,22,10,1,'#e1e9fa');r(22,22,10,1,'#e1e9fa');dot(14,24,W);dot(17,24,W)
    }
    if(type==='bot'){
      r(15,5,2,6,N);oval(16,4,3,3,N);oval(16,4,2,2,R);box(1,14,30,8,O);box(4,9,24,18,'#c7deea');r(6,10,20,2,W);box(7,13,18,8,N);r(10,15,3,4,C);r(19,15,3,4,C);r(12,23,8,2,'#4567a0')
    }
    if(type==='fish'){
      for(let i=0;i<8;i++)r(2+i,10+i,1,16-2*i,O);
      oval(18,17,11,8,N);oval(18,17,10,7,'#f9793a');r(12,12,3,11,W);r(18,11,3,13,W);oval(24,16,3,3,N);dot(24,15,W);r(26,20,3,1,N);
      for(const x of [4,26]){oval(x,6,2,2,W);dot(x,6,B)}
    }
    if(type==='gull'){
      oval(14,28,10,11,N);oval(14,28,9,10,'#b7d4ee');oval(13,14,10,9,N);oval(13,14,9,8,W);r(10,18,10,13,W);box(15,15,16,5,Y);r(9,11,3,4,N);r(17,11,3,4,N);line(8,9,13,11,N);line(16,11,21,9,N)
    }
    if(type==='alien'){
      oval(16,15,12,11,N);oval(16,16,11,10,'#9bfb9e');oval(16,23,6,5,'#9bfb9e');for(let x of [10,21]){oval(x,16,4,5,N);r(x-1,13,2,2,W)}r(14,24,4,1,N)
    }
    return out;
  }
  function skyline(phase){
    const out=create(552,80),{r,dot,line,grad,oval,star,box}=brush(out),rnd=random(927);
    const night=phase>1,shadow=night?'#101933':'#182048',deep=night?'#0c132b':'#111637';
    grad(0,0,552,54,[['#433788','#8d519d','#f87d83','#ffc073','#ffe9a7'],['#332f77','#67458e','#ad559e','#ff8790','#ffbe82'],['#162454','#2c3980','#674b99','#c1699e','#f1989c'],['#0b153a','#152457','#293e7e','#485196','#9b6aa2']][phase]);
    for(let i=0;i<145;i++)dot(rnd(552),rnd(night?41:22),i%4?'#ffe9e384':W);
    for(let [x,y] of [[11,15],[202,5],[245,28],[316,9],[405,14],[441,7],[530,18]])star(x,y,W);
    const sunX=night?394:347,sunY=night?14:38+phase*6;
    for(let rad=29;rad>13;rad-=5)oval(sunX,sunY,rad,rad,'#ffb16e12');
    oval(sunX,sunY,night?9:15,night?9:15,night?'#fff5cd':'#fff296');
    if(night)oval(sunX-4,sunY-3,8,8,phase===3?'#1a2a60':'#344086');
    else{r(326,41+phase*6,42,1,'#ffbe71');r(330,45+phase*6,34,2,'#ffc075');r(330,49+phase*6,34,2,'#ffa366')}
    for(const [x,y,w] of [[0,33,83],[131,34,74],[241,21,24],[254,32,55],[291,18,23],[375,32,43],[422,21,28],[475,29,79],[510,10,26],[63,12,22]]){
      const k=night?'#393875':'#b15a9c',l=night?'#54508f':'#e97593',t=night?'#7062a8':'#ffb188';
      let v=0;while(v<w){let a=3+rnd(9),h=1+rnd(6);r(x+v,y-h,a+3,h,k);r(x+v,y-2,a+3,3,l);v+=a}
      r(x-5,y,w+12,1,t);r(x+4,y+2,w/2,1,l);r(x+w-4,y+2,11,1,t)
    }
    for(let i=0;i<2;i++){
      let m=0;
      for(let x=0;x<552;x++){m+=rnd(3)-1;m=Math.min(3,Math.max(-2,m));const h=4+Math.floor(4*Math.sin(x/17+i*3)+m)+Math.floor(Math.abs(344-x)/25);r(x,52-h+i*5,1,18+h,night?['#484783','#30366d'][i]:['#aa5788','#65508c'][i])}
    }
    for(let x=0;x<552;x+=3+rnd(4)){
      if(x>309&&x<388)continue;
      let h=2+rnd(7),w=3+rnd(6);
      r(x,55-h,w,h+2,shadow);if(rnd(3)===0)r(x+1,51-h,1,5,shadow);
      for(let a=1;a<w-1;a+=3)for(let y=56-h;y<54;y+=3)if(rnd(3))r(x+a,y,1+rnd(2),1,rnd(2)?Y:'#fc9a66');
    }
    // The tiny suspension bridge carries the parade over the inlet.
    r(230,49,82,2,shadow);
    for(let x=232;x<=306;x+=37){r(x,32,2,21,shadow);r(x-1,36,4,1,shadow);dot(x,31,Y);for(let i=0;i<37;i++){let y=34+Math.round(11*Math.sin(i/37*Math.PI));dot(x+i,y,shadow);if(i%4===0)r(x+i,y,1,49-y,shadow)}if(x>300)break}
    grad(0,55,552,26,night?['#44518b','#233a6b','#14244b']:['#ac649a','#775393','#364276','#222e5d']);
    for(let i=0;i<650;i++){
      let x=rnd(552),y=55+rnd(25);r(x,y,rnd(9)+1,1,rnd(2)?'#ffb6a230':'#14225450');
    }
    for(let i=0;i<100;i++){let y=rnd(24);r(sunX-6-rnd(y+9)+rnd(y+9),y+55,4+rnd(8),1,night?'#ffe6c849':(y<9?'#ffcd79':'#ff9b72a6'))}
    for(let x of [255,301,407,422,503])for(let j=0;j<12;j++)r(x-2+rnd(4),56+rnd(11),1+rnd(4),1,'#ffd57b91');
    // Lighthouse, cottage and pine headland.
    function pine(x,y,h){r(x-1,y-h,2,h,deep);for(let j=0;j<h-3;j++){let w=Math.floor(j*.26);if(j%6<2)w=Math.floor(w*.56);r(x-w,y-h+j,w*2+1,2,deep)}}
    for(let x=410;x<552;x++){let y=62-Math.min(14,(x-410)*.28)+Math.floor(Math.sin(x*.17)*1.6)+rnd(3);r(x,y,1,71-y,shadow);r(x,y+3+rnd(4),1,23,deep)}
    for(let x of [441,449,454,489,494,505,510,517,522,528,533,541,546,551])pine(x,54,10+rnd(12)+Math.max(0,(x-490)/4));
    r(466,16,11,36,deep);
    for(let j=0;j<32;j++){let w=4+Math.floor(j/9);r(471-w,19+j,2*w+1,1,deep);r(472-w,19+j,2*w-1,1,Math.floor(j/7)%2?'#cc4058':'#ffe6af');r(473,19+j,w-2,1,Math.floor(j/7)%2?'#903951':'#b67585')}
    r(464,16,15,4,deep);r(465,16,13,1,W);r(466,10,11,6,deep);r(467,11,9,5,Y);r(469,11,4,5,W);r(471,4,1,6,deep);dot(471,3,Y);
    for(let j=0;j<5;j++)r(471-j,6+j,2*j+2,1,deep);
    for(let j of [24,36,44]){r(469,j,2,4,deep);r(469,j+1,1,2,Y)}
    r(478,42,18,10,'#954760');r(479,42,12,10,'#fac384');r(481,45,3,4,shadow);r(486,45,3,3,Y);
    for(let j=0;j<7;j++)r(483-j,36+j,9+2*j,1,shadow);
    for(let j=0;j<55;j++){r(419+rnd(130),60+rnd(19),2+rnd(8),1,'#263360')}
    for(let j=0;j<240;j++)r(j,0,1,80,'rgba(26,23,71,'+(.35*(1-j/240))+')');
    for(let x=0;x<250;x+=2){r(x,65+Math.floor(x/16)+rnd(5),2,18,deep)}
    for(let x of [0,6,12,20,28,33,199,210,217,225])pine(x,81,12+rnd(22));
    for(let x of [272,313,389]){let y=x===313?68:62;line(x,y-11,x,y,shadow);for(let i=0;i<9;i++)r(x+1,y-10+i,Math.floor(i*.7),1,x===313?'#ffd290':shadow);r(x-5,y,13,1,deep);r(x-3,y+1,9,1,deep);dot(x-2,y-1,Y)}
    for(const [x,y] of [[316,27],[306,24],[399,26],[408,29]]){line(x-3,y-1,x,y+1,deep);line(x,y+1,x+3,y-1,deep)}
    return out;
  }
  let base=null,prevPhase=-1;
  function paintSky(canvas,phase,t){
    if(prevPhase!==phase){prevPhase=phase;base=skyline(phase)}
    const {blit,r,dot}=brush(canvas);blit(base,0,0);
    const reach=24+Math.round(68*(.5+.5*Math.cos(t*.17)));
    for(let j=0;j<reach;j++){
      const n=Math.floor(j/12);r(466-j,12-n+Math.round(j/10),1,2+n*2,'#fff2a038');
    }
    if(t%12<4){r(466,12,10,2,'#fffada');r(470,8,2,11,'#ffeb9352')}
    for(let i=0;i<10;i++){let x=311+(i*29+Math.floor(t/2))%94;dot(x,56+(i*13)%22,W);if(i===3)r(x-1,57+(i*13)%22,3,1,Y)}
  }
  function room(){
    const out=create(150,121),{r,dot,line,grad,box,oval,star,blit}=brush(out),rnd=random(850);
    grad(0,0,150,121,['#573561','#ad5874','#f39a79']);
    for(let i=0;i<150;i+=6)r(i,0,1,80,'#3b28572b');
    box(87,-6,57,79,'#924966');grad(91,0,49,65,['#1a2962','#794b97','#ef7985','#ffc481']);
    oval(116,19,9,9,'#ffdf95');oval(113,16,8,8,'#5e4188');
    for(let i=0;i<29;i++)dot(91+rnd(48),rnd(38),W);
    star(100,26,W);star(129,9,W);
    for(let i=91;i<139;i+=4){let h=rnd(14)+8;r(i,66-h,5,h,'#393160');for(let j=0;j<h;j+=4)if(rnd(3))r(i+1,66-h+j,2,1,'#ffc682')}
    r(91,31,49,3,'#46264d');r(119,0,3,68,'#482849');r(88,66,56,4,'#ef8c6e');r(84,69,62,2,N);
    for(let i=0;i<5;i++){r(134+i*4,0,3,72,'#b54868');r(135+i*4,0,2,65,'#db606e');r(137+i*4,0,2,71,'#732958')}
    // Crooked wall calendar and taped-up snapshots.
    box(4,6,25,30,'#fbd99d');r(5,7,23,5,'#c7415d');r(8,15,17,1,'#b37879');r(14,4,5,4,'#ffcb7c');
    for(let i=0;i<4;i++)for(let j=0;j<5;j++)r(8+j*4,18+i*4,2,2,i===3&&j===3?R:'#9b6170');
    r(33,8,19,12,'#45204c');r(34,7,19,12,'#f3c299');r(36,9,15,8,'#597b9b');r(40,6,6,3,'#ffd494');r(67,5,12,11,'#f39178');r(69,8,7,1,P);r(69,10,5,1,P);
    r(0,78,150,44,'#743152');r(0,80,150,41,'#c96560');for(let i=0;i<65;i++)r(rnd(150),83+rnd(39),rnd(16),1,'#ef905e');
    oval(67,93,59,12,'#672d51');oval(118,99,36,12,'#843650');
    // Beige tower and CRT, with warm reflected light on one side.
    box(4,43,24,52,'#b77077');r(6,45,17,47,'#f4af87');r(7,46,15,4,'#ffdb98');box(7,52,15,4,'#985369');r(8,58,13,2,N);r(8,62,13,3,'#d48369');r(10,77,8,8,'#b76c6b');r(12,79,4,4,'#f8ac80');r(18,70,2,2,C);
    box(36,76,45,14,'#96707b');box(31,83,56,9,'#ffd497');r(33,89,52,2,'#cd7975');
    box(20,19,77,65,'#8e6682');r(22,20,65,57,'#ffdeb1');r(24,22,63,59,'#efaa8a');r(22,21,3,58,'#fff1c8');
    for(let y=37;y<64;y+=4)r(90,y,5,2,'#623c64');
    box(26,24,58,46,'#855276');box(28,26,54,42,'#263361');grad(30,28,50,38,['#1b436b','#267e98','#51c9c4']);
    r(30,63,50,3,'#c7e9ee');r(31,64,7,1,'#26768b');r(33,32,3,3,Y);r(33,39,3,3,W);r(33,46,3,3,C);
    box(39,31,38,30,'#d6f1ec');r(40,32,36,4,'#2d4d9d');r(42,33,13,1,W);r(72,33,3,2,'#fb8771');blit(deb,45,37,26,22);
    for(let i=0;i<19;i++)r(30,28+i*2,50,1,'#18456622');
    r(29,73,11,3,'#af797e');r(30,73,8,1,W);box(74,72,8,6,'#ffd8a1');r(69,74,3,2,'#42f2a5');r(25,79,62,2,'#f6c596');
    // Keyboard, diskettes, insulated mug.
    for(let i=0;i<15;i++)r(32-i/2,92+i,63+Math.floor(i/2),1,N);
    for(let i=0;i<12;i++)r(33-i/2,93+i,61+Math.floor(i/2),1,'#ffcd95');
    for(let j=0;j<3;j++)for(let i=0;i<12;i++){r(35+i*5-j*2,94+j*3,4,3,'#a56172');r(35+i*5-j*2,94+j*3,4,2,'#ffe8b7')}r(46,102,25,2,W);
    box(1,101,21,17,'#53477b');r(5,102,13,5,'#adb1d2');r(6,110,12,6,'#ffbd91');r(8,112,8,1,'#ae6580');
    box(11,94,15,14,'#3a86ac');r(15,95,9,4,'#a1cae0');r(13,102,10,5,W);
    // A very involved orange tabby.
    const ginger='#ff9a42',stripe='#c54442',cream='#ffe3a2';
    oval(128,91,21,18,N);oval(128,91,20,17,'#df633e');oval(127,87,18,13,ginger);
    for(let j=0;j<3;j++){r(129+j*5,75+j*2,3,6,stripe);r(130+j*5,79+j*2,3,4,stripe)}
    oval(114,89,14,15,cream);
    for(const x of [94,116])for(let i=0;i<15;i++){
      r(x+4-i/3,54+i,2+i*.85,2,N);if(i>2)r(x+5-i/3,54+i,i*.85,2,ginger);if(i>6)r(x+6-i/3,55+i,i*.55,2,'#e96958')
    }
    oval(111,75,20,15,N);oval(111,75,19,14,ginger);oval(110,81,14,8,cream);
    for(let j=0;j<3;j++)r(104+j*5,61,3,5+(j%2)*3,stripe);
    r(93,74,5,2,stripe);r(94,78,4,2,stripe);r(123,74,6,2,stripe);r(122,78,5,2,stripe);
    for(let x of [102,117]){oval(x,74,4,5,N);r(x-2,71,2,2,W);r(x+1,76,2,1,'#8ceccc')}
    r(107,78,5,2,'#a73851');r(109,79,1,3,N);r(106,82,3,1,N);r(110,82,3,1,N);
    for(let j=0;j<2;j++){line(87,79+j*7,100,80+j*2,N);line(119,80+j*2,132,79+j*7,N)}
    for(let x of [95,117]){oval(x,99,9,5,N);oval(x,98,8,5,cream);r(x-3,100,1,3,'#b26861');r(x+2,100,1,3,'#b26861')}
    oval(134,104,14,6,N);oval(134,104,13,5,ginger);r(130,100,3,9,stripe);r(136,100,3,9,stripe);
    line(125,112,144,112,N);line(144,112,149,116,N);box(97,107,26,10,'#f39594');r(106,108,2,8,N);r(98,109,6,2,cream);
    return out;
  }
  function pier(out,s,t){
    const {r,dot,line,grad,oval,box,blit,star}=brush(out),rnd=random(6244),n=s.log.length,night=n>=3,dy=t%8<4?0:1;
    const final=n===8,route=s.route;
    grad(0,0,160,43,night?['#162454','#34397c','#8c558e','#ff9b80']:['#584198','#be5d9c','#ff9267','#ffdc87']);
    oval(116,night?13:28,night?8:12,night?8:12,'#fff3b1');if(night)oval(113,10,7,7,'#393e7c');
    for(let i=0;i<38;i++)dot(rnd(160),rnd(25),W);
    for(let i=0;i<12;i++){let x=rnd(158),y=18+rnd(11);r(x,y,rnd(12)+4,1,night?'#825796':'#ffb37f');r(x+3,y-1,rnd(7)+4,1,night?'#685191':'#f68288')}
    for(let x=0;x<160;x+=4){let h=2+rnd(8);r(x,41-h,5,h,'#48365d');r(x+1,43-h,2,1,Y)}
    grad(0,41,160,31,night?['#595897','#363e7b','#162455']:['#eb8585','#82548a','#323464']);
    for(let i=0;i<123;i++){
      let x=(rnd(160)+Math.floor(t/2))%160,y=42+rnd(30);
      r(x,y,1+rnd(7),1,x>103&&x<130?(night?'#a989b0':'#ffbd84'):'#ffffff31')
    }
    for(let x=0;x<68;x+=11)r(x,44,3,14+rnd(5),N);
    r(0,44,72,5,N);r(0,45,72,1,'#ae605d');r(0,42,72,2,'#ffb65a');
    for(let x of [6,41])r(x,21,4,22,N);
    box(1,8,50,31,N);box(2,9,48,29,'#31507a','#fb8654');r(4,11,44,25,'#142444');
    for(let i=0;i<16;i++)dot(5+i*2.7,10,(t+i)%2?W:Y);
    if(n===0){blit(crabby,11,11,30,25)}
    else if(n===1){const size=[40,12,22][s.log[0].choice];blit(s.log[0].choice===2?icon('lock'):deb,26-size/2,23-size*.39,size,Math.round(size*.8))}
    else{blit(face(s.mood,s.hat),14,11);if(n>=5&&s.log[4].choice!==1){blit(icon('fire'),4,19,12,15);blit(icon('fire'),35,19,12,15)}}
    // Trestle bridge lifts, or gets a very unexpected tenant.
    for(let j=0;j<2;j++){let x=150+j*5;r(x,20,3,33,N);r(x,20,3,1,t%5<3?R:W)}
    const opened=route==='home'||(n===7&&(s.log[6].choice===0||s.flags[2]));
    for(let i=0;i<32;i++){let y=opened?37-i*.69:37;r(160-i,y,1,4,N);if(i%4===0)dot(160-i,y,Y)}
    const left=final?(route==='home'?50:route==='sea'?125:route==='lost'?166:route==='jam'?112:88):n<3?48:Math.min(103,46+n*7);
    const top=final&&route==='roof'?0:final&&route==='jam'?10:22+dy;
    const size=n<3?32:route==='sea'?28:47;
    if(n<3||final&&route==='home')line(65,44,left+16,top+21,'#e1ddc2');
    if(n>=3&&route!=='home'&&route!=='lost'&&route!=='sea')line(left+14,top+28,left-10+dy*3,56,'#dac8a0');
    oval(left+size*.5,top+size*.78,size*.47,2,'#201e4a77');
    blit(deb,left,top,size,Math.floor(size*.81));
    if(n>=3&&s.flags[1])r(left+size*.5,top+size*.46,4,2,t%6<3?'#fffbd5':'#c8612d');
    if((n>=3&&!final&&s.flags[0])||route==='home'||route==='sea'){
      const x=left-25,y=53+dy;r(x,y,21,4,N);r(x+3,y+4,15,2,N);r(x+2,y,16,2,R);box(x+6,y-7,10,8,W);r(x+7,y-5,6,3,B);r(x+3,y-5,3,5,N);dot(x+4,y-6,Y);line(x+19,y,left+8,top+27,W);
    }
    if((n>=3&&!final&&s.log[2].choice===1)||route==='roof'){
      line(83,8,left+17,top+8,'#efd2c4');for(let i=-6;i<7;i++)r(83-Math.floor((6-Math.abs(i))/1.4),9+i,1+Math.floor((6-Math.abs(i))/1.4)*2,1,i<0?Y:R)
    }
    if(n>=4&&!final&&s.log[3].choice===1)blit(icon('talk'),left-3,top-6,13,13);
    if((n>=6&&!final&&s.log[5].choice===2)||(final&&route!=='jam'&&route!=='lost')){
      for(const [x,y,j] of [[65,14,0],[129,11,5],[101,19,3]]){
        let size=(t+j)%10+1;
        for(let i=0;i<12;i++)r(x+Math.sin(i*.524)*size,y+Math.cos(i*.524)*size,2,2,[W,C,Y,'#ff759e'][i%4])
      }
    }
    if(final&&route==='jam'){blit(icon('fire'),135,25);blit(icon('fire'),121,19)}
    if(n>=2&&!final&&(s.viral||(n>=7&&s.log[6].choice===2))){
      for(let x=14;x<65;x+=6){line(x,39,x+5,44,'#eabb92');line(x,44,x+5,39,'#eabb92')}
      r(14,39,54,1,'#ffecaf');
    }
    if(final&&route==='lost'){box(113,44+dy,8,7,R);r(116,37+dy,2,8,N);dot(116,36+dy,t%4<2?W:R)}
    if(final&&route==='roof'){box(83,38,47,19,'#9b486b');r(79,35,55,5,N);for(let i=0;i<4;i++)r(88+i*10,44,6,8,Y)}
    // Foreground boardwalk.
    r(0,67,160,6,N);
    for(let x=0;x<160;x+=21){r(x,61,4,11,N);r(x,61,4,1,'#ad687b')}
    for(let x=0;x<160;x++)dot(x,62+Math.sin((x%21)/21*Math.PI)*3,N);
    for(let x=0;x<160;x+=6)r(x,62+Math.sin((x%21)/21*Math.PI)*3,2,2,[Y,'#ff8487',C,W][(x/6+Math.floor(t/3))%4]);
    for(let i=0;i<72;i+=2)r(0,i,160,1,'#20093d0e');
  }
  function decorate(root){
    root.querySelectorAll('i[data-icon]:empty').forEach(el=>{
      const id=el.dataset.icon;
      const src=id==='duck'?deb:id==='crab'?crabby:icon(id);
      const canvas=create(src.width,src.height);brush(canvas).blit(src,0,0);canvas.setAttribute('aria-hidden','true');el.append(canvas);
    });
    root.querySelectorAll('canvas[data-user]').forEach(el=>brush(el).blit(portrait(el.dataset.user),0,0));
    root.querySelectorAll('canvas[data-face]').forEach(el=>brush(el).blit(face(...el.dataset.face.split(',').map(Number)),0,0));
    const desk=root.querySelector('#room');if(desk)brush(desk).blit(room(),0,0);
  }
  return {brand,paintSky,pier,decorate};
})();

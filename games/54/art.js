function line(col,w,...xy){
 c.beginPath();c.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);
 c.lineCap=c.lineJoin='round';c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function shape(color,d){c.fillStyle=color;c.fill(new Path2D(d))}
function glow(x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffec9800');oval(x,y,r,r,g)
}
function arc(x,y,r,a,b,w,col){c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=w;c.lineCap='round';c.strokeStyle=col;c.stroke()}
function cottage(){
 const roof='#9a3040',timber='#933a2a';
 box(-32,-7,65,41,'#b65135',2);
 for(let i=0;i<6;i++)box(-31,i*6-3,62,1,'#8e372b');
 box(15,-34,11,24,'#983c31');box(16,-34,3,22,'#cd6843');box(13,-36,15,4,'#542c3c');box(12,-38,17,5,white,2);
 poly(roof,-42,-4,0,-41,42,-4);
 poly('#df703d',-31,0,0,-30,31,0,31,5,-31,5);
 for(let x of [-30,-13,13,30])box(x-1,-1,2,34,'#773132');
 line('#652735',6,-39,-3,0,-34,39,-3);
 line('#fcaf58',2,-39,-5,0,-36,39,-5);
 shape('#add0dd','M-43 -6 Q-21 -23 -5 -39 Q0 -44 6 -39 L43 -7 Q43 2 37 -1 L0 -31 L-37 -1 Q-44 1 -43 -6');
 shape('#fff7e6','M-43 -6 Q-40 -13 -33 -16 Q-30 -21 -24 -23 Q-5 -43 0 -43 Q7 -44 19 -29 Q33 -23 34 -17 Q44 -12 43 -6 Q41 -3 35 -7 L1 -34 Q-4 -32 -12 -24 L-31 -10 Q-39 -2 -43 -6');
 for(let i of [-32,-24,18,29,33])line('#def6fb',1.25,i,Math.abs(i)*.78-30,i,Math.abs(i)*.78-26+(i%3));
 for(let x of [-21,21]){
  box(x-8,5,16,19,'#773132',2);box(x-6,7,12,15,'#ffae46');box(x-5,8,10,12,'#ffe68a');
  line('#ab5327',1.6,x,7,x,22);line('#ab5327',1.5,x-6,14,x+6,14);
  box(x-8,22,16,3,white,1.5);glow(x,14,16,'#ffd6583d')
 }
 box(-10,4,20,30,'#f9b760',7);box(-8,6,16,30,'#184654',6);
 oval(0,14,5,5,'#287760');oval(0,14,2.7,2.7,'#153e4c');oval(0,11,1.7,1.7,'#ef5d38');oval(5,23,1.3,1.3,gold);
 oval(0,-11,7,7,'#853136');oval(0,-11,5,5,gold);line('#a94b32',1.5,0,-16,0,-6);line('#a94b32',1.5,-5,-11,5,-11);glow(0,-11,14,'#ffd65844');
 box(-35,31,70,6,'#a6cbdb',3);box(-39,30,78,5,white,2.5);
 box(-12,33,24,3,'#9b6151');box(-15,36,30,3,'#d9895e',1.5)
}
function pineTree(){
 box(-4,17,8,22,'#543f40',1);
 for(let j=0;j<3;j++){
  c.save();c.translate(0,29-20*j);let sc=1-j*.18;c.scale(sc,sc);
  shape('#103e50','M-36 0 Q-16 -23 -3 -46 L0 -50 Q7 -32 36 0 Q29 4 21 2 Q12 11 2 6 Q-6 10 -16 5 Q-29 8 -36 0');
  shape(j===0?'#18606a':'#187578','M-36 -2 Q-13 -21 0 -51 Q3 -32 11 -19 L8 -17 L23 -6 Q11 -8 3 -2 L-2 -7 Q-11 0 -20 -2 L-21 -5 Z');
  shape('#a2cede','M-36 -4 Q-16 -26 0 -51 Q11 -25 36 -4 Q30 2 22 -6 Q15 -3 9 -10 Q-2 0 -13 -10 Q-21 -6 -25 -7 Q-33 0 -36 -4');
  shape('#f6fbf3','M-36 -5 Q-28 -16 -22 -23 Q-12 -32 0 -53 Q7 -34 22 -22 L36 -5 Q34 -2 29 -6 Q18 -14 14 -11 L8 -16 Q0 -7 -12 -15 Q-22 -8 -24 -11 Q-33 -2 -36 -5');
  for(let i=0;i<4;i++){let x=i*14-22,y=i%2?-1:-5;oval(x,y,1.7,1.7,i%2?gold:'#fc8260')}
  c.restore()
 }
 star(0,-47,6)
}
function mountain(){
 poly('#7098b8',-49,34,-27,-3,-23,-4,-1,-43,12,-27,20,-10,29,-3,50,34);
 poly('#416287',-1,-43,12,-27,20,-10,29,-3,50,34,8,34,0,18,5,16,-7,5);
 poly('#a3cedd',-24,-4,-1,-43,-16,4,-35,26);
 poly('#f6f7f0',-28,0,-23,-7,-2,-44,3,-40,14,-24,19,-12,28,-1,13,-10,9,-18,5,-11,-1,-16,-11,-5,-11,-12);
 poly('#bddeec',-2,-44,14,-24,19,-12,28,-1,13,-10,9,-18,5,-11,-1,-16,2,-25)
}
function critter(k,x){
 let phase=Math.sin(t*4+x),fox=k===3,hare=k===8,owl=k===9,deer=k===10;
 let fur=fox?'#ed742e':hare?'#f8f6e8':owl?'#986250':'#ba6636',shade=hare?'#b4d7e5':'#78392b';
 if(fox){
  c.save();c.translate(-7,24);c.rotate(.17*phase);
  shape('#cf5028','M1 4 Q-27 21 -40 -8 Q-9 -16 -4 -3 Z');
  shape(white,'M-40 -8 Q-27 -12 -20 -9 L-24 -6 L-18 -2 L-24 0 L-21 7 Q-34 7 -40 -8');c.restore()
 }
 if(hare)oval(-18,24,9,9,white);
 for(let d of [-1,1]){
  oval(d*9,33,8,5,shade);
  if(hare){c.save();c.translate(d*11,-15);c.rotate(d*(.2+.07*phase));oval(0,-13,7,19,'#b9dbe6');oval(0,-14,6,19,white);oval(0,-14,3,14,'#f4aea1');c.restore()}
  if(deer){line('#ffd489',4,d*10,-15,d*22,-29,d*24,-43);line('#ffd489',4,d*22,-29,d*33,-34,d*35,-41);line('#ffd489',3,d*16,-23,d*13,-36)}
  if(owl){c.save();c.translate(d*14,9);c.rotate(-d*(running?1+.7*phase:.3));oval(0,10,10,17,'#65464a');c.restore()}
 }
 oval(0,15,18,21,fur);oval(0,20,12,14,hare?'#d9e8ea':'#ffe6c3');
 for(let d of [-1,1]){oval(d*10,33,6,4,hare?white:shade);if(!hare){
  poly(fur,d*23,-28,d*23,-4,0,-7);poly('#7d3833',d*20,-23,d*19,-10,d*10,-13)
 }}
 oval(0,-4,24,19,fur);
 if(fox)shape('#fff2d6','M-24 -5 Q-9 -4 0 5 Q9 -4 24 -5 Q22 13 0 16 Q-22 13 -24 -5');
 for(let d of [-1,1]){
  if(owl)oval(11*d,-4,11,12,'#fff0c8');
  oval(d*10,-4,owl?6:3,Math.sin(t*2.7+x*.1)>.985?.55:owl?6:3.7,'#1b243b');
  if(Math.sin(t*2.7+x*.1)<.985)oval(d*10+1,-5,1,1,white);
  if(!owl)oval(15*d,2,3.8,1.8,'#f79477')
 }
 if(owl)poly(gold,-4,1,4,1,0,7);else oval(0,4,deer?6:3.5,deer?5:2.6,deer?'#ef342a':blue);
 line(fox?'#07807d':'#cc413e',5,-14,12,0,15,13,12);line(fox?'#07807d':'#cc413e',5,9,13,12,24)
}
function ribbon(small){
 for(let j=0;j<2;j++)for(let i=0;i<64;i++){
  let a=i/64,y=Math.sin(i*.108+t*.6+j)*13+Math.cos(i*.19)*4+j*9;
  c.globalAlpha=Math.sin(a*Math.PI)*.82;
  box(i*1.35-43,y-29,1.55,33,grad(y-29,'#57dfff00',j?'#87ecc5':'#aed7fa',33))
 }
 c.globalAlpha=1
}
function train(){
 box(-37,-6,72,29,'#952933',3);box(-35,-5,70,24,'#d94939',3);box(-36,-33,34,36,'#d94939');box(-40,-36,42,6,'#123b48',3);
 box(-41,-38,44,4,white,2);box(-30,-27,21,17,'#582533',2);box(-28,-25,17,13,gold,2);box(-21,-25,3,13,'#945130');
 box(0,-12,35,27,'#0e6471',5);box(8,-12,4,27,gold);box(27,-12,4,27,gold);box(15,-28,11,18,blue);box(12,-29,17,5,blue);box(-42,14,84,6,gold,3);
 for(let a of [-23,1,24]){oval(a,22,11,11,blue);oval(a,22,7,7,'#d34937');oval(a,22,3,3,gold)}
 line('#e1b273',3,-23,22+3*Math.sin(t*5),23,22+3*Math.sin(t*5));star(38,1,9)
}
function draw(k,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);
 switch(k){
 case 0:cottage();break;
 case 1:mountain();break;
 case 2:pineTree();break;
 case 3:case 8:case 9:case 10:critter(k,x);break;
 case 4:
 for(let d of [-1,1]){line('#74452f',3,d*14,12,d*35,-1);line('#74452f',2,d*28,3,d*29,-7)}
 oval(0,15,24,23,'#b0d7e8');oval(-3,13,21,20,white);oval(0,-11,18,17,white);
 box(-14,-42,27,19,blue,3);box(-14,-32,27,6,'#ed4742');box(-22,-27,44,6,blue,3);box(-21,0,42,7,'#d93434',4);box(8,3,8,18,'#d93434',2);
 for(let a of [-7,7])oval(a,-13,2,2,blue);
 poly('#ed742e',0,-11,15,-7,0,-5);
 for(let a of [14,25])oval(0,a,3,3,blue);break;
 case 5:
 glow(0,-11,47,'#ffd962aa');box(-3,-8,6,48,blue);box(-15,-25,30,31,blue,4);box(-11,-22,22,23,gold);poly('#e85738',-20,-23,0,-39,20,-23);line(white,4,-18,-24,0,-39,18,-24);box(-11,34,22,6,blue,3);star(0,-11,11,white);break;
 case 6:for(let i=0;i<6;i++){c.rotate(Math.PI/3);box(-2,-34,4,35,white);poly(white,0,-18,-13,-28,-12,-22,0,-12,12,-22,13,-28)}break;
 case 7:glow(0,0,57,'#fff99435');shape(gold,'M13 -32 C-22 -31 -7 18 29 11 C15 45 -33 32 -33 -1 Q-30 -37 13 -32');star(20,-12,10);star(3,-4,5,white);break;
 case 11:ribbon();break;
 case 12:train();break
 }
 c.restore()
}
function landscape(){
 oval(330,265,251,251,grad(15,'#152c58','#39a6b8',300));
 oval(330,390,390,175,grad(215,'#e1fcff00','#fff1ce',117));
 for(let i=0;i<82;i++){
  let x=75+i*179%520,y=21+i*101%278,r=1+i%5;
  if(i%4)oval(x,y,r*.33,r*.33,'#f8feffad');else star(x,y,r+Math.cos(i+t),i%8?white:gold)
 }
 if(moon)draw(7,432,123,1.3);
 for(let i=0;i<7;i++)draw(1,79+i*91,285+27*Math.sin(i*1.6),1.6+Math.cos(i)*.27);
 for(let o of scene)if(o.k===1||o.k===11)draw(o.k,o.x,o.y,sizes[o.k]);
 for(let j=0;j<2;j++)for(let i=0;i<36;i++){
  let x=67+15*i,y=309+19*j+19*Math.sin(i*.22+j),h=29+17*Math.cos(23*i)+i%6;
  poly(j?'#32637a':'#477e91',x-17,y+14,x,y-h,x+15,y+14)
 }
 shape('#b0dceb','M58 320 Q125 281 274 320 Q468 353 583 280 V560 H58 Z');
 shape('#f6f9ed','M50 325 Q141 290 277 323 Q462 363 618 284 L620 550 H60 Z');
 shape('#c3e2f1','M50 338 Q224 306 387 354 Q492 395 611 345 L620 550 H60 Z');
 shape(grad(348,'#fffdf4','#d2eef5',103),'M55 403 Q243 332 367 370 Q466 384 602 329 L620 550 H60 Z');
 for(let o of scene)if(o.k===0&&o.y>285){
  c.save();c.translate(o.x,o.y+60);
  shape('#a9cddd88','M-12 0 Q-72 20 -42 38 Q-9 68 -118 97 H-42 Q53 64 -3 39 Q-49 20 12 0');
  c.restore()
 }
 for(let i=1;i<58;i++)oval(80+i*69%480,355+i*47%114,i%4+.5,1.1,i%3?'#98c4de75':'white')
}
function base(){
 oval(330,559,218,23,'#06132299');
 box(135,463,390,94,grad(463,'#a24e33','#582b26',92),34);
 box(142,468,376,85,grad(468,'#562324','#a44131',65),23);
 for(let y=482;y<550;y+=6)line('#460f202b',1.8,145,y,214,y-3,420,y+2,513,y);
 for(let y of [451,541]){
  box(122,y+5,416,17,'#572928',8);
  box(124,y+2,412,16,grad(y+2,'#d3834a','#743528',16),7);
  box(125,y,410,10,grad(y,'#ffe19b','#b26e30',11),6);
  box(130,y+2,400,2,'#fff2ad',1)
 }
 box(135,447,390,7,'#fff4cd',3);
 for(let x of [180,480]){
  star(x,507,14);for(let dx of [-23,23])star(x+dx,508,5);
  for(let dy of [-1,1]){line('#d7954c',1.5,x-23,507+dy*15,x-10,507+dy*18,x,507+dy*23,x+10,507+dy*18,x+23,507+dy*15)}
 }
}
function frame(now){
 t=now/1000;c=ctx;c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,660,590);
 c.save();let elapsed=t-started,swirl=running?Math.max(0,1-elapsed/1.8):0;
 if(running){c.translate(330,510);c.rotate(.06*Math.sin(30*elapsed)*swirl**2);c.translate(-330,-510)}
 oval(330,266,258,258,'#9bdefb66');oval(330,266,255,255,grad(11,'#ccf6fc','#6ebccd',512));
 c.save();oval(330,266,251,251,blue);c.clip();landscape();
 let order=scene.slice().sort((a,b)=>(a.k===2?0:a.y)-(b.k===2?0:b.y));
 for(let o of order){
  let k=o.k,s=sizes[k],x=o.x,y=o.y,wave=t*3+o.x;
  if(k===1||k===11)continue;
  if(k===12){
   x+=running?Math.sin(elapsed*3.49)*130:Math.sin(t)*6;
   line('#346678',5,50,y+s*35,610,y+s*35);for(let i=0;i<28;i++)line('#925238',3,i*23,y+s*35-4,i*23-4,y+s*35+4)
  }
  if(k===0||k===12)for(let i=0;i<5;i++){
   let f=(t*.46+i*.2)%1;c.globalAlpha=(1-f)*.52;oval(x+(20+f*10+12*Math.sin(f*3+t)*f)*s,y-s*(k?31:41)-f*68,4+10*f,5+7*f,white);c.globalAlpha=1
  }
  if(y>274)oval(x,y+36*s,40*s,6*s,'#638aba52');
  if([3,8,9,10].includes(k)){
   y+=Math.sin(wave)*1.6;
   if(running){x+=30*Math.sin(elapsed*6.98);y-=Math.abs(Math.sin(elapsed*6.98))*(k>=9?53:22)}
  }
  draw(k,x,y,s)
 }
 if(selected>=0&&scene[selected]&&!running&&(drag||world.matches(':focus-visible'))){
  let o=scene[selected];c.setLineDash([6,7]);arc(o.x,o.y,44*sizes[o.k],0,6.3,2,'#ffd56e');c.setLineDash([])
 }
 for(let i=0;i<(running?225:snow?118:12);i++){
  let x=75+(i*137)%510+15*Math.sin(t+i),y=(i*37+t*(17+i%18))%530;
  if(running){let angle=i+elapsed*4,r=20+i*37%240;x+=(330+Math.cos(angle)*r-x)*swirl;y+=(265+Math.sin(angle)*r-y)*swirl}
  if(running&&i%7===0)star(x,y,5+i%6,gold);else oval(x,y,1+i%3,1+i%3,'#ffffffe0')
 }
 let shine=c.createRadialGradient(330,266,182,330,266,252);
 shine.addColorStop(0,'#1b587800');shine.addColorStop(.72,'#28578730');shine.addColorStop(.95,'#b1e6fa6b');shine.addColorStop(1,'#edffffbc');oval(330,266,253,253,shine);
 c.restore();
 arc(330,266,235,3.55,4.27,12,'#ffffff6b');arc(330,266,235,4.34,4.44,10,'#ffffff55');
 arc(330,266,241,5.08,5.7,3,'#ffffff8b');arc(330,266,238,.03,.62,6,'#ffffff7a');
 arc(330,266,247,2.4,4.8,2,'#ffffffe0');star(134,122,16,white);star(119,148,6,white);
 base();c.restore();
 requestAnimationFrame(frame)
}

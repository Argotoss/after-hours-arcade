/* Bus 404 • All art is plotted on a 480 × 216 pixel grid. */
const Art = (() => {
'use strict';
let c, seed=4, t=0, motion=true, honk=0, tokenCount=0;
const W=480,H=216, ink='#171938', dark='#262044', cream='#fff5cd', white='#fffdf1', gold='#ffca50',
      coral='#ff7059', plum='#684175', cyan='#6cf0e7';
function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rand=n=>Math.floor(rng()*n), sin=Math.sin, cos=Math.cos, round=Math.round;
function R(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function dot(x,y,col){R(x,y,1,1,col)}
function L(x,y,u,v,col,w=1){
 const n=Math.max(Math.abs(round(u-x)),Math.abs(round(v-y)),1);
 for(let i=0;i<=n;i++)R(x+(u-x)*i/n,y+(v-y)*i/n,w,w,col)
}
function chain(coords,col,w=1){for(let i=2;i<coords.length;i+=2)L(...coords.slice(i-2,i+2),col,w)}
function E(x,y,rx,ry,col){
 rx=round(rx);ry=round(ry);
 for(let i=-ry;i<=ry;i++){const a=round(rx*Math.sqrt(1-i*i/(ry*ry||1)));R(x-a,y+i,a*2+1,1,col)}
}
function P(a,col){
 let min=999,max=-999;
 for(let i=1;i<a.length;i+=2){min=Math.min(min,a[i]);max=Math.max(max,a[i])}
 for(let y=Math.ceil(min);y<=max;y++){
  let xs=[];
  for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
   let x1=a[j],y1=a[j+1],x2=a[i],y2=a[i+1];
   if((y1<=y&&y2>y)||(y1>y&&y2<=y))xs.push(x1+(x2-x1)*(y-y1)/(y2-y1))
  }xs.sort((a,b)=>a-b);for(let i=0;i<xs.length-1;i+=2)R(round(xs[i]),y,round(xs[i+1])-round(xs[i])+1,1,col)
 }
}
function box(x,y,w,h,r,col){R(x+r,y,w-2*r,h,col);R(x,y+r,w,h-2*r,col);if(r>1)R(x+1,y+1,w-2,h-2,col)}
function at(x,y,f,s=1){c.save();c.translate(round(x),round(y));if(s!==1)c.scale(s,s);f();c.restore()}
function mix(a,b,f){
 let rgb=i=>round(parseInt(a.slice(i,i+2),16)*(1-f)+parseInt(b.slice(i,i+2),16)*f);
 return 'rgb('+[rgb(1),rgb(3),rgb(5)].join(',')+')'
}
function grad(y,h,cols,x=0,w=W){
 for(let i=0;i<h;i++){let f=i/h*(cols.length-1),k=Math.floor(f);R(x,y+i,w,1,mix(cols[k],cols[k+1],f-k))}
}
function glow(x,y,rx,ry,col,a=.08,n=5){
 c.save();let alpha=c.globalAlpha;
 for(let i=n;i>=1;i--){c.globalAlpha=a*alpha;E(x,y,rx*i/n,ry*i/n,col)}
 c.restore()
}
const letters={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],D:[30,17,17,17,17,17,30],
 E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],
 I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],
 Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],
 U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],
 Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],'!':[4,4,4,4,4,0,4],'.':[0,0,0,0,0,0,4],
 '0':[14,17,19,21,25,17,14],'1':[4,12,4,4,4,4,14],'2':[14,17,1,2,4,8,31],'3':[30,1,1,14,1,1,30],
 '4':[2,6,10,18,31,2,2],'5':[31,16,16,30,1,1,30],'6':[14,16,16,30,17,17,14],'7':[31,1,2,4,8,8,8],
 '8':[14,17,17,14,17,17,14],'9':[14,17,17,15,1,1,14],'+':[0,4,4,31,4,4,0],'-':[0,0,0,31,0,0,0],
 '?':[14,17,1,2,4,0,4],'/':[1,1,2,4,8,16,16],':':[0,4,4,0,4,4,0],"'":[4,4,8,0,0,0,0]
};
function text(s,x,y,col=cream,z=1,b=0){
 for(let ch of s){(letters[ch]||[]).forEach((a,i)=>{for(let k=0;k<5;k++)if((a>>(4-k))&1)R(x+k*z,y+i*z,z+b,z,col)});x+=6*z}
}
function spark(x,y,r,col=cream){
 R(x-r,y,r*2+1,1,col);R(x,y-r,1,2*r+1,col);if(r>=3)R(x-1,y-1,3,3,col);dot(x,y,white)
}
function stars(n,y=0,h=125,bright=1){
 for(let i=0;i<n;i++){
 let x=rand(W),v=y+rand(h),b=sin(t*1.6+i*7);
 if(i%18===0&&b>-.15)spark(x,v,b>.8?2:1,cream);else dot(x,v,b*bright>.24?cream:'#aaa8ec')
 }
}
function cloud(x,y,w,h,p){
 let hold=seed;seed=round(w*y+x)+30;
 let lumps=[];
 for(let i=0;i<20;i++){let u=rng();lumps.push([x+w*u,y-h*.47*sin(u*Math.PI)*rng(),w*(.04+rng()*.16),h*(.15+.68*rng())*sin(u*Math.PI)])}
 for(let j=0;j<p.length;j++){
  for(let [a,b,r,s] of lumps){E(a,b+j*2,r,s,p[j])}
  R(x,y+j*2,w,2,p[j])
 }
 for(let i=0;i<10;i++)R(x+rand(w+15)-7,y+rand(8)+2,rand(w*.3)+3,1,p[rand(p.length)]);
 seed=hold;
}
function bird(x,y,s,col=ink,phase=0){
 let d=round(s*(.55+.45*sin(t*4+phase)));
 chain([x-2*s,y-d,x-s,y-d,x,y,x+s,y-d-1,x+2*s,y-d-1],col);
 if(s>=3)R(x-2,y-1,5,1,col)
}
function ocean(y,cols,lightX=-100,lc=cream){
 grad(y,H-y,cols);
 for(let i=0;i<795;i++){
 let v=y+rand(H-y),x=rand(W),d=v-y,len=1+rand(5+d*.1),a=2*sin(t*(1+v%3*.2)+i);
 if(Math.abs(x-lightX)<(12+d*.64)*rng()+6)R(x+a,v,len+rand(7),1,i%3?lc:cream);
 else {c.globalAlpha=.13+rng()*.33;R(x+a,v,len,1,i%3?cols[0]:cols.at(-1));c.globalAlpha=1}
 }
 for(let i=0;i<17;i++){let x=lightX+rand(100)-50,v=y+rand(53);if(sin(t*2+i)>.45)spark(x,v,1,lc)}
}
function hills(y,h,col,phase=0){
 for(let x=0;x<W;x++){let v=y-(sin(x*.037+phase)*.31+sin(x*.112+phase)*.10+sin(x*.017+phase)*.51+1)*h+rand(2);R(x,v,1,y-v+1,col)}
}
function house(x,y,w,h,body,roof,lit=gold){
 R(x,y-h,w,h,body);R(x,y-h,w,1,roof);
 let rise=round(w*.38);P([x-2,y-h+1,x+w*.44,y-h-rise,x+w+1,y-h+1],roof);
 if(w>12){R(x+w-4,y-h-rise+1,2,rise,roof);R(x+1,y-h+1,1,h-1,roof)}
 for(let i=2;i<w-1;i+=4)for(let k=3;k<h;k+=5)R(x+i,y-h+k-1,2,3,rng()>.3?lit:roof)
}
function town(x,y,w,cols,scale=1){
 for(let u=0;u<w;){let a=round((7+rand(11))*scale);house(x+u,y,a,round((4+rand(13))*scale),cols[rand(2)],cols[2],rand(2)?gold:'#ff9c6d');u+=a+rand(2)}
}
function tower(x,y,s=1,lit=true,rotate=true){
 at(x,y,()=>{
 let a=rotate?sin(t*.72):-.7;
 if(lit){
 c.save();c.globalAlpha=.18;
 let end=a>0?460:-460;P([-1,-53,end,-53+Math.abs(a)*130,end,-165+Math.abs(a)*130],cream);c.restore();
 glow(0,-53,18,16,'#ffe491',.13)
 }
 P([-10,0,-5,-49,5,-49,10,0],ink);P([-8,0,-4,-48,4,-48,8,0],cream);
 P([4,-47,8,0,2,0,1,-47],'#cf8290');
 for(let i=0;i<2;i++){let yy=-17-i*20,ww=7-i*2;P([-ww,yy,ww,yy-3,ww+1,yy+6,-ww-1,yy+10],coral);R(-1,yy+1,2,4,ink)}
 R(-9,-48,19,3,ink);R(-6,-59,13,11,ink);R(-4,-57,9,8,lit?gold:'#57628b');R(-1,-57,1,8,ink);
 P([-9,-59,0,-67,9,-59],ink);R(0,-70,1,5,ink);R(-2,-6,5,6,ink);
 if(lit)spark(-3,-53,3)
 },s)
}
function gull(x,y,s=1,cap=false){
 at(x,y,()=>{
 R(-3,4,2,4,gold);R(2,4,2,4,gold);P([-12,-1,1,0,4,4,-8,2],ink);
 E(-1,2,7,4,ink);E(-1,1,6,4,white);E(-3,1,5,2,'#acbfdf');E(4,-2,4,4,ink);E(4,-2,3,4,white);
 R(5,-3,1,2,ink);R(7,-1,5,2,'#ff912a');R(7,-1,3,1,gold);
 if(cap){R(-1,-6,10,2,ink);E(3,-7,4,2,'#3253a1');R(3,-7,2,2,gold)}
 },s)
}
function wheel(x,y){
 E(x,y,11,11,ink);E(x,y,9,9,'#292744');E(x,y,6,6,'#a8b3bd');E(x,y,5,5,'#625475');E(x,y,3,3,ink);
 for(let i=0;i<6;i++)R(x+4*cos(i*1.047),y+4*sin(i*1.047),1,1,cream);
 R(x-2,y-2,4,4,'#e1b794');R(x-2,y-2,3,1,cream)
}
function bus(x,y,s=1,paint='#ef4e36',beams=true){
 const bounce=motion&&sin(t*3)>.66?-1:0;
 if(honk&&motion)x+=sin(honk*40);
 at(x,y,()=>{
 if(beams){c.save();c.globalAlpha=.15;P([160,-20,274,-31,280,0,160,-15],cream);c.restore()}

 at(0,bounce,()=>{
 // Chassis and the curved coachwork.
 R(6,-16,151,9,ink);box(0,-65,156,53,6,ink);
 P([149,-63,155,-58,162,-38,164,-17,161,-11,140,-11],ink);
 box(2,-63,152,49,5,'#ffd490');P([146,-61,153,-58,160,-36,162,-16,157,-13,145,-13],'#ffd490');
 R(4,-61,147,4,cream);R(2,-55,151,21,'#b76052');
 box(2,-32,158,19,2,paint);R(2,-32,158,3,'#ff9b50');R(3,-17,157,4,'#952b40');
 R(2,-22,157,3,'#ffdb8d');R(2,-22,157,1,cream);
 R(3,-37,153,4,cream);R(3,-39,153,2,'#f3a268');
 // Baggage rack, horn and marker lights.
 box(28,-69,59,5,2,ink);R(31,-68,53,3,'#e39974');R(32,-68,52,1,cream);
 for(let u=34;u<54;u+=3)R(u,-67,1,2,plum);
 for(let u of [10,23,94,117,144]){R(u,-65,5,2,ink);R(u+1,-65,3,1,gold)}
 for(let i=0;i<6;i++){
 let u=5+i*18;
 box(u,-56,16,20,2,ink);R(u+1,-54,14,15,'#2c3e68');
 R(u+1,-54,14,2,'#a98990');R(u+2,-54,10,1,'#ffda78');
 P([u+1,-53,u+6,-53,u+1,-43],'#656496');R(u+1,-49,14,1,ink);
 if([1,2,4,5].includes(i)){E(u+9,-45,3,3,ink);E(u+9,-39,5,4,ink);R(u+4,-41,2,5,ink)}
 R(u+1,-37,14,1,'#845371')
 }
 // Folding doors.
 R(112,-57,19,44,ink);
 for(let i=0;i<2;i++){let u=113+9*i;R(u,-54,8,38,'#9b615f');R(u+1,-53,6,34,'#313958');R(u+1,-35,6,2,ink);L(u+1,-42,u+5,-52,'#727199',2);R(u+1,-24,6,1,'#716683')}
 R(113,-15,17,1,'#ffb96a');R(112,-12,16,2,'#9f7180');
 // Windscreen and destination blind.
 P([134,-55,152,-55,159,-36,134,-36],ink);P([136,-53,151,-53,156,-38,136,-38],'#3e5b7a');P([141,-53,147,-53,140,-38,136,-38],'#83a0af');
 R(134,-62,19,9,ink);text('404',135,-61,gold);
 gull(142,-40,.70,true);R(151,-42,2,6,ink);L(148,-44,153,-42,ink);
 chain([154,-53,162,-53,163,-48],ink,2);box(162,-50,4,7,1,ink);R(164,-49,1,4,cream);
 for(let i of [29,137]){
 E(i,-11,12,12,ink);
 }
 // Restore the wheels below the body line.
 wheel(29,-10-bounce);wheel(137,-10-bounce);
 R(1,-15,14,4,ink);R(2,-14,12,1,cream);R(150,-15,14,4,ink);R(151,-14,11,1,white);
 for(let j=0;j<4;j++)R(5,-29+j*2,9,1,'#952b40');
 R(2,-24,3,5,'#f73c27');R(2,-23,2,2,cream);
 box(154,-24,8,6,2,ink);R(156,-23,5,4,gold);R(158,-23,3,3,white);glow(160,-22,9,8,cream,.10);
 box(46,-30,29,10,2,ink);text('404',52,-29,cream);
 for(let j=0;j<4;j++){R(78+j*5,-28,3,2,'#ffcc7c');R(78+j*5,-25,3,1,'#ffcc7c')}
 R(105,-30,4,5,cream);R(106,-29,2,2,'#48a6bb');
 gull(64,-76,1,false);
 if(honk>0){for(let i=0;i<3;i++)L(168,-46+i*3,174,-50+i*7,cream,2)}
 })
 },s)
}

function title(){
 const art={
 B:['1111110','1111111','1100011','1100011','1111110','1100011','1100011','1111111','1111110'],
 U:['1100011','1100011','1100011','1100011','1100011','1100011','1100011','1111111','0111110'],
 S:['0111111','1111111','1100000','1100000','0111110','0000011','0000011','1111111','1111110'],
 0:['0111110','1111111','1100011','1100011','1101011','1100011','1100011','1111111','0111110'],
 4:['0001110','0011110','0110110','1100110','1100110','1111111','1111111','0000110','0000110']};
 function layer(dx,dy,outline,col){
 let x=43;
 for(let ch of 'BUS404'){
 let isNum=x>126;
 art[ch].forEach((row,i)=>[...row].forEach((v,k)=>{
 if(v==='1'){
 let color=col||(isNum?['#fff9b8','#ffed82','#ffda4b','#ffca3d','#ffbf30','#ffb332','#ffad31','#ff9930','#ff8a2e'][i]:['#ffffff','#ffffff','#fffde8','#fffce7','#fff6d2','#ffefc2','#ffe8b1','#ffdf9a','#ffd384'][i]);
 let u=x+dx+4*k+Math.floor((9-i)*.56),y=27+4*i+dy;
 R(u-outline,y-outline,5+outline*2,4+outline*2,color)
 }
 }));x+=33+(ch==='S'?8:0)
 }
 }
 layer(1,6,3,ink);layer(0,0,3,ink);layer(0,4,0,'#a64948');layer(0,2,0,'#cc5135');layer(0,0,0);
 for(let i=0;i<3;i++){R(25+i*4,39+i*5,18-i*4,3,ink);R(26+i*4,39+i*5,16-i*4,1,gold)}
 box(54,73,180,16,3,ink);R(57,74,174,1,'#595079');text('BELLWETHER BAY',71,78,cream);text('NIGHT LINE',166,78,gold);spark(161,81,1,coral);R(59,80,7,2,coral);R(227,80,3,2,coral);
 spark(240,26,4);spark(83,24,2);spark(40,64,3);spark(247,58,2,gold)
}
function moon(x,y,r,cols=[cream,'#ffe897'],spots=false){
 glow(x,y,r*1.85,r*1.85,cols[1],.09,6);
 for(let k=-r;k<=r;k++){let a=round(Math.sqrt(r*r-k*k));R(x-a,y+k,a*2+1,1,mix(cols[0],cols[1],(k+r)/(r*2)))}
 if(spots){for(let [u,v,z] of [[-.5,.2,.17],[-.35,.49,.08],[.25,-.6,.15],[.59,.18,.2],[.39,.45,.06],[-.23,-.49,.07]]){c.globalAlpha=.4;E(x+u*r,y+v*r,z*r,z*r,cols[1]);c.globalAlpha=1}}
}
function roadside(y){
 for(let u=-8;u<500;u+=37){R(u,y-21,4,24,ink);R(u,y-21,4,2,'#fb9579');R(u,y-19,1,17,'#a86167');R(u,y-14,4,3,'#c04d52')}
 R(0,y-18,W,4,dark);R(0,y-18,W,1,'#ffc586');R(0,y-15,W,1,'#61415c');
 R(0,y,W,36,'#464062');R(0,y-2,W,4,'#c27b73');R(0,y-2,W,1,'#ffb977');
 for(let i=0;i<110;i++)R(rand(W),y+rand(27),rand(12),1,i%2?'#724862':'#322d51');
 for(let i=-30;i<500;i+=69)R(i,y+13,38,2,'#efa173');
 R(0,y+23,W,22,ink);R(0,y+22,W,2,'#a65962');
 for(let i=0;i<60;i++)R(rand(W),y+24,rand(12),1,'#553c59')
}
function grass(x,y,w,h,col=ink){
 for(let i=0;i<w;i++){
 let u=x+rand(w),k=y-rand(h);L(u,y,u+rand(11)-5,k,col,1+rand(2));
 if(i%11===0){R(u,k,3,2,rand(2)?coral:gold);dot(u+1,k-1,cream)}
 }
}
function stopSign(x,y){
 R(x-2,y-58,5,58,ink);R(x-1,y-59,2,57,'#ad8991');
 box(x-15,y-72,31,29,4,ink);box(x-13,y-70,27,25,3,cream);R(x-11,y-59,23,12,'#293350');
 text('404',x-8,y-57,gold);
 box(x-7,y-68,15,7,1,'#c94542');R(x-6,y-67,12,3,cream);R(x-5,y-62,3,2,ink);R(x+3,y-62,3,2,ink);
 R(x-8,y-41,17,18,ink);R(x-7,y-40,15,16,'#ffe8b9');R(x-6,y-39,13,3,'#ec5a41');
 for(let i=0;i<4;i++){R(x-5,y-34+i*2,7+rand(6),1,'#a47075')}
}
function sunset(){
 grad(0,132,['#473e92','#9962ab','#ee829b','#ffae79','#ffe892']);stars(80,0,43);
 const blush=['#ffd08a','#ff9c76','#eb7584','#ac5686'];
 cloud(274,33,38,8,['#fc9e8c','#d86a91']);cloud(374,50,154,42,blush);cloud(419,78,70,23,blush);
 cloud(-28,77,122,22,blush);cloud(143,102,111,12,blush);
 moon(311,96,34,['#ffffe0','#ffd47d']);
 for(let i=0;i<20;i++)R(rand(W),77+rand(45),rand(55)+3,1,['#ffe0a2','#ffa582','#fff0ad'][i%3]);
 cloud(325,99,66,7,['#ffd17f','#ff9780']);cloud(225,115,72,6,['#ffd892','#ff9678']);
 hills(128,8,'#ce7587',3);hills(130,5,'#8e5a89',1);
 ocean(129,['#ffbd91','#e17888','#92568a','#332961'],311,'#ffe891');
 // Far harbor and marina.
 town(-4,138,178,['#79547f','#824675','#4c3a69']);
 R(0,136,188,6,'#503666');P([0,105,65,136,167,143,169,149,0,178],'#433662');
 for(let i=0;i<5;i++){let x=168+rand(69),y=133+rand(16);R(x,y,10,2,plum);R(x+4,y-10,1,11,ink);P([x+3,y-9,x+3,y-1,x-1,y-1],cream)}
 P([348,145,355,134,368,129,374,119,389,118,402,110,425,114,453,105,480,112,480,146],'#413261');
 P([349,141,358,132,372,130,380,119,408,113,383,128,379,137],'#92506b');
 town(422,119,54,['#a35763','#67416c','#402c59']);house(394,119,23,10,'#f4af79','#773855');tower(410,115,1.08,true,false);
 for(let i=0;i<49;i++)R(359+rand(125),145+rand(8),rand(16),1,'#75406e');
 for(let i=0;i<6;i++)bird(256+i*7+sin(t*.6+i)*4,77+sin(i)*6-i*2,i%3+1,dark,i);
 roadside(178);
 // Telegraph poles and suspended wires.
 for(let x of [12,459]){
 R(x,32,5,146,ink);R(x+3,34,1,133,'#6f3a5b');R(x-8,43,22,3,ink);
 for(let i=0;i<3;i++)R(x-6+i*9,39,2,6,ink)
 }
 for(let i=0;i<2;i++)for(let u=0;u<110;u++)R(391+u,41+i*7-((u-69)**2)*.012+(u-69)*.45,1,2,ink);
 chain([14,35,34,16,71,-1],ink);chain([5,41,23,17,40,-2],ink);
 stopSign(49,180);E(159,188,102,4,'#231d3d');bus(79,188,1.12);
 grass(0,215,97,16);grass(380,215,102,16);grass(453,215,35,44);grass(0,215,29,32);
 title()
}
function badge(a,b,col=gold){
 let w=Math.max(a.length*12+16,b.length*6+18);
 box(12,12,w,39,3,ink);box(14,14,w-4,35,2,col);R(15,35,w-6,13,ink);
 text(a,21,18,ink,2,1);text(b,21,38,cream)
}
function fish(x,y,s,col,dir=1){
 at(x,y,()=>{
 c.scale(dir,1);
 P([-4,0,-10,-4,-10,4],col);E(0,0,6,3,col);R(2,-2,2,2,ink);R(-1,-1,1,3,cream);R(-4,0,1,2,cream)
 },s)
}
function bubble(x,y,r){
 c.save();c.globalAlpha=.5;E(x,y,r,r,'#86fff0');E(x,y,r-1,r-1,'#487fc1');c.restore();R(x-r*.55,y-r*.55,r,1,white)
}
function weeds(y,pal){
 for(let i=0;i<86;i++){
 let x=rand(484),h=rand(27),col=pal[i%pal.length];
 for(let k=0;k<h;k++){
 let u=x+4*sin(k*.24+t*.8+i);
 R(u,y-k,2,5,col);if(k%4===0)E(u+3*cos(k),y-k,3,1,col)
 }
 }
}
function jelly(x,y,s,col){
 at(x,y,()=>{
 glow(0,-6,38,38,col,.08);
 for(let i=0;i<8;i++){let h=32+8*sin(i*3);for(let k=0;k<h;k++){R(-17+i*5+sin(k*.35+i+t*2)*(1+k*.11),k,2,2,i%2?col:'#ebecfc')}}
 E(0,-5,21,17,col);R(-23,-4,47,5,col);E(-4,-9,16,11,'#ffd9ea');E(-2,-6,16,11,col);
 for(let i=0;i<6;i++)E(-19+i*7.5,0,4,4,col);
 for(let i of [-7,6]){R(i,-7,3,5,ink);dot(i,-7,white)}
 R(-2,-2,4,1,ink);spark(-11,-15,2)
 },s)
}
function deep(){
 grad(0,H,['#52e9e2','#217fba','#2256a0','#1b285f','#0a1735']);
 for(let i=0;i<14;i++){let x=rand(610);c.globalAlpha=.065;P([x,0,x+rand(60),0,x-106,163,x-146,163],cyan);c.globalAlpha=1}
 for(let i=0;i<128;i++){R(rand(W)+sin(t+i)*4,rand(19),rand(36),1,i%2?cyan:'#45c4ce')}
 for(let i=0;i<34;i++)fish(485-((i*37+t*8)%510),26+rand(92)+sin(t+i)*4,.65,'#14528d',-1);
 hills(161,20,'#153e79');town(1,164,470,['#204480','#243971','#14295b'],1.4);
 hills(187,21,'#122453');weeds(189,['#166580','#19446c','#27a29a']);
 jelly(361,75+sin(t*1.3)*5,1.95,'#f489bd');jelly(252,60+sin(t+.8)*5,.72,'#e5a4ec');jelly(442,38+sin(t+3)*5,.61,'#ffa6ca');
 E(151,187,94,5,'#151f4b');bus(56,171+sin(t*1.2)*4,1.07);
 for(let i=0;i<42;i++){let x=rand(W),y=194-((i*61+t*12)%184);bubble(x+sin(i+t*2)*4,y,1+rand(3))}
 for(let i=0;i<6;i++)fish(238+i*14+sin(t+i)*6,131+rand(28)+sin(t*2+i)*4,.9, i%2?gold:coral);
 weeds(214,['#113456','#0e1939',ink]);E(243,220,320,19,ink);
 badge('ERROR 404','ROAD NOT FOUND',cyan)
}
function night(k=0){
 const skies=[
 ['#262354','#5a4489','#d77dac','#ffaf92'],['#151947','#524898','#a553a0','#ff8375'],
 ['#131439','#31307c','#8f59ba','#e286bb'],['#10143d','#173479','#2164a1','#79d4d8']];
 grad(0,139,skies[k]);stars(140);cloud(38,88,102,8,['#9572b6','#7454a2']);cloud(299,110,152,11,['#9074b5','#6750a4']);
 hills(135,9,'#47417b');hills(139,7,'#322e63',1);
 ocean(139,['#9896cb','#4b4b96','#222452','#111436'],364,'#ffbba0');
 town(0,151,156,['#493b78','#3f356d','#232049']);R(0,151,155,4,ink);
 for(let i=0;i<69;i++)R(rand(153),155+rand(10),rand(7),1,i%4?'#3e2e61':'#f98f87')
}
function pier(y=181){
 for(let i=0;i<480;i+=24){R(i,y-9,6,68,ink);R(i+3,y-7,1,24,'#534063');R(i-1,y-10,8,2,'#9b6681')}
 R(0,y,W,17,'#654566');R(0,y,W,2,'#d08781');R(0,y+12,W,5,ink);
 for(let i=0;i<482;i+=16){L(i,y+1,i-4,y+11,dark);R(i,y+4,rand(11),1,'#9e6d80')}
}
function spiral(x,y,r,col,inner){
 E(x,y,r,r,ink);E(x,y,r-3,r-3,col);
 for(let i=0;i<=310;i++){let a=i/25,h=r*.90*i/310;R(x+cos(a)*h-1,y+sin(a)*h-1,3,3,inner)}
}
function phone(){
 night();pier();
 // An ammonite runs the exchange.
 at(333,113+sin(t)*2,()=>{
 box(-84,43,175,20,8,ink);box(-81,46,169,14,7,'#fe825e');
 E(56,29,25,29,ink);E(56,28,22,27,'#fe825e');
 for(let x of [45,68]){R(x-3,-8,7,32,ink);R(x-1,-9,3,32,'#ff8269');E(x,-11,11,11,ink);E(x,-11,9,9,cream);E(x-3,-10,5,5,ink);dot(x-4,-12,white)}
 chain([49,25,53,29,58,29,62,25],ink,2);
 spiral(-23,-1,59,'#ff9379','#bd465e');spiral(-23,-1,37,'#ffc881','#e9665a');
 E(-23,0,27,27,ink);E(-23,0,25,25,'#843b6c');E(-23,0,15,15,cream);text('404',-31,-3,ink);
 for(let i=0;i<10;i++){let a=i*.59;E(-23+cos(a)*20,sin(a)*20,4,4,ink);E(-23+cos(a)*20,sin(a)*20,2,2,gold)}
 for(let i=0;i<35;i++)E(-89+sin(i*.9)*4,-55+i*3,4,3,ink);
 at(-23,-61+sin(t*12)*2,()=>{
 box(-53,-12,106,18,8,ink);box(-48,-9,96,10,5,'#3bc9bf');R(-35,-9,67,2,cyan);
 for(let x of [-55,27]){box(x,-9,29,24,7,ink);box(x+3,-6,23,18,5,'#38aaa6');R(x+5,-6,18,3,cyan);R(x+7,6,16,2,ink)}
 })
 });
 for(let i=0;i<3;i++){let x=242+83*i;L(x-5,25-i%2*4,x-10,18-i%2*6,gold,2)}
 bus(36,188,.91);gull(210,179,1.2);
 badge('SHELL PHONE','BAY AREA CODE 404','#ffb494')
}
function disk(x,y,r){
 E(x,y,r+1,r+1,ink);E(x,y,r,r,'#a3b8f5');
 for(let i=0;i<6;i++){let a=i*Math.PI/3+t*.55;P([x,y,x+cos(a)*r,y+sin(a)*r,x+cos(a+.49)*r,y+sin(a+.49)*r],[cream,'#b4fedf','#fffad5','#e7c1eb',cyan,'#ffd8b9'][i])}
 E(x,y,r*.33,r*.33,'#f1e6fa');E(x,y,r*.18,r*.18,ink)
}
function washer(x,y,s){
 at(x,y,()=>{
 box(0,0,120,143,6,ink);box(3,3,114,135,4,'#65beb8');R(6,5,106,124,'#a9efe0');R(7,6,105,3,white);
 box(9,11,102,23,2,ink);R(11,13,98,19,'#466383');
 E(22,22,8,8,ink);E(22,22,6,6,cream);R(22,16,1,6,ink);R(34,17,38,11,ink);text('RINSE',38,19,cyan);
 for(let i=0;i<3;i++){R(77+i*10,19,7,7,ink);R(78+i*10,20,5,5,i===round(t*2)%3?gold:coral)}
 E(59,82,46,46,ink);E(59,82,44,44,white);E(59,82,41,41,'#6c8dae');E(59,82,37,37,ink);E(59,82,34,34,'#23619c');
 for(let i=0;i<13;i++){let a=i*.483+t*1.4;E(59+cos(a)*24,82+sin(a)*24,8,8,['#58ded1','#e1e9fa','#60b6de'][i%3])}
 for(let i=0;i<3;i++){let a=i*2.09+t*1.4;let u=59+cos(a)*18,v=82+sin(a)*18;box(u-4,v-8,10,15,3,[gold,coral,'#f187d7'][i]);E(u+4,v+5,6,4,[gold,coral,'#f187d7'][i])}
 R(95,75,10,15,ink);R(97,77,5,10,cream);spark(32,56,4)
 },s)
}
function laundry(){
 night(1);pier(180);
 washer(351,76,.73);washer(178,90,.63);washer(233,33,1.02);
 for(let i=0;i<460;i++){let y=15+sin(i*.009)*22;dot(i,y,ink);dot(i,y+1,ink)}
 for(let i=0;i<6;i++){let x=147+i*53,y=15+sin(x*.009)*22;
 let col=[gold,'#f27696',cream,cyan,'#e586c8',coral][i];R(x,y,14,22,col);R(x,y+13,14,3,white);box(x-5,y+18,19,8,3,col);R(x+6,y-3,3,6,'#9a515c')}
 bus(21,189,.94);for(let i=0;i<60;i++)bubble(164+rand(263),185-((i*29+12*t)%142),2+rand(4));
 badge('SPIN CITY','WASH   DRY   REPEAT',cyan)
}
function whale(x,y,s,song=true,bright=false){
 at(x,y,()=>{
 const blue=bright?'#428bbb':'#4856ae', hi=bright?'#6acbdf':'#8c8ed7';
 P([56,-5,90,0,115,-20,113,-32,102,-51,124,-46,135,-34,141,-51,164,-59,153,-34,135,-25,127,7,107,30,65,48,31,50],ink);
 P([56,-2,94,4,119,-19,116,-32,108,-46,122,-42,136,-27,144,-47,159,-54,150,-36,131,-26,123,6,104,27,66,45,33,47],blue);
 E(-11,1,98,57,ink);E(-11,0,96,55,blue);
 P([-105,12,-70,18,-22,27,65,28,115,11,106,29,66,46,21,56,-31,56,-74,44,-98,30],ink);
 P([-103,15,-69,21,-24,30,56,31,108,18,103,27,65,43,21,53,-30,53,-73,41,-96,28],'#ffe2b7');
 for(let i=0;i<11;i++){let a=-87+i*14;let d=Math.min(50,34+i*4,50-(i-8)*3);chain([a,22+Math.min(i,6),a+6,30+Math.min(i,5),a+20,d],'#bd8096')}
 P([11,21,26,31,59,61,73,64,87,58,44,15],ink);P([14,19,31,32,62,59,72,61,81,57,40,13],blue);
 E(-65,3,9,9,ink);E(-66,2,5,5,'#121531');E(-68,0,3,3,white);R(-75,12,14,3,'#ec8fa4');
 chain([-93,-20,-73,-36,-46,-46,-8,-51,14,-49],hi,3);
 for(let i=0;i<47;i++){let u=rand(130)-72,v=rand(35)-28;R(u,v,1+rand(3),1+rand(2),hi)}
 if(song){disk(-4,-4,27);spark(-24,-24,4);for(let i=0;i<3;i++){let u=-93+i*16,v=-51-i%2*14+sin(t*2+i)*3;E(u,v,4,3,gold);R(u+2,v-12,2,13,gold);R(u+3,v-12,5,2,gold)}}
 },s)
}
function booth(){
 night(2);pier();
 for(let side of [0,1])at(side?475:4,0,()=>{for(let i=0;i<4;i++){let x=(side?-1:1)*i*13;R(x,0,14,163,'#7e305d');R(x+1,0,5,162,'#ae3961');R(x+6,0,4,157,'#e0546e');E(x+6,161,7,5,'#8e315e')}});
 // A four-frame instant strip. The last exposure is the missing disc.
 at(195,17+sin(t*1.4)*2,()=>{
 box(-4,-4,231,161,4,ink);R(0,0,223,153,cream);
 for(let i=0;i<4;i++){
 let x=6+(i%2)*107,y=6+Math.floor(i/2)*71;
 R(x,y,103,67,ink);grad(y+2,63,['#584695','#f79eb0','#549ace'],x+2,99);
 c.save();c.beginPath();c.rect(x+2,y+2,99,63);c.clip();
 for(let j=0;j<20;j++)dot(x+rand(99),y+rand(50),white);
 if(i===0){R(x+5,y+48,92,16,'#4676ae');disk(x+51,y+27,20);spark(x+35,y+9,3)}
 if(i===1){disk(x+23,y+34,14);whale(x+96,y+40,.56,false)}
 if(i===2){whale(x+82,y+42,.68,false);disk(x+11,y+44,9)}
 if(i===3){whale(x+43,y+34,.42,true,true)}
 c.restore();R(x+2,y+2,10,11,ink);text(String(i+1),x+4,y+4,cream)
 }
 R(83,-5,56,9,'#e8c793');spark(220,0,4)
 });
 bus(18,190,.93);badge('BLINK!','4 PICS FOR A BUCK','#ff8eb9')
}
function choir(){
 night(3);stars(62);
 for(let i=0;i<12;i++){
 let x=213+i*22;E(x,161+sin(t*1.4+i)*4,12,8,'#232a64');R(x-5,158+sin(t*1.4+i)*4,2,2,white)
 }
 whale(289,80+sin(t*1.2)*5,1.14,true,true);pier(192);bus(26,202,.86);
 badge('WHALE CHOIR','NOW PLAYING   LOW C','#a6ecff')
}
function beacon(){
 night(2);stars(74);moon(180,67,27,['#fffef2','#ffa9ad'],true);
 P([169,210,212,182,242,171,264,151,280,161,335,129,371,143,391,157,442,168,470,216],ink);
 P([204,202,256,166,248,184,275,166,266,205],'#423572');
 tower(339,158,2.1,true);house(288,165,36,19,'#f5a485','#682956');house(358,166,40,21,'#a45c84','#4a235a');
 disk(341,111,16);spark(329,100,3);
 whale(176,143+sin(t)*3,.47,false);pier(195);bus(35,203,.58);
 badge('LAST LIGHT','ONE COPY REMAINS','#ffd16b')
}

function starShape(x,y,r,col){
 let a=[];for(let i=0;i<10;i++){let u=i*Math.PI/5-Math.PI/2,d=i%2?r*.48:r;a.push(x+cos(u)*d,y+sin(u)*d)}P(a,col)
}
function radio(){
 grad(0,142,['#434190','#c35fa2','#ffa376']);stars(125);ocean(135,['#fe8c96','#96509c','#302361'],310);
 let x=301,y=89+sin(t*2)*4;
 glow(x,y,98,96,gold,.12);
 E(x,y,68,64,ink);E(x,y,64,59,'#5d569b');E(x,y,60,55,'#ef829d');E(x,y,55,50,'#302c61');E(x,y+7,53,50,'#ffb14d');E(x,y+10,47,45,'#ffe87e');
 for(let i of [-1,1]){
 let u=x+i*59;box(u-14,y-13,28,47,8,ink);box(u-10,y-9,20,39,6,'#6be7dc');R(u-4,y-8,8,38,'#407fa7');
 box(x+i*21-20,y-8,41,20,5,ink);L(x+i*21-8,y+5,x+i*21+1,y-6,'#6775ac',3);R(x+i*21+6,y-5,6,2,cream);
 }
 E(x,y+24,6,5,ink);
 for(let i=0;i<26;i++){let v=7+sin(t*3+i*.7)*9+cos(t*6+i)*7+12;R(164+i*11,184-v,8,v,'#77f1db');R(164+i*11,181-v,8,2,gold)}
 pier(193);bus(24,201,.79);badge('KELP FM','88.8   PIRATE RADIO','#84edd4')
}
function mail(x,y,s){
 at(x,y,()=>{
 box(-16,-11,32,23,2,ink);R(-14,-9,28,19,cream);L(-14,8,0,-2,'#b67781');L(13,8,0,-2,'#b67781');chain([-14,-9,0,3,13,-9],ink,2);E(0,3,3,3,coral)
 },s)
}
function post(){
 night(0);pier();
 at(310,101,()=>{
 R(-7,1,16,82,ink);R(-3,0,6,82,'#a87171');box(-74,-57,136,100,14,ink);box(-71,-54,130,94,12,'#ba354e');
 box(-40,-53,99,87,10,'#ef634f');box(-33,-45,86,74,7,'#ff9676');
 R(-25,-15,70,21,ink);text('POST',-12,-39,ink,2);R(10,12,25,7,'#ba354e');
 R(-68,-54,5,69,ink);R(-68,-70,38,19,coral);R(-68,-70,5,85,cream);
 mail(12,6,1.3);
 });
 for(let i=0;i<15;i++){let x=120+((i*99+t*28)%363);mail(x,35+sin(x*.024+i)*54+rand(63),.4+rand(8)*.1)}
 bus(27,190,.96);badge('POSTCARD CLUB','YOUR WISH IS HERE','#ffbc90')
}
function tv(){
 night(1);pier();
 at(321,97,()=>{
 chain([-34,-91,1,-57,27,-93],ink,3);E(-34,-91,4,4,cream);E(27,-93,4,4,cream);
 box(-102,-68,205,151,12,ink);box(-99,-65,199,144,10,'#b8695d');box(-95,-61,191,134,9,'#ffca91');
 box(-89,-56,152,123,12,ink);box(-83,-50,140,111,10,'#494372');
 for(let i=0;i<7;i++)R(-82+i*20,-47,19,101,[cream,gold,cyan,'#77c486','#ca78b6',coral,'#5356ae'][i]);
 gull(-15,8,5.25,true);
 for(let i=0;i<2;i++){E(79,-32+i*31,12,12,ink);E(79,-32+i*31,9,9,'#a46b71');L(73,-27+i*31,84,-37+i*31,cream,2)}
 for(let i=0;i<11;i++)R(69,22+i*4,20,2,ink);
 c.globalAlpha=.38;for(let i=0;i<33;i++)R(-82,-47+i*3,139,1,ink);c.globalAlpha=1;
 R(-82,round(t*19)%88-44,140,2,cream)
 });
 bus(32,191,.92);badge('GULL TV','LIVE FROM THE ROOF','#ef9fc7')
}
function aurora(y,mode){
 const colors=mode==='sea'?['#88faff','#429ecd','#6c84ed']:['#72e9d8','#82c4ff','#de8bfc'];
 for(let x=0;x<W;x+=2){
 let top=y+sin(x*.021+t*.64)*18+cos(x*.031+t*.3)*9;
 for(let k=0;k<8;k++){c.globalAlpha=(8-k)*.022;R(x,top-k*7,2,9,colors[Math.floor((x+120)/110)%3])}
 }c.globalAlpha=1
}
function village(x,y,s=1){
 at(x,y,()=>{
 E(0,0,99,10,ink);E(0,-2,89,6,'#517885');
 town(-81,-6,148,['#a05f8c','#834d73','#322558'],1.32);
 for(let i=0;i<8;i++){let u=-64+i*16;house(u,-3,15,7+rand(13),i%2?'#907dd0':'#b26f73','#402457',cream)}
 tower(36,-12,.74,true,false);R(-12,-37,1,24,ink);R(-11,-37,8,4,coral)
 },s)
}
function end(mode){
 let sea=mode==='sea',ride=mode==='bus';
 grad(0,H,sea?['#216c9c','#144175','#143569','#100e32']:ride?['#201850','#833886','#fb8a89','#ffca78']:['#0b1132','#27225d','#694399','#f27d9d']);
 aurora(54,mode);stars(395,0,198);
 if(!sea)ocean(170,['#f9a2c2','#845298','#312963','#101634'],267,'#ffdeb6');
 if(ride){
 moon(255,97,64,['#fffed4','#ffae75'],true);
 for(let i=0;i<4;i++){let x=i*149-40,y=150+sin(i)*10;cloud(x,y,138,20,['#ffdbb0','#fa908f','#ca6495','#764487'])}
 let a=sin(t)*3;
 at(144,157+a,()=>{
 village(95,-73,.91);bus(0,0,1.11);
 for(let i=0;i<3;i++){R(-17-19*i,-21-i*10,12+18*i,2,cream);spark(-20-i*26,-21-i*10,2)}
 });gull(385,61+sin(t*2)*3,1.7);gull(420,40+sin(t*2.5)*3,1);
 }else if(sea){
 for(let i=0;i<15;i++){let u=rand(500);c.globalAlpha=.052;P([u,0,u+38,0,u-65,168,u-133,163],cyan);c.globalAlpha=1}
 for(let i=0;i<8;i++)R(0,i*3,480,1,'#52dce7');
 glow(264,108,129,122,cyan,.07);
 let a=sin(t*.86)*4;
 E(264,105+a,89,84,'#69dfdc');E(264,105+a,87,82,'#b6fff1');E(264,105+a,85,80,'#205080');E(264,105+a,82,78,'#267197');
 moon(263,93+a,52,['#fffbc8','#ff997e'],true);village(264,120+a,.83);spark(201,51+a,5);
 whale(254,158+a,.42,false,true);
 for(let i=0;i<38;i++){let x=rand(480),y=202-((i*37+t*12)%184);if(Math.abs(x-264)>80)bubble(x+sin(i+t*2)*4,y,1+rand(3))}
 weeds(215,['#113456','#162453',ink]);bus(30,184+sin(t)*4,.65);
 for(let i=0;i<9;i++)fish(383+rand(78)+sin(t+i)*4,60+rand(61)+sin(t*2+i)*3,.8, i%2?gold:coral,-1);
 }else{
 moon(265,89,69,['#fffde5','#ffc3a0'],true);
 cloud(18,134,149,14,['#fea7ba','#995598','#623779']);cloud(341,128,175,10,['#ffb59c','#c06997','#60357e']);
 let a=sin(t*.85)*3;
 whale(251,127+a,.88,false,true);
 village(247,82+a,.83);spark(272,27+a,4);
 for(let i=0;i<4;i++)bird(374+i*9,70+sin(i)*6,2,cream,i);
 P([0,154,73,166,135,182,154,216,0,216],ink);bus(21,170,.62);
 }
 if(!sea){P([354,216,413,197,440,185,470,167,480,165,480,216],ink);tower(439,188,.84,true)}
 for(let i=0;i<tokenCount;i++){let u=100+i*24+sin(t+i)*2,v=38+sin(i+t)*4;starShape(u,v,8,gold);spark(u-1,v-1,2)}
 for(let i=0;i<24;i++){let u=(rand(W)+t*7)%W,v=rand(H);if(sin(i+t*2)>.42)spark(u,v,i%3+1,cream)}
}
function avatar(type){
 R(0,0,42,42,ink);grad(1,40,['#325b9d','#66c8cb'],1,40);
 for(let i=0;i<8;i++)R(1,23+i*2,40,1,i%2?'#4381a7':'#6abdc2');
 if(type==='gull'){
 E(19,44,20,16,ink);E(19,44,18,14,'#33519f');P([11,30,24,40,30,30],gold);
 E(20,21,13,13,ink);E(20,21,11,12,white);E(24,22,3,3,ink);dot(25,21,white);
 box(26,24,14,6,2,ink);R(28,25,10,3,gold);R(27,28,10,1,'#d66831');R(13,24,5,2,'#fdac89');
 E(17,11,15,8,ink);E(17,11,13,6,'#344e95');R(6,12,24,3,gold);box(7,15,28,4,2,ink);starShape(17,9,5,gold)
 }else if(type==='jelly'){jelly(20,22,.86,'#fc93c2')}
 else if(type==='phone'){spiral(20,22,17,'#ffaa6c','#d75163');R(12,17,4,6,ink);R(24,17,4,6,ink);R(18,26,4,2,ink)}
 else if(type==='sock'){sock(21,22,1.2)}
 else if(type==='photo'){R(6,4,31,34,cream);R(8,6,27,24,ink);whale(19,18,.095,false,true);R(13,32,18,2,coral)}
 else if(type==='whale'){whale(17,22,.15,false,true)}
 else if(type==='light'){R(1,34,40,7,ink);tower(20,36,.48,true,false)}
 else if(type==='star'){starShape(21,21,18,gold);R(16,18,2,5,ink);R(24,18,2,5,ink);R(19,24,4,2,ink)}
}
function sock(x,y,s=1){
 at(x,y,()=>{
 box(-8,-14,18,25,3,ink);box(-14,3,24,12,4,ink);R(-6,-12,14,22,'#ff7d94');box(-12,5,20,8,3,'#ff7d94');R(-6,-10,14,3,cream);R(-4,-3,2,4,ink);R(3,-3,2,4,ink);R(-1,2,3,1,ink)
 },s)
}
function icon(type){
 const x=21,y=22;
 if(type==='gull')gull(22,25,1.52,true);
 if(type==='jelly')jelly(21,19,.78,'#f489bd');
 if(type==='fish'){mail(21,21,1.15);fish(19,21,1.25,coral)}
 if(type==='radio'){box(3,10,36,26,3,ink);box(5,12,32,22,2,'#fa7971');L(13,10,30,1,ink,2);E(15,23,8,8,ink);E(15,23,5,5,'#435477');R(25,16,10,6,ink);R(26,17,8,3,cream);E(29,28,4,4,ink);E(29,28,2,2,gold)}
 if(type==='phone')spiral(x,y,17,'#ffcc7b','#c74d65');
 if(type==='coin'){E(x,y,17,17,ink);E(x,y,15,15,'#ed882c');E(x,y-2,14,14,gold);E(x,y-2,12,12,'#da652c');E(x,y-2,10,10,gold);text('1',16,13,ink,2);spark(10,9,3)}
 if(type==='wash')washer(6,3,.26);
 if(type==='sock')sock(x,y);
 if(type==='post')mail(x,y,1.14);
 if(type==='photo'){box(2,10,38,27,3,ink);R(5,12,32,22,cream);R(5,18,32,11,'#dd596d');R(9,7,10,4,ink);E(21,24,11,11,ink);E(21,24,8,8,'#3b4385');E(21,24,5,5,ink);spark(25,20,2);spark(35,7,5)}
 if(type==='book'){R(7,5,29,33,ink);R(9,7,25,29,'#53629c');R(11,7,2,29,ink);R(14,32,20,3,cream);text('04',16,12,gold,1);starShape(23,25,6,gold)}
 if(type==='whale')whale(18,22,.14,false,true);
 if(type==='mic'){L(10,37,27,18,ink,5);E(27,14,11,11,ink);E(27,14,8,8,'#afc5ec');for(let i=0;i<3;i++)R(21,11+i*3,13,1,'#5764a2');spark(9,8,3,gold)}
 if(type==='monster'){
 for(let i=0;i<4;i++)chain([10+i*7,24,9+i*7,34,5+i*7,36],ink,4);E(22,18,16,15,ink);E(22,18,14,13,'#6ac0a6');E(22,17,9,9,white);E(22,17,5,5,ink);dot(21,15,cream)
 }
 if(type==='light'){R(2,36,38,4,ink);tower(21,37,.5,true,false)}
 if(type==='tank'){L(10,37,15,17,ink,3);L(32,37,27,17,ink,3);R(7,10,29,16,ink);R(9,12,25,12,'#6cbfca');P([4,11,21,1,38,11],ink);L(12,26,29,36,ink,2);L(29,26,12,36,ink,2);R(12,14,3,8,cream)}
 if(type==='moon')moon(21,21,16,[cream,'#ffc079'],true);
 if(type==='sea')bubble(21,21,16);
 if(type==='bus')bus(2,33,.22);
 if(type==='star')starShape(21,21,19,gold)
}
const scenes={intro:sunset,deep,phone,laundry,booth,choir,beacon,radio,post,tv,moon:()=>end('moon'),sea:()=>end('sea'),bus:()=>end('bus')};
// Each optional stop changes after the rider answers its one small request.
function keepsake(name){
 const bob=sin(t*1.7)*3;
 if(name==='radio'){
  for(let i=0;i<7;i++){
   let x=185+i*41+sin(t+i)*4,y=33+cos(t*2+i)*13;
   E(x,y,4,3,ink);R(x+2,y-14,3,15,ink);R(x+2,y-14,8,4,ink);
   E(x,y,3,2,i%2?cyan:gold);R(x+3,y-13,1,14,cream);R(x+3,y-13,6,2,gold)
  }
  E(301,113+sin(t*2)*4,9,7,ink);E(301,116+sin(t*2)*4,5,3,coral)
 }else if(name==='post'){
  at(84,74+bob,()=>{
   box(-3,-3,157,60,4,ink);R(0,0,151,54,cream);
   for(let i=0;i<10;i++){R(i*15,1,8,3,i%2?coral:'#3c5aa1');R(i*15+7,50,8,3,i%2?coral:'#3c5aa1')}
   text('YOU WILL.',10,14,ink,2,1);text('AUG 28   2024',10,35,'#9b4865');
   R(123,9,22,25,'#d15467');starShape(134,22,10,gold);spark(127,12,2)
  })
 }else if(name==='tv'){
  for(let i=0;i<19;i++){
   let u=(i*67+107-((t*20)%520)+520)%520,v=(i*73+21+t*28)%180;
   L(u+1,v-1,u+11,v-11,'#ffb96a');starShape(u,v,6,gold);dot(u,v,white)
  }
 }
 glow(440,32+bob,33,31,gold,.12);
 starShape(440,32+bob,22,ink);starShape(440,32+bob,18,gold);
 R(435,29+bob,2,5,ink);R(443,29+bob,2,5,ink);R(437,35+bob,5,1,ink);
 spark(453,20+bob,3);spark(424,41+bob,2)
}
function context(canvas){c=canvas.getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,canvas.width,canvas.height)}
function draw(canvas,name,time,opts){
 context(canvas);t=time;motion=opts.motion;honk=opts.honk;tokenCount=opts.tokens;seed=19827;
 scenes[name]();
 if(opts.prize)keepsake(name);
 if(honk>0){
 let u=round(honk*12);for(let i=0;i<8;i++)bird(64+17*i+24-u*2,45+sin(i)*11+u*5,2,cream,i);
 box(83,85,57,17,3,ink);text('HONK!',94,90,gold);
 }
}
function sprite(canvas,name,role){
 context(canvas);t=0;honk=0;seed=110;motion=false;
 if(role==='avatar')avatar(name);else icon(name)
}
return {draw,sprite}
})();

'use strict';
// All the desk pieces are drawn in track coordinates so the still layer can be cached.
function stationery(c,left,top,right,bottom){
 function item(x,y,a,paint){
  c.save();c.translate(x,y);c.rotate(a);
  c.shadowColor='#522c2180';c.shadowBlur=5*scale*ratio;c.shadowOffsetY=4*scale*ratio;
  paint();c.restore();
 }
 function flat(){c.shadowColor='transparent'}
 function polygon(color,...coords){
  c.fillStyle=color;c.beginPath();for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);c.closePath();c.fill();
 }
 function line(color,w,...coords){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);c.stroke();
 }
 function pencil(color,shade){
  polygon(shade,-122,-11,94,-11,133,0,94,11,-122,11);
  flat();
  box(c,-124,-11,217,5,1,'#ffeeae');box(c,-124,-7,221,12,1,color);
  polygon('#ffdfa5',94,-11,134,0,94,11,98,6,94,1,99,-6);
  polygon('#eab578',98,6,134,0,94,11);
  polygon('#273846',122,-3.6,134,0,122,3.6,120,0);
  box(c,-136,-11,22,22,5,'#dc6360');box(c,-136,-10,20,13,4,'#ff968b');
  box(c,-117,-12,24,24,2,'#777675');box(c,-117,-10,24,17,1,'#b8c2bb');box(c,-117,-8,24,4,0,'#fff9d8');
  for(const x of [-113,-108,-100,-96])line('#626964',1,x,-11,x,11);
  for(const x of [-75,-65,-55])line('#fff2be',2,x-4,4,x+2,-6);
 }
 function clip(color){
  c.lineWidth=4.8;c.strokeStyle=color;c.lineCap='round';c.beginPath();c.moveTo(-20,0);c.lineTo(17,0);c.bezierCurveTo(29,0,29,14,17,14);c.lineTo(-16,14);c.bezierCurveTo(-36,14,-36,-8,-16,-8);c.lineTo(23,-8);c.bezierCurveTo(47,-8,47,21,23,21);c.lineTo(-12,21);c.stroke();flat();c.strokeStyle='#ffffff60';c.lineWidth=1.2;c.stroke();
 }
 function ruled(){
  box(c,-150,-97,300,194,3,'#fffae8');flat();
  for(let i=-85;i<96;i+=15)line('#a1c8ccaa',1,-150,i,150,i);
  for(let i=-139;i<150;i+=15)line('#a1c8ccaa',1,i,-97,i,97);
  line('#ec847b',1.4,-104,-97,-104,97);
  for(let i of [-65,0,65])box(c,-136,i,12,12,6,'#b77a4e');
 }
 function ruler(){
  box(c,-240,-29,480,60,5,'#b07529');flat();
  box(c,-240,-29,480,56,4,'#f9c84e');box(c,-237,-28,474,4,1,'#ffe692');
  for(let i=0;i<=100;i++){
   const x=-220+i*4.4;line('#634921',i%5===0?1.8:1,x,-28,x,i%10===0?-8:i%5===0?-12:-19);
   if(i%10===0){c.fillStyle='#634921';c.font='bold 14px monospace';c.textAlign='center';c.fillText(i/10,x,8)}
  }
 }
 function eraser(){
  box(c,-55,-22,110,44,6,'#a04953');flat();
  box(c,-55,-22,110,38,5,'#ff918b');box(c,-35,-22,63,44,1,'#21485c');box(c,-35,-22,63,37,1,'#2c98a2');
  for(let i=0;i<3;i++)polygon('#fff2ce',-29+i*10,15,-9+i*10,-22,-4+i*10,-22,-24+i*10,15);
 }
 item(1,438,-.33,ruled);
 item(965,555,-.5,ruler);
 item(53,45,.28,eraser);
 item(968,39,.63,()=>clip('#257995'));
 item(514,35,-.087,()=>pencil('#f8b522','#c87c17'));
 item(80,489,-.49,()=>clip('#ea553a'));
 item(841,501,.34,()=>clip('#3a9a8b'));
 item(221,266,-.56,()=>clip('#208e83'));
 item(751,300,.48,()=>clip('#e85440'));
 if(left<-125){
  item(-147,210,.32,ruled);item(-102,193,1.3,()=>pencil('#299e8f','#136659'));
  item(1120,305,-1.34,ruler);item(1093,88,.23,eraser);
 }
 if(top<-78){
  item(180,-112,-.17,ruled);item(720,-61,.3,()=>clip('#e84e3b'));
  item(489,603,.22,()=>pencil('#299e8f','#136659'));
 }
 if(right>1230)item(right-64,455,-1.1,()=>pencil('#de5543','#aa2e26'));
 if(bottom>712)item(765,bottom-34,-.24,ruled);
 // Small ink flourishes echo the marks on the paper.
 c.save();c.lineJoin='round';c.lineCap='round';
 function star(x,y,r,ink){
  c.strokeStyle=ink;c.lineWidth=3;c.beginPath();
  for(let i=0;i<10;i++){let a=i*Math.PI/5-1.85,d=i%2?r*.48:r;c.lineTo(x+d*Math.cos(a),y+d*Math.sin(a))}c.closePath();c.stroke();
 }
 star(276,208,15,'#87542e88');star(298,224,6,'#87542e88');star(683,342,11,'#87542e88');
 c.strokeStyle='#7547288a';c.lineWidth=3.1;c.beginPath();c.moveTo(238,320);c.bezierCurveTo(275,376,317,341,290,329);c.bezierCurveTo(265,318,265,388,345,378);c.stroke();
 line('#7547288a',3.1,332,368,346,378,335,390);
 c.restore();
}

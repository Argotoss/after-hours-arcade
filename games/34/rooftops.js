/* Painted façades, cable cars and striped canvas landing pads. */
(() => {
'use strict';
const ink='#193552', cream='#fff0c8', shade='#c17957', red='#e94535', green='#287d78';
const paint=[
 ['#e7905e','#f2ac75','#b76247','#225a65','POSTE'],
 ['#ecc178','#f7d795','#c58b56','#277d78','CAFÉ'],
 ['#de765e','#f39c78','#a55148','#324e6a','FLEURS'],
 ['#da8c56','#efb874','#b96548','#27455e','TRAM'],
 ['#7eb1a6','#a2cbb8','#507e7a','#254d6a','HOTEL'],
 ['#e89861','#f8bc74','#b96b52','#235f67','PAIN'],
 ['#db835b','#f2b776','#b96548','#27455e','TRAM'],
 ['#efa472','#f7be8c','#b96354','#256a66','BELLE'],
 ['#d8664e','#f39966','#a9453b','#1f4a61','GRAND']
];
let c;
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function round(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function dot(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function line(x,y,u,v,col,size=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=size;c.stroke()}
function poly(col,...p){c.fillStyle=col;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
function lettering(text,x,y,sz,col,flip=1){
 c.save();c.translate(x,y);c.scale(flip,1);c.textAlign='center';c.textBaseline='middle';
 c.font='900 '+sz+'px Georgia, serif';c.fillStyle=col;c.fillText(text,0,0);c.restore();
}
function foliage(x,y,scale,t){
 c.save();c.translate(x,y);c.scale(scale,scale);
 for(let i=0;i<8;i++){
  const h=10+Math.sin(i*17)*6,u=(i-3.5)*4+Math.sin(t*1.6+i*.6)*1.5;
  line(u*.65,0,u,-h,green,2);
  dot(u,-h,5+i%2,['#427958','#498b66','#2b6b5b'][i%3]);
  if(i%3!==0){dot(u-1,-h-3,3,i%2?'#f05743':'#ffb44d');dot(u,-h-4,1.1,'#ffe19a')}
 }
 poly('#a24534',-17,-2,18,-2,15,12,-14,12);box(-16,0,24,11,'#cc6344');box(-20,-2,40,4,'#f59660');c.restore();
}
function balcony(x,y,w,accent){
 box(x-5,y+5,w+10,7,accent);box(x-5,y+4,w+10,3,cream);
 for(let i=0;i<=w;i+=8){
  box(x+i,y-18,1.7,23,ink);
  if(i%16===0)dot(x+i+.7,y-19,2.1,ink);
 }
 box(x-3,y-17,w+6,3,ink);box(x-2,y-2,w+4,2,ink);
}
function windowPane(x,y,colors,style){
 const [wall,lit,dark,trim]=colors;
 box(x-3,y-5,43,69,dark);box(x-5,y-7,44,66,'#ffdea2');
 box(x-1,y-3,35,62,trim);box(x+2,y,29,55,'#1d415a');
 poly('#41657a',x+2,y,x+30,y,x+30,y+14,x+2,y+36);
 box(x+15,y,2,54,'#edc491');box(x+2,y+16,29,2,'#edc491');
 box(x+3,y+1,3,13,'#85a9af');box(x+18,y+18,2,12,'#71919b');
 if(style){
  for(const off of [-17,35]){
   box(x+off,y-3,14,61,trim);
   for(let j=0;j<12;j++)box(x+off+2,y+j*4.6,10,1.5,'#fff0c83b');
  }
 }else{
  poly('#d98058',x+3,y+20,x+15,y+20,x+7,y+44,x+9,y+54,x+3,y+54);
  poly('#bb634c',x+29,y+20,x+18,y+20,x+26,y+43,x+23,y+54,x+29,y+54);
 }
 box(x-7,y+57,48,7,dark);box(x-9,y+54,51,5,cream);
}
function building(s,H,t,side){
 // Local positive x points into the block, away from the street.
 const w=s.w,palette=paint[s.i], [wall,lit,dark,trim,label]=palette;
 const end=248+(s.i%3)*22, top=-w*.32, h=H+50;
 const z=76+(s.i%3)*9;
 c.save();c.scale(side,1);
 box(top,8,end-top,h,wall);box(top+12,8,end-top-18,h,lit);
 box(top,0,15,h,dark);box(top+15,0,4,h,'#ffdda0');
 poly('#8d4a4540',top,13,end,13,end,48,top+28,48,top,29);
 for(let y=53;y<h;y+=120){
  box(top,y+91,end-top,5,dark);box(top-4,y+86,end-top+6,6,'#ffe1aa');
  for(let i=0;i<3;i++){
   const x=top+36+i*94;
   windowPane(x,y+15,palette,(i+Math.round(y/120)+s.i)%3);
   if((i+s.i+Math.floor(y/120))%3===0)foliage(x+17,y+61,.78,t);
   if(i!==1||s.i%2)balcony(x-14,y+71,64,dark);
  }
  for(let j=0;j<4;j++)box(top+1,y+j*22,13,2,wall);
 }
 // Rooftop workshop, chimney pots and a little cooling shade.
 box(z,-56,end-z,65,lit);box(z,-56,12,65,dark);
 box(z+38,-113,23,54,dark);box(z+43,-113,18,54,wall);box(z+34,-116,31,9,'#a64238');
 box(z+35,-115,30,3,'#f5ae78');
 box(z+84,-101,14,42,dark);box(z+81,-105,20,6,'#aa4338');
 poly('#ab483c',z-13,-53,z+11,-86,end-13,-86,end+12,-53);
 for(let j=0;j<3;j++){
  const a=z+5-j*7,b=end-6+j*7;
  box(a,-85+j*10,b-a,7,['#e4774a','#d55b40','#d05a3c'][j]);
  for(let i=a;i<b-2;i+=14)box(i,-85+j*10,3,8,'#f19762');
 }
 box(z-15,-57,end-z+29,6,'#803b39');box(z-14,-57,end-z+27,2,'#f19563');
 box(z,-51,end-z,9,'#8b4e444d');
 for(let i=0;i<2;i++){
  const x=z+20+i*74;
  box(x-3,-41,40,51,cream);box(x,-38,33,48,trim);
  box(x+4,-34,24,44,'#1f4058');box(x+15,-34,2,44,cream);
  box(x+4,-20,24,2,cream);
 }
 box(top-4,3,end-top+10,13,dark);box(top-5,0,end-top+12,6,cream);
 box(z-5,8,7,h,'#73393044');box(z-7,8,5,h,trim);box(z-6,9,1.6,h,'#e1edd09c');
 for(let j=42;j<h;j+=111)box(z-9,j,9,4,ink);
 // Enamel shop sign.
 round(-w*.26,25,w*.6,26,4,dark);round(-w*.26,22,w*.6,26,4,cream);round(-w*.26+2,24,w*.6-4,22,3,trim);
 lettering(label,w*.04,36,Math.min(14,(w*.6-10)/(label.length*.8)),cream,side);
 foliage(z-21,-4,.95,t);foliage(end-22,-4,1.15,t);
 if(s.i===0||s.i===8){
  box(z+17,-138,3,54,ink);line(z+2,-123,z+35,-130,ink,2.5);
  line(z+10,-127,z+5,-138,ink,1.7);line(z+23,-130,z+18,-141,ink,1.7);
 }
 c.restore();
}
function tram(s,t,W,x){
 const w=s.w;
 // Cable, grip and angular suspension, held clear of the landing pad.
 const cy=-101;
 box(-W-x,cy,2*W,3,'#28435a');box(-W-x,cy+6,2*W,1.5,'#34566a');
 line(-w*.38,0,0,cy+3,ink,4);line(w*.38,0,0,cy+3,ink,4);
 round(-21,cy-5,42,16,6,ink);for(let i=-1;i<=1;i+=2){dot(i*12,cy+2,6,'#6e868a');dot(i*12,cy+2,2,ink)}
 c.save();c.translate(0,4);c.rotate(Math.sin(t*1.35+s.i)*.025);
 round(-w*.48,0,w*.96,81,15,ink);round(-w*.48+3,3,w*.96-6,73,13,'#e77531');
 round(-w*.47,5,w*.94,60,8,'#ffc252');
 for(let i=0;i<4;i++){
  let a=-w*.41+i*w*.211;
  round(a-2,15,w*.18+4,36,5,cream);round(a,17,w*.18,32,4,ink);
  poly('#438592',a+1,20,a+w*.18-2,20,a+w*.18-2,29,a+1,43);
  line(a+4,31,a+13,21,'#b4d7cf',1.8);
 }
 box(-w*.46,54,w*.92,3,cream);box(-w*.46,58,w*.92,4,'#ce5034');
 dot(0,62,13,ink);dot(0,62,10,cream);lettering(String(s.i),0,63,15,ink);
 for(let i=-1;i<=1;i+=2){dot(i*w*.34,65,6,ink);dot(i*w*.34,65,4,'#fff6b8')}
 round(-w*.37,78,w*.74,7,3,ink);c.restore();
}
function awning(w,h,target){
 const n=9, a=w/n;
 const b=h*.86;
 // Strips are joined at the impact point so the whole awning flexes.
 line(-w*.47,2,-w*.31,33,ink,3);line(w*.47,2,w*.31,33,ink,3);
 for(let i=0;i<n;i++){
  let l=-w*.5+a*i,r=l+a+.6;
  let y=b*Math.sin(Math.PI*i/n),v=b*Math.sin(Math.PI*(i+1)/n);
  let dark=i%2?'#e1ba86':'#b0372c',light=i%2?'#fff5d5':target?'#f54d36':'#e44535';
  let x=l*1.09,u=r*1.09;
  poly(light,l,y,r,v,u,12+v,x,12+y);
  line(l,y,r,v,i%2?'#fffce7':'#ff8b67',2);
  c.fillStyle=dark;c.beginPath();c.moveTo(x,12+y);c.lineTo(u,12+v);c.lineTo(u,16+v);
  c.quadraticCurveTo((x+u)/2,26+(y+v)/2,x,16+y);c.closePath();c.fill();
  line(x,12+y,u,12+v,'#fff2dc66',1);
 }
}
function flag(s,side,t,hit){
 c.save();c.translate(side*s.w*.37,0);
 box(-4,-79,8,80,'#773d36');box(-3,-79,3,78,'#ffd176');
 dot(0,-80,6,'#a85e3a');dot(0,-81,5,'#ffbc46');dot(-1,-83,2,'#fff5bb');
 c.scale(-side,1);
 const wave=Math.sin(t*4+s.i)*3;
 c.beginPath();c.moveTo(2,-76);c.bezierCurveTo(23,-81,33,-69+wave,56,-75+wave);
 c.lineTo(47,-57+wave);c.lineTo(56,-41+wave);
 c.bezierCurveTo(32,-35+wave,21,-48,2,-42);c.closePath();c.fillStyle=hit?'#14856a':red;c.fill();
 c.save();c.translate(24,-58+wave*.35);c.rotate(.04+wave*.018);
 round(-13,-9,26,18,2,cream);line(-13,-8,0,1.5,red,2);line(0,1.5,13,-8,red,2);c.restore();c.restore();
}
function bullseye(w,t,perfect){
 const lo=-w*.155,hi=w*.155;
 c.save();c.lineCap='round';c.lineJoin='round';
 const pulse=perfect?1+.13*Math.cos(t*9):1;
 line(lo,1,hi,1,ink,5);line(lo,0,hi,0,'#ffd457',3);
 for(const x of [lo,hi]){dot(x,0,3.8,ink);dot(x,0,2.4,'#ffde72')}
 c.translate(0,10);c.scale(pulse,pulse);
 dot(0,0,11,ink);dot(0,0,9,'#ffce53');dot(0,0,7,'#f2a434');
 c.beginPath();
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5-Math.PI/2,r=i%2?3.1:6.7;
  c.lineTo(Math.cos(a)*r,Math.sin(a)*r);
 }
 c.closePath();c.fillStyle='#fffae5';c.fill();
 c.restore();
}
window.drawRoof=function(ctx,s,x,t,W,H,target,impact,hit,perfect){
 c=ctx;c.save();c.translate(x,s.y);
 const side=s.x<0?-1:1;
 if(s.m)tram(s,t,W,x);else building(s,H,t,side);
 if(target)flag(s,side,t,hit);
 awning(s.w,impact,target);
 if(target)bullseye(s.w,t,perfect);
 c.restore();
};
})();

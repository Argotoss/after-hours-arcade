(() => {
'use strict';
const weather=[
 ['#82cddf','#b7e5df','#ffe6b1','#99c9c4','#70b8b2','#528f8c','#fff2bc','#fcac75'],
 ['#a1cfe5','#eeddd1','#ffdaa0','#d3b4a1','#b2ac98','#6d988b','#fff5c3','#ef936d'],
 ['#78b6d5','#b4d7e5','#f2e7d2','#9cb8cc','#70a7bb','#558192','#ffedb9','#fa957c'],
 ['#afa8d0','#f4bdab','#ffe2ab','#c09caa','#957fa0','#655f87','#ffe497','#ff9964']
];
let g,seed,back,oldKey='',W,H;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function line(col,w,draw,fill=false){
 g.beginPath();draw(g);
 if(fill){g.fillStyle=col;g.fill()}else{g.strokeStyle=col;g.lineWidth=w;g.stroke()}
}
function dot(x,y,a,b,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()}
function gradient(y0,y1,colors){const f=g.createLinearGradient(0,y0,0,y1);colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f}
function poly(vertices,c){line(c,0,ctx=>{for(let i=0;i<vertices.length;i+=2)ctx.lineTo(vertices[i],vertices[i+1]);ctx.closePath()},true)}
function cumulus(x,y,w,h,opacity){
 g.save();g.translate(x,y);g.scale(w/300,h/80);g.globalAlpha=opacity;
 line(gradient(-80,10,['#fffef0','#fffbea99']),0,p=>{
 p.moveTo(-155,0);p.bezierCurveTo(-146,-9,-124,-10,-110,-11);p.bezierCurveTo(-95,-39,-71,-31,-63,-29);
 p.bezierCurveTo(-48,-65,-13,-76,12,-54);p.bezierCurveTo(39,-79,74,-56,73,-36);
 p.bezierCurveTo(95,-41,120,-32,122,-17);p.quadraticCurveTo(148,-15,170,-4);
 p.bezierCurveTo(115,2,11,7,-46,3);p.closePath()
 },true);
 dot(-46,12,76,1.8,'#fffae9');dot(54,16,42,1.25,'#fffae9');g.restore();
}
function ridgeY(x,d){
 return H*(.718+d*.122) + 32*Math.sin((x+d*163)/130)+14*Math.cos(x/62+d)+10*Math.sin(x/47+d)-40*Math.pow(Math.abs(x-600)/600,3);
}
function hillLayer(d,palette){
 const color=palette[3+d],y=x=>ridgeY(x,d);
 line(gradient(H*.63,H+60,[color,palette[4+d]||color]),0,c=>{
 c.moveTo(-10,H+40);
 for(let x=-10;x<=1210;x+=5)c.lineTo(x,y(x));
 c.lineTo(1210,H+30);c.closePath()
 },true);
 for(let i=0;i<145;i++){
   let x=random()*1230-15,b=y(x)+3,h=(3+d*4)+random()*(5+6*d),w=h*(.12+random()*.22);
   if(i%4===0)dot(x,b-h*.35,w*2,h*.54,color);
   else poly([x-w,b,x+w,b,x,b-h],color);
 }
 if(d===0){
 for(let i=0;i<14;i++){
 const x=random()*1200,b=y(x)-1;
 g.fillStyle=color;g.fillRect(x-6,b-11,13,16);
 poly([x-9,b-11,x+1,b-20,x+9,b-11],color);
 g.fillStyle='#ffedb8';g.fillRect(x-1,b-9,3,4)
 }
 }
 g.save();g.globalAlpha=.16;
 for(let i=0;i<55;i++){
 let x=random()*1200,yy=y(x)+random()*78+13;
 dot(x,yy,random()*24+3,.7+random()*1.5,'#fff2c4')
 }
 g.restore();
}
function bake(n,height){
 seed=112983+9*n;W=1200;H=height;
 const a=weather[n];
 back=document.createElement('canvas');back.width=Math.round(W*1.5);back.height=Math.round(H*1.5);
 g=back.getContext('2d');g.scale(1.5,1.5);g.lineCap='round';g.lineJoin='round';
 g.fillStyle=gradient(0,H*.84,a.slice(0,3));g.fillRect(0,0,W,H);
 const sx=996,sy=H*.243;
 const halo=g.createRadialGradient(sx,sy,45,sx,sy,229);halo.addColorStop(0,'#ffecac8c');halo.addColorStop(1,'#ffefb200');
 dot(sx,sy,231,231,halo);
 for(let i=0;i<20;i++){
 const r=i*Math.PI/10,dr=i%2?7:15;
 line('#fff0bcaa',3,c=>{c.moveTo(sx+83*Math.sin(r),sy+83*Math.cos(r));c.lineTo(sx+(83+dr)*Math.sin(r),sy+(83+dr)*Math.cos(r))})
 }
 dot(sx,sy,69,69,gradient(sy-68,sy+68,[a[6],'#ffda88']));
 dot(sx-20,sy-19,32,28,'#fffbd523');
 for(let i=0;i<58;i++){
 const x=random()*1200,y=H*(.14+random()*.53),r=random()*2.2+.65;
 dot(x,y,r,r,'#fff9e887')
 }
 cumulus(1034,sy+52,276,36,.65);cumulus(1203,H*.45,382,121,.7);
 cumulus(-15,H*.402,365,102,.68);cumulus(565,H*.546,285,45,.4);
 cumulus(309,H*.244,192,31,.32);cumulus(813,H*.18,142,24,.32);
 for(let i=0;i<12;i++){
 let x=110*i-20,y=H*.67+random()*58;
 cumulus(x,y,260+random()*168,50+random()*76,.52)
 }
 g.save();g.globalAlpha=.51;
 for(let i=0;i<13;i++){
 const x=i*118-80,y=H*(.67+random()*.07),w=130+random()*100,h=38+random()*81;
 line(a[3],0,c=>{c.moveTo(x-w,y+72);c.bezierCurveTo(x-w*.3,y+28,x-w*.42,y-h,x,y-h);c.bezierCurveTo(x+w*.33,y-h,x+w*.4,y+12,x+w,y+63);c.closePath()},true);
 }
 g.restore();
 for(let d=0;d<3;d++)hillLayer(d,a);
 for(let i=0;i<6;i++)cumulus(i*246-13,H*(1.025+random()*.045),400,113+random()*39,.43);
 // A small, repeating paper grain keeps the sky quiet behind the moving pieces.
 const paper=document.createElement('canvas');paper.width=paper.height=150;
 const pg=paper.getContext('2d'),img=pg.createImageData(150,150);
 for(let i=0;i<img.data.length;i+=4){
 const v=random()>.5?255:37;
 img.data[i]=v;img.data[i+1]=v;img.data[i+2]=v;img.data[i+3]=random()*13
 }
 pg.putImageData(img,0,0);g.fillStyle=g.createPattern(paper,'repeat');g.fillRect(0,0,W,H);
}
function balloon(x,y,s,color){
 g.save();g.translate(x,y);g.scale(s,s);g.globalAlpha=.77;
 line('#916954',1.5,c=>{c.moveTo(-9,18);c.lineTo(-5,35);c.lineTo(5,35);c.lineTo(9,18)});
 g.fillStyle='#b17758';g.fillRect(-6,33,12,8);
 line('#fff3cf',0,c=>{c.moveTo(-7,24);c.bezierCurveTo(-15,12,-23,10,-23,-6);c.bezierCurveTo(-23,-35,23,-35,23,-6);c.bezierCurveTo(23,9,13,13,7,24);c.closePath()},true);
 for(let sign of [-1,1]){
 g.save();g.scale(sign,1);
 line(color,0,c=>{c.moveTo(2,-28);c.bezierCurveTo(21,-26,21,-4,6,23);c.lineTo(2,23);c.bezierCurveTo(7,3,9,-14,2,-28)},true);g.restore()
 }
 g.fillStyle='#98664c';g.fillRect(-7,21,14,4);g.restore();
}
window.paintSky=(ctx,n,time,height=760)=>{
 const key=n+'/'+height;if(key!==oldKey){bake(n,height);oldKey=key}
 g=ctx;g.save();g.drawImage(back,0,0,W,H);g.lineCap='round';
 balloon(137+Math.sin(time*.23)*12,H*.273+Math.sin(time*.55)*7,.83,weather[n][7]);
 for(let i=0;i<5;i++){
 const x=(time*12+1530+i*22)%1420-110,y=H*.47+15*Math.sin(i*1.1)+Math.sin(time*1.3+i)*3;
 const f=Math.sin(4.5*time+i*1.1)*3.1-1;
 line('#446e7b90',1.8,c=>{c.moveTo(x-7,y+f);c.quadraticCurveTo(x-3,y-3,x,y+1);c.quadraticCurveTo(x+3,y-3,x+7,y+f)})
 }
 g.restore()
};
})();

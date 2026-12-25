/* Painted enamel polyominoes. A single contour keeps the pieces readable across cells. */
(function(){
'use strict';
const pigments=[
 ['#803d39','#eb5849','#ff9273','#ffdf9a','#b83939'],
 ['#814321','#ec9522','#ffcf4f','#fff6af','#c65a20'],
 ['#503774','#8862cc','#ce99f4','#ffe0ff','#6b409e'],
 ['#145b58','#19a884','#6aebbb','#defa96','#158067'],
 ['#872e56','#ea5895','#ff9eb9','#fff1bb','#ba3e74'],
 ['#294d84','#378ed8','#80d7f1','#deffff','#2765ad'],
 ['#53622b','#a1b744','#dbe76b','#fff7a4','#69852a']
];
const tau=2*Math.PI;
function dot(g,x,y,r,color){
 g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,tau);g.fill();
}
function branch(g,color,w,pts){
 g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
 g.strokeStyle=color;g.lineWidth=w;g.stroke();
}
function polyp(g,id,index,pal){
 let [, , ,light,dark]=pal;
 g.save();g.rotate(Math.sin(index*77+id)*.35);
 if(id===0||id===3||id===6){
  const twig=id===0?[[-4,27,-4,8,2,-6,2,-26],[-3,8,-17,0,-20,-12],[2,-3,15,-9,16,-18],[0,17,15,12,23,1]]:
   id===3?[[0,24,0,-20],[0,16,-16,11,-22,0],[0,5,14,-1,20,-11],[0,-4,-12,-12,-12,-22]]:[[0,26,0,2,7,-10,7,-25],[0,14,-9,10,-22,-9],[0,5,20,-7],[0,-2,-7,-13,-6,-22]];
  for(let pts of twig)branch(g,dark,11,pts);
  g.translate(0,-3);
  for(let pts of twig){branch(g,light,6,pts);dot(g,pts[pts.length-2],pts[pts.length-1],4.6,light)}
 }else if(id===1||id===4){
  const count=id===1?10:7;
  for(let j=0;j<count;j++){
   g.rotate(tau/count);branch(g,dark,9,[0,3,3,-19,0,-25]);branch(g,light,6,[-1,0,1,-17,-1,-25]);
  }
  dot(g,0,0,14,dark);dot(g,0,-2,10,light);dot(g,0,0,5,dark);
 }else if(id===2){
  for(let [x,y,r] of [[-13,6,14],[11,-13,15],[15,16,10],[-16,-19,7]]){
   dot(g,x,y+3,r+1,dark);dot(g,x,y-1,r,light);dot(g,x,y,r*.58,dark);dot(g,x-1,y+2,r*.33,pal[1]);
  }
 }else{
  g.strokeStyle=dark;g.lineWidth=12;g.beginPath();g.arc(0,0,20,0,tau);g.stroke();
  g.strokeStyle=light;g.lineWidth=6;g.beginPath();for(let j=0;j<68;j++){let a=j*.18,r=1.5+j*.38;g.lineTo(r*Math.cos(a),r*Math.sin(a)-3)}g.stroke()
 }
 g.restore();
}
function outline(cells){
 const keys=new Set(cells.map(String)),edges=new Map();
 const edge=(x,y,a,b)=>edges.set(x+','+y,[a,b]);
 for(let [x,y] of cells){
  if(!keys.has([x,y-1].toString()))edge(x,y,x+1,y);
  if(!keys.has([x+1,y].toString()))edge(x+1,y,x+1,y+1);
  if(!keys.has([x,y+1].toString()))edge(x+1,y+1,x,y+1);
  if(!keys.has([x-1,y].toString()))edge(x,y+1,x,y);
 }
 const path=new Path2D();
 while(edges.size){
  let k=edges.keys().next().value,pts=[];
  while(edges.has(k)){let n=edges.get(k);edges.delete(k);pts.push(n);k=String(n)}
  for(let i=0;i<pts.length;i++){
   let [x,y]=pts[i], [a,b]=pts[(i+pts.length-1)%pts.length], [u,v]=pts[(i+1)%pts.length];
   let x1=100*x+23*(a-x),y1=100*y+23*(b-y);
   if(i===0)path.moveTo(x1,y1);else path.lineTo(x1,y1);
   path.quadraticCurveTo(x*100,y*100,x*100+23*(u-x),y*100+23*(v-y))
  }
  path.closePath()
 }
 return path
}
const cache=new Map();
function make(id,a){
 const f=document.createElement('canvas'),s=1.45,w=1+Math.max(...a.map(v=>v[0])),h=1+Math.max(...a.map(v=>v[1]));
 f.width=w*145;f.height=h*145;
 const g=f.getContext('2d'),pal=pigments[id],shape=outline(a);
 g.scale(s,s);g.lineCap='round';g.lineJoin='round';g.clip(shape);
 const grad=g.createLinearGradient(0,0,24,h*100);grad.addColorStop(0,pal[2]);grad.addColorStop(1,pal[1]);g.fillStyle=grad;g.fill(shape);
 g.save();g.translate(0,-5);g.strokeStyle=pal[4];g.lineWidth=18;g.stroke(shape);g.restore();
 g.save();g.translate(0,4);g.strokeStyle='#fffbd87c';g.lineWidth=15;g.stroke(shape);g.restore();
 g.lineWidth=8;g.strokeStyle=pal[0];g.stroke(shape);
 const coords=new Set(a.map(String));
 for(let [i,[x,y]] of a.entries()){
  g.save();g.translate(100*x+50,100*y+50);
  if(coords.has(String([x+1,y])))branch(g,pal[4]+'66',7,[20,0,49,6,78,-1]);
  if(coords.has(String([x,y+1])))branch(g,pal[4]+'66',7,[2,22,-4,49,0,78]);
  polyp(g,id,i,pal);
  for(let j=0;j<8;j++){
   let q=(i*.6+j*2.35),r=32+Math.cos(j*2.7)*3;
   dot(g,Math.cos(q)*r,Math.sin(q)*r,1.4+j%3*.65,j%2?'#fffbd49e':pal[4]+'80');
  }
  g.restore()
 }
 return f;
}
window.coralArt=function(ctx,p,x,y,unit){
 const id=p.key.charCodeAt(0)-65,k=id+'|'+p.a.join(';');
 if(!cache.has(k)){if(cache.size>70)cache.clear();cache.set(k,make(id,p.a))}
 const im=cache.get(k);ctx.drawImage(im,x,y,im.width*unit/145,im.height*unit/145);
};
})();

/* Hand-drawn wind ribbons, trajectory dots, paper and feather particles. */
(() => {
'use strict';
const paper='#fff8e4',ink='#193553',mint='#0d8c76',gold='#ffd45c',coral='#f4503c';
const TAU=Math.PI*2;
let c;
const dust=[],trail=[];
function dot(x,y,r,col){
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();
}
function stroke(col,w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function line(x,y,r,b,col,w){
 c.beginPath();c.moveTo(x,y);c.lineTo(r,b);stroke(col,w)
}
function star(x,y,r,col){
 c.save();c.translate(x,y);c.beginPath();
 c.moveTo(0,-r);c.quadraticCurveTo(r*.1,-r*.1,r*.83,0);c.quadraticCurveTo(r*.1,r*.1,0,r);
 c.quadraticCurveTo(-r*.1,r*.1,-r*.83,0);c.quadraticCurveTo(-r*.1,-r*.1,0,-r);c.fillStyle=col;c.fill();c.restore();
}
function arrow(x,y,r,a,col,w){
 c.save();c.translate(x,y);c.rotate(a);
 c.beginPath();c.moveTo(-r*.75,-r);c.lineTo(r*.37,0);c.lineTo(-r*.75,r);stroke(col,w);c.restore();
}
function thermal(f,s,t){
 const x=s.thermalX,y=f.stops[s.i-1].y-10,u=s.y-74*f.height,span=y-u;
 const radius=s.thermalW*.73;
 c.save();c.lineCap='round';c.lineJoin='round';
 let g=c.createLinearGradient(x-radius,y,x+radius,y);
 g.addColorStop(0,'rgba(109,251,240,0)');g.addColorStop(.5,'rgba(166,255,239,.27)');g.addColorStop(1,'rgba(158,255,239,0)');
 c.fillStyle=g;c.fillRect(x-radius,u,2*radius,span);
 for(let i=0;i<5;i++){
  const q=(t*(.26+s.lift*.00022)+i/5)%1,l=span*q;
  const r=radius*(.76+Math.sin(q*7)*.18),v=y-l;
  c.globalAlpha=Math.max(0,Math.sin(q*Math.PI))*.77;
  c.beginPath();c.moveTo(x-r,v+9);c.bezierCurveTo(x-r*1.35,v-12,x+r*.93,v+18,x+r,v-9);
  c.bezierCurveTo(x+r*1.04,v-14,x+r*.45,v-18,x+r*.18,v-15);
  stroke('#258a9499',3.3);stroke('#fffce9',1.8);
 }
 for(let i=0;i<17;i++){
  const q=(t*(.25+i%4*.042)+i*.382)%1,px=x+Math.sin(q*5+i*14.7)*radius*.85;
  c.globalAlpha=Math.sin(q*Math.PI)*.82;
  if(i%4===0)star(px,y-q*span,4.2,paper);else line(px,y-q*span,px+1,y-q*span-3-i%6,paper,1.65);
 }
 for(let i=0;i<3;i++){
  const q=(t*.68+i/3)%1;
  c.globalAlpha=Math.sin(q*Math.PI)*.95;
  const ax=x,ay=y-span*.32-70*q;
  arrow(ax,ay,9,-Math.PI/2,'#218b9299',5.3);arrow(ax,ay-1,9,-Math.PI/2,paper,3);
 }
 c.restore();
}
function gust(f,s,t,W){
 if(!s.wind)return;
 const dir=Math.sign(s.wind),speed=Math.abs(f.wind(s,t));
 c.save();c.lineCap='round';c.lineJoin='round';
 for(let i=0;i<6;i++){
  const q=(t*(.087+speed*.0011)+i*.383)%1,x=(q-.5)*Math.min(W,980)*dir;
  const y=s.y-128+(i*137)%291;
  c.globalAlpha=.7*Math.sin(q*Math.PI);
  c.save();c.translate(x,y);c.scale(dir,1);
  c.beginPath();c.moveTo(-61,2);c.quadraticCurveTo(-2,1,7,-4);c.bezierCurveTo(25,-12,10,-22,4,-13);stroke(paper,2.1);
  line(-44,8,-14,8,paper,1.4);c.restore();
 }
 c.restore();
}
function windSign(f,s,t){
 if(!s.wind)return;
 const dir=Math.sign(s.wind),strength=Math.abs(s.wind)>63?3:2;
 const x=s.x+Math.sign(s.x)*24,y=s.y-135;
 c.save();c.translate(x,y);c.lineCap='round';c.lineJoin='round';
 const r=strength*9+10;
 c.beginPath();c.roundRect(-r,-13,2*r,26,13);c.fillStyle='#fffae8e8';c.fill();
 for(let i=0;i<strength;i++)arrow((i-(strength-1)*.5)*12*dir+Math.sin(t*3)*2.5*dir,0,5.5,dir===1?0:Math.PI,ink,2.6);
 c.restore();
}
function guide(b,s,t,predicted){
 c.save();c.lineCap='round';c.lineJoin='round';
 const hit=predicted.cross?.hit,clr=hit?mint:ink,path=predicted.path;
 for(let i=0;i<path.length;i++){
  let p=path[i];
  if(Math.abs(p.y-b.y)<46&&Math.abs(p.x-b.x)<32)continue;
  const r=2.8+1.1*(.5+.5*Math.cos(t*9-i*.65));
  dot(p.x,p.y-4,r+1.25,clr);dot(p.x,p.y-4,r,hit?'#b9ffcf':paper);
 }
 const cross=predicted.cross;
 if(cross){
  const p=path[path.length-1];
  if(s.m){
   c.save();c.setLineDash([6,5]);line(cross.x-s.w*.5,s.y-4,cross.x+s.w*.5,s.y-4,hit?mint:ink,4);c.restore();
  }
  dot(p.x,s.y-5,10,paper);dot(p.x,s.y-5,8,hit?mint:coral);
  if(hit){
   c.beginPath();c.moveTo(p.x-4,s.y-5);c.lineTo(p.x-1,s.y-2);c.lineTo(p.x+5,s.y-9);stroke(paper,2.5)
  }else{
   line(p.x-3,s.y-8,p.x+3,s.y-2,paper,2.4);line(p.x+3,s.y-8,p.x-3,s.y-2,paper,2.4)
  }
 }
 c.restore();
}
function idle(b,s,t){
 const x=b.x,y=b.y,dir=Math.sign(s.x-b.x);
 c.save();c.lineCap='round';c.lineJoin='round';
 // A light dotted postal route doubles as a first-shot hint.
 for(let i=0;i<17;i++){
  const q=.065+(i+(t*.68)%1)*.051;
  const u=x+(s.x-x)*q,v=y+(s.y-y)*q-4*q*(1-q)*161-40*(1-q);
  c.globalAlpha=.78*Math.min(1,(q-.05)*13,(.935-q)*12);
  dot(u,v,3.8,'#284e65a8');dot(u,v,2.6,paper);
 }
 c.globalAlpha=.88;
 const a=.935;
 const u=x+(s.x-x)*a,v=y+(s.y-y)*a-4*a*(1-a)*161-40*(1-a);
 const angle=Math.atan2(s.y-y+4*(2*a-1)*161+40,s.x-x);
 arrow(u,v,7,angle,'#284e65a8',5.5);arrow(u,v,7,angle,paper,3.3);
 c.restore();
}
function swipe(x,y,dir,t){
 const q=(t*.62)%1,k=Math.min(1,q*1.5),v=k*k*(3-2*k);
 c.save();c.translate(x,y);c.scale(-dir,1);c.lineCap='round';c.lineJoin='round';
 c.globalAlpha=Math.min(1,Math.min(q,1-q)*8)*.94;
 const dx=39,dy=66;
 line(0,0,dx,dy,'#16355178',5);line(0,0,dx,dy,paper,2.4);
 arrow(dx,dy,8,Math.atan2(dy,dx),ink,5.2);arrow(dx,dy,8,Math.atan2(dy,dx),paper,3);
 dot(v*dx,v*dy,13,'#fffaf161');dot(v*dx,v*dy,9,ink);dot(v*dx,v*dy,6.7,paper);c.restore();
}
function pull(x,y,dx,dy){
 c.save();c.lineCap='round';c.lineJoin='round';
 const q=Math.min(1,155/(Math.hypot(dx,dy)||1));dx*=q;dy*=q;
 const d=Math.hypot(dx,dy);
 if(d>8){
  line(x,y,x+dx,y+dy,'#17355291',7);
  line(x,y,x+dx,y+dy,dy>0?'#ffcd57':paper,3);
  dot(x,y,7,ink);dot(x,y,4,paper);
  dot(x+dx,y+dy,16,'#fffae38c');dot(x+dx,y+dy,10,ink);dot(x+dx,y+dy,7,paper);
 }
 c.restore();
}
function burst(x,y,amount,feather=false){
 for(let i=0;i<amount;i++){
  const r=Math.random(),life=.55+r*.65;
  dust.push({x,y,vx:(Math.random()-.5)*285,vy:-(47+r*218),a:r*TAU,w:2+Math.random()*4,r:Math.random()*12-6,life,max:life,col:feather?paper:[coral,ink,gold,paper,'#2caa90'][i%5],feather});
 }
}
function tick(dt){
 for(let i=dust.length-1;i>=0;i--){
  const p=dust[i];p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=410*dt;p.a+=dt*p.r;
  if(p.life<0)dust.splice(i,1)
 }
 for(let i=trail.length-1;i>=0;i--){trail[i].life-=dt;if(trail[i].life<=0)trail.splice(i,1)}
}
function drawBits(){
 c.save();
 for(const p of trail){c.globalAlpha=.61*p.life/.46;dot(p.x,p.y,2+4*p.life,paper)}
 for(const p of dust){
  c.save();c.translate(p.x,p.y);c.rotate(p.a);c.globalAlpha=Math.min(1,p.life*3);
  if(p.feather){
   c.beginPath();c.ellipse(0,0,p.w*.55,p.w*1.38,0,0,TAU);c.fillStyle=paper;c.fill();line(0,-p.w*.5,0,p.w*1.7,'#587589',.9);
  }else{c.fillStyle=p.col;c.fillRect(-p.w*.56,-p.w,p.w*1.12,p.w*2)}
  c.restore();
 }
 c.restore();
}
function slipstream(t,vx,vy){
 c.save();c.translate(-4,-31);
 c.rotate(Math.atan2(vy,Math.max(120,Math.abs(vx)))*.68);
 c.lineCap='round';
 for(let i=0;i<3;i++){
  const q=(t*1.7+i/3)%1;
  const x=-19-q*46,y=(i-1)*12;
  c.globalAlpha=.78*Math.sin(q*Math.PI);
  c.beginPath();c.moveTo(x,y);
  c.quadraticCurveTo(x-16,y-1,x-35,y+Math.sin(t*5+i)*4);
  stroke(paper,2.4-q);
 }
 c.restore();
}
function deliver(p,age){
 const q=Math.min(1,age/.52),a=q*q*(3-2*q);
 const x=p.x+(p.u-p.x)*a+Math.sign(p.x-p.u)*Math.sin(q*Math.PI)*24;
 const y=p.y+(p.v-p.y)*a-Math.sin(q*Math.PI)*76;
 const size=.68+.45*Math.sin(q*Math.PI);
 c.save();c.translate(x,y);c.rotate(-.16+Math.sin(q*Math.PI*2)*.24);c.scale(size,size);
 c.lineCap='round';c.lineJoin='round';
 for(let i=0;i<3;i++){
  const u=(i-1)*11;
  line(u,18,u,26+Math.sin(4*q+i)*5,paper,2.5);
 }
 c.beginPath();c.roundRect(-22,-15,44,30,4);c.fillStyle=paper;c.fill();stroke(ink,2.8);
 line(-21,13,-6,0,'#daa974',2);line(21,13,6,0,'#daa974',2);
 c.beginPath();c.moveTo(-20,-12);c.lineTo(0,3);c.lineTo(20,-12);stroke(ink,2.2);
 dot(0,2,5,coral);star(0,2,3.8,gold);
 c.restore();
}
window.PostAir={set(ctx){c=ctx},thermal,gust,windSign,guide,idle,swipe,pull,burst,tick,drawBits,deliver,slipstream,
 trace(x,y){trail.push({x,y,life:.46})},reset(){dust.length=trail.length=0}};
})();

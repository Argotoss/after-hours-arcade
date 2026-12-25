/* Each leg has its own wind vector, thermal and descending landing test. */
(() => {
'use strict';
const clamp=(a,b,x)=>Math.max(a,Math.min(b,x));
const data=[
 // center, climb, cloth width, tram amplitude, crosswind, updraft
 [-133,  0,138, 0,  0,  0],
 [ 123,213,142, 0,  0,210],
 [-118,235,126, 0, 38,290],
 [  98,216,126,52,-26,260],
 [-126,258,122, 0,-67,380],
 [ 116,239,112, 0,-85,340],
 [ -85,242,119,63, 53,360],
 [ 132,268,107, 0, 68,390],
 [-107,273,120, 0, 97,405]
];
const stops=data.map(([x,dy,w,m,wind,lift],i)=>({x,dy,w,m,wind,lift,i}));
let spread=1,height=1;
function layout(W,H){
 spread=clamp(1,1.87,(W-70)/545);
 height=clamp(1,1.29,H/770);
 let y=0;
 for(let i=0;i<stops.length;i++){
  const s=stops[i];s.x=data[i][0]*spread;y-=s.dy*height;s.y=y;
  s.m=data[i][3]*(1+(spread-1)*.52);
  s.w=data[i][2]*(1+(spread-1)*.15);
  s.thermalX=i?(stops[i-1].x+s.x)*.5+(i%3-1)*18*spread:0;
  s.thermalW=(52+(i%2)*7)*spread;
 }
}
const at=(s,t)=>s.x+s.m*Math.sin(t*(s.i===3?1.18:1.55)+s.i);
const wind=(s,t)=>s.wind*(.8+.2*Math.cos(t*1.7+s.i))*spread;
function force(p,s){
 const dx=(p.x-s.thermalX)/s.thermalW;
 const depth=(p.y-s.y)/height;
 if(Math.abs(dx)>=1||depth>s.dy||depth < -162)return 0;
 return s.lift*(1-dx*dx)**2*clamp(0,1,(depth+162)/68)*height;
}
function step(p,s,t,dt,glide){
 const lift=force(p,s),gliding=glide&&p.vy>0;
 p.vx+=wind(s,t)*dt*(gliding?1.18:1);
 p.vy+=((gliding?395:935)*height-lift)*dt;
 if(gliding)p.vy=Math.min(p.vy,198*height);
 p.x+=p.vx*dt;p.y+=p.vy*dt;
}
function cross(p,s,t,last){
 if(last>s.y||p.y<s.y||p.vy<=0)return null;
 const x=at(s,t),off=p.x-x;
 return {off,x,hit:Math.abs(off)<s.w*.5+4,perfect:Math.abs(off)<s.w*.155};
}
function velocity(dx,dy){
 const side=Math.sqrt(spread);
 let u=dx/side,v=dy/height;
 const mag=Math.hypot(u,v),d=Math.min(1,151/(mag||1));
 u*=d;v*=d;
 return {vx:u*3.48*spread,vy:v*5.25*height,power:clamp(0,1,mag/151)};
}
function predict(b,s,t,aim){
 const dt=1/120,p={x:b.x,y:b.y,vx:aim.vx,vy:aim.vy},path=[];
 let crossData=null,peak=p.y,atPeak=p.x;
 for(let j=1;j<=300;j++){
  const last=p.y;
  step(p,s,t+j*dt,dt,false);
  if(p.y<peak){peak=p.y;atPeak=p.x}
  crossData=cross(p,s,t+j*dt,last);
  if(j%5===0||crossData)path.push({x:p.x,y:p.y});
  if(crossData||p.y>b.y+22)break;
 }
 return {path,cross:crossData,peak,atPeak};
}
window.PostFlight={layout,at,wind,force,step,cross,velocity,predict,stops,
 get spread(){return spread},get height(){return height}};
})();

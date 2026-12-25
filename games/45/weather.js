(() => {
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const tau=Math.PI*2;
function gusts(n,t,H){
 if(n<2)return [];
 if(n===2)return [{y:H*(.443+.044*Math.sin(t*.72)),dy:H*.064,force:172}];
 return [{y:H*(.368+.031*Math.sin(t*.58)),dy:H*.054,force:-219},
         {y:H*(.536+.025*Math.cos(t*.75)),dy:H*.054,force:177}];
}
function strength(b,y){return Math.max(0,1-Math.abs(b.y-y)/b.dy)}
function shift(b,y){const k=clamp((y-b.y)/b.dy,-1,1);return b.force*(.5-k+.5*k*Math.abs(k))}
function route(c,bands,ground){
 const start=c.y+c.r*.36;
 return function(u){
  const y=start+(ground-start)*u;
  let x=c.x;
  for(const band of bands)x+=shift(band,start)-shift(band,y);
  return {x,y}
 }
}
function drawWind(g,bands,t,H){
 g.save();g.lineJoin=g.lineCap='round';
 for(let i=0;i<16;i++){
 const x=(i*89+t*(17+i%4*9))%1490-145,y=H*(.2+.408*((i*.38196)%1));
 g.strokeStyle='#fffcde80';g.lineWidth=1.75;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+32,y-4,x+69,y);g.stroke();
 }
 bands.forEach(b=>{
 g.save();g.translate(b.force<0?1200:0,b.y);g.scale(b.force<0?-1:1,1);
 const grad=g.createLinearGradient(0,-b.dy,0,b.dy);
 grad.addColorStop(0,'#e4faff00');grad.addColorStop(.48,'#ecffff73');grad.addColorStop(1,'#e4faff00');
 g.fillStyle=grad;g.fillRect(0,-b.dy,1200,2*b.dy);
 for(let i=0;i<12;i++){
 const x=(t*(125+(i%3)*36)+i*267)%1670-290;
 const y=(i%3-1)*b.dy*.4+6*Math.sin(x*.021+i);
 const len=i%2?118:190;
 g.lineWidth=i%3===0?2:3;
 g.strokeStyle=i%3===0?'#37799388':'#fffef1e0';g.beginPath();
 g.moveTo(x,y);g.bezierCurveTo(x+len*.34,y-19,x+len*.52,y+20,x+len,y);
 if(i%4===0){
 g.bezierCurveTo(x+len+33,y-16,x+len-13,y-44,x+len-8,y-17);
 g.bezierCurveTo(x+len-7,y-12,x+len+1,y-14,x+len,y-20)
 }else{g.moveTo(x+len-12,y-6);g.lineTo(x+len,y);g.lineTo(x+len-8,y+12)}
 g.stroke();
 }
 for(let i=0;i<17;i++){
 let x=(t*194+i*91)%1490-130,y=b.dy*.6*Math.sin(x*.016+i*11);
 g.fillStyle=i%2?'#fff5b4':'#568e9077';g.beginPath();g.ellipse(x,y,5,2,.48*Math.sin(x*.02),0,tau);g.fill();
 }
 g.restore()
 });g.restore()
}
function drops(g,path,t,age){
 g.save();g.lineCap='round';
 for(let i=0;i<65;i++){
  const u=(age-i*.0093)/(.43+(i%7)*.018);
  if(u<0||u>=1)continue;
  const a=path(u),z=path(Math.min(1,u+.041)),offset=Math.sin(i*17.73)*(22+(i%7)*4)*(1-.26*u);
  g.strokeStyle=['#338bbd','#5cbfd9','#f6ffff','#208ca9'][i%4];
  g.lineWidth=2+(i%3)*.65;g.beginPath();g.moveTo(a.x+offset,a.y);g.lineTo(z.x+offset,z.y);g.stroke()
 }
 if(age>.39&&age<1.17){
  const {x,y}=path(1);
  for(let i=0;i<15;i++){
   const k=(age-.39)*2.8-i*.11;
   if(k<0||k>1)continue;
   const side=i%2?1:-1;
   g.fillStyle=i%3?'#5bb1d8':'#fff8dd';g.beginPath();
   g.ellipse(x+side*(8+k*(19+i%4*10)),y-24*Math.sin(k*Math.PI),2.6,4.2,side*k*3,0,tau);g.fill()
  }
 }
 g.restore()
}
function guide(g,path,t,ok){
 g.save();g.lineCap='round';g.lineJoin='round';
 g.strokeStyle=ok?'#1f896d':'#3e7593';g.lineWidth=4.5;
 g.setLineDash([2,12]);g.lineDashOffset=-24*t;g.beginPath();
 for(let i=0;i<=65;i++){const p=path(i/65);g.lineTo(p.x,p.y)}
 g.stroke();g.setLineDash([]);const end=path(1);
 g.fillStyle=ok?'#2b8a69':'#406b86';g.strokeStyle='#fff9dc';g.lineWidth=2.6;
 g.beginPath();g.arc(end.x,end.y,12+2*Math.sin(t*5),0,tau);g.fill();g.stroke();
 g.beginPath();g.moveTo(end.x-5,end.y-1);g.lineTo(end.x,end.y+4);g.lineTo(end.x+5,end.y-1);g.stroke();
 g.restore()
}
window.Weather={gusts,strength,route,drawWind,drops,guide};
})();

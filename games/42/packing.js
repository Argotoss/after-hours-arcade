/* Each letter is a connected seed colony. Positions are free during play. */
(function(){
'use strict';
const data=[
 ["Minnow Bay",["AAB","A#B","CCC"],60],
 ["Ribbon Cove",["AABB","ACCB","AC#D","EEED"],75],
 ["Sunfish Steps",[".AAB.","CAABB","CC#DB","CEEDD",".EFF."],90],
 ["Anemone Arch",["AAABB","CADDB","CC#DB","ECEFF","EEEFF"],105],
 ["Pearl Lagoon",[".AABB.","CAADBB","CC##DD","EC##DF","EEEFFF",".GGGG."],120]
];
const names=['Staghorn','Sunburst','Tube sponge','Sea fan','Anemone','Whorl','Kelp'];
function norm(a){
 const x=Math.min(...a.map(v=>v[0])),y=Math.min(...a.map(v=>v[1]));
 return a.map(([i,j])=>[i-x,j-y]);
}
function rotate(a){return norm(a.map(([i,j])=>[-j,i]))}
function span(a,k){return 1+Math.max(...a.map(v=>v[k]))}
function cells(a,pos){return a.map(([x,y])=>[x+pos[0],y+pos[1]])}
function round(i,run){
 const [name,map,total]=data[i],n=map.length,area=[],pieces=[];
 const bits=map.map((row,y)=>[...row].map((k,x)=>{
  if(!/[A-Z]/.test(k))return 0;
  let bit=1<<area.length;area.push([x,y]);return bit
 }));
 const getBit=(x,y)=>bits[y]?.[x]||0;
 function mask(a,pos){
  let result=0;
  for(let [x,y] of a){const bit=getBit(x+pos[0],y+pos[1]);if(!bit)return 0;result|=bit}
  return result
 }
 for(let key of [...new Set(map.join(''))].sort()){
  if(!/[A-Z]/.test(key))continue;
  const id=pieces.length,base=norm(area.filter(([x,y])=>map[y][x]===key));
  let a=base;
  for(let r=0;r<(i+id+run)%4;r++)a=rotate(a);
  pieces.push({id,key,a,base,name:names[id],pos:null,mask:0,born:0});
 }
 const byCell=area.map(()=>[]);
 for(let p of pieces){
  const seen=new Set();
  let a=p.base;
  for(let j=0;j<4;j++,a=rotate(a)){
   for(let y=0;y<=n-span(a,1);y++)for(let x=0;x<=n-span(a,0);x++){
    const pos=[x,y],m=mask(a,pos);
    if(!m||seen.has(m))continue;
    seen.add(m);
    let opt={a,pos,m,id:p.id,bit:1<<p.id};
    for(let b=m;b;b&=b-1)byCell[31-Math.clz32(b&-b)].push(opt)
   }
  }
 }
 function at(x,y){let bit=getBit(x,y);return pieces.find(p=>p.mask&bit)}
 function valid(p,pos){
  const m=mask(p.a,pos);
  return !!m&&!pieces.some(other=>other!==p&&(m&other.mask))
 }
 // Solve from the existing arrangement, choosing the most constrained cell first.
 function solution(placed){
  let taken=0,used=0;
  for(let p of placed){taken|=p.mask;used|=1<<p.id}
  const answer=[],dead=new Set(),full=(1<<area.length)-1;
  function search(board,ids){
   if(board===full)return true;
   const key=board*128+ids;
   if(dead.has(key))return false;
   let options=null;
   for(let b=full&~board;b;b&=b-1){
    const fits=byCell[31-Math.clz32(b&-b)].filter(o=>!(o.m&board)&&!(o.bit&ids));
    if(!fits.length)return false;
    if(!options||fits.length<options.length)options=fits
   }
   for(let opt of options){
    answer.push(opt);
    if(search(board|opt.m,ids|opt.bit))return true;
    answer.pop();
   }
   dead.add(key);return false
  }
  return search(taken,used)?answer:null
 }
 return {name,map,total,n,pieces,mask,at,valid,solution,area}
}
window.Packing={round,rotate,span,cells,data};
})();

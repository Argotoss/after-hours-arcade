'use strict';
// All art is painted on integer grids. Each scene is drawn at its native resolution.
const Art = (() => {
const night='#111132', navy='#101c42',milk='#fff8e4',gold='#ffd747',orange='#fc8939',pink='#fc6594',mint='#51ffe2';
const {floor:F,round:R,cos:C,sin:S,PI}=Math, TAU=2*PI;
const fonts={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',
 G:'0f10101711110f',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',
 M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',
 S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',
 Y:'11110a04040404',Z:'1f01020408101f',0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',
 4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e',
 '?':'0e110102040004','!':'04040404040004','.':'00000000000004',"'":'04040800000000','+':'0004041f040400','-':'0000001f000000',
 ':':'00040000000400','/':'01010204081010','<':'01020408040201','>':'10080402040810','*':'0004150e150400','=':'00001f001f0000'
};
const bits={};
for(const [char,rows] of Object.entries(fonts)){
  bits[char]=[];
  for(let y=0;y<7;y++)for(let x=0;x<5;x++)
    if(parseInt(rows.slice(y*2,y*2+2),16)&(16>>x))bits[char].push([x,y]);
}
function rng(seed){return ()=>((seed=seed*16807%2147483647)/2147483647)}
function surface(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return new Pen(c)}
class Pen{
  constructor(el){this.el=el;this.c=el.getContext('2d');this.c.imageSmoothingEnabled=false;this.w=el.width;this.h=el.height}
  b(x,y,w,h,k){this.c.fillStyle=k;this.c.fillRect(R(x),R(y),R(w),R(h))}
  d(x,y,k){this.b(x,y,1,1,k)}
  l(x,y,X,Y,k,s=1){let len=Math.max(1,Math.ceil(Math.max(Math.abs(x-X),Math.abs(y-Y))));
    for(let i=0;i<=len;i++)this.b(x+(X-x)*i/len,y+(Y-y)*i/len,s,s,k)}
  e(x,y,w,h,k){w=R(w);h=R(h);for(let i=-h;i<=h;i++){
    let j=R(w*Math.sqrt(Math.max(0,1-i*i/((h+.25)**2))));this.b(x-j,y+i,j*2+1,1,k)}}
  o(x,y,r,k,s=1){for(let i=0;i<7*r;i++){let a=i*TAU/(7*r);this.b(x+C(a)*r,y+S(a)*r,s,s,k)}}
  p(v,k){let ys=v.map(q=>q[1]);for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
    let xs=[];for(let i=0;i<v.length;i++){let [a,b]=v[i],[c,d]=v[(i+1)%v.length];
      if((b<=y&&d>y)||(b>y&&d<=y))xs.push(a+(c-a)*(y-b)/(d-b))}
    xs.sort((a,b)=>a-b);for(let i=0;i<xs.length-1;i+=2)this.b(R(xs[i]),y,R(xs[i+1])-R(xs[i])+1,1,k)}}
  paste(p,x=0,y=0,s=1,flip=false){if(flip){this.c.save();this.c.translate(R(x+p.w*s),R(y));this.c.scale(-1,1);this.c.drawImage(p.el,0,0,R(p.w*s),R(p.h*s));this.c.restore()}
    else this.c.drawImage(p.el,R(x),R(y),R(p.w*s),R(p.h*s))}
  bands(y,h,ks){ks.forEach((k,i)=>this.b(0,y+F(i*h/ks.length),this.w,Math.ceil(h/ks.length),k))}
  tw(x,y,k=milk,r=2){this.b(x-r,y,2*r+1,1,k);this.b(x,y-r,1,2*r+1,k);if(r>2)this.b(x-1,y-1,3,3,k)}
  text(t,x,y,size=1,k=milk,edge=0,gap=1,italic=0,sy=size,outline=night){
    const stamp=(thick,col)=>{let px=0;for(let ch of t.toUpperCase()){
      if(bits[ch])for(let [u,v] of bits[ch]){
        const shade=Array.isArray(col)?col[F(v*col.length/7)]:col;
        this.b(x+px+u*size+F((6-v)*italic/6)-thick,y+v*sy-thick,size+2*thick,sy+2*thick,shade)}
      px+=(ch===' '?3:5)*size+gap}}
    if(edge)stamp(edge,outline);stamp(0,k)
  }
  center(t,y,s=1,k=milk,edge=0,gap=1,x=this.w/2){this.text(t,x-width(t,s,gap)/2,y,s,k,edge,gap)}
}
function width(t,s=1,g=1){return [...t].reduce((v,ch)=>v+(ch===' '?3:5)*s+g,0)-g}
function cloud(p,x,y,w,k,m){
  p.b(x-w,y,w*2,2,k);p.b(x-w+5,y-2,w*2-11,4,k);
  p.e(x-w*.3,y-3,w*.38,w*.16,k); p.e(x+w*.15,y-4,w*.29,w*.24,k);
  p.b(x-w-3,y+1,w*2+7,1,m);p.b(x-2,y+3,w*.94,1,m)
}
function bird(p,x,y,k=night,flap=false){p.l(x-4,y+(flap?1:-2),x-2,y-1,k);p.d(x-1,y,k);p.d(x,y+1,k);p.d(x+1,y,k);p.l(x+2,y-1,x+4,y+(flap?1:-2),k)}
function party(p,x,y,w,dy){
  for(let i=0;i<w;i++){let h=R(S(i*PI/w)*dy);
    p.d(x+i,y+h,night);
    if(i%7===1){let color=[pink,gold,mint,milk][F(i/7)%4];p.b(x+i,y+h+1,5,2,color);p.b(x+i+1,y+h+3,3,1,color);p.d(x+i+2,y+h+4,color)}}
}
const title=surface(480,93);
function paintTitle(){
  const p=title,r=rng(413);
  p.bands(0,63,['#302a75','#433284','#5b419e','#8152b1','#a454ae','#ce559e','#e85b90','#f5727e','#ff8a71','#ffa866','#ffbd6d','#ffd673']);
  for(let i=0;i<88;i++){let x=r()*480,y=r()*33;if(i%11===0)p.tw(x,y,'#ffe9b7',1);else p.d(x,y,'#ffc4c9')}
  p.e(304,48,26,26,'#ffb35a');p.e(304,48,24,24,'#fff291');
  for(let i=0;i<5;i++)p.b(277,42+i*5,54,1+F(i/3),'#ffb765');
  for(let [x,y,w] of [[15,18,24],[80,25,32],[215,11,18],[254,34,32],[335,27,19],[464,17,28],[448,32,14],[97,47,38],[197,52,29],[17,52,26]])
    cloud(p,x,y,w,'#fc8c91','#ffc084');
  for(let i=0;i<24;i++)p.b(r()*480,31+r()*25,r()*25+1,1,'#ffbd83');
  for(let x=0;x<480;x++){
    let h=F(5+3*S(x/13)+2*C(x/7)+r()*3);
    if(x>274&&x<340)h=F(h/3);
    p.b(x,62-h,1,h,'#97508c')
  }
  p.bands(62,31,['#ec788b','#c95d94','#9d579d','#744697','#454188','#2e3370','#1b2756','#151f47']);
  for(let i=0;i<450;i++){
    let x=r()*480,y=62+r()*31;p.b(x,y,r()*8+1,1,Math.abs(x-302)<(90-y)*.95?['#ffb85b','#fff5a1','#ff9679'][i%3]:['#7c69ca','#552c76','#fd75a2','#414897'][i%4])}
  p.b(0,61,480,1,'#ffe28a');
  for(let x of [271,339]){p.b(x-7,59,13,2,navy);p.l(x-5,61,x+4,61,night);p.b(x,49,1,10,night);p.p([[x+1,50],[x+1,58],[x+6,58]],milk)}
  // Roller coaster trestles, beach huts and strings of lamps.
  const dark='#271d53';
  for(let x=0;x<258;x++){
    let y=45-R(12*S(x/20)+4*C(x/9));
    if(x%7===0){p.b(x,y,1,66-y,dark);p.l(x,y,x+7,66,dark)}p.b(x,y,1,2,dark)
  }
  for(let x=0;x<480;x+=3){
    if(x>255&&x<340)continue;
    p.b(x,65,3,6,dark);p.b(x,65,3,1,'#f99e72');p.d(x,67,gold);
    if(x%15===0){p.b(x,70,3,25,night);p.l(x+2,79,x+13,70,dark,2);p.l(x+2,70,x+13,79,dark,2)}
  }
  for(let x of [4,27,53,191,218,237,348,398,417,437,461]){
    let h=R(r()*8)+10;
    p.b(x,65-h,17,h,dark);p.p([[x-2,66-h],[x+8,58-h],[x+19,66-h]],dark);
    p.l(x-2,65-h,x+8,58-h,pink);p.l(x+8,58-h,x+18,65-h,orange);
    for(let a=1;a<16;a+=4)p.b(x+a,68-h,3,5,a%3===0?pink:gold);
    p.b(x+8,51-h,1,8,dark);p.b(x+9,51-h,5,3,iColor(x));
  }
  // Lighthouse and the end of the breakwater.
  p.p([[446,59],[450,30],[457,30],[461,60]],night);
  p.p([[448,58],[451,31],[456,31],[459,58]],milk);
  for(let y of [34,44,54])p.b(450-(y-34)/10,y,8+2*(y-34)/10,5,'#f45668');
  p.b(447,28,13,3,night);p.b(449,22,9,6,dark);p.b(450,23,7,5,'#fff290');p.b(453,22,1,6,dark);
  p.p([[447,22],[453,16],[460,22]],night);p.b(453,12,1,5,dark);p.b(454,12,6,3,pink);
  p.b(434,60,46,5,dark);
  party(p,0,0,58,8);party(p,419,-1,61,9);
  // A layered, hand-set marquee.
  p.b(51,11,174,11,night);p.b(48,13,180,7,night);
  p.b(55,12,166,1,'#48bdc8');p.text('BELLWETHER BAY',75,14,1,'#7affef',0,4);
  p.tw(62,17,gold,2);p.tw(213,17,gold,2);
  let x=14;
  for(let [word,col] of [['PIER',[milk,milk,'#fff9d8','#fff0a9','#ffdd68','#ffb04e','#ff803d']],['ARCADE',[milk,milk,'#fff6b8','#ffdf60','#ffb144','#ff834d','#ff5e65']]]){
    p.text(word,x+1,31,4,night,4,3,5,4);
    p.text(word,x,29,4,'#aa2253',4,3,5,4);
    p.text(word,x,28,4,'#a32a50',3,3,5,4,'#ed4b67');
    p.text(word,x,26,4,'#b73956',2,3,5,4);
    p.text(word,x,25,4,col,1,3,5,4);
    x+=width(word,4,3)+12
  }
  p.b(65,65,144,11,night);p.b(60,67,154,7,night);p.center('THE UNOFFICIAL FAN SITE',67,1,milk,0,1,137);
  p.tw(21,27,milk,3);p.tw(216,41,milk,2);
  for(let i=0;i<5;i++)p.b(0,86+i*2,480,1,i%2?'#303b70':'#151e49');
}
function iColor(i){return [mint,pink,gold][i%3]}
paintTitle();
function ferris(p,x,y,r,t){
  const dark='#221d50';
  p.o(x,y,r,dark,2);p.o(x,y,r-2,'#ff6297');p.o(x,y,r-6,dark);
  for(let i=0;i<16;i++){
    let a=(i/16+t/50)*TAU,X=x+R(C(a)*r),Y=y+R(S(a)*r);
    p.l(x,y,X,Y,dark);p.l(x+1,y,X+1,Y,'#ffcc7b');
    p.b(X-4,Y,9,5,dark);p.b(X-3,Y+1,7,3,iColor(i));p.b(X-3,Y-1,7,1,dark);p.b(X-2,Y+5,5,1,dark);
    if((i+F(t*4))%3===0)p.tw(X,Y+1,milk,1)
  }
  for(let i of [-1,1]){p.l(x-1,y,x+i*14-1,63,dark,3);p.l(x,y,x+i*14,64,pink)}
  p.e(x,y,6,6,dark);p.e(x,y,4,4,gold);p.e(x,y,2,2,'#df366a');p.tw(x,y,milk,1);
}
function banner(p,t,friend,champion){
  p.paste(title);ferris(p,384,34,29,t);
  for(let i=0;i<3;i++){let a=t/5+i;bird(p,295+S(a)*19+i*12,18+S(a*2)*4+i*6,night,S(t*4+i)>0)}
  if(S(t*2)>.4)p.tw(454,25,milk,4);
  for(let i=0;i<12;i++)p.b(284+R(S(i*234)*13)+R(S(t*3+i)*8),65+i*2,2+i%4,1,i%2?gold:milk);
  if(friend)octo(p,313,78+S(t*3)*2,t,1,true);
  if(champion){
    const y=43+R(S(t*3)*2);
    p.p([[299,y],[307,y+5],[313,y-3],[319,y+5],[327,y],[323,y+13],[303,y+13]],night);
    p.p([[301,y+2],[308,y+7],[313,y],[319,y+7],[325,y+2],[322,y+11],[304,y+11]],gold);
    p.b(305,y+8,17,3,'#ec3f60');p.b(307,y+8,3,3,milk);p.b(316,y+8,3,3,milk);p.tw(313,y+6,milk,2)
  }
}
function tile(){
  const g=surface(40,40);g.b(0,0,40,40,'#0a102c');
  for(let y=0;y<=40;y+=10)for(let x=-10;x<50;x+=20){
    let a=x+(y%20?10:0);
    for(let i=-9;i<=9;i++)g.d(a+i,y+F(Math.abs(i)/4),'#16234a');
    g.b(a-3,y+3,7,1,'#111f43')
  }return 'url('+g.el.toDataURL()+')';
}
function icon(p,kind,on=false){
  const a=night,b=milk,x=gold,h=orange,q=mint,v=pink;
  let map={x,b,h,q,v,a,d:'#758bbb',u:'#448eba',y:'#ffeb8c',m:'#c33868'};
  const shapes={
    stick:['....aaa.....','...avvva....','...abvva....','...avvma....','....aaa.....','.....da.....','.....ba..vv.','..aaadaaaaa.','.abbbbbbbdba','adddddddddda','aauuuuuuuuaa','.aaaaaaaaaa.'],
    cup:['..aaaaaaaa..','..abyyxxha..','aaaxxyxxhaaa','axayxxxxhaxa','ahaxxxxhhaha','.aaaxxhhaaa.','...aaxhaa...','....axha....','....axha....','...ahhhha...','..ayyyyyha..','..aaaaaaaa..'],
    cam:['............','..aaaaaaa...','.abbbbdbda..','aaaaaaaaaaaa','adddaaadddda','addaquuaddda','addaubqaddda','addaquuaddda','adddaaadddda','aaaaaaaaaaaa','....a..a....','...a....a...'],
    book:['.aaaa..aaaa.','abbbbaabbbba','abbbbdabbbba','adddbdabddda','abbbbdabbbba','adddbdabddda','abbbbdabbbba','abbbbdabbbba','addddaadddda','auuuuaauuuua','.aaaaaaaaaa.','............'],
    crown:['............','.....xx.....','.x...xx...x.','xxx.xyyx.xxx','.xyxybbyxyx.','.xyyxyyxyyx.','.xxxxvvxxxx.','..hhhhhhhh..','..xyyyyyyx..','..hhhhhhhh..','............','............'],
    sound:['............','.....da.....','....bda.....','...bbda.....','.bdbbda.....','.bdbbda.....','.bdbbda.....','.bdbbda.....','...bbda.....','....bda.....','.....da.....','............']
  };
  p.c.clearRect(0,0,p.w,p.h);shapes[kind].forEach((row,j)=>[...row].forEach((ch,i)=>{if(ch!=='.')p.d(i,j,map[ch])}));
  if(kind==='sound'){if(on){p.b(8,4,1,4,q);p.b(10,3,1,6,q)}else{p.l(8,4,11,7,v);p.l(8,7,11,4,v)}}
}
function marquee(p,i){
  let [base,bright,pale,deep]=[['#a24235','#ffb235','#fff092','#76223a'],['#145797','#31f6f1','#b6fffa','#18346f'],['#942e6d','#ff619e','#ffc8ed','#6a225b']][i];
  p.b(0,0,p.w,p.h,base);p.b(2,1,p.w-4,p.h-3,deep);p.b(4,2,p.w-8,p.h-5,night);
  for(let j=7;j<p.w-5;j+=5){p.b(j,1,2,1,j%2?bright:pale);p.b(j,p.h-3,2,1,j%2?bright:pale)}
  for(let j=5;j<22;j+=4){p.b(1,j,1,2,pale);p.b(p.w-2,j,1,2,pale)}
  let name=['CHIP RAID','REEF RUSH','STAR POP'][i],x=F((p.w-width(name,2,2))/2)-1;
  p.text(name,x,8,2,base,1,2,2,2,base);p.text(name,x,6,2,[milk,pale,pale,bright,bright],0,2,2);
  for(let x of [12,p.w-13])p.tw(x,12,pale,3);
  p.b(0,p.h-1,p.w,1,deep)
}
const spriteCache={};
function sprite(name,w,h,draw){
  if(!spriteCache[name]){let p=surface(w,h);draw(p);spriteCache[name]=p}
  return spriteCache[name]
}
function gull(p,x,y,s=1,flap=false,flip=false){
  const q=sprite('gull'+flap,39,32,g=>{
    const a=navy,b='#9cd6f1',d='#5674a2';
    for(let i of [15,22]){g.b(i,24,3,7,a);g.b(i,28,6,3,a);g.b(i+1,25,1,5,orange);g.b(i+1,29,4,1,gold)}
    g.p([[1,13],[15,17],[16,23],[5,21]],a);g.p([[4,15],[15,18],[15,22],[6,20]],milk);
    g.e(18,19,12,8,a);g.e(18,19,11,7,b);g.e(19,18,10,6,milk);
    g.e(24,11,9,10,a);g.e(24,11,8,9,milk);g.b(19,16,10,5,milk);
    g.b(21,0,2,4,a);g.b(24,1,2,3,a);g.b(22,2,2,3,milk);
    g.e(27,9,2,3,a);g.d(28,8,milk);g.b(22,13,4,2,'#ff9b9d');
    g.p([[28,11],[33,11],[38,14],[38,16],[32,17],[29,19],[27,18]],a);
    g.p([[29,12],[32,12],[37,15],[29,15]],gold);g.b(29,15,8,1,orange);g.b(29,17,3,1,orange);
    if(flap){
      g.p([[18,17],[12,10],[0,4],[2,11],[4,12],[4,15],[7,15],[8,18],[14,21],[18,20]],a);
      g.p([[17,17],[11,11],[2,6],[3,10],[6,11],[5,13],[9,14],[9,16],[14,20],[17,19]],b);
      g.p([[17,17],[11,11],[4,7],[7,11],[10,12],[11,15],[16,18]],milk);
    }else{
      g.e(12,19,8,4,a);g.e(12,19,7,3,b);g.e(14,18,5,2,milk);g.b(4,17,5,2,d)
    }
  });p.paste(q,x-19*s,y-16*s,s,flip)
}
function chip(p,x,y,s=1,flip=false){
  const q=sprite('chip',11,14,g=>{
    g.p([[0,1],[4,0],[10,11],[9,13],[6,14],[4,13],[0,4]],'#702441');
    g.p([[1,2],[4,1],[9,11],[6,13],[1,4]],orange);
    g.l(2,2,7,11,gold,2);g.l(2,2,6,10,'#fffaae');g.b(2,2,2,1,milk)
  });p.paste(q,x-5*s,y-7*s,s,flip)
}
function crab(p,x,y,s=1,up=true){
  let q=sprite('crab'+up,28,21,g=>{
    const a=night,b='#ff4b57',d='#b72454';
    for(let j of [0,1]){
      let m=j?27:0,sg=j?-1:1;
      for(let i=0;i<3;i++){g.l(12*sg+m,13,m+(3+i*2)*sg,15+i*2,a,2);g.l(12*sg+m,13,m+(3+i*2)*sg,15+i*2,b)}
      let h=up?5:10;
      g.l(3*sg+m,h,m+9*sg,14,a,3);g.l(3*sg+m+1,h,m+9*sg+1,14,b);
      g.e(m+4*sg,h,4,4,a);g.e(m+4*sg,h,3,3,b);g.b(m+4*sg-1,h-4,2,4,night);g.b(m+4*sg-2,h,2,1,'#ff9580');
    }
    g.e(14,13,9,5,a);g.e(14,13,8,4,d);g.e(14,12,8,3,b);
    for(let i of [10,17]){g.e(i,8,3,4,a);g.e(i,8,2,3,milk);g.b(i,7,2,3,night)}
    g.b(12,13,4,1,a);g.d(11,14,a);g.d(16,14,a)
  });p.paste(q,x-14*s,y-10*s,s)
}
function sub(p,x,y,s=1,t=0){
  let q=sprite('sub'+(F(t*10)%2),46,31,g=>{
    const a='#1c133f',d='#c84f33',b='#ffaf29';
    g.b(17,1,5,10,a);g.b(18,2,3,7,orange);g.b(17,1,10,4,a);g.b(18,2,7,2,gold);g.b(24,0,4,6,a);g.b(25,1,2,4,pink);
    g.b(13,6,14,9,a);g.b(14,7,12,6,b);g.b(15,7,10,2,gold);
    let r=F(t*10)%2?6:3;
    g.b(1,18-r,4,r*2,a);g.b(2,19-r,2,r*2-2,'#67c7e9');
    g.b(0,16,9,5,a);g.b(1,17,7,3,orange);
    g.p([[5,8],[14,13],[14,24],[5,28]],a);g.p([[6,10],[13,13],[13,23],[6,26]],'#f15849');
    g.e(24,19,17,11,a);g.e(24,19,16,10,d);g.e(24,18,16,9,b);g.e(24,16,15,7,gold);
    g.b(16,10,12,2,'#fff39c');g.b(12,12,5,2,milk);g.b(13,25,19,1,orange);
    g.b(39,16,6,7,a);g.b(40,17,4,5,gold);g.b(43,17,1,5,milk);
    g.e(30,18,8,8,a);g.e(30,18,7,7,'#bb6538');g.e(30,18,6,6,'#ffe97b');g.e(30,18,5,5,a);
    g.e(30,18,4,4,'#23629f');g.e(30,17,4,3,'#34ccea');g.b(28,15,3,2,milk);g.d(27,17,milk);g.b(31,18,2,3,a);
    for(let i=0;i<3;i++)g.b(13+i*3,17,2,5,'#8e4835');
    g.b(18,26,8,1,a);g.b(19,26,5,2,pink);g.b(20,27,6,1,a)
  });p.paste(q,x-23*s,y-16*s,s)
}
function pearl(p,x,y,s=1){
  const q=sprite('pearl',15,15,g=>{
    for(const [a,b,r,k] of [[7,7,7,night],[7,7,6,'#9952bf'],[7,6,5,'#ff8fd5'],[6,6,4,'#ffdeef'],[5,5,2,'#fff']])g.e(a,b,r,r,k);
    g.b(9,8,2,2,milk);g.d(4,10,milk)
  });p.paste(q,x-7*s,y-7*s,s)
}
function mine(p,x,y,s=1,t=0){
  const q=sprite('mine'+(F(t*3)%2),25,25,g=>{
    for(let i=0;i<8;i++){
      let a=i*PI/4,u=11+10*C(a),v=11+10*S(a);
      g.l(11,11,u,v,night,3);g.b(u,v,3,3,'#ff577c');g.d(u,v,milk)
    }
    g.e(12,12,9,9,night);g.e(12,12,8,8,'#492953');g.e(12,11,7,6,'#785490');g.e(12,12,6,5,night);
    g.b(8,10,9,3,F(t*3)%2?'#ff3659':'#f6777d');g.b(12,10,2,3,gold);g.b(7,6,4,1,'#eeacde');
  });p.paste(q,x-12*s,y-12*s,s)
}
function star(p,x,y,s=1,kind=0,happy=false){
  const q=sprite('star'+kind+happy,33,32,g=>{
    let [base,face,shine]=[[orange,gold,'#fff9b4'],['#e53f86','#ff97c7','#ffe8fc'],['#329ce8',mint,'#deffff']][kind];
    for(let [r,dy,k] of [[16.4,1,night],[15,1,base],[13.2,0,face]]){
      const pts=[];for(let i=0;i<10;i++){let a=i*PI/5-Math.PI/2,d=i%2?r*.62:r;pts.push([R(16+C(a)*d),R(16+dy+S(a)*d)])}
      g.p(pts,k)
    }
    g.l(15,7,12,12,shine,2);g.b(7,13,6,1,shine);g.b(15,6,2,2,milk);
    for(let a of [12,20]){g.b(a-1,13,3,5,night);g.d(a,14,milk);g.b(a-2,19,4,1,'#ef6d7f')}
    g.b(15,18,3,1,night);if(happy){g.b(14,18,5,3,night);g.b(15,21,3,1,night);g.b(15,20,3,1,pink)}
  });p.paste(q,x-16*s,y-16*s,s)
}
const octoSprite=surface(74,49);
function octo(p,x,y,t,s=1,happy=false){
  let q=octoSprite,a=night,m='#fe6388',d='#c83573',l='#ffad9a';
  q.c.clearRect(0,0,q.w,q.h);
  for(let i=0;i<8;i++){
    let u=R(35+(i-3.5)*8.8),v=R(35+8*S(i*2+t*3));
    for(let [r,k] of [[4,a],[3,d],[2,m]]){
      for(let j=0;j<=13;j++){
        let f=j/13;
        q.e(36+(u-36)*f+3*S(f*PI*2+i),24+(v-24)*f+8*S(f*PI),r,r,k)
      }
    }q.b(u-1,v+2,3,1,l)
  }
  q.e(36,18,19,18,a);q.e(36,18,18,17,d);q.e(36,16,17,15,m);
  q.e(28,7,4,2,l);q.b(22,11,3,2,l);
  for(let i of [27,45]){
    q.e(i,19,5,6,night);q.e(i,19,4,5,milk);q.e(i+1,20,3,4,night);q.b(i,17,2,2,milk);q.b(i-3,26,6,2,l)
  }
  if(happy){q.e(36,25,3,3,night);q.b(34,26,5,2,pink)}else{q.e(36,25,3,3,d);q.e(36,25,2,2,night)}
  p.paste(q,x-37*s,y-24*s,s)
}
function foam(p,x,y,t,s=1){let u=y-S(t*2)*2;p.o(x,u,s,'#77f8ff');p.b(x-s+1,u-1,1,1,milk)}
function beach(p,poster=false){
  let w=p.w,h=p.h,y=F(h*.6),r=rng(232);
  p.bands(0,y,['#2d8acf','#319de3','#46bae8','#67daee','#8ae7fa','#b5ffff']);
  p.e(w*.76,h*.21,11,11,'#ffee92');
  for(let i=0;i<(poster?4:8);i++)cloud(p,r()*w,10+r()*(y-12),12+r()*16,'#ebffff','#aaeaf8');
  for(let i=0;i<w;i++){let d=F(5+3*S(i/10)+r()*3);p.b(i,y-d,1,d,'#4ba5ba')}
  p.bands(y,h-y,['#198fcf','#1678c2','#18c9d7','#1cb2c3','#fea653']);
  for(let i=0;i<80;i++)p.b(r()*w,y+r()*17,3+r()*8,1,i%3?'#57e5f3':milk);
  for(let i=0;i<w;i+=16){
    p.b(i,y-1,2,11,'#5d4260');p.b(i,y-1,2,1,milk)
  }
  p.b(0,y+3,w,2,'#71445c');p.b(0,y+3,w,1,'#ffce87');
  let deck=poster?h-13:h-25;
  p.b(0,deck,w,h-deck,'#dd7050');
  for(let j=deck;j<h;j+=5){p.b(0,j,w,1,'#693858');p.b(0,j+1,w,1,'#ffc96d');p.b(0,j+2,w,2,'#f39152')}
  for(let i=0;i<(poster?23:85);i++){let a=r()*w,b=deck+3+r()*22;p.b(a,b,r()*13,1,'#ba5550');p.d(a-2,b,night)}
  if(poster)party(p,0,-1,w-1,8);
  for(let i=0;i<(poster?2:5);i++){let u=F(w/(poster?2:5))*i+10;bird(p,u+2,15+S(i*5)*5,'#256397')}
}
function reef(p){
  let w=p.w,h=p.h,r=rng(28);
  p.bands(0,h,['#25c4d2','#139cca','#157db8','#185ca6','#224392','#28378c','#242773','#131950']);
  for(let a=1;a<8;a++){
    let x=F(w*a/7);
    p.p([[x,0],[x+10,0],[x-24,h*.65|0],[x-55,h*.65|0]],'#9cfcff19')
  }
  for(let i=0;i<120;i++)p.d(r()*w,r()*h,'#65b4db');
  for(let i=0;i<w;i+=3){let d=R(7+5*S(i/15)+r()*3);p.b(i,h-d,3,d,'#161949')}
  for(let i=0;i<w/4;i++){
    let x=r()*w,y=h-r()*6,k=['#126c8d','#1b8c91','#1a4e86'][i%3];
    for(let j=0;j<13;j++)p.b(x+S(j/3+i)*2,y-j,2,3,k)
  }
  for(let i=0;i<w/22;i++){
    let x=r()*w,y=h-10,k=i%2?'#bd4288':'#7f47b9';
    p.l(x,y,x-1,y-9,k,3);p.l(x-1,y-3,x+5,y-7,k,2);p.b(x+5,y-11,2,5,k);p.l(x-2,y-2,x-6,y-7,k,2);
    p.b(x-6,y-11,2,6,k);p.b(x-1,y-10,2,2,pink)
  }
  for(let i=0;i<w;i+=4)p.e(i,h-2,5,3+r()*3,i%8?'#231856':'#201344');
  for(let i=0;i<8;i++){let x=r()*w,y=r()*h*.8;p.e(x,y,3,1,'#154281');p.b(x-5,y-1,2,3,'#154281')}
}
function cosmos(p){
  let w=p.w,h=p.h,r=rng(55);
  p.bands(0,h,['#16113f','#201856','#311c72','#452087','#5f2893','#812e9b','#ac3897','#ed5789']);
  for(let i=0;i<175;i++){let x=r()*w,y=r()*h;if(i%16)p.d(x,y,i%3?'#d9bcef':'#933a99');else p.tw(x,y,i%2?mint:pink,1+i%2)}
  let x=R(w*.82),y=R(h*.25);
  p.e(x,y,14,14,'#a44bba');p.e(x-2,y-3,11,10,'#dd69bd');
  p.e(x-6,y-7,4,2,'#ffc4c8');p.e(x+3,y-6,3,2,'#cc58ae');
  for(let i=-26;i<27;i++)p.b(x+i,y+3-R(i*.27)+R(C(i/16)*3),1,2,'#ffc584');
  for(let i=0;i<w;i+=5)p.e(i,h+6,10,r()*13+4,'#612890');
  for(let i=0;i<w;i+=7)p.e(i,h+9,11,r()*12+4,'#281854')
}
function sky(p,i,poster=false){[beach,reef,cosmos][i](p,poster)}
const posters=[0,1,2].map(i=>{let p=surface(132,75);sky(p,i,true);return p});
function poster(p,i,t){
  p.paste(posters[i]);
  if(!i){
    chip(p,21,27+S(t*2)*3,1.35,true);chip(p,105,19+S(t*3)*2,1.4);chip(p,114,39+S(t*3+2)*2,.9,true);
    gull(p,60,37+S(t*3)*2,2,true);crab(p,104,59,1.36,S(t*4)>0);
    p.tw(24,14,gold,2);p.tw(94,26,milk,2)
  }else if(i===1){
    for(let j=0;j<10;j++)foam(p,6+(j*13)%44,(j*23+90-t*7%90)%90,t,j%3+1);
    p.p([[80,35],[132,13],[132,66],[80,40]],'#ffda7438');
    sub(p,53,35+S(t*2)*2,1.7,t);pearl(p,107,35+S(t*3)*3,1.55);
    p.tw(116,24,milk,3);p.tw(95,40,milk,2);mine(p,16,59,.86,t)
  }else{
    for(let k=0;k<4;k++)p.l(0,47+k*7,67,25+k*6,['#f358a5','#ffc04c','#a0f4ee','#6d76e1'][k],7);
    star(p,68,35+S(t*2)*2,2.1,0,true);star(p,25,20+S(t*4),.84,2);star(p,111,53+S(t*3),.95,1);
    p.tw(18,43,gold,3);p.tw(99,35,milk,2);p.tw(45,11,milk,2)
  }
}
function cabinet(p,x,y,t){
  p.b(x-20,y,40,58,night);p.b(x-18,y+2,36,54,'#30366a');p.b(x-16,y+3,32,12,'#ca4874');
  p.b(x-15,y+4,30,10,'#4e224b');p.center('04',y+5,1,gold,0,2,x);
  p.b(x-15,y+17,30,19,night);p.b(x-13,y+19,26,15,'#186184');
  for(let i=0;i<6;i++)p.b(x-13,y+20+2*i,26,1,'#247a92');
  p.center('2P',y+23,1,S(t*4)>0?mint:milk,0,2,x);
  p.b(x-22,y+38,44,6,night);p.b(x-20,y+39,40,2,'#ee6d84');p.b(x-12,y+34,2,5,night);p.e(x-11,y+34,2,2,pink);
  p.b(x+8,y+36,5,2,gold);p.b(x+2,y+36,4,2,mint);p.b(x-5,y+46,10,7,night);p.b(x-1,y+47,2,5,orange)
}
const deep=surface(292,128);reef(deep);
deep.b(0,0,292,128,'#06143989');
for(let x of [19,69,219,264]){
  deep.b(x,0,9,119,'#0e1840');deep.b(x,0,2,120,'#123b5b');deep.l(x,38,x+32,0,'#0c183e',5);
  for(let j=0;j<20;j++)deep.b(x+j%5,11+j*5,1,3,'#212455')
}
function camera(p,t,progress,raised,mode){
  p.paste(deep);
  if(raised>0){
    p.b(0,0,292,128,'#040f31aa');p.b(0,0,292,128,'#352869');
    p.bands(0,82,['#231753','#352568','#582e87','#98478f','#d8588c','#ff8073','#ffaa66']);
    p.e(144,70,43,43,'#ffd56d');
    for(let i=1;i<47;i++)p.d((51*i)%292,19*S(i*3)+23,'#ffe9a7');
    p.bands(82,46,['#444c9a','#343981','#2c275d','#151637']);
    for(let i=0;i<22;i++)p.b(106+(i*3)%77+S(t*4+i)*4,83+(i*7)%29,10,1,'#f77c7c');
    ferris(p,245,48,29,t);p.b(214,64,76,5,night);
    for(let i=220;i<292;i+=12)p.b(i,68,4,21,night);
    for(let i=0;i<3;i++)bird(p,57+16*i,32+S(i*2+t)*5,navy,i%2);
    p.b(0,106,292,22,'#441d48');
    for(let i=106;i<128;i+=5){p.b(0,i,292,1,'#e68860');p.b(0,i+1,292,1,'#9b4860')}
    party(p,0,0,97,13);party(p,97,0,98,13);party(p,195,0,97,13);
    const fall=R((1-raised)*110);
    cabinet(p,93,46+fall,t);octo(p,157,72+fall+S(t*4)*2,t,1.8,true);
    if(raised===1){
      let x=189,y=21+S(t*3)*2;
      p.b(x-2,y,53,22,navy);p.b(x,y+2,49,18,milk);p.p([[x+2,R(y+19)],[x+10,R(y+19)],[x,R(y+27)]],milk);
      p.center(mode==='duo'?'1P + 2P':mode==='versus'?'VS!':'2P?',y+7,1,night,0,1,x+24);
      for(let j=0;j<24;j++)p.b((j*35+14*t)%292,(123*j+t*29)%110,2,3,iColor(j))
    }
  }else{
    for(let j=0;j<3;j++){
      let color=progress[j]?iColor((j+2)%3):'#40517f';
      for(let k=0;k<110;k++){
        let x=145+(j-1)*((109-k)*.68+12)+S(k/11+j)*6;
        p.b(x-1,k,4,2,night);p.b(x,k,2,1,color);
        if(progress[j]&&F((k-t*30)%22)===0)p.tw(x,k,milk,2)
      }
    }
    for(let i=0;i<3;i++){
      const x=146+(i-1)*78;
      p.b(x-14,6,29,13,night);
      p.center(progress[i]?['LET','ME','UP!'][i]:'0'+(i+1),9,1,progress[i]?iColor((i+2)%3):'#bcccee',0,1,x);
      if(progress[i])p.b(x-13,18,27,1,iColor((i+2)%3))
    }
    cabinet(p,148,55,t);
    for(let i=0;i<3;i++){
      p.e(135+i*13,104,4,4,night);p.e(135+i*13,104,2,2,progress[i]?iColor((i+2)%3):'#47618a')
    }
    for(let i=0;i<52;i++){
      let x=F(i*3.1)+113,y=109+R(S(i*.26+t)*6);
      p.e(x,y,5,5,'#0a0c2e')
    }
    let y=79+R(S(t*2)*2);
    p.e(192,y,22,20,'#0a0c2e');p.b(174,y,37,22,'#0a0c2e');
    for(let x of [181,194]){
      let h=S(t*2.7)>.95?1:4;p.e(x,y,3,h,'#e0ffce');p.b(x-2,y-2,2,h+1,night)
    }
    for(let j=0;j<20;j++)foam(p,30+(j*39)%256,(j*33+170-(t*10)%170)%170,t,1+j%3);
  }
  p.b(6,6,56,13,'#050a24cb');p.b(10,10,5,5,S(t*4)>0?pink:'#fe264e');p.text('CAM 04',20,9,1,milk);
  p.b(213,110,73,12,'#050a24cc');p.text('28 AUG 2004',218,113,1,milk)
}
function preview(p,t,raised){
  p.bands(0,47,['#096682','#175779','#1c3970','#15194a','#10143d']);
  if(raised)octo(p,42,26+S(t*2)*2,t,.9,true);
  else{
    for(let a of [7,70]){p.b(a,0,4,47,night);p.l(a,17,a+12,0,night,3)}
    p.e(46,37,20,20,'#070d2b');p.b(24,38,44,9,'#070d2b');
    for(let j=0;j<15;j++){let x=22-j,y=41-9*S(j*.15+t*2);p.e(x,y,4,4,'#070d2b')}
    for(let x of [38,51]){p.e(x,30,3,S(t*2)>.93?0:4,mint);p.b(x-1,29,2,3,navy)}
  }
  for(let j=0;j<8;j++)foam(p,15+j*7,(j*13+53-t*8%53)%53,t,j%2+1);
  p.b(3,3,25,9,'#00031e99');p.text('LIVE',4,4,1,milk);p.b(73,5,4,4,pink)
}
return {Pen,surface,banner,icon,tile,marquee,poster,gull,chip,crab,sub,pearl,mine,star,octo,foam,sky,camera,preview,night,milk,gold,mint,pink,width}
})();

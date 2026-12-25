function paint(key) {
const c=document.createElement('canvas'), g=c.getContext('2d',{willReadFrequently:true});
const W=1600, H=1000, S=key==='basin'?1.7:0.73;
c.width=W*S;c.height=H*S;g.scale(S,S);
let seed=key.split('').reduce((s,k)=>s*7+k.charCodeAt(0),11)>>>0;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const r=(a,b)=>a+(b-a)*rnd(), pick=a=>a[Math.floor(rnd()*a.length)], {PI,abs,sin,cos,min,max,pow,sqrt,floor,round}=Math;
const clamp=t=>max(0,min(1,t)), lerp=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t);
const map=Float32Array.from({length:65536},rnd);
function noise(x,y=0){
 const X=floor(x), Y=floor(y), u=ease(x-X), v=ease(y-Y), i=X+Y*256;
 return lerp(lerp(map[i&65535],map[(i+1)&65535],u),lerp(map[(i+256)&65535],map[(i+257)&65535],u),v);
}
function fbm(x,y,o=6){
 let s=0,p=.5;
 for(let j=0;j<o;j++){s+=p*noise(x,y);let t=x*1.78-y*.98;x=t+25;y=t*.57+y*2.35+5;p*=.53}
 return s;
}
function fill(color){g.fillStyle=color;g.fill()}
function box(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function oval(x,y,a,b,color,rot=0){g.beginPath();g.ellipse(x,y,a,b,rot,0,2*PI);fill(color)}
function dot(x,y,a,color){oval(x,y,a,a,color)}
function line(x1,y1,x2,y2,color,width=1){g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.strokeStyle=color;g.lineWidth=width;g.stroke()}
function path(p,color,stroke,w=1){const a=new Path2D(p);if(color){g.fillStyle=color;g.fill(a)}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(a)}}
function poly(points,color){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();fill(color)}
function grad(y,a,stops,x=0,b=0){
 const t=g.createLinearGradient(x,y,b,a);stops.forEach((v,i)=>Array.isArray(v)?t.addColorStop(...v):t.addColorStop(i/(stops.length-1),v));return t;
}
function halo(x,y,size,c1,c2,c3){const t=g.createRadialGradient(x,y,0,x,y,size);[c1,c2,c3].forEach((z,i)=>t.addColorStop(i/2,z));dot(x,y,size,t)}
function light(x,y,size=3){
 halo(x,y,8*size,'#ffb041a8','#ff592c35','#ff4c1200');dot(x,y,size,'#ffee9d');box(x-3*size,y,6*size,.45,'#ffcca9b5')
}
function stars(n,cut){
 for(let i=0;i<n;i++){
 let x=r(0,W),y=r(0,cut),s=.28+pow(rnd(),6)*1.5;
 g.globalAlpha=r(.3,1)*(1-pow(y/cut,2));
 if(s>1.3){halo(x,y,s*6,'#acddff99','#78d2ff14','#b0d7ff00');line(x,y-3*s,x,y+3*s,'#ffffff8c',.48);line(x-2*s,y,x+2*s,y,'#ffffff8c',.55)}
 dot(x,y,s*.7,pick(['#e4f7ff','#fcebd2','#abdcff','#ffffff']));
 }g.globalAlpha=1;
}
function clouds(sx,sy){
 let layer=document.createElement('canvas');layer.width=W;layer.height=605;
 let l=layer.getContext('2d'),im=l.createImageData(W,605),a=im.data;
 for(let y=10;y<590;y++)for(let x=0;x<W;x++){
  const i=(x+y*W)*4, d=abs(x-sx), hh=clamp((y-60)/450);
  let u=x/260, v=(y+x*.04)/35, p=fbm(u*.8,v*.27,3),t=fbm(u*1.3+2,v+p*.94,6),n=.75*t+.25*p;
  let amount=clamp((n-.635+.096*hh+.035*d/760-.06*clamp((450-d)/400))*18)*clamp((y-15)/260)*clamp((585-y)/40);
  if(!amount)continue;
  const shade=clamp((.55-n)*6+hh*.75+.42+noise(u*10,v*15)*.085),warm=clamp((y-180)/260);
  a[i]=lerp(46+warm*85,96+warm*160,shade);
  a[i+1]=lerp(57+warm*22,113+warm*55,shade);
  a[i+2]=lerp(106+warm*18,178-warm*37,shade);
  a[i+3]=amount*(110+hh*105);
 }l.putImageData(im,0,0);g.drawImage(layer,0,0);
 for(let i=0;i<580;i++){
 const y=r(294,570), x=r(-300,W),w=pow(rnd(),4)*310+5;
 if(noise(x/350,y/4)<.52)continue;
 g.globalAlpha=r(.08,.44)*clamp((y-280)/150);
 oval(x,y,w,r(.27,1.3),pick(['#ffa67b','#ffd9ad','#fa8976','#ffce99']),-.01);
 }g.globalAlpha=1;
}
function pine(x,y,h,color,wind=0){
 g.save();g.translate(x,y);g.rotate(wind);
 g.beginPath();g.moveTo(-h*.009,3);g.lineTo(0,-h);g.lineTo(h*.009,3);fill(color);
 for(let j=0;j<2;j++){
 let sign=j?1:-1;g.beginPath();g.moveTo(0,-h);
 for(let k=0;k<1;k+=r(.015,.05)){
 const b=-h*(1-.89*k),w=sign*h*r(.05,.185)*pow(k,.76);
 g.lineTo(w*r(.08,.48),b);g.lineTo(w*.66,b+h*.025);g.lineTo(w*.62,b+h*.019);g.lineTo(w,b+h*r(.025,.083));g.lineTo(w*.52,b+h*.041);
 }g.lineTo(0,0);fill(color);
 }g.restore();
}
function ridge(points,amp,base,c1,c2,trees=0,k=1) {
 const offset=r(10,208),edge=[];
 let n=0;
 for(let x=0;x<=W;x++){
 while(n<points.length-2&&points[n+1][0]<x)n++;
 let [u,y]=points[n],[v,z]=points[n+1], h=lerp(y,z,(x-u)/(v-u));
 let f=fbm(x*.014*k,offset,8)-.515;
 edge.push(h+amp*f+r(-1.4,1.4));
 }
 g.beginPath();g.moveTo(0,base);edge.forEach((y,x)=>g.lineTo(x,y));g.lineTo(W,base);g.closePath();fill(grad(Math.min(...edge),base,[c1,c2]));
 g.save();g.clip();
 for(let i=0;i<4700;i++){
 let x=floor(r(0,W)),y=edge[x]+pow(rnd(),2)*130;
 let z=fbm((x+y*.6)/48,y/119+offset,4);
 if(z<.61)continue;
 g.globalAlpha=.007+z*.022;
 poly([[x,y],[x+r(-12,10),y+r(-5,15)],[x+r(10,46)*(x<760?1:-1),y+r(9,65)]],z>.73?'#c08898':'#131831');
 }
 g.restore();g.globalAlpha=1;
 if(trees){
 for(let x=0;x<1600;x+=r(.75,2.4)+trees*.039){
 const h=trees*(.12+noise(x/39,offset+30))*(.2+.8*rnd());
 if(h>1.5)pine(x,edge[floor(x)]+4,h,c1,r(-.075,.075));
 }}
 return edge;
}
function town(x,y,w,h,color,tone){
 const n=floor(w/4);
 for(let i=0;i<n;i++){
 let xx=r(x,x+w),bh=h*(noise(xx/55,y/15)+.15)*pow(rnd(),2)+2,bw=r(1.7,10);
 box(xx,y-bh,bw,bh,color);
 if(rnd()<.2)box(xx+bw*.4,y-bh*1.24,.8,bh*.25,color);
 for(let b=0;b<bh/3;b++)if(rnd()<.6)box(xx+r(0,bw),y-b*3,r(.5,2.4),.9,tone);
 }
}
function spire(x,y,h,ink,glint){
 let z=h/180;g.save();g.translate(x,y);g.scale(z,z);
 poly([[-8,2],[-3,-94],[-3,-135],[-1,-143],[1,-143],[3,-119],[4,-88],[9,2]],ink);
 box(-1,-180,1.8,53,ink);box(-5,-158,1,39,ink);box(5,-151,1,26,ink);
 for(let j of [89,92,95,118,123,136])box(-9,-j,18,1.7,ink);
 poly([[-22,-110],[-23,-119],[22,-119],[20,-110],[8,-105],[-10,-105]],ink);
 box(-15,-121,30,4,ink);box(-19,-116,36,2,glint);box(-14,-126,24,3,ink);
 for(let a=-16;a<18;a+=3)box(a,-116,.83,3,ink);
 for(let j of [-1,1]){
 line(0,-146,19*j,-118,ink,.68);line(0,-155,44*j,0,ink,.6);
 line(j*5,-88,j*22,0,ink,2.2);line(0,-95,j*27,-71,ink,1.2);
 box(17*j,-73,1.4,74,ink);box(21*j,-53,2,54,ink);
 }
 light(0,-180,1.6);light(20,-118,1.1);light(-21,-118,1.1);g.restore();
}
function train(x,y,scale,ink){
 g.save();g.translate(x,y);g.scale(scale,scale);
 for(let j=0;j<15;j++){
 let t=j*80;
 poly([[t,0],[t+15,13],[t+8,80],[t+25,80],[t+20,12],[t+34,0]],ink);
 box(t,0,80,3.8,ink);box(t,-3,80,1,ink);
 if(j%2===0){g.fillStyle=ink;box(t,-16,1,17,ink);line(t,-13,t+160,-13,ink,.55)}
 }
 for(let j=0;j<7;j++){
 let t=j*32+170;
 box(t,-10,31,6,ink);box(t+1,-9,29,2.8,'#ffc386');
 for(let i=0;i<30;i+=5)box(t+i,-9,1,3,ink);
 }light(393,-6,1.5);g.restore()
}
function birds(x,y,count,size){
 for(let i=0;i<count;i++){
 let a=x+r(-64,64), b=y+sin(a*.07)*12+r(-18,10), s=size*r(.42,1.3);
 g.save();g.translate(a,b);g.scale(s,s);g.rotate(r(-.38,.38));path('M-8 -3 Q-3 -3 0 0 Q4 -5 9 -4 Q4 -3 0 2 Q-3 -1 -8 -3','#2c2844');g.restore();
 }}
function basin(){
 const sx=739,sy=449,level=654;
 box(0,0,W,H,grad(0,level,[[0,'#09162d'],[.22,'#1c3559'],[.41,'#565684'],[.555,'#b67394'],[.68,'#fb9579'],[.81,'#ffc08a'],[1,'#ffde91']]));
 halo(sx,sy,550,'#ffaf5ece','#f685633c','#fa586800');
 stars(1100,380);
 // the two orbital tracks
 g.save();g.translate(841,660);g.rotate(-.322);
 for(let j of [0,5,21]){
  g.beginPath();g.ellipse(0,0,1390,435+j,0,PI,2*PI);g.strokeStyle=['#ffd5baad','#ffd4b453','#ffd1b955'][[0,5,21].indexOf(j)];g.lineWidth=j===0?.85:.5;g.stroke();
 }
 for(let t of [4.25,4.54,4.82,5.08]){let x=1390*cos(t),y=435*sin(t);dot(x,y,2,'#ffe8cd');halo(x,y,13,'#fff0c750','#ffbebf24','#ff838200')}
 g.restore();
 for(let i=0;i<5;i++){
 let x=r(450,1300),y=r(20,295),l=r(15,100);
 line(x,y,x+l,y-l*.47,grad(y,y-l*.47,['#fff3dfbf','#fff0e000'],x,x+l),.9);
 }
 halo(sx,sy,278,'#fff8a8','#ffb55568','#ff672000');
 dot(sx,sy,108,grad(sy-108,sy+108,['#ffffe4','#fff4bd','#ffd68a']));
 clouds(sx,sy);
 ridge([[0,410],[232,470],[393,405],[519,488],[577,476],[680,530],[770,551],[873,493],[896,518],[1035,396],[1165,431],[1404,400],[1600,325]],67,674,'#a16a80','#ffc080');
 ridge([[0,471],[288,481],[455,521],[535,512],[639,556],[763,583],[887,568],[994,515],[1123,455],[1243,522],[1600,425]],60,657,'#795d80','#fb9777',0,1.7);
 ridge([[0,400],[181,440],[350,512],[427,490],[515,544],[639,592],[737,617],[821,593],[908,576],[1042,530],[1178,537],[1358,440],[1600,409]],49,656,'#4e4b74','#dc8574',0,1.6);
 // A drowned city, just visible through the inversion.
 town(434,632,567,42,'#835974','#ffc886');spire(835,625,90,'#79536b','#fbb68b');
 town(604,648,373,40,'#644e69','#ef947a');town(477,653,543,22,'#554363','#ffd59b');
 ridge([[0,470],[195,502],[244,496],[393,554],[423,561],[535,613],[572,651],[625,693],[699,708],[795,706],[860,688],[917,632],[940,619],[991,595],[1129,518],[1240,509],[1472,442],[1600,432]],52,654,'#363b60','#87506b',6);
 train(381,629,.46,'#483952');
 // Water. Pick up the silhouettes and dissolve them in the ripples.
 const ref=document.createElement('canvas');ref.width=c.width;ref.height=c.height;ref.getContext('2d').drawImage(c,0,0);
 box(0,level,W,400,grad(level,1000,[[0,'#ee987b'],[.24,'#aa6781'],[.57,'#604c6d'],[1,'#182c49']]));
 g.globalAlpha=.48;
 for(let y=level;y<999;y++){
 let h=(y-level),off=(noise(y*.33)-.5)*(12+h*.36);
 g.drawImage(ref,0,(level-h*.99-r(-3,4))*S,W*S,S,-12+off,y,1624,1.2);
 }
 g.globalAlpha=1;
 for(let j=0;j<7600;j++){
 let x=r(0,W), y=level+pow(rnd(),1.42)*346, d=y-level;
 g.globalAlpha=r(.045,.5);
 let warm=abs(x-sx)<r(40,150)+d*.3;
 oval(x,y,r(1,15+d*.12)*rnd(),r(.23,.66)+d*.002,warm?pick(['#ff935b','#ffd47d','#ffcb8d','#ff9390']):pick(['#122645','#77475c','#b6929c','#ffbeab']));
 }
 for(let j=0;j<940;j++){
 let y=level+pow(rnd(),1.6)*305,d=y-level,x=sx+sin(y/14)*9+(rnd()+rnd()-1)*(88+d*.49);
 g.globalAlpha=r(.2,.93)*(1-d/311);
 box(x,y,r(2,27),r(.3,2.9),pick(['#ffef9f','#ffb452','#fff6cf']));
 }g.globalAlpha=1;
 g.save();g.beginPath();g.rect(0,0,639,685);g.rect(842,0,758,685);g.clip();
 ridge([[0,378],[140,437],[246,555],[344,564],[455,630],[543,650],[612,677],[720,695],[850,698],[1016,605],[1155,543],[1357,435],[1600,419]],47,685,'#1e2b4a','#504361',9);

 g.restore();
 birds(592,411,6,.83);birds(950,431,4,.65);
 function coast(side,base,points,c1,c2,amp,tree){
 g.save();if(side){g.translate(1600,0);g.scale(-1,1)}
 const last=points[points.length-1];g.beginPath();g.rect(0,0,last[0],base+1);g.clip();
 let edge=ridge(points.concat([[1600,base+100]]),amp,base,c1,c2,tree);
 g.restore();return edge;
 }
 coast(false,722,[[0,489],[106,493],[228,567],[326,589],[382,643],[558,687],[638,734]],'#1b2b48','#30334d',52,17);
 coast(true,745,[[0,405],[141,478],[296,551],[375,579],[431,642],[487,654],[600,715],[710,759]],'#172840','#393550',47,17);
 for(let [x,y,t] of [[349,719,255],[916,743,205],[910,681,132],[428,680,113]]){
 for(let j=0;j<72;j++){
 let xx=x+r(0,t),yy=y-r(1,5)+sin(xx*.05)*2;
 box(xx,yy,r(.5,3.1),1.1,pick(['#ffc47b','#fff7a4','#ff7675','#ec7e67']));box(xx+r(-3,3),y+r(2,10),r(1,4),.8,'#ffd38280');
 }}
 for(let j=0;j<500;j++){let x=r(0,W),y=r(693,970);box(x,y,r(1,54),.65,pick(['#fe9f8461','#ffb19048','#201d4327']))}
 // Station on the west bluff, with its radio masts.
 let edge=coast(false,823,[[0,511],[100,570],[226,592],[300,632],[378,668],[476,735],[521,752],[602,827]],'#101e35','#11223b',51,34);
 const ink='#111b31';spire(321,649,227,ink,'#f8ac75');
 for(let x of [198,261,283,350,380,396,443]){
 let a=edge[x],w=r(15,48),h=r(6,23);
 box(x,a-h,w,h+22,ink);box(x-4,a-h-1,w+5,3,ink);
 for(let k=1;k<w-2;k+=5)if(rnd()<.75)box(x+k,a-h+4,3.3,3,pick(['#ffbb7a','#f99f5f','#b6756c']));
 line(x+6,a-h,x+6,a-h-r(5,22),ink,1.6);
 }
 // Concrete legs, masts and aerials
 for(let x of [291,302,355,362]){
 let y=edge[x];box(x,y-48,2,61,ink);box(x-3,y-40,9,1,ink);box(x-5,y-37,13,1,ink);
 }
 for(let a of [-4,0,2]){
 path('M-10 '+(454+a)+' Q117 '+(602+a)+' 317 '+(528+a)+' Q407 '+(669+a)+' 554 '+(726+a),null,ink,1);
 }
 // A service car on its way down.
 g.save();g.translate(434,659);g.rotate(.66);box(-5,-1,12,3,ink);g.rotate(-.66);
 line(0,0,0,10,ink,1.3);box(-10,10,20,11,ink);box(-8,12,16,5,'#ffb178');
 box(-4,12,1.5,6,ink);box(2,12,1.5,6,ink);g.restore();
 box(551,718,4.8,80,ink);box(543,724,22,4,ink);light(553,719,2);
 coast(true,888,[[0,524],[174,584],[289,664],[385,726],[416,745],[467,752],[540,814],[688,900]],'#101d34','#15253c',64,51);
 // The mail boat.
 g.save();g.translate(698,754);
 for(let [x,y,a] of [[-18,0,62],[-25,3,44],[-52,-2,40]])oval(x,y,a,.55,'#fff0c590');
 poly([[-17,-5],[18,-6],[13,0],[-13,0]],'#271c32');box(-10,-11,15,7,'#352136');
 box(-11,-9,16,3,'#ffdd8f');box(-3,-9,2,4,'#291d32');box(-6,-19,1,8,'#261e30');
 light(-6,-19,1);oval(1,2,19,.7,'#593246');g.restore();
 // Foreground island
 for(let x=810;x<=913;x+=1.3){let t=(x-810)/103,h=pow(sin(t*PI),.8);pine(x,807,2+h*r(5,24),'#212239',r(-.1,.1))}
 oval(862,807,63,2,'#202641');
 coast(false,1020,[[0,636],[143,762],[329,800],[467,894],[584,924],[712,1040]],'#081323','#0b1628',56,89);
 coast(true,1020,[[0,671],[134,766],[193,799],[364,817],[439,862],[543,937],[622,955],[743,1050]],'#081323','#0a1525',70,110);
 for(let side of [0,1])for(let i=0;i<70;i++){
 let x=r(0,574);pine(side?W-x:x,1033, (586-x)*r(.15,.83),'#071221',r(-.1,.1))
 }
}
function finish(strength=8){
 const img=g.getImageData(0,0,c.width,c.height),a=img.data;
 for(let i=0;i<a.length;i+=4){
 const j=i>>2, x=(j%c.width)/c.width-.5, y=(j/c.width)/c.height-.5;
 const v=1-(x*x+y*y)*.33;
 const n=(rnd()+rnd()+rnd()-1.5)*strength;
 a[i]=a[i]*v+n;a[i+1]=a[i+1]*v+n;a[i+2]=a[i+2]*v+n;
 }
 g.putImageData(img,0,0);
}
function type(str,x,y,size,color,weight=600,family='Helvetica Neue',align='center'){
 g.textAlign=align;g.fillStyle=color;g.font=weight+' '+size+'px "'+family+'",Arial,sans-serif';g.fillText(str,x,y)
}
function cabin(x,y,w,h,tone,lit){
 box(x,y,w,h,tone);box(x-7,y-4,w+14,9,tone);
 for(let a=x+10;a<x+w-24;a+=(w-20)/Math.floor(w/44)){
 box(a,y+12,32,h*.57,lit);box(a+2,y+14,27,h*.42,'#fff5a939');box(a+19,y+8,2,h*.75,tone);
 }
}
function night(){
 const a='#0b1628',b='#16223a';
 box(0,0,W,H,grad(0,620,['#0d1533','#233767','#516290','#cb8994']));
 stars(850,512);halo(1171,234,303,'#ffecbe88','#ffd8a422','#ffd8a400');
 dot(1171,234,116,grad(118,346,['#fffdec','#ffe6ab']));
 for(let j=0;j<90;j++){const y=r(216,555);oval(r(180,1530),y,r(25,240),r(.3,2),'#f6c6d13d')}
 ridge([[0,410],[246,373],[623,501],[902,440],[1062,506],[1235,420],[1490,344],[1600,361]],98,633,'#363d6b','#a2788b',5);
 ridge([[0,396],[174,475],[285,462],[583,526],[642,501],[960,572],[1120,520],[1347,500],[1600,389]],49,634,'#202d53','#62577c',15);
 town(44,614,1415,35,'#242f4a','#f7a16d');spire(354,572,206,b,'#f2b97f');
 ridge([[0,463],[277,539],[541,595],[812,597],[991,595],[1258,589],[1402,534],[1600,491]],26,629,'#11233c','#17273f',21);
 box(0,629,1600,400,grad(620,1000,['#6677a3','#233f69','#0d1832']));
 for(let i=0;i<2900;i++){
 let x=r(-84,1620),y=r(628,1001),d=y-628;
 g.globalAlpha=r(.1,.78);
 box(x,y,r(6,72),r(.34,2.4),abs(x-1160)<r(4,148+d*.37)?pick(['#ffe09f','#b4c0dc','#475184']):pick(['#223964','#8d86a7','#0e244c']));
 }g.globalAlpha=1;
 for(let j=0;j<93;j++){
 const x=r(10,1600),h=r(.3,2);
 light(x,r(604,626),h);for(let i=0;i<11;i++)box(x+r(-6,6),632+i*r(3,8),r(2,9),r(.6,2),'#ffc98880')
 }
 // The ferry sits broadside against the north pier.
 g.save();g.translate(150,31);
 oval(552,735,486,15,'#0c1931c1');
 for(let i=0;i<310;i++){
 let x=r(199,970);
 box(x,r(743,931),r(5,55),r(.5,3.8),i%4?'#18294a9c':'#fcb76b96')
 }
 const hull='#151e35';
 path('M82 592Q280 639 789 601L1025 558Q992 673 897 725L201 725Q126 696 82 592Z',hull);
 path('M99 632Q321 664 791 629L1013 587L1006 602Q686 697 109 650Z','#b45e47');
 path('M192 701Q520 717 936 694L900 725H201Z','#752f38');
 box(246,473,520,133,'#a89985');cabin(239,474,546,132,'#25304b','#ffd786');
 box(224,455,566,19,'#101c33');box(227,455,560,5,'#c89567');
 cabin(491,361,218,87,b,'#fca75b');
 box(481,344,248,14,'#1a2437');box(544,301,6,46,b);box(594,247,6,97,b);box(570,273,51,5,b);box(583,261,23,4,b);
 path('M599 260 453 452M593 284 805 607M542 306 413 449',null,b,2.6);
 light(597,242,5);light(726,349,3.3);
 box(342,344,62,107,b);box(334,342,78,10,b);box(342,369,62,25,'#b55440');
 for(let i=0;i<11;i++){let x=i*69+158;line(x,618,x,565,b,5)}
 line(145,565,936,565,b,4);line(145,579,936,579,b,2);
 for(let j=0;j<4;j++){let x=233+j*163;dot(x,618,23,'#0a1427');dot(x,618,14,'#2b2e3b');dot(x,618,10,b)}
 for(let j=0;j<3;j++){let x=281+j*161;halo(x,523,126,'#ffa1463e','#ff99501c','#ff9d5800')}
 dot(826,558,18,b);box(814,571,26,34,b);box(839,580,22,6,b);light(859,585,7);
 type('Nº  8',863,659,29,'#ebd0a6',500);
 g.restore();
 poly([[0,854],[468,783],[1600,878],[1600,1000],[0,1000]],a);
 for(let i=0;i<20;i++)line(470+i*50,780,-730+i*160,1044,'#293249',5);
 for(let x of [133,1295,1483]){box(x,581,46,403,a);oval(x+23,582,24,7,'#47516a');box(x-2,615,51,31,'#45404c');box(x,626,47,5,'#0b1321')}
 path('M155 633Q738 935 1313 625Q1438 716 1504 624',null,'#0b1528',12);
}
function marina(){
 box(0,0,W,H,grad(0,511,['#779fa8','#b9d1c6','#ffe9b3']));
 dot(410,216,122,'#ffedb5');birds(664,147,8,2.1);
 ridge([[0,233],[240,309],[538,351],[798,296],[924,332],[1226,263],[1472,319],[1600,283]],68,485,'#587a88','#acaba2',12);
 town(0,457,1600,74,'#567282','#ffd8a8');
 box(0,458,1600,600,grad(458,1020,['#9db5ac','#418b99','#254b5f']));
 for(let j=0;j<2400;j++){
 let x=r(-103,1600),y=r(460,1000);oval(x,y,r(1,63),r(.5,2.2),pick(['#87a9a4','#fff0bb8e','#2447576e','#bdd6ad5c']))
 }
 for(let x of [61,236,1322,1481]){
 const h=r(267,427);
 line(x,500,x,h-236,'#3f5360',6);line(x,h-205,x+133,489,'#4e6770',2);
 poly([[x+14,h-201],[x+131,470],[x+11,459]],'#ffeed0');
 poly([[x-70,476],[x+173,476],[x+130,508],[x-21,508]],'#3a5466')
 }
 for(let x of [151,1257]){box(x,274,81,480,'#503b39');box(x,302,14,442,'#875741');oval(x+40,274,41,12,'#b08866');box(x,308,81,22,'#ddaa72')}
 g.save();g.translate(20,-58);g.rotate(.052);
 path('M70 447 Q575 377 1512 418L1326 663L394 774Z','#794b43');
 path('M88 450 Q596 387 1495 421L1361 575L321 585Z','#ac7152');
 for(let j=0;j<7;j++)path('M'+(219+j*170)+' 441l65 118',null,'#7d4939',18);
 path('M235 444L1420 423 1387 490 245 542Z','#463b3e');
 for(let x of [297,826,1221]){
 poly([[x,423],[x+120,419],[x+195,517],[x+47,537]],'#e4b16a');
 poly([[x+47,537],[x+195,517],[x+195,537],[x+47,555]],'#834738');
 }
 path('M70 430 Q632 609 1512 393Q1421 675 1281 729Q790 815 325 757Q133 664 70 430Z',grad(436,773,['#ffdf76','#edab3c','#bb6a39']));
 path('M326 757Q805 810 1280 726L1354 668Q893 754 265 710Z','#864433');
 path('M70 430 Q632 609 1512 393',null,'#593e37',26);path('M74 423 Q632 602 1507 387',null,'#ffc776',13);
 path('M108 498 Q697 665 1478 447M197 640Q726 769 1397 576',null,'#be742d',5);
 for(let t=0;t<400;t++){const x=r(310,1300);box(x,r(570,694),r(1,29),r(.8,2.5),'#d9822966')}
 const name='MARIGOLD';g.save();g.translate(0,73);
 for(let i=0;i<name.length;i++){
 const x=452+i*95,y=593-(x-609)*(x-609)*.000158;
 g.save();g.translate(x,y);g.rotate(-(x-609)*.00038);if(i===4)g.scale(-1,1);
 type(name[i],0,0,93,'#283f54',800,'Arial');g.restore();
 }g.restore();
 path('M1392 446Q1341 472 1428 538T1593 500',null,'#fff3c3',12);
 g.restore();
 poly([[0,780],[1600,855],[1600,1000],[0,1000]],'#69493f');
 for(let j=0;j<5;j++)line(0,800+j*64,1600,873+j*64,'#ac7655',55);
 for(let j=0;j<360;j++){const x=r(0,1600),y=r(833,1000);line(x,y,x+51,y+1.6,'#4d30321e',r(.3,4))}
 oval(272,893,188,30,'#452e3466');box(180,737,182,155,grad(720,899,['#d6b06c','#b39367','#714f46']));
 box(180,778,182,81,'#234463');type('07',271,842,61,'#f8cb70');oval(271,891,91,16,'#a58060');oval(271,738,91,19,'#ffe7b0');oval(271,738,83,15,'#233c56');
 line(276,739,416,563,'#78503b',18);line(276,739,323,678,'#253955',22);
 path('M-34 811Q71 769 109 835T399 949Q485 956 585 894',null,'#dfba80',24);
}

function dryingRoom(){
 const dark='#33283a',tile='#453044';
 box(0,0,W,H,grad(0,H,['#342539','#9e5e50','#693543']));
 box(90,25,1420,744,grad(0,799,['#6282a0','#f4ac84','#ffdf94']));
 dot(1051,414,163,'#fff5b9');halo(1051,414,398,'#ffe79d8d','#ffac735a','#ffa66b00');
 for(let i=0;i<60;i++)oval(r(0,1600),r(121,555),r(50,193),r(.3,4),'#fbb1a159');
 g.save();g.beginPath();g.rect(90,0,1420,768);g.clip();
 ridge([[0,319],[298,335],[595,487],[689,449],[830,485],[998,593],[1100,598],[1304,468],[1600,393]],73,760,'#815678','#efa485',5);
 ridge([[0,470],[228,505],[486,642],[881,630],[1040,663],[1293,587],[1600,533]],87,769,'#443451','#b46662',14);
 town(0,759,1600,93,'#5e3b52','#ffb073');
 spire(1208,714,251,'#573a49','#ffbe7a');
 g.restore();type('06',1278,309,178,'#8947449c',700);
 for(let x=69;x<=1550;x+=360){box(x,20,32,746,dark);box(x+30,20,3,736,'#df845d')}
 for(let y of [6,362,736]){box(70,y,1468,24,dark);box(76,y+23,1454,5,'#893f3c')}
 box(0,0,1600,43,dark);box(0,745,1600,37,'#512c35');box(0,776,1600,17,'#180f22');
 poly([[0,0],[103,0],[190,756],[0,900]],'#271c32');
 poly([[1600,0],[1505,0],[1410,754],[1600,1000]],'#241b2f');
 poly([[0,808],[1600,808],[1600,1000],[0,1000]],'#3a2231');
 for(let i=0;i<17;i++){let x=i*149-369;poly([[x,808],[x+133,808],[1.3*x-156,1000],[1.3*x-300,1000]],'#633544')}
 poly([[146,795],[1429,793],[1523,1000],[0,1000]],'#efa4674a');
 // A folded paper swallow.
 function paper(x,y,scale,angle,colors){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
 line(0,-29,0,8,'#6a4338',1.8);
 poly([[-52,-23],[-12,-5],[4,20],[-23,13]],colors[1]);
 poly([[-52,-23],[-14,-16],[14,9],[-8,2]],colors[2]);
 poly([[-18,9],[5,-41],[13,13]],colors[1]);
 poly([[5,-41],[20,3],[14,17]],colors[2]);
 poly([[-19,7],[20,-2],[42,-25],[28,14],[1,24]],colors[0]);
 poly([[-19,7],[15,11],[1,24]],colors[1]);poly([[42,-25],[51,-18],[37,-19]],colors[2]);
 g.restore()
 }
 for(let [row,n,top,plunge] of [[0,16,56,87],[1,14,146,153],[2,13,338,126]]){
 path('M-25 '+top+' Q780 '+(top+plunge*2)+' 1625 '+(top-30),null,'#472e3e',4);
 for(let i=0;i<n;i++){
 let t=(i+1)/(n+1),x=70+1464*t,y=top+4*t*(1-t)*plunge-30*t*t,h=r(47,113);
 line(x,y,x,y+h,'#54404a',1.45);
 paper(x,y+h,r(.66,1.12)+row*.16,r(-.48,.5),pick([['#ffecd3','#bd6858','#eda772'],['#ffc456','#974741','#e97f3c'],['#e78b70','#7c3d4c','#c8554d'],['#a8b7b6','#413b58','#70758a']]))
 }}
 // A small person in a red raincoat at the sill, turned away.
 oval(897,906,170,22,'#1b152874');
 box(824,778,43,118,'#281f30');box(902,799,35,102,'#281f30');
 path('M753 866Q784 808 779 707Q784 645 846 639L924 652Q955 660 981 762L1003 871Q877 899 753 866Z',grad(653,884,['#db5334','#ac322a','#712132']));
 path('M821 665L879 700 850 837 800 852Z','#90222a');
 path('M919 686Q976 736 1047 691L1065 711Q1007 792 942 797Z','#d34c30');
 oval(1052,691,24,17,'#8e4436');paper(1080,670,.83,-.2,['#ffecb3','#9e5550','#dc945e']);
 oval(870,601,73,77,'#37212d');dot(814,585,34,'#382130');dot(901,550,43,'#382130');
 path('M800 571Q858 502 928 559L937 590Q915 564 818 597L799 611Z','#5a3031');
 path('M767 690Q783 635 844 627Q919 613 952 676L919 719 817 722Z','#a22c33');
 path('M778 677Q815 605 926 648Q944 655 949 676Q891 652 808 690Z','#ee6530');
 path('M821 876Q759 874 795 907L868 906 867 886Z M900 877L896 916 974 912Q979 881 940 884Z','#211528');
 // Foreground baskets and the clock.
 for(let x of [-65,1320]){
 box(x,711,367,304,'#302137');box(x-10,693,386,32,'#1c162a');
 for(let a=0;a<8;a++)box(x+22+a*42,768,27,178,'#734349');
 path('M'+x+' 702 q27 -114 111 -74 q32 -79 112 -15 q79 -26 144 89 Z','#463349');
 }
 dot(246,140,82,'#392638');dot(246,140,70,'#f3c48d');dot(246,140,5,dark);
 for(let i=0;i<12;i++){let a=i*PI/6;line(246+cos(a)*55,140+sin(a)*55,246+cos(a)*64,140+sin(a)*64,dark,4)}
 line(246,140,256,178,dark,7);line(246,140,298,157,dark,4);
}
function facade(){
 const navy='#193950',deep='#162e3e';
 box(0,0,1600,1000,grad(0,690,['#4d899f','#bdcfc2','#ffd49c']));
 ridge([[0,379],[285,185],[532,333],[789,475],[1600,555]],98,738,'#618595','#9db5a8',12);
 town(0,656,1600,81,'#527687','#fdcb7a');
 box(0,726,W,302,grad(711,1000,['#486c73','#203750']));
 // The south stair and its crooked painted handrail.
 for(let j=0;j<12;j++){
 let q=pow(j/12,1.45),x=179-350*q,y=699+320*q;
 box(x,y,610+360*q,28+20*q,'#556773');box(x,y,635+336*q,4+12*q,'#a2a19a');
 }
 for(let i=0;i<5;i++){
 let x=301-i*69,y=594+i*61;box(x,y,12,177,navy)
 }
 line(0,873,346,557,navy,14);line(0,871,346,555,'#eb9d61',4);
 // Side planes of the tiled baths.
 poly([[336,129],[652,-26],[858,41],[839,908],[336,720]],'#3d5664');
 for(let i=0;i<23;i++){line(337,132+26*i,698,-16+40*i,'#91a6a730',3)}
 for(let i=0;i<6;i++)box(377+i*42,242-i*14,29,203,navy);
 g.save();g.transform(1,.03,0,1,0,-13);
 box(622,-62,1020,961,'#e1ccac');
 for(let j=-1;j<24;j++)for(let i=0;i<22;i++){
 let x=621+i*47,y=j*43;
 box(x,y,45,41,pick(['#e4d7b6','#e4d7b6','#ebd9b8','#d7ccaf','#deceac']));
 box(x,y,44,2,'#fffada88')
 }
 box(618,29,1000,63,navy);box(618,29,1000,12,'#275669');box(619,108,1000,144,'#17576b');
 box(620,256,1000,10,'#b76643');
 type('WASHHOUSE',994,219,94,'#eedbb3',700);
 box(1352,99,201,158,'#c45f39');type('06',1452,226,137,'#fff3cf',700);
 box(622,321,304,495,'#9b795a');
 box(642,354,265,321,'#1e3d53');box(655,366,239,286,'#2c6076');
 for(let j=0;j<4;j++)for(let i=0;i<3;i++)box(665+i*74,379+j*63,64,53,pick(['#609296','#76a2a2','#90aca0','#699399']));
 box(973,310,510,696,'#193648');box(992,331,477,92,'#102b3c');box(1017,348,431,54,'#ecab66');
 for(let x=1020;x<1446;x+=67)box(x,344,11,70,navy);
 for(let x of [994,1233]){
 box(x,436,228,468,'#357378');box(x+13,448,205,272,'#143543');
 box(x+24,464,183,245,grad(465,730,['#fcaa5d','#8a614c','#2b4952']));
 for(let j=0;j<5;j++)box(x+24,479+j*47,183,5,navy);
 box(x+17,731,192,87,'#235964');
 }
 box(1186,649,9,92,'#ebbc75');box(1264,649,9,92,'#ebbc75');
 // Enamel frequency plaque.
 box(609,677,332,141,'#7b5541');box(604,665,332,141,'#ebad61');
 box(612,673,315,125,'#153e55');type('HOUSE  BAND',771,714,34,'#edd3a0',600);
 type('96.3 MHz',771,777,58,'#ffecbc',700);
 for(let x of [624,915])for(let y of [686,788])dot(x,y,4,'#c9b797');
 box(1494,281,37,601,navy);box(1501,282,7,576,'#61847f');
 for(let j=0;j<7;j++)box(1487,312+93*j,54,9,deep);
 g.restore();
 poly([[621,824],[1600,858],[1600,1000],[539,1000]],'#364455');
 for(let j=0;j<4;j++){line(618-j*29,839+j*43,1600,878+j*43,'#cf9664',12)}
 path('M0 94Q199 302 708 38 M0 133Q358 328 787 53 M0 50Q306 202 661 59',null,deep,5);
 box(494,39,20,719,navy);box(446,124,111,12,navy);box(475,204,67,180,deep);type('6',508,273,46,'#ffda88');
 for(let j=0;j<4;j++)box(485,305+13*j,45,4,'#709399');
 line(516,144,699,101,deep,11);oval(678,105,66,21,deep);
 for(let i=0;i<82;i++){
 const x=r(20,618),y=r(585,865);if(x>292)oval(x,y,r(6,23),r(13,52),pick(['#243e47','#365b52','#517366','#ae9d5a']),r(-1,1))
 }
 birds(130,236,4,1.8);
}

if(key==='basin'){basin();finish(9)}
else if(key==='drying'){dryingRoom();finish(13)}
else if(key==='wash'){facade();finish(13)}
else if(key==='boat'){marina();finish(13)}
else if(key==='landing'){night();finish(12)}
return c.toDataURL('image/webp',.94);
}

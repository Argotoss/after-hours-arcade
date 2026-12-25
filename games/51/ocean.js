'use strict';
const canvas=$('sea');
let c=canvas.getContext('2d'),w,h,dpr,topSea,lowSea,scaleSea;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=n=>Math.min(1,Math.max(0,n)), mix=(a,b,k)=>a+(b-a)*k;
function resize(){
 dpr=Math.min(devicePixelRatio||1,2,Math.sqrt(4800000/(innerWidth*innerHeight)));
 w=innerWidth;h=innerHeight;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);c.setTransform(dpr,0,0,dpr,0,0);
 topSea=$('intro').getBoundingClientRect().bottom;
 lowSea=mode==='won'?$('end').getBoundingClientRect().top:$('play').getBoundingClientRect().top;
 scaleSea=Math.min(w/482,(lowSea-topSea)/230,2.4);
 paintReef();
}
function fill(path,color){c.fillStyle=color;c.fill(new Path2D(path))}
function stroke(path,color,size){c.strokeStyle=color;c.lineWidth=size;c.lineCap='round';c.lineJoin='round';c.stroke(new Path2D(path))}
function oval(x,y,a,b,color){c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
function gradient(y,z,...colors){const g=c.createLinearGradient(0,y,0,z);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function star(x,y,r,color){
 c.save();c.translate(x,y);c.scale(r,r);
 fill('M0 -1.5Q.09 -.09 1 0Q.09 .09 0 1.5Q-.09 .09 -1 0Q-.09 -.09 0 -1.5',color);c.restore();
}
function bubble(x,y,r,alpha){
 c.save();c.globalAlpha*=alpha;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.lineWidth=Math.max(.65,r*.08);c.strokeStyle='#affff9';c.stroke();
 oval(x-r*.32,y-r*.56,r*.26,r*.135,'#dffffe');oval(x+r*.27,y+r*.72,r*.18,r*.06,'#5be7ff');c.restore();
}
const body='M-153 -42 C-104 2 -63 -79 44 -79 C106 -79 151 -43 151 0 C151 47 95 76 34 76 C-53 76 -129 24 -153 -42Z';
function whale(x,y,s,t,flip=false,joy=0,song=0){
 c.save();c.translate(x,y);c.scale(flip?-s:s,s);c.rotate(Math.sin(t*.91)*.038*(1-joy)-joy*.05);
 const mist=flip?'#91bdf6':'#91f7ef',dark=flip?'#51489a':'#2f579e';
 // Paired fins, the forked tail and the ridge along the calf's back.
 fill('M-25 16 Q-78 93 -84 60 Q-81 17 -54 8Z',dark);
 c.save();c.translate(-143,-32);c.rotate(Math.cos(t*1.6)*.18);
 fill('M13 17 Q0 3 -17 -2 C-43 1 -68 -19 -72 -48 Q-27 -57 -6 -24 C-6 -46 13 -67 46 -68 Q47 -29 9 -10 Q6 -2 27 9Z',gradient(-68,10,mist,flip?'#8071d0':'#2aa8c2',dark));
 stroke('M-72 -48 Q-29 -57 -6 -24 Q-5 -58 45 -68','#bffff5',2.4);
 stroke('M-59 -40 Q-36 -39 -16 -18 M34 -56 Q11 -46 5 -24','#d1fffc77',2);
 c.restore();
 fill('M-73 -21 C-56 -37 -76 -52 -77 -58 Q-43 -66 -23 -40Z',gradient(-60,-29,mist,dark));
 fill(body,gradient(-80,71,mist,flip?'#7993e3':'#38b5d3',flip?'#5c58b3':'#2277b0',dark));
 c.save();c.clip(new Path2D(body));
 fill('M-166 -39 C-110 8 -69 12 -23 3 C34 -8 75 13 96 16 Q120 27 157 12 L169 95 H-168Z',gradient(6,89,'#f6fff0','#c7efe8','#72bbd3'));
 for(let i=0;i<8;i++){
 const a=-73+i*19;
 stroke('M'+a+' 5 Q'+[a-6,45,a+48,83].join(' '),'#4d96b34f',1.45);
 }
 fill('M-185 -65H170V-17 C115 1 99 23 71 8 C-7 -26 -69 41 -158 -26Z',gradient(-80,26,mist,flip?'#778cd5':'#3aa6ce',flip?'#4c52aa':'#215c9d'));
 for(let i=0;i<16;i++){
 const px=-101+i*11,py=-13-Math.sin(i*.165)*37;
 oval(px,py,2+(i*3)%5,1.8+i%3,'#cefefb93');if(i%3===0)oval(px-3,py+10,1.7,1.6,'#acfff8a8');
 }
 stroke('M-44 -52 Q25 -97 88 -66 M99 -62 Q111 -57 115 -52','#d6ffff72',6);
 stroke('M113 -39 Q121 -35 127 -24','#c7fbff66',4);
 c.restore();
 stroke('M-151 -41 C-104 2 -63 -79 44 -79 C98 -79 144 -48 150 -8','#c0fff6',2.6);
 // The near flipper waves in answer to each call.
 c.save();c.translate(-9,20);c.rotate(-.16+Math.sin(t*1.5)*.11+song*.43);
 fill('M10 1 C-5 34 -43 67 -77 53 Q-84 47 -64 29 Q-30 -8 -9 -5Z',gradient(-3,61,flip?'#6167ba':'#2876b5',dark,flip?'#9987fd':'#45cee0'));
 stroke('M8 6 Q-21 59 -69 55','#abfff597',1.85);
 for(let i=0;i<3;i++)oval(-41-i*8,33+i*3,2+i%2,1.5,'#b2f6f57e');
 c.restore();
 halo(61,14,24,'#ffb1b8aa');oval(60,14,12,5,'#ffb7abdb');
 if(joy>.45||Math.cos(t*1.8)>.996){
 stroke('M53 -2 Q64 -17 75 -2','#102944',4.6);
 }else{
 oval(65,-5,10,12,'#103964');oval(66,-5,8,10,'#081e3f');oval(69,-9,3.8,3.8,'#fff');oval(62,0,1.8,1.8,'#7ae3ef');
 }
 stroke('M53 -24 Q60 -30 67 -26','#255689',2.8);
 if(song>.03){
 oval(120,19,14,2+song*9,'#17345a');oval(120,20+song*5,9,song*3,'#f8899d');
 }else{
 stroke('M96 16 Q116 34 149 14','#163a65',3.3);
 stroke('M93 19 Q93 15 98 14','#163a65',2.5);
 }
 c.restore();
}
function jelly(x,y,size,t,hue){
 c.save();c.translate(x,y);c.scale(size,size);c.rotate(Math.sin(t)*.12);
 halo(0,0,58,hue+'4a');
 for(let i=-3;i<4;i++){
 const a=i*6,u=Math.sin(t*1.6+i*.87)*10;
 stroke('M'+a+' 2 c'+[u,13,-u,24,u*.8,38+i%3*4].join(' ')+'t'+[-u,14+i%3*3].join(' '),hue+'93',i%2===0?1:2.3);
 }
 c.scale(1+.055*Math.sin(t*2),1-.072*Math.sin(t*2));
 fill('M-25 3C-26 -34 26 -34 25 3 Q19 -1 13 4 Q6 0 0 5 Q-6 0 -13 4 Q-19 -1 -25 3Z',gradient(-25,5,hue,hue+'8c',hue+'26'));
 stroke('M-25 3C-26 -34 26 -34 25 3','#cdfffaaf',1.25);
 for(let i=-2;i<3;i++){
 stroke('M0 -24 Q'+[i*11,-20,i*9,2].join(' '),hue+'83',1);
 oval(i*10,3-Math.cos(i*3),2,2,hue);
 }
 oval(-8,-17,4,2,'#eeffffce');c.restore();
}
const dust=Array.from({length:145},()=>[Math.random(),Math.random(),Math.random()]);
function drifting(t){
 for(const [a,b,z] of dust){
 const x=a*w+Math.sin(t*.4+b*32)*10,y=(b*h-t*8*z+h*1000)%h;
 c.globalAlpha=.46+.22*Math.sin(t*1.4+a*88);
 if(z>.94)bubble(x,y,z*6,.68);
 else if(z>.87)star(x,y,2+z*2,'#b4fff7');
 else {if(z>.62)halo(x,y,8,'#4dffff44');oval(x,y,.4+z*1.65,.4+z*1.65,'#8efff0')}
 }
 c.globalAlpha=1;
}
function shoal(x,y,s,t,sign){
 c.save();c.translate(x,y);c.scale(s*sign,s);
 for(let i=0;i<12;i++){
 c.save();c.translate(-i*16-Math.sin(i*9)*33,Math.sin(i*8)*26+Math.sin(t*1.3+i)*5);
 c.rotate(Math.cos(t+i)*.15);c.scale(.54+i%3*.28,.54+i%3*.28);
 fill('M-6 0Q1 -7 11 0Q1 7 -6 0L-12 4Q-10 0 -12 -4Z','#002c50ae');
 stroke('M-4 -1Q3 -5 9 -1','#7be3e875',1);c.restore();
 }
 c.restore();
}
let moved=0,lastDraw=0,lastMode='';
function draw(ms){
 if(ms-lastDraw<1000/(still?20:50)){requestAnimationFrame(draw);return}
 lastDraw=ms;
 const win=mode==='won',t=still?1:ms/1000;
 if((lastMode==='won')!==win)resize();lastMode=mode;
 const s=Math.max(.15,scaleSea),y=(topSea+lowSea)*.5+7*s,unit=Math.min(w/810,h/690);
 c.drawImage(reef,0,0,w,h);
 drifting(t);
 shoal(w*(.23+Math.sin(t*.15)*.055),y-h*.085,unit,t,1);
 shoal(w*(.82+Math.cos(t*.17)*.067),y+h*.044,unit*.85,t,-1);
 jelly(w*.135,y+h*.09+Math.sin(t)*9,unit*1.14,t,'#93f5ff');
 jelly(w*.876,y-h*.09+Math.sin(t+.5)*7,unit*1.36,t+1,'#ffb0dd');
 jelly(w*.92,y-h*.04+Math.cos(t)*6,unit*.72,t*.91,'#dcabff');
 moved=mix(moved,round+(mode==='travel'?.8:0),still?1:.04);
 const a=win?clamp((ms-wonAt)/(still?1:2400)):0,k=a*a*(3-2*a);
 const size=Math.min(s,w/615),join=w*.5-64*size;
 const bx=mix(w*.5+s*(-16+17*moved),join-147*size*.57,k);
 const by=y+Math.sin(t*1.55)*6+10*k*size;
 const bs=mix(s,size*.57,k),pulse=flashAt?clamp(1-(ms-flashAt)/640):0;
 if(win){
 const mx=mix(w+225*size,join+147*size*.92,k);
 halo(join,y,230*size,'#ffe49955');
 whale(mx,by-size*6,size*.92,t+2,true,k,0);
 }
 halo(bx,by,185*bs,pulse?colors[glow]+'42':'#41ffec30');
 whale(bx,by,bs,t,false,k,pulse);
 if(!win){
 for(let i=0;i<5;i++){
 const j=(t*.22+i*.2)%1;
 bubble(bx+(151+Math.sin(j*10)*10+j*22)*bs,by+(12-j*107)*bs,(2+j*5)*bs,(1-j)*.8);
 }
 if(pulse){
 for(let i=0;i<3;i++){
 const r=(24+i*14+(1-pulse)*32)*bs;
 c.globalAlpha=pulse;c.beginPath();c.arc(bx+139*bs,by+10*bs,r,-.66,.35);c.lineWidth=2.7*bs;c.strokeStyle=colors[glow];c.stroke();
 }c.globalAlpha=1;
 }
 }else if(k>.62){
 c.save();c.translate(join,by-65*size);c.scale(size*k,size*k);c.globalAlpha=clamp((k-.62)*3);
 halo(0,0,58,'#ffb08099');fill('M0 13C-42 -14 -9 -28 0 -12C9 -28 42 -14 0 13','#ffeaaa');c.restore();
 for(let i=0;i<42;i++){
 const n=((ms-wonAt)/2700+i*.231)%1,r=n*205*size;
 c.globalAlpha=Math.sin(n*Math.PI)*k;star(join+r*Math.sin(i*15),by+r*.65*Math.cos(i*15)-n*55*size,(2+i%4)*size,colors[i%4]);
 }c.globalAlpha=1;
 }
 requestAnimationFrame(draw);
}
resize();window.addEventListener('resize',resize);requestAnimationFrame(draw);

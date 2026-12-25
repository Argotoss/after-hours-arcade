'use strict';
// The distant reef is painted only when the viewport changes.
let reef,seed=91;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function range(a,b){return a+rnd()*(b-a)}
function halo(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function ribbon(x,y,len,lean,width,color,light){
 c.save();c.translate(x,y);c.rotate(lean);
 const j=range(-.55,.55)*len;
 const mid='M0 0 C'+[j,-len*.33,-j,-len*.68,j*.25,-len].join(' ');
 fill(mid+' C'+[-j+width*2,-len*.68,j+width*1.6,-len*.33,width*.22,0].join(' ')+ 'Z',color);
 if(light)stroke(mid,light,.8);
 c.restore();
}
function fan(x,y,len,a,depth,col,tip){
 const endX=x+Math.sin(a)*len,endY=y-Math.cos(a)*len;
 stroke('M'+x+' '+y+' Q'+(x+Math.sin(a-.17)*len*.6)+' '+(y-Math.cos(a)*len*.51)+' '+endX+' '+endY,col,Math.max(.7,len*.17));
 if(depth>0){
 fan(endX,endY,len*range(.64,.83),a+range(-.58,.12),depth-1,col,tip);
 fan(endX,endY,len*range(.53,.84),a+range(.22,.72),depth-1,col,tip);
 }else{
 oval(endX,endY,1.8,2.4,tip);
 if(rnd()<.42)halo(endX,endY,9,tip+'78');
 }
}
function sponge(x,y,len,r,a){
 c.save();c.translate(x,y);c.rotate(a);
 const b=c.createLinearGradient(-r,0,r,0);
 ['#07314c','#127888','#124363','#091f44'].forEach((col,i)=>b.addColorStop(i/3,col));
 fill('M-'+r+' 0 Q-'+r*.55+' -'+len*.64+' -'+r+' -'+len+' L'+r+' -'+len+' Q'+r*.7+' -'+len*.55+' '+r*1.4+' 0Z',b);
 oval(0,-len,r,r*.44,'#4adbd7');oval(0,-len,r*.8,r*.32,'#083a59');
 for(let i=0;i<10;i++)oval(range(-r*.76,r*.6),-range(len*.23,len*.92),range(.5,1.7),2,'#83ddd97a');
 c.restore();
}
function wall(side,unit){
 c.save();if(side){c.translate(w,0);c.scale(-1,1)}
 const a=Math.min(w*.28,unit*.5);
 for(let layer=0;layer<3;layer++){
 const z=h*(side?.26:.32)+layer*h*.11,edge=(1-layer*.23)*a;
 const coast='M-10 '+z+' Q'+[edge*.23,z+14,edge*.31,z+h*.073].join(' ')+' T'+[edge*.54,z+h*.115].join(' ')+' Q'+[edge*.47,z+h*.19,edge*.78,z+h*.25].join(' ')+' T'+[edge*1.33,z+h*.51].join(' ')+' L'+[edge*1.7,h+16,-10,h+16].join(' ')+'Z';
 fill(coast,['#07547899','#06395bc0','#052844'][layer]);
 for(let i=0;i<18;i++){
 const x=rnd()*.8*edge,y=z+h*(.07+x/edge*.27);
 ribbon(x,y,range(.035,.145)*unit,range(-.3,.3),range(.004,.012)*unit,['#08628077','#09435eaa','#053354'][layer]);
 }
 }
 const s=unit/720;
 c.scale(s,s);
 const Y=h/s,wide=Math.min(260,w/s*.22);
 for(let i=0;i<28;i++){
 const x=range(-20,wide*.82);
 ribbon(x,Y-12,range(180,390)*(1-.55*x/wide),range(-.25,.25),range(7,22),'#075269','#13929759');
 }
 fan(wide*.27,Y-74,64,side?.22:.05,5,side?'#775297':'#ad4e71',side?'#f2a4ff':'#ffb399');
 for(let i=0;i<10;i++){
 const x=range(0,wide);
 sponge(x,Y-32,range(66,160)*(1-x/wide*.38),range(9,17),range(-.3,.37));
 }
 for(let i=0;i<55;i++){
 const x=range(-30,wide*1.4),l=range(34,164)*(1-.42*x/wide);
 ribbon(x,Y+8,l,range(-.67,.67),range(6,23),['#032539','#074362','#0b626f','#03263e'][i%4],'#167581');
 }
 fan(wide*.75,Y-8,43,.38,4,side?'#ac5184':'#7050a1',side?'#ff9ea9':'#b8b2ff');
 for(let i=0;i<36;i++){
 const x=range(-30,wide*1.45),y=Y+range(-27,12);
 oval(x,y,range(13,54),range(9,34),'#03162d');
 }
 for(let i=0;i<27;i++){
 const x=rnd()*wide*1.25,y=Y-range(8,55),r=range(1,3);
 halo(x,y,r*5,'#13ffc269');oval(x,y,r,r,'#76fbd7');
 }
 c.restore();
}
function paintReef(){
 seed=91;
 reef=document.createElement('canvas');reef.width=canvas.width;reef.height=canvas.height;
 const screen=c;c=reef.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
 const unit=Math.min(h,w*1.26);
 const g=c.createLinearGradient(0,0,0,h);
 [[0,'#136d87'],[.11,'#147f99'],[.35,'#0b5b81'],[.62,'#07365c'],[.87,'#061b3b'],[1,'#03132a']].forEach(([v,col])=>g.addColorStop(v,col));
 c.fillStyle=g;c.fillRect(0,0,w,h);
 halo(w*.5,h*.07,Math.max(w*.52,h*.56),'#54ffef55');
 halo(w*.5,h*.4,unit*.38,'#14fed535');
 for(let i=0;i<45;i++){
 const x=range(-w*.1,w*1.1),b=range(3,w*.09),off=(x-w*.58)*.44-unit*.11;
 fill('M'+[x,-2,x+b,-2,x+off+b*2.7,h*.72,x+off,h*.72].join(' ')+'Z',gradient(0,h*.72,'#b4fff90b','#6dfff605','#6dfff600'));
 }
 for(let i=0;i<360;i++){
 const x=range(-80,w+40),y=rnd()**2*unit*.115,b=range(10,unit*.16);
 c.globalAlpha=range(.11,.42)*Math.pow(1-y/(unit*.115),2);
 fill('M'+x+' '+y+'q'+[b*.35,-range(0,7),b,range(-5,5)].join(' ')+'q'+[-b*.36,range(0,9),-b,range(-2,3)].join(' '),'#aeffed');
 }
 c.globalAlpha=1;
 for(let l=0;l<3;l++){
 const base=h*(.68+l*.11);
 let p='M0 '+h;
 for(let i=0;i<=30;i++){
 const x=w*i/30;
 p+=' L'+x+' '+(base+h*(.14*Math.sin(Math.PI*i/30)+.021*Math.sin(i+3*l)+range(-.009,.009)));
 }
 fill(p+' L'+w+' '+h+'Z',['#0627478f','#041e3bb5','#05152a'][l]);
 }
 wall(false,unit);wall(true,unit);
 c=screen;
}

'use strict';
// Each layer is cut from a small palette of printed paper.
const navy='#1b3444', scarlet='#c74638', saffron='#ffc355', ivory='#fff0c3', mint='#53ac9e';
const box=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const oval=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
const turn=(deg,body)=>'<g transform="rotate('+deg+')">'+body+'</g>';
const pen=(weight,body,c=navy)=>'<g stroke-linecap="round" stroke-linejoin="round" stroke="'+c+'" stroke-width="'+weight+'">'+body+'</g>';
const line=(d,c=navy,w=2)=>pen(w,path(d,'none'),c);
const label=(x,y,s,size,col,spacing=2)=>'<text x="'+x+'" y="'+y+'" fill="'+col+'" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="'+size+'" letter-spacing="'+spacing+'">'+s+'</text>';
const spark=(x,y,s,c=ivory)=>group(x,y,s,path('M0-12Q1-2 9 0Q1 2 0 12Q-1 2-9 0Q-1-2 0-12Z',c));
function gradient(id,colors){return '<linearGradient id="'+id+'" x1="0%" y1="0%" x2="0%" y2="100%">'+colors.map((c,i)=>'<stop offset="'+100*i/(colors.length-1)+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>'}
function cloud(x,y,s){
return group(x,y,s,path('M-100 0Q-82-9-67-9Q-53-35-32-24Q-19-60 8-54Q32-50 37-30Q62-43 76-13Q99-14 119 0Z','#f8b08a')+path('M-100 0Q-85-7-68-8Q-45-21-19-11Q-2-36 17-28Q30-25 34-18Q68-24 81-9L122 0Z','#cf878b')+line('M-69 7H43M59 7H77','#ffc993',3));
}
function skyline(){
const sky=box(0,0,960,356,'url(#sky)')+many(98,i=>circle((i*587+7)%958,5+(i*137+i*i*17)%211,(i%3)*.52+.55,i%4?'#ffe6b1':'#fff6d8'))+many(15,i=>spark(60+i*181%870,15+i*113%148,.35+(i%3)*.19));
const moon=group(688,83,1,circle(0,0,66,'url(#halo)')+path('M13-37A40 40 0 1 0 41 16A35 35 0 0 1 13-37','#fff0ad')+spark(20,-10,1.1)+spark(34,-25,.52));
const hills=path('M0 266Q66 184 170 235Q300 175 406 249Q525 165 655 239Q812 155 960 237V362H0Z','#9c6376')+path('M0 267Q76 216 156 255T336 253T500 248T674 267T846 237T960 229V369H0Z','#544e68')+many(41,i=>group(i*25,308-30*Math.sin(i),1,path('M-21 43L-11 0 -18 0 -6-20 -13-20 0-58 13-20 6-20 18 0 11 0 22 43Z',i%3?'#324d60':'#376270')));
const clouds=cloud(48,151,.9)+cloud(358,148,.7)+cloud(788,183,1.37)+cloud(945,116,.69)+cloud(567,200,1.1);
return sky+moon+clouds+hills;
}
function wheel(){
const spokes=many(12,i=>turn(i*30,line('M0-128L0 0M-63-109L0-85 63-109','#334158',2.4)+line('M0-118L32-88 60-104','#f6b478',1.8)+circle(0,-123,4,'#ffe690')));
const rim=pen(5,circle(0,0,126,'none')+circle(0,0,105,'none'),'#314356')+pen(2,circle(0,0,116,'none'),'#ffcd79')+many(48,i=>turn(i*7.5,circle(0,-116,2.4,'#fff2bb')));
const cars=many(12,i=>group(126*Math.sin(Math.PI*i/6),-126*Math.cos(Math.PI*i/6),1,'<g class="cab">'+pen(2,path('M-11 13L-9-3H9L11 13Z','#ffe79c')+path('M-15 9H15L11 22Q0 27-11 22Z',[scarlet,mint,saffron][i%3])+path('M-15 0Q0-16 15 0Z',[scarlet,mint,saffron][i%3]))+line('M0 0V10',navy,1.5)+circle(0,16,2.5,ivory)+'</g>'));
return group(263,161,.96,line('M-74 178L0 0 74 178M-48 114H48','#2a4154',12)+line('M-74 178L0 0 74 178','#dc7257',4)+'<g id="wheel">'+rim+spokes+cars+'</g>'+pen(4,circle(0,0,23,scarlet))+circle(0,0,16,saffron)+spark(0,0,1.2));
}
function coaster(){
let track='M545 228C640 216 663 120 759 145S885 228 980 104';
return many(17,i=>{let y=228-84*Math.sin(i/5)-Math.max(0,i-12)*21;return group(552+i*27,y,1,line('M0 0V163L27 64M0 64L27 163','#49465c',3))})+line(track,'#2a4051',12)+line(track,'#de7b63',6)+line(track,'#ffde87',2)+group(703,147,1,turn(-16,many(3,i=>group(i*20,0,1,pen(2,box(-8,-13,19,12,scarlet,3))+circle(0,-17,5,navy)+circle(1,0,3,navy)))));
}
function garland(x,y,width,dip,count,flags){
const at=u=>dip*4*u*(1-u);
return group(x,y,1,line('M0 0 Q'+width/2+' '+dip*2+' '+width+' 0',navy,3)+many(count,i=>{
let u=(i+.5)/count;
return group(width*u,at(u),1,turn(Math.atan((4*dip-8*dip*u)/width)*57.3,flags?
pen(1.7,path('M-13 0L1 27 13 0Z',[scarlet,saffron,mint,ivory][i%4]))+line('M-8 3H8','#fff0b4',1.4):
box(-3,-1,6,8,navy,2)+circle(0,9,11,'url(#light)')+circle(0,9,4.7,i%3?'#ffeb91':'#fff6c1')+circle(-1,8,1.7,'#fff')))}))
}
function tent(){
let roof=pen(3,path('M-186 262Q-44 202 0 91Q45 199 186 262L161 289H-161Z','#ffde93'));
roof+=many(4,i=>{
let a=-186+93*i,b=a+46.5;
return path('M0 91Q'+a*.26+' 205 '+a+' 262L'+b+' 262Q'+b*.26+' 205 0 91',i%2?'#bc3b3a':'#d85140')
});
const walls=pen(4,path('M-166 259H166L183 368Q0 395-183 368Z','#f7c778'))+many(8,i=>path('M'+(-166+i*42)+' 260h22l'+(i-4)*4+' 113h-25Z','#b83f3d'));
const doorway=pen(3,path('M-87 372L0 257 87 372Z','#182f42')+path('M-4 254Q-13 304-76 318L-93 378-117 374-97 311Q-90 271-86 256Z',scarlet)+path('M4 254Q13 304 76 318L93 378 117 374 97 311Q90 271 86 256Z',scarlet))+line('M-97 313L-72 319M97 313L72 319',saffron,8);
const frills=many(12,i=>group(-186+i*31,260,1,pen(2,path('M0 0H31Q32 24 15 24Q0 24 0 0Z',i%2?'#ffdf95':'#c44537'))+circle(15,13,4,'#fff9c9')));
const flag=line('M0 97V43',navy,4)+pen(2.4,path('M0 48Q24 38 47 54L80 50Q65 62 77 73Q47 82 24 69L0 70Z',scarlet))+spark(21,58,.65)+circle(0,41,5,saffron);
return group(480,0,1,flag+walls+doorway+roof+frills+pen(4,path('M-107 224Q-59 218-30 205Q0 186 30 205Q59 218 107 224L97 265Q0 251-97 265Z','#245967'))+label(0,245,'BIG TOP',31,ivory,3)+spark(-83,241,.67,saffron)+spark(83,241,.67,saffron)+spark(0,210,.56,saffron));
}
function booth(right){
const trim=right?'#327b7c':'#b84038',dark=right?'#205462':'#823344',roof=right?'#ff8b67':'#ffc257';
const planks=pen(3,box(-115,236,230,141,dark,5)+box(-102,244,204,82,'#1c3948'))+box(-113,337,226,40,trim)+many(10,i=>line('M'+(i*22-99)+' 339v34',dark,2))+pen(3,box(-126,325,252,13,'#ffce7e',3));
const stock=right?many(6,i=>group((i<3?-94:48)+(i%3)*23,321,1,line('M0 0V-30','#fac47e',3)+pen(1.7,circle(0,-30+(i%2)*9,11,['#f56967',mint,saffron][i%3]))+line('M-6 '+(-31+i%2*9)+'q3-10 10-2t-6 6','#fff0c8',2))):many(2,i=>group(i?65:-65,295,1,turn(i?8:-9,box(-23,-20,46,40,'#edc781',2)+box(-17,-13,34,4,scarlet)+spark(0,1,.6,scarlet)+box(-15,10,30,3,'#984c3f'))));
const canopy=pen(3,path('M-136 247L-99 198H99L136 247Z',roof))+many(9,i=>{let a=-99+22*i,b=-135+i*30;return path('M'+a+' 198h22L'+(b+30)+' 247h-30Z',i%2?ivory:trim)+group(b,247,1,pen(2,path('M0 0H30V5Q15 34 0 5Z',i%2?'#eec280':dark))+circle(15,8,3.8,ivory))});
const sign=pen(3,box(-98,159,196,51,ivory,16)+box(-91,165,182,39,trim,12))+label(0,194,right?'TREATS':'TICKETS',27,ivory)+spark(-76,184,.62,saffron)+spark(76,184,.62,saffron)+many(2,i=>group(i?111:-111,0,1,line('M0 221V152',navy,4)+pen(2,path('M0 155L32 167 0 180Z',right?scarlet:mint))+circle(0,152,4,saffron)));
return group(right?790:170,0,1,planks+stock+canopy+sign);
}
function stand(i){
const base=oval(0,397,63,10,'#b67b50')+pen(3,path('M-34 334H34L42 395Q0 405-42 395Z','#b9473d'))+many(5,j=>path('M'+(-32+j*14)+' 345l7 21 7-21Z','#fbd27d'))+pen(3,box(-45,330,90,14,ivory,6))+line('M-38 387Q0 393 38 387',saffron,4)+spark(0,375,.69);
return group([170,790,480][i],0,1,base+'<g id="item'+i+'">'+circle(0,302,51,'url(#halo)')+group(0,302,1.15,item(i))+spark(-31,289,.72)+spark(28,304,.53)+'</g>');
}
function foreground(){
return many(3,i=>group(i===0?0:i===1?960:716,i===2?591:563,i===2?.8:1,many(13,j=>group((j-6)*17,-(j%3)*7,1,turn(j*31-170,pen(2,path('M0 4Q-33-23 0-56Q29-26 0 4Z',j%3?'#204f54':'#337068'))+line('M0 0V-43','#478c72',2))))+many(7,j=>circle(j*23-63,-6-j*17%27,4,j%2?'#ff9b60':saffron))))+garland(-35,487,300,75,9,true)+garland(685,559,325,-32,10,true);
}
function art(){
let defs='<defs>'+gradient('sky',['#203e5d','#427891','#df8982','#ffcf80'])+gradient('road',['#f1bb78','#e6a668','#cf7651'])+'<radialGradient id="halo"><stop stop-color="#fff3a1" stop-opacity=".83"/><stop offset="1" stop-color="#ffe97c" stop-opacity="0"/></radialGradient><radialGradient id="light"><stop stop-color="#ffe364"/><stop offset="1" stop-color="#ffcd1b" stop-opacity="0"/></radialGradient><pattern id="grain" width="93" height="89" patternUnits="userSpaceOnUse">'+many(150,i=>circle(i*1531%93,i*i*391%89,i%4*.22+.28,i%2?'#27192b':'#fffee0'))+'</pattern></defs>';
let bed=box(0,356,960,209,'url(#road)')+path('M0 413Q485 368 960 410V429Q468 393 0 449Z','#f6c884')+path('M0 485Q520 432 960 470V499Q500 473 0 515Z','#efb373')+many(85,i=>group((i*251)%960,397+(i*i*31+29*i)%160,1,turn(i*37,box(0,0,4+i%6,2+i%3,['#bf6d4c','#fcd887','#549c88','#c65044'][i%4],1))))+many(20,i=>oval(i*167%960,397+i*73%158,9+i*13%31,1.4,'#c27a50'));
let back=skyline()+coaster()+wheel()+bed+tent()+booth(false)+booth(true)+garland(-45,-8,525,65,21,false)+garland(480,-8,510,76,21,false)+garland(-12,61,237,53,8,true)+garland(751,35,246,57,8,true);
$('scene').innerHTML=defs+back+'<g id="event"></g>'+many(3,stand)+'<g id="cast">'+[1,0,2].map(actor).join('')+'</g>'+foreground()+box(0,0,960,560,'url(#grain)').replace('<rect','<rect opacity=".12" pointer-events="none"')+'<g id="evidence" pointer-events="none"></g>';
}
function actor(i){
let tail=i===0?pen(3,path('M-16-29Q-66-12-63-72Q-44-57-14-55Z',fur[i]))+path('M-61-69Q-58-47-51-43L-48-51-40-54Z',ivory):i===1?pen(2,circle(-25,-33,12,ivory)):'';
return '<g id="actor'+i+'">'+oval(0,0,43,9,'#74433166')+'<g id="walk'+i+'">'+tail+many(2,j=>'<g id="leg'+i+j+'">'+line('M'+(j?13:-13)+'-33v27',navy,9)+oval(j?17:-17,-5,13,6,navy)+'</g>')+pen(3,path('M-19-72Q-28-61-27-23Q0-15 27-23Q28-61 19-72Z',coats[i])+path('M-19-64Q-35-56-32-43L-22-41M19-64Q35-56 32-43L22-41',coats[i])+circle(-29,-42,7,fur[i])+circle(29,-42,7,fur[i]))+path('M-20-64L-9-49 0-58 9-49 20-64Z',ivory)+circle(0,-43,3,saffron)+circle(0,-31,3,saffron)+group(0,-86,1,head(i))+'<g id="loot'+i+'"></g></g></g>';
}

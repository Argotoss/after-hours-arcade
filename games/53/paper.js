'use strict';
function drawRoad(){
 const path=new Path2D();
 points.forEach((p,i)=>{if(i%3===0)path.lineTo(p.x,p.y)});
 path.closePath();
 function stroke(w,color){bg.strokeStyle=color;bg.lineWidth=w;bg.stroke(path)}
 bg.lineJoin='round';
 // An offset strip forms the folded edge. Two lifted sections cast longer shadows.
 bg.save();bg.translate(0,6);bg.shadowColor='#652b1699';bg.shadowBlur=10*ratio*scale;bg.shadowOffsetY=3*ratio*scale;
 stroke(91,'#b48455');bg.restore();
 const hills=[.13,.58];
 for(let f of hills){
  bg.save();
  for(let n=0;n<2;n++){
   bg.beginPath();
   for(let j=-150;j<=150;j+=3){let p=at(f*length+j);bg.lineTo(p.x,p.y+(n?15:23)*Math.cos(j*Math.PI/300))}
   bg.strokeStyle=n?'#bc8f5c':'#66351945';bg.lineWidth=n?91:87;bg.stroke();
  }
  bg.restore();
 }
 stroke(94,'#e0c290');stroke(91,'#fffbee');stroke(81,'#e4523c');
 bg.setLineDash([17,17]);stroke(81,'#fff8df');bg.setLineDash([]);stroke(67,'#fff8df');
 stroke(62,'#364c57');stroke(58,'#fcf3dc');
 stroke(39,'#f3ead2');stroke(10,'#fffdf1');stroke(8,'#b9a98b');stroke(5,'#233649');
 // Each join is the overlap of two sheets of card.
 for(let d=112;d<length;d+=247){
  bg.save();place(bg,at(d));bg.rotate(.065);
  bg.fillStyle='#77583329';bg.fillRect(-3,-45,3,90);
  bg.fillStyle='#fffef9aa';bg.fillRect(0,-45,1.2,90);bg.restore();
 }
 for(const f of hills){
  for(let j=-150;j<=153;j+=3){
   let p=at(f*length+j);
   bg.save();place(bg,p);let shade=Math.sin(j*Math.PI/150);
   bg.fillStyle=shade>0?'rgba(152,101,46,'+(.18*shade)+')':'rgba(255,255,255,'+(-.26*shade)+')';
   bg.fillRect(-1.6,-45,3.8,90);bg.restore();
  }
 }
 // Printed speed arrows on straights and reflective amber turn markers.
 for(let d=79;d<length-65;d+=92){
  const p=at(d),bend=Math.abs(p.k)>.006;
  if(!bend&&Math.abs(at(d+55).k)<.006&&d%184>92)continue;
  bg.save();place(bg,p);
  for(const side of [-1,1]){
   let y=side*17;
   bg.strokeStyle=bend?'#dd7e38':'#298f89';bg.lineWidth=4;bg.lineCap='round';
   for(let x=-7;x<11;x+=10){
    bg.beginPath();bg.moveTo(x-3,y-5);bg.lineTo(x+2,y);bg.lineTo(x-3,y+5);bg.stroke();
   }
  }
  bg.restore();
 }
 bg.save();place(bg,at(0));
 for(let x=-1;x<2;x++)for(let y=-4;y<4;y++){bg.fillStyle=(x+y)%2?'#253749':'#fff';bg.fillRect(x*8-4,y*8,8,8)}
 for(const y of [-39,39]){box(bg,-12,y-5,24,10,1,'#153f51')}
 bg.restore();
 // Small pinned paper flags sit off the driving surface.
 bg.save();place(bg,at(0));bg.translate(0,-48);bg.rotate(-.27);
 bg.shadowColor='#69351b77';bg.shadowOffsetY=3;box(bg,-3,-49,6,56,3,'#49362c');
 bg.shadowColor='transparent';
 for(let i=0;i<5;i++)for(let j=0;j<3;j++){
  const wave=Math.sin(i*1.1)*2;
  box(bg,3+i*7,-47+j*7+wave,7.4,7.4,0,(i+j)%2?'#fffcee':'#24394a');
 }
 box(bg,-5,-54,10,10,5,'#ec4d36');bg.restore();
}
function car(d,ghost){
 const c=ctx,p=at(d);c.save();place(c,p);
 if(ghost)c.globalAlpha=.48;
 else{c.translate(0,Math.sin(spin*5)*13+bank*14);c.rotate(bank+spin*2*Math.PI/.62)}
 c.scale(1.24,1.24);
 const dark=ghost?'#07545e':'#8c2f26',body=ghost?'#17bdbb':'#f4432b';
 c.shadowColor='#47241499';c.shadowBlur=4*scale*ratio;c.shadowOffsetY=4*scale*ratio;
 box(c,-25,-14,51,28,10,dark);
 for(const x of [-19,9])for(const y of [-18,9])box(c,x,y,13,9,2,'#192e40');
 c.shadowColor='transparent';
 for(const x of [-19,9])for(const y of [-17,14])box(c,x+2,y,9,3,1,'#4c5459');
 box(c,-24,-14,49,26,10,body);
 box(c,-24,-5,49,8,1,'#fff7dd');box(c,-24,-2,49,2,1,body);
 box(c,-18,-13,34,2,1,ghost?'#c3fff4':'#ff9679');
 box(c,-13,-12,23,22,6,'#233c4d');box(c,3,-10,5,18,3,'#8dc1bc');
 box(c,4,-9,2,9,1,'#cff6ea');box(c,-10,-10,12,18,4,body);
 box(c,-8,-9,8,2,1,ghost?'#91eddd':'#ff8760');
 for(let y of [-10,4]){
  box(c,19,y,5,5,2,'#ffe889');box(c,-24,y,3,4,1,'#feaa50');
 }
 box(c,11,-7,11,11,5.5,'#fff6dc');c.fillStyle='#1f4051';c.font='900 9px Arial';c.textAlign='center';c.fillText('7',16.5,1.7);
 // The brass key turns as the spring unwinds.
 c.save();c.translate(-5,-1);c.rotate(.17);
 box(c,-2,-23,4,25,2,'#764326');box(c,-1,-23,2,24,1,'#ffcb51');
 c.scale(.45+.55*Math.abs(Math.cos(d*.025)),1);c.lineWidth=4;c.strokeStyle='#8c5927';
 for(let x of [-5,5]){c.beginPath();c.arc(x,-23,5,0,7);c.stroke()}
 c.lineWidth=2.2;c.strokeStyle='#ffcf54';
 for(let x of [-5,5]){c.beginPath();c.arc(x,-24,5,0,7);c.stroke()}
 c.restore();c.restore();
}

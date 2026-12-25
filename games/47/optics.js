(() => {
  'use strict';
  const TAU=Math.PI*2;
  const clamp=x=>Math.max(0,Math.min(1,x));
  window.drawOptics=function(c,board,t,ms,lit,hint,reel,reduce){
    const {palette:color,X,Y,mirrors,goals,sources,mix,rays,tips}=board;
    function line(x,y,a,b,w,ink){
      c.strokeStyle=ink;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();
    }
    function circle(x,y,r,ink,w=0){
      c.beginPath();c.arc(x,y,r,0,TAU);
      if(w){c.lineWidth=w;c.strokeStyle=ink;c.stroke()}else{c.fillStyle=ink;c.fill()}
    }
    function path(points,ink,w=0){
      c.beginPath();c.moveTo(points[0],points[1]);
      for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
      c.closePath();
      if(w){c.strokeStyle=ink;c.lineWidth=w;c.stroke()}else{c.fillStyle=ink;c.fill()}
    }
    function gradient(x,y,a,b,stops){
      const g=c.createLinearGradient(x,y,a,b);
      stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g;
    }
    function halo(x,y,r,ink,opacity){
      c.save();c.globalAlpha*=opacity;
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,ink);g.addColorStop(1,ink+'00');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
    }
    function star(x,y,r,ink){
      path([x,y-r,x+.19*r,y-.21*r,x+.8*r,y,x+.19*r,y+.21*r,x,y+r,x-.19*r,y+.21*r,x-.8*r,y,x-.19*r,y-.21*r],ink);
    }
    function brass(r){return gradient(-r,-r,r*.25,r,['#fff0b0','#a06533','#fbd991','#704123','#d6a764'])}
    function rim(radius){
      const r=radius;
      circle(0,4,r+2,'#030610ac');circle(0,0,r+1,'#291622');circle(0,0,r,brass(r));
      circle(0,0,r-3,'#291e20');circle(0,0,r-5,'#ba854c',1);
      circle(0,0,r-6,gradient(-8,-r,8,r,['#344356','#0d1729','#0a0c1a']));
    }
    function glyph(k,r,ink){
      if(k===1)path([0,-r,r*.92,r*.75,-r*.92,r*.75],ink,2.4);
      if(k===2)path([-r*.72,-r*.72,r*.72,-r*.72,r*.72,r*.72,-r*.72,r*.72],ink,2.4);
      if(k===4)circle(0,0,r*.8,ink,2.4);
    }
    function projector(s){
      const ink=color[s.color];
      c.save();c.translate(X(s.x),Y(s.y));c.rotate(Math.atan2(s.dy,s.dx));
      halo(0,0,56,ink,.23);
      path([-33,-19,-25,-25,7,-25,14,-17,14,17,7,25,-25,25,-33,19],brass(25));
      path([-30,-16,-23,-22,5,-22,12,-15,12,15,5,22,-23,22,-30,16],gradient(0,-22,0,22,['#595060','#1d2332','#0c101c']));
      for(let i=-1;i<=1;i++)line(-25,i*6,-20,i*6,2,'#b99162');
      path([7,-12,28,-19,28,19,7,12],gradient(0,-18,0,18,['#e2af6c','#5a3d31','#b28149','#2f2023']));
      line(27,-18,27,18,6,'#392325');line(27,-16,27,16,3,ink);
      circle(-3,0,16,'#bf965f');circle(-3,0,14,'#110f1c');
      circle(-3,0,12,ink);c.translate(-3,0);c.rotate(-Math.atan2(s.dy,s.dx));glyph(s.color,7.6,'#151320');
      c.restore();
    }
    function mirror(m){
      const x=X(m.x),y=Y(m.y),glow=m===hint||reel===0;
      c.save();c.translate(x,y);
      const age=reduce?1:clamp((ms-m.turned)/230);
      const turn=m.slash?-1:1;
      const angle=(turn+(m.from-turn)*Math.pow(1-age,3)*Math.cos(age*4.4))*Math.PI/4;
      if(glow){
        halo(0,0,62,'#ffc980',.23);
        const pulse=(t*.69)%1;
        circle(0,0,36+12*pulse,'rgba(255,221,141,'+(.82*(1-pulse))+')',2);
        circle(0,0,35,'#ffd991',1.8);
      }
      if(age<1)circle(0,0,32+age*18,'rgba(210,254,255,'+(.9*(1-age))+')',1.8);
      rim(30);
      if(m.hit)halo(0,0,26,color[m.hit],.42);
      for(let i=0;i<4;i++){c.rotate(Math.PI/2);circle(0,26,1.35,'#ffdea2')}
      c.rotate(angle);
      line(-23,2,23,2,12,'#080e1a');
      path([-28,0,-23,-6,23,-6,28,0,23,6,-23,6],gradient(-24,-6,21,6,['#82cbdc','#fffefa','#a5d5ec','#fffdf4','#69b5d7']));
      line(-23,-4,23,-4,1.7,'#fffefa');line(-23,4,23,4,2,'#5e96be');
      line(-9,-4,-15,3,2,'#ffffffaa');line(-4,-4,-10,3,1,'#ffffffbb');
      for(const k of [-1,1]){circle(k*26,0,3.8,'#6c442a');circle(k*26,0,2.4,'#ffe2a8')}
      c.restore();
    }
    function diamond(p){
      const ink=color[p.got]||'#7892b7',target=color[p.color];
      c.save();c.translate(X(p.x),Y(p.y));
      halo(0,0,52,target,.29);
      path([0,-35,35,0,0,35,-35,0],'#0c182b');
      path([0,-34,34,0,0,34,-34,0],'#d2f3ff',2.4);
      path([0,-30,30,0,0,30,-30,0],gradient(-14,-24,14,26,['#fbf8ff',ink,'#14223b']));
      path([-29,0,0,-29,-12,0,0,29],'#e9ffff73');
      path([29,0,0,-29,12,0,0,29],'#0d194276');
      path([-12,0,0,-29,12,0,0,29],'#12183599');
      line(0,11,0,-10,2.7,'#fff');line(0,-10,6,-3,2.7,'#fff');line(0,-10,-6,-3,2.7,'#fff');
      const bits=[1,2,4].filter(i=>p.color&i);
      bits.forEach((k,i)=>{
        const x=(i-(bits.length-1)/2)*15;
        circle(x,30,6.6,'#080c18');circle(x,30,4.6,color[k],(p.got&k)?0:2.1);
      });
      c.restore();
    }
    function lens(g){
      const x=X(g.x),y=Y(g.y),ink=color[g.color],full=g.got===g.color;
      c.save();c.translate(x,y);
      halo(0,0,full?76:50,ink,full?.59:.2);
      rim(29);circle(0,0,21,ink,4.2);circle(0,0,16,'#080f20');
      if(g.got)circle(0,0,15,color[g.got]);
      if(full){star(0,0,13,'#fffde9');circle(0,0,18,'#fff9e2',1.8)}
      else if(!g.got){
        if([1,2,4].includes(g.color))glyph(g.color,10,ink);
        else {const bits=[1,2,4].filter(k=>k&g.color);bits.forEach((k,i)=>circle((i-(bits.length-1)*.5)*9,0,3.7,color[k]))}
      }
      c.restore();
    }
    c.save();c.lineCap='round';c.lineJoin='round';
    for(let i=0;i<42;i++){
      const x=155+(i*113.37+t*(2+i%4))%890,y=302-(i*71.73+t*(2+i%5))%265;
      const glow=.22+.17*Math.sin(i+t);
      circle(x,y,i%3===0?1.35:.8,'rgba(255,240,201,'+glow+')');
    }
    for(const g of goals){
      const ink=color[g.color];
      if(g.got!==g.color)continue;
      const x=X(g.x);
      const wash=gradient(x,304,x,62,[ink+'8c',ink+'22',ink+'00']);
      path([x-9,304,x-145,62,x+145,62,x+9,304],wash);
      halo(x,303,62,ink,.48);
      if(lit>0 && lit<1 && !reduce){
        c.save();c.beginPath();c.rect(150,34,900,270);c.clip();
        c.globalAlpha=Math.sin(lit*Math.PI);
        for(let i=0;i<42;i++){
          const a=(i*.618%1-.5)*2.5;
          const distance=(70+(i*61)%290)*(1-(1-lit)**2);
          const sx=x+Math.sin(a)*distance, sy=300-Math.cos(a)*distance+60*lit*lit;
          star(sx,sy,2+4*(i%4)/3,i%3===0?ink:'#fff2bd');
        }
        c.restore();
      }
    }
    c.save();c.globalAlpha=1-.92*clamp((lit-.27)/.55);
    // Fine brass inlay on the dark projection table.
    for(const side of [-1,1])for(const end of [-1,1]){
      c.save();c.translate(side===1?161:1039,end===1?348:Y(5)-15);c.scale(side,end);
      line(0,0,86,0,1,'#b7834459');line(0,0,0,71,1,'#b7834459');
      line(0,26,26,0,1,'#b7834459');line(6,6,47,6,1,'#e1ba7d38');line(6,6,6,40,1,'#e1ba7d38');
      star(0,0,5,'#c7a263aa');star(90,0,3.8,'#c7a26380');star(0,75,3.8,'#c7a26380');
      c.restore();
    }
    for(let row=0;row<5;row++)for(let col=0;col<11;col++){
      const x=X(col),y=Y(row);
      circle(x,y,2,'#ebd6a33e');
      if((col+row)%3===0)circle(x,y,4.5,'#b49a7627',1);
    }
    for(const r of rays){
      const x=X(r.a),y=Y(r.b),a=X(r.x),b=Y(r.y),ink=color[r.color];
      for(const [w,alpha] of [[35,'0a'],[22,'13'],[13,'2e'],[8,'68'],[5,'ed']]) line(x,y,a,b,w,ink+alpha);
      line(x,y,a,b,1.75,'#fff9ec');
      const len=Math.hypot(a-x,b-y),count=Math.ceil(len/116);
      for(let i=0;i<count;i++){
        const f=((t*164/len)+(i/count))%1;
        const u=x+(a-x)*f,v=y+(b-y)*f;
        circle(u,v,3,'#fffef3');halo(u,v,10,ink,.43);
      }
    }
    for(const p of tips){
      const x=X(p.x),y=Y(p.y);halo(x,y,18,color[p.color],.6);star(x,y,6,color[p.color]);
    }
    sources.forEach(projector);mix.forEach(diamond);mirrors.forEach(mirror);
    if(reel===0 && lit===0){
      const x=X(5), y=Y(3)-68;
      c.save();c.translate(x,Y(3));
      for(let i=0;i<40;i++){
        c.rotate(TAU/40);
        line(43,0,i%5===0?53:46,0,1.2,i%5===0?'#ecc58a99':'#ecc58a55');
      }
      c.restore();
      const alpha=.72+Math.sin(t*3)*.22;
      c.fillStyle='rgba(255,229,169,'+alpha+')';c.font='600 17px -apple-system, sans-serif';c.textAlign='center';
      c.fillText('TAP TO TURN',x,y);
      line(x-5,y+11,x,y+16,1.7,'#efca8f');line(x+5,y+11,x,y+16,1.7,'#efca8f');
    }
    c.restore();
    if(lit>0){
      const f=clamp((lit-.1)/.7);
      c.save();c.globalAlpha=f;
      const veil=gradient(0,334,0,Y(5)+5,['#08111b00','#080f1eea','#09111ff7','#09111fec','#07101b00']);
      c.fillStyle=veil;c.fillRect(145,334,910,Y(5)-329);
      for(let i=0;i<68;i++){
        const q=(i*.618+t*.067)%1;
        const x=170+(i*174.73)%855+14*Math.sin(i+t*.45), y=Y(5)-8-q*(Y(5)-360);
        const a=Math.sin(q*Math.PI)*(.5+.39*Math.sin(i*1.77+t));
        star(x,y,2+(i%6),'rgba(255,218,139,'+a+')');
      }
      c.restore();
    }
    goals.forEach(lens);
    c.restore();
  };
})();

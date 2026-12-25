/* Painted water and the moving lunar tide. All distances are in chart units. */
(() => {
  'use strict';
  const pi = Math.PI, tau = pi*2;
  const disc = (c,x,y,r,fill,line,width=1) => {
    c.beginPath(); c.arc(x,y,r,0,tau);
    if(fill){c.fillStyle=fill;c.fill();}
    if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke();}
  };
  function light(c,x,y,r,colors){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    for(const [k,v] of colors)g.addColorStop(k,v);
    return g;
  }
  function star(c,x,y,r,color) {
    c.save();c.translate(x,y);c.beginPath();
    c.moveTo(0,-r*1.3);
    for(let i=0;i<4;i++) {
      c.quadraticCurveTo(r*.1,-r*.12,r,0);
      c.rotate(pi/2);
    }
    c.fillStyle=color;c.fill();c.restore();
  }
  const seaPalettes = [
    ['#12567f','#167da1','#1cacc0','#39ced1'],
    ['#1a527a','#176e92','#129da6','#52dbc2'],
    ['#144b80','#146ba1','#139fbc','#51d3cf'],
    ['#144976','#226492','#2697b1','#68d7c8'],
    ['#203f79','#22669a','#139bab','#51cdbc'],
    ['#2b4177','#235b96','#1686b0','#50cacf']
  ];
  let field = null, fieldIndex = -1;
  function paintFloor(level){
    const layer=document.createElement('canvas');
    layer.width=layer.height=1480;
    const c=layer.getContext('2d');
    c.setTransform(2,0,0,2,740,740);
    let state=(level+19)*1427;
    const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    const palette=seaPalettes[level%seaPalettes.length];
    const g=light(c,0,0,356,[[0,palette[0]],[.44,palette[1]],[.84,palette[2]],[1,palette[3]]]);
    c.fillStyle=g;c.fillRect(-365,-365,730,730);
    for(let band=0;band<12;band++){
      c.beginPath();
      const f=rand()*6;
      for(let j=0;j<=180;j++){
        const a=tau*j/180,rad=42+band*25+Math.cos(3*a+f)*9+Math.sin(7*a+band*.5)*7+Math.sin(21*a+f)*2;
        c.lineTo(rad*Math.cos(a),rad*Math.sin(a));
      }
      c.closePath();
      c.strokeStyle=band%3?'#acfffa18':'#063f6d20';
      c.lineWidth=band%3?1.6:8;c.stroke();
    }
    c.lineCap='round';
    for(let i=0;i<650;i++){
      const a=rand()*tau,rad=Math.sqrt(rand())*350;
      const x=Math.cos(a)*rad,y=Math.sin(a)*rad,l=2+rand()*11;
      c.beginPath();c.moveTo(x,y); c.quadraticCurveTo(x+l*.5,y+rand()*1.8-1,x+l,y);
      c.strokeStyle=rand()<.4?'#b8fff82a':'#003c6623';
      c.lineWidth=.65+rand()*1.55;c.stroke();
    }
    for(let i=0;i<1250;i++){
      const a=rand()*tau,rad=Math.sqrt(rand())*350;
      disc(c,rad*Math.cos(a),rad*Math.sin(a),.3+rand()*.95,'#d7fff83b');
    }
    field=layer;fieldIndex=level;
  }
  function coast(c,a,t,pad=0) {
    c.beginPath();
    for(let i=0;i<=192;i++){
      const s=tau*i/192;
      const r=318+pad+10*Math.cos(2*(s-a))+2.6*Math.cos(6*s+t*.86)+1.4*Math.cos(13*s-t)+1.3*Math.sin(32*s+t*2);
      c.lineTo(r*Math.cos(s),r*Math.sin(s));
    }
    c.closePath();
  }
  function school(c,x,y,a,scale,t) {
    c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);
    c.fillStyle='#06385762';
    for(let i=0;i<5;i++){
      c.save();c.translate(-Math.abs(i-2)*12+3*Math.sin(t+i), (i-2)*8);
      c.rotate(.18*Math.sin(t*5+i));
      c.beginPath();c.moveTo(-5,0);c.bezierCurveTo(-2,-3,3,-2.7,6,0);
      c.bezierCurveTo(3,3,-2,3,-5,0);c.lineTo(-8,-2.6);c.lineTo(-8,2.6);c.fill();
      c.restore();
    }
    c.restore();
  }
  function paintOcean(c,a,t,level){
    if(fieldIndex!==level)paintFloor(level);
    c.save();
    disc(c,0,0,436,light(c,0,0,436,[[0,'#1ea7cc32'],[.76,'#1ea7cc40'],[1,'#0e80c000']]));
    disc(c,0,0,388,null,'#8dcad766',1.8);
    disc(c,0,0,396,null,'#85c9d426',1);
    for(let i=0;i<120;i++){
      const f=i*tau/120,major=i%10===0,mid=i%5===0;
      const u=Math.cos(f),v=Math.sin(f),start=major?369:mid?375:380;
      c.beginPath();c.moveTo(u*start,v*start);c.lineTo(u*385,v*385);
      c.strokeStyle=major?'#dcebc694':'#94d5dc61';c.lineWidth=major?2.3:1.3;c.stroke();
      if(major)disc(c,388*u,388*v,3.8,'#09223b','#aac7bd',1.5);
    }
    for(let i=0;i<4;i++) {
      const f=i*pi/2;
      star(c,Math.cos(f)*409,Math.sin(f)*409,6,'#ffe7aaab');
    }
    coast(c,a,t,7);c.fillStyle='#164966';c.fill();
    c.lineWidth=1.5;c.strokeStyle='#81f3ee8a';c.stroke();
    coast(c,a,t,2);c.fillStyle='#6ce2dc';c.fill();
    c.save();coast(c,a,t);c.clip();c.drawImage(field,-370,-370,740,740);
    const wash=c.createLinearGradient(-100,-320,100,320);
    wash.addColorStop(0,'#7bfff524');wash.addColorStop(.55,'#25e2d600');wash.addColorStop(1,'#042f635e');
    c.fillStyle=wash;c.fillRect(-350,-350,700,700);
    c.save();c.rotate(a);
    const beam=light(c,325,0,325,[[0,'#fbed9e6e'],[.28,'#b3ffde4f'],[1,'#b7fff500']]);
    c.fillStyle=beam;c.fillRect(0,-330,340,660);
    for(let i=1;i<=8;i++){
      const f=(t*.21+i/8)%1;
      c.beginPath();c.arc(0,0,336-f*317,-.28-.08*f,.28+.08*f);
      c.strokeStyle='rgba(194,255,242,'+(.17*Math.sin(f*pi))+')';c.lineWidth=1.5+f*2;c.stroke();
    }
    c.restore();
    for(let i=0;i<3;i++){
      const s=t*(.095+i*.014)+2.05*i+level,rad=125+68*i+9*Math.sin(t*.63+i);
      school(c,rad*Math.cos(s),rad*Math.sin(s),s+pi/2,.83+.14*i,t);
    }
    for(let i=0;i<85;i++){
      const s=i*2.39996,rad=Math.sqrt((i+.5)/85)*312,x=rad*Math.cos(s),y=rad*Math.sin(s);
      const h=Math.sin(s*3+t*1.8),w=4+3*h;
      c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x,y+h*3,x+w,y);
      c.strokeStyle='rgba(195,255,248,'+(.22+.17*h)+')';c.lineWidth=1.8;c.stroke();
      if(h>.84 && i%4===0)star(c,x,y-4,(h-.84)*28,'#ebffeff0');
    }
    for(let n=0;n<3;n++) {
      coast(c,a,t,-3-n*6);
      c.strokeStyle=['#bcfff7d4','#a3fff83b','#a8fff424'][n];c.lineWidth=[3.1,2.2,1.3][n];c.stroke();
    }
    c.restore();
    c.restore();
  }
  function paintMoon(c,a,t,pressed) {
    c.save();c.rotate(a);c.translate(388,0);
    for(const dir of [-1,1]){
      c.save();c.scale(1,dir);c.translate(-5,62+Math.sin(t*2)*2);
      c.beginPath();c.moveTo(-6,-5);c.lineTo(-2,3);c.lineTo(5,-3);
      c.lineCap='round';c.lineJoin='round';c.lineWidth=2.8;c.strokeStyle='#ffe9b6';c.stroke();c.restore();
    }
    c.rotate(-a);
    const s=pressed?1.07:1+.018*Math.sin(t*2);
    c.scale(s,s);
    disc(c,0,0,91,light(c,0,0,91,[[0,'#ffe7aab0'],[.4,'#ffe4a450'],[1,'#ffe5a200']]));
    disc(c,0,0,45,null,'#fff5b577',1.4);
    disc(c,0,0,37,light(c,-13,-13,49,[[0,'#fffde4'],[.63,'#fff0bb'],[.9,'#ffdb94'],[1,'#e8b879']]),'#ffffdd',1.7);
    for(let [x,y,r] of [[-13,-15,7],[-19,4,4],[12,15,8],[18,-9,4],[-5,21,3],[3,12,2],[-7,-1,2],[8,-21,2.5]]) {
      disc(c,x,y+1.6,r,'#fff5bbad');disc(c,x,y,r,'#d997595e');
      c.beginPath();c.arc(x,y,r,-pi,-.35);c.strokeStyle='#dca46564';c.lineWidth=1.3;c.stroke();
    }
    star(c,30,-26,5+Math.sin(t*3)*2,'#fff7cd');c.restore();
  }
  window.moonArt={paintOcean,paintMoon,disc,star,light};
})();

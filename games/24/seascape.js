
'use strict';
window.Seascape = (() => {
  const tau=Math.PI*2;
  const palettes=[
    ['#93f1db','#187c8b','#0a3f59','#04182e','#467c87','#195166'],
    ['#b2f3c9','#298b84','#104957','#051b2e','#5a918a','#216065'],
    ['#b9cbff','#396f9e','#293f72','#0d1635','#6487ad','#344e7d'],
    ['#ffa975','#995465','#493556','#170f27','#b96958','#6d3959'],
    ['#b0e8ff','#286385','#142e58','#060f25','#597199','#2b466e']
  ];
  function random(seed){
    let a=seed>>>0;
    return ()=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return a/4294967296};
  }
  function grad(c,x,y,u,v,cols){
    const g=c.createLinearGradient(x,y,u,v);
    cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));return g;
  }
  function glow(c,x,y,r,color,strength=.5){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.save();c.globalAlpha*=strength;c.globalCompositeOperation='lighter';
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  function polygon(c,pts,color,edge,width=1){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(color){c.closePath();c.fillStyle=color;c.fill()}
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
  }
  function ellipse(c,x,y,rx,ry,col,angle=0){
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fillStyle=col;c.fill();
  }
  function fish(c,x,y,size,color,dir){
    c.save();c.translate(x,y);c.scale(size*dir,size);
    c.beginPath();c.moveTo(1,0);c.bezierCurveTo(.8,-.25,.25,-.36,-.45,0);
    c.lineTo(-.92,-.27);c.quadraticCurveTo(-.8,0,-.92,.28);
    c.lineTo(-.45,.05);c.bezierCurveTo(.29,.32,.75,.22,1,0);c.fillStyle=color;c.fill();
    polygon(c,[[-.3,-.03],[.05,-.36],[.36,-.1]],color);
    c.restore();
  }
  function sea(c,w,h,level,menu){
    const R=random(921+level),p=palettes[level];
    c.fillStyle=grad(c,0,-h*.23,0,h,[p[0],p[1],p[2],p[3]]);c.fillRect(0,0,w,h);
    const sx=w*(menu?.65:.55);
    glow(c,sx,-h*.14,h*.9,p[0],.48);
    // Refracted light from an uneven surface.
    c.save();c.globalCompositeOperation='screen';
    for(let i=0;i<69;i++){
      const left=sx+(R()-.53)*w*1.1,width=(1+Math.pow(R(),3)*80)*w/1450;
      const slope=(left-sx)*.35-w*.14;
      const length=h*(.12+R()*.98);
      c.globalAlpha=.018+R()*.105;
      polygon(c,[[left,-1],[left+width,-1],[left+slope+width*2.7,length],[left+slope-width*.6,length]],grad(c,left,0,left+slope,length,[p[0],p[0]+'00']));
    }
    for(let i=0;i<240;i++){
      let x=R()*w,y=R()**3*h*.16;
      c.globalAlpha=(1-y/(h*.16))*.3;
      ellipse(c,x,y,R()*w*.043,1+R()*2,p[0],(R()-.5)*.11);
    }
    c.restore();
    // Basalt columns and far ridges, softened by successive layers of water.
    for(let i=0;i<4;i++){
      const pts=[[-10,h+10]];
      let y=.46+i*.123;
      for(let j=0;j<=96;j++){
        let f=j/96;
        let edge=Math.max(0,Math.abs(f-.60)-.18);
        let rise=Math.sin(f*13+i*4)*.085+Math.sin(f*30+i)*.047+edge*(.68+R()*.35);
        let k=h*(y-rise-R()*.04),x=f*w;
        if(j%7===1)pts.push([x,k-h*R()*.15]);
        pts.push([x,k]);
        if(R()>.48) fronds(c,x,k+12,h*(.04+R()*.09),p[3]+'32',R,3);
      }
      pts.push([w+10,h+10]);polygon(c,pts,[p[2]+'39',p[2]+'65',p[3]+'62',p[3]+'a0'][i]);
    }
    // A natural arch far beyond the shelf.
    c.save();c.scale(w,h);c.fillStyle=p[3]+'57';c.beginPath();
    c.moveTo(.9,.91);c.lineTo(.85,.46);c.lineTo(.904,.22);c.lineTo(.953,.16);
    c.lineTo(1.02,.08);c.lineTo(1.02,1);c.lineTo(.97,1);
    c.bezierCurveTo(1.03,.14,.86,.27,.895,.74);c.lineTo(.88,1);c.fill();c.restore();
    for(let i=0;i<4;i++){
      let x=w*[.46,.75,.3,.92][i],y=h*[.29,.75,.59,.19][i];
      for(let n=0;n<11+i*4;n++){
        const d=R()-.5;
        fish(c,x+d*w*.18,y+h*(d*.10+(R()-.5)*.078),(.005+R()*.012)*Math.min(w,h*1.8),i===0?p[3]+'93':p[3]+'68',i%2?1:-1);
      }
    }
    for(let i=0;i<680;i++){
      let x=R()*w,y=R()*h;
      ellipse(c,x,y,.35+R()*.9,.4+R()*.8,R()>.23?'#c2fff643':'#ffdc9d70');
    }
    if(menu){
      // A broken reef frames the opening without enclosing the light.
      for(let layer=0;layer<2;layer++){
        const pts=[];
        for(let i=0;i<=65;i++){
          let x=i/65,y=.893+layer*.093-.37*Math.pow(Math.abs(x-.54)*1.8,4)+Math.sin(15*x+layer)*.033-R()*.05;
          pts.push([x*w,y*h]);
          if(R()>.44)fronds(c,x*w,y*h+12,h*(.05+R()**2*.23),layer?'#02121fee':'#08293add',R,5);
        }
        polygon(c,pts.concat([[w,h],[0,h]]),layer?'#020e1a':'#062231');
        for(let i=0;i<pts.length-1;i++){
          const [x,y]=pts[i],[nx,ny]=pts[i+1];
          polygon(c,[[x,y],[nx,ny],[nx-R()*45,ny+h*.1],[x-27,y+h*.047]],layer?'#0c314050':'#1650646e');
          polygon(c,[[x,y],[nx,ny],[x+5,y+R()*15]],'#6bded333');
          if(R()>.48)coral(c,x,y+4,10+R()*50,layer?'#23535c':'#33777e',R);
        }
      }
      for(let i=0;i<17;i++){
        const x=i<10?w*(.82+R()*.2):w*R()*.16;
        fronds(c,x,h*1.08,(.19+R()*.36)*h,'#021521',R,4);
      }
    }
  }
  function fronds(c,x,y,height,col,R,count){
    for(let k=0;k<count;k++){
      let h=height*(.45+R()*.7),z=(R()-.5)*h*.62,b=h*(R()-.5)*.32;
      c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(x+b-h*.12,y-h*.25,x+z-b,y-h*.57,x+z,y-h);
      c.bezierCurveTo(x+z-b+h*.09,y-h*.5,x+b,y-h*.24,x+4,y);
      c.fillStyle=col;c.fill();
    }
  }
  function coral(c,x,y,len,col,R){
    c.save();c.lineCap='round';c.strokeStyle=col;
    function fork(xx,yy,s,angle,n){
      const a=xx+Math.sin(angle)*s,b=yy-Math.cos(angle)*s;
      polygon(c,[[xx,yy],[a,b]],null,col,1+n*.73);
      if(n>0){fork(a,b,s*.76,angle+.18+R()*.52,n-1);fork(a,b,s*.64,angle-.18-R()*.7,n-1)}
      else ellipse(c,a,b,1.8,2,col);
    }
    fork(x,y,len*.51,R()-.5,4);c.restore();
  }
  function reef(c,shapes,level){
    const p=palettes[level],R=random(748+level);
    for(const shape of shapes){
      const [x,y,rx,ry]=shape;
      const pts=[];
      for(let i=0;i<54;i++){
        const a=i/54*tau,d=.94+R()*.09;
        pts.push([x+Math.cos(a)*rx*d,y+Math.sin(a)*ry*d]);
      }
      polygon(c,pts,grad(c,0,y-ry,0,y+ry,[p[5],p[3],'#030f1e']),p[4],2);
      c.save();c.clip();
      for(let i=0;i<pts.length;i++){
        const [ax,ay]=pts[i],[bx,by]=pts[(i+1)%pts.length];
        let t=.2+R()*.63,u=ax+(x-ax)*t-26,v=ay+(y-ay)*t;
        polygon(c,[[ax,ay],[bx,by],[u,v],[u-24,v+16]],i%2?'#01101e40':'#021a2a3f');
        if(ay<y)polygon(c,[[ax,ay],[bx,by],[ax-9,ay+R()*28]],p[4]+'94');
        if(i%3===0)polygon(c,[[ax,ay],[u,v],[u+12,v+15]],null,'#7bcac718',1.25);
      }
      c.restore();
      for(let i=28;i<53;i++){
        const [a,b]=pts[i];
        if(R()>.7)coral(c,a,b+7,15+R()*42,p[4],R);
        else fronds(c,a,b+7,13+R()*33,p[5],R,4);
        for(let j=0;j<5;j++)ellipse(c,a+R()*17,b+R()*15,1+R()*3,1+R()*2,j===1?'#98edd099':p[4]+'8e');
      }
    }
  }
  function beam(c,x,y,a,len,width){
    c.save();c.translate(x,y);c.rotate(a);c.globalCompositeOperation='lighter';
    let g=grad(c,0,0,len,0,['#ffdb8270','#ffc46828','#ffe79400']);
    polygon(c,[[0,-5],[len,-width],[len,width],[0,5]],g);
    for(let i=0;i<9;i++){
      c.globalAlpha=.085;
      polygon(c,[[0,-1],[len,-width*(.32+i*.091)],[len,width*(.32+i*.091)],[0,1]],g);
    }
    c.globalAlpha=1;glow(c,0,0,Math.min(50,len*.16),'#ffbd50',.65);
    c.restore();
  }
  return {sea,reef,beam,ellipse,polygon,glow,fish,random,grad};
})();


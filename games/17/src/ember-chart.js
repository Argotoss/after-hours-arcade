"use strict";

// The chart, sight lines and buttons share the same printed survey coordinates.
// The end of each sight line is the position in that station's selected
// picture. Correcting a clock brings its position back to the orange plane.
const EmberChart=(()=>{
  const pier=[553,228],viewer=[1183,510],barge=[768,478];
  const screen=([x,y])=>[x/1600,y/760];
  function paint(k){
    const {x,W,H,rand,poly,rect,line,rough,oval,disk,linear,glow}=k;
    rect(0,0,W,H,linear(0,0,0,H,[[0,'#142234'],[.46,'#103249'],[1,'#0e293a']]));
    for(let i=0;i<650;i++){
      const a=rand(W),b=rand(H),length=rand(47,4);
      line([[a,b],[a+length,b-3]],i%2?'#7bceeb13':'#081e2f5c',1.25);
    }
    function coast(points,center,buildings){
      const shape=rough([...points,points[0]],9,4);
      const inland=(u,v,n)=>[u+(center[0]-u)*n,v+(center[1]-v)*n];
      for(const depth of [-.21,-.135,-.065]){
        const edge=shape.map(([u,v])=>inland(u,v,depth));
        line(edge,'#6abdc425',depth===-.065?3:1.55);
      }
      poly(shape,'#29474c');x.save();x.clip();
      for(let j=1;j<=16;j++){
        const edge=shape.map(([u,v])=>inland(u,v,j*.058));
        if(j%4===0)poly(edge,j>8?'#455b51':'#365349');
        line(edge,j%4?'#b4d7b138':'#bbdfb357',1.4);
      }
      if(buildings){
        x.save();x.translate(...buildings);x.rotate(buildings[0]<800?-.21:.2);
        for(let i=-6;i<7;i++){
          for(let j=-5;j<6;j++){
            const a=i*53,b=j*37;
            if(rand()<.08)continue;
            rect(a,b,42,26,'#11293782');
            for(let col=0;col<4;col++){
              if(rand()<.12)continue;
              rect(a+3+col*10,b+3,7,rand(18,9),rand()<.096?'#ddb3739c':'#95b8ad52');
            }
          }
        }
        for(let i=-4;i<=4;i++)line([[-360,i*74-5],[365,i*74-5]],'#b7d4be70',1.6);
        for(let i=-3;i<=3;i++)line([[i*106-6,-200],[i*106-6,205]],'#b7d4be70',1.6);
        x.restore();
      }
      x.restore();line(shape,'#89b7acb3',2.4);
    }
    coast([[-190,-55],[705,-72],[783,54],[662,107],[606,150],[504,162],[423,189],[283,176],[187,230],[61,237],[-98,298]], [249,0],[363,130]);
    coast([[-72,352],[82,399],[132,466],[259,491],[352,579],[450,682],[485,827],[-100,852]],[-6,714],[50,515]);
    coast([[590,824],[666,669],[768,657],[825,602],[934,592],[1004,642],[1092,612],[1138,530],[1166,491],[1265,462],[1331,520],[1435,529],[1568,489],[1701,469],[1775,850]], [1184,807],[1260,540]);
    coast([[1155,-100],[1735,-50],[1661,252],[1531,288],[1457,238],[1340,276],[1276,211],[1300,174],[1225,149]],[1530,40]);
    for(const [a,b,r] of [[782,184,39],[858,211,12],[949,175,21],[391,542,24],[420,563,10],[1419,278,10]]){
      const pts=Array.from({length:14},(_,j)=>{
        const angle=j/14*Math.PI*2;
        return [a+r*Math.cos(angle)*rand(1.34,.83),b+r*Math.sin(angle)*rand(.91,.42)];
      });
      poly(pts,'#305052');line(pts,'#91bdad8e',2);
    }
    // Quay, timber fingers and the viewing wheel.
    line([[426,177],[458,211],[553,228]],'#102636',22);
    line([[426,177],[458,211],[553,228]],'#80b6aa',13);
    for(let a=465;a<535;a+=13)line([[a,210+(a-458)*.2],[a-7,243+(a-458)*.2]],'#7aa397',4);
    oval(514,182,32,14,'#203c40');oval(514,182,29,11,'#ebc184');oval(514,182,26,8,'#2c5359');
    for(let i=0;i<10;i++)disk(514+27*Math.cos(i*.63),182+10*Math.sin(i*.63),2,'#efe3c9');
    // Festival barge, launch pens and buoy chain.
    x.save();x.translate(...barge);x.rotate(-.27);
    poly([[-39,-13],[22,-13],[45,0],[22,13],[-39,13]],'#f3985a');
    rect(-33,-9,50,18,'#362f32');
    for(let a=-29;a<15;a+=12)for(const b of [-4,4])disk(a,b,2.6,'#ffb469');
    x.restore();
    for(let i=0;i<=12;i++)disk(766+99*Math.cos(i*.51),478+57*Math.sin(i*.51),2.2,'#ffc7949a');
    // Beacon and streets around the audience's television.
    for(const [point,color] of [[pier,'#65e4c6'],[viewer,'#7ec7ff']]){
      const [a,b]=point;
      glow(a,b,85,[[0,color+'66'],[1,color+'00']]);
      disk(a,b,11,color);disk(a,b,6,'#10273b');disk(a,b,3,color);
    }
    x.save();x.translate(1365,176);
    disk(0,0,35,'#25323b');disk(0,0,29,'#adbb9a');disk(0,0,22,'#1d3b45');
    line([[-10,9],[39,-27]],'#d6daae',10);
    line([[27,-26],[39,-10]],'#ddd4b5',6);x.restore();
  }
  function targets(){
    return [[pier,'B','Pier film'],[viewer,'C','Viewer']].map(([point,source,title])=>{
      const [x,y]=screen(point);
      return '<button class="chart-site" data-do="station" data-source="'+source+'" style="left:'+100*x+'%;top:'+100*y+'%" title="Compare '+title+' on the sync desk"><b>'+source+'</b><span>'+title+'<time></time></span></button>';
    }).join('');
  }
  function sightlines(ctx,w,h,t,point,sync,duration){
    const [,pierFrame,viewerFrame]=contactTimes({...sync,cursor:t});
    ctx.save();
    for(const [origin,source,ink,shot] of [[pier,'B','#86f9de',pierFrame],[viewer,'C','#93ceff',viewerFrame]]){
      const [x,y]=screen(origin);
      const valid=shot.at>=0&&shot.at<=duration;
      const dark=valid&&origin===viewer&&emberFeed(shot.at)==='black';
      const clock=document.querySelector('.chart-site[data-source="'+source+'"] time');
      const text=valid?stamp(shot.raw)+(dark?' · Black':''):'No frame';
      if(clock&&clock.textContent!==text){
        clock.textContent=text;
        clock.classList.toggle('cut',dark);
      }
      if(!valid||dark)continue;
      const [px,py]=point(shot.at);
      ctx.setLineDash([2,5]);ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(x*w,y*h);ctx.lineTo(px,py);
      ctx.strokeStyle=ink+'bc';ctx.stroke();
      if(Math.abs(shot.at-t)>.01){
        ctx.setLineDash([]);ctx.lineWidth=2;
        ctx.beginPath();ctx.arc(px,py,w<550?4:5,0,Math.PI*2);
        ctx.fillStyle='#061725';ctx.fill();ctx.strokeStyle=ink;ctx.stroke();
      }
    }
    if(t>=48&&t<56||t>=97&&t<107){
      const [x,y]=screen(barge),age=t-(t>=97?97:48);
      ctx.setLineDash([]);ctx.strokeStyle='#ffcb84';ctx.globalAlpha=(1-age/10)*.9;
      ctx.beginPath();ctx.arc(w*x,h*y,11+Math.min(w,h)*.022*age,0,Math.PI*2);ctx.stroke();
    }
    ctx.restore();
  }
  return {paint,targets,sightlines};
})();

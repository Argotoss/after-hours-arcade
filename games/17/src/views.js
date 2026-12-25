"use strict";

const inks=['#77b9ff','#55d5b9','#c0a1fa'];
const iconsByCase={echo:['altitude','speed','compass'],frost:['altitude','bolt','battery'],swell:['altitude','box','bank'],ember:['altitude','bank','camera']};
const monoFont='Menlo, Consolas, monospace';
const $=selector=>document.querySelector(selector);
const $$=selector=>Array.from(document.querySelectorAll(selector));

function resizeCanvas(canvas) {
  const box=canvas.getBoundingClientRect();
  const dpr=clamp(window.devicePixelRatio || 1,1,2);
  const w=Math.round(box.width*dpr),h=Math.round(box.height*dpr);
  if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;}
  const ctx=canvas.getContext('2d');
  ctx.setTransform(w/box.width,0,0,h/box.height,0,0);
  return [ctx,box.width,box.height];
}

function paintMap(canvas,c) {
  const k=drawingKit(canvas,c.time+12);
  const {x,W,H,rand,rect,poly,rough,line,oval,linear}=k;
  rect(0,0,W,H,'#162736');
  // Survey contours and islands are static, so they don't wander during replay.
  function land(a,b,w,h,ang) {
    x.save();x.translate(a,b);x.rotate(ang);
    const fac=rand(7), freq=rand(7,3);
    const edge=[];
    for(let i=0;i<101;i++){
      const theta=i/100*Math.PI*2;
      const r=1+Math.sin(theta*4+fac)*.12+Math.sin(theta*7)*.069+Math.cos(theta*13+freq)*.046+rand(.031,-.031);
      edge.push([Math.cos(theta)*w*r,Math.sin(theta)*h*r]);
    }
    for(let z=18;z>=1;z--) {
      const curve=edge.map(([a,b])=>[a*z/18+24*Math.sin(z*.11),b*z/18]);
      if(z%6===0)poly(curve,z===18?'#263c43':z===12?'#324847':'#3e504d');
      line(curve,z%3===0?'#8eb7a454':'#71978938',1.45);
    }
    x.restore();
  }
  if(c.id==='ember')EmberChart.paint(k);
  else if(c.id==='echo'){
    rect(0,0,W,H,'#20343d');
    for(const peak of [[140,245,479,298,-.6],[693,34,400,361,.2],[1208,197,517,154,-.46],[382,785,613,247,-.3],[1211,664,726,175,.07]])land(...peak);
    const river=rough([[-20,603],[321,451],[656,474],[805,413],[1076,434],[1255,358],[1630,400]],25,4);
    line(river,'#698fa57f',15);
    line(river,'#243545',9);
  }else{
    land(36,214,348,356,-.23);land(1217,830,580,382,.2);land(1713,351,358,540,-.8);
    for(let j=0;j<20;j++)land(rand(W),rand(H),rand(107,16),rand(63,8),rand(3));
    const a=c.id==='frost'?1050:574,b=c.id==='frost'?190:340;
    x.save();x.translate(a,b);x.rotate(-.56);
    for(let z=0;z<3;z++)oval(0,0,135-31*z,317-z*41,'#89b9cc16');
    x.restore();
  }
  for(let i=0;i<1650;i+=82)line([[i,0],[i,H]],'#a1c9d414',1.25);
  for(let i=0;i<760;i+=82)line([[0,i],[W,i]],'#a1c9d414',1.25);
  for(let a=0;a<1700;a+=164)for(let b=0;b<800;b+=164){
    line([[a-6,b],[a+6,b]],'#91aeb546',1.3);
    line([[a,b-6],[a,b+6]],'#91aeb546',1.3);
  }
  rect(0,0,W,H,linear(0,0,0,H,[[0,'#09131dad'],[.3,'#09131d00'],[.7,'#09131d00'],[1,'#080e18c0']]));
}
function drawMapLegend(ctx,w,h,c) {
  const small=w<600, size=small?10:12, pad=small?17:28;
  const toPx=point=>[point[0]*w,(.16+point[1]*.70)*h];
  function textLabel(text,a,b,color,align='left',sizePx=size){
    ctx.save();ctx.font='600 '+sizePx+'px '+monoFont;ctx.textAlign=align;
    ctx.lineWidth=4;ctx.strokeStyle='#12212eee';ctx.strokeText(text,a,b);
    ctx.fillStyle=color;ctx.fillText(text,a,b);ctx.restore();
  }
  textLabel(c.flight.toUpperCase(),pad,small?34:43,'#ff9b67','left',size+2);
  textLabel(c.region,pad,small?51:65,'#bfced6');
  const [a,b]=toPx(c.map.plan[0].slice(1)),[e,f]=toPx(c.map.plan.at(-1).slice(1));
  textLabel(c.map.start.toUpperCase(),a-4,b+25,'#f1f3eb');
  textLabel(c.map.end.toUpperCase(),e-4,f+23,'#f1f3eb','right');
  const hazard=c.id==='echo'?[.77,.22]:c.id==='frost'?[.68,.22]:c.id==='ember'?[.48,.67]:[.32,.68];
  const [x,y]=toPx(hazard);
  ctx.strokeStyle='#ffae6798';ctx.lineWidth=1.2;
  for(let i=1;i<=3;i++){ctx.beginPath();ctx.arc(x,y,i*(small?6:9),0,Math.PI*2);ctx.stroke();}
  textLabel(c.map.hazard,x-6,y-15,'#ffba80','right');
  const lx=small?w*.41:w*.51, ly=h*.815;
  textLabel('— —  PLANNED',lx,ly,'#c7d4d7','center',small?9:11);
  textLabel('━━━  RECORDED',lx,ly-19,'#ff8c56','center',small?9:11);
}

function profilePoint(c,t,branch,w,h) {
  const alt=reading(c,t,branch)[0];
  const norm=(alt-c.channels[0][2])/(c.channels[0][3]-c.channels[0][2]);
  const inset=Math.min(.128, .28*h/w);
  return [w*(inset+(1-inset*2)*t/c.time),h*(.627-.31*norm)];
}
function mapPoint(c,t,branch,w,h) {
  const [x,y]=track(c,t,branch);
  return [x*w,(.16+y*.70)*h];
}
function routePoint(c,t,branch,w,h,mode) {
  return (mode==='map'?mapPoint:profilePoint)(c,t,branch,w,h);
}

function drawCourse(canvas,plane,c,t,mode,branch=null,compact=false,sync=null) {
  const [ctx,w,h]=resizeCanvas(canvas);
  if(!w||!h)return;
  ctx.clearRect(0,0,w,h);
  const map=mode==='map';
  if(c.id==='ember'&&!map)paintEmberMoment(ctx,w,h,t);
  const point=sec=>routePoint(c,sec,branch,w,h,mode);
  const [px,py]=point(t);
  const size=map?clamp(w*.042,26,44):Math.min(w*(w<570?.262:.235),h*.59);
  function strokeCourse(pts,color,dashes,width,shadow=false) {
    ctx.save();ctx.strokeStyle=color;ctx.setLineDash(dashes);ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';
    if(shadow){ctx.shadowBlur=5;ctx.shadowColor='#080a2090';ctx.shadowOffsetY=1;}
    ctx.beginPath();for(const p of pts)ctx.lineTo(...p);ctx.stroke();ctx.restore();
  }
  if(map){
    const planned=c.map.plan.map(([s,x,y])=>[x*w,(.16+y*.7)*h]);
    strokeCourse(planned,'#d9e3debf',[6,6],1.6);
    drawMapLegend(ctx,w,h,c);
  }
  const whole=[],past=[],future=[];
  for(let sec=0;sec<=c.time;sec++){
    const p=point(sec);whole.push(p);
    if(sec<t)past.push(p);else future.push(p);
  }
  future.unshift([px,py]);past.push([px,py]);
  if(!map) {
    past.unshift([-5,whole[0][1]+(whole[0][1]-whole[6][1])*3]);
    future.push([w+5,whole.at(-1)[1]+(whole.at(-1)[1]-whole.at(-5)[1])*1.8]);
  }
  if(branch) {
    const old=[];
    for(let sec=branch.at;sec<=c.time;sec++)old.push(routePoint(c,sec,null,w,h,mode));
    strokeCourse(old,'#ff994eec',[4,5],2.2,true);
  }
  const accent=branch?'#78ffe1':'#ff7939';
  strokeCourse(future,branch?'#78ffe1':map?'#ff8c60':'#fff7e2e8',[6,7],map?2.45:1.9,true);
  strokeCourse(past,accent+'30',[],7);
  strokeCourse(past,accent,[],2.8,true);
  if(map&&c.id==='ember'&&sync)EmberChart.sightlines(ctx,w,h,t,point,sync,c.time);
  const markers=map?[0,c.time]:c.id==='echo'?[18,48,114,139,169]:c.id==='frost'?[14,41,90,117,133]:c.id==='ember'?[22,48,64,83,101,124]:[9,26,66,82,99];
  for(const time of markers){
    const [a,b]=point(time);
    if(Math.abs(px-a)<size*.5)continue;
    ctx.save();ctx.beginPath();ctx.arc(a,b,map?5:3.9,0,Math.PI*2);ctx.fillStyle=time<t?accent:'#3c3c4b';ctx.fill();
    ctx.strokeStyle='#fff7e7';ctx.lineWidth=1.65;ctx.stroke();ctx.restore();
  }
  if(!map&&!compact&&w>555){
    const tmark=c.id==='echo'?169:c.id==='frost'?117:c.id==='ember'?48:75;
    const [ax,ay]=point(tmark);
    if(Math.abs(px-ax)>size*.63){
      const label=c.id==='echo'?'NEEDLE RIDGE':c.id==='frost'?'LIGHTS OUT':c.id==='ember'?'COPPER BURST':'RIGHT ROLL';
      const end=ay+clamp(h*.115,30,58);
      ctx.save();ctx.strokeStyle='#fff8e6ab';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(ax,ay+6);ctx.lineTo(ax,end-5);ctx.stroke();
      ctx.font='600 10px '+monoFont;ctx.textAlign='center';ctx.textBaseline='middle';
      const txtWidth=ctx.measureText(label).width+16;
      ctx.fillStyle='#101727ab';ctx.beginPath();ctx.roundRect(ax-txtWidth/2,end-6,txtWidth,22,4);ctx.fill();ctx.fillStyle='#f9ede2';ctx.fillText(label,ax,end+5);ctx.restore();
    }
  }
  const lead=point(clamp(t+2,0,c.time)),tail=point(clamp(t-2,0,c.time));
  let angle=Math.atan2(lead[1]-tail[1],lead[0]-tail[0])*180/Math.PI;
  if(map)angle+=90;
  else angle=clamp(angle*.5-2,-12,9);
  if(!map&&c.id==='swell')angle+=reading(c,t,branch)[2]*.16;
  const hp=map?size:size*.43;
  plane.style.width=size+'px';
  plane.style.height=hp+'px';
  plane.style.left=px-size/2+'px';plane.style.top=py-hp*.51+'px';
  plane.style.transform='rotate('+angle+'deg)';
  if(c.id==='ember'&&!map)plane.querySelector('.camera-index')?.setAttribute('transform','rotate('+reading(c,t,branch)[2]+')');
  plane.dataset.time=t.toFixed(2);
}

function yPlot(c,i,value,y0,step) {
  const [, ,min,max]=c.channels[i];
  return y0+step*(i+.87-.74*clamp((value-min)/(max-min),0,1));
}
function drawTraces(c) {
  const [ctx,w,h]=resizeCanvas($('#chart'));
  if(!w||!h)return;
  const top=$('.data-title').clientHeight,step=(h-top)/3;
  const small=w<495;
  ctx.clearRect(0,0,w,h);
  const divs=c.time===180?6:c.time===150?5:6;
  ctx.font=(small?'10':'11.5')+'px '+monoFont;
  for(let i=0;i<=divs*6;i++){
    const x=(w-1)*i/(divs*6)+.5;
    const big=i%6===0;
    ctx.fillStyle=big?'#313947':'#242d3b';
    if(big)ctx.fillRect(Math.floor(x),top-12,1,h-top+12);
    else ctx.fillRect(Math.floor(x),top-6,1,6);
    if(big&&(!small||i%12===0||i===divs*6)){
      ctx.textAlign=i===0?'left':i===divs*6?'right':'center';ctx.fillStyle='#9da8ba';
      ctx.fillText(stamp(Math.round(c.time*i/(divs*6))),x,top-23);
    }
  }
  for(let i=0;i<3;i++){
    ctx.fillStyle='#232b37';ctx.fillRect(0,Math.floor(top+i*step),w,1);
    ctx.save();ctx.strokeStyle='#252e39';ctx.setLineDash([2,5]);ctx.beginPath();
    ctx.moveTo(0,top+(i+.5)*step);ctx.lineTo(w,top+(i+.5)*step);ctx.stroke();ctx.restore();
    const g=ctx.createLinearGradient(0,top+i*step,0,top+(i+1)*step);
    g.addColorStop(0,inks[i]+'3a');g.addColorStop(1,inks[i]+'03');
    ctx.lineWidth=1.95;ctx.lineJoin='round';ctx.strokeStyle=inks[i];ctx.fillStyle=g;
    ctx.beginPath();
    for(let n=0;n<=c.time*2;n++){
      const t=n/2,px=t*w/c.time;
      ctx.lineTo(px,yPlot(c,i,reading(c,t)[i],top,step));
    }
    ctx.stroke();
    ctx.lineTo(w,top+(i+1)*step);ctx.lineTo(0,top+(i+1)*step);ctx.closePath();ctx.fill();
  }
}
function setGraphTime(c,t) {
  const values=reading(c,t);
  const h=$('#chart-holder').clientHeight,top=$('.data-title').clientHeight,step=(h-top)/3;
  const cursor=$('#chart-cursor');
  cursor.style.left=(100*t/c.time)+'%';
  $$('#chart-dots i').forEach((el,i)=>el.style.top=yPlot(c,i,values[i],top,step)+'px');
  $$('.readout-value b').forEach((el,i)=>el.textContent=displayValue(c,i,values[i]));
}
function graphLabels(c) {
  $('#channel-readouts').innerHTML=c.channels.map(([name,unit],i)=>`
    <button class="readout" data-do="instruments" data-channel="${i}" style="--ink:${inks[i]}">
      <span class="readout-name">${icon(iconsByCase[c.id][i])}${name}</span>
      <span class="readout-value"><b></b><small>${unit}</small></span>
    </button>`).join('');
  $('#chart-dots').innerHTML=inks.map(color=>`<i style="--ink:${color}"></i>`).join('');
}

function drawPreview(canvas,c) {
  const mode=canvas.dataset.preview;
  const [ctx,w,h]=resizeCanvas(canvas);
  if(w<1||h<1)return;
  if(mode==='map')paintMap(canvas,c);else paintLandscape(canvas,c);
}

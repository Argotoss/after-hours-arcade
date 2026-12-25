/* Tile illustration and the short-lived shower of sparks above the grid. */
window.gardenArt=(()=>{
 const colors=['#ff86be','#6aeaff','#ffcb62'];
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const svg=fragment=>'<svg viewBox="0 0 100 100" aria-hidden="true">'+fragment+'</svg>';
 const flower=(type,lit)=>window.flora(type,lit);
 const icon=name=>'<svg aria-hidden="true" class="icon"><use href="#i-'+name+'"/></svg>';
 function drawStem(pot,live,source,openEnds=0) {
   const dark=live?'#4c7942':'#163c36', base=live?'#a1df6d':'#65907c';
   const light=live?'#e7ffab':'#9cb9a2', line=live?'#f4ffc0':'#97b6a4';
   const leaves=live?'#a6dc64':'#4b7f66';
   const mask=pot.mask;
   let stem='',ornament='';
   // Elbows have a single curved limb, all other shapes fork under a node.
   let bend=[3,6,12,9].indexOf(mask);
   const coords=['50 -2','102 50','50 102','-2 50'];
   let path='';
   if(bend>=0)path='M50 -2V21 Q50 50 79 50H102';
   else {
     for(let d=0;d<4;++d)if(mask & (1<<d)) path+='M50 50L'+coords[d];
   }
   function stroke(color,width,extra=''){
     return '<path d="'+path+'" stroke="'+color+'" stroke-width="'+width+'" '+extra+'/>';
   }
   stem='<g fill="none" stroke-linecap="round" stroke-linejoin="round" transform="rotate('+Math.max(bend,0)*90+' 50 50)">'+
     stroke('#061c1b',15,'opacity=".58"')+stroke(dark,12)+stroke(base,9)+stroke(light,3.8,'class="vein"')+stroke(line,1.4)+'</g>';
   if(!source){
     const leaf=(d,flip,y,size)=>'<g transform="rotate('+d*90+' 50 50) translate(50 '+y+') scale('+(flip?-size:size)+' '+size+')">'+
       '<path d="M-1 1 C-21 1 -25 -11 -28 -23 C-8 -22 -3 -17 -1 1Z" fill="'+leaves+'" stroke="'+dark+'" stroke-width="1.5"/>'+
       '<path d="M-1 1Q-9 -9 -24 -20Q-11 -7 -1 2" fill="'+light+'"/>'+
       '<path d="M-23 -20Q-12 -17 -6 -11" fill="none" stroke="'+light+'" stroke-opacity=".65" stroke-width="1.5"/></g>';
     if(pot.type<0){
       if(bend>=0){
         ornament+=leaf(bend,false,32,.92);
         ornament+=leaf((bend+1)%4,false,31,.65);
         ornament+='<g transform="rotate('+bend*90+' 50 50)"><path d="M56 42Q28 42 21 67Q46 66 56 42" fill="'+leaves+'" stroke="'+dark+'" stroke-width="1.8"/><path d="M55 42Q34 51 24 64" stroke="'+light+'" fill="none" stroke-width="2"/></g>';
       }else{
         let count=0;
         for(let d=0;d<4;++d)if(mask & (1<<d)){
           ornament+=leaf(d,(pot.id%2)===0,count%2?34:39,count%2 ? .74 : .93);
           count++;
         }
         if(count>2) ornament+='<circle cx="50" cy="50" r="8" fill="'+dark+'"/><circle cx="50" cy="50" r="5.5" fill="'+light+'"/>';
         else ornament+='<g transform="rotate('+(mask===10?90:0)+' 50 50)"><path d="M51 53C62 38 74 40 77 41C74 54 62 57 51 53" fill="'+leaves+'" stroke="'+dark+'" stroke-width="1.4"/><path d="M51 53 73 43" stroke="'+light+'" stroke-width="1.3"/></g>';
       }
     }
   }
   if(source){
     ornament='<circle cx="50" cy="50" r="38" fill="#abc768" opacity=".23"/>'+
      '<circle cx="50" cy="50" r="32" fill="#203f2b" stroke="#e0e998" stroke-width="2.6"/>'+
      '<circle cx="50" cy="50" r="27.5" fill="#b8ee7c" stroke="#789847" stroke-width="1.2"/>'+
      '<path d="M55 28 35 53h13l-5 19 23-26H52Z" fill="#153b2a" stroke="#153b2a" stroke-width="1.4" stroke-linejoin="round"/>'+
      '<path d="M12 12 16 16M88 12 84 16M12 88 16 84M88 88 84 84" stroke="#d7cc86" stroke-width="3" stroke-linecap="round"/>';
   }
   // A narrow brass cuff marks every loose live tip. These stay visible
   // even when a puzzle is played without sound or in reduced-motion mode.
   for(let d=0;d<4;++d)if(openEnds & (1<<d)){
     ornament+='<g transform="rotate('+d*90+' 50 50)"><rect x="42" y="1" width="16" height="7" rx="3" fill="#ffda79" stroke="#997745" stroke-width="1"/><path d="M45 3h10" stroke="#fffac6" stroke-width="2" stroke-linecap="round"/><circle cx="50" cy="4" r="8" fill="#ffe175" opacity=".22"/></g>';
   }
   const blossom=pot.type>=0?'<g class="bloom">'+flower(pot.type,live)+'</g>':'';
   return svg('<g class="stem">'+stem+ornament+'</g>'+blossom);
 }
 function animate(el,frames,options){
   if(!media.matches && el && el.animate) el.animate(frames,options);
 }
 const canvas=document.getElementById('sparks'),grid=document.getElementById('grid');
 let particles=[],raf=0;
 function resizeCanvas(){
   const rect=canvas.getBoundingClientRect();
   const ratio=Math.min(2,window.devicePixelRatio || 1);
   const size=Math.round(rect.width*ratio);
   if(canvas.width!==size||canvas.height!==size){canvas.width=size;canvas.height=size;}
   return rect;
 }
 function shower(i,flowerType,delay){
   if(media.matches)return;
   const rect=resizeCanvas(),tile=grid.children[i].getBoundingClientRect();
   const x=(tile.left+tile.width/2-rect.left)*canvas.width/rect.width;
   const y=(tile.top+tile.height/2-rect.top)*canvas.height/rect.height;
   const size=tile.width*(canvas.width/rect.width);
   const time=performance.now()+delay;
   const type=flowerType>=0;
   for(let j=0;j<(type?18:6);j++){
     const a=Math.random()*Math.PI*2;
     const speed=(.17+Math.random()*.61)*size;
     particles.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
       start:time+Math.random()*65,life:(type?680:385)+Math.random()*180,
       color:j%3===0?'#ffffd2':type?colors[flowerType]:'#c9fa89',size:size*(.012+Math.random()*.026)});
   }
   if(!raf)raf=requestAnimationFrame(draw);
 }
 function draw(now){
   const ctx=canvas.getContext('2d');
   if(!ctx){raf=0;particles=[];return;}
   ctx.clearRect(0,0,canvas.width,canvas.height);
   particles=particles.filter(p=>now<p.start+p.life);
   for(const p of particles){
     if(p.start>now)continue;
     const t=(now-p.start)/p.life,travel=1-(1-t)**3;
     const x=p.x+p.vx*travel,y=p.y+p.vy*travel-p.size*5*t;
     const r=p.size*(1-t*t);
     ctx.globalAlpha=Math.min(1,(1-t)*1.8);
     ctx.fillStyle=p.color;
     ctx.beginPath();ctx.moveTo(x,y-r*1.6);ctx.lineTo(x+r*.34,y-r*.28);ctx.lineTo(x+r,y);
     ctx.lineTo(x+r*.34,y+r*.28);ctx.lineTo(x,y+r*1.6);ctx.lineTo(x-r*.34,y+r*.28);
     ctx.lineTo(x-r,y);ctx.lineTo(x-r*.34,y-r*.28);ctx.closePath();ctx.fill();
   }
   ctx.globalAlpha=1;
   raf=particles.length?requestAnimationFrame(draw):0;
 }
 function clear(){
   particles=[];if(raf)cancelAnimationFrame(raf);raf=0;
   const ctx=canvas.getContext('2d');if(ctx)ctx.clearRect(0,0,canvas.width,canvas.height);
 }
 return {colors,svg,icon,flower,drawStem,animate,shower,clear,get reduced(){return media.matches;}};
})();

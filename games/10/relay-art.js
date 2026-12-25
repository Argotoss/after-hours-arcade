// The same world coordinates drive the illustrations, camera and hit targets.
// Measurements drawn over the scenes are diagrammatic, not literal scale bars.
(() => {
  'use strict';
  const {PI,sin,cos,hypot,log10,min,max,abs,round,exp}=Math;
  const tau=PI*2;
  const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n));
  const smooth=t=>(t=clamp(t),t*t*(3-2*t));
  const cream='#ffe5ad', ink='#061222';
  const asNumber=n=>n.toLocaleString('en-US',{maximumSignificantDigits:4});
  const hand=window.stargazerPoints.target;
  const stops=[[0,0],[175,-57],[105,-35],[84,20],[80,-39],hand,[51,-14],[57,-37],[4,-3],[0,0]];

  window.paintRelay=function(c,p,unit,cx,cy,state){
    const {nm,color,value,spot,finished,visited,age}=state;
    const level=Math.floor(p),fraction=p-level;
    const px=max(1,1/unit);
    const thin=clamp(px,1,1.9);
    const lambda=nm/12;
    const [tx,ty]=stops[level];
    c.save();
    c.translate(cx,cy);c.scale(unit,unit);
    c.lineJoin='round';c.lineCap='round';

    function line(x,y,X,Y,stroke,width=1){
      c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);
      c.lineWidth=width*thin;c.strokeStyle=stroke;c.stroke();
    }
    function arc(x,y,r,stroke,width=1,start=0,end=tau){
      c.beginPath();c.arc(x,y,r,start,end);c.lineWidth=width*thin;c.strokeStyle=stroke;c.stroke();
    }
    function spotAt(x,y,r,fill){
      c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill();
    }
    function flare(x,y,r,tone=color,strength=1){
      c.save();c.globalAlpha*=strength;
      c.globalCompositeOperation='lighter';
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'#fff7e2');g.addColorStop(.045,tone);
      g.addColorStop(.16,tone+'a0');g.addColorStop(.38,tone+'4f');g.addColorStop(1,tone+'00');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
      spotAt(x,y,r*.045,'#fff');
      c.restore();
    }
    function glimmer(x,y,r,tone=color){
      flare(x,y,r*2,tone,.8);
      c.save();c.translate(x,y);
      for(let j=0;j<4;j++){
        c.rotate(PI/2);c.beginPath();c.moveTo(-2,0);
        c.quadraticCurveTo(-.5,2,0,j%2?r:r*.66);c.quadraticCurveTo(.5,2,2,0);
        c.fillStyle='#fffbec';c.fill();
      }
      c.restore();
    }
    function sights(x,y,r,tone=cream){
      c.save();
      const rr=max(r,12*px);
      arc(x,y,rr,ink+'ad',2.4);
      arc(x,y,rr,tone+'d5',1);
      for(let i=0;i<4;i++){
        const a=i*PI/2;
        arc(x,y,rr+5*thin,tone,1.4,a-.27,a+.27);
        line(x+(rr-5*thin)*cos(a),y+(rr-5*thin)*sin(a),x+(rr+10*thin)*cos(a),y+(rr+10*thin)*sin(a),tone,.85);
      }
      c.restore();
    }
    function ticks(x,y,r,n,a,b,progress,tone=color){
      const ext=b-a;
      for(let j=0;j<=n;j++){
        const ang=a+ext*j/n,outer=r+(j%5===0?10:4);
        line(x+cos(ang)*r,y+sin(ang)*r,x+cos(ang)*outer,y+sin(ang)*outer,j/n<=progress?tone+'cd':'#cedfff45',j%5===0?1.4:.75);
      }
    }
    function tag(x,y,text,align='center',tone=color){
      const scale=clamp(px,1,2.4);
      c.save();c.translate(x,y);c.scale(scale,scale);
      c.font='500 11.5px Menlo, Consolas, monospace';c.textBaseline='middle';
      const w=c.measureText(text).width+22,left=align==='right'?-w:align==='left'?0:-w/2;
      c.fillStyle='#040e1ee8';c.beginPath();
      if(c.roundRect)c.roundRect(left,-12,w,24,7);else c.rect(left,-12,w,24);
      c.fill();c.strokeStyle=tone+'73';c.lineWidth=.8;c.stroke();
      c.fillStyle=tone;c.fillText(text,left+11,.5);c.restore();
    }
    function ray(x,y,X,Y,gain=1,tone=color){
      c.save();
      c.globalCompositeOperation='lighter';
      c.globalAlpha*=gain;
      line(x,y,X,Y,tone+'18',13);line(x,y,X,Y,tone+'42',5.5);
      line(x,y,X,Y,tone,1.75);line(x,y,X,Y,'#fffae8ae',.65);
      c.restore();
    }
    // Viewed in one plane, perpendicular to the indicated direction of travel.
    function wave(x,y,X,Y,period,height,alpha=1,phase=0){
      const length=hypot(X-x,Y-y);
      if(length<.1)return;
      c.save();c.translate(x,y);c.rotate(Math.atan2(Y-y,X-x));
      c.globalAlpha*=alpha;
      const count=min(980,max(80,Math.ceil(length/period*13)));
      const path=new Path2D();
      for(let i=0;i<=count;i++){
        const t=i/count;
        const envelope=min(1,t*12,(1-t)*12);
        const yy=sin(t*length/period*tau+phase)*height*envelope;
        if(!i)path.moveTo(0,0);else path.lineTo(t*length,yy);
      }
      c.strokeStyle=ink+'8f';c.lineWidth=3.6*thin;c.stroke(path);
      c.strokeStyle=color;c.lineWidth=1.6*thin;c.stroke(path);
      c.restore();
    }
    function source(){
      // Three diffraction orders trace physically distinct wave spacings.
      c.save();c.translate(tx,ty);
      arc(0,0,95,'#f9e3b67d',.8,-PI*.81,PI*.78);
      arc(0,0,108,'#d7eaff50',.7,-PI*.81,PI*.78);
      const slot=(nm===460?-1:nm===650?1:0);
      ticks(0,0,100,60,-PI*.75,PI*.75,(slot+2)/4);
      const a=-1.24+slot*.54;
      const ex=cos(a)*99,ey=sin(a)*99;
      line(0,0,ex,ey,'#fff5dc88',.8);
      spotAt(ex,ey,5,color);flare(ex,ey,23);
      sights(0,0,25,color);glimmer(0,0,31);
      c.restore();
      const y=ty-100;
      wave(tx-320,y,tx-24,ty-13,lambda,10,.89,age*1.6);
      tag(tx-212,y-36,nm+' nm · SUN');
    }
    function crossing(){
      const estimate=value??100;
      const n=clamp(log10(max(1,estimate))/5);
      sights(tx,ty,16);
      ray(22,-7,tx,ty,.48);
      flare(tx,ty,35);
      // A projected measuring tape floats above the orbit plane.
      c.save();c.translate(.5,-27);c.rotate(-.16);
      c.setLineDash([3,5]);
      line(0,-29,-154,-151,'#ffc980a3',.95);
      line(105,6,171,-151,'#d5e7fdbd',.95);c.setLineDash([]);
      const base=-151;
      line(-154,base,171,base,'#f6ead573',1);
      for(let j=0;j<=50;j++){
        const x=-154+j*6.5;
        line(x,base-3,x,base+(j%10===0?17:j%5===0?10:4),j<=50*n?color:'#d2e7ff77',j%10===0?1.65:.8);
      }
      const m=-154+n*325;
      ray(-154,base,m,base,.78);glimmer(m,base,10);
      c.restore();
      tag(-20,-246,asNumber(estimate)+' EARTHS');
    }
    function air(){
      const altitude=value??65,a=altitude*PI/180;
      const gain=window.RelayOptics.transmission(nm,altitude);
      const vx=-cos(a),vy=-sin(a);
      const proj=vx*tx+vy*ty;
      const d=-proj+Math.sqrt(proj*proj+205*205-tx*tx-ty*ty);
      const x=tx+vx*d,y=ty+vy*d;
      const startX=tx+vx*360,startY=ty+vy*341;
      glimmer(startX,startY,21);
      wave(startX,startY,x,y,lambda,6,.86);
      ray(startX,startY,x,y,.85);
      ray(x,y,tx,ty,.16+.78*gain);
      flare(x,y,64,color,.86);
      const polar=Math.atan2(y,x);
      for(let i=0;i<5;i++)arc(0,0,205+3*i,color+'53',.85,polar-.38,polar+.38);
      for(let i=0;i<36;i++){
        const ang=i*2.39996,len=(16+i*7%83)*(1-gain);
        const X=x+cos(ang)*len,Y=y+sin(ang)*len;
        line(x,y,X,Y,color+'3e',.6);
        spotAt(X,Y,i%4===0?1.8:1,color+'b5');
      }
      const gate=round(gain*100);
      sights(tx,ty,17,gate>=46&&gate<=54?color:cream);
      flare(tx,ty,57,color,min(1,gain*1.4));
      tag(tx+36,ty+56,gate+'% · PORT');
    }
    function harbor(){
      const delta=value??.53,x=-282,y=-43;
      const end=ty+delta*123;
      const gain=state.signal.percent/100;
      ray(-367,-204,x,y,gain);wave(-367,-204,x,y,lambda,5,.4+gain);
      flare(x,y,35);
      c.save();c.translate(x,y);c.rotate(delta*.63);
      c.beginPath();c.moveTo(0,-18);c.lineTo(17,11);c.lineTo(-17,11);c.closePath();
      c.fillStyle='#9aceece6';c.fill();c.strokeStyle='#fff5cd';c.lineWidth=1.2*thin;c.stroke();c.restore();
      ray(x,y,tx,end,.34+gain);
      glimmer(tx,end,delta===0?24:11);
      sights(tx,ty,15,delta===0?color:cream);
      if(delta===0){
        for(let i=0;i<43;i++){
          const yy=59+i*2.9;
          const dx=cos(i*107)*8;
          line(tx+dx-i*.23,yy,tx+dx+i*.29,yy,color+'a0',1.25);
        }
      }
      tag(tx,-125,delta===0?'LINKED':'RECEIVER');
    }
    function palm(){
      const {x,y,hit,assisted}=spot||{x:-153,y:-58};
      const glow=hit?1:state.signal.percent/100;
      if(assisted&&!hit){
        c.setLineDash([3,6]);line(x,y,tx,ty,cream,1.2);c.setLineDash([]);
      }
      ray(x-83,y-115,x,y,.38);
      flare(x,y,65,color,glow);
      glimmer(x,y,17);
      sights(tx,ty,15,hit?color:cream);
      if(hit){
        for(let j=0;j<4;j++)arc(tx,ty,35+j*8,color+'68',.8,.38,2.45);
      }else{
        arc(x,y,19*px,color+'d0',1.2);
        tag(x,y+47*thin,'DRAG');
      }
    }
    function cell(){
      const count=value??10;
      const cycles=clamp(count,1,76);
      const length=374,period=length/cycles;
      const y=3;
      c.save();c.translate(3,y);c.rotate(.19);
      c.fillStyle=ink+'ab';c.fillRect(-187,-24,374,48);
      line(-187,0,187,0,'#dceaff74',.8);
      wave(-187,0,187,0,period,13,.95);
      for(let i=-1;i<=1;i+=2){
        line(187*i,-30,187*i,30,cream,1.65);
        line(187*i,-30,177*i,-30,cream,1);
        line(187*i,30,177*i,30,cream,1);
      }
      c.restore();
      tag(0,-224,asNumber(count)+' WAVES · 20 µm');
      if(count>76)tag(0,223,'PATTERN COMPRESSED');
    }
    function helix(){
      const loaded=clamp(value||0,0,350),goal=nm/2;
      // Each illuminated bead is one double helix diameter. The gold
      // bracket marks the wavelength the player selected at the source.
      const r=219,a=-PI/2;
      arc(0,0,r,ink+'99',12);
      for(let i=0;i<350;i++){
        const angle=a+i/350*tau;
        const high=i%25===0;
        const R=r+(high?9:0);
        const fill=i<loaded?color:i<goal?'#b8d4e461':'#697c9840';
        if(high)line(r*cos(angle),r*sin(angle),R*cos(angle),R*sin(angle),fill,1.1);
        spotAt(r*cos(angle),r*sin(angle),i%5===0?2.1:1.04,fill);
      }
      const g=a+goal/350*tau;
      line(202*cos(g),202*sin(g),237*cos(g),237*sin(g),cream,2.4);
      glimmer(r*cos(a+loaded/350*tau),r*sin(a+loaded/350*tau),10);
      tag(0,-254,loaded+' × 2 nm');
    }
    function atom(){
      const ratio=value??1;
      const r=179*ratio/(2000/140);
      const diff=abs(ratio-2000/140);
      c.save();c.setLineDash([16,8]);
      arc(0,0,179,cream+'cc',1.5);c.restore();
      arc(0,0,r,color,1.6);
      ticks(0,0,194,80,-PI*1.25,PI*.25,clamp((ratio-1)/20));
      if(diff<.56){
        for(let j=1;j<=4;j++)arc(0,0,179+j*4,color+'4c',.85);
        flare(4,-3,44,color,.84);
      }
      tag(0,222,ratio.toFixed(1)+'× · CARBON');
    }
    function proton(){
      const n=clamp(log10(max(1,value??1000))/6);
      // Three sets of spokes suggest powers of ten around the nucleus.
      for(let k=0;k<6;k++){
        const a=-PI/2+k*tau/6;
        const v=clamp(n*6-k);
        arc(0,0,224,'#c7e4ff39',3,a+.02,a+tau/6-.02);
        if(v>.01)arc(0,0,224,color,2.5,a+.02,a+.02+v*(tau/6-.04));
        ticks(0,0,231,20,a+.02,a+tau/6-.02,v);
      }
      flare(cos(n*tau-PI/2)*224,sin(n*tau-PI/2)*224,31);
      tag(0,265,asNumber(value??1000)+' PROTONS');
    }
    function seal(){
      // Every wavelength closes a different rosette. Previously completed
      // wavelengths contribute an extra trace in the final instrument.
      const collection=state.records||{};
      const colors={460:'#7ec6ff',550:'#9ce9a3',650:'#ff8e78'};
      c.save();
      for(const [key,hue] of Object.entries(colors)){
        if(!(key in collection)&&Number(key)!==nm)continue;
        const lobes=Number(key)===460?13:Number(key)===550?11:9;
        const emphasized=Number(key)===nm;
        const trace=state.seals[key];
        const tilt=(trace?.angle??0)*PI/20;
        const altitude=(trace?.altitude??0)*PI/18;
        const earned=key in collection;
        c.setLineDash(earned?[]:[4,7]);
        c.globalAlpha=emphasized ? (earned ? .92 : .63) : .43;
        for(let j=0;j<4;j++){
          c.beginPath();
          for(let k=0;k<=600;k++){
            const angle=k/600*tau;
            const r=211+20*cos(lobes*angle+j*.37+tilt)+12*sin(2*angle+j*.6+altitude);
            const x=r*cos(angle),y=r*sin(angle);
            if(!k)c.moveTo(x,y);else c.lineTo(x,y);
          }
          c.strokeStyle=hue+'a3';c.lineWidth=.85*thin;c.stroke();
        }
      }
      c.restore();
      ticks(0,0,245,90,0,tau,1);
      for(let j=0;j<9;j++){
        const a=j*tau/9-PI/2;
        glimmer(cos(a)*246,sin(a)*246,9);
      }
      arc(0,0,261,cream+'73',.9);
    }
    // Each full bead advances one order of magnitude. The last, fractional
    // segment ends at the exact ratio. Both ends are signed by the two rings.
    function model(){
      const {orders,setting,anchor,result}=state.model;
      const decades=abs(orders);
      const direction=orders<0?-1:1;
      const angle=-PI*.65+setting*.5*PI;
      const winding=direction*tau*(.32+decades/10);
      const point=t=>{
        const a=angle+winding*t,r=150+t*91;
        return [r*cos(a),r*sin(a)];
      };
      c.save();
      if(fraction)c.globalAlpha*=1-.76*sin(fraction*PI);
      arc(0,0,149,cream+'70',.8);
      arc(0,0,241,color+'6e',.9);
      ticks(0,0,250,90,PI*.8,PI*2.2,setting);
      const a=PI*.8+setting*PI*1.4;
      line(cos(a)*247,sin(a)*247,cos(a)*270,sin(a)*270,cream,1.8);
      const curve=new Path2D(),parts=round(140+decades*21);
      for(let j=0;j<=parts;j++){
        const [x,y]=point(j/parts);
        if(!j)curve.moveTo(x,y);else curve.lineTo(x,y);
      }
      c.lineWidth=7*thin;c.strokeStyle='#041120a8';c.stroke(curve);
      c.lineWidth=1.35*thin;c.strokeStyle=color+'c9';c.stroke(curve);
      const [x0,y0]=point(0),[x1,y1]=point(1);
      flare(x0,y0,19,cream);spotAt(x0,y0,4.4*thin,cream);
      arc(x0,y0,8*thin,cream,1);
      for(let i=1;i<=decades*10;i++){
        const [x,y]=point(i/(decades*10));
        if(i%10===0){
          const r=i%50===0?5.4:3.3;
          flare(x,y,r*3.6,color,.65);
          spotAt(x,y,r*thin,color);
          spotAt(x,y,r*.54*thin,'#fff9e3');
        }else spotAt(x,y,.88*thin,color+'9f');
      }
      glimmer(x1,y1,18);
      arc(x1,y1,11*thin,color,1.3);
      tag(0,-267,anchor+'  →  '+result);
      c.restore();
    }
    function transfer(){
      const [x0,y0]=stops[level];
      const [x1,y1]=stops[level+1];
      const f=smooth(fraction),enter=smooth((fraction-.37)/.63),exit=1-smooth(fraction*1.55);
      const size=state.model ? .81 : 1;
      const x=(x0*exit+x1*enter)*size,y=(y0*exit+y1*enter)*size;
      const intensity=sin(PI*fraction);
      const r=18+intensity*105;
      // One ring for every power of ten, projected through the same plane
      // in either direction. A larger gap passes more rings on the way in.
      if(state.span&&!state.model){
        const order=state.span.order;
        const nearest=Math.floor(order);
        c.save();
        for(let meter=nearest-1;meter<=nearest+1;meter++){
          const radius=109*exp((meter-order)*1.3);
          const alpha=smooth((radius-21)/42)*(1-smooth((radius-205)/150));
          if(alpha<.01)continue;
          c.globalAlpha=alpha*intensity*.78;
          const theta=(meter%4)*PI/20;
          arc(x,y,radius,cream+'60',.7);
          for(let j=0;j<4;j++){
            const a=j*PI/2+theta;
            arc(x,y,radius+4,color+'a0',1.25,a-.19,a+.19);
            ticks(x,y,radius+7,10,a-.14,a+.14,.5);
          }
        }
        if(intensity>.23){
          c.globalAlpha=smooth((intensity-.23)/.35);
          tag(0,242,'≈ '+state.span.text+' ACROSS');
        }
        c.restore();
      }
      flare(x,y,r,color,.95);
      for(let i=0;i<5;i++){
        const radius=7+intensity*(28+14*i);
        const angle=tau*f+i*.76;
        arc(x,y,radius,color+'9a',1.25,angle,angle+intensity*2.25);
      }
      if(intensity>.03){
        const a=1.4+f*3.7;
        wave(x+cos(a)*intensity*260,y+sin(a)*intensity*260,x,y,lambda,12*intensity,intensity,-f*tau);
      }
    }

    if(state.model){
      model();
      if(fraction>0)transfer();
    }
    else if(fraction>0)transfer();
    else if(finished)seal();
    else [null,source,crossing,air,harbor,palm,cell,helix,atom,proton][level]?.();
    if(age<1&&level>0&&!fraction&&!visited){
      c.globalAlpha*=(1-age)**2;
      for(let i=0;i<3;i++)arc(tx,ty,6+(i+1)*age*51,color,1);
    }
    c.restore();
  };
})();

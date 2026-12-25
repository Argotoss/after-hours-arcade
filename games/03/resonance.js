'use strict';

// The received constellation is a rendering of the player's four pulse lengths.
// Its harmonic traces use their key timings as phase offsets.
const Resonance = (() => {
  function draw(canvas,s,index=-1) {
    const w=1120,h=380;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const c=canvas.getContext('2d',{alpha:false}),rand=randomStream(361309);
    const tau=Math.PI*2;
    const glow=(x,y,r,col)=>{
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#00000000');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
    };
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#030d1a');sky.addColorStop(.63,'#0b2942');sky.addColorStop(.89,'#164059');sky.addColorStop(1,'#456373');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    c.globalCompositeOperation='lighter';
    glow(w*.53,h*.83,425,'#036065');
    const notes=[...s.call].map((b,i)=>({x:w*(.18+i*.2133),y:h*(b==='1'?.31:.51),long:b==='1',phase:(s.cadence[i%3]||420)*.008}));
    for(let i=0;i<1900;i++){
      const x=rand()*w,y=rand()*h;
      const k=rand()**5;
      c.fillStyle='rgba(183,225,249,'+(.35+rand()*.45)+')';
      c.fillRect(x,y,.8+k*2,.8+k*2);
      if(k>.91)glow(x,y,7,'#98ddff66');
    }
    for(let j=0;j<68;j++){
      const u=j/67;
      c.beginPath();
      for(let x=0;x<w+4;x+=4){
        let y=281+37*u+Math.sin(.016*x+u*5)*17;
        for(const n of notes){
          const a=(x-n.x)/128;
          y-=(222-n.y)*Math.exp(-a*a*1.25)*(.8+.53*Math.cos(u*2+Math.abs(a)+n.phase));
          y+=32*Math.sin((a+.5)*4+u*4.6+n.phase)*Math.exp(-a*a*.74);
        }
        c.lineTo(x,y);
      }
      c.lineWidth=.85+u*.36;
      c.strokeStyle=j%4?'rgba(26,179,187,.17)':'rgba(76,220,193,.47)';
      c.stroke();
    }
    c.beginPath();for(const n of notes)c.lineTo(n.x,n.y);
    c.setLineDash([6,10]);c.lineWidth=1.5;c.strokeStyle='#e7e4c693';c.stroke();c.setLineDash([]);
    for(const [i,n] of notes.entries()){
      const {x,y,long}=n,live=i===index;
      glow(x,y,live?166:114,live?'#cd8744':'#965a23');
      glow(x,y,35,live?'#ffbf6a':'#d48231');
      c.strokeStyle=live?'#ffe9b3':'#ffd89b';c.lineWidth=2;
      for(let k=0;k<4;k++){
        c.beginPath();c.arc(x,y,(live?50:35)+k*10,0,tau);
        c.strokeStyle='rgba(255,195,116,'+(.48-.105*k)+')';c.stroke();
      }
      c.fillStyle='#ffeca0';
      c.beginPath();c.roundRect(x-(long?32:10),y-9,long?64:20,18,10);c.fill();
      if(live){
        c.lineWidth=2;c.strokeStyle='#ffc88391';c.beginPath();c.moveTo(x,y-93);c.lineTo(x,y+93);c.stroke();
      }
      for(let j=0;j<300;j++){
        const angle=rand()*tau,distance=20+rand()**2*112;
        c.fillStyle='rgba(255,199,117,'+(rand()*.72)+')';
        c.fillRect(x+Math.cos(angle)*distance,y+Math.sin(angle)*distance,1.8,1.8);
      }
    }
    c.globalCompositeOperation='source-over';
    for(let j=0;j<2;j++){
      c.beginPath();c.moveTo(0,h);
      for(let x=0;x<w+2;x+=2){
        const y=310+j*24+Math.sin(x*.014+j*9)*19+Math.sin(x*.047)*6+Math.sin(x*.074+j)*3+rand()*(j?13:5);
        c.lineTo(x,y+Math.min(x,w-x)*.065);
      }
      c.lineTo(w,h);c.fillStyle=j?'#071322':'#163347';c.fill();
    }
    for(let x=25;x<w;x+=5+rand()*17){
      const y=362+6*Math.cos(x*.023)+rand()*13;
      if(rand()<.43)continue;
      c.fillStyle='#ffd598';c.fillRect(x,y,2,2);
      glow(x,y,8,'#ffb74c87');
    }
  }
  return {draw};
})();

/* The same physical reading on a dispatch, on the map and in a reconstructed
   sky. Each portrait uses the substance the player actually left behind. */
(function(root){
  'use strict';
  const unit=(n,cap,defaultValue=0)=>Number.isInteger(n)&&n>=0&&n<=cap?n:defaultValue;
  const bits=(m,n)=>Array.from({length:n},(_,i)=>(m>>i)&1);
  const pi=Math.PI;
  const spike=(x,mean,width)=>Math.exp(-(((x-mean)/width)**2));
  function capture(e){
    const s=e.state,series=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
    if(e.key==='unlit'){
      const reach=unit(s.reach,8);
      const roads=bits(unit(s.roads,7),3),cuts=bits(unit(s.cuts,3),2);
      let label='Shadow reaches grain '+reach+' of 8';
      if(s.cuts!==undefined)label+=' · '+['one childhood','listener apart','caller apart','twins'][unit(s.cuts,3)];
      if(s.roads!==undefined)label+=' · '+roads.reduce((a,b)=>a+b,0)+' of 3 dark roads';
      return {label,read:x=>{
        const joint=cuts.some((cut,i)=>cut&&Math.abs(x-.22-i*.17)<.013);
        const road=s.roads!==undefined&&roads.some((dark,i)=>dark&&Math.abs(x-.78-i*.075)<.023);
        if(road||(!joint&&x>.1&&x<.14+reach*.066))return .012;
        return (.36+.46*Math.cos(x*pi*38)**2)*(.72+.28*Math.sin(x*13)**2)+.18*spike(x,.54,.008);
      }};
    }
    if(e.key==='reef'){
      const levels=series(5,i=>unit(s.pools?.[i],10));
      const names=['Eye','Tongue','Root','Oar','Ear'];
      return {label:levels.map((n,i)=>names[i]+' '+n).join(' · '),read:x=>{
        const j=Math.min(4,Math.floor(5*x)),z=5*x-j;
        return levels[j]?Math.sqrt(levels[j]/Math.max(...levels))*Math.sin(z*pi)**.7*(.58+.42*Math.cos(z*pi*(levels[j]+1))**2):.016;
      }};
    }
    if(e.key==='salt'){
      const grains=['Name','Nest','Laugh','Farewell'];
      const gone=grains.map((_,i)=>Array.isArray(s.lost)&&s.lost.includes(i));
      const left=grains.filter((_,i)=>!gone[i]);
      return {label:'Still in the crystal · '+(left.join(' / ')||'none'),read:x=>{
        const j=Math.min(3,Math.floor(x*4)),z=x*4-j;
        if(gone[j])return .012;
        return .055+.48*spike(z,.38,.07)+.86*spike(z,.52,.039)+.32*spike(z,.61,.082)+.24*spike(z,.75,.03);
      }};
    }
    if(e.key==='glass'){
      const panes=['Dawn','Noon','Dusk'],lone=unit(s.lone,2),gap=unit(s.gap,2,1);
      const front=unit(s.front,2),seated=s.seated===true;
      let label=panes[lone]+(s.proxy===true?' carries a foreign vote · ':' dissents · ')+(seated?'seated':'unseated');
      if(s.front!==undefined)label+=' · '+panes[front]+' in front';
      if(s.gap!==undefined)label+=' · '+['overlap','touch','part'][gap];
      return {label,read:x=>{
        let a=.015;
        for(let i=0;i<3;i++){
          const peakPos=.5+(i-1)*(.075+.105*gap);
          const f=i===lone?(seated?18:7):10;
          a+=spike(x,peakPos,i===front ? .13 : .072)*(.64+.3*Math.cos(pi*(x-peakPos)*f*2));
        }
        return Math.min(a,1);
      }};
    }
    if(e.key==='kites'){
      const a=unit(s.dawn,3),b=unit(s.dusk,3);
      const rain=s.gold!==undefined;
      const load=bits(unit(s.cargo,7),3),carried=['dawn','rain','dusk'].filter((_,i)=>load[i]);
      let label='Dawn '+a+' · Dusk '+b;
      if(s.extraRain)label+=' · '+unit(s.extraRain,2)+' borrowed drops';
      if(rain)label+=' · rain '+unit(s.gold,3)+' / '+unit(s.blue,3);
      if(s.cargo!==undefined)label+=' · '+(carried.join(' + ')||'empty sail');
      return {label,read:x=>{
        const up=Math.sin(x*pi*(3+a*2)),down=Math.sin(x*pi*(4+b*2));
        const mass=load.reduce((n,k,i)=>n+k*spike(x,.23+.27*i,.025),0);
        const drops=rain?(x<.5?unit(s.gold,3):unit(s.blue,3)):2;
        return .045+Math.min(.94,Math.abs(up+down)*(.16+.075*drops)+.45*mass);
      }};
    }
    const names=['bell','young','ice'];
    const order=typeof s.order==='string'&&/^[012]{3}$/.test(s.order)?[...s.order].map(Number):[];
    const n=unit(s.target,2);
    const bell=s.shared===true?'Shared bell':s.high===true?'High bell':'Deep bell';
    const label=bell+(order.length?' · '+order.map(i=>names[i]).join(' → '):'')+
      (s.target!==undefined?' · '+[5,0,2][n]+' connected pools':'');
    const notes=order.length?order:s.shared===true?[0,2,0]:s.high===true?[1,0,2]:[2,1,0];
    return {label,read:x=>{
      const j=Math.min(2,Math.floor(x*3)),z=x*3-j;
      const echo=(.5+.46*Math.cos(z*pi*2*(notes[j]+2)))*Math.exp(-2.1*(1-z));
      return .035+echo*(s.target===undefined?1:[1,.32,j===2 ? .8 : .45][n]);
    }};
  }
  function samples(e,n){
    const {label,read}=capture(e),phase=e.kind==='fracture' ? .16 : 0;
    const points=Array.from({length:n},(_,i)=>{
      const x=(i+.5)/n;
      const v=Math.max(.012,Math.min(1,read(x)));
      return [v,Math.min(v*.8,phase)];
    });
    const echo=e.donor?RelayArt.colors[Chorus.keyAt(e.donor.id)]:null;
    return {points,label,color:RelayArt.colors[e.key],echo};
  }
  function figure(e){
    const {points,label,color,echo}=samples(e,165);
    const bars=points.map(([v,g],i)=>{
      const r=(v*19).toFixed(1),y=(g*19).toFixed(1);
      return 'M'+(1+3*i)+' -'+r+'V-'+y+'M'+(1+3*i)+' '+y+'V'+r;
    }).join('');
    return `<figure class="relay-imprint" style="--imprint:${color}">
      <svg viewBox="0 -22 495 44" preserveAspectRatio="none" aria-hidden="true">
        <path stroke="currentColor" opacity=".18" d="M0 0H495M0-12H495M0 12H495"/>
        <path d="${bars}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.45"/>
        ${echo?`<path d="M0 0H495" stroke="${echo}" stroke-dasharray="2 7" stroke-width="2.5"/>`:''}
      </svg><figcaption>${label}</figcaption></figure>`;
  }
  function plot(g,w,h,e){
    const {points,color,echo}=samples(e,Math.max(1,Math.floor(w/2)));
    g.save();g.strokeStyle=color;g.lineWidth=1.12;g.lineCap='round';g.translate(1,h/2);
    points.forEach(([v,gap],i)=>{
      const r=v*h*.46,y=gap*h*.46;
      g.beginPath();g.moveTo(i*2,-r);g.lineTo(i*2,-y);g.moveTo(i*2,y);g.lineTo(i*2,r);g.stroke();
    });
    if(echo){
      g.strokeStyle=echo;g.lineWidth=2;g.setLineDash([1,7]);
      g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.stroke();
    }
    g.restore();
  }
  root.Impressions={figure,plot};
})(globalThis);

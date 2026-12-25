'use strict';

const Instruments = (() => {
  const byId=id=>document.getElementById(id);
  const TAU=Math.PI*2;
  const marker='#ffb958';
  function texture() {
    const paper=document.createElement('canvas'),N=163,rnd=randomStream(582);
    paper.width=N;paper.height=N;
    const c=paper.getContext('2d'), pixels=c.createImageData(N,N);
    for(let i=0;i<pixels.data.length;i+=4){
      const base=rnd()<.48?2:241;
      pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=base;pixels.data[i+3]=Math.floor(rnd()**1.5*12);
    }
    c.putImageData(pixels,0,0);
    document.documentElement.style.setProperty('--grain','url('+paper.toDataURL()+')');
  }
  function dimensions(el) {
    const ratio=Math.min(2,window.devicePixelRatio || 1);
    const w=el.clientWidth,h=el.clientHeight;
    el.width=Math.max(1,Math.round(w*ratio)); el.height=Math.max(1,Math.round(h*ratio));
    const c=el.getContext('2d');
    c.scale(ratio,ratio);
    return {c,w,h};
  }
  function stroke(c,x,y,u,v,col,width=1) {
    c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  function circle(c,x,y,r,col,fill=false,line=1) {
    c.beginPath();c.arc(x,y,r,0,TAU);
    if(fill){c.fillStyle=col;c.fill();}else{c.strokeStyle=col;c.lineWidth=line;c.stroke();}
  }
  function drawChart(s) {
    const {w,h,c}=dimensions(byId('chart'));
    if(!w||!h)return;
    const rnd=randomStream(4707);
    const R=Math.min(w,h)*.433, ox=w/2,oy=h/2;
    const p=(a,r)=>[ox+Math.cos(a)*r,oy+Math.sin(a)*r];
    const xy=name=>[ox+Station.fields[name].x*R,oy+Station.fields[name].y*R];
    // Star density and the faint diagonal dust lane are fixed to the chart.
    for(let i=0;i<w*h/104;i++){
      const x=rnd()*w,y=rnd()*h;
      const brightness=rnd()**3;
      const radius=.24+brightness*.88;
      c.globalAlpha=.35+brightness*.55;
      if(rnd()>.78 || Math.abs((y-.67*h)+(x-w/2)*1.12)<R*.5)
        circle(c,x,y,radius,'#b4f7ed',true);
      else circle(c,x,y,radius*.58,'#6dc8bd',true);
      if(brightness>.984){
        stroke(c,x-3.5,y,x+3.5,y,'#b0e8dabe',.75);stroke(c,x,y-3.5,x,y+3.5,'#b0e8dabe',.75);
        circle(c,x,y,4.7,'#77c9d230',true);
      }
    }
    c.globalAlpha=1;
    const step=Math.max(20,R*.24);
    c.setLineDash([1,4]);
    for(let i=-9;i<10;i++){
      stroke(c,ox+i*step,0,ox+i*step,h,'#4e978852',.6);
      stroke(c,0,oy+i*step,w,oy+i*step,'#4e978852',.6);
    }
    c.setLineDash([]);
    circle(c,ox,oy,R,'#5dafa38f',false,1.1);
    circle(c,ox,oy,R*.955,'#54bca26e',false,.72);
    for(let i=0;i<180;i++){
      const a=i/180*TAU;
      stroke(c,...p(a,R*.994),...p(a,R*(i%15===0?.89:i%5===0?.93:.972)),i%15===0?'#84c8b7b0':'#64bfa489',.75);
    }
    c.setLineDash([2,4]);
    for(let i=0;i<12;i++){
      const a=TAU*i/12;
      stroke(c,ox,oy,...p(a,R*.955),i%3===0?'#72c5b594':'#7acfbe57',.8);
    }
    for(let i=1;i<=4;i++)circle(c,ox,oy,R*.19*i,'#6eb6a875',false,.9);
    c.setLineDash([]);
    c.textAlign='center';c.textBaseline='middle';
    c.font='500 '+Math.max(10,Math.round(R*.074))+'px Menlo,monospace';c.fillStyle='#82b6b0';
    ['N','E','S','W'].forEach((v,i)=>c.fillText(v,...p((i-1)*Math.PI/2,R*1.082)));
    // A few hand plotted constellations provide a reference if a baseline is incomplete.
    const trails=[
      [[-.87,-.08],[-.64,-.22],[-.63,-.32],[-.44,-.47],[-.23,-.83],[-.10,-.77],[.03,-.68]],
      [[.42,-.34],[.51,-.14],[.75,.01],[.73,.18],[.55,.24]],
      [[-.49,.44],[-.21,.35],[-.24,.17],[-.04,.03],[.14,.08],[.23,-.04]],
      [[.44,.54],[.06,.64],[-.12,.8],[-.27,.73],[-.43,.78]]
    ];
    for(const points of trails){
      let last=null;
      for(const [x,y] of points){
        const q=[ox+x*R,oy+y*R];
        if(last)stroke(c,...last,...q,'#71c6b483',.78);
        circle(c,...q,1.42,'#a5e8dc',true);last=q;
      }
    }
    if(s.far?.active&&typeof FarSpectrum!=='undefined')FarSpectrum.chart({c,w,h,R,ox,oy,xy,s,target:FarBank.target(s)});
    if(!s.far?.active&&s.night===3) for(const [i,id] of ['lark','kite'].entries()){
      if(!Station.has(s,id))continue;
      const [x,y]=xy(Station.channels[id].field),[u,v]=xy('Rook');
      c.setLineDash([6,4]);
      const color=i?'#8edcf8':'#ffb875';
      c.shadowBlur=4;c.shadowColor=color;
      stroke(c,x-(u-x)*.55,y-(v-y)*.55,u+(u-x)*1.35,v+(v-y)*1.35,color,1.5);
      c.setLineDash([]);c.shadowBlur=0;
    }
    for(const name of Station.names) {
      const [x,y]=xy(name);
      const b=byId('target-'+name);
      b.style.left=x+'px';b.style.top=y+'px';
      b.setAttribute('aria-pressed',String(s.field===name));
      b.classList.toggle('lost',!!Station.lost(s,name));
    }
    byId('map-mode').textContent=s.far?.active?'Far bank':s.night===3?[Station.has(s,'lark'),Station.has(s,'kite')].filter(Boolean).length+'/2 fixes':'5 fields';
  }

  const bars=['012345','12','01643','01623','5612','05623','056234','012','0123456','012356'];
  const segments=[
    '5,0 30,0 33,3 30,6 5,6 2,3',
    '31,7 34,4 37,7 37,25 34,28 31,25',
    '31,33 34,30 37,33 37,51 34,54 31,51',
    '5,52 30,52 33,55 30,58 5,58 2,55',
    '0,33 3,30 6,33 6,51 3,54 0,51',
    '0,7 3,4 6,7 6,25 3,28 0,25',
    '6,26 30,26 33,29 30,32 6,32 3,29'
  ];
  let lastReading;
  function showDigits(value) {
    if(lastReading===value)return;
    lastReading=value;
    let x=0,svg='';
    for(const letter of value){
      if(letter==='.'){
        svg+='<circle cx="'+(x+2)+'" cy="54" r="3.9" fill="#ffc174"/>';x+=12;
      }else{
        svg+='<g transform="translate('+x+' 0)">'+segments.map((seg,i)=>
          '<polygon points="'+seg+'" fill="'+(bars[+letter].includes(String(i))?'#ffc174':'#33291c')+'"/>').join('')+'</g>';
        x+=42;
      }
    }
    byId('frequency').innerHTML=svg;
    byId('frequency').setAttribute('viewBox','-1 -1 '+(x-3)+' 60');
    byId('frequency').setAttribute('aria-label',value+' megahertz');
  }

  // The trace and the scrolling scan lines sample the same synthetic spectrum.
  const bins=512;
  const waterfall=document.createElement('canvas');
  waterfall.width=bins;waterfall.height=110;
  const ctx=waterfall.getContext('2d',{alpha:false});
  const scan=ctx.createImageData(bins,1);
  const signal=new Float32Array(bins);
  let frame=0,cacheKey='',size;
  const rng=randomStream(777);
  const colors=[];
  const palette=[[2,12,22],[6,33,49],[11,63,78],[13,112,123],[32,175,166],[125,239,197],[225,254,201],[255,227,144]];
  for(let i=0;i<256;i++){
    const a=7*i/255,k=Math.min(6,Math.floor(a)),t=a-k;
    colors.push(palette[k].map((p,j)=>p+(palette[k+1][j]-p)*t));
  }
  function pulseAt(code,t) {
    const period=code.length*6+6;
    const position=((t%period)+period)%period;
    const char=code[Math.floor(position/6)];
    return (char && position%6<(char==='1'?4:2))?1:0;
  }
  function build(s,r) {
    const narrow=s.filter==='narrow';
    for(let i=0;i<bins;i++){
      const x=i/(bins-1)*1000;
      const wiggle=rng()*.42;
      signal[i]=(.06 +.10*Math.sin(x*.043)**2+.18*wiggle+((x*31|0)%17===1?.1:0))*(narrow?.51:.83);
    }
    for(const peak of r.peaks) {
      const gain=Math.min(1.11,.61+.43*s.gain/peak.min);
      const faint=peak.note&&!peak.twin;
      const height=(faint?.42:.95)*gain;
      const mid=peak.at*(bins-1)/1000;
      const clipped=s.gain>peak.max;
      const width=(narrow?3.7:6.3)*(faint?.74:1)*(clipped?1.7:1);
      const lo=Math.max(0,Math.floor(mid-width*6)),hi=Math.min(bins,Math.ceil(mid+width*6));
      for(let i=lo;i<hi;i++){
        const d=(i-mid)/width;
        signal[i]+=height*(.73*Math.exp(-d*d*.68)+.17*Math.exp(-d*d*.09)+.09*(1+Math.cos(d*4.3))*Math.exp(-d*d*.13));
      }
      if(peak.filter==='narrow' && !narrow){
        for(let i=0;i<bins;i++)signal[i]+=.45*Math.exp(-(((i-mid-15)/9)**2));
      }
    }
  }
  function scanLine(s,r,t,offset) {
    const gate=pulseAt(r.lead.code||Station.codes(s,r.lead.id),t);
    const twin=r.peaks[1]?.twin?r.peaks[1]:null;
    const second=twin&&pulseAt(twin.code,t);
    const striation=.76+rng()*.29;
    const narrow=s.filter==='narrow';
    const noise=(.17+s.gain*.0026)*(narrow?.7:1);
    const main=r.lead.at;
    for(let i=0;i<bins;i++){
      const freq=i*1000/(bins-1);
      const delta=Math.abs(freq-main);
      const exposure=delta<48?.66+gate*.49:twin&&Math.abs(freq-twin.at)<48?.66+second*.49:1;
      const amp=signal[i]*(.48+rng()*.37)*exposure;
      let energy=(amp+noise*(.05+rng()**2*.82)+rng()*.049)*striation;
      if(s.gain>r.lead.max && delta<32)energy+=.15;
      const color=colors[Math.max(0,Math.min(255,Math.round(energy*246)))];
      scan.data[i*4]=color[0];scan.data[i*4+1]=color[1];scan.data[i*4+2]=color[2];scan.data[i*4+3]=255;
    }
    ctx.putImageData(scan,0,offset);
  }
  function resizeSpectrum() {size=dimensions(byId('spectrum'));}
  function drawSpectrum(s,r,move=true) {
    if(!size)resizeSpectrum();
    const {w,h,c}=size;
    if(!w||!h)return;
    const next=[s.field,s.night,s.filter,r.lead.id,r.lead.at,r.lead.code,r.peaks.length].join('/');
    if(move)frame++;
    build(s,r);
    if(next!==cacheKey){
      cacheKey=next;
      for(let i=0;i<waterfall.height;i++)scanLine(s,r,frame-i,i);
    }else if(move){
      ctx.drawImage(waterfall,0,0,bins,109,0,1,bins,109);
      scanLine(s,r,frame,0);
    }
    const label=Math.max(10,Math.min(15,Math.round(w*.0195)));
    const ruler=label*2.15;
    const top=Math.max(20,(h-ruler)*.54);
    const edge=top+ruler;
    c.fillStyle='#051719';c.fillRect(0,0,w,h);
    c.save();c.globalAlpha=Math.min(1,s.gain/17);c.drawImage(waterfall,0,edge,w,h-edge);c.restore();
    for(let i=0;i<21;i++){
      const x=i*w/20;
      stroke(c,x,0,x,top,i%2?'#23524e66':'#2e6a6399',.7);
      stroke(c,x,top,x,top+(i%4?3:6),i%4?'#408279':'#7da99c',.84);
      if(i%2===0)stroke(c,x,edge,x,h,'#5dd4bf36',.65);
      if(i%4===0 && (w>=335||[0,8,12,20].includes(i))){
        c.fillStyle='#91bcb2';c.font=label+'px Menlo,Consolas,monospace';
        c.textBaseline='middle';c.textAlign=i===0?'left':i===20?'right':'center';
        c.fillText((1420+i/20).toFixed(1),i===0?6:i===20?w-6:x,top+ruler*.63);
      }
    }
    for(let i=1;i<=4;i++){
      stroke(c,0,top*i/4,w,top*i/4,'#38827780',.62);
      stroke(c,0,edge+(h-edge)*i/4,w,edge+(h-edge)*i/4,'#58d4ce34',.63);
    }
    stroke(c,0,edge,w,edge,'#60af9d8a',.9);
    const trace=new Path2D();
    const gate=pulseAt(r.lead.code||Station.codes(s,r.lead.id),frame);
    for(let i=0;i<bins;i++){
      const x=i*w/(bins-1),delta=Math.abs(x/w*1000-r.lead.at);
      const noise=(rng()**2-.22)*(.085+s.gain*.00125)*(s.filter==='wide'?1:.63);
      const height=signal[i]*(delta<32?.85+.1*gate:.99);
      const y=top*(.972-Math.min(.913,.79*height+noise)*Math.min(1,s.gain/17));
      if(i===0)trace.moveTo(x,y);else trace.lineTo(x,y);
    }
    c.save();c.lineJoin='round';
    c.strokeStyle='#1cb79765';c.lineWidth=3.55;c.stroke(trace);
    c.lineWidth=1.28;c.strokeStyle='#90ffda';c.stroke(trace);
    trace.lineTo(w,top);trace.lineTo(0,top);trace.closePath();
    const fill=c.createLinearGradient(0,top*.08,0,top);
    fill.addColorStop(0,'#83fedb8a');fill.addColorStop(1,'#27dfb713');
    c.fillStyle=fill;c.fill(trace);c.restore();
    // Receive window and hairline stay fixed to the actual dial frequency.
    if(r.gap) {
      const x=w*r.gap.at/1000,half=w*.027;
      c.fillStyle='#020708';c.fillRect(x-half,1,half*2,top-1);c.fillRect(x-half,edge,half*2,h-edge);
      stroke(c,x-half,top-1,x+half,top-1,'#697e78',.75);
    }
    if(s.far?.active&&typeof FarSpectrum!=='undefined')
      FarSpectrum.draw({c,w,h,top,edge,frame,s,r,code:FarBank.code(s),target:FarBank.target(s)});
    const pos=s.freq*w/1000,bw=w*(s.filter==='wide'?.028:.01);
    c.fillStyle='#ffba6012';c.fillRect(pos-bw,0,2*bw,top);
    stroke(c,pos,0,pos,top,marker,1.5);stroke(c,pos,edge,pos,h,marker,1.2);
    c.fillStyle=marker;c.beginPath();c.moveTo(pos-5.8,0);c.lineTo(pos+5.8,0);c.lineTo(pos,9.3);c.fill();
    c.beginPath();c.moveTo(pos-4,edge);c.lineTo(pos+4,edge);c.lineTo(pos,edge-5.5);c.fill();
    if(r.locked){
      const code=r.p.code||Station.codes(s,r.p.id);
      const visible=code.slice(0,12),block=Math.max(10,Math.round(w*.024));
      const span=block*visible.length+20;
      const x=pos<w*.5?w-span-8:8;
      c.fillStyle='#031115d9';c.fillRect(x,h-26,span,20);
      for(let i=0;i<visible.length;i++){
        const active=Math.floor((frame%(code.length*6+6))/6)===i && pulseAt(code,frame);
        const width=visible[i]==='1'?block*.75:block*.26;
        c.fillStyle=active?marker:'#a7f8db';c.fillRect(x+10+block*(i+.5)-width/2,h-18,width,4);
      }
    }
  }
  // Printed two-ink staff portraits, drawn at the resolution of the little printer.
  function portrait(id) {
    const canvas=byId('portrait'),c=canvas.getContext('2d');
    const ink='#282e2b',paper='#f7f4e9',half='#999c92',shade='#676c66';
    const line=(x,y,u,v,width=1,col=ink)=>stroke(c,x,y,u,v,col,width);
    const shape=(d,col=ink)=>{c.fillStyle=col;c.fill(new Path2D(d));};
    const disc=(x,y,r,col)=>circle(c,x,y,r,col,true);
    c.fillStyle=ink;c.fillRect(0,0,56,56);
    c.fillStyle=half;c.fillRect(2,2,52,52);
    for(let i=4;i<55;i+=3)line(2,i,54,i,.7,paper);
    if(id==='auto'){
      disc(28,28,21,ink);
      circle(c,28,28,16,paper,false,1);
      for(let i=0;i<17;i++)line(12+2*i,28-13*Math.sin(i/4)**2,12+2*i,28+13*Math.sin(i/4)**2,1.2,paper);
      return;
    }
    if(id==='mara'){
      shape('M2 56L4 49L14 44L9 39L14 38 Q4 27 13 13 Q13 3 26 5 Q42 0 46 20 L47 34 L50 40 L44 39 L47 44 L42 44 L53 49 L55 56Z');
      shape('M22 30L22 41L18 44L30 53L40 43L35 40L35 30Z',shade);
      shape('M27 33L26 42L30 49L36 42L34 32Z',paper);
      shape('M18 18Q21 9 32 10Q42 13 41 23L40 30L37 37L31 41L24 36L19 28Z',paper);
      shape('M18 18L25 13L23 22L24 29L28 38L23 35L18 30Z',half);
      shape('M11 25Q15 4 25 7Q41 2 44 19L36 13L39 18L30 13L23 21L25 16L20 21L19 27L16 32Z');
      shape('M21 22L25 20L30 21L29 22L25 22Z M34 21L39 20L40 22L37 21L34 22Z');
      line(24,25,29,25,1.4);disc(27,25.5,1.25,ink);line(35,25,39,24,1.2);disc(37,25,1.15,ink);
      shape('M32 23L34 30L30 30L32 29Z',shade);
      line(29,33,35,32,1);line(30,34,33,34,.6,ink);
      shape('M17 43L23 40L30 50L23 47L26 55L9 55Z',shade);
      shape('M36 40L44 46L34 53L37 46L30 50Z',half);
      // Headset and boom.
      c.beginPath();c.arc(28,23,17,Math.PI,TAU-.08);c.lineWidth=2;c.strokeStyle=paper;c.stroke();
      shape('M11 20L16 19L19 22L19 31L14 34L10 31Z',paper);
      shape('M11 22L15 21L16 23L16 30L12 31Z',ink);
      line(15,31,20,37,2,paper);line(20,37,28,37,1.7,paper);
      disc(28,36,1.8,ink);
    }else{
      shape('M3 55L3 49L17 43L19 36L13 28L13 15L10 15L14 7L22 8Q28 0 39 8L44 7L45 22L43 32L39 41L52 48L55 55Z');
      shape('M18 18L21 11L28 15L38 12L41 21L38 33L29 40L22 34Z',paper);
      shape('M29 15L31 24L28 31L33 32L37 36L40 28L41 18L38 13Z',half);
      shape('M18 25L22 31L28 33L32 30L38 32L43 25L40 39L32 44L22 39L18 32Z');
      for(const x of [24,36]){circle(c,x,25,5.1,ink,false,1.85);disc(x,25,1.3,ink);}
      line(29,25,31,25,1.8);line(21,19,26,18,1.6);line(33,18,38,19,1.6);
      line(28,35,34,35,1,paper);
      shape('M17 42L27 48L22 54L12 46Z M41 42L32 49L37 55L47 46Z',half);
      line(28,50,31,55,2,paper);
    }
    const rnd=randomStream(51);
    // Offset dot screen on the ink, like a low-resolution fax.
    const img=c.getImageData(0,0,56,56);
    for(let y=2;y<54;y++) for(let x=2;x<54;x++){
      const i=(y*56+x)*4;
      const dot=(x+y)%2===0?-.2:.2;
      const col=img.data[i]+(dot+rnd()*.12)*240>145?[244,243,235]:[41,47,45];
      for(let k=0;k<3;k++)img.data[i+k]=col[k];
    }
    c.putImageData(img,0,0);
  }
  return {texture,drawChart,showDigits,resizeSpectrum,drawSpectrum,portrait};
})();

'use strict'
// Low-resolution scenery is painted once per landscape. The foreground and
// wheels use a shared clock, so a change of crew never restarts the train.
const Panorama=(()=>{
  let g,W,H,Y,bg,cacheKey='',time=0,last=0,frame=0,clock=0,zoom=false,layout=true
  const ink='#111525',steel='#3e485f',gold='#ffd581',brass='#d38945',ivory='#fff1bc',rust='#c65331'
  const rnd=()=>{clock=clock*16807%2147483647;return clock/2147483647}
  const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
  function line(x,y,a,b,c,k=1){
    const l=Math.max(1,Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b))))
    for(let i=0;i<=l;i++)R(x+(a-x)*i/l,y+(b-y)*i/l,k,k,c)
  }
  function disk(x,y,r,c,v=r){
    for(let i=-Math.floor(v);i<=v;i++){const a=Math.round(r*Math.sqrt(1-i*i/(v*v)));R(x-a,y+i,a*2+1,1,c)}
  }
  function glow(x,y,r,c){
    const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,'#ffb24c00')
    R(x-r,y-r,r*2,r*2,grad)
  }
  function fir(x,y,h,c){
    R(x,y-h,1,h,c)
    for(let i=0;i<6;i++){
      let m=h*(.042+i*.024)
      for(let j=0;j<m*2;j++)R(x-j*.55,y-h+i*h*.11+j,1+j,1,c)
    }
  }
  // Paint distant ruins only when the region changes.
  function landmarks(idx,p,dusk){
    const shade=p[5],light=dusk?'#ffbf81':'#ffc88e',far=p[4],low=p[6]
    const base=H*.53
    function cable(a,b,c,d,sag,color){
      for(let x=Math.round(a);x<=c;x++){
        const f=(x-a)/(c-a)
        R(x,b+f*(d-b)+4*sag*f*(1-f),1,1,color)
      }
    }
    function tower(x,base,h){
      const top=base-h
      line(x-11,base,x+1,top,shade,2);line(x+11,base,x+1,top,shade,2)
      for(let j=0;j<6;j++){
        const a=top+j*h/6,b=top+(j+1)*h/6
        line(x-j*1.6,a,x+j*1.8,b,shade)
        line(x+j*1.6,a,x-j*1.8,b,shade)
      }
      R(x-4,top+7,9,3,shade);R(x-8,top+16,17,2,shade)
      R(x-1,top-5,3,6,shade);R(x,top-5,2,2,'#ffb380')
    }
    function village(x,w,count){
      for(let i=0;i<count;i++){
        const a=x+rnd()*w,y=base-7-rnd()*H*.1
        const width=5+Math.floor(rnd()*8)
        R(a,y,width,base-y+5,shade);R(a+2,y-3,2,4,shade)
        for(let j=0;j<width-3;j+=4)if(rnd()>.32)R(a+1+j,y+3,2,2,light)
      }
    }
    if(idx===0){
      const x=W*.7
      for(let i=0;i<42;i++){
        const a=x+i*3-rnd()*7,y=H*(.49-rnd()*.14),w=4+Math.floor(rnd()*10)
        R(a,y,w,H*.3,shade);R(a+1,y-4,2,7,shade);R(a,y,1,16,'#e2948955')
        for(let j=0;j<6;j++)if(rnd()>.66)R(a+2+Math.floor(rnd()*(w-2)),y+4+j*4,1,2,'#ffd187')
      }
      for(const a of [W*.74,W*.83]){
        R(a,H*.27,5,H*.33,shade);R(a-1,H*.27,7,2,shade)
        R(a+1,H*.27,1,7,'#ef8c79');R(a+2,H*.265,2,1,'#ffd99e')
      }
      R(x+24,H*.39,55,2,shade)
      line(x+24,H*.39,x+40,H*.36,shade)
      line(x+40,H*.36,x+79,H*.39,shade)
      R(x+75,H*.39,1,10,shade)
    }else if(idx===1){
      // A broken dam, its narrow drawbridge raised over the flood.
      const y=H*.386
      for(const a of [W*.18,W*.31,W*.72,W*.86])tower(a,base,H*.235)
      for(const [a,b] of [[.18,.31],[.31,.72],[.72,.86]])cable(W*a,H*.318,W*b,H*.318,11,shade)
      for(let i=0;i<15;i++){
        const a=W*.68+12*i
        R(a,y+4,10,H*.21,shade);R(a,y+5,2,H*.2,'#ffc39942');R(a+2,y,6,5,shade)
      }
      line(W*.66,y,W*.6,y-23,shade,4);line(W*.66,y-2,W*.6,y-25,light)
      line(W*.68,y,W*.75,y,shade,4)
      for(const x of [W*.08,W*.1,W*.14]){line(x,base,x+14,base-36,shade,3);R(x+3,base-28,19,3,shade)}
    }else if(idx===2){
      // Glass orchards with missing panes, suspended gondolas.
      for(const [a,h] of [[.72,35],[.82,58],[.28,37],[.15,27]]){
        const x=W*a,y=H*.49,r=h*.96
        for(let i=-r;i<=r;i++){
          const cap=Math.sqrt(Math.max(0,1-i*i/(r*r)))
          R(x+i,y-cap*h,1,cap*h+13,'#c7afab70')
          R(x+i,y-cap*h,1,2,shade)
          if(Math.round(i+r)%9===0)R(x+i,y-cap*h,2,cap*h+11,shade)
        }
        for(const v of [.25,.5,.75])R(x-r*Math.sqrt(1-v*v),y-v*h,r*2*Math.sqrt(1-v*v),1,shade)
        fir(x-11,y+8,h*.77,shade);fir(x+5,y+5,h*.53,shade)
      }
      cable(W*.58,H*.15,W,H*.28,12,shade)
      for(let i=0;i<4;i++){
        const f=.17+i*.22,a=W*(.58+.42*f),y=H*(.15+.13*f)+48*f*(1-f)
        R(a,y,1,7,shade);R(a-5,y+6,11,8,shade);R(a-3,y+7,7,3,'#ecb69d')
      }
    }else if(idx===3){
      for(const [a,h] of [[.26,48],[.79,54],[.87,67],[.91,42]]){
        const x=W*a
        for(let j=0;j<h;j++){
          const radius=Math.round(13+((j/h)-.33)**2*23)
          R(x-radius,base-h+j,radius*2,1,shade);R(x-radius,base-h+j,4,1,'#ff856445')
        }
        R(x-17,base-h,34,3,low)
        for(let k=0;k<11;k++)disk(x-k*3,base-h-3-k*2,4+k,'#61324e42',2+k/2)
      }
      village(W*.58,W*.38,28)
    }else if(idx===4){
      for(const [a,h] of [[.17,.29],[.38,.36],[.81,.32]]){
        const x=W*a,top=base-H*h
        tower(x,base,H*h)
        line(x,top+5,x-36,base,shade);line(x,top+5,x+36,base,shade)
        R(x-2,top-13,5,11,shade);R(x,top-19,1,7,shade)
        R(x-1,top-20,3,2,'#ff8257');glow(x,top-19,11,'#ff705f90')
      }
      for(let j=0;j<40;j++)fir(rnd()*W,base,9+rnd()*35,shade)
    }else{
      const a=W*.765,t=H*.257
      for(let j=0;j<45;j++){const v=4+j*.085;R(a-v,t+j,2*v,1,shade);R(a-v,t+j,2,1,far)}
      R(a-9,t-2,19,3,low);R(a-5,t-10,11,8,shade);R(a-4,t-8,9,5,ivory)
      for(let j=0;j<6;j++)R(a-j,t-16+j,1+j*2,1,shade)
      for(let j=0;j<92;j++)R(a-j,t-5-j*.09,1,1+j*.16,'#fff1c884')
      glow(a,t-5,18,'#ffdfa985')
      village(W*.65,W*.26,17)
      for(let i=0;i<8;i++){
        const x=W*(.12+i*.048),y=H*.415+Math.sin(i*5)*7
        R(x,y,1,24,shade);R(x-2,y+7,12,1,shade);line(x,y+3,x+14,y+23,shade)
        R(x-7,y+24,22,4,shade)
      }
    }
  }
  function clouds(dusk){
    const shade=dusk?'#42375c':'#95517a',middle=dusk?'#87567d':'#d06985',edge=dusk?'#d18a94':'#ffb080'
    for(let i=0;i<19;i++){
      const origin=rnd()*W-W*.09,base=Math.round(rnd()*H*.34)
      const extent=Math.round(40+rnd()*123),height=Math.floor(3+rnd()*16)
      const phase=rnd()*30
      if(Math.abs(origin+extent/2-W*.61)<45&&base>H*.19)continue
      for(let x=0;x<extent;x+=2){
        const f=x/extent,h=height*Math.sin(Math.PI*f)
        const r=Math.max(1,Math.floor(h*(.5+.23*Math.sin(x*.09+phase)+.13*Math.sin(x*.25)+rnd()*.18)))
        const y=base+Math.floor(Math.sin(x*.04)*2+f*3)
        R(origin+x,y-r,2,r,base<H*.14?shade+'a6':middle+'92')
        if(r>2)R(origin+x,y-Math.min(4,Math.ceil(r*.4)),2,Math.min(4,Math.ceil(r*.4)),middle+'ba')
        if(x>extent*.12&&x<extent*.92)R(origin+x,y,2,1,edge+'b5')
      }
      for(let j=0;j<4;j++)R(origin+rnd()*extent,base+3+rnd()*5,4+rnd()*38,1,edge+'95')
    }
  }
  function scenery(idx,dusk){
    clock=4921+idx;bg=document.createElement('canvas');bg.width=W;bg.height=H
    g=bg.getContext('2d')
    const palettes=[
      ['#493f75','#bf6d90','#ffa473','#ffdc91','#be6972','#7a5271','#493958','#312e48'],
      ['#283e62','#6591a6','#ecaa94','#ffdb95','#a57885','#625f81','#36465e','#203144'],
      ['#485576','#918fba','#e1999d','#fedfaf','#ac82a1','#705f86','#484966','#273451'],
      ['#532e49','#b04a58','#ed784c','#ffc260','#b3524b','#763b51','#482c45','#292338'],
      ['#283d68','#556f99','#7aa1bc','#eedbd1','#8186a2','#55668a','#3e4f70','#263655'],
      ['#436e8a','#7fadb0','#ffbf86','#fff2bc','#ae8893','#687285','#3e525d','#263844']
    ]
    const p=dusk?['#1b2146','#45447c','#94649a','#fa907c','#7c517e','#564879','#393457','#202039']:palettes[idx]
    const sky=g.createLinearGradient(0,0,0,H*.57)
    for(let i=0;i<4;i++)sky.addColorStop(i/3,p[i])
    R(0,0,W,H,sky)
    const sunX=Math.round(W*.61),sunY=Math.round(H*.31),sunR=Math.round(Math.min(H*.135,38))
    glow(sunX,sunY,sunR*3,dusk?'#ffebbe66':'#ffce67cc')
    disk(sunX,sunY,sunR,dusk?'#ffedcd':'#fff4b1')
    for(let i=0;i<75;i++){
      const x=rnd()*W,y=rnd()*H*.4,w=3+rnd()*40
      R(x,y,w,1,'#ffe9b637')
      if(i%3===0){R(x+w*.35,y-2,w*.5,2,'#ffd9b536');R(x+w*.6,y-4,w*.19,2,'#ffd9b536')}
    }
    clouds(dusk)
    if(idx===4&&dusk){
      for(let x=0;x<W;x++){
        const hem=H*(.12+.05*Math.sin(x*.038)+.06*Math.sin(x*.011))
        R(x,0,1,hem,'#72ffcc15');R(x,hem,1,2+rnd()*6,'#7dfcd75c')
      }
    }
    for(let i=0;i<90;i++)R(rnd()*W,rnd()*H*.22,1,1,'#fff0c698')
    for(let k=0;k<4;k++){
      let rag=0
      for(let x=0;x<W;x++){
        rag=rag*.955+rnd()*2-1
        const base=(.42+k*.105)*H
        let peak=Math.sin(x*.021+k*3+idx*.7)*.053+Math.sin(x*.043+k*.8)*.026+Math.sin(x*.12)*.008
        if(k===0){
          peak-=.148*Math.max(0,1-Math.abs(x-W*.35)/66)
          peak-=.096*Math.max(0,1-Math.abs(x-W*.265)/46)
          if(idx===4)peak-=.155*Math.max(0,1-Math.abs(x-W*.58)/104)
          if(idx===5)peak*=.3
        }
        const y=Math.round(base+peak*H+rag)
        R(x,y,1,H-y,p[4+k])
        if(k<2&&x<sunX&&Math.cos(x*.043+k*.8)>0)R(x,y,1,1+rnd()*4,'#ffb69473')
        if(k===0&&peak<-.063){
          const bright=x<W*.35?'#f7b49e95':'#ffdba2ac'
          const depth=(-peak-.06)*H*Math.abs(Math.sin(.3*x)+.7*Math.sin(x*.11))*.39
          R(x,y,1,depth+1,dusk?'#edb7dd80':bright)
        }
        if(k>=2&&rnd()<.3)fir(x,y+3,4+rnd()*(k===2?15:32),p[4+k])
      }
      if(k===0)landmarks(idx,p,dusk)
      if(k===1&&(idx===0||idx===3)){
        const dam=p[6],yy=H*.49
        for(let x=-10;x<W*.42;x+=33){
          R(x,yy,34,4,dam);R(x+3,yy,5,H*.2,dam)
          for(let a=0;a<8;a++){R(x+7,yy+a,9-a,1,dam);R(x+28+a,yy+a,8-a,1,dam)}
        }
        for(const x of [W*.09,W*.225,W*.365]){
          const top=yy-38-rnd()*15
          line(x-7,yy,x,top,dam,2);line(x+7,yy,x,top,dam,2)
          for(let j=0;j<4;j++){line(x-4,top+j*10,x+4,top+(j+1)*10,dam);line(x+4,top+j*10,x-4,top+(j+1)*10,dam)}
          for(let j=0;j<2;j++)R(x-10,top+7+j*7,21,2,dam)
          for(let a=0;a<W*.138;a++){const f=a/(W*.138);R(x+a,top+8+4*15*f*(1-f),1,1,dam)}
        }
      }
    }
    if(idx===1||idx===5||(s.lifeline?.active&&s.lifeline.lane==='basin'&&idx<5)){
      const horizon=Math.round(H*.445),coast=idx===5
      const water=g.createLinearGradient(0,horizon,0,H*.76)
      water.addColorStop(0,dusk?'#936994':coast?'#e4aa93':'#c8979d')
      water.addColorStop(.38,dusk?'#554771':coast?'#5c8191':'#5f657f')
      water.addColorStop(1,p[7])
      R(0,horizon,W,H*.39,water)
      for(let j=0;j<370;j++){
        const x=rnd()*W,y=horizon+rnd()*H*.23
        R(x,y,2+rnd()*14,1,Math.abs(x-sunX)<35*rnd()+6?'#ffe5a7b0':'#b4bfd153')
      }
      for(let i=0;i<9;i++){
        const a=rnd()*W,y=horizon+rnd()*H*.135
        R(a,y,18+rnd()*33,2,p[6]);R(a+4,y-2,14,2,p[6])
        R(a+8,y-7,1,6,p[6])
      }
      for(let x=0;x<W;x++){
        const edge=horizon+(H*.14)*(1-Math.abs(2*x/W-1)**3)+3*Math.sin(x*.05)
        R(x,edge,1,H-edge,p[7])
        if(rnd()<.15)fir(x,edge+3,rnd()*20+4,p[7])
      }
    }
    for(let i=0;i<8;i++){
      const x=W*.44+i*8,y=H*.21-Math.sin(i*.65)*6+rnd()*4
      line(x-3,y-1,x,y+1,p[6]);line(x,y+1,x+3,y-2,p[6])
    }
  }
  function wheel(x,y,r){
    disk(x,y,r,ink);disk(x,y,r-2,'#727080');disk(x,y,r-3,'#222637')
    const a=time*.006
    for(let n=0;n<6;n++)line(x,y,x+Math.cos(a+n*1.047)*(r-3),y+Math.sin(a+n*1.047)*(r-3),'#9a654d')
    disk(x,y,2,brass)
  }
  function worker(x,y,i,car,j,count){
    const coat=people[i].color,skin=['#ebaa76','#ffc08a','#b97254','#cf8052','#dc916c','#f0b885'][i],hair=['#633536','#b5532c','#462534','#2a2333','#a48b7d','#593344'][i]
    const exhausted=s.crew[i].tired>=4
    const cycle=(time+i*1310)%(exhausted?11000:8800)
    const walk=car!=='engine'&&car!=='berth'&&cycle>4000&&cycle<8100
    const direction=count>1?(j%2?-1:1):car==='boiler'?-1:1
    const step=walk?Math.floor(Math.sin(cycle*.014)*1.6):0
    if(walk)x+=Math.sin(Math.PI*(cycle-4000)/4100)*8*direction
    const v=Math.floor(Math.sin(time*.003+i)+.5)+(exhausted?1:0)
    const look=walk&&cycle>6050?-direction:direction
    g.save();g.translate(Math.round(x),Math.round(y));g.scale(look,1)
    R(-4-step,-8,3,7,ink);R(1+step,-8,3,7,ink)
    R(-4-step,-2,5,2,'#322634');R(1+step,-2,5,2,'#322634')
    R(-5,-16+v,11,10,ink);R(-4,-16+v,9,8,coat);R(-4,-10+v,4,3,'#86524d')
    R(1,-14+v,1,6,'#ffe9b6');R(-3,-8+v,8,1,'#553237')
    R(-5,-23+v,10,9,hair);R(-2,-22+v,7,6,skin)
    R(3,-20+v,1,cycle%3700<150?1:2,ink);R(0,-18+v,2,1,'#cf774f')
    R(-4,-24+v,8,3,hair);R(-6,-22+v,3,6,hair)
    if(i===1||i===4){R(-5,-25+v,9,3,coat);R(-5,-23+v,13,2,coat);R(1,-24+v,2,2,gold)}
    if(i===4)R(0,-17+v,5,2,hair)
    if(i===0||i===3)disk(-5,-23+v,3,hair)
    if(i===5){R(-5,-25+v,10,3,ivory);R(0,-25+v,3,1,rust);R(1,-26+v,1,3,rust)}
    R(-5,-16+v,10,2,i%2?rust:ivory)
    const hand=-12+v+(walk?step:Math.round(Math.sin(time*.004+i)*2))
    R(4,hand,4,3,skin);R(1,hand-1,4,3,coat)
    if(!walk){
      if(car==='garden'){
        R(7,hand-1,6,5,'#4e7777');R(6,hand-1,7,1,'#96cdbc');line(12,hand+1,16,hand-2,'#94bfac')
        if(cycle%2200<1250)R(16,hand+Math.floor(cycle/70)%7,1,2,'#c7ebee')
      }else if(car==='berth'||car==='infirmary'){
        R(6,hand-3,7,6,'#954b43');R(7,hand-4,5,4,'#ffe2a6');R(9,hand-4,1,4,'#b38362')
      }else if(car==='boiler'){
        line(1,hand-4,17,-4,'#402d31',2);R(14,-6,6,4,'#2d3344')
      }else if(car==='still'||car==='galley'){
        R(7,hand-3,4,5,'#fff0c8');R(7,hand-2,4,1,'#78c7bd');R(11,hand-2,2,2,'#e3b584')
      }else if(car==='engine'){
        line(9,-2,7,hand,'#364053',2);disk(7,hand,2,'#b44832')
      }else{
        line(7,hand+3,9,hand-6,'#758997',2);R(8,hand-6,5,2,'#b0c1ba')
      }
    }
    if(exhausted)R(-2,-21+v,6,1,'#65353c55')
    g.restore()
  }
  function galley(w,y){
    // Gimballed stovetop, enamel crockery and a communal table.
    R(7,y+16,29,2,'#704032');R(7,y+15,29,1,brass)
    for(let i=0;i<4;i++){
      const x=9+i*6
      R(x,y+11,4,4,['#849e75',ivory,'#d57f5b','#5b9397'][i])
      R(x,y+10,4,1,'#633b34')
      R(x+1,y+12,1,2,'#ffecbb')
    }
    R(9,y+33,28,14,'#413339');R(11,y+35,24,10,'#202938')
    R(14,y+38,12,5,'#ce5331');R(15,y+39,10,3,'#ffd57a')
    R(28,y+36,5,2,brass);R(28,y+40,5,2,brass)
    R(14,y+26,16,7,'#527c77');R(13,y+25,18,2,ivory);R(19,y+23,6,2,steel)
    for(let j=0;j<3;j++){
      const t=(time+j*850)%2600/2600
      disk(21+Math.sin(j+t*8)*3,y+22-t*12,1+t*2,'#fff5cd99',1+t)
    }
    const a=w*.43
    R(a,y+35,w-a-10,3,'#7c3d31');R(a-1,y+34,w-a-9,1,ivory)
    for(const x of [a+4,w-16])R(x,y+38,3,9,'#592e2c')
    for(let x=a+4;x<w-17;x+=16){
      R(x,y+30,8,4,ivory);R(x-1,y+29,10,2,'#73aba1');R(x+1,y+28,7,2,rust)
    }
    for(let x=w-31;x<w-11;x+=6){R(x,y+9,1,6,ink);disk(x,y+17,3,'#a75135');disk(x,y+17,2,brass)}
    for(let x=10;x<w-8;x+=10){
      const h=y+11+Math.sin((x-10)/(w-16)*Math.PI)*6
      if(x>37&&x<w-37)for(let k=0;k<4;k++)R(x-3+k,h+k,7-2*k,1,x%20?ivory:'#ed7253')
    }
  }
  function shop(w,y,working){
    const mid=Math.round(w*.46)
    R(9,y+12,27,19,'#412f35');R(10,y+13,25,17,'#95603f')
    for(let i=0;i<4;i++){
      const x=13+6*i
      R(x,y+16,2,11,'#443440');R(x-1,y+16,4,4,'#98a7ab');R(x,y+16,2,2,'#443440')
      R(x,y+22,1,4,'#e5c195')
    }
    R(8,y+34,mid,3,'#643831');R(8,y+33,mid,1,gold)
    for(const x of [10,mid+1])R(x,y+36,4,11,'#4b3132')
    R(12,y+30,8,4,'#314251');R(18,y+28,3,6,'#87949a')
    R(20,y+31,8,1,'#87949a');R(27,y+30,1,4,ink)
    for(let n=0;n<3;n++){
      const x=w-18-14*n,h=n===1?17:11
      R(x,y+46-h,13,h,ink);R(x+1,y+47-h,11,h-2,'#aa653b')
      line(x+1,y+47-h,x+10,y+43,brass);line(x+10,y+47-h,x+1,y+43,brass)
    }
    for(const x of [w-17,w-33]){R(x,y+8,1,12,ink);disk(x,y+22,6,steel);disk(x,y+22,4,'#9b7955');disk(x,y+22,2,ink)}
    if(working&&time%2900<840){
      glow(26,y+30,14,'#fbba5496')
      for(let j=0;j<6;j++){const v=(time/80+j*2)%9;R(26+v,y+30-v*(j%3)*.51,2,1,ivory)}
    }
  }
  function lamp(x,y){
    R(x,y,1,5,ink);R(x-3,y+5,7,2,brass);R(x-2,y+7,5,2,ivory);glow(x,y+7,16,'#ffb13c9c')
  }
  function plant(x,y,h){
    R(x-4,y-5,9,5,'#be5d3b');R(x-5,y-5,11,2,'#f5904c');R(x,y-h-5,1,h,'#8aaa4e')
    for(let a=0;a<h;a+=3){
      const f=a%2===0?1:-1
      disk(x+f*3,y-a-8,3,a%3?'#71883e':'#488048',2)
      R(x+f*4-1,y-a-10,3,2,'#b1ce5a')
      if(a%4===0)R(x+f*2,y-a-8,2,2,'#f2783e')
    }
  }
  function carriage(x,b,c){
    const y=Y-70,w=b-9,ground=y+50,engine=c==='engine',garden=c==='garden'
    const shell={infirmary:'#9d4a50',winch:'#9a6b45',berth:'#32546b',garden:'#458071',still:'#35657b',boiler:'#984739',engine:'#345762',shop:'#6e5050',galley:'#964942'}[c]
    g.save();g.translate(Math.round(x),0)
    R(-6,y+53,b+4,4,ink);R(0,y+48,w,13,ink)
    R(4,y+59,w-8,4,steel);R(18,y+61,w-36,4,ink)
    for(const a of [12,26,w-28,w-14])wheel(a,Y-7,7)
    R(1,y+51,w-2,5,shell);R(1,y+51,w-2,1,gold)
    for(let a=4;a<w-1;a+=9)R(a,y+54,1,1,'#c7af92')
    const interior=engine?Math.floor(w*.4):w
    R(0,y+3,interior,47,ink);R(3,y+6,interior-6,43,shell)
    const wall=g.createLinearGradient(0,y+7,0,y+49)
    wall.addColorStop(0,garden?'#fbd678':'#d78344');wall.addColorStop(1,garden?'#3d6250':'#562c32')
    R(6,y+8,interior-12,40,wall)
    for(let a=8;a<interior-8;a+=6)R(a,y+8,1,39,'#492d3f32')
    const special=c==='infirmary'||c==='winch',nw=special?0:engine?1:3,ww=Math.floor((interior-14)/Math.max(nw,1))
    for(let j=0;j<nw;j++){
      const a=8+ww*j
      R(a,y+12,ww-5,23,'#552f33');R(a+2,y+14,ww-9,18,garden?'#ffe89a':'#ffbd65')
      R(a+3,y+15,ww-11,6,garden?'#fff5b4':'#ffdf84');R(a+ww*.42,y+13,2,20,'#885138')
      R(a+1,y+22,ww-6,2,'#995334');R(a-1,y+33,ww-3,2,brass)
    }
    R(4,y+3,interior-8,5,steel);R(0,y+3,interior,3,ink);R(4,y,interior-8,4,ink)
    R(7,y-2,interior-14,4,shell);R(9,y-3,interior-18,2,'#95a2a1')
    R(1,y+6,interior-2,1,brass);R(4,y+47,interior-8,3,'#bc7853')
    if(special){
      RescueCars.interior(g,c,w,y,time,s.lifeline.survivors)
    }else if(garden){
      R(7,y-7,w-14,6,'#294a49');R(11,y-10,w-22,5,'#284448')
      for(let a=12;a<w-15;a+=12){R(a,y-8,10,7,'#9bba94');R(a+1,y-8,8,3,'#f5e493');R(a+2,y-5,3,3,'#d7e5ac')}
      for(let a=13;a<w-10;a+=12)plant(a,y+46,9+Math.floor(rnd()*15))
      for(let a=14;a<w-8;a+=26){R(a,y+8,1,6,ink);plant(a,y+18,5)}
    }else if(c==='berth'){
      for(const a of [9,w-37]){
        for(const h of [26,44]){
          R(a,y+h-5,25,6,'#452e35');R(a+1,y+h-7,22,6,'#bc5a4f');R(a+1,y+h-7,9,4,'#ffddb1')
          R(a+10,y+h-8,14,2,'#ec8a64');R(a+19,y+h-8,2,7,'#ffbb7a')
        }
        R(a,y+14,2,33,'#553436');R(a+24,y+14,2,33,'#553436')
      }
      R(w/2-9,y+39,19,3,'#77402e');R(w/2-7,y+42,2,6,ink);R(w/2+6,y+42,2,6,ink)
      R(w/2+3,y+35,4,4,ivory)
    }else if(c==='boiler'){
      const a=Math.round(w*.34)
      R(a-5,y-13,11,40,steel);R(a-7,y-13,15,3,ink);R(a-4,y-9,2,16,'#929094')
      R(a-14,y+13,29,34,ink);R(a-12,y+15,25,31,'#8f503c')
      R(a-11,y+25,23,20,ink);disk(a,y+20,4,brass);disk(a,y+20,3,ivory);line(a,y+20,a+2,y+18,rust)
      for(let j=0;j<8;j++){
        const v=Math.floor(3+Math.sin(time*.009+j*5)*3+Math.sin(j*.5)*7)
        R(a-8+j*2,y+42-v,2,v,'#ff6926');R(a-8+j*2,y+42-v*.66,2,v*.66,'#ffdb54')
      }
      glow(a,y+37,23,'#ff7723ac')
      for(let j=0;j<3;j++){R(w-21+j*4,y+11,3,31,'#713632');R(w-20+j*4,y+11,1,31,'#fba849')}
      R(w-28,y+40,19,6,'#422a30')
    }else if(c==='still'){
      for(const a of [15,w-33]){
        R(a+6,y+9,4,8,'#895541');R(a-1,y+16,20,30,ink);R(a+1,y+17,16,27,'#497584')
        R(a+2,y+23,14,19,'#4ba5ae');R(a+3,y+23,13,2,'#90ede2');R(a+3,y+18,2,23,'#bae1d0')
        for(const h of [17,38,43])R(a-2,y+h,22,2,brass)
        for(let j=0;j<5;j++)R(a+6+j%3*3,y+39-(Math.floor(time/160)+j*7)%14,2,1,'#b5f1e4')
      }
      R(22,y+9,w-45,3,'#b66b3c');R(22,y+9,w-45,1,gold)
    }else if(engine){
      const a=interior-2
      R(a,y+16,w-a-5,35,ink);R(a+1,y+18,w-a-9,28,'#28434a');R(a+1,y+20,w-a-9,6,'#42636b')
      R(a+1,y+21,w-a-11,2,'#718283')
      for(let u=a+4;u<w-12;u+=16){R(u,y+17,4,30,ink);R(u,y+18,1,28,brass)}
      R(w-28,y-7,12,24,ink);R(w-26,y-3,3,17,steel);R(w-31,y-9,18,6,ink);R(w-30,y-7,16,1,brass)
      R(a+6,y+7,13,11,ink);R(a+8,y+5,9,9,steel);R(a+7,y+10,11,2,brass)
      R(a,y+43,w-a,5,rust);R(a,y+44,w-a,1,gold)
      disk(w-4,y+28,7,ink);disk(w-4,y+28,5,brass);disk(w-3,y+28,4,ivory);glow(w-1,y+28,28,'#fff38bba')
      for(let j=0;j<20;j++)R(w-7,y+46+j,6+j*.76,1,j%5===0?rust:ink)
      const off=Math.sin(time*.006)*4
      for(let j=0;j<3;j++)wheel(a+5+j*21,Y-11,11)
      R(a+4+off,Y-12+Math.cos(time*.006)*4,44,3,'#bcb09d')
    }else if(c==='galley')galley(w,y)
    else if(c==='shop')shop(w,y,staff(s,c).length)
    lamp(Math.floor(interior/2),y+7)
    const ids=staff(s,c)
    if(Number.isInteger(s.lifeline?.shift)&&Passengers.nextCar(s)===c){
      const guest=Passengers.booked(s)
      Passengers.guest(g,interior,ground-2,time,guest)
      R(7,y-14,1,14,ink)
      for(let j=0;j<12;j++)R(8+j,y-14+Math.sin(time*.006+j*.4),1,7-Math.floor(j*.5),guest.color)
    }
    ids.forEach((v,j)=>worker(Math.floor(interior*(j+1)/(ids.length+1)),ground-2,v,c,j,ids.length))
    for(let n=0;n<(s.levels[c]||0);n++){
      const x=interior-13-9*n
      R(x-3,y+1,7,5,'#503634');R(x-2,y+2,5,3,'#e39a4e');R(x,y+2,1,3,'#ffe6a4')
    }
    if(condition(s,c)<=50){
      R(1,y+13,4,26,'#d49048')
      for(let j=0;j<5;j++)line(1,y+16+j*5,4,y+13+j*5,ink,2)
      R(6,y+40,3,3,'#d85736')
      glow(7,y+41,9,'#ff6c36bd')
    }
    R(1,y+48,interior-2,2,ink)
    if(s.car===c){
      for(const x of [-2,interior-1])for(const yy of [y-4,y+55]){
        R(x,yy,2,yy<y?8:-8,gold);R(x,yy,x<0?9:-9,2,gold)
      }
      for(let j=0;j<5;j++)R(w/2-5+j,y-23+j+Math.sin(time*.004)*2,11-2*j,1,gold)
    }
    g.restore()
  }
  function reliefTrack(){
    const f=s.lifeline
    if(!f||(!f.active&&!f.linked))return
    const n=Lifeline.at(s),ridge=f.active&&f.lane==='ridge'&&n<5
    // A lower, slower belt of sleepers on the other side of the valley.
    const rail=Math.round(Math.min(Y-96,H*(ridge ? .455 : .497)))
    const width=clamp(Math.round(W*.235),146,210)
    const x=Math.round(W*.245+Math.sin(time*.00029)*W*.047)
    const bridge=ridge?'#432f46':'#283448'
    R(0,rail,W,5,bridge);R(0,rail,W,1,'#fbba8f');R(0,rail+2,W,1,'#8e625e')
    for(let i=-(time*.015%44);i<W+60;i+=44){
      R(i,rail+4,4,H*.29,bridge)
      line(i+1,rail+6,i+23,rail+25,bridge,2)
      line(i+22,rail+25,i+44,rail+6,bridge,2)
      for(let j=0;j<4;j++)R(i+11*j,rail+3,4,2,'#191a2d')
    }
    const away=Lifeline.away(s)
    if(f.linked&&!away){
      RescueCars.train(g,x,rail,width,time,f.survivors)
      const nose=x+width-4
      for(let i=0;i<32;i++)R(nose+i,rail-23-Math.floor(i/7),1,3+Math.floor(i/7)*2,'#fff0ae27')
    }else{
      // The unoccupied line signals that the relief engine is out of sight.
      for(let a=0;a<3;a++){
        const sx=W*(.23+.07*a)
        R(sx,rail-19,2,19,ink);R(sx-2,rail-23,6,9,ink)
        R(sx-1,rail-21,4,4,away?'#ffd373':'#f5544c')
        if((time/1000+a*.28)%2<.94)glow(sx+1,rail-19,11,away?'#ffcd56bd':'#ff6552d9')
      }
    }
  }
  function paint(){
    const el=document.getElementById('world')
    if(!el||!el.clientWidth||document.hidden)return
    const ratio=el.clientWidth/el.clientHeight
    W=Math.min(1050,Math.max(620,Math.round(ratio*260),s.cars.length*112))
    H=clamp(Math.round(W/ratio),202,420);Y=Math.round(H*.815)
    const key=[W,H,s.step,s.event==='station',s.lifeline?.active&&s.lifeline.lane].join('.')
    if(key!==cacheKey){layout=true;cacheKey=key;el.width=W;el.height=H;scenery(route[Lifeline.at(s)].scene,s.event==='station'||watch(s))}
    const b=(W-38)/s.cars.length
    const scale=zoom?Math.min(2.8,H/145,W/(b*2.08)):1
    const center=18+b*(s.cars.indexOf(s.car)+.5)
    const pan=Math.round(clamp(center*scale-W/2,0,W*(scale-1)))
    const rise=Math.round(Y*(scale-1))
    g=el.getContext('2d')
    g.setTransform(scale,0,0,scale,-pan,-rise)
    g.imageSmoothingEnabled=false
    g.drawImage(bg,0,0)
    clock=26
    reliefTrack()
    for(let j=0;j<65;j++){
      const x=((rnd()*W-time*.015)%W+W)%W
      fir(x,Y+6,17+rnd()*H*.23,'#1c2035')
    }
    R(0,Y,W,H-Y,ink);R(0,Y,W,2,'#a49d97');R(0,Y+3,W,2,'#584655')
    for(let x=-time*.069%14;x<W;x+=14){R(x,Y+4,9,4,'#463741');R(x+1,Y+4,7,1,'#987061')}
    for(let x=-time*.069%84;x<W;x+=84){line(x,Y+10,x+29,H,'#232738',3);line(x+57,Y+10,x+28,H,'#232738',3);R(x,Y+8,84,3,'#303345')}
    for(let j=0;j<21;j++){
      const k=(j+time*.002)%21,r=3+k*.64
      disk(W-51-k*6,Y-80-Math.sin(k*.104)*36-Math.sin(k*.58)*4,r,'#47384d95',r*.68)
      disk(W-51-k*6,Y-82-Math.sin(k*.104)*36-Math.sin(k*.58)*4,r*.83,'#d8a19a75',r*.43)
    }
    s.cars.forEach((c,i)=>{
      const x=18+i*b
      carriage(x,Math.round(b),c)
      if(layout){
        const q=document.getElementById('cars').children[i]
        if(!q)return
        const left=x*scale-pan,right=left+(b-9)*scale
        q.hidden=right<0||left>W
        q.style.left=Math.max(0,left)/W*100+'%'
        q.style.width=Math.max(0,Math.min(W,right)-Math.max(0,left))/W*100+'%'
        q.style.top=(Y-78*scale)/H*100+'%'
        q.style.height=(78*scale+(H-Y)*.83)/H*100+'%'
        q.classList.toggle('clipped',zoom&&(left<0||right>W))
      }
    })
    layout=false
    const weather=route[Lifeline.at(s)].weather[s.event==='station'?1:watch(s)]
    const rain=weather==='Cold rain',storm=weather==='Blowing snow'||weather==='Whiteout',ash=weather==='Ashfall'
    const flakes=storm?245:rain?126:ash?78:weather==='Light snow'?98:26
    for(let i=0;i<flakes;i++){
      const v=.22+rnd()*.8
      const x=((rnd()*W-time*(storm ? .061 : .027)*v)%W+W)%W
      const y=(rnd()*H+time*(rain ? .098 : .016)*v)%H
      if(rain)line(x,y,x-2,y+6,'#deeff559')
      else R(x,y,v>.9?2:1,1,ash?'#ffbf6aab':storm?'#fffef1c9':'#fff4d8ac')
    }
  }
  function tick(now){
    if(document.hidden||paused||document.getElementById('dialog').open){frame=0;last=0;return}
    if(!last||now-last>=80){if(last)time+=Math.min(now-last,150);last=now;paint()}
    frame=requestAnimationFrame(tick)
  }
  function start(){
    layout=true;paint()
    if(!frame&&!paused&&!document.hidden&&!document.getElementById('dialog').open)frame=requestAnimationFrame(tick)
  }
  start.toggle=()=>{
    zoom=!zoom
    const lens=document.getElementById('lens')
    document.getElementById('scene').classList.toggle('close-view',zoom)
    document.getElementById('camera-nav').hidden=!zoom
    lens.setAttribute('aria-pressed',String(zoom))
    lens.title=zoom?'View whole train (Z)':'Zoom in on train (Z)'
    lens.setAttribute('aria-label',lens.title)
    start()
  }
  window.addEventListener('resize',start)
  document.getElementById('dialog').addEventListener('close',start)
  document.addEventListener('visibilitychange',()=>{last=0;if(!document.hidden)start()})
  return start
})()

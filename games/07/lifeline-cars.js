'use strict'
// Both scenes use the panorama's logical pixels and millisecond clock.
const RescueCars = (() => {
  const ink='#111525',iron='#282b40',steel='#3e485f',tin='#91a5a9',snow='#e2ede0'
  const brass='#d38945',gold='#ffd581',ivory='#fff1bc',wood='#63363a',copper='#ab5937'
  const wine='#722e3b',red='#bc3c38',scarlet='#ed6544',jade='#326067',mint='#84c5ae'
  const round=Math.round,floor=Math.floor

  function brush(g){
    let last
    return (x,y,w,h,c)=>{
      if(c!==last)g.fillStyle=last=c
      g.fillRect(x,y,w,h)
    }
  }
  // Draw shallow cables and connecting rods in horizontal runs.
  function line(R,x,y,a,b,c,k=1){
    const n=Math.max(Math.abs(a-x),Math.abs(b-y),1)
    let start=x,end=x,row=y
    for(let i=1;i<=n;i++){
      const u=x+round((a-x)*i/n),v=y+round((b-y)*i/n)
      if(row!==v){
        R(Math.min(start,end),row,Math.abs(end-start)+k,k,c)
        start=u;row=v
      }
      end=u
    }
    R(Math.min(start,end),row,Math.abs(end-start)+k,k,c)
  }
  function disk(R,x,y,r,c){
    for(let j=-r;j<=r;j++){
      const d=round(Math.sqrt(r*r-j*j))
      R(x-d,y+j,2*d+1,1,c)
    }
  }
  function cross(R,x,y,c){
    R(x-1,y-4,3,9,c);R(x-4,y-1,9,3,c)
  }
  function signal(R,x,y,t){
    const lit=t%2600<520
    R(x-2,y-2,5,5,ink);R(x-1,y-1,3,3,lit?'#ff7850':red)
    if(lit){R(x-4,y-3,9,7,'#ff6a3e32');R(x,y-1,1,2,ivory)}
  }

  function windows(R,w,end,ward){
    const span=end-9,count=Math.max(2,round(span/33))
    R(6,31,w-12,15,ward?jade:iron);R(6,32,w-12,1,brass)
    for(let x=8;x<w-8;x+=9)R(x,33,1,12,'#141a2f60')
    R(6,44,w-12,3,wood);R(6,45,w-12,1,'#ab6850')
    for(let i=0;i<count;i++){
      const start=floor(span*i/count),x=9+start,width=floor(span*(i+1)/count)-start-2
      R(x,12,width,21,wood);R(x+1,13,width-2,19,copper)
      R(x+2,14,width-4,17,'#f8aa58');R(x+2,14,width-4,7,'#ffdb85')
      R(x+3,14,width-6,1,ivory);R(x+3,15,2,3,'#fff4bf')
      R(x+floor(width/2),13,2,19,'#9b573d');R(x+1,21,width-2,2,copper)
      R(x-1,32,width+2,2,brass);R(x,32,width,1,gold)
    }
  }

  function cot(R,x,width,occupied,t){
    const end=x+width,breath=occupied&&t%3400<1350?1:0
    for(const a of [x+1,end-3]){
      R(a,39,2,6,tin);R(a-1,44,4,2,ink);R(a,44,2,1,tin)
    }
    R(x,35,width,8,iron);R(x+1,36,width-2,4,snow);R(x+1,41,width-2,1,tin)
    R(x+2,33,10,5,'#b3c6b8');R(x+3,32,8,4,ivory)
    if(occupied){
      R(x+4,30-breath,7,5,wood);R(x+6,31-breath,6,4,'#edaa72')
      R(x+9,32-breath,2,1,wood);R(x+4,30-breath,7,1,snow)
    }
    R(x+10,34-breath,width-12,7+breath,jade)
    R(x+11,34-breath,width-14,4+breath,mint);R(x+10,33-breath,3,7+breath,snow)
    R(x+13,34-breath,width-16,1,'#d7e8ba')
    for(let a=x+16;a<end-3;a+=6)R(a,36,2,4,'#508e8c')
    R(x,29,2,14,tin);R(x,30,1,10,snow);R(x,28,2,2,gold)
    R(end-2,34,2,9,tin);R(end-2,34,2,2,gold)
  }
  function pharmacy(R,x,w){
    R(x,13,w,33,wood);R(x+1,14,w-2,17,iron)
    R(x+2,15,12,15,'#c7c9a6');R(x+2,15,11,14,ivory);cross(R,x+7,22,red)
    for(let row=0;row<2;row++){
      const y=21+8*row
      for(let a=x+15,i=row;a+3<x+w;a+=4,i++){
        R(a+1,y-5,1,2,gold);R(a,y-4,3,5,i%2?mint:scarlet)
        R(a,y-2,3,1,ivory);R(a,y-4,1,2,'#ffffff85')
      }
      R(x+14,y+1,w-15,1,brass)
    }
    R(x-1,32,w+2,3,tin);R(x-1,32,w+2,1,snow)
    for(let a=0;a<2;a++){
      R(x+2,35+5*a,w-4,4,copper);R(x+2,35+5*a,w-4,1,brass)
      R(x+floor(w/2)-2,36+5*a,4,2,wood);R(x+floor(w/2)-2,36+5*a,4,1,gold)
    }
  }
  function infirmary(R,w,t,survivors){
    const cabinet=Math.min(32,round(w*.25)),right=w-cabinet-8
    const bed=Math.min(38,round(w*.31)),pole=bed+11,sign=round(w*.24)
    windows(R,w,right,true)
    // Snow-capped enamel sign and louvred roof vent.
    R(sign-9,-5,19,3,ink);R(sign-8,-15,17,12,iron);R(sign-7,-14,15,10,red)
    R(sign-6,-16,13,2,snow);cross(R,sign,-9,ivory)
    R(w-28,-9,17,7,iron);R(w-29,-10,19,2,tin);R(w-28,-11,16,2,snow)
    for(let x=w-26;x<w-12;x+=3)R(x,-7,1,4,tin)

    // Pleated privacy curtains, tied back on a brass rail.
    R(8,9,pole-7,2,wood);R(8,9,pole-7,1,gold)
    for(const x of [9,pole-8]){
      R(x,11,7,10,jade);R(x+1,20,5,6,jade);R(x,26,6,6,jade)
      R(x+1,11,2,10,mint);R(x+4,11,1,9,mint);R(x+2,20,2,6,'#629c94')
      R(x+1,26,2,6,mint);R(x+1,24,5,2,gold);R(x+5,25,1,3,brass)
    }
    // A single bead of saline travels down the tube.
    R(pole,16,2,29,iron);R(pole,16,1,27,tin);R(pole-3,44,8,2,ink)
    R(pole-6,16,8,1,snow);R(pole-5,17,1,2,ivory)
    R(pole-7,18,5,7,snow);R(pole-6,21,3,3,'#65adae');R(pole-5,25,1,10,tin)
    R(pole-5,25+floor(t/190)%9,1,2,ivory)
    cot(R,10,bed,survivors>0,t)
    if(right-bed-4>=floor(w/2)+7){
      cot(R,right-bed-4,bed,survivors>1,t+1400)
    }else if(right-pole>=32){
      const a=right-21
      R(a,36,17,2,iron);R(a,36,17,1,gold);R(a+1,38,2,8,tin);R(a+14,38,2,8,tin)
      R(a+1,43,15,1,brass);R(a+4,39,9,3,snow);R(a+4,40,9,1,mint)
      R(a+2,33,8,3,tin);R(a+1,32,10,2,snow);R(a+12,30,3,6,red);R(a+13,29,1,2,gold)
    }
    pharmacy(R,right,cabinet)
  }

  function boom(R,w,t){
    const pivot=round(w*.27),tip=w-18,span=tip-pivot,n=round(span/10)
    R(pivot-17,-8,18,6,ink);R(pivot-16,-7,12,4,red);R(pivot-16,-7,12,1,scarlet)
    R(pivot-12,-8,2,6,steel);R(pivot-7,-8,2,6,steel)
    line(R,pivot-14,-8,pivot,-17,ink);line(R,pivot,-17,tip,-16,ink)
    R(pivot-2,-17,5,14,ink);R(pivot-1,-16,2,12,brass)
    for(let i=0;i<n;i++){
      const x=pivot+round(span*i/n),a=pivot+round(span*(i+1)/n)
      const y=-6-round(6*i/n),b=-6-round(6*(i+1)/n)
      line(R,x,y-4*(i%2),a,b-4*(1-i%2),wood,2)
      line(R,x,y-4*(i%2),a,b-4*(1-i%2),brass)
    }
    for(const h of [-4,0]){
      line(R,pivot,-6+h,tip,-12+h,ink,2);line(R,pivot,-6+h,tip,-12+h,h?gold:brass)
    }
    R(pivot-6,-4,14,2,ink);disk(R,pivot,-7,4,ink);disk(R,pivot,-7,3,brass);disk(R,pivot,-7,1,iron)
    R(tip-1,-14,1,6,ink);R(tip+2,-14,1,6,ink)
    disk(R,tip,-14,3,ink);disk(R,tip,-14,2,brass);R(tip,-15,1,2,gold)
    R(tip-2,-10,6,3,iron);R(tip-1,-10,3,2,scarlet)
    R(tip,-7,2,4,ink);R(tip,-5,5,2,ink);R(tip+3,-7,2,3,ink)
    signal(R,pivot,-15,t)
  }
  function crate(R,x,y,w,h){
    R(x,y,w,h,wood);R(x+1,y+1,w-2,h-2,copper)
    for(let i=4;i<w-2;i+=4)R(x+i,y+2,1,h-3,wood)
    line(R,x+2,y+h-3,x+w-4,y+1,brass,2)
    R(x+1,y+1,w-2,1,gold);R(x+1,y+h-2,w-2,1,brass)
    R(x+2,y,2,h,steel);R(x+w-4,y,2,h,steel);R(x+2,y+1,2,1,tin);R(x+w-4,y+1,2,1,tin)
  }
  function winch(R,w,t){
    const turn=Math.sin(t*.0016),hub=Math.min(42,round(w*.30)),hook=w-20,lift=22+round(turn*2)
    windows(R,w,w-7,false);boom(R,w,t)
    R(6,8,w-12,5,iron);R(6,9,w-12,2,steel);R(6,12,w-12,1,brass)
    for(let x=9;x<w-8;x+=9)R(x,9,2,1,tin)
    // The rope leaves the drum, passes over two sheaves and doubles back.
    line(R,13,28,hub+8,16,ink,2);line(R,13,28,hub+8,16,tin)
    R(hub+8,14,hook-hub-8,2,ink);R(hub+8,14,hook-hub-8,1,tin)
    for(const x of [hub+8,hook]){
      R(x-2,12,5,6,iron);disk(R,x,17,4,ink);disk(R,x,17,3,brass);disk(R,x,17,1,steel)
    }
    for(const x of [hook-4,hook+3]){R(x,17,2,lift-16,ink);R(x,18,1,lift-17,tin)}
    R(hook-6,lift,13,6,ink);R(hook-5,lift+1,11,4,brass)
    for(let i=-4;i<5;i+=4)line(R,hook+i,lift+1,hook+i-2,lift+4,iron,2)
    R(hook-1,lift+6,3,5,ink);R(hook-1,lift+10,6,2,ink);R(hook+4,lift+8,2,3,ink)
    R(hook,lift+6,1,4,tin);R(hook+1,lift+10,3,1,tin)
    crate(R,hook-11,36,22,10)
    if(hook-hub>=57)crate(R,hook-31,33,18,13)

    // Bronze flanges, wound cable and a ratchet bolted to a striped plinth.
    R(9,22,hub-7,22,ink);R(11,24,hub-10,17,copper)
    for(let x=14;x<hub;x+=3){
      R(x,24,2,16,brass);R(x,26,2,4,gold);R(x,36,2,3,'#874538')
    }
    R(10,22,4,21,steel);R(11,23,1,18,tin)
    disk(R,hub,33,11,ink);disk(R,hub,33,9,brass);disk(R,hub,33,7,iron)
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3+turn*.36
      line(R,hub-1,32,hub-1+round(6*Math.cos(a)),32+round(6*Math.sin(a)),steel,2)
      R(hub+round(8*Math.cos(a)),33+round(8*Math.sin(a)),1,1,ivory)
    }
    disk(R,hub,33,3,copper);disk(R,hub,33,2,gold);R(hub,33,1,1,ink)
    R(8,42,hub+4,5,ink)
    for(let x=10;x<hub+9;x+=6)line(R,x,45,x+2,43,gold,2)
    const box=hub+13,wide=Math.min(21,hook-14-box)
    R(box,29,wide,17,ink);R(box+1,30,wide-2,13,steel);R(box+2,39,wide-4,1,tin)
    disk(R,box+5,34,4,iron);disk(R,box+5,34,3,ivory)
    line(R,box+5,34,box+6+round(Math.sin(t*.002)),32,red)
    R(box+wide-5,32,3,2,mint);R(box+wide-5,35,3,2,scarlet)
    line(R,box+wide-5,29,box+wide-3,24,iron,2);disk(R,box+wide-3,24,2,red)
    R(box+wide-4,23,2,1,gold)
  }

  function interior(g,c,w,y,time,survivors){
    g.save();g.translate(0,round(y))
    const R=brush(g)
    if(c==='infirmary')infirmary(R,round(w),time,survivors)
    if(c==='winch')winch(R,round(w),time)
    g.restore()
  }

  // No. 7 faces right. All heights below are relative to the rail.
  function steam(g,R,stack,w,t){
    const alpha=g.globalAlpha
    R(stack-2,-43,5,2,'#f4e3cda0')
    for(let i=0;i<10;i++){
      const p=((t+i*260)%2600)/2600,r=2+floor(8*p),h=1+floor(4*p)
      const x=stack-round(p*(.22+.78*p)*w*.45),y=-41-round(8*(1-(1-p)**3)+Math.sin(p*11)*1.5)
      g.globalAlpha=alpha*(1-p)*.82
      R(x-r,y-1,2*r+1,h+1,'#ac8c98');R(x-r+1,y-h,2*r-1,h+2,'#efe0d5')
      R(x-1,y-h-1,r,2,'#fff2d6');R(x-r,y,2,1,'#fff1c8')
    }
    g.globalAlpha=alpha
  }
  function truckWheel(R,x,a){
    disk(R,x,-4,4,ink);disk(R,x,-4,3,tin);disk(R,x,-4,2,iron)
    R(x-1,-5,2,2,brass);R(x+round(2*Math.cos(a)),-4+round(2*Math.sin(a)),1,1,gold)
  }
  const coats=[jade,wine,iron,'#81533f','#3e4c69'],hats=[red,iron,brass,jade,wood]
  const faces=['#e59b67','#b66d50','#efad75','#cd8159']
  function passenger(R,x,y,i){
    R(x-2,y+4,4,3,coats[i%5]);R(x-1,y+1,3,3,faces[i%4])
    R(x-1,y+2,1,2,wood);R(x+1,y+2,1,1,ink)
    R(x-1,y,3,1,hats[i%5]);R(x-2,y+1,4,1,hats[i%5]);R(x-1,y+4,3,1,i%2?gold:scarlet)
  }
  // Five bays, each with a front and back bench. Fill from the middle out.
  const order=[3,1,0,2,4]
  function refuge(R,end,t,count){
    const mid=floor(end/2),span=end-11
    R(0,-11,end+7,3,ink);R(5,-9,end-10,3,steel);R(22,-8,end-44,5,iron)
    for(const x of [11,21,end-20,end-10])truckWheel(R,x,t*.0105)
    R(2,-32,end-3,22,ink);R(3,-31,end-5,19,red)
    R(3,-30,end-5,14,ivory);R(3,-12,end-5,1,brass)
    R(5,-30,span+1,13,wood)
    for(let i=0;i<5;i++){
      const start=floor(i*span/5),x=6+start,width=floor((i+1)*span/5)-start-1
      const left=x+floor(width/4),right=x+floor(3*width/4),n=order[i]
      R(x,-29,width,12,'#ffb155');R(x,-29,width,6,'#ffe390')
      R(x+1,-29,width-2,1,ivory);R(x+floor(width/2),-28,1,2,gold)
      if(count>n+10)passenger(R,left+1,-28,n+12)
      if(count>n+15)passenger(R,right,-28,n+18)
      if(count>n)passenger(R,left,-24,n)
      if(count>n+5)passenger(R,right,-24,n+6)
      if(n===0&&count>0&&count<6&&t%4800<1150){
        const wave=round(Math.sin(t*.012))
        line(R,left+1,-19,left+3+wave,-22,jade);R(left+3+wave,-23,1,2,'#e59b67')
      }
    }
    R(5,-17,span+1,1,brass);R(5,-15,span+1,1,ivory)
    R(mid-4,-17,9,7,wine);R(mid-3,-17,7,6,red)
    R(mid-1,-16,2,5,ivory);R(mid-2,-15,5,2,ivory)
    for(const x of [3,end-4]){
      R(x,-30,1,18,brass);R(x,-29,1,3,gold);R(x,-17,1,3,gold)
    }
    R(1,-33,end,3,ink);R(4,-35,end-6,3,steel);R(6,-35,end-10,1,tin)
    R(8,-36,end-15,2,snow);R(11,-37,14,1,snow);R(end-23,-37,11,1,snow)
    R(4,-33,10,1,snow);R(end-15,-34,10,1,snow)
    for(let x=12;x<end-8;x+=13)R(x,-32,2,1,brass)
    signal(R,4,-21,t)
  }
  function cab(R,x,w){
    R(x,-35,w,24,ink);R(x+1,-34,w-2,22,red)
    R(x+2,-33,w-4,11,ivory);R(x+3,-32,w-6,9,wood)
    R(x+4,-31,w-8,8,'#ffb451');R(x+4,-31,w-8,4,'#ffdf84')
    const driver=x+floor(w*.63)
    R(driver-3,-26,6,3,iron);R(driver-2,-30,4,4,'#e39768')
    R(driver-3,-31,5,2,iron);R(driver-2,-30,6,1,iron);R(driver+1,-28,1,1,ink)
    R(driver-3,-26,5,1,scarlet);R(x+floor(w*.37),-32,2,9,wood)
    R(x+1,-23,w-2,1,gold);R(x+1,-14,w-2,1,brass)
    // Enamel number plate, with the superscript o and 7 drawn pixel by pixel.
    const a=x+floor((w-15)/2)
    R(a-2,-22,19,9,wine);R(a,-20,1,5,ivory);R(a+4,-20,1,5,ivory)
    line(R,a,-20,a+4,-16,ivory);R(a+6,-20,3,3,ivory);R(a+7,-19,1,1,wine)
    R(a+6,-16,3,1,gold);R(a+10,-21,5,2,ivory);line(R,a+13,-20,a+10,-16,ivory,2)
    R(x-2,-36,w+4,3,ink);R(x,-38,w,3,steel);R(x+2,-39,w-5,2,snow)
    R(x-1,-36,8,1,tin);R(x+w-9,-37,9,1,snow)
  }
  function boiler(R,x,front,stack){
    const w=front-x,dome=x+round((stack-x)*.39)
    // Steam dome, whistle and flared, brass-bound chimney.
    R(dome-5,-33,11,7,ink);R(dome-3,-35,7,4,ink)
    R(dome-4,-32,9,5,copper);R(dome-2,-34,5,5,brass);R(dome-2,-33,2,5,gold)
    R(x+4,-34,3,8,iron);R(x+4,-34,1,6,gold);R(x+3,-35,5,2,brass)
    R(stack-4,-39,9,12,ink);R(stack-3,-38,3,10,steel)
    R(stack-6,-41,13,5,ink);R(stack-5,-40,11,2,steel);R(stack-5,-37,11,1,gold)
    R(stack-5,-31,11,4,ink);R(stack-4,-30,9,1,brass)
    R(x,-28,w,17,ink);R(x+1,-27,w-2,14,wine);R(x+1,-26,w-3,10,red)
    R(x+1,-26,w-4,4,scarlet);R(x+2,-25,w-6,1,'#ff9b64')
    R(x+1,-21,w-3,2,ivory);R(x+1,-19,w-3,1,brass)
    const bands=round((w-9)/13)
    for(let i=0;i<bands;i++){
      const a=x+2+round((w-9)*i/bands)
      R(a,-28,3,15,iron);R(a,-27,1,13,brass);R(a,-26,1,4,gold)
    }
    R(front-8,-28,8,16,ink);R(front-7,-27,5,13,steel);R(front-7,-26,5,2,tin)
    R(front-8,-27,1,13,brass);R(front-2,-26,4,12,ink)
    R(x+2,-16,w-12,1,ink);R(x+2,-17,w-12,1,brass)
    // Pilot and headlamp. A stepped halo keeps the light within the nose.
    for(let i=0;i<5;i++){
      R(front-3,-11+i*2,4+2*i,2,ink);R(front-2+i*2,-11+i*2,2,2,red)
    }
    R(front-4,-3,13,2,ink);R(front-3,-3,11,1,brass)
    disk(R,front+2,-22,5,ink);disk(R,front+2,-22,4,brass);disk(R,front+3,-22,3,ivory)
    R(front-3,-26,12,9,'#ffb74529');R(front+1,-24,8,5,'#fff2a646')
    R(front+3,-23,2,3,'#fffde1')
  }
  function drivers(R,cabX,front,t){
    const first=cabX+10,last=front-18,gaps=floor((last-first)/16),angle=t*.006
    const dx=round(3*Math.cos(angle)),dy=round(3*Math.sin(angle))
    R(cabX-2,-13,front-cabX+6,5,ink);R(cabX-1,-13,front-cabX+3,1,gold)
    R(cabX,-12,front-cabX+2,2,red);truckWheel(R,front-6,t*.0105)
    for(let i=0;i<=gaps;i++){
      const x=first+round((last-first)*i/gaps)
      disk(R,x,-7,7,ink);disk(R,x,-7,6,tin);disk(R,x,-7,5,wine)
      for(let j=0;j<4;j++){
        const a=angle+j*Math.PI/4,u=round(5*Math.cos(a)),v=round(5*Math.sin(a))
        line(R,x-u,-7-v,x+u,-7+v,scarlet)
      }
      disk(R,x,-7,2,iron);R(x-1,-8,2,2,gold)
    }
    R(first+dx-1,-8+dy,last-first+3,3,ink);R(first+dx,-8+dy,last-first+1,2,tin)
    line(R,last+dx,-8+dy,front-11,-9,iron,3);line(R,last+dx,-8+dy,front-11,-9,snow)
    for(let i=0;i<=gaps;i++){
      const x=first+round((last-first)*i/gaps)+dx
      R(x-1,-8+dy,3,3,wood);R(x,-8+dy,1,2,gold)
    }
    R(front-14,-12,12,6,ink);R(front-13,-11,10,4,steel);R(front-12,-11,8,1,tin)
    R(front-13,-11,1,4,brass);R(front-4,-11,1,4,brass)
  }
  function train(g,x,railY,width,time,survivors){
    const w=round(width),end=round(w*.45),cabX=end+5,cabWidth=round((w-cabX)*.29)
    const front=w-9,stack=front-10
    g.save();g.translate(round(x),round(railY))
    const R=brush(g)
    steam(g,R,stack,w,time)
    refuge(R,end,time,survivors)
    boiler(R,cabX+cabWidth-1,front,stack)
    cab(R,cabX,cabWidth)
    drivers(R,cabX,front,time)
    g.restore()
  }

  return {interior,train}
})()

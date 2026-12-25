'use strict';
// A single low-resolution replay surface. A move is described in the attacking team's
// coordinate system, then reflected so the Rooks always play from left to right.
const Pitch=(()=>{
  const W=440,H=242,mid=131;
  const chalk='#d9edc9',ink='#101d2f',amber='#ffc248',white='#fff4d6';
  const skins=['#e3a873','#88543d','#a8644a','#f7c28f','#754739','#d19064'];
  const hair=['#683a32','#33202a','#2e2431','#bc6d3c','#96533a'];
  const sideName={short:'Short passing',wide:'Wing play',direct:'Direct ball'};
  const opponentShape={'Wing trap':'4-4-2','High press':'4-3-3','Low block':'5-3-2'};
  const mix=(a,b,t)=>a+(b-a)*t;
  const limit=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
  const ease=t=>t*t*(3-2*t);
  function paintGround(p,model) {
    const {box,dot,line,oval,glow,rnd}=p;
    const dark=model.cup||model.rain;
    box(0,0,W,H,'#192634');
    const cloth=[ink,'#82514c','#d79d49','#4a4364','#e4c893'];
    for(let i=0;i<5;i++){
      for(let j=0;j<110;j++){
        const x=j*4+rnd(2),y=1+4*i+rnd(3);
        if(!model.cup&&rnd(6)===0)continue;
        const sleeve=rnd(5)<2?(model.atHome===(j<72)?amber:model.color):cloth[rnd(5)];
        box(x,y,3,3,skins[rnd(skins.length)]);box(x-1,y+2,5,4,sleeve);
        box(x-1,y-1,4,2,rnd(4)?ink:sleeve);
        if(!rnd(12))box(x-3,y-2,9,2,sleeve);
      }
    }
    for(let i=0;i<6;i++)box(i*87-3,0,9,25,'#14222fa8');
    box(0,20,W,11,'#172635');box(0,21,W,1,'#93a7aa');
    for(let i=0;i<16;i++){
      const sign=[amber,'#9ccacf','#ce725e','#ecd7b2'][i%4];
      box(i*28+1,23,27,6,sign);
      for(let k=0;k<6;k++)box(i*28+4+4*k,24,1+rnd(3),4,'#13283d88');
    }
    function ad(text,x,y,w,k,bg){
      box(x,y,w,10,bg);p.c.font='bold 8px monospace';p.c.textAlign='center';
      p.c.fillStyle=k;p.c.fillText(text,x+w/2,y+8);
    }
    ad('THE ROOKS',model.atHome?50:325,5,64,ink,amber);
    if(model.cup)ad('COUNTY CUP',185,6,70,white,ink);
    box(0,31,W,211,dark?'#1e654b':'#346f50');
    for(let i=0;i<16;i++){
      const color=dark?['#307d57','#33865b']:['#41865b','#469060'];
      box(20+25*i,32,25,200,color[i%2]);
    }
    // Pitch wear, boot marks and the goalmouths.
    for(const x of [36,404]){
      oval(x,mid,16,30,'#b1964f45');oval(x,mid,13,16,'#a8804b70');
      for(let j=0;j<64;j++)box(x-14+rnd(27),mid-19+rnd(38),2+rnd(4),1,'#87593955');
    }
    for(let i=0;i<1150;i++)box(rnd(440),32+rnd(199),1+rnd(4),1,rnd(2)?'#223f3619':'#ece6901c');
    function border(x,y,a,b){
      line(x,y,x+a,y,chalk);line(x,y,x,y+b,chalk);
      line(x+a,y,x+a,y+b,chalk);line(x,y+b,x+a,y+b,chalk);
    }
    function arc(x,y,r,start,end) {
      for(let a=start;a<end;a+=.025)dot(Math.round(x+r*Math.cos(a)),Math.round(y+r*Math.sin(a)),chalk);
    }
    border(20,37,400,188);
    line(220,37,220,225,chalk);arc(220,mid,29,0,Math.PI*2);oval(220,mid,1,1,white);
    for(const right of [false,true]){
      const x=right?420:20;
      border(right?357:20,78,63,106);border(right?396:20,105,24,52);
      oval(right?379:61,mid,1,1,white);
      const a=right?Math.PI:0;
      arc(right?379:61,mid,30,a-.74,a+.74);
      const net=right?420:7;
      box(net,112,14,39,'#31535a');
      for(let j=0;j<14;j+=3)line(net+j,112,net+j,150,'#89b39f');
      for(let j=0;j<39;j+=3)line(net,112+j,net+13,112+j,'#89b39f');
      border(net,112,13,38);line(x-1,111,x-1,150,white,2);
      for(const y of [37,225]){
        box(x,y-8,1,8,white);box(x,y-9,6,4,'#ff815a');
      }
    }
    // A shadow cast by the stand, the greyhound track, corner lamps and camera gantries.
    box(0,31,W,8,'#0c294d58');box(0,230,W,13,'#152c32');
    line(0,232,W,232,'#976848');line(0,237,W,237,'#6e5346');
    for(let x=0;x<W;x+=23)box(x,232,3,10,ink);
    for(let i=0;i<4;i++){
      const x=69+i*99;
      box(x-22,231,45,11,'#0e242e');box(x-19,232,39,2,'#859ba0');
      box(x-17,234,35,3,'#334359');
    }
    if(dark){
      box(0,0,W,H,'#111f4833');
      for(const x of [35,405]){
        glow(x,27,75,'#ffe9ac37');glow(x,213,65,'#fbfff635');
        for(let j=0;j<7;j++)box(x-11+j*4,1,3,3,'#fff5cd');
      }
    }
  }

  // Positions here are the points of contact between the ball and a boot.
  // time, x, y, receiver, height of the incoming ball.
  function path(e){
    const dir=(e.lane===0?-1:e.lane===2?1:(e.min||1)%2?-1:1);
    const y=n=>mid+dir*n;
    const high=e.shooter??10,feed=e.feeder??7,used=new Set([high,feed]);
    const reserve=(...options)=>{
      const index=options.find(n=>!used.has(n));
      used.add(index);return index;
    };
    const first=reserve(6,7,5,3),second=reserve(8,5,4,6,2);
    let links;
    if(e.corner!=null){
      const flag=y(90);
      if(e.corner===0)links=[[0,415,flag,feed,0],[.22,418,flag,feed,0],[.76,388,y(13),high,13,12]];
      if(e.corner===1)links=[[0,415,flag,feed,0],[.16,418,flag,feed,0],[.76,384,y(-22),high,25,4]];
      if(e.corner===2)links=[[0,415,flag,feed,0],[.24,372,y(81),high,1],[.51,355,y(52),high,2],[.76,343,y(12),high,2]];
    }else if(e.counter){
      links=[[0,51,y(19),first,0],[.23,143,y(-29),feed,16],[.58,294,y(-21),high,32],[.76,358,y(-12),high,3]];
    }else if(e.route==='direct'){
      const channel=e.lane===1?10:38;
      links=[[0,116,y(-23),feed,0],[.12,147,y(-8),feed,1],[.5,307,y(channel),high,37],
        [.76,354,y(channel*.48),high,3]];
    }else if(e.route==='wide'){
      links=[[0,158,y(-19),first,0],[.24,236,y(56),feed,11],
        [.5,345,y(73),feed,2],[.76,377,y(-6),high,e.kind==='head'?20:15,e.kind==='head'?12:0]];
    }else{
      links=[[0,169,y(-5),first,0],[.19,213,y(18),second,3],
        [.36,254,y(-14),first,2],[.55,304,y(9),feed,2],[.76,359,y(-12),high,3]];
    }
    const aim=mid-dir*(e.kind==='wide'?29:e.kind==='bar'?13:11);
    const finish=e.kind==='block'?380:e.kind==='save'?404:e.goal?427:421;
    const height=e.kind==='chip'?28:e.kind==='bar'?16:e.kind==='head'?10:5;
    links.push([.908,finish,aim,-1,height]);
    if(e.goal)links.push([1,429,aim+dir*3,-1,1]);
    else if(e.kind==='bar')links.push([1,390,aim+dir*10,-1,9]);
    else if(e.kind==='save')links.push([1,399,aim+dir*2,-1,1]);
    else if(e.kind==='block')links.push([1,373,aim-dir*22,-1,4]);
    else links.push([1,436,aim-dir*3,-1,1]);
    return links;
  }
  function formation(shape){
    const points=[[32,mid]];
    shape.split('-').map(Number).forEach((n,line)=>{
      for(let i=0;i<n;i++)points.push([91+52*line,53+(i+.5)*(156/n)]);
    });
    return points;
  }
  function ball(links,t){
    const index=links.findIndex(row=>row[0]>=t);
    const b=links[Math.max(1,index)],a=links[Math.max(0,index-1)];
    const f=limit((t-a[0])/(b[0]-a[0]));
    const move=a[3]===b[3]&&b[3]!==-1;
    const z=mix(a[5]||0,b[5]||0,f)+(move?Math.abs(Math.sin(3*Math.PI*f))*b[4]:Math.sin(Math.PI*f)*b[4]);
    const bend=b[4]>13?(b[2]-a[2])*.1*Math.sin(Math.PI*f):0;
    return [mix(a[1],b[1],f),mix(a[2],b[2],f)+bend,z];
  }
  function runner(links,i,t,x,y){
    const touches=links.filter(pt=>pt[3]===i);
    if(!touches.length)return [x,y];
    const first=touches[0],last=touches.at(-1);
    if(t<first[0]){
      const f=limit(t/first[0]);
      const space=Math.min(96,first[0]*137);
      return [mix(Math.max(x-50,first[1]-space),first[1],f)-4,mix(y,first[2],f)];
    }
    if(t>=last[0]){
      const off=t-last[0];
      return [last[1]-4+off*43,last[2]+Math.sin((i+1)*1.3)*off*18];
    }
    const j=touches.findIndex(k=>k[0]>t);
    const a=touches[j-1],b=touches[j],f=(t-a[0])/(b[0]-a[0]);
    return [mix(a[1],b[1],f)-4,mix(a[2],b[2],f)];
  }
  function positions(model,links,e,t){
    const pieces=[];
    const up=e.tactic-1;
    const wind=e.plan===1&&e.edge>0?14:e.plan===0?-6:e.edge>0?11:0;
    const own=formation(e.shape||'4-4-2');
    const other=formation(opponentShape[e.rival]||'4-4-2');
    const pull=e.rival==='High press'?22:e.rival==='Low block'?-14:0;
    const [bx,by]=ball(links,t);
    for(const us of [true,false]){
      const attacking=us===e.us;
      const shape=us?own:other;
      shape.forEach(([baseX,baseY],i)=>{
        let x=baseX,y=baseY,dive=0;
        if(!i){
          x=attacking?39:407;
          if(!attacking){
            const aim=links.at(-2)[2];
            const reach=e.kind==='save'?aim:e.goal&&e.kind!=='chip'?mid+(mid-aim)*.54:mid+(aim-mid)*.75;
            const f=ease(limit((t-.754)/.15));
            x=mix(e.kind==='chip'?392:408,403,f);
            y=mix(mid+(by-mid)*.075,reach,f);
            dive=f*(reach>=mid?1:-1);
          }
        }else{
          const shift=us?up*12+wind:pull;
          if(attacking){
            x+=shift+Math.min(.86,t)*(baseX<110?82:125);
            y+=(by-mid)*.19+Math.cos(i*13+t*3)*4;
            if(e.route==='wide')y+=(baseY-mid)*.1;
            if(e.route==='short')y+=(mid-baseY)*.18;
            [x,y]=runner(links,i,t,x,y);
          }else{
            // The opposition block sags back as the ball moves towards goal.
            x=440-baseX-shift+Math.min(1,t*1.25)*(baseX<110?33:72);
            y+=(by-mid)*.23+Math.sin(i*3+t*4)*4;
            if(!us&&e.rival==='Wing trap')y+=(baseY-mid)*.14;
            if(!us&&e.rival==='Low block')y+=(mid-baseY)*.2;
            if(e.kind==='block'&&(us&&e.pair?e.pair.includes(i):i===2)){
              const cover=us&&e.pair?.filter(Boolean)[1]===i;
              const f=ease(limit((t-.56)/.32));
              x=mix(x,cover?394:383,f);y=mix(y,links.at(-2)[2]+(cover?9:0),f);
            }
            if(i===3&&e.route==='direct')x-=9;
          }
        }
        if(i&&e.corner!=null){
          // A pair outside the area, one short outlet and a moving pack in the box.
          const side=e.lane===0?-1:1;
          if(us){
            const queue=i<3?[211+11*i,82+i*36]:i===3?[306,mid-side*41]:i===4?[338,mid+side*54]
              :[348+(i%3)*10+Math.min(t,.75)*31,mid+side*((i-7.5)*12)+Math.sin(i+t*2)*4];
            [x,y]=runner(links,i,t,...queue);
          }else{
            x=i===10?225:i===9?310:370+(i%3)*10+7*t;
            y=mid+side*((i-4.5)*10+7*Math.cos(t*2+i));
            if(i===2&&e.kind==='block'){
              const f=ease(limit((t-.58)/.28));x=mix(x,382,f);y=mix(y,links.at(-2)[2],f);
            }
          }
        }
        x=limit(x,24,416);y=limit(y,40,222);
        const id=us?(e.faces?.[i]??model.faces?.[i]??i+1):i+model.opp*11+23;
        pieces.push({x:Math.round(e.us?x:440-x),y:Math.round(y),us,i,id,dive});
      });
    }
    return pieces.sort((a,b)=>a.y-b.y);
  }
  function player(p,model,u,t,freeze){
    const {box,oval,line,dot}=p,{x,y,us,i,id,dive}=u;
    const shirt=!i?us?'#fb7967':'#dbc6ed':us?amber:model.color;
    const skin=skins[id%skins.length],cut=hair[id%hair.length];
    const step=freeze||!i?0:Math.round(Math.sin(.65*i+t*37)*2);
    const run=step&&i?(us?1:-1):0;
    const dx=Math.round(8*Math.abs(dive))*(us?-1:1),dy=Math.round(6*dive);
    const hx=x+run+dx,hy=y-14+Math.round(7*Math.abs(dive))+dy;
    oval(x+2,y,6,2,'#12273883');
    if(!freeze&&i&&t>.02&&t<.98&&model.rain)box(x-(us?3:-3),y,2,1,'#8fd2b2');
    box(x-3-step,y-3,2,3,white);box(x+1+step,y-3,2,3,white);
    box(x-3-step,y,3,1,ink);box(x+1+step,y,3,1,ink);
    box(x-3,y-6,7,4,ink);
    line(x-2,y-8,hx-2,hy+3,shirt,5);
    box(hx-3,hy+3,7,5,shirt);
    if(i){
      box(hx-5,hy+4,2,4,shirt);box(hx+4,hy+4,2,4,shirt);
      dot(hx-5,hy+8,skin);dot(hx+5,hy+8,skin);
      box(hx,hy+4,1,4,ink);
    }else{
      for(const side of [-1,1]){
        const gx=hx+side*6,gy=hy+4+Math.round(dive*5);
        line(hx+side*2,hy+5,gx,gy,shirt,2);box(gx-1,gy-1,3,3,white);
      }
    }
    box(hx-2,hy-2,5,5,skin);box(hx-2,hy-3,5,2,cut);
    dot(hx+(us?2:-2),hy,ink);
  }
  function trace(p,links,reverse,portion,plan,color){
    const {line,box,oval}=p;
    const flip=x=>reverse?440-x:x;
    for(let i=1;i<links.length-1;i++){
      const a=links[i-1],b=links[i];
      if(portion<=a[0])break;
      const frac=limit((portion-a[0])/(b[0]-a[0]));
      const dx=b[1]-a[1],dy=b[2]-a[2],dist=Math.max(1,Math.hypot(dx,dy));
      const x=dx/dist,y=dy/dist;
      const len=dist*frac;
      for(let j=3;j<len-1;j+=6)line(flip(a[1]+j*x),a[2]+j*y,flip(a[1]+(j+2)*x),a[2]+(j+2)*y,color,plan?2:1);
      if(!plan||frac<1)continue;
      oval(flip(b[1]),b[2],3,3,ink);
      oval(flip(b[1]),b[2],2,2,amber);
      for(const sign of [-1,1]){
        const tipX=b[1]-5*x,tipY=b[2]-5*y;
        line(flip(tipX),tipY,flip(tipX-6*x+sign*3*y),tipY-6*y-sign*3*x,white,2);
      }
    }
  }
  function label(p,name,x,y,color){
    const c=p.c,width=Math.min(146,name.length*5.45+12);
    x=limit(x,width/2+3,W-width/2-3);y=limit(y,13,226);
    p.box(x-width/2,y-10,width,13,'#0a1a2de8');
    p.box(x-width/2,y+2,width,1,color);
    c.textAlign='center';c.font='bold 9px monospace';c.fillStyle=white;
    c.fillText(name,Math.round(x),Math.round(y),width-6);
  }
  function create(canvas,model,e,plan=false){
    const p=Art.pen(canvas,W,H,4087+model.opp*47);
    paintGround(p,model);
    const grass=document.createElement('canvas');
    grass.width=W;grass.height=H;grass.getContext('2d').drawImage(canvas,0,0);
    const links=path(e);
    const color=e.us?amber:model.color;
    return time=>{
      const t=limit(time);
      p.c.drawImage(grass,0,0);
      if(plan)trace(p,links,false,1,true,'#ffdf64');
      else trace(p,links,!e.us,Math.min(t,.91),false,e.us?'#ffeb998f':'#e0f6ff90');
      const pieces=positions(model,links,e,t);
      if(e.pair){
        const duo=pieces.filter(u=>u.us&&e.pair.includes(u.i));
        if(duo.length===2){
          const [a,b]=duo;
          for(let j=0;j<=32;j+=2){
            const f=j/32;p.box(mix(a.x,b.x,f),mix(a.y,b.y,f),2,1,'#93ffdaaa');
          }
          for(const u of duo){p.oval(u.x,u.y,8,3,'#96ffd7');p.oval(u.x,u.y,6,2,'#174637')}
        }
      }
      for(const u of pieces)player(p,model,u,t,plan);
      let [x,y,z]=ball(links,t);
      if(!e.us)x=W-x;
      x=Math.round(x);y=Math.round(y);z=Math.round(z);
      p.oval(x+1,y+1,4,1,'#193d3b88');
      p.oval(x,y-z-2,3,3,ink);p.oval(x,y-z-2,2,2,'#fffced');p.dot(x,y-z-2,ink);
      if(plan)label(p,e.name||sideName[e.route]||'Game plan',74,19,amber);
      else {
        const owner=pieces.find(u=>u.us===e.us&&u.i===(t<.58?e.feeder:e.shooter));
        if(owner&&(t>=.58||e.assist)){
          label(p,t<.58?e.assist:e.by,owner.x,owner.y-21,color);
        }
        if(e.goal&&t>.91){
          const sign=e.us?1:-1;
          for(let j=0;j<18;j++){
            const l=(t-.91)*11;
            const q=j*2.4;
            p.box(x-Math.abs(Math.cos(q))*l*35*sign,y+Math.sin(q)*l*26,2,2,j%2?white:color);
          }
          label(p,e.us?'ROOKFIELD GOAL':'GOAL',220,86,color);
        }
      }
      if(model.rain)for(let i=0;i<148;i++){
        const a=i*113%440,b=(i*67+t*150)%242;
        p.line(a,b,a-1,b+3,'#c7e2ff51');
      }
    };
  }
  return {create,sideName,opponentShape};
})();

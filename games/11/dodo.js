/* The wind-up dodo runs on the museum's 20 Hz clock. */
(function(root) {
'use strict';
const SPAN=7;

// 'from' is the lower waypoint index, even on the way back. Keeping the
// remainder in integer ticks lets a reversal change just the direction.
function create(route) {
  return {route,from:0,phase:0,dir:0,tick:0,landed:null};
}
const progress=s=>s.from*SPAN+s.phase;
const limit=s=>(s.route.length-1)*SPAN;
const clamp=(s,n)=>Math.max(0,Math.min(limit(s),n));
const parked=s=>!s.dir && s.from===s.route.length-1 && s.from>0;
const remaining=s=>s.dir>0?limit(s)-progress(s):s.dir<0?progress(s):0;

function launch(s,tick) {
  s.dir=s.dir ? -s.dir : parked(s) ? -1 : 1;
  s.tick=tick;
  s.landed=null;
  return s.dir>0 ? 'outbound' : 'returning';
}
function step(s,tick) {
  if(tick<=s.tick)return null;
  const elapsed=tick-s.tick;
  s.tick=tick;
  if(!s.dir)return null;
  const next=progress(s)+s.dir*elapsed, n=clamp(s,next);
  s.from=Math.floor(n/SPAN);
  s.phase=n%SPAN;
  if(n!==(s.dir>0 ? limit(s) : 0))return null;
  s.landed=tick-Math.abs(next-n);
  s.dir=0;
  return n ? 'arrived' : 'home';
}
function position(s,f=0) {
  const n=clamp(s,progress(s)+s.dir*Math.min(1,Math.max(0,f)));
  const i=Math.floor(n/SPAN), k=(n%SPAN)/SPAN;
  const a=s.route[i], b=s.route[i+1]||a;
  return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
}

const sx=x=>Math.round(32+28*x), sy=y=>Math.round(74+24*y);
function track(ctx,s,t) {
  const dir=s.dir || (parked(s) ? -1 : 1);
  for(let i=1;i<s.route.length;i++) {
    const [x,y]=s.route[i-1], [u,v]=s.route[i];
    const dx=(u-x)*dir, dy=(v-y)*dir;
    const mx=sx((x+u)/2), my=sy((y+v)/2);
    ctx.fillStyle=parked(s) ? '#84eeff44' : '#84eeff80';
    for(let j=0;j<6;j++) {
      // Leave both the winding pad and the pressure plate legible.
      if(j===3 || (i===1 && j<3) || (i===s.route.length-1 && j>3))continue;
      ctx.fillRect(sx(x+(u-x)*j/6),sy(y+(v-y)*j/6),1,1);
    }
    const pulse=Math.cos(t*4-dir*i*1.4)>.6;
    ctx.fillStyle=parked(s) ? '#80eeff64' : pulse ? '#bcffffcb' : '#75ecff84';
    for(let j=-2;j<=2;j++) {
      const d=1-Math.abs(j);
      ctx.fillRect(mx+d*dx-j*dy,my+d*dy+j*dx,1,1);
    }
  }
}

// Keep the side profile on vertical stretches, looking towards the next bend.
function facing(s) {
  const dir=s.dir || 1;
  const start=s.from+(dir<0 && s.phase ? 1 : 0);
  for(let i=start; s.route[i+dir]; i+=dir) {
    const dx=s.route[i+dir][0]-s.route[i][0];
    if(dx)return Math.sign(dx);
  }
  for(let i=start; s.route[i-dir]; i-=dir) {
    const dx=s.route[i][0]-s.route[i-dir][0];
    if(dx)return Math.sign(dx);
  }
  return dir;
}

const enamel={
  k:'#0b0d21',s:'#202944',d:'#215264',m:'#338c97',t:'#5ed7cd',h:'#a4fff2',
  w:'#fffdf0',i:'#ffedce',l:'#bdced4',q:'#728aa8',c:'#62ffff',
  p:'#fff2a1',g:'#ffbd51',a:'#ef8033',r:'#bd5131',b:'#834331'
};
const shell=[
  '.....kkkkkkkk....',
  '...kkhtttthhlkk..',
  '..khtttmmmdliiik.',
  '.khtmmdddddmliiwk',
  'kttmdsssssddliiik',
  'ktmdskkkkksdliiik',
  'kmmdskkkkksdliilk',
  '.kmdskkkkksdlllqk',
  '.kdddsssssdmllqk.',
  '..ksddddddmqqqk..',
  '...kgbggggbgbk...',
  '....kkkkkkkkk....'
];
const head=[
  '....kkkkkk.......',
  '...kwwwwwik......',
  '..kwiillllik.....',
  '.kwiilkkkkqkkkk..',
  '.kiilkwcckkpppgk.',
  '.kllqkccckpgbggak',
  '.kllqkkkkkgggaark',
  '..kliillkraakkark',
  '..kiiiilkkkk..kak',
  '.kwiwwilk.....kk.',
  '..kppgggk........',
  '..kbrrrbk........'
];
const plume=['.kk.kk','kiikik','kwilk.','.klqk.','kwilk.','.kkk..'];
const key=[
  ['.kkk.kkk.','kppgkppgk','kg.kgk.gk','kgbgkgagk','.kkkgkkk.'],
  ['..kk.kk..','.kpgkpgk.','.kgkgkgk.','.kbgggbk.','..kkgkk..'],
  ['...kkk...','...kpk...','...kgk...','...kak...','...kbk...']
];
const wheel=['.kkk.','kggbk','kgkgk','kbgbk','.kkk.'];
const cog=['.ppg.','pgkgg','gkckg','ggkgb','.gbb.'];
function stamp(ctx,rows,x,y) {
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++) {
    const color=enamel[rows[j][i]];
    if(color) {
      ctx.fillStyle=color;
      ctx.fillRect(x+i,y+j,1,1);
    }
  }
}

function bird(ctx,s,t,f) {
  const rolling=!!s.dir, down=parked(s);
  const travel=progress(s)+s.dir*f;
  const age=s.landed===null ? Infinity : s.tick-s.landed+f;
  const settle=age<2 ? 1 : age<4 ? -1 : 0;
  const bounce=rolling ? Math.round(Math.sin(travel*1.35)) : settle;
  const lift=bounce+(down ? 1 : 0);
  const turn=travel*1.6;
  const dot=(x,y,w,h,c)=>{
    ctx.fillStyle=enamel[c];
    ctx.fillRect(x,y,w,h);
  };
  // The axle bottoms out and its pilot light stays on while holding the plate.
  if(down) {
    ctx.fillStyle='#57faff55';
    ctx.fillRect(4,23,15,3);
    dot(8,24,7,1,'t');
    dot(10,24,3,1,'h');
  }
  if(age<7) {
    const spread=Math.floor(age/2), rise=Math.round(3*Math.sin(age*Math.PI/7));
    for(const side of [-1,1]) {
      const x=12+side*(8+spread);
      dot(x,23-rise,1,1,'c');
      if(age<4)dot(x-side,21-rise,1,1,'w');
    }
  }
  // Two brass rollers on a sprung axle. Spokes follow distance, even in reverse.
  dot(5,19+lift,13,4-lift,'k');
  dot(6,20+lift,11,2,'b');
  for(const x of [6,16]) {
    stamp(ctx,wheel,x-2,20);
    dot(x+Math.round(Math.cos(turn)),22+Math.round(Math.sin(turn)),1,1,'p');
  }
  const wind=rolling ? Math.round(1-Math.cos(travel*1.1)) : 0;
  dot(4,5+lift,3,7,'k');
  dot(5,5+lift,1,6,'g');
  stamp(ctx,key[wind],1,2+lift);
  stamp(ctx,plume,0,8+lift+Math.round(Math.sin(t*(rolling?15:4))));
  stamp(ctx,shell,3,9+lift);
  // Exposed escapement and counter-rotating drive pinion.
  stamp(ctx,cog,7,13+lift);
  const spin=turn/3;
  for(let j=0;j<6;j++) {
    const a=spin+j*Math.PI/3;
    dot(9+Math.round(3*Math.cos(a)),15+lift+Math.round(3*Math.sin(a)),1,1,Math.sin(a)>0?'g':'p');
  }
  dot(13,15+lift,3,3,'b');
  for(let j=0;j<4;j++) {
    const a=-spin*1.5+j*Math.PI/2;
    dot(14+Math.round(Math.cos(a)),16+lift+Math.round(Math.sin(a)),1,1,'g');
  }
  dot(14,16+lift,1,1,'k');
  const nod=rolling ? Math.round(Math.sin(travel*.95)) : Math.round(Math.sin(t*3));
  const y=1+nod+(down?1:0)+(age<3?1:0);
  stamp(ctx,head,9,y);
  if(Math.sin(t*2.7)>.993)dot(15,y+4,3,2,'k');
  dot(12,y+10,1,1,'w');
  if(down)dot(14,y+11,2,1,'c');
}

function draw(ctx,s,t,f=0) {
  const [x,y]=position(s,f);
  ctx.save();
  track(ctx,s,t);
  ctx.translate(sx(x),sy(y)-19);
  ctx.scale(facing(s),1);
  ctx.translate(-13,0);
  const glow=ctx.createRadialGradient(13,14,1,13,14,13);
  glow.addColorStop(0,parked(s) ? '#5dffffad' : '#5dffff7a');
  glow.addColorStop(1,'#44e9ff00');
  ctx.fillStyle=glow;
  ctx.fillRect(0,1,26,26);
  ctx.fillStyle='#080b2199';
  ctx.fillRect(3,24,19,2);
  ctx.fillRect(6,26,13,1);
  bird(ctx,s,t,f);
  ctx.restore();
}

const api={create,launch,step,parked,position,remaining,draw};
root.Dodo=api;
if(typeof module!=='undefined')module.exports=api;
})(globalThis);

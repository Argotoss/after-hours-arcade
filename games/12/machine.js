/* All distances are drafting-paper units. Physics runs in 1/120 second ticks. */
(() => {
  'use strict';
  const W = 1120, H = 470, dt = 1 / 120, R = 17;
  const types = {
    ramp:   {name:'Ramp',   w:210, h:16, a:15, help:'A wooden rail. Tilt it to build speed.'},
    ball:   {name:'Ball',   w:34,  h:34, a:0, help:'A steel marble. Press switches or load a lever.'},
    lever:  {name:'Lever',  w:182, h:14, a:0, help:'A seesaw. Drop a weight on one end to flip the other.'},
    spring: {name:'Spring', w:76,  h:16, a:0, help:'Launches balls at a right angle to the red pad.'},
    belt:   {name:'Belt',   w:194, h:28, a:0, help:'Carries balls along the printed arrows, even uphill.'},
    fan:    {name:'Fan',    w:54,  h:68, a:0, help:'Pushes balls in a straight gust, about one ramp long.'},
    bell:   {name:'Bell',   w:56,  h:50, a:0, help:'A practice bell. Any ball can play a note.'},
    switch: {name:'Switch', w:66,  h:16, a:0, help:'Touch the button with any ball to retract striped gates.'},
    gate:   {name:'Gate',   w:176, h:16, a:90, help:'Striped gates retract when a switch is struck.'},
  };
  const toolkit = Object.keys(types).slice(0,8);
  const piece = (type,x,y,a=types[type].a,extra={}) => ({type,x,y,a,...extra});
  const red = (x,y) => piece('ball',x,y,0,{red:true});
  const rail = (x,y,a,w=210) => piece('ramp',x,y,a,{w});
  const belt = (x,y,a=0,w=194) => piece('belt',x,y,a,{w});
  const bell = (x,y) => piece('bell',x,y,0,{goal:true});
  const button = (x,y) => piece('switch',x,y,0,{goal:true});
  const gate = (x,y,a,w) => piece('gate',x,y,a,{w});
  const levels = [
    {
      title:'Rise & Shine', brief:'Wake the sleeper without waking the cat.', par:1,
      fixed:[red(108,69),rail(177,154,18,226),belt(675,293,-6,196),bell(839,300)],
      cats:[[452,407]], bed:true,
      hint:'Bridge the gap with a ramp. Let the moving belt do the rest.',
      guide:piece('ramp',425,240,15),
      stamp:'The sleeper has risen. The cat has filed no objections.',
      fail:'The snooze button has won another round.'
    },
    {
      title:'The Dinner Gong', brief:'Ring both dinner bells with the red ball. Spare the cat.', par:2,
      fixed:[red(98,55),rail(170,134,15),bell(396,202),belt(728,325,-5,180),bell(927,355)],
      cats:[[574,410]], hint:'The red ball passes through bells. Put a ramp below each side of the first one.',
      guide:piece('ramp',370,220,15),
      stamp:'First dinner and second dinner will be served simultaneously.',
      fail:'One course short of a full meal.'
    },
    {
      title:'Attic Service', brief:'Launch the red ball up to the attic bell.', par:1,
      fixed:[red(120,58),rail(186,163,25,224),belt(416,279,0,222),bell(844,131)],
      cats:[[776,412]], hint:'A spring tilted clockwise kicks up and to the right. Catch the ball just past the belt.',
      guide:piece('spring',675,365,30),
      stamp:'The attic is open for business. Mind the falling business.',
      fail:'Gravity would like a word with your supervisor.'
    },
    {
      title:'The Secret Knock', brief:'Press the red switch, then ring the bell with the red ball.', par:2,
      fixed:[red(101,62),rail(184,155,17,238),belt(684,293,-5,228),bell(873,305),button(321,388),gate(810,218,90,286)],
      cats:[[499,406]], hint:'Drop a spare steel ball over the red switch. The striped gate will retract for the red ball.',
      guide:piece('ball',320,295),
      stamp:'Entry granted. Nobody remembers what we keep in there.',
      fail:'The door insists on a formal introduction.'
    },
    {
      title:'Return to Sender', brief:'Ring 1, then 2. Mail must travel by red ball.', par:1, ordered:true,
      fixed:[red(1000,59),rail(928,153,-20,224),bell(750,218),belt(442,318, 174,212),bell(186,370)],
      cats:[[649,411],[907,406]], hint:'Send the ball left across the cats. Rotate a ramp twice counterclockwise to reach the belt.',
      guide:piece('ramp',710,245,-15),
      stamp:'Postage due on one extremely round letter.',
      fail:'Delivery attempted. Address appears to be a cat.'
    },
    {
      title:'The Midnight Shift', brief:'Press the switch and ring 1, 2, 3 in order. Quietly.', par:3, ordered:true,
      fixed:[red(100,58),rail(162,137,19),bell(355,178),belt(616,291,0,183),bell(636,235),bell(973,153),button(164,390),gate(850,188,90,306)],
      cats:[[404,407],[933,412]], hint:'Weight the switch with steel. Bridge the first gap, then bounce from the end of the belt toward bell 3.',
      guide:piece('ball',165,290),
      stamp:'All departments are awake. Even the Department of Naps.',
      fail:'The night watch requests a quieter catastrophe.'
    },
    {
      title:'Sandbox', brief:'Build anything. The examiner is out to lunch.', sandbox:true,
      fixed:[], cats:[], hint:'Try a ball above a spring, then put a bell in its path. Every part is movable here.',
    }
  ];
  const deg = a => a * Math.PI / 180;
  const clamp = (x,lo,hi) => Math.max(lo,Math.min(x,hi));
  const size = p => ({w:p.w || types[p.type].w,h:types[p.type].h});
  function local(p,x,y) {
    const a=deg(p.a), c=Math.cos(a), s=Math.sin(a);
    return {x:(x-p.x)*c+(y-p.y)*s,y:(y-p.y)*c-(x-p.x)*s};
  }
  function inside(p,x,y,pad=6) {
    const d=local(p,x,y), {w,h}=size(p);
    if(p.type==='ball') return Math.hypot(d.x,d.y)<=R+pad;
    if(p.type==='spring'||p.type==='parasol') return Math.abs(d.x)<w/2+pad && d.y>=-h/2-pad && d.y<=44+pad;
    if(p.type==='lever') return Math.abs(d.x)<w/2+pad && d.y>=-h/2-pad && d.y<=25+pad;
    return Math.abs(d.x)<w/2+pad && Math.abs(d.y)<h/2+pad;
  }
  function simulate(level,build) {
    const parts=[...level.fixed,...build].map((p,id)=>({...p,id,rest:p.a,omega:0,fired:-10}));
    const balls=parts.filter(p=>p.type==='ball');
    balls.forEach(b=>Object.assign(b,{vx:0,vy:0,spin:b.a,trail:[],out:false}));
    const props=parts.filter(p=>p.type!=='ball');
    const goals=props.filter(p=>p.goal && p.type==='bell');
    const fans=props.filter(p=>p.type==='fan');
    const lines=props.filter(p=>!['fan','bell'].includes(p.type)&&!globalThis.Office.oddTools?.includes(p.type));
    const bells=props.filter(p=>p.type==='bell');
    const levers=props.filter(p=>p.type==='lever');
    const required=props.filter(p=>p.type==='switch' && p.goal);
    const sim={parts,balls,goals,required,tick:0,t:0,events:[],cat:-1,open:false,count:0,ended:'',message:'',finish:0};
    const odd=globalThis.Office.oddPhysics?.(sim,event);
    function event(kind,p={},ball) {
      sim.events.push({kind,id:p.id,t:sim.t,x:p.x,y:p.y,ballId:ball?.id});
    }
    function stop(ended,message) {
      if(sim.ended) return;
      sim.ended=ended; sim.message=message; event(ended);
    }
    function strike(b,p) {
      if(p.on || (p.goal && !b.red)) return;
      if(p.goal && level.ordered && p!==goals[sim.count]) {
        stop('miss','Out of order! Ring bell '+(sim.count+1)+' first.');return;
      }
      if(p.goal && required.some(s=>!s.on)) {
        stop('miss',required.length>1?'Both switches must click before the first bell.':'The switch must click before the bell rings.');return;
      }
      p.on=true; p.fired=sim.t;
      if(p.goal) sim.count++;
      event(p.goal?'ring':'chime',p,b);
      if(p.goal && sim.count===goals.length) sim.finish=sim.t+.48;
    }
    function line(b,p) {
      if(p.type==='gate' && sim.open) return;
      const {w,h}=size(p), ang=deg(p.a), c=Math.cos(ang), s=Math.sin(ang);
      const u=(b.x-p.x)*c+(b.y-p.y)*s, v=(b.y-p.y)*c-(b.x-p.x)*s;
      if(Math.abs(v)>R+h/2 || Math.abs(u)>w/2+R) return;
      const along=clamp(u,-(w-h)/2,(w-h)/2), dx=u-along, distance=Math.hypot(dx,v);
      if(distance>=R+h/2) return;
      const nx=distance?(dx*c-v*s)/distance:s, ny=distance?(dx*s+v*c)/distance:-c;
      const push=R+h/2-distance;
      b.x+=nx*push; b.y+=ny*push;
      const vn=b.vx*nx+b.vy*ny, surface=p.omega*along*(ny*c-nx*s);
      if(p.type==='switch' && !p.on) {
        p.on=true;p.fired=sim.t;
        sim.open=required.every(s=>s.on);
        event('click',p,b);
      }
      if(p.type==='spring' && v<=0 && sim.t-p.fired>.14 && vn<1) {
        b.vx=s*674; b.vy=-c*674;
        p.fired=sim.t;event('boing',p,b);return;
      }
      if(vn>surface) return;
      const impulse=(surface-vn)*(vn < -95 ? 1.12 : 1);
      b.vx+=nx*impulse; b.vy+=ny*impulse;
      if(p.type==='lever') {
        p.omega=clamp(p.omega-(ny*c-nx*s)*impulse*along/5500,-6,6);
        if(impulse>75 && sim.t-p.fired>.18){p.fired=sim.t;event('flip',p,b)}
      }
      if(p.type==='belt' && v*c<=0 && Math.abs(u)<w/2-h*.4) {
        const adjust=clamp(335-(b.vx*c+b.vy*s),-32,32);
        b.vx+=adjust*c;b.vy+=adjust*s;
      } else {
        const friction=(b.vx*ny-b.vy*nx)*.0019;
        b.vx-=ny*friction;b.vy+=nx*friction;
      }
      if(vn<-110 && sim.t-p.fired>.16) {p.fired=sim.t;event('tap',p,b)}
    }
    function pair(a,b) {
      const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
      if(d>=2*R) return;
      const nx=d?dx/d:1,ny=d?dy/d:0,gap=(2*R-d)/2;
      a.x-=nx*gap;a.y-=ny*gap;b.x+=nx*gap;b.y+=ny*gap;
      const j=((a.vx-b.vx)*nx+(a.vy-b.vy)*ny)*.83;
      if(j>0){a.vx-=nx*j;a.vy-=ny*j;b.vx+=nx*j;b.vy+=ny*j}
    }
    sim.step=()=>{
      if(sim.ended) return;
      sim.tick++;sim.t=sim.tick*dt;
      for(const p of levers) {
        p.omega+=(-deg(p.a-p.rest)*7-p.omega*1.6)*dt;
        p.a+=p.omega*dt*180/Math.PI;
        if(Math.abs(p.a-p.rest)>33) {p.a=p.rest+Math.sign(p.a-p.rest)*33;p.omega*=-.2}
      }
      for(const b of balls) {
        if(b.out) continue;
        if(sim.tick%5===1){b.trail.push([b.x,b.y,b.cut]);b.cut=false}
        b.vy+=740*dt;
        odd?.forces(b);
        for(const p of fans) {
          const d=local(p,b.x,b.y);
          if(d.x>0 && d.x<246 && Math.abs(d.y)<46) {
            b.vx+=Math.cos(deg(p.a))*1790*dt;
            b.vy+=Math.sin(deg(p.a))*1790*dt;
          }
        }
        b.x+=clamp(b.vx,-1150,1150)*dt;b.y+=clamp(b.vy,-1150,1150)*dt;
        b.spin+=b.vx/R*dt*180/Math.PI;
        odd?.contact(b);
        for(const p of lines) line(b,p);
        for(const p of bells) {
          if(Math.hypot(b.x-p.x,b.y-p.y)<=R+26) strike(b,p);
          if(sim.ended) return;
        }
        level.cats.forEach(([x,y],i)=>{
          if(((b.x-x)/84)**2+((b.y-y+8)/55)**2<1 && sim.cat<0){
            sim.cat=i;event('meow',{x,y},b);stop('cat','You woke the cat. Its lawyers are already here.');
          }
        });
        if(sim.ended) return;
        if(b.y>H+R || b.x<-R || b.x>W+R || b.y < -350) b.out=true;
      }
      for(let i=0;i<balls.length;i++) if(!balls[i].out)
        for(let j=i+1;j<balls.length;j++) if(!balls[j].out) pair(balls[i],balls[j]);
      if(sim.finish && sim.t>=sim.finish) stop('win',level.stamp);
      if(!sim.finish && !level.sandbox && balls.find(b=>b.red).out)
        stop('miss',sim.count?'Rang '+sim.count+' of '+goals.length+'. The red ball left the drawing.':level.fail);
      if((!sim.finish && sim.t>=15) || (level.sandbox && balls.every(b=>b.out)))
        stop('done',level.sandbox?'Test complete. The laws of physics send their regards.':'Time’s up. Look for a stuck ball or a missing link.');
    };
    return sim;
  }
  globalThis.Office={W,H,dt,R,types,toolkit,levels,piece,simulate,deg,clamp,inside,size,local};
})();

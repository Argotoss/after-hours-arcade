/* The Annex uses new case numbers after the original sandbox. Never renumber a saved file. */
(() => {
  'use strict';
  const O=Office, P=O.piece;
  const types={
    glove:{name:'Glove',w:76,h:48,a:0,help:'A boxing bellows. Punches a passing ball along the arrow.'},
    parasol:{name:'Parasol',w:110,h:16,a:0,help:'Catches a ball from above and flicks it up. Tilt to steer the jump.'},
    magnet:{name:'Magnet',w:68,h:62,a:0,help:'Pulls steel and red balls toward its open poles within the dotted field.'},
    portal:{name:'Teacup',w:66,h:66,a:0,help:'Place two cups. Balls hop between them. Rotating the exit turns their flight.'},
    copier:{name:'Copier',w:72,h:58,a:0,help:'Prints one spare steel ball below it when touched. The original keeps going.'},
    bubble:{name:'Bubbles',w:74,h:50,a:0,help:'Blows a soap sleeve onto a passing ball, slowing its fall for a second.'}
  };
  Object.assign(O.types,types);
  O.oddTools=Object.keys(types);
  const red=(x,y)=>P('ball',x,y,0,{red:true});
  const bell=(x,y)=>P('bell',x,y,0,{goal:true});
  const gate=(x,y,w)=>P('gate',x,y,90,{w});
  const key=(x,y)=>P('switch',x,y,0,{goal:true});
  const cases=[
    {
      title:'The Royal Toast',brief:'Ring the breakfast bell. Try a pair of teacups.',par:1,
      fixed:[red(130,56),P('glove',130,175),P('portal',384,220),bell(920,251)],
      cats:[[522,410]],solution:[P('portal',730,155)],royal:true,
      client:'Household of the Breakfast Goose',
      letter:'His Highness would like toast before his coronation. We have agreed to save time by combining the two ceremonies.',
      hint:'The glove launches to the right. Put the second teacup above and left of the bell to finish the flight.',
      stamp:'The toast is served. Long live the loaf!',fail:'Breakfast has been postponed until lunch.',
      complaint:'The palace mouser has seized the throne.'
    },
    {
      title:'The Prize Fight',brief:'Punch the red ball through both bells in order.',par:2,ordered:true,
      fixed:[red(135,60),bell(405,201),bell(900,245)],cats:[[620,411]],
      solution:[P('glove',135,150),P('glove',580,320,-30)],
      client:'Boxing Commission for Small Round Objects',
      letter:'Our champion is too round to wear gloves. We propose putting the gloves on the stadium instead.',
      hint:'Set one glove directly below the start. Catch the descending arc with another one.',
      stamp:'A win by technical knock-knock.',fail:'The contender has left the ring.',complaint:'The referee has unsheathed its claws.'
    },
    {
      title:'The Spare Heir',brief:'Press the switch before the red ball reaches the bell.',par:1,
      fixed:[red(150,53),P('glove',150,140),P('glove',600,350,-30),key(405,395),gate(797,227,380),bell(962,301)],
      cats:[[218,411]],solution:[P('copier',405,200)],
      client:'The Palace of Duplicate Affairs',
      letter:'One royal ball cannot attend two engagements at once. Run off a spare for the ribbon cutting. The real one must make the dinner gong.',
      hint:'Put the copier on the red flight path, directly over the switch. Try the steel ball as a cheaper understudy.',
      stamp:'The copy has been knighted in duplicate.',fail:'There has been a small succession crisis.',complaint:'The heir is hiding in the curtains.'
    },
    {
      title:'A Dry Run',brief:'Catch the rain and ring both cloud bells, in order.',par:1,ordered:true,
      fixed:[red(205,53),bell(425,122),bell(760,188)],
      cats:[[565,409]],solution:[P('parasol',205,385,30)],
      client:'Board of Indoor Weather',
      letter:'A leak has developed in the cloud room. Return the raindrop to the ceiling and sound the two warning bells on the way.',
      hint:'Put a parasol low under the drop. Rotate it clockwise twice so the canopy throws the ball up and right.',
      stamp:'Clear skies, with a chance of applause.',fail:'The forecast is mostly floor.',complaint:'Local downpour reported inside one basket.'
    },
    {
      title:'The Soap Express',brief:'Carry the red ball over the cats to the bath bell.',par:1,
      fixed:[red(85,62),P('glove',85,195),bell(932,224)],
      cats:[[455,413],[635,405],[815,415]],solution:[P('bubble',255,225)],
      client:'The Very Brief Bath Society',
      letter:'We ordered one bubble, express delivery. The cats along the route believe this is a plot to wash them. They are correct.',
      hint:'Aim bubbles right so the punch travels through the dotted spray. The soap takes the weight off the ball for just over a second.',
      stamp:'Bath drawn. Nobody volunteered to get in.',fail:'A splendid landing, two sinks short.',complaint:'All three cats have opted for dry cleaning.'
    },
    {
      title:'A Strong Attraction',brief:'Bend the fall through 1, then send the ball to 2.',par:1,ordered:true,
      fixed:[red(220,70),bell(310,129),P('glove',495,179),bell(930,358)],
      cats:[[147,410],[595,410]],solution:[P('magnet',420,70,180)],
      client:'The Museum of Crooked Gravity',
      letter:'Our newest exhibit falls in a straight line. The visitors are beginning to suspect that we are a normal museum.',
      hint:'Turn the magnet to face left, with its poles above and to the right of bell 1. The curve should lead into the glove.',
      stamp:'The floor denies any involvement.',fail:'The exhibit has gone back to being a paperweight.',complaint:'An unscheduled demonstration of static fur.'
    }
  ];
  O.wingStart=O.levels.length;
  cases.push(...globalThis.OddCommissions);
  for(const entry of cases){
    entry.wing=true;entry.guide=entry.solution[0];O.levels.push(entry);
  }
  O.oddCases=cases;
  // Samples use the same editable parts, sizes and rules as a blank sheet.
  O.specimens.push(
    {title:'Tea for three',note:'Two pairs of china, one passenger and three stops for tea.',
      pieces:[P('ball',100,55),P('glove',100,145),P('portal',355,180),P('portal',510,100),
        P('portal',810,235),P('portal',730,205,180),P('bell',255,160),P('bell',685,160),P('bell',465,50)]},
    {title:'The office printing press',note:'Print a spare ball to lift the gate while the original flies on.',
      pieces:[P('ball',150,55),P('glove',150,140),P('copier',405,200),P('glove',600,350,-30),
        P('switch',405,395),P('gate',795,290,90),P('bell',405,330),P('bell',960,300)]}
  );
})();

(() => {
  const {deg,local,oddTools}=Office;
  Office.oddPhysics=(sim,event)=>{
    const devices=sim.parts.filter(p=>oddTools.includes(p.type));
    if(!devices.length)return null;
    const cups=devices.filter(p=>p.type==='portal');
    cups.forEach((p,i)=>{p.variant=i%2;p.mate=cups[i^1]?.id});
    function fire(p,b,kind=p.type){
      p.fired=sim.t;
      event(kind,p,b);
    }
    function launch(p,b,speed,theta,offset){
      const x=Math.cos(theta),y=Math.sin(theta);
      b.x=p.x+x*offset;b.y=p.y+y*offset;
      b.vx=x*speed;b.vy=y*speed;
    }
    function forces(b){
      if(b.soapUntil>sim.t){b.vy-=680/120;b.vy*=.98}
      for(const p of devices){
        const {x,y}=local(p,b.x,b.y);
        const a=deg(p.a);
        if(p.type==='magnet'){
          const radius=Math.hypot(x,y);
          if(x<0||radius>230)continue;
          const weight=(1-radius/320)*2430/120;
          b.vx+=(p.x-b.x)*weight/Math.max(radius,30);
          b.vy+=(p.y-b.y)*weight/Math.max(radius,30);
          if(sim.t-p.fired>.55)fire(p,b);
        }else if(p.type==='bubble'&&x>=0&&x<210&&Math.abs(y)<52&&!(b.soapUntil>sim.t)){
          b.soapUntil=sim.t+1.15;
          b.vx+=Math.cos(a)*255;
          b.vy=b.vy*.14+Math.sin(a)*255-32;
          fire(p,b);
        }
      }
    }
    function contact(b){
      for(const p of devices){
        const {x,y}=local(p,b.x,b.y),theta=deg(p.a);
        if(p.type==='glove'&&Math.abs(x)<=48&&Math.abs(y)<=36&&sim.t-p.fired>.24){
          launch(p,b,560,theta,46);fire(p,b);
        }else if(p.type==='parasol'&&Math.abs(x)<=59&&y<=0&&y>=-22&&sim.t-p.fired>.2&&b.vy*Math.cos(theta)-b.vx*Math.sin(theta)>0){
          launch(p,b,755,theta-Math.PI/2,24);fire(p,b);
        }else if(p.type==='portal'&&p.mate!=null&&Math.hypot(x,y)<=38&&!(b.warpUntil>sim.t)){
          const mate=sim.parts[p.mate];
          const turn=deg(mate.a-p.a),c=Math.cos(turn),s=Math.sin(turn);
          [b.vx,b.vy]=[b.vx*c-b.vy*s,b.vx*s+b.vy*c];
          b.x=mate.x+Math.cos(deg(mate.a))*39;b.y=mate.y+Math.sin(deg(mate.a))*39;
          b.warpUntil=sim.t+.32;b.cut=true;
          mate.fired=sim.t;fire(p,b);break;
        }else if(p.type==='copier'&&!p.on&&Math.abs(x)<44&&Math.abs(y)<40&&sim.balls.length<40){
          p.on=true;fire(p,b);
          const copy={...Office.piece('ball',p.x,p.y),id:sim.parts.length,vx:0,vy:0,spin:0,out:false,trail:[],fired:-10,rest:0,omega:0};
          launch(p,copy,95,theta+Math.PI/2,51);
          sim.parts.push(copy);sim.balls.push(copy);
        }
      }
    }
    return {forces,contact};
  };
})();

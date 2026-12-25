/* Coordinates are shared by drawing, pointer hit tests and the keyboard
   cursor. The palm court is a separate, once-per-resize layer. */
'use strict';
window.SunhouseScene=(()=>{
  const {min,max,sin,cos,PI,abs}=Math,turn=PI*2;
  const {clamp}=Score,S=SunhouseScore;
  const match=(a,b)=>a&&b&&a.type===b.type&&a.i===b.i;
  const fades={call:'#ff916c',answer:'#63e7f2',bass:'#ffb855',drum:'#ff94a0',flight:'#ffdf77'};
  const angles=[.04,-.11,.07,-.04,.02,.1,-.05,-.08,.06,-.09,.03,.05,-.04,.02,-.07,.08];
  // Four loose clumps, with a sightline through the centre to the sunrise.
  const clumps=[.061,.113,.163,.214, .279,.327,.379,.428, .572,.621,.673,.721, .786,.837,.887,.939];
  function create(land,canvas){
    const c=canvas.getContext('2d'),bg=land.getContext('2d');
    let W=1,H=1,h=1,u=1,small=false,top=0;
    function resize(height,roof){
      W=canvas.clientWidth;H=canvas.clientHeight;
      if(W<=0||H<=0)return;
      h=clamp(height,100,H);small=W<740;top=min(h*.33,roof);
      u=clamp(min(W/1250,h/640),small?.59:.43,1.7);
      const dpr=min(window.devicePixelRatio||1,2,Math.sqrt(3000000/(W*H)));
      for(const a of [land,canvas]){
        a.width=Math.round(W*dpr);a.height=Math.round(H*dpr);
        const g=a.getContext('2d');
        g.setTransform(a.width/W,0,0,a.height/H,0,0);
        g.lineCap='round';g.lineJoin='round';
      }
      SunhouseLand.paint(bg,{W,H,h,u,small});
    }
    const cx=i=>W*(clumps[i]+angles[i]*.024);
    const fx=(type,i)=>cx(i)+(type==='answer'?1:-1)*.011*W+W*(i===8?.011:i===7?-.011:0);
    const rx=i=>(cx(i*2)+cx(i*2+1))/2;
    const ry=i=>h*(.816+.012*sin(i*1.7+.3));
    const dy=i=>h*(.929+.01*sin(i*1.46));
    const span=()=>max(12,min(78*u,W/19.8,h*.116));
    function layer(type,i){
      const bell=type==='answer',bend=(.5-abs(i/15-.5));
      const low=h*((bell?.69:.478)+bend*.062+.009*sin(2.4*i));
      const high=bell?h*(.467+bend*.068):max(top+span()*.34,h*(.218+bend*.097));
      return {low,interval:max(.8,(low-high)/9)};
    }
    function flower(type,i,d){
      const {low,interval}=layer(type,i);
      const answer=type==='answer';
      return {x:fx(type,i),y:low-interval*(d??4),size:span()*(answer?.89:1)*(.99+.095*cos(i*2.15)),
        baseX:cx(i)+W*(answer?.019:-.019),baseY:h*(.808+.018*sin(i+3)),type,i,variant:i};
    }
    function position(n){
      const {type,i,d}=n;
      if(type==='bass')return {x:rx(i),y:ry(i),size:min(h*.12,W*.105,72*u)};
      if(type==='drum')return {x:cx(i),y:dy(i),size:min(h*.079,W*.056,39*u)};
      if(type==='flight')return {x:W*(.06+.88*n.x),y:h*(.68-.45*n.y),size:54*u};
      return flower(type,i,d);
    }
    const xy=(x,y)=>({x:clamp((x/W-.06)/.88),y:clamp((.68-y/h)/.45)});
    const band=(y)=>y>h*.87?'drum':y>h*.754?'bass':null;
    function index(type,x){
      const count=type==='bass'?8:16;
      let pick=0,best=Infinity;
      for(let i=0;i<count;i++){
        const d=abs(x-(type==='bass'?rx(i):type==='drum'?cx(i):fx(type,i)));
        if(d<best){best=d;pick=i;}
      }
      return pick;
    }
    function degree(type,i,y){
      const {low,interval}=layer(type,i);
      return clamp(Math.round((low-y)/interval),0,9);
    }
    function closest(s,x,y,tool){
      let nearest=null,best=Infinity;
      for(const type of ['call','answer'])s[type].forEach((d,i)=>{
        if(d===null)return;
        const p=flower(type,i,d),dist=Math.hypot(x-p.x,y-p.y);
        const score=dist*(tool===type?.83:1);
        if(dist<max(small?14:12,p.size*.56)&&score<best){nearest={type,i,d};best=score;}
      });
      return nearest;
    }
    function ellipse(x,y,a,b,color,angle=0,stroke=0){
      c.beginPath();c.ellipse(x,y,max(.01,a),max(.01,b),angle,0,turn);
      if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke();}
      else {c.fillStyle=color;c.fill();}
    }
    function line(color,width){
      c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
    function fill(color){c.fillStyle=color;c.fill();}
    function glow(x,y,r,col,alpha){
      if(alpha<.005)return;
      c.save();
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,col);g.addColorStop(1,col+'00');
      c.globalAlpha*=clamp(alpha);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
      c.restore();
    }
    // The tiny gilded clock around the actual painted sun shows the bar,
    // with an expanding corona while the live filter gesture is held.
    function sundial(t,frame,reduced){
      const {phase,playing,lift}=frame;
      const x=W/2,y=h*.36,r=min(h*.057,W*.067);
      const moving=reduced?0:lift;
      const rad=r*(1.31+moving*.12);
      c.save();c.translate(x,y);
      c.globalCompositeOperation='screen';
      glow(0,0,r*(2.4+1.6*moving),'#ffed93',lift*.76);
      if(playing||lift>0){
        c.beginPath();c.arc(0,0,rad,-PI/2,-PI/2+turn*phase/64);
        line('#fff6b8bf',max(1,1.9*u));
      }
      for(let i=0;i<8;i++){
        c.save();c.rotate(i*turn/8);
        const active=playing&&Math.floor(phase/8)===i;
        const l=max(1.7,r*(active?.169:.081))*(1+moving*.56);
        c.translate(0,-rad);
        c.beginPath();c.moveTo(0,-l);c.lineTo(l*.48,0);c.lineTo(0,l);c.lineTo(-l*.48,0);
        c.closePath();fill(active?'#fffbd7':'#fff6b5b5');
        if(active)glow(0,0,l*2.7,'#fffdae',.65);
        c.restore();
      }
      if(lift>.01){
        c.globalAlpha=lift;
        for(let i=0;i<24;i++){
          c.save();c.rotate(i*turn/24+t*.09);
          const end=r*(1.72+(i%3)*.255+.17*sin(i*1.6+t*3));
          c.beginPath();c.moveTo(0,-1.47*r);c.lineTo(0,-end);
          line('#fff5abcb',max(.8,u));
          if(i%3===0)ellipse(0,-end-5*u,1.8*u,3.8*u,'#fffadc');
          c.restore();
        }
      }
      c.restore();
    }
    function atmosphere(t,mix,beat,reduced,style){
      // The glass changes colour as the filter opens. Airborne motes follow
      // the same slow current as the short, detuned room reflections.
      const {light,dew,flutter}=mix,x=W*.5,y=h*.36;
      const tint=['#ffab60','#bf92ff','#54cbaa','#f7816b'][style];
      c.save();
      c.fillStyle='#061d3a';c.globalAlpha=.32*(1-light);c.fillRect(0,0,W,h);
      c.globalAlpha=1;
      glow(x,y,min(W*.69,h*.76),tint,.05+.25*light);
      c.globalCompositeOperation='screen';
      glow(x,y,min(h*.28,W*.21),'#ffdf8a',.19+light*.23+beat*.1);
      const shaft=c.createLinearGradient(0,y,0,h*.84);
      shaft.addColorStop(0,'#ffe08600');shaft.addColorStop(.24,'#ffecb3');shaft.addColorStop(1,'#ffb86b00');
      for(let j=0;j<7;j++){
        const a=(j-3)*.255+.06*sin(t*.19+j);
        c.globalAlpha=(.048+.11*light)*(.78+.18*sin(j*2.4+t*.63));
        c.beginPath();c.moveTo(x,y);c.lineTo(x+(a-.028)*W,h*.84);
        c.lineTo(x+(a+.038+.02*cos(j))*W,h*.84);c.closePath();fill(shaft);
      }
      for(let j=0;j<(small?28:56);j++){
        const n=(j*.618033+t*.011*(1+j%4))%1;
        const px=W*(.04+.92*((.13+j*.23717)%1))+u*flutter*23*cos(j*3+t*.9);
        const py=h*(.81-n*.605),r=(.74+j%5*.25)*u;
        c.globalAlpha=(.43+.32*sin(j+t*.84))*sin(n*PI);
        ellipse(px,py,r,r,'#fff5b2');
      }
      for(let j=0;j<Math.ceil((small?16:34)*dew);j++){
        const n=(j*.733+(reduced?0:t*.045*(1+.1*(j%4))))%1;
        const px=W*(.035+.93*((j*.41239+.163)%1))+u*2*sin(j+t);
        const py=h*(.16+.54*n),r=(1.9+(j%4)*.43)*u;
        c.globalAlpha=.66*dew*sin(PI*n);
        ellipse(px,py,r,r*1.38,'#9bfff8',.08,max(.55,.7*u));
        ellipse(px-r*.38,py-r*.61,r*.29,r*.4,'#ffffe4');
      }
      c.restore();
    }

    // One amber corm per bar. The five small cuts in the husk are scale
    // degrees. Its low pulse and the strings above it can be muted separately.
    function corm(s,i,pulse,chord,selected,detail){
      const d=s.bass[i],x=rx(i),y=ry(i),r=min(31*u,h*.049,W*.043);
      const amount=d===null?0:(d+1)/5;
      c.save();c.translate(x,y);
      const alpha=!S.sounding(s,'bass')&&!S.sounding(s,'chord')?.46:1;
      c.globalAlpha=alpha;
      if(chord>0)glow(0,-r*.95,3.8*r,'#a8f3c6',chord*.31);
      if(pulse>0||selected)glow(0,0,2.4*r,'#ffac49',.18+.64*pulse);
      c.scale(r/30,r/30);
      for(const sign of [-1,1]){
        c.save();c.scale(sign,1);
        for(let j=0;j<3;j++){
          c.beginPath();c.moveTo(2,7);
          c.bezierCurveTo(10,17,26,12+j*4,32+j*4,5+j*7);
          c.quadraticCurveTo(19,5,7,9);fill(['#237963','#319064','#6bb66f'][j]);
          line('#0a382f',1.3);
        }
        c.restore();
      }
      c.beginPath();c.moveTo(0,-24);c.bezierCurveTo(31,-22,35,10,0,22);c.bezierCurveTo(-35,10,-31,-22,0,-24);
      fill('#1b3940');line(selected?'#fffbac':'#99663d',selected?3.5:1.9);
      if(d!==null){
        const g=c.createLinearGradient(0,-22,0,20);
        g.addColorStop(0,pulse>.4?'#ffffd3':'#fff8a0');g.addColorStop(.35,'#ffc056');
        g.addColorStop(1,'#ac3d32');
        c.save();
        const scale=.75+.2*amount+.09*pulse;
        c.scale(scale,scale);
        c.beginPath();c.moveTo(0,-24);c.bezierCurveTo(28,-18,28,8,0,20);c.bezierCurveTo(-28,8,-28,-18,0,-24);
        fill(g);line('#ffe79b',1.5);
        for(const sign of [-1,1]){
          c.beginPath();c.moveTo(0,-23);c.quadraticCurveTo(sign*18,-1,0,20);line('#be572ea8',1.7);
        }
        ellipse(-7,-12,4,2,'#fff9c9',-.49);
        c.restore();
      }else ellipse(0,0,8,3,'#b5b39a');
      for(let j=0;j<5;j++)ellipse((j-2)*6,19-abs(2-j)*1.3,1.85,1.85,j===d?'#fffbd4':'#775340');
      c.restore();
      if(detail&&d!==null)caption(S.note(s,d,false),x,y-r*.87,clamp(Math.round(r*.55),10,14));
    }
    // A red seed pair shares a root. Its size records the strength of the
    // beat, even if the player switches to another drum arrangement.
    function seed(s,i,pulse,selected){
      const level=s.drums[i],x=cx(i),y=dy(i),r=min(W*.021,h*.037,22*u);
      c.save();c.translate(x,y);c.rotate(angles[i]*2.65);
      if(!S.sounding(s,'drum'))c.globalAlpha=.43;
      if(pulse||selected)glow(0,0,2.4*r,'#ff9b78',.16+.64*pulse);
      c.scale(r/18,r/18);
      const l=.47+.49*level+.12*pulse;
      c.beginPath();c.moveTo(-2,12);c.bezierCurveTo(-15,14,-20,4,-21,-4);c.quadraticCurveTo(0,-2,-2,12);fill('#38967d');
      c.beginPath();c.moveTo(0,11);c.quadraticCurveTo(7,-2,18,-2);c.quadraticCurveTo(15,10,0,11);fill('#78b75a');
      ellipse(0,0,12.5*l,17*l,level?'#843b46':'#162e34',.12);
      ellipse(0,0,12.5*l,17*l,selected?'#fff5a2':'#eda579',.12,selected?3.4:1.3);
      if(level){
        const tint=['#ff8a4c','#fa9e92','#eb5380','#f5a3b6'][i%4];
        ellipse(0,-2*l,9*l,13*l,tint,.16);
        ellipse(-2*l,-5*l,4.7*l,8*l,pulse>.3?'#fffbee':'#ffce94',.32);
        ellipse(-4*l,-8*l,2.1*l,3.7*l,'#fff0c8',.5);
      }
      c.restore();
    }
    function roots(s,focus,hits,selection,reduced){
      c.save();
      // The looping vines are continuous. Individual seeds, not a row of
      // switches, make the uneven subdivisions of the groove visible.
      c.beginPath();c.moveTo(-10,ry(0));
      for(let i=0;i<8;i++){
        const a=i?rx(i-1):0,b=rx(i);
        c.bezierCurveTo(a+(b-a)*.31,ry(i)+16*u,b-(b-a)*.22,ry(i)-10*u,b,ry(i));
      }
      c.quadraticCurveTo(W*.96,ry(7)+12*u,W+20,ry(7));line('#0f3437',9*u);line('#317362',4.4*u);line('#a4b867',.89*u);
      for(let i=0;i<8;i++){
        c.beginPath();c.moveTo(cx(i*2),dy(i*2));
        c.bezierCurveTo(cx(i*2)-u*4,ry(i)+u*9,rx(i)-u*15,ry(i)+u*26,rx(i),ry(i));
        c.bezierCurveTo(rx(i)+u*9,ry(i)+u*28,cx(i*2+1)+u*3,ry(i)+u*16,cx(i*2+1),dy(i*2+1));
        line('#357362',max(1.3,2.9*u));line('#b1bb6f',max(.5,.8*u));
      }
      function value(type,i,duration){
        const hit=hits.find(e=>e.type===type&&e.i===i);
        if(!hit)return 0;
        const v=clamp(1-hit.age/duration);
        return reduced?Number(v>.5)*.4:v*v;
      }
      for(let i=0;i<8;i++)corm(s,i,value('bass',i,.53),value('chord',i,1.15),match(focus,{type:'bass',i}),selection==='bass');
      for(let i=0;i<16;i++)seed(s,i,value('drum',i,.33),match(focus,{type:'drum',i}));
      c.restore();
    }
    function caption(text,x,y,font=13){
      c.save();c.font='600 '+font+'px system-ui, sans-serif';c.textAlign='center';c.textBaseline='middle';
      const w=c.measureText(text).width+14;
      x=clamp(x,w/2+5,W-w/2-5);y=clamp(y,top+font,h-font-4);
      c.fillStyle='#061d24eb';c.beginPath();
      if(c.roundRect)c.roundRect(x-w/2,y-font*.84,w,1.73*font,9);
      else c.rect(x-w/2,y-font*.84,w,1.73*font);
      c.fill();c.fillStyle='#fff0bb';c.fillText(text,x,y);c.restore();
    }
    function linkArc(a,b,f,strength,quiet){
      const offset=clamp(abs(a.y-b.y)*.29,12*u,46*u);
      const x=(a.x+b.x)*.5+(a.x>W*.5?-offset:offset),y=(a.y+b.y)*.5-offset;
      c.save();c.globalAlpha=.6*strength;
      c.beginPath();c.moveTo(a.x,a.y);c.quadraticCurveTo(x,y,b.x,b.y);
      c.setLineDash([2*u,4*u]);line('#ffeb9e',max(1.05,1.6*u));c.setLineDash([]);
      if(!quiet){
        c.globalAlpha=strength;
        for(let i=0;i<6;i++){
          const t=clamp(f-.045*i),l=1-t;
          const px=l*l*a.x+2*t*l*x+t*t*b.x,py=l*l*a.y+2*t*l*y+t*t*b.y;
          const r=(3.8-.49*i)*u;
          ellipse(px,py,r,r,'#fffebe');if(!i)glow(px,py,14*u,'#ffe876',.84);
        }
      }
      c.restore();
    }
    function conversation(s,focus,hits,reduced){
      for(const e of hits){
        if(e.reply===undefined||e.progress>1.08)continue;
        const i=e.i,j=e.reply;
        if(j!==S.link(s,i)||s.call[i]===null||s.answer[j]===null||!S.sounding(s,'answer'))continue;
        linkArc(flower('call',i,s.call[i]),flower('answer',j,s.answer[j]),
          clamp(e.progress),clamp((1.08-e.progress)/.13),reduced);
      }
      if(focus?.type==='call'){
        const {i}=focus,j=S.link(s,i);
        if(j!==null&&s.answer[j]!==null)linkArc(flower('call',i,focus.d),flower('answer',j,s.answer[j]),1,.93,true);
      }
    }
    function echoRings(a,age,level){
      for(let j=0;j<=2;j++){
        const d=age-j*.26;
        if(d<0||d>.74)continue;
        const r=a.size*(.4+Math.sqrt(d)*.62),alpha=(1-d/.74)*(j?level*.58:.72);
        c.save();c.globalAlpha*=alpha;
        ellipse(a.x,a.y,r,r,j?'#8efaea':'#fff7b5',0,max(.92,1.8*u));
        c.restore();
      }
    }
    function focusMark(s,n){
      if(!n)return;
      const p=position(n),r=max(10,p.size*.63);
      c.save();
      const empty=n.type==='call'||n.type==='answer'?s[n.type][n.i]===null:false;
      if(empty)c.setLineDash([3,5]);
      ellipse(p.x,p.y,r,r,'#08101d99',0,3.8);ellipse(p.x,p.y,r,r,fades[n.type],0,1.8);
      c.restore();
      if(n.text)caption(n.text,p.x,p.y-r-16,small?12:13);
    }
    function draw(s,frame,state){
      const {playing,phase,hits}=frame;
      const {selection,focus,ms,reduced,draft}=state,t=reduced?0:ms*.001;
      const mix=frame.mix;
      const kick=hits.find(e=>e.drum==='kick');
      const beat=kick&&!reduced?clamp(1-kick.age/.47):0;
      c.clearRect(0,0,W,H);
      atmosphere(t,mix,beat,reduced,s.style);
      sundial(t,frame,reduced);
      const list=[];
      for(const type of ['call','answer'])s[type].forEach((value,i)=>{
        if(value===null)return;
        const a=flower(type,i,value),age=hits.find(e=>e.type===type&&e.i===i)?.age??10;
        list.push({...a,t,age,pulse:clamp(1-age/.78),selected:match(focus,a),light:mix.light,reduced});
      });
      // Keep neighbouring leaves behind every corolla, including a very low
      // trumpet whose head crosses into the shorter blue plants.
      for(const a of list)SunhousePlants.stem(c,a);
      conversation(s,focus,hits,reduced);
      for(const a of list){
        c.save();
        if(!S.sounding(s,a.type))c.globalAlpha=.43;
        if(a.age<1.3&&!reduced)echoRings(a,a.age,mix.dew);
        SunhousePlants.head(c,a);
        if(a.type==='answer'&&s.pinned[a.i]&&selection==='answer'){
          ellipse(a.x+a.size*.4,a.y-a.size*.38,max(2,u*3.4),max(2,u*3.4),'#fff4c4');
        }
        c.restore();
      }
      roots(s,focus,hits,selection,reduced);
      const path=draft?.path??s.path,fly=draft?.phase??phase;
      const wing=hits.find(e=>e.type==='answer'&&e.i===-1);
      const at=SunhouseFlight.sample(path,fly);
      if(wing&&at){
        const p=position({type:'flight',...at});
        glow(p.x,p.y,51*u,'#fff08a',clamp(1-wing.age/.61));
      }
      SunhouseFlight.draw(c,{W,h,u,small,t,phase:fly,path,editing:selection==='flight',playing,reduced});
      focusMark(s,focus);
    }
    return {resize,draw,closest,xy,band,index,degree,position,get height(){return h;},get width(){return W;}};
  }
  return {create};
})();

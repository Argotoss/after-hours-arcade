/* Canvas for the survey sample. HTML labels stay crisp under zoom and can be
   activated with a keyboard. Only an interaction or simulation tick redraws it. */
(function(root){
  'use strict';
  const U=Universe;
  const byId=id=>document.getElementById(id);
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const colors = {trace:'#ffcb80',active:'#83f8cd',ruins:'#fb9383',quiet:'#bfd3eb',outpost:'#b9adfe',unformed:'#687e91'};
  const rad=Math.PI*2;
  const layer=(state,trace) => trace ? 'trace' : ['active','ruins','outpost'].includes(state)?state:'quiet';
  const statusNames = {unformed:'No starlight',barren:'Barren',life:'Biosphere',minds:'Toolmaking',active:'Broadcasting',quiet:'Silent',ruins:'Ruins',outpost:'Outpost'};
  function create(callbacks) {
    const box=byId('map-box'),canvas=byId('star-map'),ctx=canvas.getContext('2d');
    const labels=byId('map-labels'),sky=byId('sky'),tip=byId('map-tip');
    let w=0,h=0,base=0,dpr=1,cx=0,cy=0,scale=1,tx=0,ty=0;
    let view,stars=[],hover=-2,frame=0,lastSky='',lastLabels='';
    const pointers=new Map();
    let drag=null;
    const bg=[], rng=U.random('far light');
    for(let i=0;i<1600;i++) bg.push([rng(),rng(),rng()*.7+.18,rng()*.52+.08]);
    const project=p=>({x:cx+scale*base*(p.x-tx),y:cy+scale*base*(p.y-ty)});
    const visible=p=>p.x>-30&&p.y>-30&&p.x<w+30&&p.y<h+30;
    function resize(){
      w=box.clientWidth;h=box.clientHeight;
      if(!w||!h)return;
      dpr=Math.min(window.devicePixelRatio || 1,2);
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      base=Math.min(w*.49,h*.685);
      cx=w*.5;cy=h*.517;
      if(w<630){base=Math.min(w*.504,h*.58);cy=h*.544;}
      else if(w<850&&h<565){base=Math.min(base,h*.635);cy=h*.56;}
      lastLabels='';
      draw();
    }
    function circle(x,y,r,fill,stroke,line=1) {
      ctx.beginPath();ctx.arc(x,y,r,0,rad);
      if(fill){ctx.fillStyle=fill;ctx.fill();}
      if(stroke){ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke();}
    }
    function line(x1,y1,x2,y2,c,lw=1) {
      ctx.lineWidth=lw;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    }
    function arcs(x,y,r,color,length,offset=0,lw=1.5) {
      ctx.strokeStyle=color;ctx.lineWidth=lw;
      for(let i=0;i<4;i++){
        const a=offset+i*rad/4;
        ctx.beginPath();ctx.arc(x,y,r,a-length,a+length);ctx.stroke();
      }
    }
    function glow(x,y,r,c,a='50') {
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,c+a);g.addColorStop(.52,c+'20');g.addColorStop(1,c+'00');
      circle(x,y,r,g);
    }
    function drawScene() {
      const origin=project({x:0,y:0});
      const sw=2800/1010*base*scale, sh=2000/1010*base*scale;
      const key=[origin.x,origin.y,sw,sh].join('/');
      if(key!==lastSky) {
        sky.style.width=sw+'px';sky.style.height=sh+'px';
        sky.style.transform='translate3d('+(origin.x-sw/2)+'px,'+(origin.y-sh/2)+'px,0)';
        lastSky=key;
      }
      ctx.clearRect(0,0,w,h);
      for(const [x,y,r,a] of bg) {
        ctx.fillStyle='rgba(179,206,242,'+a+')';
        ctx.fillRect(x*w,y*h,r,r);
      }
    }
    function drawMarker(p,selected) {
      const {x,y,state,group}=p;
      const col=colors[group], highlight=p.id===hover || selected;
      const cool=state==='unformed';
      const k=w<620?.8:1;
      const big=p.id<10 || highlight || scale>2.65;
      if(group==='trace'){
        const r=(selected?8:7)*k;
        glow(x,y,r*3.1,col,'7e');
        ctx.save();ctx.translate(x,y);ctx.rotate(rad/8);
        ctx.fillStyle='#322c24';ctx.strokeStyle=col;ctx.lineWidth=1.45;
        ctx.beginPath();ctx.rect(-r,-r,r*2,r*2);ctx.fill();ctx.stroke();
        ctx.fillStyle=col;ctx.fillRect(-r*.43,-r*.43,r*.86,r*.86);
        ctx.restore();
      } else if(group==='active') {
        glow(x,y,18,col,'94');circle(x,y,3.8*k,'#acffe8','#092d2d',1);
        circle(x,y,7.3*k,null,col,1.3);
        circle(x,y,11.3*k,null,col+'88',1);
      } else if(group==='ruins'){
        const r=(big?4.6:2.55)*k;
        if(big)glow(x,y,16,col,'99');
        line(x-r,y-r,x+r,y+r,col,big?1.95:1.55);
        line(x+r,y-r,x-r,y+r,col,big?1.95:1.55);
      } else if(group==='outpost') {
        const d=(big?4:2.35)*k;
        ctx.strokeStyle=col;ctx.lineWidth=1.3;
        ctx.fillStyle='#302546';
        ctx.fillRect(x-d,y-d,d*2,d*2);
        ctx.strokeRect(x-d,y-d,d*2,d*2);
      } else {
        const r=(big?3.4:1.25+(p.id*17%11)*.082)*k;
        if(big || p.id%5===0)glow(x,y,r*3.2,col);
        if(cool)circle(x,y,r,null,colors.unformed,.8);
        else if(p.archived) {
          circle(x,y,r+3,'#0b292a','#93ead4',1.25);
          line(x-3,y,x-.5,y+2.6,'#93ead4',1.4);line(x-.5,y+2.6,x+4,y-2.7,'#93ead4',1.4);
        } else circle(x,y,r,big?'#e7f2ff':state==='barren'?'#9db6d2ad':'#d6ecffdb',big?'#a1caeca0':'#030d2259',.9);
      }
      if(p.mind)relayGlyph(p,k);
      if(p.courier){
        const tint=p.courier.accepted&&!p.courier.expired?'#a2ffe4':p.courier.phase==='lost'?'#ffae8b':'#e5c1ff';
        ctx.save();ctx.translate(x,y);
        ctx.strokeStyle=tint;ctx.lineWidth=1.6;
        ctx.beginPath();ctx.moveTo(-9*k,6*k);ctx.lineTo(0,-10*k);ctx.lineTo(9*k,6*k);ctx.lineTo(0,10*k);ctx.closePath();ctx.stroke();
        if(p.courier.accepted&&!p.courier.expired)circle(0,0,13*k,null,tint+'80');
        ctx.restore();
      }
      if(p.pinned){
        const dx=x-9*k,dy=y-10*k;
        circle(dx,dy,4.2,'#0e2031','#fff2c4',1.25);
        line(dx,dy+4.2,dx,dy+8.8,'#fff2c4',1.35);
      }
      if(selected) {
        const r=(p.mind||group==='trace'||group==='active'?21:17)*k;
        circle(x,y,r,null,'#8ef5dd51',1);
        arcs(x,y,r,'#a1ffe7',.48,Math.PI/4,1.7);
        for(let i=0;i<4;++i){
          const a=i*rad/4;
          line(x+Math.cos(a)*(r-3),y+Math.sin(a)*(r-3),x+Math.cos(a)*(r+5),y+Math.sin(a)*(r+5),'#a1ffe7',1.5);
        }
      } else if(highlight) circle(x,y,14,null,'#efffff');
    }
    function relayGlyph(p,scale){
      const {x,y,mind}=p;
      const n=view.relay.nodes[mind], signal=n.visible.at(-1), r=13*scale;
      const color=n.waiting?'#ffcd85':signal?'#a1f3eb':'#d7c3ff';
      ctx.save();
      ctx.translate(x,y);
      if(n.waiting){ctx.setLineDash([2,4]);circle(0,0,r,null,color,1.8);ctx.setLineDash([]);}
      else arcs(0,0,r,color,.54,0,1.55);
      if(n.inbound.length)circle(0,r,2.7,'#ffc794','#0a1525');
      if(view.relay.publicHomes.has(mind)){
        const dx=r*.8,dy=-r*.8;
        circle(dx,dy,5,'#301d20','#ffac8f',1.25);
        circle(dx,dy,2,'#ffd3b1');
      }
      if(signal){
        circle(0,0,r*.64,'#051924',color,.8);
        if(signal.kind==='voice'){
          if(n.beacon)circle(0,0,r*.34,'#fff5b4','#ffc67e',.9);
          else ctx.globalAlpha=.48;
          for(let i=0;i<6;i++) {
            ctx.rotate(rad/6);
            line(0,2,0,r*.42,color,1.5);
          }
        }else if(signal.kind==='fracture'){
          line(-4,4,0,-1,color,1.6);line(0,2,4,-4,color,1.6);
        }else if(signal.kind==='link'){
          circle(-2.2,0,3.2,null,color,1.25);circle(2.2,0,3.2,null,color,1.25);
        }else{
          ctx.beginPath();ctx.arc(0,2,4,Math.PI,rad);ctx.strokeStyle=color;ctx.lineWidth=1.6;ctx.stroke();
          circle(0,2,1.3,color);
        }
      }
      ctx.restore();
    }
    function relayPaths(o){
      const now=view.now, actual=!view.received;
      const course=(a,b,tint,dashed)=>{
        ctx.setLineDash(dashed?[2,5]:[]);
        line(a.x,a.y,b.x,b.y,tint,1.4);ctx.setLineDash([]);
      };
      const arrow=(a,b,tint)=>{
        const dx=b.x-a.x,dy=b.y-a.y;
        ctx.save();ctx.translate(a.x+.68*dx,a.y+.68*dy);ctx.rotate(Math.atan2(dy,dx));
        line(-5,-3,0,0,tint,1.8);line(-5,3,0,0,tint,1.8);ctx.restore();
      };
      const packet=(a,b,t0,t1,tint)=>{
        if(now<t0||now>=t1)return;
        const t=(now-t0)/(t1-t0);
        const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
        glow(x,y,15,tint,'b2');circle(x,y,3,'#fefaff',tint,1.5);
      };
      ctx.save();
      for(const e of view.relay.events){
        const src=project(e.from);
        if(!e.home){
          course(o,src,'#ffd9a88a',true);
          packet(o,src,e.sent,e.landed,'#ffc181');
          if(actual)packet(src,o,e.act,e.arrived,'#abffe1');
        }
        if(e.visible&&e.donor)arrow(src,project(e.donor),'#ffda9d');
        if(!e.visible||!e.peer)continue;
        const dest=project(e.peer);
        course(src,dest,e.connected?'#a8ffe5ae':'#ddb8ff90',!e.connected);
        if(actual)packet(src,dest,e.act,e.joined,'#e3b4ff');
        if(e.connected)arrow(src,dest,'#a8ffe5');
      }
      for(const c of view.relay.couriers){
        const from=project(c.origin),to=project(c.target);
        const focus=view.selected===c.origin.id||view.selected===c.target.id||view.selected===c.from.id;
        if(focus||(now>=c.launch&&now<c.landing)){
          course(from,to,focus?'#dcbeecb0':'#dcbeec6a',true);
          if(actual)packet(from,to,c.launch,c.landing,'#e9b9ff');
        }
        if(c.order&&now>=c.order.sent&&now<c.contact+c.lag){
          course(o,to,'#bae6ff80',true);
          packet(o,to,c.order.sent,c.contact,'#9ccfff');
          if(actual&&c.slot)packet(to,o,c.contact,c.contact+c.lag,'#b5ffdd');
        }
      }
      const run=view.relay.letters?.at(-1);
      const kiln=project(view.model.stars[1]);
      if(now>=Chorus.start){
        ctx.setLineDash([2,4]);circle(kiln.x,kiln.y,14,null,'#ffb485',1.8);ctx.setLineDash([]);
      }
      if(run&&now<run.received){
        for(const leg of run.legs){
          const from=project(leg.from),to=project(leg.to);
          if(actual&&now<leg.start)break;
          course(from,to,actual?'#ffbc82ca':'#ffb68668',!actual||now<leg.end);
          if(actual)packet(from,to,leg.start,leg.end,'#ffbe87');
        }
        if(actual){
          // A single public flash can publish several addresses. Follow its
          // light once, from the tower that actually forwarded the tablet.
          const broadcasting=new Set();
          for(const d of run.disclosures){
            if(now<d.at||now>=d.heard||broadcasting.has(d.via))continue;
            broadcasting.add(d.via);
            const tower=project(view.model.stars[Chorus.sites[d.via]]);
            course(tower,o,'#ff98779c',true);
            packet(tower,o,d.at,d.heard,'#ff906c');
            circle(tower.x,tower.y,19,null,'#ff9877b3',1.25);
          }
          const held=run.stops.find(s=>s.at<=now&&now<s.leave);
          if(held){const at=project(held.s);circle(at.x,at.y,19,null,'#ffd7a3',1.6);}
        }
      }
      ctx.restore();
    }
    function drawPaths(p,o) {
      const s=view.model.stars[view.selected];
      if(!s)return;
      const t=view.now-(view.received?s.delay:0);
      function link(target,color) {
        if(!target||target.at>t)return;
        const to=project(view.model.stars[target.other]);
        line(p.x,p.y,to.x,to.y,color,1);
        circle(to.x,to.y,7,null,color,1);
      }
      ctx.setLineDash([2,5]);
      link(s.ship,'#b999ffbd');link(s.colony,'#b999ffbd');
      if(!view.received)link(s.heard,'#ffd6809c');
      ctx.setLineDash([4,6]);
      line(o.x,o.y,p.x,p.y,'#a2ffe4a8',1.1);
      ctx.setLineDash([]);
      // Explicitly reveal traveling fronts only in the actual-events lens.
      if(!view.received){
        for(const e of s.events){
          if(e.at>view.now || e.received<=view.now)continue;
          const frac=(view.now-e.at)/s.delay;
          const x=p.x+(o.x-p.x)*frac, y=p.y+(o.y-p.y)*frac;
          glow(x,y,17,'#baffef','9a');circle(x,y,3,'#e4fffa','#76f8e3',1.3);
        }
      }
    }
    function drawObserver(o) {
      const {x,y}=o;
      glow(x,y,25,'#88bdff','98');
      circle(x,y,10,'#122440','#beddff',1.2);
      circle(x,y,4.1,'#c6e8ff');
      arcs(x,y,14,'#badfff',.46,0,1.35);
    }
    function drawLabels(visibleStars) {
      const compact=w<620;
      const items=visibleStars.filter(p=>p.id<10||p.id===view.selected||p.pinned||p.courier||scale>1.46);
      items.sort((a,b)=>(a.id===view.selected?-2:a.id)-(b.id===view.selected?-2:b.id));
      const target=byId('objectives').getBoundingClientRect();
      const bounds=box.getBoundingClientRect();
      const avoid=[
        [0,0,target.right-bounds.left+8,target.bottom-bounds.top+5],
        [w-(compact?106:223),0,w,compact?54:88],
        [0,h-(compact?48:64),w,h]
      ];
      const chosen=[];
      const max=compact?7:scale>1.3?27:13;
      for(const p of items) {
        if(chosen.length>=max)break;
        const selected=p.id===view.selected;
        if(compact && p.id>5&&!p.mind&&!p.courier&&!selected&&!p.pinned&&scale<1.6)continue;
        if(p.id>9&&!selected&&p.state==='unformed')continue;
        const label=p.id===-1?'Observer':view.model.stars[p.id].name;
        const width=(label.length*(selected?8.7:7.45)+16)*(compact?.87:1), height=compact?23:27;
        const offset=(selected?27:p.id===-1?16:p.mind||p.courier?16:p.group==='trace'||p.group==='active'?11:6)*(compact?.82:1);
        const candidates=[[p.x+offset,p.y-height/2],[p.x-width-offset,p.y-height/2],
          [p.x-width/2,p.y+offset],[p.x-width/2,p.y-offset-height]];
        if(p.id===-1)candidates.unshift([p.x-width/2,p.y+offset]);
        for(const [x,y] of candidates){
          if(x<4||x+width>w-4||y<0||y+height>h) continue;
          if(avoid.some(b=>x+width>b[0]&&x<b[2]&&y+height>b[1]&&y<b[3]))continue;
          if(items.some(q=>q.id!==p.id && q.id<10 && q.x>x-6 && q.x<x+width+6 && q.y>y-8 && q.y<y+height+8)) continue;
          chosen.push({id:p.id,x,y,label,selected,width});
          avoid.push([x-3,y-3,x+width+3,y+height+3]);
          break;
        }
      }
      const key=chosen.map(s=>[s.label,Math.round(s.x),Math.round(s.y),s.selected].join(':')).join('|');
      if(key===lastLabels)return;
      lastLabels=key;
      const fragment=document.createDocumentFragment();
      for(const l of chosen){
        const el=document.createElement('button');
        el.className='star-label'+(l.selected?' chosen':'')+(l.id===-1?' observer':'');
        el.textContent=l.label;el.style.left=Math.round(l.x)+'px';el.style.top=Math.round(l.y)+'px';
        el.style.width=l.width+'px';
        el.dataset.id=l.id;
        el.setAttribute('aria-label',l.id===-1?'Inspect the observer':'Inspect '+l.label);
        el.addEventListener('click',()=>choose(l.id));
        fragment.append(el);
      }
      labels.replaceChildren(fragment);
    }
    function draw() {
      frame=0;
      if(!view||!w||!h||document.hidden)return;
      drawScene();
      const o={...project(U.OBSERVER),id:-1};
      const sel={...project(view.model.stars[view.selected]),id:view.selected};
      drawPaths(sel,o);
      if(view.relay)relayPaths(o);
      stars=[];
      let top;
      for(const s of view.model.stars) {
        const p=project(s);if(!visible(p))continue;
        const state=U.stateAt(s,view.now,view.received);
        const archived=view.traces.includes(s.id)&&view.archived.includes(s.id);
        const group=layer(state,view.traces.includes(s.id)&&!archived);
        const mind=view.relay&&view.now>=Chorus.start&&Chorus.keyAt(s.id);
        const courier=view.relay&&s.id>=10&&view.relay.couriers.find(c=>c.target.id===s.id);
        if(!mind&&!courier&&!(view.relay&&s.id===1)&&view.muted.includes(group)&&s.id!==view.selected) continue;
        const item={...p,id:s.id,state,group,archived,mind,courier,pinned:view.pins.includes(s.id)};
        stars.push(item);
        if(s.id===view.selected)top=item;
        else drawMarker(item,false);
      }
      if(visible(o)){drawObserver(o);stars.push(o);}
      if(top)drawMarker(top,true);
      drawLabels(stars);
      const n=[10000,5000,2000,1000,500,200].find(n=>n*scale*base/50000<124)||200;
      byId('scale-value').textContent=n.toLocaleString('en-US')+' ly';
      byId('scale-line').style.width=n*scale*base/50000+'px';
    }
    function queue(){
      if(!frame&&!document.hidden)frame=requestAnimationFrame(draw);
    }
    function choose(id) {
      hideTip();
      if(id===-1)callbacks.observer();else callbacks.select(id);
    }
    function hideTip(){tip.hidden=true;hover=-2;canvas.style.cursor='grab';}
    function find(p,wide=false) {
      let best=null, dist=Infinity;
      for(const star of stars) {
        const d=Math.hypot(star.x-p.x,star.y-p.y);
        const extra=star.courier||star.mind||star.id===-1||star.group==='trace'||star.group==='active'?6:0;
        if(d> (wide?18:9)+extra)continue;
        if(d-extra*.55<dist){dist=d-extra*.55;best=star;}
      }
      return best;
    }
    function moveTip(pt){
      const p=find(pt), prev=hover;
      if(!p)hideTip();
      else {
        hover=p.id;canvas.style.cursor='pointer';
        const s=view.model.stars[p.id];
        const text=p.id===-1 ? 'Observer<span>Open light delay guide</span>' :
          s.name+'<span>'+(p.courier?'Deep archive':p.mind?'Contact relay':p.group==='trace'?'Encoded trace':statusNames[p.state])+' · '+s.delay.toLocaleString('en-US')+' ly</span>';
        if(tip.innerHTML!==text)tip.innerHTML=text;
        tip.hidden=false;
        tip.style.left=clamp(pt.x+14,5,w-tip.offsetWidth-5)+'px';
        tip.style.top=clamp(pt.y+15,5,h-tip.offsetHeight-5)+'px';
      }
      if(hover!==prev)queue();
    }
    function confine() {
      const span=(1-1/scale);
      tx=clamp(tx,-span*1.07,span*1.07);
      ty=clamp(ty,-span*.82,span*.82);
    }
    function zoom(factor,pt={x:cx,y:cy}){
      const next=clamp(scale*factor,1,7);
      tx+=(pt.x-cx)/base*(1/scale-1/next);
      ty+=(pt.y-cy)/base*(1/scale-1/next);
      scale=next;
      confine();hideTip();queue();
    }
    function fit(){tx=ty=0;scale=1;hideTip();queue();}
    function reveal(id,force=false) {
      const s=view.model.stars[id],p=project(s);
      if(force||p.x<45||p.y<100||p.x>w-45||p.y>h-65){
        tx=s.x;ty=s.y;
        confine();queue();
      }
    }
    function point(e){
      const rect=canvas.getBoundingClientRect();
      return {x:e.clientX-rect.left,y:e.clientY-rect.top};
    }
    function pinch(){
      const [a,b]=[...pointers.values()];
      return { x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)) };
    }
    canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      const pt=point(e);pointers.set(e.pointerId,pt);canvas.setPointerCapture(e.pointerId);
      hideTip();drag={...pt,tx,ty,moved:pointers.size>1};
    });
    canvas.addEventListener('pointermove',e=>{
      const pt=point(e);
      if(!pointers.has(e.pointerId)){
        if(e.pointerType!=='touch')moveTip(pt);
        return;
      }
      const old=pointers.size===2?pinch():null;
      pointers.set(e.pointerId,pt);
      if(pointers.size===2) {
        const fresh=pinch();
        zoom(fresh.d/old.d,fresh);return;
      }
      if(!drag||pointers.size!==1)return;
      if(Math.hypot(pt.x-drag.x,pt.y-drag.y)>4)drag.moved=true;
      if(drag.moved) {
        canvas.classList.add('grabbing');
        tx=drag.tx-(pt.x-drag.x)/base/scale;
        ty=drag.ty-(pt.y-drag.y)/base/scale;
        confine();queue();
      }
    });
    function release(e) {
      pointers.delete(e.pointerId);
      if(pointers.size===1){drag={...[...pointers.values()][0],tx,ty,moved:true};return;}
      if(drag&&!drag.moved&&e.type==='pointerup'){
        const nearest=find(point(e),e.pointerType==='touch');
        if(nearest)choose(nearest.id);
      }
      drag=null;canvas.classList.remove('grabbing');
    }
    canvas.addEventListener('pointerup',release);
    canvas.addEventListener('pointercancel',release);
    canvas.addEventListener('pointerleave',()=>{hideTip();queue();});
    canvas.addEventListener('wheel',e=>{
      e.preventDefault();
      zoom(Math.exp(clamp(-e.deltaY*.0025,-.35,.35)),point(e));
    },{passive:false});
    canvas.addEventListener('dblclick',e=>zoom(1.65,point(e)));
    canvas.addEventListener('keydown',e=>{
      const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      if(!dirs[e.key])return;
      e.preventDefault();
      const [dx,dy]=dirs[e.key], s=view.model.stars[view.selected];
      let best=null,score=Infinity;
      for(const other of view.model.stars) {
        const x=other.x-s.x,y=other.y-s.y;
        const along=x*dx+y*dy, cross=Math.abs(x*dy-y*dx);
        if(along<=0)continue;
        const metric=along+cross*2.35;
        if(metric<score){score=metric;best=other;}
      }
      if(best)choose(best.id);
    });
    new ResizeObserver(resize).observe(box);
    resize();
    return {update(v){view=v;queue();},zoom,fit,reveal,hideTip,
      focus(){canvas.focus({preventScroll:true});},get scale(){return scale;}};
  }
  root.Atlas={create,layer,colors,statusNames};
})(globalThis);

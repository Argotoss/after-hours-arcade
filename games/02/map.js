/* Map projection, live layers, hit testing and pointer navigation. */
(function(root){
  "use strict";
  const {clamp,distance,random,mix}=Geography;
  const {path,oval,line,place,shield,poly}=Ink;
  const layers={terrain:'Terrain',nations:'Nations',belief:'Faiths',trade:'Trade',food:'Harvests',cube:'Cube influence'};
  const range=(x,a,b)=>clamp((x-a)/(b-a));
  function colorFor(w,t,mode){
    if(mode==='belief') return Sim.BELIEFS[t.faith].color;
    if(mode==='food') return t.stress?'#972d20':t.harvest<t.pop?'#c9862a':'#2c8352';
    if(mode==='cube') return t.echo>=64?'#5510ac':t.echo>=36?'#9142c4':t.echo>=8?'#d19de4':'#acb19d';
    return w.nations[t.nation].color;
  }
  class Atlas {
    constructor(el,events) {
      this.el=el; this.c=el.getContext('2d',{alpha:false});
      this.events=events;
      this.pointers=new Map();
      this.view={x:540,y:366,z:1}; this.mode='terrain';
      this.power='inspect'; this.selected=null; this.hover=null;
      this.hitboxes=[]; this.memoryHits=[]; this.queued=0;
      this.onPointers();
    }
    load(w,geo) {
      this.w=w; this.geo=geo;
      this.art=Ink.bake(geo,w.seed);
      this.ocean=this.c.createPattern(Ink.ocean(w.seed),'repeat');
      this.territoryKey=this.layerKey=null;
      this.hover=null; this.selected=null;
      this.memoryHits=[];this.legacyView={expanded:false,selected:null};
      this.fit(); this.resize();
    }
    fit() { this.view={x:540,y:365,z:1}; this.invalidate(); }
    resize() {
      const r=this.el.getBoundingClientRect();
      this.W=r.width; this.H=r.height;
      this.pixel=Math.min(2,window.devicePixelRatio || 1);
      const width=Math.round(this.W*this.pixel),height=Math.round(this.H*this.pixel);
      if(this.el.width!==width || this.el.height!==height) {
        this.el.width=width; this.el.height=height;
      }
      const reserved=this.events.margin();
      const ww=this.W-reserved;
      this.portrait=ww<620 && this.H>ww*1.05;
      this.cx=ww*.5+(reserved?7:0);
      this.cy=(this.H-(this.portrait?54:62))*.5+3;
      this.base=this.portrait?Math.min((this.H-65)/725,ww/645):Math.min(ww/1090,(this.H-60)/730);
      this.base=Math.max(.31,this.base);
      this.invalidate();
    }
    get scale() {return this.base*this.view.z;}
    screen(p) {return {x:(p.x-this.view.x)*this.scale+this.cx,y:(p.y-this.view.y)*this.scale+this.cy};}
    world(p) {return {x:(p.x-this.cx)/this.scale+this.view.x,y:(p.y-this.cy)/this.scale+this.view.y};}
    bound() {
      this.view.x=clamp(this.view.x,5,1075);
      this.view.y=clamp(this.view.y,0,720);
    }
    zoom(delta,point={x:this.cx,y:this.cy}) {
      const prev=this.world(point);
      this.view.z=clamp(this.view.z*delta,.57,4.2);
      const next=this.world(point);
      this.view.x+=prev.x-next.x; this.view.y+=prev.y-next.y;
      this.bound(); this.invalidate();
      this.events.change?.();
    }
    pan(x,y) {
      this.view.x+=x/this.scale; this.view.y+=y/this.scale;
      this.bound(); this.invalidate(); this.events.change?.();
    }
    focus(site,zoom=false) {
      const p=this.w.sites[site];
      if(!p) return;
      const pos=this.screen(p);
      if(zoom) this.view.z=Math.max(Math.min(2.6,1.35/this.base),this.view.z);
      if(zoom || pos.x<65 || pos.y<80 || pos.x>this.W-this.events.margin()-60 || pos.y>this.H-150) {
        this.view.x=p.x; this.view.y=p.y;
        if(this.portrait && this.events.sheet()) this.view.y+=this.H*.17/this.scale;
      }
      this.bound(); this.invalidate();
    }
    frameMemory(site,from,room) {
      const end=this.w.sites[site], start=this.w.sites[from]||end;
      if(!end)return;
      const {right,bottom,top}=room;
      const dx=Math.abs(end.x-start.x),dy=Math.abs(end.y-start.y);
      const k=Math.min(1.47,Math.max(108,right-142)/(dx||1),Math.max(78,bottom-top-112)/(dy||1));
      this.view.z=clamp(k/this.base,.57,2.6);
      const s=this.scale;
      // On very small screens keep the destination visible if the entire
      // crossing cannot fit between the controls and the open sheet.
      const midpoint=(a,b,room)=>b+clamp((a-b)*.5,-room,room);
      this.view.x=midpoint(start.x,end.x,Math.max(0,right*.5-64)/s)+(this.cx-right*.5)/s;
      this.view.y=midpoint(start.y,end.y,Math.max(0,(bottom-top)*.5-64)/s)+(this.cy-(top+bottom)*.5-9)/s;
      this.invalidate();
    }
    invalidate() {
      if(!this.w || this.queued || document.hidden) return;
      this.queued=requestAnimationFrame(()=>{this.queued=0; this.draw();});
    }
    hit(point,loose=false) {
      let best=null, dist=Infinity;
      for(const b of this.hitboxes) {
        const d=distance(point,b);
        if(point.x>=b.l && point.x<=b.r && point.y>=b.top && point.y<=b.bottom) return b.id;
        if(d<dist && (loose?b.alive && d<Math.max(85,this.scale*144):d<b.range)) {
          dist=d; best=b.id;
        }
      }
      return best;
    }
    hitMemory(p){
      if(this.power!=='inspect'||!this.w.watch)return;
      return this.memoryHits.find(hit=>distance(p,hit)<=hit.r);
    }
    onPointers() {
      const el=this.el;
      const point=e=>({x:e.clientX-el.getBoundingClientRect().left,y:e.clientY-el.getBoundingClientRect().top});
      const pinch=()=>distance(...this.pointers.values());
      el.addEventListener('pointerdown',e=>{
        if(e.button!==0) return;
        const p=point(e);
        this.pointers.set(e.pointerId,p);
        el.setPointerCapture(e.pointerId);
        if(this.pointers.size===1){ this.start=p;this.drag=false; }
        else {this.drag=true; if(this.pointers.size===2) this.span=pinch();}
        this.events.dismiss();
        this.events.hover(null);
      });
      el.addEventListener('pointermove',e=>{
        const p=point(e), old=this.pointers.get(e.pointerId);
        if(old) {
          this.pointers.set(e.pointerId,p);
          if(this.pointers.size===2) {
            const [a,b]=this.pointers.values();
            const span=pinch();
            if(span>10 && this.span>10) this.zoom(span/this.span,{x:(a.x+b.x)/2,y:(a.y+b.y)/2});
            this.span=span;
          } else if(this.pointers.size===1 && (this.drag || distance(p,this.start)>4)) {
            this.drag=true; this.pan(old.x-p.x,old.y-p.y);
            el.style.cursor='grabbing'; this.events.hover(null);
          }
          return;
        }
        if(e.pointerType==='touch')return;
        const seal=this.hitMemory(p);
        if(seal){
          if(this.hover!=null){this.hover=null;this.invalidate();}
          el.style.cursor='pointer';
          this.events.previewMemory(seal.id,e.clientX,e.clientY);
          return;
        }
        const id=this.hit(p,this.power!=='inspect');
        el.style.cursor=this.power!=='inspect'?'crosshair':id==null?'grab':'pointer';
        if(id!==this.hover){this.hover=id;this.invalidate();}
        this.events.hover(id,e.clientX,e.clientY);
      });
      el.addEventListener('pointerup',e=>{
        if(!this.pointers.has(e.pointerId)) return;
        this.pointers.delete(e.pointerId);
        if(!this.drag && !this.pointers.size) {
          const p=point(e), seal=this.hitMemory(p);
          if(distance(this.start,p)<7){
            if(seal) this.events.memory(seal.id);
            else this.events.select(this.hit(p,this.power!=='inspect'),this.world(p),e.detail);
          }
        }
        el.style.cursor=this.power==='inspect'?'grab':'crosshair';
        this.hover=null;this.invalidate();
      });
      el.addEventListener('pointercancel',e=>{this.pointers.delete(e.pointerId); this.drag=true;this.hover=null;this.invalidate();});
      el.addEventListener('pointerleave',()=>{this.hover=null;this.events.hover(null);this.invalidate();});
      el.addEventListener('wheel',e=>{
        e.preventDefault();
        this.zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1),-170,170)*.00235),point(e));
        this.events.hover(null);
      },{passive:false});
      el.addEventListener('dblclick',e=>{
        if(this.power!=='inspect') return;
        this.zoom(1.48,point(e));
      });
    }
    territories() {
      const cities=Sim.living(this.w);
      const key=cities.map(t=>t.id).join('-');
      if(this.territoryKey===key) return;
      this.territoryKey=key; this.layerKey=null;
      const s=2.5,W=432,H=288;
      const zones=new Int16Array(W*H).fill(-1), coords=new Map();
      const {height,noise}=this.geo;
      for(let j=0,k=0;j<H;j++) for(let i=0;i<W;i++,k++) {
        const x=i*s, y=j*s;
        if(height(x,y)<2.2) continue;
        const dx=x+noise(x/51,y/46)*22+noise(x/13,y/16)*7+noise(x/5,y/5)*2;
        const dy=y+noise(y/37,x/54)*18+noise(y/18,x/13)*8+noise(y/6,x/6)*3;
        let best=Infinity;
        for(const t of cities) {
          const p=this.w.sites[t.id], d=(p.x-dx)**2+(p.y-dy)**2;
          if(d<best){best=d; zones[k]=t.id;}
        }
      }
      const edge=(a,b,x,y,u,v)=>{
        if(a===b||a<0||b<0) return;
        const k=Math.min(a,b)*32+Math.max(a,b);
        if(!coords.has(k)) coords.set(k,{a,b,segments:[]});
        coords.get(k).segments.push([x,y,u,v]);
      };
      for(let j=0;j<H-1;j++) for(let i=0;i<W-1;i++) {
        const k=i+j*W,x=i*s,y=j*s;
        const a=zones[k], b=zones[k+1], c=zones[k+W], d=zones[k+W+1];
        if(a===b && b===c && c===d) continue;
        if(a!==b) {
          if(a===c && b===d) edge(a,b,x+s/2,y,x+s/2,y+s);
          else if(a!==c) edge(a,b,x+s/2,y,x,y+s/2);
          else edge(a,b,x+s/2,y,x+s,y+s/2);
        }
        if(c!==d && !(a===c && b===d)) {
          if(a!==c) edge(c,d,x,y+s/2,x+s/2,y+s);
          else edge(c,d,x+s,y+s/2,x+s/2,y+s);
        }
        if(a===b && c===d) edge(a,c,x,y+s/2,x+s,y+s/2);
      }
      this.zones={zones,W,H,s,edges:[...coords.values()]};
    }
    frontiers(c) {
      const {w,mode}=this;
      this.territories();
      const {zones,W,H,s,edges}=this.zones;
      const terrain=mode==='terrain';
      const palette=w.towns.map(t=>t?colorFor(w,t,mode):'#888888');
      const key=[mode,...palette].join('|');
      if(key!==this.layerKey) {
        this.layerKey=key;
        const a=Ink.canvas(W,H),ac=a.getContext('2d'),img=ac.createImageData(W,H);
        const cols=palette.map(color=>parseInt(color.slice(1),16));
        for(let i=0;i<zones.length;i++) if(zones[i]>=0){
          const v=cols[zones[i]];
          img.data[i*4]=v>>16;img.data[i*4+1]=(v>>8)&255;img.data[i*4+2]=v&255;img.data[i*4+3]=255;
        }
        ac.putImageData(img,0,0);
        this.wash=a;
      }
      c.save();
      c.globalAlpha=terrain?.065:mode==='trade'?.035:.45;
      c.drawImage(this.wash,0,0,W*s,H*s);
      c.globalAlpha=1;
      for(const {a,b,segments} of edges) {
        const na=w.towns[a].nation,nb=w.towns[b].nation;
        if(terrain && na===nb || palette[a]===palette[b]) continue;
        const war=Sim.relation(w,na,nb)?.war;
        const color=war?'#9e3023':terrain?'#71492c':'#35291e';
        c.beginPath();
        let k=0;
        for(const [x,y,u,v] of segments) {
          if(terrain && !war && (k++%5===0 || k%5===1)) continue;
          c.moveTo(x,y); c.lineTo(u,v);
        }
        c.globalAlpha=terrain?.7:.78;
        c.strokeStyle='#ffedb5';c.lineWidth=war?4.7:terrain?2.45:3.2;c.stroke();
        c.strokeStyle=color; c.lineWidth=war?2.55:terrain?1.12:1.55;c.stroke();
      }
      c.restore();
    }
    roads(c) {
      const {w,mode}=this;
      for(const r of w.routes) {
        const a=w.towns[r.a], b=w.towns[r.b];
        if(!a.pop || !b.pop) continue;
        const war=Sim.relation(w,a.nation,b.nation)?.war;
        if(!r.open && !war && mode!=='trade') continue;
        const p=w.sites[r.a],q=w.sites[r.b];
        const bend=(((r.a*13+r.b*17)%9)-4)*.042;
        const mx=(p.x+q.x)/2+(p.y-q.y)*bend;
        const my=(p.y+q.y)/2+(q.x-p.x)*bend;
        const trading=mode==='trade';
        c.save(); c.globalAlpha=trading||war?1:mode==='terrain'?.8:.45;
        c.beginPath(); c.moveTo(p.x,p.y); c.quadraticCurveTo(mx,my,q.x,q.y);
        c.strokeStyle=trading?'#fff5d5':'#f8e6ab'; c.lineWidth=trading?5:war?3.5:2.55;
        c.stroke();
        c.strokeStyle=war?'#ac3223':trading?r.open?'#1e5d48':'#8c7758':'#7a4d29';
        c.setLineDash(trading&&r.open?[]:[2.6,4.2]); c.lineWidth=trading?2.7:1.6;
        c.stroke(); c.setLineDash([]);
        if(war || r.open && trading) {
          const f=war?.5:((r.traded<0?-w.year:w.year)+w.year*30+r.a*6)%20/26+.12;
          const x=p.x*(1-f)**2+2*(1-f)*f*mx+q.x*f*f,y=p.y*(1-f)**2+2*(1-f)*f*my+q.y*f*f;
          oval(c,x,y,war?10:4.7,war?10:4.7,war?'#962f24':'#f4c864','#fff4d0',1.45);
          if(war) {
            line(c,x-4,y-4,x+4,y+4,'#fff0c1',2);
            line(c,x+4,y-4,x-4,y+4,'#fff0c1',2);
          }
        }
        c.restore();
      }
    }
    nautical(c) {
      const {scale}=this;
      c.save();
      const p=this.world({x:0,y:0}),q=this.world({x:this.W,y:this.H});
      c.globalAlpha=.105;
      for(let x=Math.floor(p.x/108)*108;x<q.x;x+=108) line(c,x,p.y,x,q.y,'#f4edbb',.75/scale);
      for(let y=Math.floor(p.y/108)*108;y<q.y;y+=108) line(c,p.x,y,q.x,y,'#f4edbb',.75/scale);
      for(const [x,y] of [[-20,535],[1148,411]]) {
        for(let i=0;i<16;i++) {
          const a=Math.PI*i/8;
          line(c,x,y,x+Math.cos(a)*1200,y+Math.sin(a)*1200,'#f0ebc8',.8/scale);
        }
      }
      c.globalAlpha=.86; c.textAlign='center'; c.textBaseline='middle';
      for(const [name,x,y,angle] of [['The Opal Sea',64,368,-.32],['Sapphire Gulf',523,568,-.42],['The Pale Reach',855,95,.04],['Sea of Amber',493,698,-.12],['Ivory Deep',1094,495,-1.34]]) {
        c.save(); c.translate(x,y); c.rotate(angle);
        c.font='italic 16px Georgia, serif'; c.letterSpacing='2.1px';
        const len=c.measureText(name).width*.5;
        let wet=true;
        for(let i=-len;i<len;i+=10) if(this.geo.height(x+i*Math.cos(angle),y+i*Math.sin(angle))>-14) wet=false;
        const labelEdge=this.screen({x:x+len*Math.abs(Math.cos(angle)),y}).x;
        if(wet && labelEdge<this.W-this.events.margin()-16 && labelEdge-2*len*Math.abs(Math.cos(angle))*scale>5) {
          c.fillStyle='#153f4e'; c.shadowColor='#dbf4cbab';c.shadowOffsetY=1;c.shadowBlur=1;
          c.fillText(name,0,0);
        }
        c.restore();
      }
      c.restore();
    }
    towns(c) {
      const {w,mode,scale}=this;
      const active=this.selected, hover=this.hover, target=this.power!=='inspect';
      const small=scale<.76, factor=clamp(scale**.66,.47,2.2);
      const cities=w.towns.filter(Boolean).sort((a,b)=>w.sites[a.id].y-w.sites[b.id].y);
      const labels=[];
      this.hitboxes=[];
      for(const t of cities) {
        const n=w.nations[t.nation], capital=n.capital===t.id&&!n.fallen;
        const chosen=active===t.id || hover===t.id;
        const p=this.screen(w.sites[t.id]);
        const size=factor*(capital?1.14:.96)*(hover===t.id?1.12:1);
        const x=p.x, y=p.y;
        if(x<-100 || x>this.W+100 || y<-50 || y>this.H+110) continue;
        if(chosen || t.pop&&target) {
          c.save();
          oval(c,x,y-9*size,36*size,33*size,chosen?'#fff5b34a':'#ffe99b24','#533716ac',3.7);
          oval(c,x,y-9*size,36*size,33*size,null,chosen?'#fff7c0':'#ffdf89',2.2);
          c.restore();
        }
        Ink.settlement(c,x,y,size,t,n,capital);
        if(w.cube?.site===t.id) Ink.cube(c,x+34*size,y-16*size,size*1.12);
        if(t.pop && (t.scar>=w.year || t.rain>=w.year || t.drought>=w.year)) {
          const wet=t.rain>=w.year, hot=t.scar>=w.year;
          place(c,x-27*size,y-34*size,size);
          if(wet) {
            path(c,'M-10 1Q-15 -6 -6 -7 Q-2 -15 5 -9 Q13 -10 12 0Z','#e5ece1','#334955',1);
            for(let i=-7;i<11;i+=6) line(c,i,3,i-2,9,'#2761b8',1.8);
          } else if(hot) path(c,'M-8 7Q-12 0 -7 -6L-4 -1L0 -16Q17 5 5 10Z','#e67721','#9d3f18',1.2);
          else {
            oval(c,0,0,6,6,'#ffd144','#922c0f',1.2);
            for(let i=0;i<8;i++){c.rotate(Math.PI/4);line(c,0,8,0,11,'#aa4312',1.5);}
          }
          c.restore();
        }
        labels.push({t,n,capital,x,y,chosen,size});
      }
      labels.sort((a,b)=>Number(b.chosen)-Number(a.chosen)||Number(b.capital)-Number(a.capital));
      const taken=[];
      for (const {t,n,capital,x,y,chosen,size} of labels) {
        const text=mode==='nations'?n.name:mode==='cube'?Math.round(t.echo)+'%':
          mode==='food'?(t.harvest>=t.pop?'+':'')+(t.harvest-t.pop):w.sites[t.id].name;
        const fs=clamp((capital?16.8:15.2)*scale**.32,12.5,23);
        const baseline=y+size*10+fs*.85;
        c.save(); c.textAlign='center'; c.textBaseline='middle';
        c.font='bold '+fs+'px Georgia, serif';
        const width=c.measureText(text).width+8+(capital?fs*1.23:0);
        const xx=clamp(x,width*.5+4,this.W-width*.5-4);
        const box={x,y:y-12*size,id:t.id,alive:!!t.pop,l:xx-width*.5,r:xx+width*.5,top:baseline-fs*.68,bottom:baseline+fs*.68,range:Math.max(20,33*size)};
        const overlap=taken.some(b=>!(box.l>b.r+2 || box.r<b.l-2 || box.top>b.bottom+3 || box.bottom<b.top-3));
        if(x>4 && x<this.W-4 && y>0 && (!overlap || chosen) && (!small || capital || scale>.56 || chosen)) {
          taken.push(box);
          const tx=xx+(capital?fs*.6:0);
          c.lineWidth=4.4; c.lineJoin='round';
          c.shadowBlur=4;c.shadowColor='#fce7b0';
          c.strokeStyle=chosen?'#fff8cd':'#fff0c8';
          c.strokeText(text,tx,baseline);
          c.shadowBlur=0; c.fillStyle=chosen?'#164b36':t.pop?'#291f18':'#6e563d';
          c.fillText(text,tx,baseline);
          if(capital) shield(c,n,box.l+fs*.6,baseline-.6,fs/18.4);
        } else box.l=box.r=-1;
        this.hitboxes.push(box);
        c.restore();
      }
    }
    draw() {
      if(!this.w || !this.W || document.hidden) return;
      const c=this.c, s=this.scale;
      c.setTransform(this.pixel,0,0,this.pixel,0,0);
      c.fillStyle=this.ocean; c.fillRect(0,0,this.W,this.H);
      c.save();
      c.translate(this.cx,this.cy); c.scale(s,s);
      c.translate(-this.view.x,-this.view.y);
      c.lineJoin=c.lineCap='round';
      const {x,y,w,h}=Ink.VIEW;
      c.drawImage(this.art,x,y,w,h);
      this.nautical(c);
      this.frontiers(c); this.roads(c);
      c.restore();
      c.lineJoin=c.lineCap='round';
      this.towns(c);
      this.memoryHits=this.w.watch?.legacy && this.power==='inspect' && root.LineageMap
        ? root.LineageMap.draw(c,this,this.legacyView) : [];
      this.events.draw?.(this);
    }
  }
  root.Atlas=Atlas; root.LAYERS=layers;
})(globalThis);

/* The household's pennant and the little seals in its travel register.
   Everything here, including the returned hit circles, is in atlas CSS pixels. */
(function(root) {
  "use strict";
  const ink='#30261d', gold='#efbe58', ivory='#fff0bb', green='#183e38';
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const dies=new Map();

  // Keep the caller's current path as well as its drawing state intact.
  function paint(c,shape,fill,stroke,width=1) {
    if(typeof shape==='string') {
      if(!dies.has(shape)) dies.set(shape,new Path2D(shape));
      shape=dies.get(shape);
    }
    if(fill) { c.fillStyle=fill; c.fill(shape); }
    if(stroke) { c.lineWidth=width; c.strokeStyle=stroke; c.stroke(shape); }
  }
  function disc(c,r,fill,stroke,width) {
    const circle=new Path2D();
    circle.arc(0,0,r,0,Math.PI*2);
    paint(c,circle,fill,stroke,width);
  }

  // Small engravings on the cloth and on the wax use the same pen weight.
  const objects={
    key:'M.5 -.5a3 3 0 1 1 4.2 -4.2A3 3 0 0 1 .5 -.5ZM.5 -.5L-5 5M-4.5 4.5L-3 6M-2.5 2.5L-1 4',
    seal:'M-4 3L-5 6L0 4L5 6L4 3M0 -6A5 5 0 1 1 0 4A5 5 0 1 1 0 -6ZM0 -3L1.7 -1L0 1L-1.7 -1Z',
    bowl:'M-6 -2H6Q5 4 0 4Q-5 4 -6 -2ZM-3 5H3M-2 -5L-1 -4M2 -6L1 -4',
    spindle:'M-4 6L4 -6M-4 2L0 5M-2 -3Q4 -2 4 2Q0 3 -3 0ZM-1 -1L2 1',
    compass:'M0 -6A6 6 0 1 1 0 6A6 6 0 1 1 0 -6ZM3 -3L1 1L-3 3L-1 -1Z',
    bell:'M0 -6V-4M-5 3Q-3 1 -3 -1A3 3 0 0 1 3 -1Q3 1 5 3ZM-1 5Q0 6 1 5',
    tablet:'M-4 5V-3Q-4 -6 0 -6Q4 -6 4 -3V5ZM-1.7 -2H1.7M-1.7 1H1',
    lamp:'M-6 0H6L3 4H-2Q-4 4 -6 0ZM-3 5H3M2 -2Q-2 -2 1 -6Q4 -3 2 -2Z'
  };
  const marks={
    birth:'M0 6V0Q-5 0 -5 -4Q-1 -4 0 0Q0 -5 5 -6Q5 -1 0 0M-3 6H3',
    succession:'M0 6V1L-4 -2V-5M0 1L4 -2V-5M0 1V-3M-5 -5H-3M3 -5H5M-2 6H2',
    war:'M-5 5L5 -5L4 -2M-5 1L-1 5M5 5L-5 -5L-4 -2M5 1L1 5',
    exile:'M-1 -5H-5V5H-1M-2 0H6M3 -3L6 0L3 3',
    return:'M0 -5H5V5H0M-6 0H2M-1 -3L2 0L-1 3',
    famine:'M-2 6Q2 -6 -4 -5L-5 -2M-2 -2L-5 1M-1 1L3 -1M-2 4L-5 2',
    cube:'M0 -6L5 -3V3L0 6L-5 3V-3ZM-5 -3L0 0L5 -3M0 0V6',
    trade:'M-6 2H6L3 5H-3ZM-1 2V-6L4 -.5H-1M-4 -3L-5 0H-4',
    peace:'M-5 5L5 -5M-2 2Q-6 2 -5 -2Q-2 -2 -2 2Q1 1 2 4Q-2 5 -2 2ZM2 -2Q-1 -3 0 -6Q3 -6 2 -2Q5 -3 6 0Q3 1 2 -2Z',
    invention:'M-2 2Q-7 -4 0 -5Q7 -4 2 2ZM-1 5H1M-5 -5L-6 -6M5 -5L6 -6',
    oath:'M-1 0A3.3 3.3 0 1 1 5.6 0A3.3 3.3 0 1 1 -1 0ZM1 0A3.3 3.3 0 1 1 -5.6 0A3.3 3.3 0 1 1 1 0Z',
    repair:'M-5 5L2 -2M-1 -5L2 -5L6 -1L4 1Z',
    founding:'M-6 -1L0 -6L6 -1M-4 -2V5H4V-2M-1 5V1H1V5',
    government:'M-6 -2L0 -6L6 -2ZM-4 0V3M0 0V3M4 0V3M-6 5H6',
    callback:'M-5 0C-5 -7 5 -7 5 0C5 6 -3 7 -3 1C-3 -3 2 -3 2 0L1 1'
  };
  function rays(c) {
    disc(c,14.4,'#58301878',ink,2.4);
    disc(c,14.4,null,ivory,1.3);
    paint(c,'M-2 -14L0 -18L2 -14L0 -12ZM-2 14L0 18L2 14L0 12ZM-14 -2L-18 0L-14 2L-12 0ZM14 -2L18 0L14 2L12 0Z',gold,ink,1);
  }
  function pennant(c,item,chosen) {
    if(chosen) rays(c);
    const cloth='M-10 -10H10L9 14L0 9L-9 14Z';
    paint(c,cloth,ink,ivory,3);
    paint(c,cloth,item?.color||green,ink,1.7);
    paint(c,'M-8 -8L-7.5 11L0 7L7.5 11L8 -8',null,gold,1.15);
    paint(c,'M-9 13L-8 -9L-4 8ZM9 13L5 8L8 -9Z','#2e160e50');
    paint(c,'M-12 -10H12M-12 -11.5V-8.5M12 -11.5V-8.5',null,ink,3.8);
    paint(c,'M-12 -10H12M-12 -11.5V-8.5M12 -11.5V-8.5',null,gold,1.85);
    disc(c,7.8,green,gold,1);
    paint(c,objects[item?.kind]||marks.founding,null,ivory,1.55);
    if(item?.condition<35) paint(c,'M5 8L7 6M6 10L8 8',null,ivory,1.15);
    if(item?.condition>=80) paint(c,'M-8 -7H-4M-6 -9V-5',null,ivory,1.25);
  }
  function seal(c,pin,item) {
    const {type}=pin.memory;
    const color=type==='cube'?'#573366':['war','famine','exile'].includes(type)?'#853924':green;
    if(pin.chosen) rays(c);
    if(pin.count>1) {
      // The edged leaves under a seal stand for other entries at this site.
      paint(c,'M-9 -5L-3 -13L10 -10L13 3L7 10L-5 9Z',gold,ink,1.6);
      paint(c,'M-2 -11L8 -9L11 -1',null,ivory,1);
    }
    const rim='M0 -12L4 -10L8 -9L10 -5L12 0L10 4L9 8L4 10L0 12L-4 10L-8 9L-10 5L-12 0L-10 -4L-9 -8L-4 -10Z';
    paint(c,rim,gold,ink,1.8);
    paint(c,'M-10 -3L-8 -7L-3 -9L0 -11L5 -9',null,ivory,1.25);
    disc(c,8.9,pin.chosen?ivory:color,ink,1);
    const mark=type==='gift'?objects[item?.kind]:marks[type];
    paint(c,mark||marks.callback,null,pin.chosen?ink:ivory,1.65);
  }

  const box=(l,top,r,bottom)=>({l,top,r,bottom});
  const overlaps=(a,b)=>a.l<b.r && a.r>b.l && a.top<b.bottom && a.bottom>b.top;
  function layout(atlas) {
    const {W,H,w}=atlas, small=W<=760, short=H<=500;
    const sheet=atlas.events?.sheet?.();
    // Atlas.resize already accounted for the desktop inspector in cx. Avoid a
    // layout read on every pan. On tablets and phones the sheet floats instead.
    let right=atlas.cx*2<W ? atlas.cx*2-14 : W;
    let bottom=H-(short?73:small?91:W>1300?123:108);
    if(sheet && W<=600 && (!short || atlas.portrait)) bottom=H-95-Math.min(H*.52,410);
    if(sheet && W>600 && W<=1000) right=W-324;
    const area=box(4,4,right-4,bottom-4);
    const blocks=[box(0,0,small?Math.min(W,360):w.cube?545:408,short?46:small?55:71)];
    if(!sheet) blocks.push(box(W-166,0,W,small?55:71));
    if(!sheet && small) blocks.push(box(W-57,H-213,W,H),box(0,H-174,82,H));
    if(!sheet && !small) blocks.push(box(W-72,H-155,W,H));
    if(atlas.mode && atlas.mode!=='terrain') {
      const rows={nations:10,belief:6,trade:3,food:4,cube:4};
      blocks.push(box(0,small?52:67,small?180:246,95+25*(rows[atlas.mode]||0)));
    }
    const points=w.sites.map(s=>({...atlas.screen(s),size:0,height:0,below:0}));
    for(const b of atlas.hitboxes||[]) {
      const p=points[b.id], t=w.towns[b.id];
      if(!p || !t) continue;
      // The centre of the town's picking disc is 12 size units above ground.
      // Reserve its full hover footprint even at rest so clearing town hover
      // on entry into a seal doesn't move the seal out from under the pointer.
      const {x,y}=p, s=(y-b.y)/12*(atlas.hover===b.id?1:1.12);
      const nation=w.nations[t.nation];
      const strong=t.pop>=550 || nation.capital===b.id;
      const tall=nation.tech>=15;
      p.size=s;
      p.ring=atlas.selected===b.id;
      p.height=(!t.pop?15:strong?51:tall?47:35)*s;
      p.below=11*s;
      p.cube=w.cube?.site===b.id;
      p.weather=t.pop && (t.scar>=w.year || t.rain>=w.year || t.drought>=w.year);
      if(b.l>=0) {
        blocks.push(box(b.l-2,b.top-2,b.r+2,b.bottom+2));
        p.below=b.bottom-y+2;
      }
      if(t.pop) {
        blocks.push(box(x-25*s,y-(tall?39:nation.tech>=12?34:30)*s,x+25*s,y+10*s));
        blocks.push(box(x-4*s,y-p.height,x+(tall?30:23)*s,y-12*s));
      } else blocks.push(box(x-18*s,y-p.height,x+18*s,y+7*s));
      if(p.cube) blocks.push(box(x+12*s,y-54*s,x+59*s,y+2*s));
      if(p.weather) blocks.push(box(x-41*s,y-51*s,x-13*s,y-20*s));
    }
    return {points,area,blocks,small,space:blocks.slice()};
  }
  function free(scene,b,except) {
    const a=scene.area;
    return b.l>=a.l && b.r<=a.r && b.top>=a.top && b.bottom<=a.bottom &&
      !scene.space.some(other=>other!==except && overlaps(b,other));
  }
  function placePin(scene,p,memory,selected,k) {
    if(!p || p.x<0 || p.x-25*p.size>scene.area.r+4 || p.y<0 || p.y-p.height>scene.area.bottom+4) return;
    const id=memory?.id??0, chosen=id===selected;
    const r=Math.max(scene.small?16:15,(chosen?19:memory?14:15)*k);
    const s=p.size, left=-((p.weather?41:p.ring?32:26)*s+r+3), right=(p.cube?59:p.ring?32:30)*s+r+3;
    const [a,b]=memory?[right,left]:[left,right];
    const high=-p.height-r-4, low=p.below+r+4, mid=-23*s-4;
    const slots=[[a,mid],[b,mid],[0,high],[a,-31*s-r],[b,-31*s-r],
      [a*.64,high],[b*.64,high],[a,1],[b,1],[a,high],[b,high],[0,low],[a,low],[b,low]];
    // At the smallest scales labels can close all the immediate gaps. Try
    // one more row of positions for the household and the focused memory.
    if((chosen || !memory) && s<1) {
      slots.push([0,high-r],[a,high-r],[b,high-r],[a*1.5,mid],[b*1.5,mid],[0,low+r]);
    }
    if(!s) slots.unshift([0,0]);
    for(const [dx,dy] of slots) {
      const x=p.x+dx, y=p.y+dy, bounds=box(x-r,y-r,x+r,y+r);
      if(!free(scene,bounds)) continue;
      scene.space.push(bounds);
      return {id,x,y,r,p,bounds,memory,chosen,count:1};
    }
  }
  function locate(scene,home,memories,selected,k) {
    const pins=[], groups=new Map();
    const add=(p,m)=>{
      const pin=placePin(scene,p,m,selected,k);
      if(pin) pins.push(pin);
      return pin;
    };
    if(!memories.length) {
      add(scene.points[home],null);
      return pins;
    }
    // Keep an entry at its recorded site even if its owner has since moved,
    // the town has fallen, or that person is no longer in the living census.
    for(const m of memories) {
      if(!scene.points[m.site] || !Number.isFinite(m.id) || !m.id) continue;
      if(!groups.has(m.site)) groups.set(m.site,[]);
      const entries=groups.get(m.site);
      if(m.id===selected) entries.unshift(m);
      else entries.push(m);
    }
    function placeGroup(entries) {
      const m=entries[0], p=scene.points[m.site];
      const nearby=pins.find(q=>q.memory && Math.hypot(q.p.x-p.x,q.p.y-p.y)<30);
      if(nearby) { nearby.count+=entries.length; return; }
      const pin=add(p,m);
      if(pin) pin.count=entries.length;
    }
    // Reserve room for the selected seal first, then the living household.
    const focus=groups.get(memories.find(m=>m.id===selected)?.site);
    if(focus) placeGroup(focus);
    add(scene.points[home],null);
    for(const entries of groups.values()) if(entries!==focus) placeGroup(entries);
    // A family that has stayed in one town can still have a long history.
    // Give a handover (or the oldest distinct year) its own seal if it fits.
    if(groups.size===1 && k>=.96) {
      const pin=pins.find(q=>q.memory);
      if(pin && pin.count>1) {
        const entries=groups.get(pin.memory.site), year=pin.memory.year;
        const other=entries.find(e=>e.year!==year && e.type==='succession') || entries.filter(e=>e.year!==year).at(-1);
        if(other && add(pin.p,other)) pin.count--;
      }
    }
    return pins;
  }

  // The ink is added after towns. Clip the threads to the gaps between the
  // buildings and lettering. A single even-odd mask would reopen overlaps.
  function clipThreads(c,{area,blocks},single) {
    if(single) {
      // In normal view the only thread is the short pennant tether.
      const {x,y,p}=single;
      area=box(Math.max(area.l,Math.min(x,p.x)-3),Math.max(area.top,Math.min(y,p.y)-3),
        Math.min(area.r,Math.max(x,p.x)+3),Math.min(area.bottom,Math.max(y,p.y)+3));
    }
    const mask=new Path2D(), rows=[area.bottom];
    const visible=blocks.filter(b=>overlaps(b,area)).sort((a,b)=>a.l-b.l);
    for(const b of visible) {
      if(b.top>area.top) rows.push(b.top);
      if(b.bottom<area.bottom) rows.push(b.bottom);
    }
    let top=area.top;
    for(const bottom of rows.sort((a,b)=>a-b)) {
      if(bottom<=top) continue;
      let x=area.l;
      for(const b of visible) {
        if(b.top>=bottom || b.bottom<=top || b.r<=x) continue;
        if(x<b.l) mask.rect(x,top,b.l-x,bottom-top);
        x=b.r;
      }
      if(x<area.r) mask.rect(x,top,area.r-x,bottom-top);
      top=bottom;
    }
    c.clip(mask);
  }
  function route(c,scene,a,b,chosen,dim) {
    const dx=b.x-a.x, dy=b.y-a.y, length=Math.hypot(dx,dy);
    if(length<1) return;
    // Outward and return trips bow to opposite sides of the same road.
    const bend=clamp(length*.36,34,168)/length;
    const mx=(a.x+b.x)/2+dy*bend, my=(a.y+b.y)/2-dx*bend;
    const thread=new Path2D();
    thread.moveTo(a.x,a.y);
    thread.quadraticCurveTo(mx,my,b.x,b.y);
    c.save();
    c.globalAlpha=chosen ? 1 : dim ? .55 : .86;
    if(chosen) paint(c,thread,null,ivory,6.2);
    paint(c,thread,null,ink,chosen?4.6:3.6);
    c.setLineDash(chosen?[8,3]:[5,3]);
    paint(c,thread,null,chosen?'#ffdb68':gold,chosen?2.45:1.75);
    c.setLineDash([]);
    // Find a clear place on the arc and follow its tangent. Towns and dates
    // can hide the midpoint, especially when zoomed out.
    for(const t of [.5,.63,.37,.76,.24,.88,.12,.94,.06]) {
      const u=1-t, ax=u*a.x+t*mx, ay=u*a.y+t*my, bx=u*mx+t*b.x, by=u*my+t*b.y;
      const x=u*ax+t*bx, y=u*ay+t*by;
      if(!free(scene,box(x-9,y-9,x+9,y+9))) continue;
      c.translate(x,y);
      c.rotate(Math.atan2(by-ay,bx-ax));
      if(chosen) c.scale(1.2,1.2);
      paint(c,'M-6 -4L6 0L-6 4L-3 0Z',chosen?ivory:gold,ink,1.5);
      break;
    }
    c.restore();
  }
  function threads(c,scene,pins,memories,selected) {
    const routes=new Map();
    const active=memories.find(m=>m.id===selected);
    // Adjacent entries in the register do not imply a journey. Site zero
    // is a real origin. Preserve direction when collapsing repeated trips.
    for(const m of active?[active,...memories]:memories) {
      if(m.from==null || m.from===m.site) continue;
      const a=scene.points[m.from], b=scene.points[m.site];
      if(!a || !b) continue;
      if(!overlaps(scene.area,box(Math.min(a.x,b.x)-85,Math.min(a.y,b.y)-85,
        Math.max(a.x,b.x)+85,Math.max(a.y,b.y)+85))) continue;
      const key=m.from+'>'+m.site;
      if(!routes.has(key)) routes.set(key,{a,b,chosen:m===active});
      if(routes.size>=(scene.small?5:9)) break;
    }
    if(!routes.size && !pins.length) return;
    c.save();
    clipThreads(c,scene,!routes.size && pins.length===1 && pins[0]);
    for(const r of [...routes.values()].reverse()) route(c,scene,r.a,r.b,r.chosen,!!active);
    for(const {x,y,p,chosen} of pins) {
      const stem=new Path2D();
      stem.moveTo(p.x,p.y);
      stem.lineTo(x,y);
      paint(c,stem,null,ink,chosen?3.9:2.9);
      paint(c,stem,null,chosen?ivory:gold,chosen?2:1.25);
    }
    c.restore();
  }
  function placeDate(c,scene,pin) {
    const year=pin.memory.year;
    if(!Number.isFinite(year)) return;
    const text=(scene.small?'Y':'Year ')+year;
    const half=Math.ceil(c.measureText(text).width/2)+9;
    const side=pin.x>=pin.p.x?1:-1, dx=side*(pin.r+half-4);
    for(const [u,v] of [[dx,0],[-dx,0],[0,-pin.r-10],[0,pin.r+10]]) {
      const x=pin.x+u, y=pin.y+v;
      const bounds=box(x-half-5,y-11,x+half+5,y+11);
      if(!free(scene,bounds,pin.bounds)) continue;
      scene.space.push(bounds);
      return {x,y,half,text,pin};
    }
  }
  function dateTag(c,{x,y,half,text,pin},hits) {
    const strip=new Path2D();
    strip.moveTo(x-half,y);
    strip.lineTo(x-half+4,y-9);
    strip.lineTo(x+half-4,y-9);
    strip.lineTo(x+half,y);
    strip.lineTo(x+half-4,y+9);
    strip.lineTo(x-half+4,y+9);
    strip.closePath();
    paint(c,strip,pin.chosen?green:'#fff0c8',ink,2.4);
    paint(c,strip,null,gold,1);
    c.fillStyle=pin.chosen?ivory:ink;
    c.fillText(text,x,y+.5);
    // Cover the narrow strip using the atlas's circular hit contract.
    const n=Math.ceil(half/8);
    for(let i=0;i<n;i++) hits.push({x:x-half+(2*i+1)*half/n,y,r:11,id:pin.id});
  }
  function draw(c,atlas,options={}) {
    const w=atlas.w, watch=w?.watch;
    if(!watch || !atlas.W || !atlas.H) return [];
    const home=w.people?.[watch.current]?.site??watch.site;
    const {expanded,selected=null}=options;
    const memories=expanded?watch.legacy?.memories||[]:[];
    const scene=layout(atlas), k=clamp(.83+atlas.scale*.17,.88,1.22);
    const pins=locate(scene,home,memories,expanded?selected:null,k);
    if(!pins.length && !memories.length) return [];
    const hits=pins.map(({x,y,r,id})=>({x,y,r,id})), dates=[];
    c.save();
    try {
      c.lineJoin=c.lineCap='round';
      c.setLineDash([]);
      c.lineDashOffset=0;
      c.globalAlpha=1;
      c.shadowColor='transparent';
      if(memories.length) {
        c.font='bold 12px Georgia, serif';
        c.textBaseline='middle';
        c.textAlign='center';
        for(const pin of pins) {
          if(!pin.memory) continue;
          const date=placeDate(c,scene,pin);
          if(date) dates.push(date);
          if(dates.length>=(scene.small?1:3)) break;
        }
      }
      threads(c,scene,pins,memories,selected);
      for(const date of dates) dateTag(c,date,hits);
      for(const pin of pins) {
        c.save();
        c.translate(pin.x,pin.y);
        c.scale(k,k);
        if(pin.memory) seal(c,pin,watch.legacy?.heirloom);
        else pennant(c,watch.legacy?.heirloom,pin.chosen);
        c.restore();
      }
    } finally { c.restore(); }
    return hits;
  }
  root.LineageMap={draw};
})(globalThis);

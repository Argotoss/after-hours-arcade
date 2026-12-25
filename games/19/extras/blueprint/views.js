(() => {
  'use strict';
  // A small perspective sketchbook. Measurements are in the same bays as the plan.
  const palettes = [
    ['#588f9b','#d0ded2','#ffdfa0','#d3c09d','#af8760','#775b4c','#433f35','#c64827'],
    ['#78998b','#ece6c0','#ffe2a5','#c6bd85','#98794b','#676041','#393b2e','#b43c19'],
    ['#987d83','#f2c796','#ffde99','#c39b77','#a17258','#694840','#443337','#9b3024'],
    ['#387a93','#b2d8d2','#ffe8b9','#d5c899','#967652','#675745','#303838','#be4524'],
    ['#525778','#d88d79','#ffbd69','#aa8166','#875847','#5c4344','#353340','#aa3726']
  ];
  const fx = n => Math.round(n*100)/100;
  const xy = p => p.map(fx).join(',');
  const it = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const path = (d,c,a=1,s='')=>`<path d="${d}" fill="${c}" opacity="${a}" ${s}/>`;
  const poly = (pts,c,a=1,s='')=>path('M'+pts.map(xy).join('L')+'Z',c,a,s);
  const stroke = (d,c,w=1,a=1,s='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" opacity="${a}" ${s}/>`;
  const line = (p,q,c,w=1,a=1,s='')=>stroke('M'+xy(p)+'L'+xy(q),c,w,a,s);
  const rect = (x,y,w,h,c,a=1,s='')=>`<rect x="${fx(x)}" y="${fx(y)}" width="${fx(Math.max(0,w))}" height="${fx(Math.max(0,h))}" fill="${c}" opacity="${a}" ${s}/>`;
  const oval = (x,y,w,h,c,a=1,s='')=>`<ellipse cx="${fx(x)}" cy="${fx(y)}" rx="${fx(w)}" ry="${fx(h)}" fill="${c}" opacity="${a}" ${s}/>`;
  const group = (x,y,scale,body,more='')=>`<g transform="translate(${fx(x)} ${fx(y)}) scale(${fx(scale)})" ${more}>${body}</g>`;
  const grad = (id,stops,x=0,y=1)=>`<linearGradient id="${id}" x2="${x}" y2="${y}">${stops.map((s,i)=>`<stop offset="${Array.isArray(s)?s[0]:i/(stops.length-1)}" stop-color="${Array.isArray(s)?s[1]:s}"/>`).join('')}</linearGradient>`;
  const arch = (x,y,r,h)=>`M${x-r},${y}V${y-h+r}a${r},${r} 0 0 1 ${2*r},0V${y}Z`;
  const bounds = ([x,y,a,b])=>[Math.min(x,a),Math.min(y,b),Math.max(x,a),Math.max(y,b)];
  const pi = Math.PI;
  const bronze = 'url(#bronze)', stone = 'url(#stone)', pale='#fff1c8', charcoal='#372e27';

  window.foldedView = function(p,high,index) {
    let seed = 169+index*187+(high?2017:0);
    const rnd = () => {seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    const [blue,mist,sun,sand,ochre,dusk,deep,red] = palettes[index];
    const defs = `<defs>
      ${grad('sky',[[0,blue],[.63,mist],[1,sun]])}
      ${grad('wall',[pale,sand,ochre],.2,1)}
      ${grad('stone',[pale,[.18,sun],[.5,sand],[.7,ochre],[.94,dusk],ochre],1,0)}
      ${grad('slab',[sand,[.2,sun],[.8,'#efd39d'],ochre])}
      ${grad('shade',[dusk,deep],.3,1)}
      ${grad('night',[deep,dusk,ochre],.75,.65)}
      ${grad('bronze',['#5b371c',[.13,'#98622a'],[.36,'#ffde85'],[.49,'#cc9239'],[.78,'#71431b'],[.91,'#b67d35'],'#e1ac58'],1,0)}
      ${grad('silk',['#782616',[.17,red],[.33,'#ed7541'],[.48,'#bc3a1f'],[.73,'#992c1b'],[.9,'#d94c27'],'#8b271b'],1,0)}
      ${grad('pool',['#467575','#82a79a','#ecd394'])}
      ${grad('cloud',[mist,pale])}
      <radialGradient id="aureole"><stop stop-color="#fffad5" stop-opacity=".98"/><stop offset=".32" stop-color="#ffd076" stop-opacity=".64"/><stop offset="1" stop-color="#ffc253" stop-opacity="0"/></radialGradient>
      <radialGradient id="edge"><stop offset=".56" stop-color="#483216" stop-opacity="0"/><stop offset="1" stop-color="#331c0f" stop-opacity=".25"/></radialGradient>
      <filter id="fibre" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" stitchTiles="stitch" result="noise"/>
        <feColorMatrix in="noise" type="saturate" values="0"/>
      </filter>
    </defs>`;
    // A field of irregular blocks with a thin light edge on each bed joint.
    function ashlar(x,y,w,h,maxWidth,rowHeight,base=sand) {
      let out=rect(x,y,w,h,base);
      for (let j=0;j<h/rowHeight;j++) {
        const yy = y+j*rowHeight, bh=Math.min(rowHeight,y+h-yy);
        let xx=x;
        while (xx < x+w-.05) {
          const bw = Math.min(maxWidth*(.52+.58*rnd())*(xx===x && j%2===1 ? .59 : 1),x+w-xx);
          out += rect(xx,yy,bw,bh,rnd()>.56?pale:dusk,.025+.082*rnd());
          out += line([xx,yy],[xx+bw,yy],dusk,.75,.32)+line([xx,yy+.85],[xx+bw,yy+.85],pale,.7,.54);
          out += line([xx,yy],[xx,yy+bh],dusk,.72,.24);
          if (bw>12 && bh>7 && rnd()>.62) out+=line([xx+bw-1,yy+1],[xx+bw-3,yy+3],dusk,.6,.35);
          xx+=bw;
        }
      }
      return out;
    }
    function cypress(x,y,h,w) {
      let out = line([x,y],[x,y-h*.7],deep,w*.23);
      const points=[[x,y-h]];
      for (const dir of [-1,1]) {
        for(let i=0;i<24;i++) {
          const t = (dir===-1?i:23-i)/23;
          const q = Math.pow(Math.sin(t*pi*.95),.68);
          points.push([x+w*dir*q*(.72+.29*rnd()),y-h+(h*.94)*t]);
        }
      }
      out += poly(points,'#344739');
      out += path(`M${x},${y-h}q-${w*1.35},${h*.71} 0,${h*.92}q-${w*.7},-${h*.29} 0,-${h*.92}Z`,'#9b9551',.58);
      return out;
    }
    function landscape(cx,ground,r) {
      let out=rect(cx-r-32,ground-280,r*2+64,302,'url(#sky)');
      const sx=cx+r*.45, sy=ground-143;
      out += oval(sx,sy,62,62,'url(#aureole)',.68);
      out += oval(sx,sy,index===4?15:19,index===4?15:19,'#fff2bf',.96);
      out += it(12,()=> {
        const x=cx-r+rnd()*r*2,y=ground-105-rnd()*100;
        return oval(x,y,10+rnd()*39,.2+rnd()*1.25,pale,.28);
      });
      for (let i=0;i<3;i++) {
        const points = [[cx-r-30,ground]];
        for (let j=-2;j<=20;j++) {
          points.push([cx-r+j*r/9,ground-66+14*i-14*Math.cos(j*.58+i*4)-rnd()*11]);
        }
        points.push([cx+r+30,ground]);
        out += poly(points,[blue,dusk,deep][i],[.27,.23,.26][i]);
      }
      out += rect(cx-r-20,ground-33,r*2+40,40,'url(#pool)');
      out += it(30,()=> {
        const x=cx-r+2*r*rnd(), y=ground-31+rnd()*21;
        return line([x,y],[x+2+rnd()*12,y],pale,.6,.55);
      });
      for (const sign of [-1,1]) {
        const tx=cx+sign*r*.78;
        out+=rect(tx-21,ground-63,42,45,sand)+rect(tx-23,ground-65,46,3,pale);
        out+=it(4,i=>path(arch(tx-16+i*10.4,ground-21,3.8,30),dusk));
        out+=cypress(tx-sign*5,ground-12,94+rnd()*38,7+rnd()*4);
        out+=cypress(tx-sign*21,ground-10,63+rnd()*11,6.8);
      }
      out += it(4,i=>{
        const x = cx-r*.41+i*9, y = ground-131+Math.sin(i*2)*4-i*5;
        return stroke(`M${x-4} ${y-2}q3 0 4 2q2-3 5-3`,deep,.9,.76);
      });
      out+=rect(cx-r-12,ground-18,2*r+24,18,sand)+rect(cx-r-12,ground-18,2*r+24,2.4,pale);
      out+=rect(cx-r-12,ground-13,2*r+24,2,dusk,.52);
      return out;
    }
    function standard(x,y,w,h) {
      return group(x,y,1,
        line([-w*.78,0],[w*.78,0],charcoal,3)+line([-w*.78,-1],[w*.78,-1],'#f4cb70',1.25)+
        oval(w*.85,0,3.1,3.1,bronze)+oval(-w*.85,0,3.1,3.1,bronze)+
        path(`M${-w/2} 0H${w/2}V${h}l${-w/2} ${-w*.31}l${-w/2} ${w*.31}Z`,'url(#silk)')+
        line([-w*.39,1],[-w*.39,h-w*.19],sun,.9,.86)+line([w*.39,1],[w*.39,h-w*.19],sun,.9,.86)+
        oval(0,h*.56,w*.23,w*.23,'none',1,`stroke="#fadd87" stroke-width="1.15"`)+
        poly([[0,h*.56-w*.34],[w*.12,h*.56],[0,h*.56+w*.34],[-w*.12,h*.56]],'#efca71')+
        line([0,h*.56-w*.6],[0,h*.56-w*.25],pale,1));
    }
    function plinth(w,y) {
      return rect(-w*.47,y-8,w*.94,8,stone)+oval(0,y,w*.47,5,stone)+
        oval(0,y-8,w*.47,5,'#ffdea4')+rect(-w*.41,y-12,w*.82,6,stone)+
        oval(0,y-11,w*.41,4,pale)+oval(0,y-11,w*.34,3,dusk,.65);
    }
    function tree() {
      let out=plinth(78,0)+path('M-28-15L-35-43H35L28-15Q0-8-28-15Z',stone)+
        oval(0,-42,37,8,stone)+oval(0,-44,37,7,pale)+oval(0,-44,30,5,'#604533');
      const clusters=[];
      function fork(x,y,a,l,depth) {
        const nx = x + Math.sin(a)*l, ny=y-Math.cos(a)*l;
        const w = 1+Math.pow(depth,1.7)*.38;
        out+=stroke(`M${x} ${y}Q${x+Math.sin(a+.34)*l*.56} ${y-Math.cos(a)*l*.44} ${nx} ${ny}`,charcoal,w,1,'stroke-linecap="round"');
        if (depth>2) out+=line([x-1,y],[nx-1,ny],ochre,w*.24,.85);
        if (!depth) {clusters.push([nx,ny]);return;}
        fork(nx,ny,a-.25-.55*rnd(),l*(.6+.15*rnd()),depth-1);
        fork(nx,ny,a+.24+.47*rnd(),l*(.59+.19*rnd()),depth-1);
      }
      fork(0,-44,-.13,32,5);
      clusters.forEach(([x,y])=>{
        out+=oval(x,y,12+rnd()*6,9+rnd()*5,'#3f5032');
        out+=it(17,j=>{
          const a=rnd()*pi*2, r=rnd()*16, nx=x+r*Math.sin(a), ny=y+r*.7*Math.cos(a);
          const shade=j%4===0?'#344934':ny<y-3?'#98a058':j%3===0?'#68763b':'#506030';
          return oval(nx,ny,2.8+rnd()*2.9,1.7+rnd(),shade,.95,`transform="rotate(${fx(a*57.3)} ${fx(nx)} ${fx(ny)})"`);
        });
        if (rnd()>.28) out+=oval(x+3,y+5,1.9,2.4,'#e49c51');
      });
      return out;
    }
    function landmark(x,y,k) {
      let art = oval(4,-2,49,10,deep,.24);
      if (p.motif==='well') {
        art+=plinth(101,1)+rect(-38,-51,76,37,stone)+oval(0,-16,38,7,stone);
        for (let i=-3;i<=3;i++) {
          const a=i/3.5*pi*.5;
          art+=line([38*Math.sin(a),-47],[38*Math.sin(a),-16+7*Math.cos(a)],dusk,.8,.68);
        }
        art+=oval(0,-44,41,9,bronze)+rect(-44,-54,88,10,stone)+oval(0,-46,44,9,stone);
        art+=oval(0,-54,44,10,pale)+oval(0,-54,37,7,'#405958')+
          oval(0,-53,33,5,'url(#pool)')+oval(0,-52,16,2.5,'none',.94,'stroke="#ffefb5" stroke-width="1"');
        art+=line([0,-199],[0,-83],dusk,1.1)+oval(0,-79,6,6,'none',1,'stroke="#784e2b" stroke-width="2"')+
          path('M-6-75H6L5-64H-5Z',bronze)+oval(0,-75,6,1.5,pale);
        art+='<g class="rain">'+it(28,()=> {
          const a=rnd()*44-22,b=-58-rnd()*114;
          return line([a,b],[a-1,b+3+6*rnd()],pale,.8,.63);
        })+'</g>';
      }
      if (p.motif==='fig') art+=tree();
      if (p.motif==='bell') {
        art+=plinth(72,-2)+rect(-7,-59,14,48,stone)+rect(-21,-63,42,8,stone)+oval(0,-63,21,4,pale);
        art+=line([0,-211],[0,-144],charcoal,2.2)+oval(0,-140,7,9,'none',1,'stroke="#96642d" stroke-width="3"');
        art+=oval(0,-77,6,9,bronze)+path('M-41-86Q-24-99-25-116Q-23-135 0-136Q23-135 25-116Q24-99 41-86Z',bronze)+
          oval(0,-85,41,7,'#60391b')+oval(0,-87,40,5,bronze)+oval(0,-83,37,4,'#52321b')+
          stroke('M-27-102Q0-95 27-102M-24-120Q0-113 24-120','#f4bd63',1.9,.85)+
          stroke('M-32-94Q0-87 32-94','#683e1e',2);
        art+=oval(-8,-114,2,2,pale);
      }
      if (p.motif==='orbit') {
        art+=plinth(90,0)+rect(-12,-54,24,44,stone)+rect(-17,-44,34,8,bronze)+
          rect(-13,-55,26,6,bronze)+oval(0,-55,13,4,'#f3d37e');
        art+=oval(0,-95,47,47,'none',1,'stroke="#704723" stroke-width="5"')+
          oval(0,-96,47,47,'none',1,'stroke="#ddb063" stroke-width="3"');
        art+=it(36,i=>{
          const a=pi*i/18;
          return line([47*Math.cos(a),-96+47*Math.sin(a)],[42*Math.cos(a),-96+42*Math.sin(a)],'#704723',1);
        });
        art+=line([-29,-153],[29,-39],charcoal,1.5)+oval(-29,-153,4,4,bronze)+oval(29,-39,4,4,bronze);
        art+=oval(0,-96,18,18,bronze)+oval(-5,-102,4,4,pale,.74);
        for (const angle of [29,-53,91]) {
          art+=oval(0,-96,54,16,'none',1,`transform="rotate(${angle} 0 -96)" stroke="#88542a" stroke-width="3.3"`);
          art+=oval(0,-97,54,16,'none',1,`transform="rotate(${angle} 0 -96)" stroke="#ecbd6c" stroke-width="1.5"`);
        }
        art+=oval(41,-72,6,6,'#428083')+oval(38,-74,1.6,1.6,pale);
      }
      if (p.motif==='light') {
        art+=plinth(96,0)+rect(-17,-45,34,35,stone)+rect(-32,-52,64,9,bronze)+oval(0,-51,33,6,'#d4a449');
        art+=oval(0,-95,81,81,'url(#aureole)',.97,'class="glimmer"');
        art+=path('M-20-54L-32-127H32L20-54Z','#f1ae49')+
          path('M-11-54L-15-127H15L11-54Z','#ffe092')+
          path('M0-57C-17-64 4-87-2-102Q20-66 0-57Z','#fffbed')+
          path('M-37-126Q-8-136 0-156Q8-136 37-126Z',bronze)+
          rect(-37,-130,74,7,bronze)+oval(0,-156,5.5,6.5,bronze);
        for (const sign of [-1,1]) {
          for (const a of [1,.47]) art+=line([sign*32*a,-126],[sign*20*a,-53],charcoal,2.6);
        }
        art+=line([-29,-109],[29,-109],charcoal,1.5)+line([-23,-68],[23,-68],charcoal,1.5);
      }
      return group(x,y,k,art);
    }

    const [hx,hy,hr,hb]=bounds(p.rooms[0]);
    const [gx,gy,gr,gb]=bounds(p.rooms[1]);
    const [tx,ty,tr,tb]=p.goal;
    const turn=!high && (p.face==='E'||p.face==='W');
    const width=turn?hb-hy:hr-hx, depth=turn?hr-hx:hb-hy;
    const start=p.face==='E'?gy-hy:p.face==='W'?hb-gb:p.face==='S'?hr-gr:gx-hx;
    const span=turn?gb-gy:gr-gx;
    const near=(high?544:862)/width, far=(high?362:318)/width;
    const foot=high?422:498, horizon=high?-352:214;
    const eye=(foot-horizon)/near, lens=depth*far/(near-far);
    const shift=high?0:((start+span/2)-width/2)*.32;
    const scale=z=>near*lens/(lens+z);
    const at=(x,z,h=0)=>[300+(x-width/2-shift)*scale(z),horizon+(eye-h)*scale(z)];
    const floor=([x,z])=>at(x,z);
    const bottom=at(0,depth)[1];
    const wallHeight=(bottom-(high?44:68))/far;
    const slab=(x,z,a,b,c,o=1)=>poly([[x,z],[a,z],[a,b],[x,b]].map(floor),c,o);
    function paving() {
      let out=slab(-1,-.04,width+1,depth+.07,'url(#slab)');
      for(let j=depth-1;j>=0;j--) {
        for(let i=0;i<width;i++) {
          const points=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(floor);
          out+=poly(points,(i+j)%2===0?pale:ochre,.06+rnd()*.14);
          out+=line(points[0],points[3],dusk,1,.43)+line(points[2],points[3],dusk,1,.44);
          out+=line(at(i,j+.99),at(i+1,j+.99),pale,.8,.71);
          if (j>0 && i>0) {
            const a=.048;
            out+=poly([[i-a,j],[i,j-a],[i+a,j],[i,j+a]].map(floor),dusk,.8);
          }
          out+=it(3,()=>{
            const a=i+rnd()*.88,b=j+rnd()*.92;
            return line(at(a,b),at(a+.025+rnd()*.07,b),dusk,.7,.27);
          });
        }
      }
      out+=poly([[0,depth],[width*.36,depth],[width*.78,0],[0,0]].map(floor),deep,high ? .19 : .25);
      out+=poly([[width,depth],[width*1.04,depth],[width+1,0],[width*.83,0]].map(floor),dusk,.17);
      for (let j=0;j<depth;j++) {
        const a=j+.1,b=j+.22;
        out+=poly([[0,a],[0,b],[width*.48,b-.23],[width*.49,a-.23]].map(floor),deep,.18);
      }
      for (const i of [.085,width-.085]) out+=line(at(i,0),at(i,depth),'#7a5230',1.8,.65);
      out+=line(at(0,depth-.08),at(width,depth-.08),'#7a5230',1.8,.65);
      if (!high) {
        const x=start+span/2;
        out+=poly([[x-.45,depth],[x+.42,depth],[x+.64,0],[x-.16,0]].map(floor),pale,.23);
        for (const sign of [-1,1]) {
          out+=line(at(width/2+sign*.25,0),at(width/2+sign*.25,depth),'#885a28',1.3,.55);
          out+=line(at(width/2+sign*.26,0),at(width/2+sign*.26,depth),pale,1.3,.78);
        }
        const mid=at(width/2,.7), r=scale(.7)*.18;
        out+=oval(mid[0],mid[1],r,r*.28,'none',1,'stroke="#92612e" stroke-width="1.7"');
        out+=oval(mid[0],mid[1],r*.72,r*.2,'none',1,'stroke="#92612e" stroke-width="1"');
        out+=poly([[width/2,.9],[width/2+.065,.7],[width/2,.5],[width/2-.065,.7]].map(floor),'#885d2f',.8);
        out+=poly([[0,0],[width,0],[width,.41],[0,.85]].map(floor),deep,.17);
      }
      return out;
    }
    function column(x,y,w,h,shadow=false) {
      // The shaft, base and capital are drawn separately so the column can shorten in perspective.
      const d=Math.min(w*.38,h*.125);
      let out=rect(x-w*.39,y-h+d,w*.78,h-d*2,shadow?'url(#night)':stone);
      out+=it(4,i=>line([x-w*.25+w*i*.16,y-h+d],[x-w*.25+w*i*.16,y-d],i%2?pale:dusk,.72,.44));
      out+=rect(x-w*.49,y-h,w*.98,d*.44,shadow?dusk:stone);
      out+=rect(x-w*.57,y-h-d*.1,w*1.14,d*.31,shadow?dusk:pale);
      out+=poly([[x-w*.47,y-h+d*.43],[x+w*.47,y-h+d*.43],[x+w*.36,y-h+d*1.1],[x-w*.36,y-h+d*1.1]],shadow?deep:stone);
      out+=rect(x-w*.43,y-h+d*1.1,w*.86,d*.16,bronze);
      out+=rect(x-w*.46,y-d*1.36,w*.92,d*.22,bronze);
      out+=rect(x-w*.48,y-d*1.14,w*.96,d*.42,shadow?deep:stone);
      out+=rect(x-w*.59,y-d*.72,w*1.18,d*.72,shadow?'url(#shade)':stone);
      out+=rect(x-w*.59,y-d*.72,w*1.18,d*.12,shadow?ochre:pale);
      return out;
    }
    function archRing(cx,sy,r,t,n=19) {
      let out='';
      const polar=(a,l)=>[cx+Math.cos(a)*l,sy+Math.sin(a)*l];
      for (let i=0;i<n;i++) {
        const a=pi+i*pi/n, b=pi+(i+1)*pi/n;
        const key=i===(n-1)/2;
        const r1=r-(key?2:0), r2=r+t+(key?t*.35:0);
        out+=poly([polar(a,r1),polar(a,r2),polar(b,r2),polar(b,r1)],key?sun:[sand,sun,'#e7c89a',sand][i%4],1,`stroke="${ochre}" stroke-width=".7"`);
        out+=line(polar(a,r1),polar(a,r2),pale,1,.76);
      }
      const rim=rr=>`M${cx-rr} ${sy}a${rr} ${rr} 0 0 1 ${rr*2} 0`;
      return out+stroke(rim(r+t+1),dusk,1.8,.65)+stroke(rim(r+t+3),pale,1.7)+
        stroke(rim(r),dusk,2.4,.74)+stroke(rim(r-2),pale,1.2,.95);
    }
    // Each arcade keeps an echo of the room beyond its gate.
    function recess(cx,cy,w,h) {
      if (w<5 || h<15) return '';
      if (p.motif==='fig') {
        const rowH=Math.min(h*.21,w*.48), n=Math.max(3,Math.floor(w/4));
        const backs=['#b35831','#b6985b','#79774b','#dfba83','#843c22','#966e43'];
        return it(3,j=>{
          const y=cy-rowH*j;
          return rect(cx-w/2,y-rowH,w,rowH,deep,.87)+it(n,k=>{
            const x=cx-w/2+k*w/n, hh=(.52+rnd()*.4)*rowH;
            return rect(x,y-hh,w/n*.79,hh,backs[Math.floor(rnd()*backs.length)])+
              rect(x,y-hh*.76,w/n*.79,.85,pale,.82);
          })+rect(cx-w*.55,y,w*1.1,1.7,ochre);
        });
      }
      if (p.motif==='bell') {
        return group(cx,cy-h*.3,Math.min(w/24,h/52),
          line([0,-31],[0,-12],charcoal,1.2)+oval(0,1.5,2.1,2.1,bronze)+
          path('M-8 0Q-5-3-5-8C-5-16 5-16 5-8Q5-3 8 0Z',bronze)+
          line([-8,0],[8,0],sun,1.4));
      }
      if (p.motif==='light') {
        return group(cx,cy-h*.24,Math.min(w/22,h/45),
          line([0,-32],[0,-10],charcoal,1.1)+oval(0,0,20,20,'url(#aureole)',.78,'class="glimmer"')+
          path('M-6-7H6L4 6H-4Z','#ffd382')+rect(-6,-9,12,2,bronze)+rect(-5,5,10,2,bronze)+
          oval(0,0,2,4,pale));
      }
      if (p.motif==='orbit') {
        const r=Math.min(w*.3,h*.17), y=cy-h*.28;
        return oval(cx,y,r,r,'none',1,'stroke="#e0b15f" stroke-width="1"')+
          oval(cx,y,r*.25,r*.25,bronze)+
          it(12,j=>line([cx+r*.78*Math.cos(j*pi/6),y+r*.78*Math.sin(j*pi/6)],
            [cx+r*1.3*Math.cos(j*pi/6),y+r*1.3*Math.sin(j*pi/6)],sun,1,.77));
      }
      return '';
    }
    function walls() {
      const [x,y]=at(0,depth), w=width*far, h=wallHeight*far;
      let out=ashlar(x-2,y-h,w+4,h,high?42:52,high?13:18,'url(#wall)');
      out+=rect(x-3,y-17,w+6,17,ochre)+rect(x-3,y-18,w+6,3,pale)+rect(x-3,y-10,w+6,3,dusk,.44);
      out+=rect(x-4,y-h-3,w+8,12,ochre)+rect(x-4,y-h-6,w+8,6,sun)+rect(x-4,y-h+2,w+8,2,dusk);
      out+=rect(x-4,y-h+9,w+8,3,pale)+rect(x-3,y-h+14,w+6,1.2,'#b67c39');
      out+=poly([[x-2,y-h],[x+36,y-h],[x+146,y],[x-2,y]],dusk,.25);
      if (high) {
        const count=width;
        for (let i=0;i<count;i++) {
          const cx=x+(i+.5)*w/count, r=w/count*.33;
          const height=h*.75, sy=y-height+r;
          out+=path(arch(cx,y,r,height),'url(#night)');
          out+=path(arch(cx+2,y-2,r*.76,height*.89),deep,.66);
          out+=rect(cx-r*.6,y-height*.3,r*1.2,height*.3,ochre,.58);
          out+=recess(cx,y-height*.32,r*1.3,height*.62);
          out+=archRing(cx,sy,r,5,11);
          out+=column(cx-r-2,y,7,y-sy)+column(cx+r+2,y,7,y-sy);
        }
        out+=standard(x+w*.2,y-h+8,14,h*.68);
        out+=standard(x+w*.8,y-h+8,14,h*.68);
      } else {
        const cx = at(start+span/2,depth)[0], r=(span*far)/2-12;
        const height=Math.min(h-50, 191), sy=y-height+r, t=15;
        const shadeSide = cx<x+w/2 ? 1 : -1;
        const sideCenter=shadeSide===1?(cx+r+x+w)/2:(cx-r+x)/2;
        const extra=Math.abs(sideCenter-cx)-r;
        if (extra>28) {
          const nr= Math.min(20,extra*.44);
          out+=path(arch(sideCenter,y-34,nr,109),'url(#shade)');
          out+=path(arch(sideCenter+2,y-35,nr*.7,100),ochre,.74);
          out+=rect(sideCenter-nr-4,y-35,nr*2+8,4,pale);
          out+=rect(sideCenter-nr-2,y-32,nr*2+4,3,dusk);
          out+=oval(sideCenter,y-60,6,6,'url(#aureole)');
          out+=oval(sideCenter,y-57,2,4.5,pale);
          out+=rect(sideCenter-3,y-53,6,17,bronze);
          out+=oval(sideCenter,y-169,12,12,bronze);
          out+=oval(sideCenter,y-169,8,8,ochre);
          out+=poly([[sideCenter,y-177],[sideCenter+3,y-169],[sideCenter,y-161],[sideCenter-3,y-169]],pale);
        }
        const opening=arch(cx,y,r,height);
        out+=`<defs><clipPath id="portal"><path d="${opening}"/></clipPath></defs><g clip-path="url(#portal)">`;
        out+=landscape(cx,y-10,r);
        out+=rect(cx-r,y-11,r*2,13,'url(#slab)');
        out+=poly([[cx-r,y-21],[cx-r+13,y-21],[cx-r+57,y],[cx-r,y]],dusk,.45);
        out+=landmark(cx,y-18,Math.min(1.05,r/64));
        out+=stroke(opening,dusk,15,.37);
        out+=`</g>`;
        out+=archRing(cx,sy,r,t);
        for(const sign of [-1,1]) {
          out+=column(cx+sign*(r+7.5),y+1,19,y-sy+4);
        }
        out+=rect(cx-r+3,y-5,2*r-6,5,ochre)+rect(cx-r+3,y-6,2*r-6,1.4,pale);
        out+=rect(cx-r-4,y,2*r+8,3.8,dusk,.75)+rect(cx-r-4,y,2*r+8,1.1,sun);
        const extraX = x+(shadeSide===1?w-16:16);
        out+=standard(extraX,y-h+12,21,h*.57);
      }
      return out;
    }
    function side(side) {
      const i=side===-1?0:width, inwards=-side;
      const map=(z,h,s=0)=>at(i+inwards*s,z,h);
      const quad=(nearZ,farZ,low,top,color,opacity=1,relief=0)=>poly([map(nearZ,low,relief),map(farZ,low,relief),map(farZ,top,relief),map(nearZ,top,relief)],color,opacity);
      const left = side===-1;
      const color=left?'url(#night)':'url(#wall)';
      const ht=wallHeight;
      let out=quad(0,depth,0,ht,color);
      const count = depth;
      const stride=depth/count;
      const spring=ht*.43;
      function portal(z,half,sp,top,offset=0) {
        const pts=[map(z-half,0,offset),map(z-half,sp,offset)];
        for (let k=0;k<=18;k++) {
          const a=k/18*pi;
          pts.push(map(z-Math.cos(a)*half,sp+Math.sin(a)*(top-sp),offset));
        }
        pts.push(map(z+half,0,offset));
        return pts;
      }
      for (let j=0;j<=11;j++) {
        out+=line(map(0,j*ht/11),map(depth,j*ht/11),left?sand:dusk,.68,.37);
        for(let d=(j%2===0 ? .12 : .49);d<depth;d+=.75) {
          out+=line(map(d,j*ht/11),map(d,(j+1)*ht/11),left?sand:dusk,.7,.28);
        }
      }
      out+=quad(0,depth,0,.1*ht,left?deep:ochre);
      out+=quad(0,depth,.085*ht,.1*ht,left?ochre:sun);
      for(let j=count-1;j>=0;j--) {
        const z=(j+.5)*stride, half=.35*stride;
        const top=ht*.79;
        out+=poly(portal(z,half+.071,spring,top+.085),left?ochre:dusk,.72);
        out+=poly(portal(z,half+.06,spring,top+.068),left?dusk:sun,.97);
        out+=poly(portal(z,half,spring,top),left?deep:'url(#shade)');
        const dark=left||j%2===1;
        out+=poly(portal(z+.032,half*.74,spring,top-.11),dark?'url(#night)':'url(#cloud)',.97);
        out+=quad(z-half*.66,z+half*.76,0,ht*.27,dark?deep:ochre);
        out+=quad(z-half*.66,z+half*.76,ht*.26,ht*.28,dark?dusk:pale);
        if (!dark) {
          out+=quad(z-half*.62,z+half*.73,ht*.28,ht*.35,'#9b955a');
          out+=quad(z-.022,z+.022,ht*.28,ht*.65,dusk);
        }
        const [nx,ny]=map(z,ht*.29);
        const nw=Math.abs(map(z-half*.6,0)[0]-map(z+half*.6,0)[0]);
        out+=recess(nx,ny,nw,scale(z)*ht*.42);
        const a=j*stride;
        out+=quad(a-.041,a+.056,0,ht*.88,left?dusk:sand,1,.028);
        out+=quad(a-.01,a+.02,0,ht*.88,left?ochre:pale,.6,.035);
        out+=quad(a-.071,a+.089,ht*.83,ht*.88,left?ochre:pale,1,.036);
        out+=quad(a-.071,a+.089,.02*ht,.08*ht,left?dusk:ochre,1,.029);
        const [cx,cy]=map(z-half,0,.035);
        out+=column(cx,cy,Math.min(33,scale(z-half)*.113),scale(z-half)*spring,left);
      }
      for(const [a,b,col] of [[.85,.89,left?dusk:ochre],[.89,.9,left?ochre:pale],[.91,.94,left?deep:dusk],[.94,.97,left?ochre:sun],[.97,1.01,left?dusk:ochre],[1.01,1.034,sun]]) {
        out+=quad(0,depth,ht*a,ht*b,col);
      }
      if (!high) {
        const [bx,by]=map(depth*.5,ht*.92,.096);
        const w=Math.min(36,scale(depth*.5)*.24);
        out+=standard(bx,by,w,ht*scale(depth*.5)*.52);
      }
      return out;
    }

    function pavilion() {
      const x=tx-hx, a=tr-hx, z=hb-tb, b=hb-ty;
      const midX=(x+a)/2, midZ=(b+z)/2;
      const [cx,cy]=at(midX,midZ);
      const size=Math.min(.99,scale(midZ)*(a-x)/185);
      let out=slab(x,z,a,b,'#f8dfac');
      out+=slab(x+.055,z+.055,a-.055,b-.055,'#97683b');
      out+=slab(x+.08,z+.08,a-.08,b-.08,sun);
      out+=slab(x+.16,z+.16,a-.16,b-.16,p.motif==='light'||p.motif==='well'?'url(#pool)':'url(#slab)');
      for(let j=z+1;j<b;j++) out+=line(at(x+.16,j),at(a-.16,j),dusk,1,.48);
      for(let i=x+1;i<a;i++) out+=line(at(i,z+.16),at(i,b-.16),dusk,1,.48);
      out+=oval(cx,cy,scale(midZ)*.65,scale(midZ)*.31,stone)+oval(cx,cy-4,scale(midZ)*.65,scale(midZ)*.31,pale);
      out+=oval(cx,cy-4,scale(midZ)*.56,scale(midZ)*.254,'none',1,'stroke="#a67637" stroke-width="1.5"');
      const piece=(pt,end,h=.16)=>{
        const [i,j]=pt, [k,l]=end;
        return poly([at(i,j),at(k,l),at(k,l,h),at(i,j,h)],ochre)+
          line(at(i,j,h),at(k,l,h),pale,5)+line(at(i,j,h+.016),at(k,l,h+.016),sun,2);
      };
      const rail=(pt,end,door)=>{
        if (!door) return piece(pt,end);
        const mid=t=>[pt[0]+t*(end[0]-pt[0]),pt[1]+t*(end[1]-pt[1])];
        const from=mid(.32), to=mid(.68);
        return piece(pt,from)+piece(to,end)+line(at(...from),at(...to),red,8)+
          poly([at(...from),at(...to),at(...to,.42),at(...from,.42)],'url(#silk)')+
          line(at(...from,.42),at(...to,.42),sun,2.4)+
          oval(...at(...mid(.5),.18),3.2,3.2,'#ffde87');
      };
      out+=rail([x,b],[a,b],p.toDoor==='N')+rail([x,b],[x,z],p.toDoor==='W')+rail([a,b],[a,z],p.toDoor==='E');
      const postH=1.2;
      function post(i,j) {
        const [px,py]=at(i,j);
        const s=scale(j);
        return column(px,py,s*.145,s*postH)+
          oval(px,py-s*postH-3,s*.1,s*.041,sun)+oval(px,py-s*postH-7,4.7,5.1,bronze);
      }
      out+=post(x,b)+post(a,b);
      const highLine=postH+.018;
      out+=line(at(x,b,highLine),at(a,b,highLine),dusk,6)+line(at(x,b,highLine+.03),at(a,b,highLine+.03),sun,4);
      out+=landmark(cx,cy-5,size);
      if (p.motif==='bell'||p.motif==='well') {
        const anchor=cy-5-size*(p.motif==='well'?199:211);
        const [lx,ly]=at(x,b,postH),[rx,ry]=at(a,b,postH);
        out+=stroke(`M${lx} ${ly}L${cx} ${anchor}L${rx} ${ry}`,charcoal,1.3);
        out+=oval(cx,anchor,3.8,4,bronze);
      }
      out+=rail([x,z],[a,z],p.toDoor==='S');
      for (const i of [x,a]) {
        out+=line(at(i,b,highLine),at(i,z,highLine),dusk,6);
        out+=line(at(i,b,highLine+.03),at(i,z,highLine+.03),sun,4);
        out+=post(i,z);
      }
      const bannerX=x+.19, bannerZ=z+.03;
      const [bx,by]=at(bannerX,bannerZ,postH*.83);
      out+=standard(bx,by,scale(z)*.132,scale(z)*.57);
      return out;
    }
    function balconyRail() {
      let out=poly([[0,430],[600,430],[600,464],[0,464]],'url(#night)');
      out+=rect(0,423,600,10,ochre)+rect(0,422,600,2.3,pale)+rect(0,434,600,4,'#7f5a30');
      for (let i=0;i<10;i++) out+=column(15+i*63,495,22,58,true);
      for(const x of [18,582]) {
        out+=rect(x-25,360,50,73,'url(#stone)');
        out+=rect(x-28,358,56,8,bronze);
        out+=rect(x-24,351,48,8,stone);
        out+=oval(x,346,15,16,bronze);
      }
      out+=rect(0,414,600,9,'url(#shade)')+rect(0,413,600,2.5,sun);
      return out;
    }
    function frame() {
      let out='';
      for(const s of [-1,1]) {
        const x=s===-1?0:600;
        out+=`<g transform="translate(${x} 0) scale(${-s} 1)">`;
        out+=rect(-2,-4,29,468,'url(#night)');
        out+=rect(26,-2,7,468,s===1?ochre:dusk);
        out+=rect(32,-2,1.8,468,s===1?sun:ochre);
        out+=it(8,i=>line([0,i*55+18],[27,i*55+18],charcoal,1,.43));
        out+=rect(0,64,43,9,'url(#shade)')+rect(0,72,40,2.5,bronze);
        out+=rect(0,77,38,7,'url(#night)');
        out+=rect(0,395,39,7,'url(#night)')+rect(0,402,46,5,bronze)+rect(0,407,46,66,'url(#shade)');
        out+=path('M0 0H142Q53 31 30 134H0Z','url(#night)');
        out+=stroke('M34 121Q61 32 149 0',ochre,3);
        out+=stroke('M32 92Q64 18 115-1',charcoal,1.5,.75);
        out+='</g>';
      }
      return out;
    }
    // Light falls through the open roof. Only these small flecks move in the picture.
    function air() {
      let out=poly([[115,0],[210,0],[556,431],[343,438]],pale,.065);
      out+=poly([[209,0],[218,0],[558,427],[547,427]],pale,.047);
      out+=`<g class="motes">${it(48,()=>{
        const x=44+rnd()*505,y=32+rnd()*388;
        return oval(x,y,.38+rnd()*.82,.38+rnd()*.76,pale,.28+rnd()*.51);
      })}</g>`;
      return out;
    }
    let body=rect(0,0,600,464,'url(#sky)');
    const skyline=at(0,depth,wallHeight)[1];
    body+=it(22,i=> {
      const x=i*31-20,h=5+rnd()*26;
      return rect(x,skyline-h+3,33,h+19,index===4?dusk:sand,.42)+rect(x,skyline-h+3,33,2,sun,.62);
    });
    for (const x of [136,154,458,470]) body+=cypress(x,skyline+10,29+rnd()*46,4+rnd()*5);
    body+=it(5,i=>stroke(`M${258+i*12} ${22+Math.sin(i)*6}q4-1 6 3q2-4 6-4`,deep,1,.72));
    body+=paving()+walls()+side(-1)+side(1);
    if (high) body+=pavilion()+balconyRail();
    else body+=frame();
    body+=air()+rect(0,0,600,464,'url(#edge)',.7);
    body+=rect(0,0,600,464,'#917959',.17,'filter="url(#fibre)" style="mix-blend-mode:multiply"');
    return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 600 464" preserveAspectRatio="xMidYMid slice">${defs}${body}</svg>`;
  };
})();

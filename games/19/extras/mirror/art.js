/* Hand-drawn scenery and a shared projection for the two halves of the glass. */
const SilverArt = (() => {
  'use strict';
  const svg = (tag, attrs, body = '') => '<' + tag + ' ' + attrs + '>' + body + '</' + tag + '>';
  const group = (body, attrs = '') => svg('g', attrs, body);
  const at = (x, y, body, attrs = '') => group(body, 'transform="translate(' + x + ' ' + y + ')" ' + attrs);
  const path = (d, fill, extra = '') => '<path d="' + d + '" fill="' + fill + '" ' + extra + '/>';
  const line = (d, color, width = 1, opacity = 1, more = '') =>
    path(d, 'none', 'stroke="' + color + '" stroke-width="' + width + '" opacity="' + opacity + '" ' + more);
  const rect = (x,y,w,h,fill,opacity = 1) =>
    '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" opacity="'+opacity+'"/>';
  const orb = (x,y,rx,ry,fill,extra = '') =>
    '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" '+extra+'/>';
  const disc = (x,y,r,fill,extra = '') => orb(x,y,r,r,fill,extra);
  const ring = (x,y,r,color,w=1,o=1) => disc(x,y,r,'none','stroke="'+color+'" stroke-width="'+w+'" opacity="'+o+'"');
  const paint = id => 'url(#' + id + ')';
  const times = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const gradient = (id, colors, direction='v') => {
    const tag = direction === 'r' ? 'radialGradient' : 'linearGradient';
    const or = direction === 'v' ? ' x2="0" y2="100%"' : direction === 'd' ? ' x2="100%" y2="100%"' : '';
    return svg(tag,'id="'+id+'"'+or,colors.map((val,i) => {
      const [color, opacity = 1] = val.split('/');
      return '<stop offset="'+(100*i/(colors.length-1))+'%" stop-color="'+color+'" stop-opacity="'+opacity+'"/>';
    }).join(''));
  };
  function random(seed) {
    return () => {
      seed = Math.imul(1664525, seed) + 1013904223 >>> 0;
      return seed / 4294967296;
    };
  }
  const ivory = '#fff5ce';
  const silver = '#fafff7';
  const starShape = 'M0-22Q2-3 17 0Q2 3 0 22Q-2 3-17 0Q-2-3 0-22Z';

  function pine(x,y,height,fill) {
    return group(path('M-1 0V-12Q-12-19-8-45L-9-41Q-5-81 0-100Q4-85 5-66L6-70Q13-20 1-12V0Z',fill),
      'transform="translate('+x+' '+y+') scale('+height/100+')"');
  }

  function arcade(x,y,count,w,h,fill,trim,drop=440) {
    let arches = 'M0 0h'+(count*w)+'v'+drop;
    for(let i=count-1;i>=0;i--) {
      const j=i*w, a=w*.13, b=w*.87;
      arches+='H'+(j+b)+'V'+h+' C'+(j+b)+' '+(h-w*.53)+' '+(j+a)+' '+(h-w*.53)+' '+(j+a)+' '+h+'V'+drop;
    }
    return at(x,y,path(arches+'Z',fill)+rect(-3,-6,w*count+6,7,trim)+rect(0,4,w*count,3,trim,.45)
      +times(count+1,i=>rect(w*i-w*.15,h,w*.3,5,trim)+rect(w*i-w*.065,h+5,w*.13,drop-h-5,fill)));
  }
  function tower(x,y,w,h,fill,shadow,light,cap = true) {
    const roof = cap ? path('M-3 0 Q0 -'+(w*.46)+' '+(w*.5)+' -'+(w*.74)+' Q'+w+' -'+(w*.46)+' '+(w+3)+' 0Z',fill)
      +rect(w/2-1,-w,2,w*.5,fill)+disc(w/2,-w*.82,3,light) : '';
    return at(x,y,roof+rect(0,0,w,h,fill)+rect(0,0,w*.33,h,shadow,.62)+rect(-6,0,w+12,6,light)+rect(-3,6,w+6,5,shadow,.6)
      +rect(w*.68,12,w*.05,h-12,light,.4)
      +times(3,i=>path('M'+(w*(.14+i*.28))+' '+(w*.86)+'v-'+(w*.5)+'q'+(w*.08)+' -'+(w*.24)+' '+(w*.16)+' 0v'+(w*.5)+'Z',shadow)));
  }

  function skyHalf(side) {
    const rnd = random(1024+side);
    const night = !!side;
    const sun = night ? '#eafff2':'#fff7cd';
    const mist = night ? '#bce7d6':'#fff0c2';
    const palette = night ?
      ['#559c9c','#397c85','#27616d','#214f5c','#123c48','#0c2a38','#193847'] :
      ['#ebaf7c','#dc9168','#bd6e52','#9d5544','#733d35','#482834','#5a3340'];
    let out = rect(0,0,800,940,paint('air'+side)) + disc(563,230,390,paint('glow'+side));
    if(night) {
      out+=times(124, i=>{
        const x=Math.floor(rnd()*799), y=Math.floor(rnd()*421);
        return (i%15===0 ? at(x,y,group(path(starShape,sun),'transform="scale(.34)"')) : disc(x,y,.5+rnd()*1.35,sun))
          .replace('/>', ' opacity="'+(.25+.7*rnd())+'"/>');
      });
    }
    const cx=621, cy=218;
    out+='<g class="orbit">';
    out+=ring(cx,cy,134,sun,1,.43)+ring(cx,cy,142,sun,.75,.44)
      +ring(cx,cy,171,sun,.7,.25)+disc(cx,cy-142,3,sun)+disc(cx-142,cy,3,sun);
    out+=night ?
      disc(cx,cy,88,'#26606b','opacity=".28"')+
      at(cx,cy,path('M-36 -80A88 88 0 1 1-76 44A79 79 0 0 0-36 -80Z',sun)
        +ring(0,0,88,sun,1.5,.4)+at(-33,-21,group(path(starShape,sun),'transform="scale(.83)"'))+disc(-2,-42,3,sun)) :
      disc(cx,cy,91,sun)+ring(cx,cy,98,sun,1.2,.9);
    out+='</g>';
    out+=times(19, i=>{
      const x=Math.floor(rnd()*743),y=Math.floor(136+rnd()*311);
      return at(x,y,group(path('M-173 1 Q-151-4-82-4Q-64-10-13-10Q-12-12 11-14Q31-13 42-9Q76-9 79-6Q91-6 101-3L200 0L42 2L-32 1Z', mist)
        +path('M-212 7L-42 5L-1 6L-126 8Z', mist),
        'opacity="'+(.08+rnd()*(night ? .17 : .38))+'" transform="scale('+(.23+rnd())+' '+(.15+rnd()*.82)+')"'));
    });
    for(let k=0;k<4;k++) {
      let d='M-10 960';
      const count=82;
      let y=0;
      for(let j=0;j<=count;j++) {
        const x=j*10;
        y=.86*y+(rnd()-.5)*34;
        const yy=342+k*92+(night?18:0)+48*Math.cos(x/87+k*2)+47*Math.cos(x/55+k*4)+y;
        d+='L'+x+' '+Math.round(yy);
      }
      out+=path(d+'V960Z',palette[k],'opacity="'+(.44+k*.12)+'"');
      if(k===0) {
        out+=group(arcade(64,375,10,57,38,palette[1],palette[0])
          +tower(204,239,43,173,palette[1],palette[2],palette[0],false)+tower(251,286,29,116,palette[1],palette[2],palette[0])
          +tower(694,322,32,175,palette[1],palette[2],palette[0])
          +times(12,()=>pine(480+rnd()*181,379,20+rnd()*45,palette[1])),'opacity=".62"');
      }
    }
    out+=group(arcade(-17,406,5,79,51,palette[3],palette[2])
      +tower(91,267,59,318,palette[3],palette[4],palette[2])
      +tower(40,317,62,132,palette[3],palette[4],palette[2],false)
      +pine(164,403,99,palette[3])+pine(191,403,59,palette[3])+pine(24,404,146,palette[4]),'opacity=".82"');
    out+=group(arcade(572,548,4,71,55,palette[3],palette[2])
      +tower(709,400,61,195,palette[3],palette[4],palette[2],false)
      +pine(692,546,110,palette[3])+pine(673,546,90,palette[3]),'opacity=".72"');
    out+=rect(0,310,800,580,paint('mist'+side));
    out+=times(8,i=>{
      const x=275+i*22, y=227+Math.sin(i*.65)*23+rnd()*16;
      return at(x,y,group(path('M-13 -6Q-3 -5 0 1Q3 -3 13-4Q3 0 0 5Q-4 -1-13-6Z',palette[4]),
        'transform="scale('+(.33+rnd()*.57)+') rotate('+Math.round(-25+rnd()*52)+')" opacity=".85"'));
    });
    // The highest parapets disappear into the foreground mist.
    out+=at(0,0,pine(50,728,292,palette[5])+pine(91,729,201,palette[4])+pine(117,729,155,palette[4])
      +path('M0 680L47 678 92 710 118 708 136 716 195 720 200 767 265 793 286 832 420 922V949H0Z',palette[5]));
    out+=times(36,i=>disc(rnd()*800,310+rnd()*509,rnd()*1.7+.3,sun,'opacity="'+(.15+rnd()*.45)+'"'));
    return group(out,night?'transform="translate(1600 0) scale(-1 1)" clip-path="url(#half)"':'clip-path="url(#half)"');
  }
  function sky() {
    const defs = '<clipPath id="half">'+rect(0,0,800,940,'white')+'</clipPath>'
      +gradient('air0',['#e8ad73','#ffde9d','#ffdda3','#cf8167','#7f4645'])
      +gradient('air1',['#092333','#134553','#438584','#5ea19c','#25515f'])
      +gradient('glow0',['#fffbd9','#fff1be/.35','#ffebbb/0'],'r')
      +gradient('glow1',['#c7ffeb/.34','#b1fff2/.1','#86e5e2/0'],'r')
      +gradient('mist0',['#ffdfaa/0','#f4bd87/.48','#efa476/.09'])
      +gradient('mist1',['#70c6bd/0','#81e0d1/.44','#58bab1/.03']);
    return '<defs>'+defs+'</defs>'+skyHalf(0)+skyHalf(1);
  }
  const stone = [
    {top:'#ffedbd',trim:'#ffe1a2',dark:'#884637',light:'#efb679',edge:'#ba7351',joint:'#b9865c',ink:'#8f5a37',
      flag:'#a01828',fold:'#6b1623',base:'#693536',side:'#a3563c',shade:'#572e2a',line:'#d0a268',glow:'#fff7db'},
    {top:'#d3f3e5',trim:'#b1dbce',dark:'#184552',light:'#72b4b1',edge:'#398689',joint:'#6a9e97',ink:'#2b7278',
      flag:'#03616c',fold:'#003d52',base:'#123444',side:'#225361',shade:'#102b39',line:'#79bdb8',glow:'#f1fff0'}
  ];
  function definitions() {
    return stone.map((s,k) =>
      gradient('stone'+k,[s.light,s.edge,s.dark,s.base])+
      gradient('side'+k,[s.edge,s.side,s.dark,s.shade])+
      gradient('paving'+k,[s.glow,s.top,s.trim],'d')+
      gradient('inset'+k,[s.shade,s.dark,s.edge])+
      gradient('cloth'+k,[s.fold,s.flag,s.fold,s.flag,s.fold],'h')
    ).join('')
      +gradient('aura',['#ffffcd/.95','#ffdb66/.48','#ffc54d/0'],'r')
      +gradient('veil',['#f2ffff/.8','#c0ffff/.25','#8bf9f9/0'],'r')
      +gradient('doorLight',['#ffed91','#fff9d8','#fffefc'])
      +gradient('cloak',['#740e20','#b41428','#ed3d31','#b31324'],'h')
      +gradient('hem',['#ff4841','#b41625','#721024'])
      +gradient('hood',['#ff6350','#da1524','#8d1124'],'d');
  }
  // The paths meet at identical logical coordinates across the vertical axis.
  function point(x,y) { return [360+96*(x-2)-36*(y-2), 320+20*(x-2)+52*(y-2)]; }
  function position(side,x,y) {
    const [u,v]=point(x,y);
    return [side?1400-u:u,v];
  }
  const mirrored = (side,body) => side ? group(body,'transform="translate(1400 0) scale(-1 1)"'):body;
  const tile = 'M-30-36L66-16 30 36-66 16Z';
  const floorMatrix = 'transform="matrix(.96 .20 -.36 .52 0 0)"';
  function pennant(k) {
    const a=stone[k];
    return path('M-3 0H43V103L20 136-3 103Z',a.shade,'opacity=".45"')
      +path('M0 0H40V98L20 128 0 98Z',paint('cloth'+k))
      +line('M3 0V97L20 120 37 97V0M3 90L20 114 37 90M3 12H37M3 16H37','#ffcf7e',1,.75)
      +at(20,54,group(path(starShape,'#ffde8a'),'transform="scale(.68 1.05)"')+line('M0-29 12 0 0 29-12 0Z','#fbd287',1,.8))
      +disc(20,128,2,ivory);
  }
  function facade(k,side,stamp,banner) {
    const a=stone[k];
    const c=side?a.dark:a.edge, rim=side?a.edge:a.light;
    let out='';
    const h=140+stamp%3*13;
    // Open vaults, with a second course of stone visible behind each arch.
    const masonry='M0 0H96V1460H83V'+h+'c0-75-70-75-70 0V1460H0Z';
    out+=at(0,13,path(masonry,a.shade));
    out+=path(masonry,paint((side?'side':'stone')+k));
    out+=line('M8 1460V'+h+'c0-84 80-84 80 0V1460',c,7,.82)
      +line('M11 1460V'+h+'c0-80 74-80 74 0V1460',rim,1.3,.7);
    for(let i=0;i<2;i++) {
      out+=at(i?81:0,0,rect(0,h,15,1460-h,paint('side'+k))+
        rect(0,h,4,1400,c)+rect(8,h,1.3,1400,rim,.52)+rect(-2,h-4,19,9,c)+rect(-3,h-4,21,2.4,rim));
    }
    out+=rect(-1,0,98,26,paint((side?'side':'stone')+k))
      +rect(0,1,96,6,rim)+rect(0,7,96,3,c)+rect(0,10,96,2,a.shade,.5)
      +rect(0,23,96,3,rim)+rect(0,26,96,4,a.shade,.6)
      +rect(0,38,96,2,rim,.6)+rect(0,42,96,2,a.dark,.45);
    out+=times(6,i=>rect(5+i*16,13,7,7,a.shade,.3)+rect(5+i*16,13,5,6,rim,.65));
    out+=line('M0 63H96M0 90H27M69 90H96M26 44V63M79 44V63M45 64V78M13 64V90M86 64V90',a.shade,1,.28);
    if(banner) out+=at(28,5,pennant(k));
    else out+=at(48,52,path('M0-11 9 0 0 11-9 0Z',a.dark,'opacity=".45"')+path('M0-7 5 0 0 7-5 0Z',rim));
    return group(out,side?'transform="matrix(-.375 .54167 0 1 66 -16)"':'transform="matrix(1 .208333 0 1 -66 16)"');
  }
  function paving(k,x,y,stamp) {
    const a=stone[k];
    let out=path(tile,paint('paving'+k),'stroke="'+a.joint+'" stroke-width="1.25"');
    out+=group(line('M-43-43H43V43H-43Z',a.line,1.1,.64)
      +line('M-43-32V-43H-32M32-43H43V-32M-43 32V43H-32M32 43H43V32',a.ink,1.5,.51)
      +times(4,i=>rect(i%2?-40:37,i<2?-40:37,3,3,a.ink,.48))
      +(stamp%4===0 ? line('M-46 18l13-8 9 3 10-11m-10 11 7 11',a.joint,1,.43):'')
      +(stamp%3===0 ? path('M-44-11L21-43H40L-44 17Z',a.glow,'opacity=".16"'):''),
      floorMatrix);
    return out+line('M-66 15L-30-35 65-16',a.glow,2,.86);
  }
  function switchTile(k,phase) {
    return group(disc(0,0,37,stone[k].dark)+disc(0,0,34,'#c39651')+disc(0,0,30,phase?'#137b7c':'#913043')
      +ring(0,0,25,ivory,1)+line('M-18 0H18M-9-10-19 0-9 10M9-10 19 0 9 10',ivory,4),floorMatrix);
  }
  function bridgeTile(k,t) {
    const col = t==='a' ? '#9d3542' : '#12666e';
    return path(tile,col,'stroke="#ffe290" stroke-width="2"')+
      group(line('M-44-44H44V44H-44Z','#f9d199',2)+
        times(7,i=>line('M-41 '+(i*10-30)+'H41','#f9d199',1,.53))+
        path('M0-26 26 0 0 26-26 0Z',col)+
        (t==='a'?line('M0-18 18 0 0 18-18 0Z',ivory,3):ring(0,0,15,ivory,3)),floorMatrix);
  }
  function land(map,k,phase) {
    let high='',low='';
    const solid=(x,y)=>map[y]?.[x] && !'.ab'.includes(map[y][x]);
    const spots=[];
    map.forEach((row,y)=>[...row].forEach((t,x)=>{
      if(t!=='.') spots.push({x,y,t});
    }));
    spots.sort((a,b)=>a.y-b.y||a.x-b.x);
    for(const {x,y,t} of spots) {
      const [u,v]=point(x,y),stamp=(x*17+y*7+k*11);
      let body='';
      if(t==='a'||t==='b') {
        if((t==='b')===phase) high+=at(u,v,at(0,9,path(tile,stone[k].shade))+bridgeTile(k,t));
        else high+=at(u,v,line(tile,'#fffedb',2,.82,'stroke-dasharray="6 5"')+
          group(t==='a'?line('M0-18 18 0 0 18-18 0Z',ivory,2):ring(0,0,15,ivory,2),floorMatrix));
      } else {
        const south=!solid(x,y+1),east=!solid(x+1,y);
        if(east) body+=facade(k,true,stamp,false);
        if(south) body+=facade(k,false,stamp,stamp%3===0 || (east&&y===4));
        low+=at(u,v,body);
        high+=at(u,v,paving(k,x,y,stamp)+(t==='s'?switchTile(k,phase):''));
      }
    }
    return mirrored(k,low+high);
  }
  function star(k) {
    const a=stone[k];
    return group(disc(0,0,32,a.ink,'opacity=".35"')+ring(0,0,31,a.ink,2)+ring(0,0,28,ivory,2)+
      path('M0-23 23 0 0 23-23 0Z',a.ink)+path('M0-18 18 0 0 18-18 0Z','#ffde75'),floorMatrix)+
      at(0,-42, group(disc(0,0,61,paint('aura'))+ring(0,0,24,ivory,1.25,.84)+
        path('M0-33Q3-5 25 0Q4 4 0 33Q-4 4-25 0Q-3-5 0-33Z','#ffcf42','stroke="#bf6018" stroke-width="2"')+
        path(starShape,'#fffed6')+path('M0-28 3-4 20 0 3 2Z','#fffcef')+
        disc(-23,-19,2.4,ivory)+disc(19,24,1.7,ivory)+disc(-17,28,1.4,ivory),'class="float"'));
  }
  function door(k,open) {
    const a=stone[k];
    const ar='M-42 0V-87A42 42 0 0 1 42-87V0Z';
    const opening='M-28 0V-84A28 28 0 0 1 28-84V0Z';
    let body=at(10,-6,path(ar,a.dark))+path('M42 0L53-7V-95L42-85Z',a.edge)+
      path(ar,paint('paving'+k),'stroke="'+a.dark+'" stroke-width="2"')+
      line('M-37 0V-86A37 37 0 0 1 37-86V0',a.edge,2)+
      path(opening,open?paint('doorLight'):a.shade,'stroke="'+a.ink+'" stroke-width="2"')+
      line('M-31 0V-85A31 31 0 0 1 31-85V0',a.light,3);
    if(open) {
      body+=orb(0,-43,80,120,paint('aura'))+line('M0-87V-33M-8-73v49M8-92v67','#fff',1.8,.65);
    } else {
      body+=line('M0-110V-2M-22 0V-83A22 22 0 0 1 22-83V0',a.edge,1.6)+
        path('M0-89 16-65 0-41-16-65Z',a.base,'stroke="#ffe7a4" stroke-width="1.8"')+
        at(0,-65,group(path(starShape,'#f9d087'),'transform="scale(.65 .75)"'));
    }
    for(const i of [-1,1]) {
      body+=at(i*36,0,rect(-7,-82,14,82,paint('paving'+k))+rect(-3,-74,1.6,66,a.edge)+rect(2,-74,1.6,66,a.edge)
        +rect(-10,-8,20,9,a.light)+rect(-11,-5,22,4,a.top)+rect(-10,-87,20,9,a.edge)+rect(-11,-87,22,5,a.top));
    }
    body+=path('M-7-134H7L5-112H-5Z',a.light,'stroke="'+a.ink+'"')+
      path('M0-141 7-128 0-115-7-128Z',open?'#fffad4':'#e7ae4c','stroke="'+a.ink+'"');
    return group(path('M-47 4H47V-17H-47Z',a.dark)+rect(-47,-17,94,15,a.light)+rect(-47,-18,94,8,a.top)
      +at(0,-15,body),'transform="matrix('+(k?-.96:.96)+' .20 0 1 0 0)"')+
      (open?orb(0,-7,65,21,paint('aura')):'');
  }
  function figure(ghost,carried,facing,possible) {
    const edge=ghost?'#ffffff':'#710f22';
    let body=path('M-7-17L-8-1H-2L1-17M5-15L4 0H10L10-16Z',ghost?silver:'#34242a')
      +path('M-4-48C-17-55-26-41-42-52Q-33-36-16-39Q-8-38-4-40Z',ghost?silver:'#9d0b24')
      +path('M-5-47C-22-53-27-34-47-40C-30-26-15-45-6-40Z',ghost?'#9cfafa':'#e92c33')
      +path('M-8-52Q-16-29-20-10Q-4 0 19-9L9-46Z',ghost?'#b8efef':paint('hem'),'stroke="'+edge+'" stroke-width="1.2"')
      +path('M-5-44Q-7-24-11-8L-5-6 7-7 4-41Z',ghost?silver:paint('cloak'))
      +path('M6-44L13-15 17-11 12-36Z',ghost?'#afe7e4':'#811021')
      +line('M-18-14Q-2-5 17-13',ghost?'#fff':'#ffd18e',1.3)
      +path('M-17-47Q-20-65-5-78Q18-75 18-51L11-39Q-7-39-17-47Z',ghost?silver:paint('hood'),'stroke="'+edge+'" stroke-width="1.2"')
      +path('M-4-55Q0-68 11-62Q20-49 10-45Q-5-43-4-55Z',ghost?'#428a97':'#301624')
      +disc(4,-54,1.6,ivory)+disc(12,-54,1.5,ivory)
      +path('M-14-47Q-3-42 13-45L13-40Q-1-36-14-42Z',ghost?'#9ce8ed':'#e61c2b')
      +path('M2-42L5-39 2-35-1-39Z','#ffd785');
    if(carried>0) body+=at(-20,-54,disc(0,0,24,paint('aura'))+group(path(starShape,ivory),'transform="scale(.49)"'));
    return group((ghost?disc(0,-42,69,paint('veil')):'')+
      orb(0,0,22,8,ghost?silver:'#341720','opacity=".32"')+
      group(body, 'transform="scale('+facing+' 1)"'+(ghost?' opacity="'+(possible ? .76 : .27)+'"':''))+
      (ghost?orb(0,0,27,11,'none','stroke="#fff" stroke-dasharray="4 4" stroke-width="2" opacity=".8"'):''));
  }
  return {sky,definitions,land,point,position,star,door,figure,at,path,group,orb,disc,tile,mirrored,paint,starShape};
})();

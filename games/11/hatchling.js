/* The amber egg and its little clockwork tenant. All motion is sampled from
   the supplied pose and clocks, so seeking through a heist needs no reset. */
(function(root) {
  'use strict';

  const colors={
    k:'#10132b', b:'#672339', c:'#b64822', o:'#ed771d', a:'#ffac25',
    g:'#ffdb49', l:'#fff58e', w:'#ffffe4', d:'#12334b', v:'#096462',
    t:'#13c9aa', m:'#83ffdf', i:'#dcfff6', p:'#ff8273'
  };

  // Store horizontal runs once. The catalogue uses the same pixels as the room.
  function sprite(rows) {
    const runs=[];
    rows.forEach((row,y)=>{
      for(const match of row.matchAll(/([^.])\1*/g))
        runs.push([match.index,y,match[0].length,colors[match[1]]]);
    });
    return runs;
  }
  function stamp(ctx,art,x,y) {
    for(const [u,v,w,color] of art) {
      ctx.fillStyle=color;
      ctx.fillRect(x+u,y+v,w,1);
    }
  }

  const shell=sprite([
    '..........bbbbb..........',
    '........bbwwwllbb........',
    '.......bwllggggaab.......',
    '......bwlggaaaaggob......',
    '.....bwlgllgggggaacb.....',
    '....bwlgwwlggggggaocb....',
    '....blgwwlgglllggaagb....',
    '...bwgwilgglllllggaocb...',
    '...blgwlgglllllllgagob...',
    '..bwgwlgllllllllllgagcb..',
    '..blgwlgglllllllllggaob..',
    '.bwgalgglllllllllllgaacb.',
    '.blgaglllllllllllllggacb.',
    '.blggglllllllllllllggagb.',
    'blgalggllllllllllllggaocb',
    'blgagggllllllllllllggaogb',
    'blgaggllllllllllllgggaaob',
    'blgaaagllllllllllgggaaaob',
    'bggoaagggllllllggggaaggcb',
    'bglgaoaagggggggggaaaogacb',
    'bglgaaoaaagggggaaaaocgocb',
    '.bglgcooaaaaaaaaaoocgacb.',
    '.bcglgvcooooooooocvggocb.',
    '..bcagmtvcccgcccvmtgacb..',
    '..bocaggtvglwlgvtggacob..',
    '...bcocaggwimiwggacocb...',
    '....bbccoglmtmlgoccbb....',
    '......bbccagvgaccbb......',
    '........bbbbbbbbb........'
  ]);
  const fossil=sprite([
    '.....c..c.......',
    '....cgdddddd....',
    '...cddvttttvd...',
    '...dvtmmtttvddd.',
    '..cdvttddtttttvd',
    '..gdvtvttttvddd.',
    '...dvvvdddddd...',
    '.cddvvd.........',
    '.gdvtvdd.dd.....',
    'cdvtmttdddvd...d',
    'gdvtttvdddd...td',
    '.dvvgvvvd....dvd',
    '..dvgddvdd..dvd.',
    '...ddvvvddddvd..',
    '.....ddvvvvdd...',
    '.......dddd.....'
  ]);

  function glow(ctx,x,y,r,color,alpha) {
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);
    gradient.addColorStop(1,color+'00');
    ctx.save();
    ctx.globalAlpha*=alpha;
    ctx.fillStyle=gradient;
    ctx.fillRect(x-r,y-r,2*r,2*r);
    ctx.restore();
  }
  function glint(ctx,x,y,r,color) {
    ctx.fillStyle=color;
    ctx.fillRect(x-r,y,r*2+1,1);
    ctx.fillRect(x,y-r,1,r*2+1);
    ctx.fillStyle=colors.w;
    ctx.fillRect(x,y,1,1);
  }
  function egg(ctx,x,y,t) {
    ctx.save();
    ctx.translate(Math.round(x),Math.round(y));
    const pulse=.5+.5*Math.sin(t*3);
    glow(ctx,0,0,32,colors.a,.36+.17*pulse);
    glow(ctx,0,6,23,colors.m,.28+.22*pulse);
    stamp(ctx,shell,-12,-14);
    stamp(ctx,fossil,-8,-7);
    glow(ctx,0,11,7,colors.m,.22+.38*pulse);
    glint(ctx,-7,-8,1+Math.round(2*pulse),colors.w);
    glint(ctx,9,7,Math.round(2-2*pulse),colors.m);
    ctx.restore();
  }

  function paths(art,x,y) {
    const groups=new Map();
    for(const [u,v,w,color] of art) {
      const d=groups.get(color)||'';
      groups.set(color,d+`M${u+x} ${v+y}h${w}v1h-${w}Z`);
    }
    return Array.from(groups,([color,d])=>`<path fill="${color}" d="${d}"/>`).join('');
  }
  const card=`<svg xmlns="http://www.w3.org/2000/svg" width="84" height="84" viewBox="0 0 64 64" shape-rendering="crispEdges" aria-hidden="true">
    <path fill="${colors.a}" opacity=".13" d="M22 2H42V6H50V12H56V20H60V28H63V46H59V52H53V58H45V62H19V58H11V52H5V46H1V28H4V20H8V12H14V6H22Z"/>
    <g transform="translate(7 3) scale(2)">${paths(shell,0,0)}${paths(fossil,4,7)}</g>
    <path fill="${colors.w}" d="M17 9H19V14H23V16H19V21H17V16H13V14H17Z M54 37H56V40H59V42H56V45H54V42H51V40H54Z"/>
    <path fill="${colors.m}" d="M53 7H55V10H58V12H55V15H53V12H50V10H53Z M6 48H9V51H6Z M11 54H13V56H11Z"/>
  </svg>`;

  const head=sprite([
    '.kk.kk.....',
    '.klkgokk...',
    '.kmmmmmkk..',
    'kmitttttk..',
    'kmttkwktkkk',
    'ktttkkkttdk',
    'kvtpptlllgk',
    '.kvtgggkkk.'
  ]);
  const body=sprite([
    '...kkttlk.',
    '..kttttglk',
    '.ktggattgk',
    'ktvgkdglgk',
    'kvvoagggak',
    '.kdvvvook.',
    '..kkkkkk..'
  ]);
  const key=sprite(['.ggg.','glkag','gkkog','.aga.','..og.','...og']);
  const keyEdge=sprite(['.lg..','.lgo.','..go.','..ag.','..og.','...og']);
  const foot=sprite(['ktvk','kggak','.kkk']);
  const arm=sprite(['kmtk','kvgk','.kk.']);
  const tailUp=sprite(['kk...','kmk..','kmtkk','.kttv','..kdv','...kk']);
  const tailDown=sprite(['.....','.....','kk.kk','kmttv','.kvtv','..kkk']);
  const shut=sprite(['ttt','kkk']);
  const singing=sprite(['tkt','ktk']);
  const jaw=sprite(['kkkkk','kpppk','.kggk','..kk.']);

  function chirp(ctx,t) {
    // Two pairs of stepped sound waves, clear of the eyes and crest.
    for(let i=0;i<2;i++) {
      const phase=(t*2+i*.5)%1;
      const r=6+Math.round(phase*8);
      ctx.save();
      ctx.globalAlpha*=1-phase*.75;
      ctx.fillStyle=i?colors.l:colors.m;
      for(const side of [-1,1]) {
        const x=2+r*side;
        const y=-14-Math.round(phase*5);
        ctx.fillRect(x,y,1,4);
        ctx.fillRect(x-side,y-2,1,2);
        ctx.fillRect(x-side,y+4,1,2);
        ctx.fillRect(x-side*3-(side<0?1:0),y-3,2,1);
        ctx.fillRect(x-side*3-(side<0?1:0),y+6,2,1);
      }
      ctx.restore();
    }
  }
  function baby(ctx,t,step,calling) {
    const wag=Math.sin(t*7)>0;
    const nod=Math.sin(t*3)>.4?1:0;
    if(calling)chirp(ctx,t);
    stamp(ctx,foot,-5,-2-(step<0?1:0));
    stamp(ctx,foot,0,-2-(step>0?1:0));
    stamp(ctx,wag?tailUp:tailDown,-9,-7);
    stamp(ctx,Math.cos(t*6)<-.5?keyEdge:key,-8,-12);
    stamp(ctx,body,-6,-9);
    stamp(ctx,arm,1,-7-(calling?1:0));
    const y=calling?-17:-15-nod;
    stamp(ctx,head,-3,y);
    if(calling) {
      stamp(ctx,singing,1,y+4);
      stamp(ctx,jaw,3,y+7);
    } else if(Math.cos(t*2.35+1)>.991)stamp(ctx,shut,1,y+4);
  }

  const shard=sprite([
    '...l...w',
    'l.lg..lg',
    'glggaago',
    'agaocggb',
    'ogvmtgb.',
    'cgagob..',
    'gbbbb...'
  ]);
  function burst(ctx,f) {
    ctx.save();
    ctx.globalAlpha*=1-f*f;
    const radius=7+22*(1-(1-f)**2);
    for(let i=0;i<11;i++) {
      const a=i*2.4, r=radius*(i%2 ? .8 : 1);
      const x=Math.round(Math.cos(a)*r);
      const y=Math.round(Math.sin(a)*r*.76+f*f*10)-8;
      glint(ctx,x,y,Math.round((1-f)*(i%3?1:2)),i%2?colors.m:colors.l);
    }
    for(const side of [-1,1]) {
      ctx.save();
      ctx.scale(side,1);
      stamp(ctx,shard,Math.round(18*f),-6+Math.round(49*f*f-39*f));
      ctx.restore();
    }
    ctx.restore();
  }

  // Leave the thief's feet and overhead marker clear on vertical runs.
  function behind(dx,dy) {
    if(dx)return Math.atan2(3,-22*dx);
    return dy>0?Math.atan2(-23,-12):Math.atan2(22,-6);
  }
  function follow(ctx,carrierPos,trail,age,t,calling) {
    const [x,y]=carrierPos;
    let angle=behind(1,0), progress=0;
    if(trail.length) {
      const [px,py]=trail[trail.length-1];
      // The trail ends one tile before the current move's origin. Of the two
      // tiles under a fractional pose, only that origin is adjacent to it.
      let u=Math.floor(x), v=Math.floor(y);
      if(Math.abs(u-px)+Math.abs(v-py)!==1) {
        u=Math.ceil(x);
        v=Math.ceil(y);
      }
      angle=behind(u-px,v-py);
      progress=Math.abs(x-u)+Math.abs(y-v);
      if(progress) {
        const turn=behind(Math.sign(x-u),Math.sign(y-v))-angle;
        // Take the short arc around a corner, including on a reversal.
        angle+=Math.atan2(Math.sin(turn),Math.cos(turn))*progress;
      }
    }
    const dx=Math.cos(angle), dy=Math.sin(angle);
    const step=Math.round(Math.sin(progress*Math.PI*2));
    const jump=age<.38?Math.round(9*Math.sin(Math.PI*age/.38)):0;
    const hatch=age/.62;
    ctx.save();
    ctx.translate(Math.round(32+28*x+22*dx),Math.round(74+24*y+5+25*dy));
    ctx.fillStyle='#0b092975';
    ctx.fillRect(-6,-1,12,3);
    ctx.fillRect(-8,0,16,1);
    if(hatch<1)glow(ctx,0,-8,30,colors.g,.85*(1-hatch));
    ctx.save();
    ctx.scale(dx>0?-1:1,1);
    ctx.translate(0,-jump-Math.abs(step));
    baby(ctx,t,step,calling);
    ctx.restore();
    if(hatch<1)burst(ctx,hatch);
    ctx.restore();
  }

  root.Hatchling={egg,follow,card};
})(globalThis);

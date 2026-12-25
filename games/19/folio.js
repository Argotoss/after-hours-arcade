// Leaves from the survey. All coordinates are in the space of the paper.
(() => {
  'use strict';
  const ink='#263b39', red='#bc4026', rust='#812f20', brass='#ac7832', gilt='#efca80';
  const paper='#f7f0df', stone='#e9dec6', shade='#c4beaa', wash='#d4e2db', none='none';
  const {sin,cos,PI}=Math, turn=PI*2;
  const run=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const round=v=>Math.round(v*100)/100;
  const point=([x,y])=>round(x)+' '+round(y);
  const mix=([x,y],[u,v],t)=>[x+(u-x)*t,y+(v-y)*t];
  const polar=(r,a,k=1)=>[r*cos(a),r*sin(a)*k];
  const group=(transform,s)=>`<g transform="${transform}">${s}</g>`;
  const at=(x,y,s,k=1)=>group(`translate(${x} ${y}) scale(${k})`,s);
  const tint=(a,s)=>`<g opacity="${a}">${s}</g>`;
  const pen=(f,c,w)=>`fill="${f}" stroke="${c}" stroke-width="${w}"`;
  const path=(d,f=none,c=ink,w=.85)=>`<path d="${d}" ${pen(f,c,w)}/>`;
  const line=(d,c=ink,w=.65)=>path(d,none,c,w);
  const guide=d=>`<path d="${d}" ${pen(none,brass,.58)} stroke-dasharray="4 3 1 3"/>`;
  const shape=(pts,f,c=ink,w=.8)=>path('M'+pts.map(point).join('L')+'Z',f,c,w);
  const oval=(x,y,r,h,f=none,c=ink,w=.75)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" ${pen(f,c,w)}/>`;
  const dot=(x,y,r,c=ink)=>oval(x,y,r,r,c,none);
  const stroke=(a,b)=>'M'+point(a)+'L'+point(b);
  // Rule between two edges, including the receding sides of a cut stone.
  const hatch=(a,b,c,d,n,color=ink,w=.43)=>line(run(n,i=>{
    const t=(i+1)/(n+1);
    return stroke(mix(a,b,t),mix(c,d,t));
  }),color,w);
  const ticks=(n,r,h,k=1,major=5,color=brass)=>line(run(n,i=>{
    const a=turn*i/n;
    return stroke(polar(r,a,k),polar(r-(i%major?h:h*2.15),a,k));
  }),color,.78);
  const leaf=s=>`<svg xmlns="http://www.w3.org/2000/svg" class="etching" viewBox="0 0 432 178" aria-hidden="true">
    <rect width="432" height="178" fill="${paper}" stroke="none"/>
    <g fill="none" stroke="${ink}" stroke-width=".8" stroke-linecap="round" stroke-linejoin="round">
    ${s}${tint(.65,line('M10 15h10m-5-5v10M412 15h10m-5-5v10M10 163h10m-5-5v10M412 163h10m-5-5v10',brass,.6))}
    </g></svg>`;

  function water(y) {
    return at(0,y,tint(.6,
      path('M17 0l17-2 17 1 19-5 8 2 15-1 16 5H17M303 0l14-4 9 2 22-6 7 3 9-1 13 3 13-1 22 4Z',shade,none)+
      line('M14 0H418M26 2h53m7 0h44m138 0h58m12 0h54',ink,.65)+
      line(run(45,i=>'M'+(18+(i*79)%365)+' '+(4+(i*i*3+i*7)%23)+'h'+(4+(i*13)%31)),ink,.46)));
  }
  const birds=path('M0 3q4-3 7 1Q9 0 15 0q-5 1-8 6Q5 3 0 3M18 10q3-1 5 1 2-3 6-3-4 1-6 5-2-2-5-3',ink,none);
  const tree=path('M-1 0v-8Q-8-13-6-29l-1 2 2-16 1 2 1-13 1 1L1-72l2 21 1-2 1 17 1-2Q10-13 1-8V0Z',ink,ink,.5)+
    line('M-3-15l-1-8m3 2-3-12m3 5-2-14m2 6 1-15m2 34 2-10m-3 6 1-12',shade,.7);
  const stairs=path('M0 0'+run(12,()=>'v-3h6')+'v7L0 7Z',stone)+
    hatch([0,0],[69,-34.5],[3,5.5],[72,-29],26,ink,.42)+line('M0 5 72-31',brass,.85);

  // Engraved meridians deepen towards the night side of each sphere.
  function sun(x,y,r,cord) {
    return at(x,y,line('M0-'+cord+'V-20M0 26v16',brass,1.15)+
      oval(0,0,29.2,29.2,none,brass,.58)+oval(0,0,26.4,26.4,none,brass,1.25)+
      dot(-26.4,0,1.45,brass)+dot(26.4,0,1.45,brass)+dot(0,42,1.55,brass)+
      group('rotate(-27)',oval(0,0,20,20,red,rust,.8)+
        line(run(12,i=>{
          const x=round(2+i*2.16);
          return `M0-20C${x}-20 ${x} 20 0 20`;
        }),rust,.52)+
        line('M-16-5Q-14-12-7-15M-16-8l1-2',gilt,.6)),r/20);
  }
  const door=path('M-50 0V-116H50V0H40V-101H-40V0Z',red,rust,1.25)+
    path('M-40 0v-101h80l-4 5h-72v93zM40 0h10v-5H40zM-50 0h10v-5h-10z',rust,rust,.65)+
    line('M-42-5v-98h84v98M-49-114h98M-50-6h10M40-6h10',gilt,.98)+
    line('M-39 0H39',brass,1.5)+path('M-7-113H7v8H-7z',rust,none)+
    line('M-3-107v-4h6v4M0-111v4',gilt,1.1);
  const visitor=path('M-4 0l1-15h-2l1-11-2 7-1-1 2-11 3-2v-2q-4-7 2-8 5 0 3 7l-1 2v1l3 2 2 11-2 1-2-8 2 12H3L5-2H2L0-14-1 0Z',ink,ink,.8)+
    path('M-4-34l8-1v3h-5l-1 13-3-2 2-11z',red,none)+line('M4-31l-7 9',brass,.83);

  function echo() {
    return water(96)+at(317,46,birds,.85)+at(295,109,stairs,1.22)+
      at(334,114,tree,1.03)+at(350,114,tree,.76)+
      path('M312 114h50v6h-50Z',stone)+
      path('M22 160 147 104h127l137 56',paper,ink,.63)+
      line('M68 140H362M113 119h195M135 111h151M88 160l83-56m144 56-67-56',shade,.7)+
      line('M144 166 206 98M276 166 214 98',brass,1)+
      path('M42 12h33v134L42 160ZM84 40l18 6v86l-18 7ZM115 59l11 5v57l-11 4Z',stone)+
      hatch([44,12],[44,155],[73,19],[73,142],37)+
      path('M75 12l71 44v7L75 28ZM102 46l51 24v5l-51-19Z',paper)+
      line('M48 13v143M88 43v93M118 63v60',brass,1.2)+
      path('M44 159l31-13 84-9-22 8Zm41-20 18-7 58-5-11 5Zm30-14 11-4 39-2-9 4Z',shade,none)+
      guide('M210 9V164M143 19h138M24 94H408')+
      at(210,101,door,.14)+at(210,97,visitor,.13)+
      at(210,114,door,.405)+at(204,109,visitor,.386)+
      path('M154 148h12l67-12h-8Zm100 0h12l56-12h-11Z',shade,none)+
      at(210,148,door,1.12)+hatch([266,19],[266,148],[271,22],[271,145],47,rust,.65)+
      line('M266 18l6 5v122l-6 3',rust,.9)+
      path('M187 137l11-2 52-11-8 4z',ink,none)+at(193,137,visitor,1.05);
  }

  function seal() {
    // Each mitre ends underneath the next beam, including the third.
    const facets=['#ffe2a1','#d2a052','#986833'];
    const beams=run(3,i=>group('rotate('+(-120*i)+')',
      path('M-22 10.39H14l2 3.46H-20Z',facets[(i+2)%3],ink,.32)+
      path('M-22 10.39H14l-2-3.46h-32Z',facets[(i+1)%3],ink,.32)));
    return oval(0,0,31,31,ink,brass,1.3)+oval(0,0,26.6,26.6,none,gilt,.55)+
      ticks(36,29.5,1.05,1,3,gilt)+beams+dot(0,0,2.4,red);
  }
  function chapel() {
    const slits=run(5,i=>path('M'+(12+i*9)+' 13v51h'+(1.7+i*.37)+'V13Z',ink,none));
    return water(103)+at(83,42,birds,.72)+at(331,97,stairs,.87)+at(334,96,tree,.66)+
      at(69,118,tree,1.35)+at(85,118,tree,.78)+
      path('M53 118h43v5H53ZM36 139l96-38 169-2 100 38-185 27Z',paper)+
      line('M36 143l180 25 185-27M86 119l184 36m-141-53 186 45M67 143l212-42M143 153l213-36',shade,.7)+
      path('M179 142l110-16 73 13-123 18Z',shade,none)+
      hatch([185,142],[289,127],[235,156],[361,139],45)+
      guide('M100 39h211M119 21v117M289 21v115M234 19v139')+
      path('M119 39l100-11 70 13-108 15Z',paper)+
      group('matrix(1 .274 0 1 119 39)',path('M0 0h62v86H0Z',stone)+
        hatch([0,13],[0,85],[62,0],[62,72],32)+slits+
        path('M0 0h62v10H0ZM0 72h62v14H0Z',stone)+
        line('M0 11H62M0 70H62',brass,1.75))+
      group('matrix(1 -.139 0 1 181 56)',path('M0 0h108v86H0Z',paper)+
        line('M0 2h108M0 10h108M0 81h108',ink,.6)+line('M0 12h108',brass,1.4)+
        at(54,47,seal()))+
      line('M290 42v84l-108 16',ink,1.1);
  }

  function nave() {
    const tower=path('M-11 0h22v47h3v4h-28v-4h3Z',stone)+
      path('M-14 51h28v23h-28Z',paper)+
      path('M-9 51v9a9 9 0 0 0 18 0v-9Z',ink)+
      path('M-4 51h8l-3 6H-1ZM0 56v8',gilt,brass)+
      line('M-6 10v27M0 10v27M6 10v27',ink,2.1)+
      line('M-14 71h28M-14 48h28M0 74v43',brass,1.1)+
      path('M-14 74h28L0 108Z',red,rust)+path('M0 108l1-34h13Z',rust,none);
    const bank=path('M21 7 151 33v7L21 18Z',stone)+
      path('M36 21l27 5v38l-27-4ZM109 33l23 4v26l-23-1Z',paper)+
      line('M41 28v21M46 29v21M51 30v21M116 41v15M122 42v15',ink,1.7)+
      at(84,29,tower,.97)+group('translate(139 39) scale(.71 -.71)',tree)+
      path('M15 162Q11 55 142 19L148 29Q39 66 38 162Z',paper)+
      line('M19 162Q18 59 142 23M34 162Q34 64 145 27',brass,1.1)+
      line('M16 143h23M19 122l24 3M26 101l22 6M39 80l19 9M58 62l15 10M82 44l9 12M109 31l6 11',ink,.6)+
      hatch([16,160],[18,129],[35,152],[39,120],13);

    // Two turns of twenty-three open treads as seen from below.
    const treads=run(46,j=>{
      const i=45-j, a=2.43+i*turn/23, b=a+.958*turn/23;
      const r=81*Math.pow(.544,i/23), h=r*.599;
      const wedge=(lo,hi,f,c,w)=>path('M'+point(polar(hi,a))+
        'A'+round(hi)+' '+round(hi)+' 0 0 1 '+point(polar(hi,b))+
        'L'+point(polar(lo,b))+'A'+round(lo)+' '+round(lo)+' 0 0 0 '+point(polar(lo,a))+'Z',f,c,w);
      return wedge(h,r,i%23===0?red:sin(a)>.35?stone:paper,ink,.74)+
        wedge(h*.946,h,brass,ink,.41)+
        line(stroke(polar(h,a+.032),polar(r*.985,a+.032)),ink,.46)+
        (i<23?hatch(polar(r*.85,a),polar(r*.85,b-.025),polar(r*.99,a+.025),polar(r*.99,b),6,ink,.38):'');
    });
    return tint(.85,bank+group('translate(432 -7) scale(-1 1)',bank))+
      guide('M63 91H368M216 7v163M93 160 337 22')+
      at(216,91,oval(0,0,45,45,wash,none)+oval(0,0,81,81,none,brass,.44)+
        ticks(92,84,1.8,1,23)+at(-7,-3,birds,.55)+treads);
  }

  function ascent() {
    // Cut away the walls and keep the actual four rises and level landings.
    const p=(u,v,h)=>[216+(u-v)*108,144-(u+v)*39-h*14];
    const lower=([x,y])=>[x,y+5], up=([x,y])=>[x,y-8];
    const edge=(a,b)=>shape([a,b,lower(b),lower(a)],shade)+
      hatch(a,b,lower(a),lower(b),Math.floor(Math.abs(b[0]-a[0])/3),ink,.38);
    const deck=(a,b,c,d)=>edge(a,b)+edge(b,c)+edge(c,d)+edge(d,a)+shape([a,b,c,d],paper);
    const w=.167;
    function landing(u,v,h) {
      const [x,y]=p(u,v,h);
      return deck(p(u-w,v-w,h),p(u+w,v-w,h),p(u+w,v+w,h),p(u-w,v+w,h))+
        oval(x,y,8,2.9,none,brass,1.1)+at(x,y,path('M-3 0 0-1.4 3 0 0 1.4Z',h%4===0?red:brass,none));
    }
    function ramp(u,v,h,du,dv) {
      const pos=(t,l)=>p(u+du*(w+t*(1-2*w))-dv*l,v+dv*(w+t*(1-2*w))+du*l,h+t);
      const a=pos(0,-w),b=pos(1,-w),c=pos(1,w),d=pos(0,w);
      const fence=(a,b)=>hatch(a,b,up(a),up(b),3,ink,.75)+
        line(stroke(a,up(a))+stroke(b,up(b)),ink,.78)+line(stroke(up(a),up(b)),brass,1.15);
      return deck(a,b,c,d)+hatch(a,b,d,c,17,shade,.58)+
        line(stroke(pos(0,-.136),pos(1,-.136))+stroke(pos(0,.136),pos(1,.136)),brass,.72)+
        line(run(3,i=>{
          const t=.42+i*.07;
          return stroke(pos(t,-.042),pos(t+.041,0))+'L'+point(pos(t,.042));
        }),red,1.36)+fence(a,b)+fence(d,c);
    }
    return guide('M19 88H412M216 7v161M66 31l302 109M66 103 333 7M216 144h169')+
      line('M378 88v56m-4-52 8-8m-8 64 8-8M54 84v12m-5-6h10',brass,.85)+
      landing(1,1,2)+ramp(1,0,1,0,1)+ramp(1,1,2,-1,0)+
      landing(1,0,1)+landing(0,1,3)+
      line('M216 68v96',brass,.95)+sun(216,60,11.8,90)+
      landing(0,0,0)+ramp(0,0,0,1,0)+
      ramp(0,1,3,0,-1)+landing(0,0,4)+
      line('M216 106v33',brass,1.05)+path('M213 134h6l-3 6Z',red,none)+
      guide('M180 94v56M252 94v56');
  }

  function cabinet() {
    const drum=path('M-133 0a133 44 0 0 0 266 0v12a133 44 0 0 1-266 0Z',ink)+
      line('M-133 3a133 44 0 0 0 266 0M-133 10a133 44 0 0 0 266 0',brass,.94)+
      line(run(105,i=>{
        const [x,y]=polar(132,PI*i/104,44/132);
        return stroke([x,y+4],[x,y+8]);
      }),brass,.5)+
      oval(0,0,133,44,ink,brass,1.3)+oval(0,0,130,43,none,gilt,.7)+
      ticks(80,128,5,44/133,5,gilt)+oval(0,0,115,37,wash,brass,1.45)+
      path('M-7 45 0 40 7 45Z',gilt,none)+path('M-7 34H7L0 39Z',red,none)+
      line('M0 25v10',brass,1.3);
    const arches=path('M0 0v-22h90V0h-4v-6a11 11 0 0 0-22 0v6h-8v-6a11 11 0 0 0-22 0v6h-8v-6a11 11 0 0 0-22 0v6Z',stone)+
      line('M0-20h90M1-2v-6a14 14 0 0 1 28 0v6M31-2v-6a14 14 0 0 1 28 0v6M61-2v-6a14 14 0 0 1 28 0v6',brass,.8);
    return guide('M216 6v164M26 110H406M87 35l258 122M87 157 345 35')+
      line('M105 69A128 98 0 0 1 316 52M110 68l-7 4 1-7m216-10-8-2 5-6',brass,.86)+
      at(216,110,drum)+at(167,93,arches)+
      at(246,108,stairs,.78)+sun(281,51,12,62)+
      path('M151 94h116l16 28-25 12h-88Z',stone)+
      path('M170 134l13-35h66l13 35Z',paper)+
      line('M198 134l8-35M234 134l-8-35',brass,1)+
      at(216,101,door,.208)+
      path('M158 120V62l12-5v60ZM177 108V50h6v58Z',shade)+
      hatch([159,69],[159,118],[169,64],[169,114],21)+
      path('M157 61l18-14h26l-5 5h-15l-9 9h19l-4 5h-30Z',paper)+
      at(267,115,tree,.5)+at(274,114,tree,.37)+at(216,134,door,.304)+
      line('M52 104v12m328-12v12M46 110h12m316 0h12',brass,.7);
  }

  function innerCourt() {
    const pier=path('M26 161V13l35 24v113Z',stone)+
      hatch([28,20],[28,158],[58,39],[58,146],43)+
      path('M61 37l13 4v104l-13 5Z',paper)+
      path('M36 37l14 9v80l-14 3Z',red,rust)+
      oval(43,111,4,6,none,gilt,1.1)+line('M36 122l14-2',gilt,.88);
    const arch=path('M78 151V112a129 107 0 1 1 258 0v39h-16v-39a113 91 0 1 0-226 0v39Z',stone)+
      line('M82 147V112a125 103 0 0 1 250 0v35M97 151v-39a110 88 0 0 1 220 0v39',brass,1.2)+
      at(207,112,line(run(31,i=>{
        const a=PI+i*PI/30;
        return stroke(polar(114,a,92/114),polar(124,a,102/124));
      }),ink,.55));
    return guide('M20 110H411M207 5v162M85 148 343 16')+
      arch+pier+group('translate(432 -3) scale(-1 1)',pier)+
      sun(207,70,37,37)+sun(290,109,10.5,121)+
      at(325,152,tree,.98)+at(339,152,tree,.63)+
      path('M27 166l100-31h39l-76 31ZM370 167l-81-21 45-1 75 20',stone)+
      path('M51 157V85l23-7 1 72ZM75 150V78l9 4v66Z',shade)+
      hatch([53,88],[53,155],[72,81],[72,148],26)+
      path('M43 83l82-15 18 2-82 21Z',paper)+path('M43 83l18 8v5l-18-7Z',ink)+
      path('M61 91l82-21v5L61 96Z',stone)+line('M64 93l78-20',brass,.85)+
      at(234,157,stairs,.69)+line('M284 132h22v4h-22M111 158h227M148 162h148',ink,.8)+
      line('M194 158h26m-13-5v11',brass,.7);
  }

  function interval() {
    const circular=oval(0,0,54,54,stone,ink,1.15)+oval(0,0,50,50,none,brass,.96)+
      line(run(30,i=>stroke(polar(45,i*turn/30),polar(50,i*turn/30))),ink,.55)+
      oval(0,0,45,45,paper,ink,1.55)+oval(0,0,43.5,43.5,none,brass,1.15);
    const triangle=path('M0-65 81 27H-81ZM0-51-63 21H63Z',red,rust,1.12)+
      line('M0-60 74 25H-74ZM0-54 66 22H-66Z',gilt,.88)+
      line('M0-65v14M-81 27l18-6M81 27l-18-6',brass,1.28);
    function bridge(back) {
      return line('M-44 6H44M-27 8h13m19 0h19',ink,.48)+
        path('M-10 10h20l69 68H-79Z',paper)+
        line('M-12 15h24M-18 20h36M-26 28h52M-37 39h74M-55 56H55M-73 74H73',shade,.6)+
        line('M-31 78l27-68M31 78 4 10',brass,1.12)+
        run(2,i=>group('scale('+(i?-1:1)+' 1)',
          path('M10 10l68 68h8v-6L10 8Z',shade)+
          path('M10 8l68 64h8L12 8Z',stone)+line('M11 8l70 64',brass,.7)))+
        (back?path('M-11 65 0 58 11 65Z',none,brass,1.22):oval(0,62,11,3.8,none,brass,1.3))+
        path('M-3 62 0 60 3 62 0 64Z',red,none);
    }
    return water(88)+tint(.55,guide('M117 8v156M312 8v156M24 82H409M214 23v134'))+
      at(44,100,tree,.71)+group('translate(390 68) scale(.64 -.64)',tree)+
      at(117,82,circular+sun(0,-24,8,49)+bridge(false))+at(312,82,triangle+
        line('M0-51v32',brass,.85)+path('M-4-19h8L0-7Z',ink,brass,.8)+bridge(true))+
      at(166,29,birds,.6)+line('M205 82h18m-9-5v10',brass,.75)+dot(214,82,1.3,red);
  }

  function highWater() {
    // A section along the silver. The little brass weight at the masthead
    // hangs directly over the visitor's mark on the survey floor.
    const pier=path('M0 0H44V8Q10 10 10 50V118H0ZM88 0H44V8Q78 10 78 50V118H88Z',stone)+
      path('M7 118V49A37 44 0 0 1 81 49V118',none,brass,1.3)+
      hatch([0,47],[0,116],[7,44],[7,113],20)+line('M0 51H10M78 51H88M0 110H10M78 110H88');
    const craft=path('M-65 8Q0-3 65 8L53-5Q0-11-55-5Z',red,rust)+
      path('M-65 8Q-12 2 65 8Q8 16-65 8',stone)+
      line('M-58 2Q0-7 58 2M-53 4Q0-3 53 4',gilt,1.1)+
      line('M0 8V100M-60 8 0 93 58 8M-49 14 43 14M-32 10 0 86 31 10',ink,.8)+
      path('M-51 17Q-27 21-4 16L-4 89Q-39 62-51 17Z',red,rust,1.1)+
      line(run(8,i=>'M-4 '+(23+i*8)+'Q-'+(24-i)+' '+(25+i*7)+' -'+round(49-i*4.3)+' '+(23+i*7)),gilt,.58)+
      path('M4 17L45 18Q39 47 4 76Z',paper)+hatch([5,18],[5,70],[43,19],[9,70],15,brass)+
      path('M1 92L-18 95 -4 96 1 99Z',red,rust,.62)+dot(0,100,2.1,brass)+
      path('M0 101l2 4-2 4-2-4Z',gilt,brass);
    const wheel=oval(0,0,20,20,paper)+ticks(24,18,2,1,6)+line('M0-15V12',ink,2)+
      dot(0,-11,4.5,red)+dot(0,0,2,brass)+path('M-6 28L0 19 6 28Z',stone);
    return path('M18 25H414V114H18Z',wash,none)+
      group('translate(0 154) scale(1 -1)',water(128))+
      at(25,33,pier)+at(319,33,pier)+line('M19 30H119V151M313 151V30H413',ink,2)+
      at(47,78,birds,.72)+at(359,104,birds,.55)+
      line('M18 151H414M43 155H389M119 151 80 162M313 151 352 162')+
      at(216,27,craft)+guide('M216 10V164M118 114H313')+
      at(151,123,wheel)+at(281,123,wheel)+
      oval(216,151,32,5,none,brass)+oval(216,151,23,3)+at(206,151,visitor,.61)+
      dot(216,151,2.1,red)+line('M213 151h6m-3-3v6',red,1);
  }

  IP.folio={
    A:{
      title:'The Loose End',
      clue:'Follow your double in the rust scarf through the red frame.',
      body:'I slowed to give the visitor a little room. The distance between us held, down to the last paving stone. Even the loose end of my scarf was ahead of me.',
      svg:leaf(echo())
    },
    B:{
      title:'A Rubbing',
      clue:'Circle the chapel and study the seal on its back wall.',
      body:'I took a rubbing of the little seal on the seaward wall. Three straight lengths of brass, each laid neatly over the next. The paper came away quite flat.',
      svg:leaf(chapel())
    },
    C:{
      title:'A Measure of Sky',
      clue:'Look straight up through the spiral stair in the nave.',
      body:'I counted twenty-three treads before the red one came round again. The patch of sky at the centre was just large enough for a swallow to cross in a single stroke.',
      svg:leaf(nave())
    },
    D:{
      title:'The Short Way Down',
      clue:'Walk a whole turn around the pendulum, ascending or descending.',
      body:'From the upper landing I could drop a coin into the print of my own heel. In the margin of the plan I drew a short vertical line for the walk home.',
      svg:leaf(ascent())
    },
    E:{
      title:'An Afternoon by Hand',
      clue:'Turn the model court and its sun to meet both brass marks.',
      body:'I turned the model by its rim. The little sun travelled a whole afternoon in the breadth of my thumb and came to rest with its light on the doorstep.',
      svg:leaf(cabinet())
    },
    F:{
      title:'A Speck of Dust',
      clue:'Look up from inside the model court to find both red suns.',
      body:'A brass bead hangs beneath each sun. I kept brushing at the smaller one with my sleeve, thinking a speck of dust had settled on the page.',
      svg:leaf(innerCourt())
    },
    G:{
      title:'The Pinprick',
      clue:'Stand on the triangle at the far end of the bridge and look back.',
      body:'My compass left a pinprick in the paper. Coming back, I drew three straight lines around it. I have kept both drawings. The water is level in each.',
      svg:leaf(interval())
    },
    H:{
      title:'High Water',
      clue:'Set both suns to noon in the Silver Loggia. Inside the reflection, look up between the two dials.',
      body:'A lead hung from the masthead, sounding the depth of the air. I counted four thwarts, one still pale from the saw. I shall look for that plank when I get back to the court.',
      svg:leaf(highWater())
    }
  };
})();

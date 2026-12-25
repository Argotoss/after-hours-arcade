/* The Sunhouse, looking east through the palm court. All distances on the
 * canvas are CSS pixels. The horizon and terrace follow the playing area. */
'use strict';
window.SunhouseLand = (() => {
  const {PI, sin, cos, sqrt, abs, min, max} = Math;
  const tau = 2 * PI;

  function paint(c, {W,H,h,u,small}){
    c.save();
    try {
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      c.lineCap = c.lineJoin = 'round';
      c.setLineDash([]);
      c.shadowColor = 'transparent';
      c.fillStyle = '#061b24';
      c.fillRect(-1,-1,W+2,H+2);
      if(!(W>0 && H>0 && h>0 && u>0))return;
      const cx = W/2, sy = .36*h, sea = .455*h, sill = .642*h;
      const unit = min(u, W/540, h/450);
      // Bound the density of repeated details on very shallow viewports.
      const pitch = max(unit,W/2200);
      const sun = min(h*.057, W*.067);
      // Local seeds keep the plants and the distant topography fixed when
      // the number of tiles, reflections or dust motes changes.
      let seed = 0;
      const rand = () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
      const r = (a,b) => a+(b-a)*rand();
      const pick = a => a[Math.floor(rand()*a.length)];
      const grad = (g,colors) => {
        colors.forEach((v,i)=>g.addColorStop(Array.isArray(v)?v[0]:i/(colors.length-1),Array.isArray(v)?v[1]:v));
        return g;
      };
      const linear = (x,y,X,Y,colors) => grad(c.createLinearGradient(x,y,X,Y),colors);
      const vert = (a,b,colors) => linear(0,a,0,b,colors);
      const across = (a,b,colors) => linear(a,0,b,0,colors);
      function rect(x,y,w,b,f){
        c.fillStyle=f; c.fillRect(x,y,w,b);
      }
      function ink(f,s,w){
        if(f){ c.fillStyle=f; c.fill(); }
        if(s){ c.strokeStyle=s; c.lineWidth=w; c.stroke(); }
      }
      function oval(x,y,a,b,f,rot=0,s,w=1){
        c.beginPath(); c.ellipse(x,y,a,b,rot,0,tau); ink(f,s,w);
      }
      function line(x,y,X,Y,s,w=1){
        c.beginPath(); c.moveTo(x,y); c.lineTo(X,Y); ink(null,s,w);
      }
      function shape(a,f,s,w=1){
        c.beginPath(); c.moveTo(a[0],a[1]);
        for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
        if(f)c.closePath();
        ink(f,s,w);
      }
      const paths=new Map();
      function path(d,f,s,w=1){
        let p=paths.get(d);
        if(!p){ p=new Path2D(d); paths.set(d,p); }
        if(f){ c.fillStyle=f; c.fill(p); }
        if(s){ c.strokeStyle=s; c.lineWidth=w; c.stroke(p); }
      }
      function place(x,y,sx,sy,rot,draw){
        c.save(); c.translate(x,y); c.rotate(rot); c.scale(sx,sy); draw(); c.restore();
      }
      function haze(x,y,a,b,colors){
        place(x,y,a,b,0,()=>{
          rect(-1,-1,2,2,grad(c.createRadialGradient(0,0,0,0,0,1),colors));
        });
      }
      function glint(x,y,z,col){
        place(x,y,z,z,0,()=>path('M0 -1Q.06 -.05 .76 0Q.06 .05 0 1Q-.06 .05 -.76 0Q-.06 -.05 0 -1Z',col));
      }
      function both(draw){
        for(let i=0;i<2;i++)place(i*W,0,i?-1:1,1,0,()=>draw(i));
      }

      function morning(){
        seed=1296;
        rect(0,0,W,sill+2,vert(0,sea,[
          [0,'#051b2a'],[.28,'#153346'],[.48,'#58507b'],[.64,'#ac7395'],
          [.78,'#ed9588'],[.92,'#ffb679'],[1,'#ffdb9c']
        ]));
        haze(cx,sy,.43*W,.279*h,['#ffd176','#ffb56899','#ff976900']);
        haze(cx,sy,sun*3.1,sun*3.1,['#ffe692','#ffba5370','#ffac5100']);
        // Feathered shafts in the upper air, before the clouds.
        for(let i=0;i<35;i++){
          const a=r(-PI,0),b=a+r(.006,.1),q=r(.2,.52)*h;
          const x=cx+q*cos(a),y=sy+q*sin(a);
          shape([cx,sy,x,y,cx+q*cos(b),sy+q*sin(b)],linear(cx,sy,x,y,['#ffef9f32','#ffeab300']));
        }
        for(const [x,y,a,b] of [
          [.14,.27,.15,.027],[.81,.247,.155,.018],[.335,.302,.093,.014],
          [.661,.342,.092,.008],[.2,.358,.192,.019],[.87,.375,.148,.026],
          [.395,.392,.098,.006],[.56,.425,.135,.009]
        ]){
          const light=y>.33;
          place(x*W,y*h,a*W,b*h,r(-.028,.01),()=>{
            for(let i=0;i<26;i++){
              const p=r(-.93,.93),v=(1-p*p)*r(.11,.83),t=r(-.26,.27);
              const w=r(.09,.42);
              oval(p,t-v*.35,w,v*.72,light?'#ffd49666':'#ffa59470');
              oval(p,t-v*.54,w,v*.69,light?'#dc808361':'#85568762');
            }
            for(let i=0;i<14;i++)oval(r(-1,1),r(.3,.96),r(.04,.44),r(.025,.073),'#ffe59564');
          });
        }
        place(cx,sy,sun,sun,0,()=>{
          oval(0,0,1.52,1.52,null,0,'#ffe9a46e',.019);
          oval(0,0,1.26,1.26,null,0,'#fff5bfad',.021);
          for(let i=0;i<48;i++){
            const a=i*tau/48,t=i%6===0?1.72:1.415;
            line(1.33*cos(a),1.33*sin(a),t*cos(a),t*sin(a),'#fff4ba91',.025);
          }
          oval(0,0,1,1,vert(-1,1,['#fffdec','#fff7bf','#ffe095']),0,'#fff7cb',.034);
          for(let i=0;i<18;i++){
            const y=r(.22,.96),v=sqrt(1-y*y);
            oval(r(-.68,.68)*v,y,v*r(.04,.32),r(.004,.023),'#fffce658');
          }
        });
        // The narrow opening between the headlands is a path of light.
        rect(0,sea,W,sill-sea+2,vert(sea,sill,[
          [0,'#ffd7a0'],[.24,'#df9791'],[.56,'#877b95'],[1,'#316476']
        ]));
        haze(cx,sea+.044*h,.17*W,.12*h,['#ffefafcc','#ffbc7855','#ffd99000']);
        for(let i=0;i<(small?290:690);i++){
          const t=rand(),hot=i%3===0;
          const x=hot?cx+(rand()+rand()-1)*W*(.035+.084*t):rand()*W;
          const y=sea+t*(sill-sea),size=(.48+t)*unit;
          oval(x,y,r(1,21)*size,r(.2,1.08)*size,hot?pick(['#fff9bcd9','#ffdf91b5','#ffd68b83']):pick(['#704e8050','#fff2c94f','#45628246']));
        }
      }

      // Each headland is drawn from the outer edge towards the sun. The
      // steep faces have broken flutes, with moss catching the light above.
      function island(nodes,base,top,foot,light,depth){
        const bottom=base*h,end=nodes[nodes.length-1][0]*W;
        const contour=[],samples=[];
        let noise=0;
        for(let i=1;i<nodes.length;i++){
          const [a,b]=nodes[i-1],[x,y]=nodes[i];
          const n=Math.ceil((x-a)*W/(2.7*pitch));
          for(let j=0;j<n;j++){
            const t=j/n,v=t*(.35+.65*t*(3-2*t));
            noise=noise*.64+r(-1,1)*unit*(depth+.75);
            const px=(a+(x-a)*t)*W,py=(b+(y-b)*v)*h+noise;
            contour.push(px,py);
            samples.push([px,py,(y-b)/(x-a)]);
          }
        }
        oval(end*.5,bottom+1,end*.53,unit*(2+depth),foot+'7a');
        shape([...contour,end,bottom,0,bottom],vert(min(...nodes.map(n=>n[1]))*h,bottom,[top,foot]));
        c.save(); c.clip();
        for(const [x,y,slope] of samples){
          if(rand()>.36)continue;
          const l=(bottom-y)*r(.3,1.3),b=unit*r(1,11),lean=l*r(.016,.33);
          shape([x-b,y-2*unit,x+b,y-2*unit,x+b+lean*.27,y+l*.4,x+lean,y+l,x-b*.37,y+l*.5],
            slope>0?light+'34':foot+'64');
          if(depth>0)line(x,y,x+lean*.7,y+l*.71,pick([light+'26',top+'77']),r(.38,1.5)*unit);
        }
        rect(0,bottom-.04*h,end,.04*h,vert(bottom-.04*h,bottom,['#f9b78c00','#ffc99230']));
        c.restore();
        for(const [x,y,slope] of samples){
          const a=unit*r(.55,1.8)*(.74+depth*.7);
          if(depth && rand()>.26){
            oval(x,y,a*1.54,a,top);
            if(rand()>.45)oval(x+a*.54,y-a*.6,a*.8,a*.41,light+'61',-.28);
          }else if(slope>0)oval(x,y,a,a*.55,light+'9a');
        }
        for(let j=0;j<20;j++){
          oval(end*r(.15,1.04),bottom+r(0,7)*unit,r(2,26)*unit,r(.28,1)*unit,pick([foot+'4b',light+'4f']));
        }
      }
      function cascade(x,start,end,wide){
        const y=start*h,drop=(end-start)*h,w=wide*min(unit,W/850);
        x*=W;
        haze(x,y+drop*.68,w*2.7,drop*.68,['#ffe0b864','#eee2c600']);
        for(let i=0;i<13;i++){
          const a=x+r(-.55,.55)*w,t=r(.79,1.02),s=w*r(.04,.21);
          c.beginPath(); c.moveTo(a-.29*w,y+unit);
          c.bezierCurveTo(a+.49*w,y-unit,a-.03*w,y+.22*drop,a+.14*w,y+.56*drop);
          c.lineTo(a+r(-.33,.75)*w,y+drop*t);
          ink(null,vert(y,y+drop,[i%3?'#ffe5aeae':'#fff4d8','#a6e2dba9','#eefbeb39']),s);
        }
        for(let i=0;i<38;i++){
          const b=r(.64,1),v=w*(b-.6)*3;
          oval(x+r(-v,v),y+drop*b,r(.11,.34)*w,r(.06,.3)*w,'#fff2d52b');
        }
        haze(x,end*h,w*4.8,w*1.15,['#ffe8baa3','#fff1d000']);
      }
      function islands(){
        seed=782;
        both(side=>{
          island(side?
            [[0,.31],[.22,.33],[.29,.389],[.331,.366],[.352,.381],[.377,.415],[.407,.398],[.43,.414],[.446,.44],[.478,.444],[.514,.459]]:
            [[0,.32],[.225,.356],[.324,.402],[.351,.389],[.38,.422],[.414,.408],[.438,.423],[.452,.444],[.469,.437],[.511,.459]],
            .46,'#c28091','#ffbd87','#ffe099',0);
          island(side?
            [[0,.32],[.18,.346],[.24,.302],[.259,.304],[.287,.361],[.313,.369],[.33,.415],[.358,.43],[.37,.413],[.392,.408],[.414,.447],[.448,.462],[.46,.486]]:
            [[0,.3],[.164,.357],[.212,.327],[.246,.354],[.271,.351],[.284,.396],[.316,.432],[.343,.407],[.369,.416],[.389,.456],[.426,.46],[.451,.486]],
            .486,'#94648a','#df9594','#ffc093',1);
          island(side?
            [[0,.332],[.14,.28],[.181,.312],[.216,.401],[.254,.39],[.27,.36],[.296,.35],[.315,.396],[.322,.46],[.335,.467],[.355,.5],[.388,.511],[.394,.53]]:
            [[0,.321],[.082,.302],[.15,.283],[.177,.306],[.197,.366],[.255,.367],[.28,.395],[.29,.458],[.305,.472],[.319,.462],[.343,.486],[.36,.512],[.392,.53]],
            .53,'#544f78','#ae748a','#ffb686',2);
          if(side){
            cascade(.303,.372,.529,7); cascade(.292,.355,.529,3);
          }else{
            cascade(.263,.373,.53,10); cascade(.275,.386,.524,3.8);
          }
          for(let i=0;i<24;i++){
            oval(r(.19,.438)*W,r(.491,.541)*h,r(9,75)*unit,r(.46,3.7)*unit,'#ffd9ae24',-.019);
          }
          island(side?
            [[0,.311],[.119,.354],[.175,.452],[.222,.447],[.236,.466],[.256,.526],[.298,.539],[.325,.566],[.362,.583]]:
            [[0,.338],[.124,.381],[.159,.418],[.179,.464],[.212,.485],[.236,.549],[.278,.538],[.296,.557],[.343,.583]],
            .583,'#244958','#557280','#ffb977',3);
          if(side)cascade(.232,.463,.579,5.5);
          for(let j=0;j<12;j++){
            const x=W*r(.1,.22),y=h*(.51+(x/W-.1)*.52),z=r(17,68)*unit;
            place(x,y,z,z,r(-.25,.25),()=>{
              path('M-.04 0Q.18 -.69 0 -1Q.22 -.68 .035 0Z','#244653');
              for(let i=0;i<8;i++){
                place(0,-1,i%2?1:-1,r(.68,1.2),r(-.6,.6),()=>{
                  path('M0 0Q.26 -.22 .42 .14Q.19 -.06 0 0','#203f50');
                });
              }
            });
          }
          island([[0,.395],[.104,.458],[.189,.523],[.24,.577],[.293,.594],[.324,.622]],
            .622,'#153e4c','#1d4954','#7bb190',3);
        });
        haze(cx,.45*h,.264*W,.121*h,['#ffdb9561','#ffbc8300']);
        for(const [x,y,k,a] of [[.562,.316,.84,-.19],[.589,.294,.56,.27],[.605,.328,.47,-.09],[.426,.387,.5,.14]]){
          const z=k*unit*(small?.74:1);
          place(x*W,y*h,z,z,a,()=>{
            path('M-11 -4Q-4 -5 0 0Q4 -6 11 -5Q4 -4 1 1L2 3L-1 2Q-4 -3 -11 -4Z','#73475c');
          });
        }
      }

      function glasshouse(){
        const spring=h*.421,rx=W*(small?.415:.367),ry=h*.288;
        const pier=cx-rx,bandX=min(.034*W,38*unit),bandY=.045*h;
        const brass=vert(.095*h,.64*h,[
          [0,'#506358'],[.24,'#c28756'],[.46,'#ffcb7e'],[.73,'#946145'],[1,'#366062']
        ]);
        const shine=vert(.08*h,sill,['#9d8760','#ffda8b','#ffe39c','#a27a61']);
        const bronze=vert(.1*h,sill,['#082c38','#2e4550','#514251','#173844']);
        function arch(a,b,base=sill){
          c.beginPath(); c.moveTo(cx-a,base); c.lineTo(cx-a,spring);
          c.ellipse(cx,spring,a,b,0,PI,tau); c.lineTo(cx+a,base);
        }
        function rib(a,b,size){
          arch(a,b);
          for(const [w,col] of [[size+1.5,'#082431'],[size,brass],[size*.7,bronze],[size*.21,'#ba814f']]){
            ink(null,col,w*unit);
          }
          arch(a-size*.41*unit,b-size*.41*unit);
          ink(null,shine,.94*unit);
        }
        // Three curved rings of roof glass. A rib seen nearly end-on is
        // narrow at the crown but spreads into the side aisles.
        const ring=(t,k)=>[cx+(rx+k*bandX)*cos(t),spring+(ry+k*bandY)*sin(t)];
        const count=small?12:22;
        for(let i=0;i<count;i++){
          const a=PI+i*PI/count,b=a+PI/count;
          const p=ring(a,0),q=ring(b,0),P=ring(a,11),Q=ring(b,11);
          shape([...p,...P,...Q,...q],i%2?'#0c404d99':'#08273b94');
          line(...p,...P,'#0c2938',5.5*unit);
          line(...p,...P,'#9b7955',1.33*unit);
          // A narrow pane of bottle glass with a gilded almond at its heart.
          const mid=(a+b)/2;
          c.beginPath(); c.moveTo(...ring(a,.91));
          c.bezierCurveTo(...ring(a,.39),...ring(mid,.39),...ring(mid,.05));
          c.bezierCurveTo(...ring(mid,.39),...ring(b,.39),...ring(b,.91));
          c.quadraticCurveTo(...ring(mid,1.08),...ring(a,.91));
          ink(i%2?'#1e99764d':'#4c8f9257','#f9bb7490',unit);
          const [x,y]=ring(mid,.51);
          const size=min(7*unit,.011*h);
          place(x,y,size,size,Math.atan2(ry*cos(mid),-rx*sin(mid)),()=>{
            path('M-1.6 0Q0 -.99 1.6 0Q0 .99 -1.6 0Z','#1b675f','#d2935a',.19);
            oval(0,0,.32,.32,'#ffce87');
          });
        }
        for(const k of [6.9,3.55,1])rib(rx+bandX*k,ry+bandY*k,k===1?4:6.5);

        arch(rx,ry); c.closePath();
        ink(across(pier,W-pier,[[0,'#16797e42'],[.22,'#70839211'],[.5,'#f7ad6800'],[.8,'#9097930d'],[1,'#177e863e']]));
        c.save(); c.clip();
        for(const [x,w] of [[.103,.073],[.195,.012],[.292,.028],[.66,.08],[.753,.016],[.825,.043]]){
          const d=min(.165*W,.29*h);
          shape([x*W,0,(x+w)*W,0,(x+w)*W-d,sill,x*W-d,sill],
            vert(.16*h,sill,['#ecfcd21b','#dafff514','#fee69a00']));
        }
        c.restore();

        // The middle three lights have much finer leading. Leave an
        // uninterrupted view from the crest of the central light to the sea.
        const inner=rx*.704, rise=ry*.802,span=rx-inner;
        arch(inner,rise); ink(null,'#3344538a',3.3*unit); ink(null,'#f4c888b8',1.06*unit);
        arch(inner-5*unit,rise-5*unit,spring); ink(null,'#ffe8ac7d',.87*unit);
        both(()=>{
          const x=pier+span*.5,y=spring-.029*h;
          c.beginPath(); c.moveTo(pier,y);
          c.ellipse(x,y,span*.5,.135*h,0,PI,tau);
          ink(null,'#284251b3',3*unit); ink(null,'#dfa865',1.25*unit);
          line(x,y-.135*h,x,spring-.223*h,'#b28e6f',1.8*unit);
          line(x,spring-.135*h-.03*h,x,sill,'#35465850',1.27*unit);
          const dx=span*.43;
          c.beginPath(); c.moveTo(pier,y);
          c.bezierCurveTo(pier,y-.227*h,pier+dx,spring-.263*h,cx,spring-rise);
          ink(null,'#f7c8838c',1.35*unit);
          for(const a of [.518,.646,.797,1.04,1.305]){
            const p=ring(PI+a,0);
            const q=[cx-inner*cos(a),spring-rise*sin(a)];
            line(...p,...q,'#384a55a1',2.4*unit);
            line(...p,...q,'#fac886b3',.9*unit);
            const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);
            place(...p,l/100,min(unit,l/86),Math.atan2(dy,dx),()=>{
              path('M7 0C27 -1 40 -17 74 0C40 17 27 1 7 0Z','#788f7f5e','#f9cf8896',1.25);
              path('M30 0Q41 -8 60 0Q41 8 30 0Z','#247a778a','#edd08c',1);
              oval(84,0,2.4,2.4,'#ffe7a7');
            });
          }
          // Edge of the next aisle, falling away out of view.
          c.beginPath(); c.moveTo(-2,.202*h); c.bezierCurveTo(pier*.66,.206*h,pier*.83,.297*h,pier*.83,spring);
          c.lineTo(pier*.83,sill); ink(null,'#102b38',6*unit); ink(null,brass,2.1*unit);
        });
        rib(rx,ry,11);
        arch(rx-9*unit,ry-8*unit); ink(null,'#dca366b0',1.3*unit);

        // Gilt keystone and the opening fronds of a tree fern.
        const k=min(unit,h/655);
        place(cx,spring-ry,k,k,0,()=>{
          for(const dir of [-1,1])place(0,0,dir,1,0,()=>{
            path('M0 26C1 8 15 3 24 6S35 22 24 21C15 21 17 10 23 14M7 10Q18 -8 42 0Q21 -2 17 5',null,'#dca05f',1.65);
            path('M4 23Q16 10 35 27Q17 17 4 23Z','#b3804e');
          });
          path('M0 -21L10 0Q4 19 0 29Q-4 19 -10 0Z','#193747','#ce9050',2);
          path('M0 -9L5 1L0 14L-5 1Z','#459385','#ffd184',1.24);
          oval(0,33,2.4,2.4,'#ffd475');
        });
        both(()=>{
          const b=unit*8;
          rect(pier-b,spring,2*b,sill-spring,across(pier-b,pier+b,
            ['#0d2131','#77604a','#2e5252','#113540','#674e44','#b1804e','#f9bf77','#42393e']));
          for(const [y,s] of [[spring-.017*h,1.35],[spring+.019*h,1.17],[sill-.09*h,1.18],[sill-.043*h,1.6]]){
            rect(pier-b*s,y-4*unit,b*2*s,8*unit,'#152e38');
            rect(pier-b*s,y-3.5*unit,b*2*s,2.2*unit,brass);
            rect(pier-b*s,y+1.7*unit,b*2*s,unit,'#fac57f');
          }
          const sc=min(unit,span/85,h/495);
          place(pier,spring,sc,sc,0,()=>{
            path('M-10 -58Q-10 -36 -2 -32Q11 -51 14 -76Q19 -44 9 -23Q14 -29 30 -28Q15 -16 8 -4H-7Z','#193d45','#d59d5e',1.6);
            path('M3 -15Q10 -38 12 -52Q4 -42 3 -15M-3 -16Q-15 -42 -30 -40Q-11 -27 -3 -16','#57a189','#f2bf75',1.05);
            const scroll='M6 48C12 3 59 12 57 -25C56 -53 19 -50 24 -28C26 -16 43 -19 40 -29Q39 -34 35 -31M8 35C14 -12 66 8 70 -61';
            path(scroll,null,'#142d37',4.6); path(scroll,null,'#ce9353',2.2);
            path('M18 9Q29 -3 39 -5Q23 -5 18 9M49 -5Q59 -11 61 -28Q70 -14 49 -5Z','#589782','#f6c884',1.33);
            path('M0 -15L10 -5L0 18L-10 -5Z','#10353d','#e2a35a',1.8);
            oval(0,-3,3.8,6,'#43a895',0,'#ffd98e',1);
          });
        });
      }

      function terrace(){
        seed=1724;
        const rail=.574*h,foot=sill-.011*h;
        const count=max(8,Math.round(W/(39*pitch))),step=W/count;
        const stone=across(0,W,['#28414b','#74535b','#a7695d','#684f5a','#173a45']);
        const rim=across(0,W,['#75796b','#d8996a','#ffd188','#d89368','#737063']);
        for(let i=0;i<count;i++){
          const x=(i+.5)*step,sign=x<cx?1:-1;
          place(x,rail,sign*min(unit,step/30),(foot-rail)/38,0,()=>{
            path('M-10 0H10V6H6C1 15 11 18 10 24Q10 30 6 31V34H11V39H-11V34H-6V31Q-10 30 -10 24C-11 18 -1 15 -6 6H-10Z',
              across(-10,10,['#1d3946','#5f4b57','#895d5b','#bc825e','#efb675']));
            path('M-7 11Q-1 14 7 11M-8 30Q0 32 8 30M-10 35H10',null,'#3f3746',1.8);
            path('M5 15Q10 21 9 25M7 31L7 35',null,'#ffd991',1.4);
          });
        }
        for(const y of [rail,foot]){
          const t=.008*h;
          rect(0,y-t,W,t*2.7,'#25323e');
          rect(0,y-.48*t,W,t*1.35,stone);
          rect(0,y-t,W,.56*t,rim);
          rect(0,y+.87*t,W,.18*t,'#e1a56a9e');
        }
        both(()=>{
          for(const [x,a] of [[W*(small?.085:.133),1],[W*.309,.71]]){
            const w=17*unit*a;
            rect(x-w,rail-4*unit,2*w,sill-rail+4*unit,across(x-w,x+w,['#34414a','#795559','#ad725e','#f4bd75']));
            const inset=foot-rail-12*unit;
            rect(x-w*.68,rail+8*unit,w*1.24,inset,'#513d4aba');
            place(x-w*.06,rail+8*unit,w/20,inset/30,0,()=>{
              path('M0 26Q-1 18 -10 12Q-2 12 0 18Q2 12 10 12Q1 18 0 26M0 15Q-6 7 0 3Q6 7 0 15Z','#da9666');
            });
            for(const y of [rail-.005*h,foot]){
              rect(x-1.23*w,y-3*unit,2.46*w,8*unit,'#303342');
              rect(x-1.23*w,y-4*unit,2.46*w,5*unit,vert(y-4*unit,y+unit,['#efb372','#845653']));
            }
          }
        });
        // Fired clay, a narrow band of malachite, then lozenge inlays.
        const end=.89*h;
        rect(0,sill,W,end-sill,vert(sill,end,['#854955','#b56750','#704450','#163842']));
        const tiles=max(8,Math.ceil(W/(44*pitch))),size=W/tiles;
        const X=(i,t)=>cx+i*size*(1+t*1.91);
        const Y=t=>sill+(end-sill)*t;
        const rows=[0,.062,.105,.212,.375,.63,1];
        for(let j=1;j<rows.length;j++){
          const a=rows[j-1],b=rows[j],t=(a+b)/2;
          for(let i=-Math.ceil(tiles/2);i<tiles/2;i++){
            const corners=[X(i,a),Y(a),X(i+1,a),Y(a),X(i+1,b),Y(b),X(i,b),Y(b)];
            if(corners[0]>W||corners[2]<0)continue;
            shape(corners,j===2?'#285458':pick(['#964c4bc4','#c67750cd','#c5835dc4','#a45a53e3','#ad6856b8']),'#573d46c9',unit*1.27);
            line(X(i,a)+unit,Y(a)+unit,X(i+1,a)-unit,Y(a)+unit,'#ffb87582',unit);
            if(j===3||j===5){
              const points=f=>[X(i+.5,t-f*(b-a)),Y(t-f*(b-a)),X(i+.5+f,t),Y(t),X(i+.5,t+f*(b-a)),Y(t+f*(b-a)),X(i+.5-f,t),Y(t)];
              shape(points(.39),'#456261','#edac70',1.34*unit);
              shape(points(.18),'#df965e');
            }
          }
        }
        for(let j=0;j<320;j++){
          oval(rand()*W,r(sill,.79*h),r(.3,5)*unit,r(.28,.92)*unit,pick(['#ffd29350','#462e4233']));
        }
        rect(0,sill,W,end-sill,across(0,W,['#06263bd6','#2f344c63','#ffb5543a','#24334768','#051f31db']));
        both(()=>{
          for(const x of [.13,.242,.31,.388,.458]){
            shape([W*x,sill,W*x+5*unit,sill,W*(x*1.96-.48)+22*unit,end,W*(x*1.96-.48),end],'#272e453d');
          }
        });
        haze(cx,sill,.23*W,.13*h,['#ffc16b56','#ff9d5700']);
      }

      function sunlight(){
        seed=17035;
        for(const sign of [-1,1]){
          for(let j=0;j<9;j++){
            const x=cx+sign*r(.055,.61)*W,y=r(.66,.8)*h,b=r(.003,.073)*W*sign;
            shape([cx-sun*.33,sy,cx+sun*.33,sy,x+b,y,x,y],
              vert(sy,y,['#ffef9e0a','#ffda8230','#ffd57e00']));
          }
        }
        for(let j=0;j<(small?70:170);j++){
          const x=r(.055,.945)*W,y=r(.216,.755)*h,z=r(.28,1.43)*unit;
          if(abs(x-cx)<sun*1.6 && abs(y-sy)<sun*1.6)continue;
          if(j%8===0)haze(x,y,8*z,8*z,['#ffce6191','#ffbc4500']);
          if(j%13===0)glint(x,y,z*3.5,'#fff8c6');
          else oval(x,y,z,z,pick(['#fff9c797','#ffca638f','#fff6c1ee']));
        }
      }

      // A folded blade. The light side stops at the midrib, so even the
      // smallest leaves have two planes of colour.
      const leaves=[
        ['#082731','#104148','#276556','#65a477'],
        ['#0a3841','#13605b','#378775','#a0bf70'],
        ['#092d3b','#10505a','#25827c','#80c89d'],
        ['#0a212e','#0f3340','#195052','#3a816b'],
        ['#102f39','#285a4c','#59904f','#dfbf65']
      ];
      function blade(x,y,len,wide,a,p,detail=false){
        const [dark,base,lit,vein]=leaves[p];
        place(x,y,len/100,wide/50,a,()=>{
          path('M0 0C11 -17 40 -43 100 0Q39 40 0 0Z',across(0,100,[dark,base,lit]));
          path('M0 0C11 -17 40 -43 100 0Q49 -7 0 0Z',across(0,100,[base,lit,vein+'bd']));
          if(detail){
            for(let i=0;i<6;i++){
              const t=i*.13+.1,b=sin((t+.1)*PI);
              for(const side of [-1,1]){
                const x=t*88;
                c.beginPath(); c.moveTo(x,-b*3);
                c.quadraticCurveTo(x+7,-b*4+side*7,x+23,b*side*15-2);
                ink(null,vein+'66',.94);
              }
            }
          }
          path('M0 0Q48 -8 97 -1',null,vein+'cb',detail?1.32:1.9);
        });
      }
      function splitLeaf(x,y,len,angle,p,flip){
        const [dark,base,lit,vein]=leaves[p];
        place(x,y,len/100,len/100*flip,angle,()=>{
          const leaf=new Path2D('M0 0C-35 -13 -14 -49 18 -44Q24 -44 26 -40Q13 -21 10 -14Q25 -34 35 -42Q45 -42 52 -35Q33 -18 28 -12Q48 -25 60 -34Q69 -32 76 -24L52 -10Q70 -16 81 -20Q93 -14 103 0C94 3 89 17 75 23L58 12L71 27Q58 35 48 35Q45 26 33 12Q37 27 41 38Q25 47 15 41L9 16Q8 31 8 41C-16 45 -33 15 0 0Z');
          for(const [a,b,l,rot] of [[0,-24,8,-.98],[20,-14,5,-.88],[43,-12,4,-.54],[-5,24,7,1.08],[24,18,8,.95]]){
            leaf.moveTo(a+l*cos(rot),b+l*sin(rot));
            leaf.ellipse(a,b,l,2.1,rot,0,tau);
            leaf.closePath();
          }
          c.fillStyle=linear(-18,20,87,-35,[dark,base,lit]); c.fill(leaf,'evenodd');
          c.strokeStyle=dark; c.lineWidth=1.27; c.stroke(leaf);
          c.clip(leaf,'evenodd');
          path('M-28 9Q13 -8 112 0V-56H-28Z',linear(0,-43,46,9,[vein,lit,base+'52']));
          for(const side of [-1,1]){
            for(const [a,b] of [[1,-10],[4,14],[18,39],[35,60],[55,79],[72,93]]){
              c.beginPath(); c.moveTo(a,-2); c.quadraticCurveTo(b,side*18,b+9,side*(49-.26*b));
              ink(null,vein+'97',1.04);
              c.beginPath(); c.moveTo(a+3,-2); c.quadraticCurveTo(b+3,side*18,b+12,side*(49-.26*b));
              ink(null,dark+'40',1.64);
            }
          }
          for(let i=0;i<47;i++)oval(r(-12,88),r(-40,38),r(.3,1.75),r(.24,.81),vein+'41',r(-.6,.6));
          path('M-1 0Q51 -7 103 0Q36 -3 0 3Z',vein);
          path('M-1 2Q46 -4 96 0',null,dark+'ad',.98);
          oval(18,-5,2.15,1.25,'#d7f0b5ac',-.33);
        });
      }
      function feather(x,y,z,a,p){
        const [,base,lit,vein]=leaves[p];
        place(x,y,z/100,z/100,a,()=>{
          for(let i=1;i<17;i++){
            const t=i/17,X=t*100,Y=-54*t*(1-t),l=(1.04-t*.73)*r(25,39);
            for(const side of [-1,1]){
              const angle=(t-.5)*.8+side*(1.15-.52*t);
              place(X,Y,l/100,side*l/100,angle,()=>{
                path('M0 0Q38 -24 100 7Q63 -2 28 5Q15 6 0 0Z',side<0?lit:base);
                path('M0 0Q34 -9 83 2',null,vein+'84',1.48);
              });
            }
          }
          path('M-3 2Q48 -27 100 0Q48 -24 -2 4Z',vein);
        });
      }
      function trailer(x,y,length,size){
        const phase=r(0,tau),X=t=>x+size*(.6*sin(phase+t*8)+.22*sin(1+t*17));
        c.beginPath(); c.moveTo(X(0),y);
        for(let i=1;i<=38;i++)c.lineTo(X(i/38),y+length*i/38);
        ink(null,'#1b4e47',size*.12); ink(null,'#96ac67',size*.044);
        const n=min(40,Math.ceil(length/(size*.82)));
        for(let j=0;j<n;j++){
          const t=j/n,l=(1.24-.66*t)*size*r(.67,1.27),sign=j%2?1:-1;
          const [,base,lit,vein]=pick(leaves);
          place(X(t),y+t*length,sign*l/22,l/22,-sign*r(.18,.79),()=>{
            path('M0 0C-8 -8 -19 3 0 23C5 16 15 10 11 2Q8 -4 0 0',base);
            path('M0 0Q-3 10 0 23C5 16 15 10 11 2Q8 -4 0 0',lit);
            path('M0 0Q-3 7 0 20M0 4L6 5M0 8L5 11',null,vein+'bf',.81);
          });
        }
        place(X(1),y+length,size/20,size/20,0,()=>{
          path('M0 0C-9 29 20 24 10 13Q5 10 5 15',null,'#9baf71',1.4);
          oval(0,3,1.7,2.5,'#ffde87');
        });
      }
      function bromeliad(x,y,size){
        place(x,y,size,size,0,()=>{
          for(let i=0;i<19;i++){
            const [dark,base,lit,vein]=pick(leaves);
            place(0,1,(i%2?-1:1)*r(.61,1.18),r(.66,1.14),r(-.63,.65),()=>{
              path('M-2 0Q8 -42 25 -40Q43 -38 48 -11Q28 -56 6 1Z',linear(0,0,26,-43,[dark,base,lit]));
              path('M1 0Q17 -66 43 -23',null,vein+'9e',1.23);
            });
          }
          place(0,-8,.86,.92,.19,()=>{
            path('M-3 -1Q6 -29 -1 -70Q10 -38 4 0Z','#bf553a');
            for(let i=0;i<10;i++){
              const size=1-i*.054;
              place(2,-13-i*4.8,i%2?size:-size,size,-.045*i,()=>{
                path('M-4 4Q-4 -9 19 -20Q15 -16 11 -4Q7 3 -4 4Z',linear(-2,3,15,-18,['#922d49','#e75d3e','#ffc462']));
                path('M-2 2Q4 -6 16 -17',null,'#ffbf6e',1);
              });
            }
            path('M3 -56L-1 -73Q7 -68 3 -56Z','#ffbf53');
          });
          for(let j=0;j<5;j++)blade(0,0,r(21,46),r(7,12),r(-.66,.47),j);
        });
      }

      function canopy(){
        seed=6498;
        both(side=>{
          const v=min(unit,W/815);
          // Old aerial roots twist round the outside of the ironwork.
          place(0,0,W,h,0,()=>{
            path('M0 .06Q.172 .11 .276 0H0Z','#081f29');
            path('M-.01 .46C.056 .376 -.015 .225 .157 .084C.053 .149 .06 .202 .03 .13L-.01 .108Z','#0a2b31');
            path('M0 .309Q.041 .181 .15 .124M.041 .23Q.067 .194 .045 .1',null,'#3f6245',.003);
            path('M0 .097Q.12 .241 .257 .064M.061 .1Q.119 .238 .218 .116',null,'#55845c',.0021);
          });
          for(let j=0;j<20;j++){
            const t=j/20;
            const x=t*.216*W,y=h*(.12+.043*sin(t*PI)-.044*t);
            blade(x,y,r(32,87)*v,r(12,28)*v,r(-1.6,2.1),pick([0,2,3]));
          }
          for(const [x,y,length,size] of [
            [.02,.10,.318,16],[.056,.119,side?.175:.223,20],
            [.095,.14,side?.156:.125,17],[.145,.114,side?.081:.126,14],[.189,.109,.064,12]
          ]){
            trailer(x*W,y*h,length*h,size*v);
          }
          feather(-.02*W,.27*h,v*142,-.82,1);
          const x=W*(side?.051:.038),y=h*(side?.289:.343);
          trailer(x,y,.111*h,12*v);
          bromeliad(x,y,v*(side?.84:1.04));
          splitLeaf(.003*W,.19*h,91*v,.74,2,1);
          splitLeaf(.032*W,.14*h,74*v,.36,1,-1);
        });
      }

      function beds(){
        seed=3359;
        // A low crescent of planting opens onto the mosaic at the centre.
        const edge=t=>h*(.783-.172*Math.pow(abs(t*2-1),3.7)+.008*sin(t*21)+.006*cos(t*36));
        c.beginPath(); c.moveTo(0,H);
        for(let i=0;i<=150;i++)c.lineTo(i*W/150,edge(i/150));
        c.lineTo(W,H); c.closePath();
        ink(vert(.658*h,h,['#15434a','#0d3a40','#061c2a']));
        for(let j=0;j<Math.ceil(W/(8*pitch));j++){
          const t=rand(),x=t*W,y=edge(t)+r(-1,15)*unit;
          const size=unit*(.59+Math.pow(abs(2*t-1),3));
          for(let i=0;i<6;i++){
            const len=r(12,46)*size;
            blade(x,y,len,len*r(.15,.43),r(-2.87,-.24),pick([0,1,2,3,3,4]));
          }
        }
        for(let j=0;j<W/(12*pitch);j++){
          const t=rand(),x=t*W,y=edge(t)+r(10,113)*unit;
          for(let i=0;i<4;i++){
            const len=r(25,62)*unit;
            blade(x,y,len,len*r(.21,.56),r(-2.93,-.21),pick([0,0,2,3,3]));
          }
        }
        for(let j=0;j<W/(8*pitch);j++){
          const t=rand(),x=t*W,y=edge(t)+r(-8,37)*unit;
          oval(x,y,r(.56,2.6)*unit,r(.55,1.66)*unit,pick(['#e4ad549c','#84c082a9','#8bc2a38e']),r(-1,1));
        }
        both(side=>{
          const v=min(unit,W/932);
          for(let j=0;j<13;j++){
            const x=W*r(-.02,.16),y=edge(x/W)+r(4,64)*v;
            feather(x,y,r(70,174)*v,r(-2.56,-.27),pick([0,1,2,3]));
          }
          // Tall banana and split philodendron leaves break the line of
          // the parapet at the two ends of the court.
          for(const [x,y,l,b,a,p] of [
            [-.012,.691,205,59,-1.34,0],[.043,.68,149,51,-1.09,1],
            [.009,.711,211,54,-.54,2],[.061,.769,169,44,-.66,4],
            [.082,.786,133,38,-.16,0],[.093,.79,144,56,-.94,1]
          ]){
            blade(W*x,h*y,l*v,b*v,a+r(-.1,.1),p,true);
          }
          const offset=side?.04:0;
          splitLeaf(-.009*W,h*(.587+offset),146*v,side?-.74:-.61,side?1:2,-1);
          splitLeaf(.014*W,h*(.68+offset),141*v,-.24,0,1);
          feather(W*.027,h*.77,177*v,-1.18,1);
          bromeliad(W*(side?.099:.064),h*(side?.704:.661),v*(side?1.09:.93));
          splitLeaf(W*.009,h*.782,v*148,-.39,side?2:1,1);
          splitLeaf(W*.117,h*.848,v*117,-.47,0,-1);
          splitLeaf(W*.044,h*.897,v*142,-.28,3,1);
          for(let i=0;i<5;i++){
            feather(r(0,.176)*W,h*r(.82,.98),r(76,144)*v,r(-2.37,-.21),3);
          }
        });
        rect(0,h*.706,W,H-.706*h,vert(h*.706,h,[
          [0,'#051c2600'],[.22,'#061e2754'],[.43,'#071f2aa6'],[.82,'#061a26e9'],[1,'#061b24']
        ]));
      }

      function finish(){
        seed=406;
        // Dry flecks in the wash, beneath the garden's common paper grain.
        for(let i=0;i<min(3200,W*h/250);i++){
          const x=W*rand(),y=h*r(.12,.85);
          const l=r(.3,2.8)*unit;
          line(x,y,x+l,y+r(-.4,.4)*unit,pick(['#ffe5a824','#fff1d01f','#07294519']),r(.41,1.08)*unit);
        }
        rect(0,0,W,h,across(0,W,[
          [0,'#0218246b'],[.12,'#071c2b13'],[.31,'#031e2900'],[.72,'#031e2900'],[.91,'#061b2914'],[1,'#02162470']
        ]));
        // A deep petrol glaze over the roof keeps the ivory controls legible.
        const top=100,fade=max(top+.085*h,.235*h);
        rect(0,0,W,fade,vert(0,fade,[
          [0,'#041626f5'],[top*.69/fade,'#061d2acb'],[top/fade,'#071e30a4'],[1,'#071d2b00']
        ]));
      }

      morning();
      islands();
      glasshouse();
      terrace();
      sunlight();
      canopy();
      beds();
      finish();
    } finally {
      c.restore();
    }
  }

  return {paint};
})();

/* The atlas is drawn entirely in ink, washes and small, reusable pen strokes.
   Only terrain is baked. Banners, villages, frontiers and roads remain live. */
(function (root) {
  "use strict";
  const {mix, clamp, random, distance, hash} = root.Geography;
  const TAU=Math.PI*2;
  const canvas=(w,h)=>{const a=document.createElement('canvas'); a.width=w; a.height=h; return a;};
  const ink='#423d2d', ochre='#b67a37';
  function paint(c,fill,line,width=1) {
    if (fill) {c.fillStyle=fill; c.fill();}
    if (line) {c.lineWidth=width; c.strokeStyle=line; c.stroke();}
  }
  function poly(c,points,fill,line,width) {
    c.beginPath();
    for(let i=0;i<points.length;i+=2) c.lineTo(points[i],points[i+1]);
    if (fill) c.closePath();
    paint(c,fill,line,width);
  }
  function path(c,d,fill,line,width) {
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p);}
  }
  function oval(c,x,y,rx,ry,fill,line,width,rotation=0) {
    c.beginPath(); c.ellipse(x,y,rx,ry,rotation,0,TAU); paint(c,fill,line,width);
  }
  function line(c,x,y,u,v,s,w=1) { c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); paint(c,null,s,w); }
  function smooth(c,pts,stroke,width) {
    c.beginPath();
    c.moveTo(pts[0].x,pts[0].y);
    for(let i=1;i<pts.length-1;i++) {
      const a=pts[i],b=pts[i+1];
      c.quadraticCurveTo(a.x,a.y,(a.x+b.x)/2,(a.y+b.y)/2);
    }
    const p=pts.at(-1); c.lineTo(p.x,p.y);
    paint(c,null,stroke,width);
  }
  function place(c,x,y,sx,sy=sx) {c.save(); c.translate(x,y); c.scale(sx,sy);}
  const sea=[65,139,155];
  const SUN = '#fff4bd';
  const VIEW = {x:-68,y:-64,w:1216,h:856};
  function washes(g,seed) {
    const ratio=1.5, width=VIEW.w*ratio,height=VIEW.h*ratio;
    const a=canvas(width,height), c=a.getContext('2d',{alpha:false});
    const heights=new Float32Array(width*height);
    const image=c.createImageData(width,height), pixels=image.data;
    const {noise,moisture,latitude}=g, rng=random(seed+':washtone');
    for(let j=0,i=0;j<height;j++) {
      const y=j/ratio+VIEW.y;
      for(let k=0;k<width;k++,i++) heights[i]=g.height(k/ratio+VIEW.x,y);
    }
    const greens=[125,167,100], meadow=[194,201,119], gold=[233,201,118],
      desert=[238,188,112], dark=[140,169,135], snow=[221,224,199];
    for(let j=0,i=0;j<height;j++) {
      const y=j/ratio+VIEW.y;
      for(let k=0;k<width;k++,i++) {
        const x=k/ratio+VIEW.x, h=heights[i];
        let r,b,v;
        const grain=(rng()+rng()-1)*13;
        const speckle=noise(x*.19,y*.19)*4;
        const daub=noise(x/27,y/23), water=noise(x/88+30,y/69);
        const fine=grain+speckle+daub*6+water*5;
        if (h>0) {
          const wet=moisture(x,y)+daub*.09+speckle*.014;
          const north=latitude(x,y)+daub*12;
          const t=clamp(wet*2-.55);
          const dry=clamp((.36-wet)*4);
          const edge=clamp(1-h/18);
          const low=clamp((203-north)/92);
          const cold=clamp((129-north)/54);
          const grainy = (heights[i-width*3-3]-heights[i+width*3+3])||0;
          const shadow=clamp(grainy*1.35,-15,14);
          const light=shadow+fine*1.3+noise(x/14,y/13)*5+clamp((h-58)*.11,-3,7);
          const terrace= h>17 && Math.abs((h+daub*10)%24-12)<.8 ? 5:0;
          function channel(q) {
            let tone=mix(meadow[q],greens[q],t);
            tone=mix(tone,mix(gold[q],desert[q],clamp(.32+daub*.6)),dry);
            tone=mix(tone,dark[q],low*.87);
            return mix(mix(tone,snow[q],cold),[242,218,153][q],edge*.92)+light-terrace;
          }
          r=channel(0);v=channel(1);b=channel(2);
          if(h<1.6){ r+=26; v+=20; b+=10; }
          if(h<.55){ r-=70; v-=62; b-=39; }
        } else {
          const shore=clamp(1+h/45);
          const sand=clamp(1+h/12);
          const tide=noise(x*.013+14,y*.038);
          const depth=clamp(1+(h+44)/86);
          const shade=fine*.69+tide*3;
          r=sea[0]+shore*37+sand*44+depth*4+shade;
          v=sea[1]+shore*46+sand*25+depth*10+shade;
          b=sea[2]+shore*26+sand*14+depth*7+shade;
          // Survey rings and white surf follow the irregular contour of the shore.
          const ripple=h+daub*1.8;
          if (Math.abs(ripple+12)<1.02 || Math.abs(ripple+20)<.94 || Math.abs(ripple+32)<.70) {
            const alpha = clamp((1+ripple/42)*(.37+tide*.18));
            r=mix(r,240,alpha); v=mix(v,243,alpha); b=mix(b,212,alpha);
          }
          let cliff=0;
          for(let offset=1;offset<=7;offset++) {
            if (heights[i-offset*width]>0) cliff=offset;
          }
          if (cliff) {
            const f=noise(x*.47,y*.055)*14+fine*.66;
            if (cliff>=6) {r=69+f;v=71+f;b=56+f;}
            else {r=164+f;v=125+f;b=73+f;}
          } else if (heights[i-width*8]>0 || heights[i-width*9]>0 || h>-2.25) {
            r=233+fine;v=237+fine;b=193+fine;
          } else if(h>-3.3) {r-=27; v-=21; b-=23;}
          if (h>-.8) {r=92+fine;v=84+fine;b=50+fine;}
        }
        const at=i*4;
        pixels[at]=r; pixels[at+1]=v; pixels[at+2]=b; pixels[at+3]=255;
      }
    }
    c.putImageData(image,0,0);
    c.globalCompositeOperation='source-over'; c.resetTransform(); return a;
  }
  function pine(c,x,y,h,moss=0) {
    const palette=[
      ['#274b3e','#35634b','#71954e','#aec067'],
      ['#2d4b44','#407260','#679469','#abc777'],
      ['#2d4c35','#557938','#89a440','#cad86a'],
      ['#314a47','#486962','#779487','#d1d9a6']
    ][moss];
    place(c,x,y,h/14);
    oval(c,1.3,0,5.3,1.65,'#39412345');
    line(c,0,-4,0,.4,'#544126',1.45);
    path(c,'M-4.9 -2.3 Q-3 -4 -2 -6 L-3.5 -5.7 -1.6 -9.1 -2.4 -8.6 0 -15 2.55 -8.3 1.55 -8.7 3.8 -5.45 2.2 -5.9 4.65 -2.6 Q.7 -1 -4.9 -2.3Z',palette[1],palette[0],.72);
    path(c,'M0 -14.2 L0 -10 -1.3 -8.3 .25 -8.8 -1.2 -5.8 -.1 -6.4 -1 -3.1 -4.2 -2.6 -1.5 -6.4 -2.9 -6 -1 -9.5 -1.9 -9.1Z',palette[2]);
    line(c,-1.7,-9.6,-.3,-13.2,palette[3],.65);
    c.restore();
  }
  function oak(c,x,y,h,variant) {
    const col=[
      ['#3b5f35','#72a047','#b1c856','#e0dc7b'],
      ['#53632e','#98ac3f','#c6ce52','#ede788'],
      ['#73462c','#c4732f','#e99b3b','#f4c559'],
      ['#84682f','#c9a13c','#e7c04e','#ffe28c'],
      ['#2d553f','#528248','#91b753','#d4d568']
    ][variant];
    place(c,x,y,h/13);
    oval(c,1,.6,6,1.7,'#47441b40');
    path(c,'M-.8 -.2 L-.25 -6 .97 -5 .63 .05Z','#523e25');
    path(c,'M-1.6 -2.4 C-6 -2.1 -7 -6 -5.3 -8 Q-6.1 -11.2 -3.16 -11.8 C-1.9 -15.8 3.4 -14.8 3.8 -11.35 Q6.1 -11.2 5.2 -8.3 C8.1 -5 4 -1.4 1 -2.6 Q0 -1.35 -1.6 -2.4Z',col[1],col[0],.8);
    path(c,'M-4.7 -5.7 Q-6 -7.5 -4.5 -8.55 Q-5.3 -11 -2.7 -11.35 C-1 -15.3 3.7 -13.1 3.2 -10.3 Q5.3 -9.8 3.7 -8.1 Q2 -9.24 1 -7.7 Q-1 -8.7 -2 -6.5Z',col[2]);
    path(c,'M-4.1 -9.2 Q-4.35 -11 -2.55 -10.95 Q-1.2 -14 .78 -12.56',null,col[3],1);
    line(c,-1.1,-3.9,.1,-2.14,col[0],.75);
    c.restore();
  }
  function palm(c,x,y,h) {
    place(c,x,y,h/15);
    oval(c,1,.1,5,1.2,'#67472349');
    path(c,'M-.8 0 Q1 -6 -1 -11 Q2.5 -6 .8 .3Z','#99602c','#523c25',.72);
    for (let i=0;i<6;i++) {
      c.save(); c.translate(-1,-10); c.rotate((i%3)*.65-.8); c.scale(i<3?-1:1,1);
      path(c,'M0 0 Q4 -5 7 -1 Q4 -2 0 0Z',i%2?'#5c873e':'#8ca345','#455529',.65);
      c.restore();
    }
    c.restore();
  }
  function peak(c,x,y,height,rnd,snowy,dry) {
    const w=height*(.73+rnd()*.21);
    const colors=dry?['#cb8943','#e6af60','#f9d687','#ad6539','#814528','#653c24']:
      snowy?['#889590','#bfc1a6','#e9dfbc','#657779','#485455','#383e39']:
      ['#a29b79','#c4b58a','#f0d39a','#81795e','#645d47','#464435'];
    const [main,side,sun,shade,hatch,stroke]=colors;
    place(c,x,y,w/44,height/50);
    oval(c,3,-2,47,7,'#49482828');
    const tip=(rnd()-.55)*12;
    const a=tip-9-rnd()*4,b=tip+8+rnd()*6;
    const stops=[-45,0,-38,-7,-34,-10,-29,-18,-25,-19,-20,-28,a,-31,tip-6,-42,tip,-50,
      tip+4,-44,b,-33,b+5,-30,23,-22,27,-20,32,-13,36,-11,39,-6,46,.3];
    for (let i=0;i<stops.length;i+=2) {
      if (i===16) continue;
      stops[i]+=rnd()*3-1.5;
      stops[i+1]+=rnd()*3-1.5;
    }
    poly(c,stops.concat([39,1,29,-1,19,2,6,-1,-8,2,-13,0,-25,2,-32,-1]),main);
    poly(c,stops.slice(0,18).concat([tip-4,-35,tip-1,-31,tip-9,-20,tip-10,-12,-25,2,-34,-3,-41,1]),side);
    poly(c,stops.slice(16).concat([31,-2,24,1,13,-2,6,1,-1,-5,2,-14,tip-2,-21,tip+2,-30,tip-1,-37]),shade);
    poly(c,[tip,-48,tip+2,-34,tip-2,-25,1,-21,-4,-14,-13,-5,-9,-18,tip-6,-30],sun);
    poly(c,[tip-7,-39,tip-10,-31,tip-18,-25,-25,-13,-35,-6,-27,-18,tip-14,-29],sun);
    poly(c,[tip+6,-36,tip+11,-27,13,-23,18,-13,17,-20,28,-9,21,-21,15,-26],hatch);
    poly(c,[tip+4,-32,tip+8,-21,8,-17,9,-12,18,-5,9,-8,4,-14,3,-21],hatch);
    for(let i=0;i<19;i++) {
      const x0=3+rnd()*30, y0=-2-rnd()*(30-x0*.84);
      line(c,x0,y0,x0+rnd()*4+1,y0+2+rnd()*4,hatch,.46+rnd()*.56);
    }
    for(let i=0;i<8;i++) {
      const x0=-3-rnd()*29, y0=-3-rnd()*(27+x0*.64);
      line(c,x0,y0,x0-2-rnd()*3,y0+3+rnd()*4,main,.75);
    }
    if(snowy) {
      const e=rnd()*4;
      poly(c,[a-3,-29,tip-6,-42,tip,-50,tip+4,-44,b,-33,b+4,-30,b+8,-24-e,b-1,-28,b+1,-22,
        tip+6,-29,tip+2,-26,tip+2,-32,tip-4,-25,tip-7,-20-e,tip-7,-30,tip-16,-24,tip-12,-31,tip-21,-25-e], '#f7f2d9');
      poly(c,[tip,-49,tip+4,-43,b,-32,b+4,-30,b+7,-25,b-3,-31,tip+4,-32,tip+2,-37,tip+2,-34,tip-2,-34],'#b3c9c4');
      poly(c,[tip,-48,tip-6,-39,tip-5,-38,tip-11,-31,tip-2,-37],'#fffef3');
      poly(c,[tip-7,-31,tip-11,-24,tip-7,-28,tip-9,-19,tip-5,-24,tip-5,-31],'#fbf8de');
    }
    poly(c,stops,null,stroke,1.22);
    poly(c,[-41,0,-35,-1,-30,1,-27,-2,-23,-2],null,hatch,.8);
    poly(c,[11,-1,17,0,25,-2,29,0,41,0],null,hatch,.9);
    c.restore();
  }
  function wave(c,x,y,size,bright) {
    place(c,x,y,size);
    const color=bright?'#e4f6df92':'#22536266';
    path(c,'M-9 0 Q-6 2 -3 -.5 Q0 2 3 -.5 Q5 1.7 8 .1',null,color,.95);
    line(c,-2,3,3,3,bright?'#d2eecc64':'#285d6972',.7);
    c.restore();
  }
  function gull(c,x,y,size) {
    place(c,x,y,size);
    path(c,'M-5 -2 Q-1 -3 0 1 Q1 -2 5 -3',null,'#28464a',1.2);
    c.restore();
  }
  function shoal(c,x,y,r) {
    place(c,x,y,r);
    oval(c,0,1.3,9,1.65,'#d7e9c2a8');
    poly(c,[-6,1,-2,-5,2,-6,6,.5],'#988a65','#484c3c',.84);
    poly(c,[-6,.6,-2,-5,1,-6,-2,0],'#e1cf9d');
    poly(c,[2,1,6,-3,8,1],'#887c5c','#484c3c',.72);
    c.restore();
  }
  function boat(c,x,y,s,flip=false) {
    place(c,x,y,flip?-s:s,s);
    oval(c,1,2.1,18,3.8,'#1b4c5669');
    path(c,'M-22 4 Q-14 3 -8 6 Q2 7 11 4 L24 1 M-17 1 L-9 1 M3 8 L11 7',null,'#efefc5',1.1);
    line(c,-13,-2,0,-29,'#374439',.76);
    line(c,14,-4,0,-29,'#374439',.76);
    line(c,0,1,0,-32,'#463422',1.5);
    path(c,'M.6 -32 Q6 -35 11 -31 L1 -29Z','#c45531','#633815',.64);
    path(c,'M-1 -27 Q-13 -21 -16 -7 Q-9 -12 -1 -7Z','#f4e3b2','#38372a',1);
    path(c,'M-3 -23 Q-9 -19 -12 -11 Q-7 -13 -3 -12Z','#fffbe0');
    path(c,'M1 -26 Q14 -16 12 -8 Q8 -5 1 -6Z','#fff4d1','#38372a',1);
    path(c,'M2 -24 Q11 -13 8 -8 L3 -7Z','#dec790');
    path(c,'M-17 -5 Q-5 -1 17 -6 L12 1 Q-2 5 -12 0Z','#8a4c26','#332e22',1.2);
    path(c,'M-13 -3 Q-3 0 13 -4',null,'#ffcb71',1.25);
    for(let i=0;i<4;i++) oval(c,i*4.5-7,-.3,1,.85,'#352f28');
    c.restore();
  }
  function whale(c,x,y,s) {
    place(c,x,y,s);
    path(c,'M-36 0 Q-19 -6 15 -1 Q36 1 43 -5 Q38 4 22 5 Q16 10 -11 8 Q-31 6 -36 0Z','#245f6b85');
    path(c,'M-32 0 Q-30 -8 -18 -9 Q-3 -12 12 -4 Q25 2 30 -9 Q26 -16 22 -17 Q30 -18 33 -13 Q36 -20 45 -19 Q36 -13 35 -7 Q27 6 8 4 Q-15 8 -32 0Z','#47747b','#234957',1.1);
    path(c,'M-31 -.5 Q-23 2 -13 -3 Q-8 2 10 3 Q-10 7 -31 -.5Z','#e7e6bf');
    path(c,'M-26 -5 Q-18 -9 -7 -8',null,'#83aaaa',1.1);
    oval(c,-17,-4,1.1,1.1,'#183b43');
    path(c,'M-6 0 Q-1 8 12 9 Q6 3 2 0','#385d67','#203f47',.8);
    path(c,'M-32 1 Q-25 6 -14 5 M-37 3 L-26 6 M16 6 Q29 5 35 0 M-7 -10 Q-6 -19 -11 -21 M-5 -11 Q-2 -18 2 -17',null,'#d6ecdf',1);
    c.restore();
  }
  function groundMarks(c,g,rng) {
    for(let i=0;i<22800;i++) {
      const x=-60+rng()*1200, y=-60+rng()*846, h=g.height(x,y);
      if (h>4) {
        const wet=g.moisture(x,y);
        const length=1+rng()*4;
        const dark=wet<.32?'#97502860':'#485e2870';
        const light=wet<.32?'#fff5b394':'#ede99491';
        if (rng()<.61) {
          line(c,x,y,x+length,y-rng(),rng()<.53?dark:light,.45+rng()*.56);
        } else if (wet<.27) {
          if (rng()>.68) {
            place(c,x,y,.5+rng()*.67);
            path(c,'M-9 1 Q-5 1 -2 -1 Q.7 -4 5 0 L10 1 Q5 .8 0 -.3Z','#af6e335e');
            path(c,'M-9 1 Q-3 -4 0 -3',null,'#fff0aa',.8);
            c.restore();
          }
        } else if (rng()<.5) {
          line(c,x,y,x-1.6,y-2,dark,.72);
          line(c,x+.6,y+.1,x+1.6,y-3,dark,.72);
          line(c,x+2,y,x+3.6,y-1.5,dark,.65);
        } else oval(c,x,y,.7+rng()*.9,.4+rng()*.6,light);
      } else if(h<-8) {
        if (rng()<.036) wave(c,x,y,.34+.53*rng(),rng()<.57);
        else if(rng()<.36) line(c,x,y,x+2+rng()*7,y-.25,rng()<.5?'#c9efda50':'#1c697c52',.46+rng()*.54);
        if(h>-29 && rng()<.031) shoal(c,x,y,.31+rng()*.39);
      }
    }
    for (const river of g.rivers) {
      for (const [w,color] of [[6.5,'#c7bf7794'],[5,'#efe5ac'],[3.6,'#37777b'],[2.45,'#78bcc4']]) {
        smooth(c,river,color,w);
      }
      for(let i=1;i<river.length-2;i+=4) line(c,river[i].x-1,river[i].y,river[i+1].x-.6,river[i+1].y,'#fbfff4a8',.8);
      const end=river.at(-1),start=river[0];
      if(g.height(end.x,end.y)>3) {
        const p=end;
        place(c,p.x,p.y,.85+rng()*.4);
        path(c,'M-10 -1 Q-7 -6 -2 -4 Q4 -8 9 -3 Q13 -1 7 2 Q5 6 -4 4 Q-12 5 -10 -1Z','#67acb1','#226873',1.2);
        line(c,-6,1,4,0,'#e2ecd3',.9);
        c.restore();
      }
      oval(c,start.x,start.y,3.1,2.2,'#83bfc1','#4a8587',.7);
    }
  }
  function forest(c,g,rnd) {
    const marks=[];
    const near=(p,factor=1)=>g.sites.some((t,i)=>distance(t,p)<(i<10?31:14)*factor);
    for(let i=0;i<590;i++) {
      const mx=24+rnd()*1030,my=26+rnd()*664;
      if(g.height(mx,my)<6) continue;
      const wet=g.moisture(mx,my), lat=g.latitude(mx,my);
      const dry=wet<.27, cold=lat<185;
      if (dry && rnd()>.27 || !cold && wet<.51 && rnd()>.62) continue;
      const count=dry?1+Math.floor(rnd()*5):5+Math.floor(rnd()*17);
      const type=dry?'palm':cold||rnd()<.39?'pine':'oak';
      const hue=cold?(lat<126?3:1):type==='pine'?Math.floor(rnd()*3):wet>.59?(rnd()<.5?4:0):rnd()<.34?2:1;
      const spread=9+rnd()*22;
      for(let j=0;j<count;j++) {
        const a=rnd()*TAU,r=Math.sqrt(rnd())*spread;
        const x=mx+Math.cos(a)*r,y=my+Math.sin(a)*r*.78;
        const p={x,y};
        if(g.height(x,y)<3 || near(p,.82) || g.rivers.some(line=>line.some(q=>distance(q,p)<4))) continue;
        marks.push({type,x,y,s:4+rnd()*9+(cold?3:dry?6:1),hue:type==='oak' && rnd()<.23?(hue+1)%5:hue});
      }
    }
    for(const ridge of g.ridges) {
      for(let i=1;i<ridge.length;i++) {
        const a=ridge[i-1], b=ridge[i], len=distance(a,b);
        for(let l=0;l<=len;l+=13+rnd()*21) {
          const cx=mix(a.x,b.x,l/len),cy=mix(a.y,b.y,l/len);
          for(let j=0;j<3;j++) {
            const x=cx+(rnd()-.5)*(j?67:17),y=cy+(rnd()-.5)*(j?62:17)+10;
            const elev=g.height(x,y), snowy=g.latitude(x,y)<236, dry=g.moisture(x,y)<.27 && !snowy;
            let s=(j===0?29+rnd()*24:10+rnd()*16)*(snowy?1.19:1);
            s=Math.min(s,Math.max(0,elev*1.17));
            if (s<9 || near({x,y:y-s*.33},1.2)) continue;
            marks.push({type:'peak',x,y,s,dry,snowy:snowy && s>22 || s>48});
          }
        }
      }
    }
    marks.sort((a,b)=>a.y-b.y);
    for(const m of marks) {
      if(m.type==='oak') oak(c,m.x,m.y,m.s,m.hue);
      if(m.type==='pine') pine(c,m.x,m.y,m.s,m.hue);
      if(m.type==='palm') palm(c,m.x,m.y,m.s);
      if(m.type==='peak') peak(c,m.x,m.y,m.s,rnd,m.snowy,m.dry);
    }
  }
  function nautical(c,g,seed) {
    const rnd=random(seed+':fleet');
    const slots=[[113,329],[418,622],[850,153],[811,541],[1025,412],[544,562],[114,649],[361,52],[857,341]];
    for (let i=0;i<slots.length;i++) {
      const [x0,y0]=slots[i];
      for(let k=0;k<120;k++) {
        const a=k*2.39,x=x0+Math.cos(a)*Math.sqrt(k)*6,y=y0+Math.sin(a)*Math.sqrt(k)*6;
        if(g.height(x,y)>-20 || g.height(x+12,y-8)>-5 || g.height(x-12,y-14)>-5) continue;
        if (i===6) whale(c,x,y,.85);
        else if(i<5) boat(c,x,y,.67+rnd()*.27,rnd()<.42);
        for(let j=0;j<3;j++) gull(c,x-24+rnd()*18,y-25-rnd()*12,.46+rnd()*.55);
        break;
      }
    }
  }
  function bake(g,seed) {
    const ratio=2;
    const a=canvas(VIEW.w*ratio,VIEW.h*ratio),c=a.getContext('2d');
    c.scale(ratio,ratio); c.translate(-VIEW.x,-VIEW.y);
    c.lineJoin=c.lineCap='round';
    const base=washes(g,seed);
    c.drawImage(base,VIEW.x,VIEW.y,VIEW.w,VIEW.h);
    base.width=1;
    groundMarks(c,g,random(seed+':marks'));
    forest(c,g,random(seed+':forest'));
    nautical(c,g,seed);
    // Let the ink wash dissolve into the outer ocean on very wide screens.
    c.globalCompositeOperation='destination-in';
    for (const [x0,y0,x1,y1] of [[VIEW.x,0,9,0],[0,VIEW.y,0,5],[1148,0,1070,0],[0,792,0,718]]) {
      const grad=c.createLinearGradient(x0,y0,x1,y1);
      grad.addColorStop(0,'#0000'); grad.addColorStop(1,'#000');
      c.fillStyle=grad; c.fillRect(VIEW.x,VIEW.y,VIEW.w,VIEW.h);
    }
    c.globalCompositeOperation='source-over'; c.resetTransform(); return a;
  }
  function ocean(seed) {
    const rnd=random(seed+':openwater'), a=canvas(412,412), c=a.getContext('2d');
    c.fillStyle='rgb('+sea.join(',')+')'; c.fillRect(0,0,412,412);
    for(let i=0; i<12000; i++) {
      const x=rnd()*412,y=rnd()*412;
      c.fillStyle=rnd()<.5?'#07507910':'#ebffe808';
      c.fillRect(x,y,1+rnd()*3,1+rnd()*2);
      if(i<480) line(c,x,y,x+rnd()*7+3,y-.3,rnd()<.5?'#1f697c45':'#b7e5d936',.66);
      if(i<61) wave(c,x,y,.48+rnd()*.54,rnd()<.42);
    }
    c.globalCompositeOperation='source-over'; c.resetTransform(); return a;
  }
  const sigils={
    tree:'M0 -7L4 -1H2L6 3H1V6H-1V3H-6L-2 -1H-4Z',
    star:'M0 -7L1.7 -2.2L6.8 -2.2L2.6 .8L4.1 6L0 3L-4.1 6L-2.6 .8L-6.8 -2.2H-1.7Z',
    sun:'M0 -7L1.5 -4L5 -5L4 -1.5L7 0L4 1.5L5 5L1.5 4L0 7L-1.5 4L-5 5L-4 1.5L-7 0L-4 -1.5L-5 -5L-1.5 -4Z',
    moon:'M2 -6A6 6 0 1 0 6 3Q-3 5 2 -6Z',
    wave:'M-7 -1Q-3 -5 1 -2Q4 0 7 -3L7 0Q4 3 0 1Q-3 -1 -7 2ZM-7 3Q-3 0 0 2Q3 4 7 1L7 4Q4 7 0 5Q-4 3 -7 6Z',
    gem:'M0 -7L5 0L0 7L-5 0ZM0 -3L-1.7 0L0 3L1.7 0Z',
    bird:'M-7 -5L0 -1L7 -5L4 1L1 3L0 7L-1 3L-4 1Z',
    leaf:'M-5 4Q-7 -4 5 -6Q6 6 -4 5L2 -3Z',
    mountain:'M-7 5L-1 -6L1 -2L3 -4L7 5Z',
    eye:'M-7 0Q0 -8 7 0Q0 8 -7 0ZM3 0A3 3 0 1 0 -3 0A3 3 0 1 0 3 0Z'
  };
  function tint(hex,offset) {
    const n=parseInt(hex.slice(1),16);
    return 'rgb('+[n>>16,(n>>8)&255,n&255].map(v=>clamp(v+offset,0,255)).join(',')+')';
  }
  function shield(c,n,x,y,s=1) {
    place(c,x,y,s);
    path(c,'M-9 -9 Q0 -11 9 -9 L8 1 Q8 7 0 11 Q-8 7 -8 1Z',n.color,'#3b3022',2);
    path(c,'M-8 -8 Q0 -10 8 -8 L7 1 Q7 6 0 10 Q-7 6 -7 1Z',null,'#fbe5a0',1.25);
    path(c,sigils[n.flag],'#ffedb2');
    c.restore();
  }
  function flag(c,x,y,n,s=1) {
    place(c,x,y,s);
    line(c,0,1,0,-24,'#3d291b',2.2);
    line(c,-.25,-2,-.25,-24,'#f9d179',.83);
    oval(c,0,-25,1.65,1.65,'#efba47','#302818',.84);
    path(c,'M0 -23Q6 -27 13 -23Q18 -21 23 -24L19 -17L23 -13Q15 -11 10 -14Q6 -16 0 -13Z',n.color,'#312a1d',1.13);
    path(c,'M2 -22Q6 -25 12 -22Q17 -20 20 -22',null,'#ffe9b2',.84);
    place(c,7,-18.8,.59); path(c,sigils[n.flag],'#fff4c9'); c.restore();
    c.restore();
  }
  function cottage(c,x,y,s,color) {
    place(c,x,y,s);
    oval(c,1,1,13,3,'#271d1242');
    poly(c,[-9,0,-9,-10,-3,-16,10,-10,10,0,0,2],'#ffe4a3','#36291c',1.3);
    poly(c,[1,1,1,-9,10,-10,10,-.3],'#b88c57','#39291c',.9);
    poly(c,[-12,-8,-4,-18,6,-18,12,-9,1,-8,-4,-16,-10,-8],color,'#36291c',1.33);
    line(c,-4,-17,6,-17,tint(color,63),1.2);
    line(c,-3,-14,7,-14,tint(color,-27),.72);
    line(c,-2,-11,9,-11,tint(color,-31),.72);
    path(c,'M-6 .1 V-5 Q-4.8 -7.5 -2.8 -5 V.6Z','#643922','#402a1b',.86);
    line(c,4,-5.7,4,-3.3,'#422d1e',1.5);
    line(c,7,-5.7,7,-3.3,'#422d1e',1.5);
    c.restore();
  }
  function tower(c,x,y,s,col,dome=false) {
    place(c,x,y,s);
    path(c,'M-6 0L-5 -19L5 -19L6 0Q0 3 -6 0Z','#f4e3b1','#31291d',1.35);
    path(c,'M2 1L1 -18H5L5.5 -.2Z','#ad8457');
    line(c,-5,-14,5,-14,'#5d482b',1.12);
    line(c,-1.7,-11,-1.7,-7,'#3e3222',2.25);
    line(c,2.4,-11,2.4,-7,'#3e3222',1.65);
    if(dome) {
      path(c,'M-7 -17 Q-9 -24 0 -29 Q9 -24 7 -17Z',col,'#3c2a15',1.16);
      path(c,'M-5 -18 Q-6 -23 -.2 -28',null,'#faf1af',1.45);
      line(c,0,-27,0,-32,ink,1.26);
      oval(c,0,-32,1.3,1.3,'#fbd466',ink,.65);
    } else {
      poly(c,[-8,-17,0,-32,8,-17,1,-16],col,'#342519',1.35);
      poly(c,[-6,-18,0,-29,-1.8,-18],tint(col,58));
      line(c,2,-25,5.5,-18.8,tint(col,-28),1);
    }
    c.restore();
  }
  function fieldPlot(c,x,y,s,seed) {
    place(c,x,y,s);
    const rnd=random(seed);
    for(let i=0;i<5;i++) {
      const px=i===4?0:i%2?19+rnd()*10:-18-rnd()*10;
      const py=i<2?1+rnd()*3:i===4?7:9+rnd()*5;
      c.save(); c.translate(px,py); c.rotate((rnd()-.5)*.64);
      const w=9+rnd()*5,h=4+rnd()*3;
      poly(c,[-w,-h,w-4,-h,w,h,-w+4,h],['#ce9e47','#efca61','#baca54','#d4a147','#d9be4f'][i],'#77652a',.91);
      for(let j=-w+3;j<w-5;j+=3.8) {
        line(c,j,-h+.4,j+4,h-.4,'#896129',1.18);
        line(c,j+1,-h+.4,j+5,h-.4,'#ffe596',.95);
      }
      c.restore();
    }
    c.restore();
  }
  function skyline(c,k,col) {
    for(let i=0;i<5;i++) {
      const x=-17+i*7,y=[-15,-22,-17,-25,-14][i]-(k>=18?6:0);
      poly(c,[x,0,x,y,x+6,y,x+6,0],i%2?'#e1c98e':'#8ba69f','#332c22',1.15);
      for(let yy=y+3;yy<-1;yy+=4) line(c,x+1.6,yy,x+4.4,yy,yy%3?'#32505a':'#fff4ad',1.5);
      if(i===1||i===3) line(c,x+3,y,x+3,y-6,ink,1);
    }
    if(k>=18) {
      path(c,'M-5 -3 Q-4 -23 0 -41 Q4 -24 6 -3Z','#faf1cb',ink,1.12);
      oval(c,0,-19,7,2.5,col,ink,1.1,-.15);
      oval(c,0,-40,1.45,1.45,'#ffd966','#725221',.77);
    }
  }
  function settlement(c,x,y,s,t,n,capital) {
    place(c,x,y,s);
    const col=n.color, k=n.tech, strong=capital || t.pop>=550;
    if(!t.pop) {
      path(c,'M-14 3V-11H-11V-6L-5 -8V-2H8V-13H15V4Z','#ad9b7d','#554939',1.6);
      line(c,-17,5,17,5,'#433c2c',1.5); c.restore(); return;
    }
    fieldPlot(c,0,0,strong?.85:.65,t.id+17);
    oval(c,1.5,2,strong?26:19,8,'#2b281d63');
    oval(c,0,0,strong?24:19,7.4,'#b99958','#45331e',1);
    if (k>=15) {
      skyline(c,k,col);
      flag(c,10,-24,n,.77);
    } else {
      flag(c,-1,strong?-24:-12,n,strong?.94:.79);
      if (k>=3) {
        tower(c,-10,0,.78,col,k>=9);
        tower(c,11,0,.82,col,k>=9);
      }
      if (k>=12) {
        poly(c,[-15,-4,-15,-33,-10,-33,-9,-4],'#a5583b',ink,1);
        line(c,-16,-30,-10,-30,'#f6d5aa',2);
      }
      if (strong) {
        cottage(c,0,-3,1.39,col);
        cottage(c,-14,2,.79,t.id%2?'#ad5228':col);
        cottage(c,15,2,.83,'#b55327');
        if (k>=3) tower(c,1,1,1.09,col,k>=9);
      } else {
        cottage(c,-7,0,.95,col);
        cottage(c,8,2,.85,'#ad572b');
      }
    }
    if (k>=3 || t.pop>440) {
      path(c,'M-22 -1 Q0 5 22 -1 V6 Q1 13 -22 5Z','#e7d09b','#372919',1.41);
      for(let j=-20;j<=20;j+=5) line(c,j,2-j*j*.008,j,-1-j*j*.008,'#58442a',2.3);
      path(c,'M-4 9 V5 A4 4 0 0 1 4 5V9Z','#593c23','#35291a',1);
      if (k>=12) line(c,-17,4,16,4,'#94744c',.72);
    } else {
      for(let j=-18;j<=18;j+=4) {
        if(Math.abs(j)<5) continue;
        line(c,j,6-j*j*.009,j,2-j*j*.009,'#62422a',1.55);
        line(c,j-.35,5-j*j*.009,j-.35,2-j*j*.009,'#dab273',.63);
      }
      line(c,-18,2,-6,5,'#5b4022',.91); line(c,6,5,18,2,'#5b4022',.91);
    }
    c.restore();
  }
  function cube(c,x,y,s) {
    place(c,x,y,s);
    const grad=c.createRadialGradient(0,-6,2,0,-6,36);
    grad.addColorStop(0,'#fcf3ff'); grad.addColorStop(.28,'#dd9cf4c9');
    grad.addColorStop(.64,'#ac63f166'); grad.addColorStop(1,'#6e35cc00');
    oval(c,0,-6,36,36,grad);
    oval(c,0,8,15,4,'#32114670','#ffdcfc',1);
    poly(c,[-12,-13,0,-19,12,-13,0,-7],'#7553ba','#ffe9ff',1.45);
    poly(c,[-12,-13,0,-7,0,7,-12,1],'#30254e','#f3d9ff',1.45);
    poly(c,[12,-13,0,-7,0,7,12,1],'#160e28','#f3d9ff',1.45);
    poly(c,[-8,-6,-5,-7,-3,-3,-5,-1,-8,-6],null,'#d9b4ff',1);
    line(c,7,-6,7,-1,'#e1b4ff',1.25);
    for (const [px,py] of [[-16,-21],[13,-24],[19,-5],[-19,1],[4,-30]]) {
      line(c,px-2,py,px+2,py,'#fff2fe',1.15);
      line(c,px,py-3,px,py+3,'#fff2fe',1.15);
    }
    c.restore();
  }
  root.Ink={canvas,paint,path,poly,oval,line,place,smooth,shield,flag,settlement,cube,bake,ocean,VIEW,sigils,tint,gull,boat};
})(globalThis);

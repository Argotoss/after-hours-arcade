/* Workshop attachments. Coordinates are local to the part's pivot. */
(() => {
  const ink='#192f3b', cream='#fff5d9', white='#fffcf0', gold='#ffc449', brass='#dc862c',
    teal='#44b3a5', deep='#237c7b', red='#f15b42', steel='#9ab9bb', slate='#5e7d86';
  const n=x=>Math.round(x*100)/100;
  const pen=w=>w===0?' stroke="none"':w?` stroke-width="${w}"`:'';
  const path=(d,f='none',w)=>`<path d="${d}" fill="${f}"${pen(w)}/>`;
  const line=(d,w=1.6,color=ink)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
  const shine=(d,w=2.5)=>line(d,w,white);
  const dot=(x,y,r,f,w)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${pen(w)}/>`;
  const box=(x,y,w,h,r,f,s)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${pen(s)}/>`;
  const group=(transform,body)=>`<g transform="${transform}">${body}</g>`;
  const move=(x,y,body)=>group(`translate(${n(x)} ${n(y)})`,body);
  const turn=(angle,body)=>group(`rotate(${n(angle)})`,body);
  const scale=(x,y,body)=>group(`scale(${n(x)} ${n(y)})`,body);
  const bolt=(x,y)=>move(x,y,dot(0,0,3.2,cream,1.8)+line('M-1.4 1.1l2.8-2.2',1.3));
  const glint=(x,y,r,f=white)=>move(x,y,scale(r/5,r/5,
    path('M0-5Q.5-.6 4 0Q.5.6 0 5Q-.5.6-4 0Q-.5-.6 0-5Z',f,0)));

  /* The crimped leather opens between a fixed heel and a lace-up cuff. */
  const fist=
    path('M-4-13C5-14 4-22.5 17-22.5C30-22.5 34.5-15 34.5-2Q35 13 22 15C20 24 11 25 4 18L-4 15Z',red)+
    path('M29-16C34-2 28 8 22 9Q14 2 9 10Q18 7 17 14Q16 20 7 18Q17 26 21 14Q38 11 29-16Z','#bd392e',0)+
    path('M4-13Q11-23 23-20L29-15Q18-19 10-10Z','#ff8664',0)+
    line('M22 15C24 7 17 3 9 9',2.6)+line('M3-6l4-1M2-2l3 1M26 7l2-3')+
    shine('M8-13Q11-18 17-18',3.3)+dot(22,-17,1.5,white,0)+shine('M10 13q3-3 6-1',1.8)+
    box(-12,-16,13,32,4,'#c74333')+box(-11,-11,11,22,2,cream,1.8)+
    line('M-8-7l5 6m-5 0 5-6M-8 1l5 6m-5 0 5-6',1.7);
  function glove(t,p) {
    const reach=13*p-.65*(1-Math.cos(t*3));
    const pleat=(19+reach)/3;
    let folds='';
    for(let i=0;i<3;i++) {
      const x=n(pleat/2), end=n(pleat);
      folds+=move(-30+i*pleat,0,
        path(`M0-10L${x}-16 ${end}-10V10L${x} 16 0 10Z`,gold,2.1)+
        path(`M${x}-14L${end} -9V9L${x} 14Z`,brass,0)+line(`M${x}-13V13`,1.3));
    }
    return folds+box(-36.5,-18,8.5,36,3,teal)+bolt(-32,-11)+bolt(-32,11)+
      (p>.08?line(`M-23-20h${n(20*p)}M-19 20h${n(13*p)}`,2.5,red):'')+
      move(reach,0,fist);
  }

  /* Inverted silk, with a telescoping ferrule above the crook. */
  const canopy=
    path('M-51-1Q0-8 51-1L44 6H-44Z','#b84569',2.4)+
    path('M-51-1Q-39 6-26-1Q-13 6 0-1Q13 6 26-1Q39 6 51-1C33 29-33 29-51-1Z','#f97e9f')+
    path('M-48 2Q-37 7-26 0Q-19 16-2 21Q-31 20-48 2Z','#db5079',0)+
    path('M0 0Q12 7 25 0Q19 15 0 21Z','#e95984',0)+
    path('M-23 2Q-12 7-2 1L-2 18Q-14 14-23 2Z','#ffb8bf',0)+
    path('M4 20Q25 16 44 5Q30 19 4 20Z','#c3426c',0)+
    line('M-26-1Q-19 16 0 21.5Q19 16 26-1M0-1V21.5',2)+
    shine('M-19 6q3 5 9 7M27 6l-4 4',2.6)+line('M33 8l-3 4m-3-2-2 3',1.4)+
    [-51,-26,0,26,51].map(x=>dot(x,-1,2.7,gold,1.9)).join('')+
    box(-6,18,12,6,3,gold,2.3);
  function parasol(t,p) {
    const handle='M0 14V28C0 38.5 17 38.5 17 28';
    const coil='M-5 24L5 21-5 18 5 15-5 12';
    return line(handle,8)+line(handle,4,gold)+shine('M3 32q2 3 6 2',1.6)+
      dot(17,27,3.3,brass,2)+line(coil,4.5)+line(coil,1.6,steel)+
      move(0,-8*p+.45*Math.sin(t*3),scale(1,1-.16*p,canopy));
  }

  /* Enamel horseshoe. The field flickers inward between the pole shoes. */
  const horseshoe=
    path('M28-29H-3A29 29 0 0 0-3 29H28V12H-3A12 12 0 0 1-3-12H28Z',red)+
    path('M-30.5 0H-16.5Q-16 13.5-3 13.5H25V27.5H-3A27.5 27.5 0 0 1-30.5 0Z',teal,0)+
    path('M-30 4Q-23 23-3 23H25V27.5H-3Q-26 27-30 4Z',deep,0)+
    path('M-18-4Q-15-18-2-18H23V-13.5H-3Q-13-13-16-4Z','#c33d32',0)+
    shine('M-26-9Q-21-23-6-24',3.4)+dot(-1,-24,1.5,white,0)+
    line('M-32 0h17',2)+bolt(-23.5,0)+shine('M4-20.5h8M8-24.5v8M4 20.5h8',3)+
    [-1,1].map(s=>move(0,s*20.5,
      box(18,-9,14.5,18,2,cream)+path('M19.5 3H31V7.5H19.5Z',steel,0)+
      shine('M22-5h6',2.3)+line('M23 4l3-4m1 4 2-3',1.4))).join('');
  function magnet(t,p) {
    const pull=Math.sin(5*t), size=.94+.055*Math.cos(8*t)+.18*p;
    return horseshoe+
      move(18-2*pull-6*p,0,scale(size,size,
        path('M10-7L-5-2-1 1-10 7 5 2 1-1Z',gold,2.1)))+
      (p>.08?move(-4*p,0,scale(p,p,line('M-3-5Q-9 0-3 5',2.3,teal))):'');
  }

  /* Gilt china seen from above. Each pair stirs its tea in opposite directions. */
  const handle=
    path('M26-11C37-20 48-13 46-3C45 7 36 15 25 12L27 6C35 9 40 1 40-5Q39-12 28-5Z',cream)+
    path('M30 9Q39 11 44-3Q43 10 30 11Z',gold,0)+shine('M34-12q5-2 8 2',2);
  const gilding=Array.from({length:4},(_,i)=>turn(i*90,
    path('M-5-28L0-31 5-28 0-25Z',gold,1.5)+
    line('M11-26q4-1 6 4m5 5q5 2 4 6',1.5)+dot(20,-20,1.65,cream,1.2))).join('');
  function portal(t,p,variant) {
    const [rim,shade,light]=variant?['#c8a9ff','#8960d4','#ebdaff']:['#83e3c9','#269d95','#d4fff0'];
    const spin=(variant?-1:1)*(t*57+85*p);
    const curl='M-20 1C-21-12-8-22 6-19C17-17 22-4 14 5C16-5 11-12 3-13C-6-15-16-9-20 1Z';
    const tea=path(curl,shade,0)+turn(180,path(curl,rim,0))+
      path('M-14-12Q-5-22 6-17Q-5-18-14-12ZM-5 8Q-15 2-5-6Q-10 1-5 8Z',light,0)+
      glint(8,-9,4.8,white)+glint(-14,6,3.6,gold)+dot(13,8,1.5,white,0);
    return handle+dot(0,0,31.5,rim)+
      path('M-20 22A30 30 0 0 0 29-8Q29 19-1 23Z',shade,0)+gilding+
      dot(0,0,24,ink,2)+turn(spin,tea)+
      turn(-spin,glint(1,0,2.2+1.1*Math.sin(t*4)+7*p,light))+
      /* Tea-bag string and folded tag. */
      line('M-16 17Q-18 24-27 21',2.2)+
      move(-27,21,turn(26+5*Math.sin(2*t)+14*p,
        path('M0-2L5 2V11H-5V2Z',gold,2)+dot(0,1.8,1.1,ink,0)+line('M-2 6h4',1.5)));
  }

  /* One marble goes into the mimeograph, two come out on the carbon copy. */
  const marble=dot(0,0,4.7,steel,1.8)+path('M-3 2Q1 4 4-1Q3 5-3 2Z',slate,0)+shine('M-2-1l1-1',1.6);
  const feeder=
    path('M-17-12V-27.5H10L17-21V-12Z',white,2.5)+
    path('M10-27V-21H17Z',cream,1.6)+move(-8,-20.5,marble)+line('M1-22h5M1-18h10')+
    box(-23,-16,46,7,3,deep,2.5);
  const press=
    box(-34.5,-12,69,28,7,gold)+
    path('M-33 6Q-22 1 9 2Q30 3 32-7Q38 16 25 14H-27Q-33 14-33 6Z',brass,0)+
    shine('M-29-7h10')+line('M-23-3h9m-3-4h3')+
    path('M-5-7H5L0-2Z',ink,0)+dot(24,-5.5,3.3,red,1.8)+
    box(-31,0,62,17,7,deep,2.4)+box(-28,4,56,10,5,ink,0);
  const roller=dot(0,0,7.4,teal,2.3)+line('M0-6v2M0 4v2M-6 0h2M4 0h2',2)+bolt(0,0);
  const copy=
    path('M-15 3H15Q13 15 17 25Q0 22-14 26Q-17 19-15 3Z',white,2.4)+
    path('M-14 6H14V11H-14Z','#ecd9b2',0)+
    move(-6,17,marble)+move(6,17,marble)+line('M-11 23l4-1',1.4);
  function copier(t,p) {
    const angle=t*19+p*160;
    return feeder+press+dot(14,-5.5,3.4,p>.1?white:teal,1.8)+
      move(0,4*p+.55*Math.sin(t*3),copy)+
      box(-16,1,32,5,2,slate,2.1)+
      move(-23,9,turn(angle,roller))+move(23,9,turn(-angle,roller));
  }

  /* A rubber squeeze bulb, a brass pipe and a hoop of iridescent soap. */
  const bulb=
    path('M-5-9C-17-10-15-17-24-16C-39-14-40 13-24 16C-15 17-14 10-5 9Z',red)+
    path('M-33 4Q-24 15-10 3V8C-20 11-21 22-33 4Z','#c33d32',0)+
    shine('M-30-6q1-5 6-5',3.2)+line('M-17-7q4 6 0 14M-21-9q5 9 0 18',1.7)+
    box(-11,-11,8,22,3,teal)+shine('M-7-7v4',1.8);
  const pipe=box(-6,-5,18,10,3,gold,2.6)+shine('M-3-1.5H2',1.8)+
    box(0,-7,8,14,2,brass,2.2);
  const hoop=
    path('M12-18C24-18 24 18 12 18C0 18 0-18 12-18Z',teal)+
    path('M12-13C18-13 18 13 12 13C6 13 6-13 12-13Z','#b6efec',2)+
    path('M9 2Q11 7 15 2Q14 11 12 12Q10 11 9 2Z','#f69eba',0)+
    shine('M7-10q1-5 5-5',2.1)+shine('M11-7v4',1.6);
  const sud=dot(0,0,7,'#c2f6f2',1.9)+
    path('M-5 2Q2 6 6-2Q5 4 1 6Q-3 6-5 2Z','#ee9ec2',0)+
    shine('M-4-1q0-2 3-3',2.2)+dot(3,2,1.1,white,0);
  function bubble(t,p) {
    const drift=Math.sin(t*2.7);
    return move(-5,0,scale(1-.24*p,1+.12*p,move(5,0,bulb)))+pipe+
      move(2*p,0,hoop)+
      move(26+1.1*drift+5*p,-9+1.4*Math.cos(2*t)-3*p,scale(1+.15*p,1+.15*p,sud))+
      move(29-drift+3*p,8+1.5*drift,scale(.66,.66,sud))+
      move(21+drift,-20-drift,scale(.49,.49,sud))+
      glint(21,18,5+drift,gold)+glint(0,-16,4-drift,deep);
  }

  globalThis.OddArt={
    draw(type,t=0,pulse=0,variant=0) {
      switch(type) {
        case 'glove': return glove(t,pulse);
        case 'parasol': return parasol(t,pulse);
        case 'magnet': return magnet(t,pulse);
        case 'portal': return portal(t,pulse,variant);
        case 'copier': return copier(t,pulse);
        case 'bubble': return bubble(t,pulse);
        default: return '';
      }
    }
  };
})();

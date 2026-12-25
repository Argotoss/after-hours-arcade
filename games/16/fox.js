/* A little listener in the meadow. All coordinates are relative to the ground
   under the curl of the tail, including the pivots for the ears and chin. */
'use strict';
window.Fox = (()=>{
  const {sin,cos,PI}=Math;
  const ink='#302139',wine='#682d40',gold='#ffd38e',ivory='#fff1cf';
  let inks;
  function pigments(c){
    function wash(x,y,u,v,a,b,d){
      const g=c.createLinearGradient(x,y,u,v);
      g.addColorStop(0,a);g.addColorStop(.52,b);g.addColorStop(1,d);
      return g;
    }
    return {
      back:wash(-20,-36,-15,-10,'#ffb25c','#de6137','#88344a'),
      brush:wash(-17,-21,-14,-1,'#ffab51','#ea6337','#993747'),
      cream:wash(0,-17,0,-1,'#ffefbf','#ffdb9d','#ca8074'),
      mask:wash(25,-35,17,-12,'#ffb458','#f47836','#bd4041'),
      bib:wash(20,-22,17,-8,'#fff2ca','#ffdfa7','#e99973')
    };
  }

  // Compile the painted layers once. Drawing explicit paths also leaves the
  // garden's current path intact, which save/restore alone wouldn't do.
  function layers(...art){
    const paths=art.map(([d,fill,edge,width])=>({path:new Path2D(d),fill,edge,width}));
    return c=>{
      for(const {path,fill,edge,width} of paths){
        if(fill){c.fillStyle=inks[fill]||fill;c.fill(path);}
        if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke(path);}
      }
    };
  }
  const ground=layers(
    ['M-42 -5C-40 -11 35 -12 42 -5C41 .9 -39 1.3 -42 -5Z','#07172c99']
  );
  const coat=layers(
    ['M-38 -17C-36 -30 -24 -38 -8 -35Q-2 -34.6 3 -32L1 -34Q10 -32 16 -26L28 -11Q23 -5 5 -5L-32 -9Z','back',ink,1.65],
    ['M-36 -22C-31 -34 -15 -38 -3 -33Q-14 -34 -20 -30L-18 -32Q-29 -29 -36 -22Z',gold],
    ['M-33 -25Q-24 -32 -16 -28L-20 -28Q-14 -26 -12 -22C-19 -27 -25 -27 -33 -25Z','#ffb66591'],
    ['M-30 -21Q-17 -27 -11 -17Q-14 -23 -22 -24L-19 -25Q-26 -25 -30 -21Z','#ac4140'],
    ['M-8 -29Q-3 -28 0 -25L-2 -28Q4 -26 11 -17L26 -11 21 -6 -12 -9Q-4 -15 -8 -21L-4 -19Q-4 -25 -8 -29Z','#822c43a8'],
    ['M1 -22Q-2 -14 5 -10L4 -13Q7 -8 15 -7L23 -6 28 -12 11 -23Z','#e9966c'],
    ['M3 -18Q8 -13 14 -14L11 -16 26 -15 23 -9Q11 -7 3 -18Z','#ffcf90']
  );
  const paws=layers(
    ['M20 -12Q28 -10 33 -10C38 -10 40 -5 36 -4.6L24 -4Z','#4a2a3e',ink,1.3],
    ['M29 -9Q35 -10 37 -7Q34 -8.2 29 -7.6Z','#995057'],
    ['M12 -12Q19 -7 25 -8C31 -9 34 -4.5 30 -3.3Q22 -1.7 13 -4Z','#643141',ink,1.3],
    ['M20 -7Q27 -9 30 -6Q24 -7 20 -6Z','#bc5d4c'],
    ['M29 -3.5Q29 -5.3 27.8 -5.8M25.8 -3.2Q26 -4.2 25 -5M35.7 -4.8Q36 -6 35 -6.7',null,ink,1.1]
  );

  // The brush comes round the haunch and turns back up against the paws.
  const curl='M-32 -26C-39 -25 -43 -21 -42.5 -14L-44 -16Q-43.5 -10 -38 -7L-40 -7.4C-32 -.5 -18 -.6 -5 -1.9C5 -3 16 0 24 -7.5Q18 -7.3 13 -12L16 -11.5C9 -18 -3 -19 -15 -16';
  const tail=layers(
    [curl+'C-27 -12 -35 -14 -30 -22Z','brush'],
    ['M-42.5 -14C-38 -4 -24 -4 -12 -6Q-3 -7.5 6 -4L10 -2.6 -10 -1.5Q-32 .3 -40 -7.4L-38 -7Q-43.5 -10 -44 -16Z','#842c473f'],
    ['M-34 -21Q-34 -13 -23 -14Q-15 -15 -9 -16.8Q-24 -11 -28 -11.8L-26 -10Q-36 -12 -34 -21Z','#a33c3d'],
    ['M-41 -17Q-41 -23 -34 -25Q-39 -22 -41 -17M-37 -11Q-32 -7 -23 -8Q-31 -5 -37 -11M-20 -12Q-12 -16 -5 -15Q-11 -14 -14 -12L-13 -13.5Z','#ffb45c'],
    ['M-5 -17.6C3 -18.3 11 -16 16 -11.5L13 -12Q18 -7.3 24 -7.5C16 0 5 -3 -5 -1.9L-1 -4.4 -6 -5Q-2 -7 1 -7.4L-3.5 -10.6 3.8 -9.5Q1 -13 -3 -13.6L.7 -14.2Z','cream'],
    ['M-4.5 -17.4Q6 -18 13 -13Q9 -14.3 6 -14L10 -12.2Q5 -13.7 1 -13.7Z',ivory],
    ['M-2 -5Q10 -3 21 -6.6Q14 -1.7 1 -2.8L4 -3.9Z','#cf7a70a6'],
    [curl+'Q-27 -12 -31 -16',null,ink,1.45],
    ['M-33 -23Q-37 -17 -31 -14M-16 -16Q-9 -18 -4 -17.6',null,wine,1.1]
  );

  // One shell viewed from either side. The farther ear is foreshortened.
  const ear=layers(
    ['M-6 7Q-8.6 -5 -6.5 -15.8Q-6.2 -17.9 -4.4 -16.7Q3 -12.1 7.7 .5L3 6Z','#ed733d',ink,1.45],
    ['M-7.2 -9Q-7.1 -13 -6.5 -15.8Q-6.2 -17.9 -4.4 -16.7Q-1 -14.6 1.1 -11.4L-2.6 -13 -1.7 -11.1 -5 -12Z','#493047'],
    ['M-4.8 2Q-6.2 -5.5 -5 -12.7Q.9 -8.3 4.1 .7Z','#713148'],
    ['M-3.8 .7Q-5.1 -4 -4.1 -9.5Q-1.9 -7.6 .7 -2L-2 -4.3 -.5 .6Z','#cc5a5b'],
    ['M-4.3 3L-5 -3.3 -2.5 -1.7 -3 -5.2Q-.1 -4 1.8 -.6L3 -1.7 4 3Z','#ffba7d'],
    ['M-6.5 -10.6Q-6.2 -14.2 -5.6 -16.3Q-2.9 -15 -.9 -12.7M-4.9 -11.7Q-1.8 -9.4 1 -4.4',null,gold,.92]
  );
  const head=layers(
    ['M3 -23.5Q5 -32 16.8 -33.9L14.9 -35.1Q19 -35.5 22 -34.1C30 -34.5 37.5 -30.4 36.5 -21.5L38 -22.6Q38 -20.4 36.8 -18.8L40.5 -16.8Q41 -12.1 34 -10.5C27 -8 21 -8 14 -10.6L15 -9.3Q9 -10.3 4.8 -15L5.4 -12.9Q1 -14.7 .2 -19.7L3 -18.9Q.6 -21 .5 -24.8Z','mask'],
    ['M3 -23.5Q6 -32 16.8 -33.9L14.9 -35.1Q19 -35.5 22 -34.1Q31 -34.5 34 -29Q27 -33 19 -31.6L20 -32.9Q9 -31.5 3 -23.5Z',gold],
    ['M1.3 -23Q7 -27.9 12 -28.8L10 -27Q15 -29 18 -28Q11 -24 13 -19L4 -18Z','#b8423c83'],
    ['M23 -30Q28 -27 29.5 -21L27.7 -22.7Q29 -18.8 33.3 -16.1Q26 -17.8 24.7 -22L26.3 -21Q25 -26 23 -30Z','#ffab52'],
    ['M30.1 -19.9Q35 -19.2 37.6 -21.2L36.8 -18.8 40.5 -16.8 36 -15Z','#ffdc99'],
    ['M1 -22Q8 -22.4 13.5 -18.3L12.5 -20.2C19 -16.8 22 -20.2 27.3 -17.3Q32.5 -13.5 38.9 -16.7L40.5 -16.8Q41 -12.1 34 -10.5C27 -8 21 -8 14 -10.6L15 -9.3Q9 -10.3 4.8 -15L5.4 -12.9Q1 -14.7 .2 -19.7L3 -18.9Q1.5 -20 1 -22Z','bib'],
    ['M3 -19Q8 -14 16 -14L13 -15.7Q19 -14 25 -15.5L21 -13.3Q27 -12.3 31 -13Q22 -8.2 12 -13L13.5 -11.7Q6 -14 3 -19Z','#f3b280'],
    ['M24 -15.2Q27 -17.7 31.7 -15.5Q34 -14.7 37 -16L39 -14Q36 -10.5 31.5 -11.6Q26.5 -11.2 24 -15.2Z',ivory],
    ['M4.6 -27Q3.5 -25.2 3 -23.5L.5 -24.8Q.6 -21 3 -18.9L.2 -19.7Q1 -14.7 5.4 -12.9L4.8 -15Q9 -10.3 15 -9.3L14 -10.6C21 -8 27 -8 34 -10.5Q41 -12.1 40.5 -16.8L36.8 -18.8Q38 -20.4 38 -22.6L36.5 -21.5Q37 -26.5 34.4 -29.8',null,ink,1.38],
    ['M12 -32.7L16.8 -33.9 14.9 -35.1Q19 -35.5 22 -34.1Q26 -34.5 30 -33',null,wine,1],
    ['M13.9 -25.7Q16 -30 20.7 -27.7Q17.3 -28 13.9 -25.7M29.3 -28.1Q32.5 -30 34.5 -27Q32 -28.1 29.3 -28.1Z','#ffe195']
  );
  const snout=layers(
    ['M31.4 -13Q34.7 -10.4 38.7 -14',null,'#703749',1.18],
    ['M35.6 -17Q36 -18.4 39.9 -18.3C43.8 -18.1 41.9 -15.1 39.4 -13.7Q37.7 -12.9 35.6 -17Z','#241e32'],
    ['M36.9 -16.9Q38.6 -18.3 40.8 -17.3Q39.7 -16.4 36.9 -16.9Z','#af8991'],
    ['M25.9 -14.8h.2M28.7 -15.5h.2M28 -13.4h.1',null,'#b06962',1.02]
  );
  const closed=layers(
    ['M-4.4 -1.1C-2.2 .2 -.5 1.9 3.3 -.6C2.5 2.9 -2.9 3 -4.4 -1.1Z',ink]
  );
  const eye=layers(
    ['M-4.2 -1.8L-2.9 -1.7C-1.1 -4.1 3.6 -3.3 3.3 .2C3.2 3.6 -2.6 3.8 -3.4 .3Z',ink],
    ['M-2.9 -.2C-2 -2.7 1.9 -2.9 2.8 -.4C2.8 2.5 -2 2.7 -2.9 -.2Z','#ffc56b']
  );
  const pupil=layers(
    ['M-1.95 0C-2 -3.3 2 -3.4 2 -.2C2 2.8 -1.9 2.9 -1.95 0Z','#201b31'],
    ['M-.15 -1Q.2 -2.4 1.35 -1.6Q2 -.4 .7 -.14Q-.25 -.1 -.15 -1Z','#fffbe1']
  );
  const grass=layers(
    ['M-32 -.7Q-42 -1.4 -45.6 -10.3Q-36.5 -9 -32 -.7M31 -.7Q35 -7 45.3 -8Q42 -1.5 31 -.7Z','#225b57'],
    ['M-32 -.7Q-34 -6 -39 -9Q-39 -3 -32 -.7M34 -.6Q37 -4 44 -3Q41 0 34 -.6Z','#438272'],
    ['M-34 -2L-43 -8.3M33 -1.6L42.8 -6.7',null,'#70a67b',.78]
  );

  function place(c,paint,x,y,sx,sy,angle=0){
    c.save();
    try {
      c.translate(x,y);
      if(angle)c.rotate(angle);
      c.scale(sx,sy);paint(c);
    } finally {c.restore();}
  }
  function gaze(c,x,y,scale,shut,look){
    const k=Math.abs(scale);
    place(c,shut?closed:eye,x,y,scale,k);
    // Both catchlights face the moon, even on the mirrored eye.
    if(!shut)place(c,pupil,x+.96*k*look,y-k*(.48-.24*look*look),k,k);
  }

  // Lift the chin in a quarter second and settle a little more slowly.
  // Keep the transition local to this canvas and skip it on still frames.
  const poses=new WeakMap();
  function poseAt(c,t,playing,reduced){
    const target=playing?1:0;
    let pose=poses.get(c);
    if(!pose){pose={last:t,lift:target};poses.set(c,pose);}
    const dt=t-pose.last;
    pose.last=t;
    if(reduced||dt<=0||dt>.4)pose.lift=target;
    else if(playing)pose.lift=Math.min(1,pose.lift+4*dt);
    else pose.lift=Math.max(0,pose.lift-3*dt);
    // Measure the rail in CSS pixels only when the backing canvas changes.
    if(pose.pixels!==c.canvas.width){
      pose.pixels=c.canvas.width;
      pose.width=Math.max(1,c.canvas.clientWidth||pose.pixels);
    }
    return pose;
  }
  function draw(c,{x,y,size=1,t=0,phase=0,playing=false,reduced=false}){
    if(!(size>0))return;
    inks??=pigments(c);
    const pose=poseAt(c,t,playing,reduced);
    const f=pose.lift,lift=f*f*(3-2*f);
    const moving=lift>0&&!reduced;
    const breath=reduced?0:sin(t*1.52);
    const nod=moving?(.5+.5*cos(phase*PI))**2:0;
    const flick=moving?(.5+.5*sin(phase*PI/8))**12:0;
    const turn=moving?-.016*sin(phase*PI/32):0;
    // Track the engine most closely as it passes above this patch of grass.
    const dx=(window.Score?.xFor(phase)??phase/64)-x/pose.width;
    const look=moving?dx/Math.hypot(dx,.22):.22;
    // Blink just before the locomotive returns to the left bank.
    const shut=!playing||(moving&&(phase>63.64||(t+1.6)%6.3<.12));
    c.save();
    try {
      c.translate(x,y);c.scale(size,size);
      c.lineJoin='round';c.lineCap='round';c.setLineDash([]);
      c.shadowColor='transparent';
      ground(c);
      place(c,coat,0,0,1,1+.014*breath);
      paws(c);tail(c);
      c.save();
      try {
        c.translate(18,-17.6+lift*(-1.75+.6*nod)-.33*breath);
        c.rotate(.078+lift*(-.183+.057*nod+turn));
        c.translate(-18,18);
        place(c,ear,27.7,-30.4,-.83,.91,.26+lift*(-.22+.09*flick));
        place(c,ear,11,-30.6,1,1,-.32+lift*(.384-.14*flick));
        head(c);
        gaze(c,18.3,-22.4,1,shut,look);
        gaze(c,32.1,-23.5,-.78,shut,look);
        snout(c);
      } finally {c.restore();}
      grass(c);
    } finally {c.restore();}
  }
  return {draw};
})();

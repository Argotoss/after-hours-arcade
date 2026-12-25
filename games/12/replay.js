/*
 * Keep the integrator at the furthest recorded tick. Reviewing an earlier
 * frame only changes the projector. A moving ball's trail is append-only,
 * so each frame needs a length, not another copy of the path.
 */
(() => {
  const ticksPerFrame=4;
  function recorder(level,build) {
    const engine=Office.simulate(level,build);
    const film=[];
    const dynamic=new Set(['ball','lever','switch','bell',...(Office.oddTools||[])]);
    let position=0;
    function record(){
      const parts=engine.parts.map(p=>dynamic.has(p.type)?{...p,points:p.trail?.length}:p);
      const frame={tick:engine.tick,t:engine.t,cat:engine.cat,open:engine.open,
        count:engine.count,ended:engine.ended,message:engine.message,parts,
        balls:parts.filter(p=>p.type==='ball'),eventCount:engine.events.length};
      if(engine.ended!=='win'||!level.royal||!globalThis.OddCascade){
        film.push(frame);
        return;
      }
      // The epilogue is on the same timeline. Its frames share one frozen
      // machine state and the scrubber can cross back into the real test.
      const count=Math.ceil(OddCascade.duration/(ticksPerFrame*Office.dt));
      for(let i=0;i<=count;i++){
        const cascade=i===count?OddCascade.duration:i*OddCascade.duration/count;
        film.push({...frame,t:engine.t+cascade,machineTime:engine.t,cascade,
          ended:i===count?'win':''});
      }
    }
    record();
    return {
      get frame(){return film[position]},
      get position(){return position},
      get end(){return film.length-1},
      get events(){return engine.events},
      next(){
        if(position===film.length-1 && !engine.ended){
          for(let i=0;i<ticksPerFrame&&!engine.ended;i++)engine.step();
          record();
        }
        position=Math.min(film.length-1,position+1);
        return film[position];
      },
      seek(frame){
        position=Office.clamp(Math.round(frame),0,film.length-1);
        return film[position];
      }
    };
  }
  Office.recorder=recorder;
  Office.frameDuration=Office.dt*ticksPerFrame;
})();

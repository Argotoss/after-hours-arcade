/* Rendering adapters for the workbench, film viewer and part drawer. */
(() => {
  const {g,c,path,label,photo,N,dark,cream}=Art;
  const {oddTools,types}=Office;
  function draw(p,t=0,number=0,mini=false) {
    const pulse=Math.max(0,1-(t-(p.fired??-10))/.4);
    let extra='';
    if(!mini) {
      if(p.type==='glove'||p.type==='portal')extra+=path('M43 0h22m-8-7 8 7-8 7','none','stroke="#217471" stroke-width="2.8"');
      if(p.type==='parasol')extra+=path('M0-19v-28m-7 8 7-8 7 8','none','stroke="#217471"');
      if(p.type==='copier')extra+=path('M0 39v19m-6-6 6 6 6-6','none','stroke="#217471"');
      if(p.type==='magnet')extra+=path('M0-230A230 230 0 0 1 0 230Z','#c4edee22','stroke="#247b83" opacity=".45" stroke-width="2" stroke-dasharray="5 8"');
      if(p.type==='bubble')extra+=path('M25-50h180v100H25','#82c7d427','stroke="#247b83" opacity=".64" stroke-width="2" stroke-dasharray="5 8"');
      if(p.type==='portal')extra+=g('translate(-23 -27) rotate('+(-p.a)+')',c(0,0,11,cream,'stroke-width="2"')+label(0,5,String.fromCharCode(65+Math.floor(number/2)),'index'));
    }
    return extra+OddArt.draw(p.type,t,pulse,p.variant??number%2);
  }
  function icon(type) {
    const box=type==='parasol'?'-70 -35 140 94':'-55 -41 110 82';
    return '<svg viewBox="'+box+'" aria-hidden="true">'+photo(draw({type},0,0,true))+'</svg>';
  }
  function scenery(level,mode,build) {
    if(!level.wing||level.sandbox)return '';
    let art='';
    if(level.royal&&!mode&&!build.length){
      art+=g('rotate(-6 715 87)',label(595,79,'Add the second teacup','script',dark))+
        path('M719 85q18 5 12 24l-7-8m7 8 10-6','none','stroke="#237c7b" stroke-width="2.6"')+
        g('rotate(-8 260 290)',label(135,275,'One royal punch…','script',dark))+
        path('M141 249q-24-17-12-42l-12 6m12-6 3 12','none','stroke="#237c7b" stroke-width="2.4"');
    }
    return art;
  }
  // Read only contacts already reached by the projector. A seek recreates
  // the same hand-lettered splash, including the two ends of a transfer.
  const calls={glove:'POW!',parasol:'FWIP!',copier:'KA-CHUNK!',portal:'SIP!',magnet:'TUG!',bubble:'PLOOP!'};
  function effects(frame,events){
    let art='',count=0;
    for(let i=frame.eventCount-1;i>=0&&count<3;i--){
      const e=events[i],age=frame.t-e.t;
      if(age>.42)break;
      if(!calls[e.kind])continue;
      const part=frame.parts[e.id];
      if(!part)continue;
      function burst(p,text){
        const x=Office.clamp(p.x,76,Office.W-76);
        const y=p.y<90?p.y+64+age*28:p.y-49-age*40;
        const s=Math.min(1,.58+age*8)*(1+.09*Math.sin(age*15));
        const w=text.length*6+5;
        const rays='M-'+(w+4)+'-4l-10-6m7 13-9 4M'+(w+4)+'-4l10-6m-7 13 9 4';
        return g('translate('+x+' '+y+') rotate(-7) scale('+s+')',
          path(rays,'none','stroke-width="3" stroke="#cf582d"')+
          label(0,6,text,'splash',N),'opacity="'+Math.min(1,(.42-age)*8)+'"');
      }
      art+=burst(part,calls[e.kind]);
      if(e.kind==='portal'&&frame.parts[part.mate])art+=burst(frame.parts[part.mate],'ZIP!');
      count++;
    }
    return art;
  }
  function diagnosis(level,frame,events){
    const cups=frame.parts.filter(p=>p.type==='portal');
    const loose=cups.find(p=>p.mate==null);
    if(loose){
      const letter=String.fromCharCode(65+Math.floor(cups.indexOf(loose)/2));
      return 'Cup '+letter+' needs a partner. Place another teacup or steer around it.';
    }
    const missing=frame.parts.filter(p=>p.type==='switch'&&p.goal&&!p.on);
    const copy=frame.parts.some(p=>p.type==='copier'&&p.on);
    if(missing.length&&copy)return 'Aim a copier’s arrow at each unpressed switch. The spare falls out of the slot.';
    if(frame.ended==='cat'){
      const culprit=events.find(e=>e.kind==='meow')?.ballId;
      if(culprit!=null&&!frame.parts[culprit].red)return 'A steel ball woke the cat. Check the spare’s landing as well as red’s.';
    }
    const idle=frame.parts.slice(level.fixed.length).find(p=>oddTools.includes(p.type)&&p.fired<0);
    if(idle)return 'The '+types[idle.type].name.toLowerCase()+' never fired. Trace the flight and move it closer to the line.';
    if(missing.length)return 'A steel ball can press a switch while red heads for the bell.';
    if(frame.ended==='cat')return GooseExaminer.advice('cat');
    if(frame.count&&level.ordered)return 'Red still needs bell '+(frame.count+1)+'. Follow the numbered tags.';
    return GooseExaminer.advice('miss');
  }
  // The desk is scenery, not a collider. Give it a stable seat clear of the
  // printed drawing and construction marks, even when the editor changes.
  const seats=new WeakMap();
  function examiner(level,mood,t){
    if(!seats.has(level)){
      const obstacles=[...level.fixed,...level.solution].filter(p=>p.y>262 || p.type==='gate')
        .map(p=>[p.x,p.type==='gate'?15:Office.size(p).w/2]);
      for(const [x] of level.cats)obstacles.push([x,96]);
      const options=[1010,104,896,220,780,335,668,448,560];
      const clearance=x=>Math.min(...obstacles.map(([cx,r])=>Math.abs(x-cx)-r));
      const seat=options.find(x=>clearance(x)>100)??options.sort((a,b)=>clearance(b)-clearance(a))[0];
      const scale=clearance(seat)>90?1:.76;
      seats.set(level,'translate('+seat+' 442) scale('+(seat<560?-scale:scale)+' '+scale+')');
    }
    return g(seats.get(level),GooseExaminer.draw(mood,t));
  }
  globalThis.WingUI={draw,icon,scenery,examiner,effects,diagnosis};
})();

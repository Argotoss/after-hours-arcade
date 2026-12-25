'use strict';
// An eccentric lamp projects a second lighthouse onto the etched sight.
// Each detent of the two carriers moves the image by one division.
window.TheatreOptics=(()=>{
  const spacing=19,ink='#2e1b10',ivory='#ffedbd';
  const lines=(d,c,w=1,attr='')=>P(d,'none',c,w,attr);
  const mark='M-42 75H42M-30 75L-17-21H17L30 75ZM-23-21H23V-29H-23ZM-15-29V-55H15V-29ZM-21-55H21L0-71ZM0-71V-81M-8 74V51Q0 41 8 51V74M-20 1L19-15M-23 23L21 5M-26 46L24 28M-14-51H14M-9-50V-33M9-50V-33';
  function reading(a){
    const [x,y]=a,parts=[];
    if(x)parts.push(Math.abs(x)+' '+(x<0?'right':'left'));
    if(y)parts.push(Math.abs(y)+' '+(y<0?'down':'up'));
    return parts.length?'Move '+parts.join(' and ')+'.':'The lights line up.';
  }
  function clue(s){
    const [x,y]=s.alignment;
    return ['Bring the lamp into focus','Slide the bright tower over the outline.','lens',
      'focus'+(Math.abs(x)>Math.abs(y)?x<0?'Right':'Left':y<0?'Down':'Up'),reading(s.alignment)];
  }
  function draw(s,hot){
    const glow=s.lens?'#75fff2':'#ffb835',shade=s.lens?'#166c7a':'#ab561e';
    const [x,y]=s.alignment;
    const rand=seed(144);
    const glass='<defs>'+
      gradient('opt-depth',s.lens?'22585c 133b4b 0b2232 051018':'31454c 193647 112a37 08141c','cx="46%" cy="37%" r="66%"','radial')+
      gradient('opt-light',s.lens?'fffff4 91ffff 0dcaca':'fffdd9 ffd76c f07819','cx="45%" cy="38%" r="65%"','radial')+
      '<radialGradient id="opt-halo"><stop stop-color="#fff5c3"/><stop offset=".24" stop-color="'+glow+'" stop-opacity=".85"/><stop offset="1" stop-color="'+glow+'" stop-opacity="0"/></radialGradient>'+
      '<clipPath id="opt-aperture"><circle r="166"/></clipPath></defs>';
    const side=G(0,0,R(-64,-223,128,63,12,dark,ink,3)+R(-59,-219,118,55,10,brass,ink,2)+
      many(2,i=>screw(i?47:-47,-197,5,39)));
    const brasswork=C(0,8,212,dark,ink,4)+C(0,0,212,metal,ink,3)+C(0,0,207,'none',ivory,1.3)+
      C(0,0,203,blue,ink,2)+many(4,i=>G(0,0,side,i*90))+
      C(0,0,191,metal,ink,2)+C(0,0,187,'#242b27','#68472e',1.8)+
      many(96,i=>G(0,0,lines('M0-184V-'+(i%4?179:173),i%4?'#b99058':ivory,i%4?1.1:2.5),i*3.75))+
      C(0,0,170,rim,ink,2)+many(4,i=>G(0,0,screw(0,-197,7,9+i*21),45+90*i));
    const grid=many(9,i=>{
      const n=(i-4)*spacing;
      return lines('M'+n+' -170V170M-170 '+n+'H170',i===4?'#a1dac79e':'#c6ffe62b',i===4?1.2:.9,'stroke-dasharray="2 4"')+
        lines('M'+n+' 103v10M100 '+n+'h10',ivory,1.3);
    });
    const stars=many(52,()=>C(Math.floor(rand()*330-165),Math.floor(rand()*280-165),.4+rand(),ivory));
    const moving=P('M-16-44L-181-75L-176-13ZM16-44L181-75L176-13Z',glow+'46')+
      P('M-30 75L-17-21H17L30 75ZM-21-55H21L0-71Z',shade+'66')+
      lines(mark,glow,4.2,'stroke-linecap="round" stroke-linejoin="round"')+
      lines('M-24 71L-14-18M-10-25H12M-14-55L0-69',ivory,1.5)+
      C(0,-42,45,'url(#opt-halo)')+C(0,-42,7,'url(#opt-light)',ivory,1.4)+star(0,-42,1.1,'#ffffff');
    const sight=C(0,0,166,'url(#opt-depth)',ink,3)+
      '<g clip-path="url(#opt-aperture)">'+stars+
      P('M-177 54L-120 36L-101 45L-82 40L-41 64L-18 60L37 77L74 43L105 54L130 41L175 53V192H-177Z','#0a1e2d')+
      P('M-164 90L-132 83L-116 86L-36 66L47 67L77 74L128 72L163 84V186H-164Z','#16404a')+
      many(34,()=>lines('M'+Math.round(rand()*298-149)+' '+Math.round(84+rand()*74)+'h'+Math.round(rand()*45+4),'#78b3ac66',1.25))+
      grid+lines(mark,'#071822',6)+lines(mark,ivory,2.4,'stroke-linejoin="round"')+
      '<g id="optic-sleeve" transform="translate('+x*spacing+' '+y*spacing+')">'+moving+'</g>'+
      '<g id="optic-x" transform="translate('+x*spacing+' 0)">'+P('M-6 114H6L0 103Z',glow,ink,1.5)+'</g>'+
      '<g id="optic-y" transform="translate(0 '+y*spacing+')">'+P('M112-6V6L101 0Z',glow,ink,1.5)+'</g>'+
      P('M-148-44A154 154 0 0 1 77-136Q-54-153-148-44','#fffff529')+
      lines('M-148-33A155 155 0 0 1-49-144','#fff2c555',2.4)+
      C(0,0,166,'url(#patina)')+'</g>'+C(0,0,166,'none',ivory,1.5);
    const pad=C(0,3,33,dark,ink,2)+C(0,0,33,metal,ink,2)+C(0,0,28,blue,ink,1.7)+C(0,0,24,'none','#edc47a',1.2)+
      P('M-15 0L0-16L15 0H6V14H-6V0Z',ivory,'#231808',1.5);
    const controls=['Up','Right','Down','Left'].map((name,i)=>{
      const px=400+[0,204,0,-204][i],py=295+[-204,0,204,0][i];
      return hot('focus'+name,'Move the bright tower '+name.toLowerCase()+'. '+reading(s.alignment),G(px,py,pad,i*90,cast),px,py,42);
    }).join('');
    return '<g id="optical-sight">'+glass+R(126,36,548,527,35,'#0e151d99')+
      G(400,295,brasswork,0,shadows)+hot('focusSlide','Slide the glass or select to move one step. '+reading(s.alignment),
      G(400,295,sight),400,295,165)+controls+'</g>';
  }
  function position(svg,[x,y]){
    const move=(id,a,b)=>svg.querySelector(id)?.setAttribute('transform','translate('+a*spacing+' '+b*spacing+')');
    move('#optic-sleeve',x,y);move('#optic-x',x,0);move('#optic-y',0,y);
  }
  function update(s){
    const pane=$('optical-sight');
    if(!pane)return;
    position(pane,s.alignment);
    for(const button of pane.querySelectorAll('[data-act]')){
      const direction=button.dataset.act.slice(5).toLowerCase();
      const label=(direction==='slide'?'Slide the glass or select to move one step. ':'Move the bright tower '+direction+'. ')+reading(s.alignment);
      button.setAttribute('aria-label',label);
      button.querySelector('title').textContent=label;
    }
  }
  function connect({state,act}){
    const work=$('work');
    let hold=null;
    const point=(e,svg)=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const live=d=>state()?.step==='focus'&&!$('dialog').open&&!document.hidden&&d.svg===work.firstElementChild;
    function release(){
      const d=hold;
      hold=null;
      if(!d)return;
      if(work.hasPointerCapture(d.id))work.releasePointerCapture(d.id);
      if(d.active&&d.svg.isConnected)position(d.svg,d.origin);
      work.classList.remove('focusing');
    }
    work.addEventListener('pointerdown',e=>{
      const s=state();
      if(hold||s?.step!=='focus'||!e.isPrimary||e.button||!e.target.closest('[data-act="focusSlide"]'))return;
      const svg=work.firstElementChild;
      hold={id:e.pointerId,svg,start:point(e,svg),origin:s.alignment.slice()};
    });
    work.addEventListener('pointermove',e=>{
      const d=hold;
      if(!d||e.pointerId!==d.id)return;
      if(!live(d))return release();
      const p=point(e,d.svg);
      const dx=(p.x-d.start.x)/spacing,dy=(p.y-d.start.y)/spacing;
      if(!d.active){
        if(Math.hypot(dx,dy)<.36)return;
        d.active=true;
        hideTip();work.setPointerCapture(d.id);work.classList.add('focusing');
      }
      const clamp=TheatreState.limit;
      d.current=[clamp(d.origin[0]+dx),clamp(d.origin[1]+dy)];
      position(d.svg,d.current);
    });
    work.addEventListener('pointerup',e=>{
      const d=hold;
      if(!d||e.pointerId!==d.id)return;
      release();
      if(d.active&&live(d))act('focusSlide',d.current.map(Math.round));
    });
    for(const event of ['pointercancel','lostpointercapture','blur','pagehide']){
      window.addEventListener(event,e=>{if(hold&&(e.pointerId==null||e.pointerId===hold.id))release()});
    }
    window.addEventListener('pointerup',e=>{if(hold?.id===e.pointerId)release()});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape')release();
      if(state()?.step!=='focus'||$('dialog').open||e.altKey||e.ctrlKey||e.metaKey||!/^Arrow(Up|Left|Right|Down)$/.test(e.key))return;
      e.preventDefault();release();act('focus'+e.key.slice(5));
    });
  }
  return {draw,clue,connect,position,update};
})();

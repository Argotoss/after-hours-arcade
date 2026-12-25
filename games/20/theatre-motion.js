'use strict';
// A committed action changes the state immediately. The outgoing hardware is
// decorative only, so a quick second tap always reaches the next real part.
window.TheatreMotion=(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const active=()=>!reduced.matches&&!document.hidden;
  function inert(layer){
    layer.setAttribute('aria-hidden','true');
    layer.setAttribute('pointer-events','none');
    for(const node of layer.querySelectorAll('.hot,title'))node.remove();
    for(const node of layer.querySelectorAll('.settle-turn'))node.classList.remove('settle-turn');
    for(const node of layer.querySelectorAll('[data-act]')){
      for(const attr of ['data-act','tabindex','role','aria-label'])node.removeAttribute(attr);
    }
    const remove=()=>layer.remove();
    layer.addEventListener('animationend',remove,{once:true});
    layer.addEventListener('animationcancel',remove,{once:true});
  }
  function unfold(old,from){
    const panels=old?.querySelector('[data-act="doors"]'),colors=old?.querySelector('#theatre-object > defs');
    if(!panels||!colors)return;
    const overlay=document.createElementNS(old.namespaceURI,'g');
    overlay.innerHTML='<defs><clipPath id="fold-left"><rect width="400" height="608"/></clipPath>'+
      '<clipPath id="fold-right"><rect x="400" width="400" height="608"/></clipPath></defs>'+
      '<use href="#fold-paint" clip-path="url(#fold-left)" class="swing-panel left"/>'+
      '<use href="#fold-paint" clip-path="url(#fold-right)" class="swing-panel right"/>';
    const definitions=overlay.firstElementChild;
    panels.id='fold-paint';
    definitions.append(...colors.children,panels);
    panels.removeAttribute('tabindex');
    overlay.style.setProperty('--width',1-from);
    overlay.style.setProperty('--duration',Math.round(155+300*(1-from))+'ms');
    inert(overlay);
    $('work').firstElementChild.append(overlay);
  }
  function spin(el,angle){
    if(!el||Math.abs(angle)<1)return;
    el.style.setProperty('--turn',angle+'deg');
    el.classList.add('settle-turn');
  }
  function finish(id,old,drive,delta,from=0){
    if(!active())return;
    const i=+id.slice(-1),travel=90*(1-from);
    if(id.startsWith('catch'))spin($('tc-catch-'+i),-travel);
    if(id.startsWith('cam')){
      const rotor=n=>document.querySelector('[data-cam-rotor="'+n+'"]');
      spin(rotor(i),-delta*travel);
      if(i<2)spin(rotor(i+1),(drive?-1:1)*delta*travel);
    }
    if(id==='doors')unfold(old,from);
    if(id==='inspect1')$('tm-pane')?.classList.add('dim-bulb');
    if(id==='inspect0')$('tm-split')?.classList.add('jam-test');
    if(id.startsWith('inspect')&&document.body.dataset.phase==='drive'){
      const piece=old?.querySelector('[data-act="inspect0"]');
      if(piece){
        piece.querySelector('.jam-test')?.classList.remove('jam-test');
        const loose=document.createElementNS(old.namespaceURI,'g');
        loose.append(piece);
        inert(loose);
        loose.classList.add('discard-wheel');
        $('work').firstElementChild.append(loose);
      }
    }
    if(id==='fitDrive')$('tm-fitted-drive')?.classList.add('seat-wheel');
    if(id==='fitLens')$('optical-sight')?.classList.add('raise-sight');
    if(id==='seal'){
      const panel=old?.querySelector('#theatre-object');
      if(panel){
        panel.removeAttribute('id');
        panel.querySelector('.tm-on')?.classList.remove('tm-on');
        inert(panel);
        panel.classList.add('close-panel');
        $('work').firstElementChild.append(panel);
      }
    }
    if(id.startsWith('focus')&&old){
      const pane=old.querySelector('#optical-sight');
      if(!pane)return;
      TheatreOptics.position(pane,[0,0]);
      inert(pane);
      pane.classList.remove('raise-sight');
      pane.classList.add('lower-sight');
      $('work').firstElementChild.append(pane);
    }
  }
  return {finish};
})();

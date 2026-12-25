(() => {
  'use strict';
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));

  (window.RelayParts ||= {}).palm=function(host,api){
    // Position is in the portrait's coordinate system, independent of DPR.
    const [tx,ty]=window.stargazerPoints.target;
    const field=document.getElementById('relayField');
    const card=document.createElement('div');
    card.innerHTML=`
      <p class="relay-prompt" id="palmTask">Drag the spot of <strong>${api.nm} nm</strong> light across the sky until it touches the raised hand.</p>
      <div class="palm-track">
        <svg viewBox="0 0 310 78" aria-hidden="true">
          <defs>
            <linearGradient id="palmFaint"><stop stop-color="var(--beam)" stop-opacity=".16"/><stop offset="1" stop-color="var(--beam)"/></linearGradient>
          </defs>
          <path d="M17 37H293" stroke="#6885a6" stroke-dasharray="2 7"/>
          <path d="M17 37H293" id="palmWave" stroke="url(#palmFaint)" stroke-width="2.2"/>
          <g id="palmArrival" transform="translate(280 37)">
            <circle r="13" stroke="#ffdc97" stroke-width="1.3"/><circle r="8" stroke="#fff4dd" stroke-dasharray="1 3"/>
            <path d="M0 -19v8M-19 0h8M0 11v8M11 0h8" stroke="#ffe0a6"/>
          </g>
          <circle id="palmTrace" r="4" fill="var(--beam)" cy="37" cx="17"/>
        </svg>
        <span id="palmStatus" role="status"></span>
      </div>
      <div class="palm-control" role="group" aria-label="Steer light by a small step">
        <button aria-label="Move left" data-step="-1,0">←</button>
        <button aria-label="Move up" data-step="0,-1">↑</button>
        <button aria-label="Move down" data-step="0,1">↓</button>
        <button aria-label="Move right" data-step="1,0">→</button>
      </div>
      <div class="relay-pair">
        <button class="relay-quiet" id="palmGuide">Guide</button>
        <button class="relay-action" id="palmGo" disabled>Use as a ruler<svg><use href="#arrow"/></svg></button>
      </div>
      <p class="relay-footnote" id="palmNote">Your prism at ${api.signal.angle}° sets the starting direction. Tap the hand or use the arrow keys to steer.</p>`;
    host.append(card);
    const get=id=>card.querySelector('#'+id);
    const sx=-153+(api.nm-550)*.37;
    const sy=-58-(api.signal.angle-30)*4;
    const span=Math.hypot(tx-sx,ty-sy);
    const controller=new AbortController();
    const on=(target,name,fn)=>target.addEventListener(name,fn,{signal:controller.signal});
    const controls=card.querySelector('.palm-control');
    const msg=get('palmStatus'), go=get('palmGo'),guide=get('palmGuide');
    let x=sx,y=sy,held=null,hit=false,assisted=false;
    field.hidden=false;
    field.setAttribute('aria-label','Aim light at the outstretched hand. Use the arrow keys to steer.');
    field.classList.add('palm-field');
    function aim(X,Y){
      if(hit)return;
      x=clamp(X,-228,230);y=clamp(Y,-223,170);
      const distance=Math.hypot(tx-x,ty-y);
      const progress=clamp(1-distance/span,0,1);
      const arrived=distance<Math.max(14,Math.min(32,13/api.camera().unit));
      const dir=[Math.abs(tx-x)>9?(tx>x?'right':'left'):'',Math.abs(ty-y)>9?(ty>y?'down':'up'):''].filter(Boolean).join(' and ');
      if(arrived){
        hit=true;x=tx;y=ty;
        controls.hidden=guide.hidden=true;
        go.disabled=false;
        get('palmTask').innerHTML='The skin catches your light. <strong>Its journey ends here.</strong>';
        get('palmNote').textContent='Take its wavelength in vacuum as a measuring stick. The light itself will go no deeper.';
        field.classList.add('caught');
        if(!api.saved.solved)window.score?.cue('find');
      }
      const text=arrived?'Caught at the fingertip':('Move '+dir);
      if(text!==msg.textContent)msg.textContent=text;
      const path=[];
      const length=hit?263:Math.round(20+218*progress);
      for(let j=0;j<=length;j++){
        const amp=Math.min(1,j/14,(length-j)/14);
        path.push((j?'L':'M')+(17+j)+' '+(37+amp*Math.sin(j*84/api.nm)*14).toFixed(2));
      }
      get('palmWave').setAttribute('d',path.join(''));
      get('palmTrace').setAttribute('cx',17+length);
      api.spot({x,y,hit,assisted});
      field.setAttribute('aria-label',hit?'Light caught':text+' to reach the hand. Arrow keys move the light.');
    }
    function point(e){
      const {cx,cy,unit}=api.camera();
      aim((e.clientX-cx)/unit,(e.clientY-cy)/unit);
    }
    on(field,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||hit)return;
      held=e.pointerId;field.setPointerCapture(held);point(e);
    });
    on(field,'pointermove',e=>{if(held===e.pointerId)point(e);});
    on(field,'lostpointercapture',()=>{held=null;});
    on(window,'keydown',e=>{
      if(hit||host.inert||document.getElementById('panel').open||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
      const pair={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
      if(!pair)return;
      e.preventDefault();
      const step=e.shiftKey?6:20;
      aim(x+pair[0]*step,y+pair[1]*step);
      if(hit)go.focus({preventScroll:true});
    });
    for(const button of controls.querySelectorAll('button')){
      const [dx,dy]=button.dataset.step.split(',').map(Number);
      button.onclick=()=>aim(x+dx*20,y+dy*20);
    }
    function showGuide(){
      assisted=true;guide.textContent='Align';
      get('palmNote').textContent='Follow the dotted line to the gold ring, or choose Align to let the receiver guide the light.';
    }
    guide.onclick=()=>{
      if(assisted){aim(tx,ty);go.focus({preventScroll:true});return;}
      showGuide();
      aim(x,y);
    };
    go.onclick=()=>{if(hit)api.complete({assisted});};
    api.action(go);
    api.remember(()=>({x,y,assisted,solved:hit}));
    if(api.saved.assisted)showGuide();
    aim(api.saved.x??x,api.saved.y??y);
    return ()=>{
      controller.abort();
      if(held!==null&&field.hasPointerCapture(held))field.releasePointerCapture(held);
      field.classList.remove('palm-field','caught');
      field.hidden=true;card.remove();
    };
  };
})();

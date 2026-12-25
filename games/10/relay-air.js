(() => {
  'use strict';
  // A deliberately simplified plane-parallel atmosphere. Optical thickness
  // is a game parameter. The wavelength dependence approximates scattering
  // by small molecules and omits clouds, ozone, refraction and curvature.
  const deg=Math.PI/180;
  const thickness=nm=>.20*(550/nm)**4;
  const transmission=(nm,alt)=>Math.exp(-thickness(nm)/Math.sin(Math.max(2,alt)*deg));
  const halfLight=nm=>Math.asin(thickness(nm)/Math.log(2))/deg;
  window.RelayOptics={transmission,halfLight};

  (window.RelayParts ||= {}).air=function(host,api){
    const paths=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
    const panel=document.createElement('div');
    panel.className='airbox';
    panel.innerHTML=`
      <p class="relay-prompt">Port Aurora’s receiver needs half the light. Move the Sun until <strong>46–54%</strong> reaches the harbor.</p>
      <div class="air-plot">
        <svg viewBox="0 0 342 118" aria-hidden="true">
          <defs>
            <linearGradient id="airSky" x2="0" y2="1"><stop stop-color="#081328"/><stop offset=".7" stop-color="#1b4262"/><stop offset="1" stop-color="#e89c62"/></linearGradient>
            <radialGradient id="airSun"><stop stop-color="#fff"/><stop offset=".11" stop-color="var(--beam)"/><stop offset="1" stop-color="var(--beam)" stop-opacity="0"/></radialGradient>
          </defs>
          <rect width="342" height="118" fill="url(#airSky)"/>
          ${paths(48,i=>'<circle cx="'+((i*631)%342)+'" cy="'+(7+(i*i*31)%81)+'" r="'+(.3+(i%3)*.2)+'" fill="#d2e7fb" opacity=".66"/>')}
          ${paths(7,i=>'<path d="M0 '+(43+i*9)+'Q171 '+(30+i*9)+' 342 '+(43+i*9)+'" stroke="#dcf4ff" stroke-width=".6" opacity=".21" fill="none"/>')}
          <path d="M0 111L74 96L142 108L180 90L209 105L265 85L313 106L342 94V118H0Z" fill="#172b42"/>
          <path d="M0 112L39 108L90 112H152L195 103L235 107L270 101L299 111H342V118H0Z" fill="#081523"/>
          <path d="M167 111V93L174 86L181 93V111" fill="#091323" stroke="#fddfb6"/>
          <path d="M174 87V81M169 93H179" stroke="#fdda9a" stroke-width="1.5"/>
          <g id="airRays"></g>
          <circle cx="174" cy="82" r="13" fill="url(#airSun)" id="airGain"/>
          <path d="M12 82H174" stroke="#f7ce8c" stroke-dasharray="3 5" opacity=".55"/>
          <g id="airStar"><circle r="26" fill="url(#airSun)"/><circle r="7" stroke="#fbf3d9" stroke-width="1.4" fill="var(--beam)"/></g>
          <g transform="translate(201 13)">
            <rect width="130" height="61" rx="8" fill="#071325db" stroke="#c4dae73b"/>
            <text x="12" y="17" font-size="10" letter-spacing="1.2" fill="#ccdeed">RECEIVED</text>
            <text x="11" y="42" font-size="23" fill="var(--beam)" id="airPercent"></text>
            <path d="M13 51H117" stroke="#475971" stroke-width="3" stroke-linecap="round"/>
            <path d="M60.8 51H69.2" stroke="#ffdda6" stroke-width="7" stroke-linecap="butt"/>
            <circle id="airNeedle" cy="51" r="3.9" fill="#fff" stroke="#0a1828"/>
          </g>
        </svg>
      </div>
      <div class="relay-row"><label for="airHeight">Sun height <output id="airAlt"></output></label><span id="airMessage" role="status"></span></div>
      <input id="airHeight" type="range" min="2" max="82" value="65" step=".5">
      <div class="relay-pair">
        <button class="relay-quiet" id="airHint">Hint</button>
        <button class="relay-action" id="airGo" disabled>Transmit to port <svg><use href="#arrow"/></svg></button>
      </div>
      <p class="relay-footnote">In this model, longer paths through the air scatter more light. Blue scatters more than red.</p>`;
    host.append(panel);
    const get=id=>panel.querySelector('#'+id);
    const slider=get('airHeight'), send=get('airGo'), diagram=panel.querySelector('.air-plot');
    let angle=65,assisted=false,drag=null,valid=false,done=false;
    function adjust(value){
      if(done)return;
      angle=Math.max(2,Math.min(82,Math.round(value*2)/2));
      slider.value=angle;
      const intensity=transmission(api.nm,angle),pct=Math.round(intensity*100);
      valid=pct>=46&&pct<=54;
      const x=174-Math.cos(angle*deg)*149, y=82-Math.sin(angle*deg)*65;
      const status=valid?'Signal locked':(intensity>.5?'Lower the Sun':'Raise the Sun');
      const steps=12;
      let rays='';
      for(let i=0;i<steps;i++){
        const d=i/steps,t=(i+1)/steps;
        const x1=x+(174-x)*d,y1=y+(82-y)*d,x2=x+(174-x)*t,y2=y+(82-y)*t;
        const strength=intensity**d;
        rays+='<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="var(--beam)" opacity="'+(.12*strength)+'" stroke-width="9"/>'+
          '<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" stroke="var(--beam)" opacity="'+strength+'" stroke-width="2.5"/>';
        if(i>2&&i%2){
          const a=-1.05+i*.02;
          rays+='<path d="M'+x1+' '+y1+'l'+(Math.cos(a)*12)+' '+(Math.sin(a)*16)+'" stroke="var(--beam)" opacity="'+((1-intensity)*.75)+'" stroke-width="1.35"/>';
        }
      }
      get('airRays').innerHTML=rays;
      get('airStar').setAttribute('transform','translate('+x+' '+y+')');
      get('airGain').setAttribute('opacity',intensity);
      get('airNeedle').setAttribute('cx',13+104*intensity);
      get('airPercent').textContent=pct+'%';
      get('airAlt').textContent=angle+'°';
      get('airMessage').textContent=status;
      slider.setAttribute('aria-valuetext',angle+' degrees, '+pct+' percent transmitted, '+status);
      send.disabled=!valid;
      api.preview(angle);
    }
    const position=e=>{
      const r=diagram.getBoundingClientRect();
      const xx=Math.max(.001,(174-342*(e.clientX-r.left)/r.width)/149);
      const yy=Math.max(.001,(82-118*(e.clientY-r.top)/r.height)/65);
      adjust(Math.atan2(yy,xx)/deg);
    };
    slider.oninput=()=>adjust(slider.valueAsNumber);
    diagram.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      drag=e.pointerId;diagram.setPointerCapture(drag);position(e);
    };
    diagram.onpointermove=e=>{if(e.pointerId===drag)position(e);};
    diagram.onlostpointercapture=()=>{drag=null;};
    function showHint(){
      assisted=true;
      const hint=get('airHint');
      hint.textContent='Align';
      panel.querySelector('.relay-footnote').textContent='For '+api.nm+' nm, the receiver locks near '+Math.round(halfLight(api.nm))+'°. Select Align to set the angle.';
      hint.onclick=()=>adjust(halfLight(api.nm));
    }
    get('airHint').onclick=showHint;
    send.onclick=()=>{
      if(!done&&valid){done=true;api.complete({altitude:angle,assisted});}
    };
    api.dial(slider,adjust,send,'move the Sun');
    api.remember(()=>({setting:angle,assisted}));
    if(api.saved.assisted)showHint();
    adjust(api.saved.setting??angle);
    return ()=>{
      done=true;
      if(drag!==null&&diagram.hasPointerCapture(drag))diagram.releasePointerCapture(drag);
      panel.remove();
    };
  };
})();

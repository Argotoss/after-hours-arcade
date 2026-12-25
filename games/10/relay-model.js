// Earned after the last ruler. One physical length anchors the nine pictures,
// so any two scenes can be compared without treating the artwork as a map.
(() => {
  'use strict';
  const au=149.6e9,ly=9.46e15;
  const meters=[0,1e5*ly,60*au,12742e3,10e3,1.7,20e-6,2e-9,140e-12,1.7e-15];
  const short=['','100,000 ly','60 AU','12,742 km','10 km','1.7 m','20 µm','2 nm','140 pm','1.7 fm'];
  const scales=[[ly,'ly'],[au,'AU'],[1e3,'km'],[1,'m'],[.01,'cm'],[.001,'mm'],
    [1e-6,'µm'],[1e-9,'nm'],[1e-12,'pm'],[1e-15,'fm']];
  // The knob moves in the familiar 1, 2, 5 sequence on a measuring dial.
  const widths=[.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5,10,20,50,100,200,500,1000];
  const presets=[
    [9,8,0], // Millimeter proton
    [6,7,6], // Palm-sized cell
    [4,5,7], // Tabletop harbor
    [3,2,3], // Marble Earth
    [7,6,9], // Meter-wide DNA
    [2,1,0]  // Pinprick Solar System
  ];
  const superscript=n=>String(n).replace(/[-0-9]/g,s=>s==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(s)]);
  const numeric=new Intl.NumberFormat('en-US',{maximumSignificantDigits:4});
  const number=n=>{
    if(n>=1e7||n<.001){
      const [m,e]=n.toExponential(2).split('e');
      return Number(m)+' × 10'+superscript(Number(e));
    }
    return numeric.format(n);
  };
  function length(n){
    for(const [unit,name] of scales)if(n>=unit*(1-1e-12))return number(n/unit)+' '+name;
    return number(n)+' m';
  }
  function logSpan(position){
    const i=Math.floor(position),f=position-i;
    const here=Math.log10(meters[i]);
    return f?here+(Math.log10(meters[i+1])-here)*f:here;
  }

  // The actual pictures occupy irregular steps along a logarithmic ruler.
  // Between any two pictures the span changes by equal factors, not meters.
  window.relaySpan=position=>{
    const order=logSpan(position);
    return {order,text:length(10**order)};
  };

  window.createScaleModel=(scenes,glyph)=>{
    let pin=9,size=0,next=1;
    function reading(position){
      const orders=logSpan(position)-Math.log10(meters[pin]);
      const factor=10**Math.abs(orders);
      return {
        orders,setting:size/(widths.length-1),
        anchor:length(widths[size]),
        result:length(widths[size]*10**orders),
        ratio:Math.abs(orders)<1e-10?'Same span':number(factor)+(orders>0?'× larger':'× smaller')
      };
    }
    function mount(host,place,api,move,paint,finish){
      const root=document.createElement('div');
      root.className='model';
      root.innerHTML=`
        <label for="modelPin">Choose a reference</label>
        <div class="model-select">
          <span id="modelSymbol"></span>
          <select id="modelPin">${scenes.slice(1).map((scene,i)=>'<option value="'+(i+1)+'">'+scene.short+' · '+short[i+1]+'</option>').join('')}</select>
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>
        </div>
        <label class="model-setting" for="modelSize">Set its model size <output id="modelWidth"></output></label>
        <input type="range" id="modelSize" min="0" max="${widths.length-1}" step="1" value="${size}">
        <div class="model-result" role="status" aria-atomic="true">
          <div>${glyph(place)} ${scenes[place].short} at this scale</div>
          <strong id="modelAnswer"></strong><small id="modelRatio"></small>
        </div>
        <p class="relay-footnote">Pick another stop above. Each bright bead on the spiral marks a tenfold change.</p>
        <div class="relay-pair">
          <button class="relay-quiet" id="modelSwap">Swap</button>
          <button class="relay-action" id="modelNext">Try another pair <svg><use href="#arrow"/></svg></button>
        </div>
        <button class="relay-link" id="modelClose">Back to Light Relay</button>`;
      host.append(root);
      const get=id=>root.querySelector('#'+id);
      const select=get('modelPin'),slider=get('modelSize');
      function update(index){
        size=Number(index);
        const view=reading(place);
        select.value=String(pin);
        slider.value=size;
        slider.setAttribute('aria-valuetext',view.anchor);
        get('modelWidth').textContent=view.anchor;
        get('modelSymbol').innerHTML=glyph(pin);
        get('modelAnswer').textContent=view.result;
        get('modelRatio').textContent=view.ratio;
        get('modelSwap').disabled=pin===place;
        paint();
      }
      select.onchange=()=>{pin=Number(select.value);update(size);};
      slider.oninput=()=>update(slider.valueAsNumber);
      get('modelSwap').onclick=()=>{
        if(pin===place)return;
        const to=pin;
        pin=place;move(to);
      };
      get('modelNext').onclick=()=>{
        const [reference,subject,at]=presets[next];
        next=(next+1)%presets.length;
        pin=reference;size=at;
        if(place===subject)update(size);
        else move(subject);
      };
      get('modelClose').onclick=finish;
      api.dial(slider,update,get('modelNext'),'resize the model');
      update(size);
      return ()=>root.remove();
    }
    return {reading,mount};
  };
})();

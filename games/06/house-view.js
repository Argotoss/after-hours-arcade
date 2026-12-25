'use strict';
// A cut-paper view from Pip's end of the kitchen counter. The same cutouts
// return at dawn. Every instance gets its own paint servers and clipping path.
const HouseView=(()=>{
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const hash=n=>Math.abs(Math.sin(n*834.277+31)*43455)%1;
 const round=Math.round;
 const box=(x,y,w,h,fill,rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
 const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
 const lines=(d,color,width=1)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
 function draw({moved=true,lit=false,answered=false,ending='',slot='live'}={}){
  const dawn=ending==='watch',flood=ending==='ferry',closed=ending==='seal';
  const id='kitchen-'+slot+'-',paint=k=>'url(#'+id+k+')';
  const gradient=(key,colors,axis='x2="0" y2="1"')=>`<linearGradient id="${id+key}" ${axis}>${colors.split(' ').map((c,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`;
  const halo=(key,color)=>`<radialGradient id="${id+key}"><stop stop-color="#${color}" stop-opacity=".85"/><stop offset="1" stop-color="#${color}" stop-opacity="0"/></radialGradient>`;
  const peak=dawn?'#f5cb92':'#c38989',low=dawn?'#766580':'#524267';
  const near=dawn?'#3e475f':'#273254',edge=dawn?'#242f4c':'#131e3b';
  function block(x,y,w,h,n){
   const color=n%3?near:edge,step=8,cols=Math.floor((w-2)/step),rows=Math.floor((h-6)/9);
   return `<g transform="translate(${x} ${y})">${box(0,0,w,h,color)}
    ${box(w-8,-7,4,8,color)}
    <path d="M-2 0L${w*.36} -7H${w-4}L${w+2} 0Z" fill="${low}"/>
    ${box(0,0,w,2,'#262541')}
    ${many(rows*cols,i=>box(3+i%cols*step,6+Math.floor(i/cols)*9,4,5,
       hash(n*221+i)>.46?color:hash(i*n)>.43?'#e79275':'#ffce87'))}
    ${lines(`M${w-2} 3v${h-3}`,'#191e3d',2)}</g>`;
  }
  const town=many(18,i=>{
   const w=round(hash(i+8)*24+19),h=round(hash(i+17)*40+26);
   return block(i*25-12,180-h,w,h,i);
  });
  const lights=answered||dawn?'#ffe9a7':'#665369';
  const ferry=`<g transform="translate(${flood?570:484} ${flood?163:206})">
   <path d="M-92-2Q-53 4 95-5L75 9H-70Q-84 7-92-2" fill="#121d35"/>
   ${lines('M-87-1Q-1 4 93-4','#fd9768',2.4)}
   ${box(-70,-12,128,11,'#ebac87',2)}${box(-43,-31,68,22,'#dd9a71',3)}
   ${box(-50,-32,83,4,edge,2)}${box(-18,-45,10,14,edge,1)}
   ${many(5,i=>box(i*12-39,-26,9,10,i===4||answered?lights:edge,1))}
   ${many(12,i=>box(i*10-66,-10,7,6,i%4===0?'#ffd88e':edge,1))}
   ${lines('M31-13V-41M53-10V-27M-70-12V-22M-81-6v-8M-70-19h-11v8M-41-32l-29 12m98-21 25 14',edge,1.3)}
   <path d="M31-41q11-3 15 1l-14 3Z" fill="#ffa652"/>
   ${answered?dot(31,-29,32,paint('fire')):''}
   ${dot(31,-29,4,lights)}${dot(-70,-21,1.6,'#ff7461')}
   ${lines('M-94 8H-47M-48 12H2M-18 17H57M30 11H97','#ffe5bb',1)}
   ${many(8,i=>box(28+round(hash(i)*10)-12,13+i*3,round(16*hash(i+6))+2,1.6,lights,1))}
  </g>`;
  const bridge=`<g fill="${edge}">
   <path d="M594 180l-1-112h6l6 112m28 0-5-112h6l9 112" />
   ${lines('M591 73h45m-46 6h47m-37 5 31 37h-30l31-37M0 64Q280 144 593 70Q674 78 758 57',edge,1.6)}
   ${lines('M0 60Q280 140 593 66Q681 74 758 53',edge,.7)}
   ${dot(596,66,2.1,'#ff845c')}${dot(631,66,2.1,'#ff845c')}
   <g transform="translate(340 102) rotate(-5)">
    ${lines('M-7 11 2 0h8M-5 11h20L8 0',edge,1.5)}
    ${box(-22,10,45,20,edge,4)}${box(-19,13,39,13,'#c24e42',2)}
    ${many(5,i=>box(-17+i*7.5,14,5.5,7,'#ffd188',.7))}
    ${box(-18,26,38,1,'#feba76')}
   </g>
  </g>`;
  const horizon=`<path d="M0 155L57 97 108 128 161 108 211 137 259 122 329 138 392 115 442 135 508 114 566 130 669 80 760 145V189H0Z" fill="${peak}" opacity=".79"/>
   <path d="M0 155L93 129 158 145 236 140 283 159 386 136 440 151 502 138 565 149 693 116 760 137V185H0Z" fill="${low}"/>
   ${many(52,i=>box(i*15,165-round(hash(i+41)*18),17,34,low))}
   ${bridge}${town}
   <path d="M389 169h187l81-31 118-2v55H390z" fill="${near}"/>
   ${many(6,i=>block(636+23*i,136-i*9,29,44+i*9,30+i))}
   ${box(0,177,760,4,edge)}
   ${many(24,i=>dot(i*35,176,1.1,'#ffd699'))}`;
  const waterTop=flood?144:181;
  const water=`${box(0,waterTop,760,290-waterTop,paint('water'))}
   ${many(102,i=>{
    const x=round(hash(i+99)*750),y=waterTop+round(hash(i+201)*(262-waterTop));
    return box(x,y,round(5+37*hash(i+81)),.5+hash(i+209)*1.5,i%2?'#fbcaac':'#7390a4',1);
   })}
   ${many(24,i=>box(473-round(hash(i+404)*37),waterTop+i*3.1,round(hash(i+84)*52+7),1.6,'#ffc28a',1))}
   ${ferry}`;
  const tin=`<g class="hv-tin" transform="translate(${moved?105:501} 257)">
   <ellipse cx="9" cy="5" rx="112" ry="12" fill="#0c162b" opacity=".8"/>
   ${box(-85,-129,170,132,paint('tin'),12)}
   ${lines('M-82-9H82M-82-16H82M-82-115H82M-82-111H82','#564030',1.8)}
   ${box(-89,-140,178,15,paint('lid'),5)}
   ${box(-24,-151,48,13,paint('lid'),6)}
   ${box(-56,-100,112,72,'#e5c682',9)}
   ${box(-52,-96,104,64,'#29474c',7)}
   <g fill="#f3d9a3" text-anchor="middle" font-family="Georgia,serif">
    <text y="-66" font-size="21" font-weight="bold" letter-spacing="2">FLOUR</text>
    <text y="-45" font-size="11" letter-spacing="3">MILL 04</text>
   </g>
   ${many(17,i=>dot(round((hash(i+332)-.5)*133),6+round(hash(i+13)*7),.7+hash(i+6),'#ded0a6'))}
   ${lines('M-79-116l3 19m2 32 1 8m7 32 14-1M59-97l8-5M55-116l6 2','#f9d59c',1)}
  </g>`;
  const bulb=`<g class="hv-bulb" transform="translate(661 58)">
   ${lines('M0-63V16','#151a2e',5)}
   ${lit?dot(0,33,102,paint('fire')):''}
   ${dot(0,27,17,lit?'#fff5b9':'#ba9479')}
   <path d="M-40 23Q-32 5-11 0V-10H11V0Q32 5 40 23Z" fill="${paint('lid')}" stroke="#3b2334" stroke-width="2"/>
   ${lines('M-38 23H38',lit?'#fff4c2':'#ebb374',4)}
   ${lines('M26 26V99','#282033',1.6)}
   ${many(12,i=>dot(26,30+i*6,1.7,'#f3c679'))}
   <path d="M24 99Q13 127 26 128T28 99Z" fill="${paint('lid')}" stroke="#362536" stroke-width="1.5"/>
  </g>`;
  const small=`<g transform="translate(268 253)">
   <ellipse cx="6" cy="6" rx="58" ry="8" fill="#161c33"/>
   ${lines('M29-33Q59-42 51-22T26-11','#d08963',8)}
   <path d="M-36-40H36L28 0H-28Z" fill="#b55b40"/>
   <path d="M-31-40H-3L-9-2H-26Z" fill="#e69c65"/>
   ${lines('M-35-36H35M-34-31H33','#ffcd88',2)}
   <ellipse cy="-40" rx="36" ry="5" fill="#362434" stroke="#ffd393" stroke-width="2"/>
   ${lines('M8-39 24-76','#141e34',5)}${lines('M9-39 25-76','#edd4ad',1.4)}
   ${lines('M-14-51q10-6 4-14t3-17m5 23q9-7 4-13','#eccdb4',1.5)}
  </g>`;
  return `<svg class="hv-art" viewBox="0 0 760 295" role="img" aria-label="${esc(dawn?'First light behind Cable House. Every window on the watch is lit.':flood?'The mail boat passes windows at the new waterline.':closed?'A paper seal crosses the window of 4C.':moved?'The night ferry is visible beyond a cup with a spoon still in it.':'A flour tin blocks Pip’s view of the ferry.')}">
   <defs>
    ${gradient('sky',dawn?'335986 85a1bc f6b78a ffe5aa':'182852 4c5181 b66c80 ffad77')}
    ${gradient('water',dawn?'c99683 62849e 3d587d 232b47':'755271 3c486e 25365b 0b1c34')}
    ${gradient('ledge','ad735e 784457 342837 1a192c')}
    ${gradient('tin','192d36 347177 6c9d89 498682 254b53 142932','x2="1" y2=".04"')}
    ${gradient('lid','492e2e b47742 f3cb84 d4934f 845031 432b2e','x2="1" y2=".1"')}
    ${halo('sun','ffc489')}${halo('fire','ffb445')}
   </defs>
   ${box(0,0,760,194,paint('sky'))}
   ${many(38,i=>dot(round(hash(i+452)*760),round(hash(i+658)*96),hash(i+123)+.36,'#ffdfb9'))}
   ${dot(476,110,110,paint('sun'))}${dot(476,110,36,'#ffe7a4')}
   ${many(11,i=>box(round(hash(i+616)*623),62+round(hash(i+103)*68),round(hash(i+87)*102+13),1.6,'#ffbb90',1))}
   ${horizon}${water}
   <path d="M0 0H93L61 240H0ZM760 0H721L736 235H760Z" fill="${edge}"/>
   ${lines('M96 -2 65 235M719-1 732 233M34 238H717','#ad6760',5)}
   ${lines('M122-1V236M126-1V236M566-1V236M574-1V236','#17223d',4)}
   ${box(0,232,760,10,edge)}${box(0,241,760,54,paint('ledge'))}
   ${many(18,i=>box(round(hash(i+302)*720),244+round(hash(i+699)*35),round(hash(i+990)*100),1,'#b67e63',1))}
   ${box(0,278,760,17,'#17192d')}${lines('M0 278H760','#e0986a',1.6)}
   ${bulb}${small}${tin}
   ${closed?`<g transform="translate(514 136) rotate(-17)">${box(-113,-18,226,36,'#e3cf9f',2)}<text text-anchor="middle" fill="#67382f" y="6" font-size="15" font-family="monospace" letter-spacing="2">WATER COURT · 4C</text></g>`:''}
  </svg>`;
 }
 return {draw};
})();

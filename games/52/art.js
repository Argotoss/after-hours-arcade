"use strict";
const repeatArt=(count,drawPart)=>Array.from({length:count},(_,i)=>drawPart(i)).join('');
const palettes=[
 ['#e7b66c','#ffebb1','#fff5be','#97aa88','#578575','#2d6259','#164942','#edc789','#bc8747','#d14e32'],
 ['#99c9b9','#ffe6ab','#fff4ba','#839e73','#567951','#375c48','#153f38','#d4c987','#948d4c','#ca7330'],
 ['#867098','#f8b191','#ffdda4','#907790','#565b79','#334c60','#1c3248','#d3ac83','#91604e','#e7ac49']
];
function landscape(c,tall){
 const [top,sky,sun,far,mid,green,deep,sand,ochre,accent]=palettes[c];
 const pine=(x,y,k,col)=>`<path transform="translate(${x} ${y}) scale(${k})" fill="${col}" d="M-3 0v-24h-27l15-22h-10l16-25h-9L0-108l18 37H9l15 25h-10l16 22H3V0Z"/>`;
 const sunlight=tall?-3:84;
 const tower=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path fill="${far}" d="M-13 68V0h26v68Z"/><path fill="${mid}" d="M1 0h12v68H1z" opacity=".65"/><path fill="${green}" d="M-19 0 0-34 19 0Z"/><path stroke="${green}" stroke-width="2" d="M0-33v-23"/><path fill="${accent}" d="M0-56Q13-60 27-51L0-45Z"/><path fill="${deep}" d="M-6 22v-9q3-7 6 0v9Z"/></g>`;
 const tree=side=>`<g transform="translate(${side?1000:0} 0) scale(${side?-1:1} 1)">
 <path fill="${green}" d="M0 245V-230H240Q234-90 168-40T71 98L60 220 124 248Z"/>
 <path fill="${deep}" d="M0-230H155Q68-136 74-8L196-96 149-39 254-48 141-17 63 65Q15 182 55 223L97 245H0Z"/>
 <path stroke="${mid}" stroke-width="3" fill="none" opacity=".55" d="M29 81Q20 184 34 218M10 130 15 211M42 34Q66-17 125-38"/>
 ${repeatArt(27,i=>`<circle cx="${(i*79)%362-30}" cy="${(i*29)%74-85-(i*79%362)*.25}" r="${42+(i*19)%53}" fill="${i%3?deep:green}"/>`)}
 ${repeatArt(17,i=>`<path transform="translate(${i*15} ${18-i*1.6+(i*33%33)}) rotate(${33+i*31%70})" fill="${mid}" d="M0 0Q-16 17 0 26 12 12 0 0"/>`)}
 <path fill="${deep}" d="M0 144q20 16 24 43 14-30 30-28l-5 36q22-26 39-16l-19 30q43-27 53 4 38-20 65 21L0 256Z"/>
 ${repeatArt(13,i=>`<path fill="${i%2?mid:green}" d="M${i*12} 232q-21 -23 -12 -${24+(i*23)%32}q20 23 12 42"/>`)}
 </g>`;
 return `<defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${sky}"/></linearGradient>
 <linearGradient id="earth" x2="0" y2="1"><stop stop-color="${sand}"/><stop offset="1" stop-color="${ochre}"/></linearGradient>
 <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".72" fill="#613418" opacity=".24"/></pattern>
 </defs>
 <rect y="-300" width="1000" height="650" fill="${top}"/>
 <rect y="${tall?-210:-50}" width="1000" height="${tall?412:252}" fill="url(#sky)"/>
 <g transform="translate(500 ${sunlight})" fill="${sun}">
 ${repeatArt(44,i=>`<path transform="rotate(${i*360/44})" d="M-4-78 0-${i%2?103:143} 4-78Z" opacity=".66"/>`)}
 <circle r="77"/><circle r="83" fill="none" stroke="${sun}" stroke-width="2"/></g>
 ${repeatArt(8,i=>`<path transform="translate(${i*389%1040-120} ${-118+i*57%240})" fill="${sun}" opacity=".71" d="M0 0Q40-4 60-7q13-24 34-11 38-40 71 3l82 12Z"/>`)}
 <g stroke="${deep}" stroke-width="3" fill="none" stroke-linecap="round">${repeatArt(4,i=>`<path transform="translate(${385+i*36} ${sunlight+i*23%39-15}) scale(${.55+i*.13})" d="M-13-5Q-4-6 0 0 6-10 15-9"/>`)}</g>
 <path fill="${far}" d="M0 29 166 80 239 70 395 136 533 153 676 104 747 112 880 67 1000 112V251H0Z"/>
 <path fill="${sky}" opacity=".48" d="M0 130Q388 113 474 162T1000 138V230H0Z"/>
 <g transform="translate(${c===1?305:654} ${tall?-32:0})">
 <path fill="${far}" d="M-54 84H58V155H-54Z"/>${tower(-43,91,.83)}${tower(6,58,1.3)}${tower(47,91,.94)}
 <path fill="${green}" d="M-12 139v-22q10-20 20 0v22Z"/></g>
 <path fill="${mid}" d="M0 123Q146 52 361 150T623 128Q834 84 1000 171V279H0Z"/>
 ${repeatArt(35,i=>pine(i*33-50,166+Math.sin(i*.48)*23,.21+(i*31%45)*.01,mid))}
 <path fill="${green}" d="M0 156Q250 135 467 199T1000 143V263H0Z"/>
 <path fill="${sky}" opacity=".55" d="M460 181q83 0 58 16t56 29l-82 13q-43-15 0-33t-32-25Z"/>
 ${repeatArt(23,i=>pine((i%2?1000:0)+(i%2?-1:1)*(i*53%395),228,1.44-(i*53%395)*.0028,green))}
 <path fill="${deep}" d="M0 173Q126 152 232 203T474 212Q566 222 710 201T1000 153V274H0Z"/>
 ${tree(0)}${tree(1)}
 <path fill="${mid}" d="M0 226Q127 238 303 223T638 222Q862 236 1000 220V278H0Z"/>
 ${repeatArt(60,i=>`<g transform="translate(${i*117%997} ${229+i*23%17})"><path fill="${green}" d="M-6 0l-4-12 8 7 3-13 3 12 9-6-5 12Z"/>${i%3?'':`<circle r="4" cy="-12" fill="${i%2?sun:accent}"/>`}</g>`)}
 <path fill="url(#earth)" d="M0 253Q500 219 1000 253V340H0Z"/>
 ${repeatArt(58,i=>`<path stroke="${i%2?sun:ochre}" opacity=".65" stroke-width="2" stroke-linecap="round" d="M${i*93%990} ${253+i*17%39}h${7+i*19%31}"/>`)}
 <rect y="-300" width="1000" height="640" fill="url(#dots)"/>
 <path d="M42 311H958" stroke="#674b32" stroke-width="3" stroke-dasharray="4 7"/>
 ${[0,1].map(s=>`<g transform="translate(${s?1000:0} 0) scale(${s?-1:1} 1)"><path fill="${deep}" d="M0 260q21 13 24 44 12-36 37-30l-13 35 33 4 23 27H0Z"/><path fill="${green}" d="M0 330Q27 288 33 329 43 300 92 340H0Z"/><path fill="${sun}" d="M26 290l4 9 10 5-10 4-4 11-4-10-10-5 10-5Z"/></g>`).join('')}`;
}
function portrait(kind){
 const glint=(x,y)=>`<circle cx="${x}" cy="${y}" r="6.8" fill="#192d30" stroke="none"/><circle cx="${x+2}" cy="${y-3}" r="2" fill="#fff5c5" stroke="none"/>`;
 const head=[
 `<path fill="#d45127" d="M-19-119 9-152 19-114Z"/><path fill="#e97029" d="M-31-99 -41-149Q-18-142-8-126 22-133 29-112L49-102 28-83 9-76 -28-80 -49-105Z"/>
 <path fill="#813526" stroke="none" d="M-30-137-15-124-26-111Z"/>
 <path fill="#ffefc1" stroke="none" d="M-44-101Q-8-106 5-94L23-99 45-102Q22-73 2-79L-23-82Z"/>
 <path stroke="none" fill="#bd4224" d="M-21-115 -10-101 -34-107ZM4-122 17-120 9-118Z"/>
 <path fill="none" d="M3-116 17-114"/>${glint(14,-107)}
 <path fill="#233233" d="M43-106q17-3 6 9Z"/><path stroke-width="2.5" d="M22-91q6 4 14-1" fill="none"/>
 <path stroke="#783c25" stroke-width="2" d="M-2-92 -28-97M-3-88 -21-85"/> `,
 `<path fill="#dcc3a2" d="M-22-116Q-88-207-54-194-27-184-8-130-20-204-1-198 21-195 9-122Z"/>
 <path stroke="#c98772" stroke-width="8" fill="none" stroke-linecap="round" d="M-52-183Q-28-161-22-137M-2-182 1-137"/>
 <path fill="#d5aa80" d="M-31-115Q-7-144 21-119L31-102Q55-94 32-80L3-72Q-55-72-31-115Z"/>
 <path fill="#fff0d4" stroke="none" d="M-23-93Q-5-101 7-92L29-101Q55-90 24-79L0-74Z"/>
 <path fill="#773627" d="M32-100q14-5 5 6Z"/>${glint(15,-108)}
 <path d="M4-115 18-118M5-84q12 4 20-3M11-89l-28-6m24 8-29 1" stroke-width="2" fill="none"/> `,
 `<circle fill="#374443" cx="-29" cy="-119" r="13"/><circle fill="#374443" cx="4" cy="-123" r="10"/>
 <path fill="#efe9d2" d="M-43-96Q-36-129-4-128 22-130 36-107L52-98Q35-66-25-76Z"/>
 <path fill="#3b4848" stroke="none" d="M-37-111Q10-126 29-99L-3-94-31-79-39-95Z"/>
 <path fill="#263434" d="M43-104q17-3 6 11Z"/><path stroke="#f8dfa3" stroke-width="3" d="M-1-111 16-107"/>
 <circle fill="#ffde8a" stroke="none" cx="11" cy="-102" r="4"/>
 <path d="M12-87 30-88" stroke-width="3"/> `,
 `<path fill="#694466" d="M-41-141-13-128Q9-132 24-126L41-139 36-90Q6-60-29-79L-43-99Z"/>
 <path fill="#ffe2a6" d="M-29-116Q-15-128 9-113 24-129 37-118L32-92 7-79-23-91Z"/>
 <path fill="#b67238" d="M6-98 17-101 21-91 14-83Z"/>
 <circle cx="-6" cy="-105" r="14" fill="#dfa43b"/><circle cx="25" cy="-106" r="12" fill="#dfa43b"/>
 ${glint(-4,-104)}${glint(26,-105)}
 <path stroke="#47324b" stroke-width="6" d="M-24-121 7-111 38-122" fill="none"/> `
 ];
 return head[kind];
}
function fencer(kind){
 const coat=['#16645c','#a03e36','#334f60','#684775'][kind],low=['#0f4646','#6e2d38','#233441','#432e58'][kind],scarf=['#f5bc4f','#79b0a1','#ea934a','#e6af46'][kind];
 return `<g stroke="#243334" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round">
 <ellipse cy="2" rx="60" ry="9" stroke="none" fill="#593522" opacity=".34"/>
 <g class="body">
 ${!kind?`<g class="tail"><path fill="#d45127" d="M-23-40Q-63-72-97-55L-116-58Q-87-1-24-15Z"/><path fill="#ffedc4" d="M-116-58-96-55Q-83-63-64-58L-75-49-65-43-82-38-79-25Z"/></g>`:kind===1?'<circle cx="-42" cy="-37" r="14" fill="#fff3cf"/>':''}
 <path fill="${low}" d="M-26-79Q-47-52-75-39L-32-25 16-55Z"/>
 <path fill="#523b32" d="M-22-48Q-39-34-37-12L-48-5Q-55 2-19 0L-18-15-4-39M-9-33 11-22 26-4Q56 4 49-6L35-13 25-41Z"/>
 <path fill="#95603d" d="M-42-25-22-19-19-28-40-34ZM13-15 35-20 33-29 10-23Z"/>
 <path fill="${coat}" d="M-23-85Q-46-68-46-32L-8-23 11-32 31-31 16-85Z"/>
 <path fill="${low}" stroke="none" d="M-29-65 -43-35-16-29 -19-56Z"/>
 <path fill="#603c33" d="M-38-53 24-53 26-44-41-45Z"/><rect x="3" y="-55" width="13" height="12" rx="2" fill="#ffcd5f"/>
 <path d="M-38-36 -9-30 6-37" fill="none" stroke="${scarf}" stroke-width="3"/>
 <path fill="${coat}" d="M-22-74Q-54-87-59-62L-43-47-31-59-41-66Z"/>
 <circle fill="#774831" cx="-49" cy="-52" r="10"/>
 <g class="head">${portrait(kind)}</g>
 <path fill="${scarf}" d="M-33-84Q2-72 23-81L21-69Q-2-60-34-72L-32-76Q-59-58-84-83L-64-84-73-97Q-52-96-33-84Z"/>
 <circle cx="-27" cy="-78" r="7" fill="#ffe18b"/>
 <g class="arm">
 <path fill="${coat}" d="M-4-69Q-16-41 32-42L38-63Q18-57 12-70"/>
 <path fill="${scarf}" d="M23-62 32-63 30-40 20-42Z"/>
 <g class="blade">
 <path fill="#fbf8dc" d="M50-61 111-100 122-102 115-92 54-51Z"/>
 <path d="M55-55 112-96" stroke="#799e9f" stroke-width="2.8"/>
 <path d="M25-42 56-61" stroke-width="9"/><path d="M24-41 57-61" stroke="#ae7341" stroke-width="5"/>
 <circle cx="24" cy="-41" r="4.3" fill="#f2bc50"/>
 <path fill="#e6a845" d="M41-70Q67-66 62-42L54-45 38-65Z"/>
 <path fill="none" stroke="#cb8735" stroke-width="4" d="M59-46Q48-26 27-44"/>
 </g>
 <circle fill="#72462f" cx="39" cy="-54" r="10"/>
 <path stroke="#b17448" stroke-width="3" d="M35-57l8 3"/>
 </g></g></g>`;
}
function arena(c,tall){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${tall?'0 -210 1000 550':'0 0 1000 340'}" role="img" aria-label="Red Fox and a woodland rival facing each other on a seven-space dueling strip">
 ${landscape(c,tall)}
 ${repeatArt(7,i=>`<g transform="translate(${122+i*126} 309)"><path id="tile${i}" d="M-52 0-40-11H40L52 0 40 11H-40Z" stroke="#75543c" stroke-width="3" fill="#ffdf95"/><path d="M-7 0 0-5 7 0 0 5Z" fill="#7e5636" opacity=".66"/></g>`)}
 <g id="foxPos"><g transform="scale(${tall?1.19:1} ${tall?1.19:1})"><g id="fox">${fencer(0)}</g></g></g>
 <g id="rivalPos"><g transform="scale(${tall?-1.19:-1} ${tall?1.19:1})"><g id="opponent">${fencer(c+1)}</g></g></g>
 <g id="sparks"></g></svg>`;
}

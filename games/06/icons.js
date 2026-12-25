// The small, single-weight system glyphs and the full-colour application objects.
const glyphs = {
 search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>', min:'<path d="M5 12h14"/>',
 max:'<rect x="5" y="5" width="14" height="14" rx="2"/>',
 restore:'<rect x="4" y="8" width="12" height="12" rx="2"/><path d="M8 5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1"/>',
 left:'<path d="m14.5 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 back:'<path d="M20 12H4m7-7-7 7 7 7"/>',next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 down:'<path d="m5 9 7 7 7-7"/>',up:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
 send:'<path d="M21 3 3 10.5l8 2.5 2.5 8L21 3Zm0 0L11 13"/>',
 messages:'<path d="M21 11.4a8.9 8.9 0 0 1-9.2 8.4 11 11 0 0 1-4.1-.8L3 20.5l1.5-4.4A8 8 0 0 1 3 11.4 8.8 8.8 0 0 1 12 3a8.8 8.8 0 0 1 9 8.4Z"/><path d="M8 11.5h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.6"/>',
 mail:'<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
 notes:'<path d="M14 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-8"/><path d="m9 15 1-4 9-9 3 3-9 9-4 1Z"/>',
 files:'<path d="M3 19V5a1 1 0 0 1 1-1h6l2 3h8a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Zm0-9h18"/>',
 doc:'<path d="M14 3H5v18h14V8l-5-5Zm0 0v6h5M9 13h6m-6 4h4"/>',
 play:'<path d="M7 4.8v14.4a1 1 0 0 0 1.55.84l11.1-7.2a1 1 0 0 0 0-1.68L8.55 3.96A1 1 0 0 0 7 4.8Z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 wave:'<path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4"/>',
 photos:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m3 17 6-6 4 4 3-3 5 5"/><circle cx="15" cy="8" r="1"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4M8 14h.1m4 0h.1m4 0h.1m-8 3h.1m4 0h.1"/>',
 wallet:'<rect x="2.5" y="6" width="19" height="14" rx="2"/><path d="M3 10h18M7 16h3"/>',
 news:'<path d="M5 19a2 2 0 0 1-2-2V6h3m0-3h15v14a2 2 0 0 1-2 2H5c1 0 1-2 1-2ZM10 7h7m-7 4h7m-7 4h4"/>',
 more:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.3"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',check:'<path d="m4 12 5 5L20 6"/>',
 volume:'<path fill="currentColor" stroke-width="1" d="M3 9h4l5-4v14l-5-4H3Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 5a9.5 9.5 0 0 1 0 14"/>',
 mute:'<path fill="currentColor" stroke-width="1" d="M3 9h4l5-4v14l-5-4H3Z"/><path d="m16 10 5 5m0-5-5 5"/>',
 wifi:'<path d="M2 8a16 16 0 0 1 20 0M5.5 11.5a10 10 0 0 1 13 0M9 15a5 5 0 0 1 6 0" stroke-width="2.2"/><circle cx="12" cy="18.3" r="1.45" fill="currentColor" stroke="none"/>',
 battery:'<rect x="1" y="6" width="19.5" height="12" rx="3" stroke-width="1.4"/><path d="M23 10v4"/><rect x="3" y="8" width="14.8" height="8" rx="1.3" fill="currentColor" stroke="none"/>',
 signal:'<circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4m8.4-8.4a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
 bookmark:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
 saved:'<path fill="currentColor" d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 trash:'<path d="M3 6h18m-16 0 1 15h12l1-15M9 6V3h6v3m-5 4v7m4-7v7"/>',
 star:'<path d="m12 2 3.1 6.4 7 .9-5.1 5 1.3 7-6.3-3.4-6.3 3.4 1.3-7-5.1-5 7-.9Z"/>',
 tools:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2" stroke-width="3"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.2"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2L12 12.5V14m0 3h.01"/>',
 person:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3-6 8-6s8 2 8 6"/>',
 home:'<path d="m3 11 9-8 9 8v10h-6v-8H9v8H3Z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
 list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1"/>',
 undo:'<path d="M4 10a8.5 8.5 0 1 1 1.5 8M4 4v6h6"/>',
 link:'<path d="m10 14 4-4M7 10l-2 2a5 5 0 1 0 7 7l2-2M10 7l2-2a5 5 0 1 1 7 7l-2 2"/>',
 weather:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 moon:'<path d="M20 16a8.8 8.8 0 0 1-12-12 9 9 0 1 0 12 12Z"/>',
 pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
 expand:'<path d="M3 10V3h7m4 0h7v7m0 4v7h-7m-4 0H3v-7"/>',
 reset:'<path d="M6 7a8 8 0 1 1-1 9M6 3v5h5"/>',
};
function ico(name,size=18){
 return `<svg aria-hidden="true" class="i i-${name}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]||glyphs.doc}</svg>`;
}

glyphs.house='<path d="M5 4c-4 4 10 20 15 15l1-3-5-3-3 2-4-4 2-3-3-5z"/><path d="M14 4q6 0 6 6M14 8q2 0 2 2"/>';
glyphs.trace='<path d="M5 8v8m14-8v8M5 8h14M5 16h14"/><circle cx="5" cy="8" r="3" fill="currentColor"/><circle cx="19" cy="16" r="3" fill="currentColor"/>';
glyphs.mixer='<path d="M5 4v16M12 4v16M19 4v16" opacity=".7"/><path d="M3 9h4m3 6h4m3-8h4" stroke-width="4"/>';
glyphs.planet='<circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="11" ry="3" transform="rotate(-32 12 12)"/>';
function makeIcons(){
 const gradients=[],symbols=[];
 function color(id,colors,diagonal=false){
 gradients.push(`<linearGradient id="o-${id}" x1="0" y1="0" x2="${diagonal?1:0}" y2="1">${colors.split(' ').map((v,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${v}"/>`).join('')}</linearGradient>`);
 return 'url(#o-'+id+')';
 }
 function object(id,body,view="0 0 64 64"){symbols.push(`<symbol id="obj-${id}" viewBox="${view}">${body}</symbol>`)}
 const tile=(id,colors)=>`<rect x="3.5" y="4.5" width="57" height="57" rx="14" fill="#060d24" opacity=".65"/><rect x="3.5" y="3" width="57" height="57" rx="14" fill="${color(id,colors)}" stroke="#ffffff" stroke-opacity=".5" stroke-width="1.1"/>`;
 const rows=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const glint=color('shine','ffffff e8eaf8 c9d1df');
 object('planet','<g transform="rotate(-33 32 32)" fill="none" stroke="currentColor"><circle cx="32" cy="32" r="20" stroke-width="4"/><ellipse cx="32" cy="32" rx="31.5" ry="7.5" stroke-width="4"/></g>');
 function folder(id,colors,back,stamp){
 object(id,`<path d="M3 14Q3 9 8 9H24Q26 9 29 12L33 16H56Q61 16 61 21V50Q61 55 56 55H8Q3 55 3 50Z" fill="${back}" stroke="#fff" stroke-opacity=".55" stroke-width="1.1"/>
 <rect x="7" y="18" width="50" height="27" rx="3" transform="rotate(-3 32 30)" fill="#e1e9fa"/>
 <rect x="7" y="20" width="51" height="24" rx="2" fill="white"/>
 <path d="M3 27Q2 22 7 22H26C30 22 30 19 34 19H57Q62 19 61.5 24L60 51Q60 56 55 56H9Q4 56 4 52Z" fill="${color(id,colors)}" stroke="#fff" stroke-opacity=".44" stroke-width="1.1"/>
 <path d="M8 54H55Q58 54 59 51" fill="none" stroke="#153964" opacity=".2"/>${stamp||''}`);
 }
 folder('files','a1e8ff 55baff 3287ec','#4589e9','<path d="M10 44v4m3-4v4m3-4v4" stroke="#306fcc" stroke-width="1.7" stroke-linecap="round"/>');
 folder('personal','ffdf92 ffb755 f48b35','#e68032','<path d="M51 47c-6-4-8-6-6-8s5 0 6 1c1-1 4-3 6-1s0 4-6 8" fill="#b75821" opacity=".6"/>');
 folder('work','cec1ff a08bf6 7456cd','#7554d1','<path d="M42 43h12m-12 3h10m-10 3h7" stroke="#5236ae" stroke-width="1.7" stroke-linecap="round"/>');
 object('mail',tile('mail','70d5ff 348aff 2263e5')+`
 <rect x="10" y="16.5" width="44" height="32" rx="5" fill="#003fb5" opacity=".38"/><rect x="10" y="15.5" width="44" height="32" rx="5" fill="${color('mailpaper','effaff bce1ff')}"/>
 <path d="M11 45 26 31h12l15 14q-1 2-4 2H15q-3 0-4-2" fill="#f3fbff"/>
 <path d="m10.5 19 18 15Q32 37 35 34L53.5 19" fill="white" stroke="#79aef6" stroke-width="1.9"/>
 <path d="M11 18q0-2 4-2h34q4 0 4 2L35 32q-3 3-6 0Z" fill="white"/>`);
 object('messages',tile('msg','86eab4 39ce99 06a77d')+`
 <path d="M27 37q5 11 18 10l7 4-1-8c8-9 3-19-6-20" fill="#baffdd"/>
 <path d="M13 44l2-8C5 23 16 13 30 13s22 12 14 22q-5 8-21 6Z" fill="white" stroke="#42c38b" stroke-width="1.4"/>
 ${rows(3,i=>`<circle cx="${21+i*8}" cy="27.5" r="2.5" fill="#22b888"/>`)}`);
 object('notes',`
 <rect x="8" y="9" width="48" height="51" rx="8" fill="#dfb66a"/>
 <rect x="8" y="6" width="48" height="51" rx="7" fill="${color('notes','fffdf3 fff4ca')}"/>
 <path d="M8 20v-7q0-8 8-8h32q8 0 8 8v7Z" fill="#ffc143"/>
 <path d="M9 20h46M16 28h32M16 35h32m-32 7h22m-22 7h25" stroke="#bd9156" opacity=".64" stroke-width="1.7" stroke-linecap="round"/>
 ${rows(5,i=>`<ellipse cx="${17+7.5*i}" cy="12" rx="2.5" ry="3" fill="#b37c29"/><rect x="${15.4+7.5*i}" y="2.5" width="3.4" height="10" rx="1.7" fill="${glint}"/>`)}`);
 object('calendar',tile('cal','ffffff f3f2eb e1e4ef')+`
 <path d="M4 21v-4Q4 3 18 3h28q14 0 14 14v4Z" fill="${color('calred','ff9388 f24948')}"/>
 <text x="32" y="16.4" text-anchor="middle" fill="#fff" font-family="Arial, sans-serif" font-size="12" font-weight="bold" letter-spacing="1">WED</text>
 <text x="31" y="51" text-anchor="middle" fill="#202238" font-family="Arial, sans-serif" font-size="33" letter-spacing="-2">22</text>`);
 const sunsetPhoto=`<rect x="8" y="10" width="48" height="43" rx="3" fill="#fff8ee"/>
 <rect x="11.5" y="13.5" width="41" height="32" rx="1.5" fill="${color('sky','4d66b0 f7a99a ffbe51')}"/>
 <circle cx="39" cy="26.5" r="6.9" fill="#ffefb1"/>
 <path d="M11.5 36 21 24l12 15 12-10 7.5 9v7.5h-41Z" fill="#634970"/><path d="M11.5 29 27 39l7-1 7-5 5 3 6.5 2v7.5h-41Z" fill="#303765"/>
 <path d="M11.5 40 22 37l4 3 10 3 16.5-5v7.5h-41Z" fill="#19284e"/>`;
 object('photos',`<g transform="rotate(-12 32 32) translate(-2 -3)"><rect x="8" y="9" width="48" height="44" rx="3" fill="#d2e6f4"/><rect x="11" y="12" width="42" height="31" rx="1" fill="#529eaf"/></g><g transform="rotate(8 32 32) translate(2 2)">${sunsetPhoto}</g>`);
 object('photo',`<g transform="rotate(-7 32 32) translate(-4 -4) scale(1.12)">${sunsetPhoto}</g>`);
 object('wave',tile('wave','41445a 222538 151825')+`
 <path d="M8 32h48" stroke="#8392a5" stroke-width=".8" opacity=".54"/>
 ${[7,19,10,26,38,22,10,24,16,8,4].map((h,i)=>`<rect x="${10+i*4.1}" y="${32-h/2}" width="2.8" height="${h}" rx="1.4" fill="${i<5?'#ff8b67':'#ffdfb4'}"/>`).join('')}`);
 object('wallet',`<rect x="4" y="12" width="55" height="42" rx="8" fill="#29182c"/><g transform="rotate(-12 32 32)"><rect x="9" y="7" width="45" height="32" rx="4" fill="#78e4c5"/><path d="M9 14h45v6H9Z" fill="#267791"/></g>
 <rect x="10" y="12" width="45" height="32" rx="5" transform="rotate(-4 32 32)" fill="#ffb356"/>
 <rect x="7" y="17" width="49" height="34" rx="4" fill="#ba87fa"/>
 <rect x="4" y="22" width="56" height="35" rx="7" fill="${color('wallet','655281 392d53')}" stroke="#98829f"/>
 <rect x="7" y="25" width="50" height="29" rx="5" stroke="#d7acce" stroke-dasharray="2 2" opacity=".56" fill="none"/>
 <path d="M61 33H48c-9 0-9 13 0 13h13Z" fill="#b48bc4"/><circle cx="49" cy="39.5" r="3" fill="#ffdd9f"/>`);
 object('news',`<rect x="7" y="8" width="52" height="49" rx="7" fill="#a0adc0"/><path d="M5 9q0-4 4-4h39q4 0 4 4v42q0 5 3 6H12q-7 0-7-7Z" fill="${color('news','fffbee dedfea')}"/>
 <path d="M11 12h35v10H11Z" fill="#d9524c"/><text x="28.5" y="20" font-size="9" fill="#fff" font-family="Georgia, serif" font-weight="bold" text-anchor="middle" letter-spacing=".8">POST</text>
 <path d="M11 27h16v13H11Z" fill="#61778d"/><path d="M31 28h15m-15 5h15m-15 5h9m-29 6h35m-35 5h31" stroke="#73768b" stroke-width="2.3"/>`);
 object('signal',`<path d="M13 26 45 2" stroke="#2b3245" stroke-width="4.5" stroke-linecap="round"/><path d="M12 25 45 1.5" stroke="#dfe8f3" stroke-width="2.5" stroke-linecap="round"/><circle cx="45" cy="2.5" r="2.4" fill="#fff"/>
 <rect x="3.5" y="15" width="57" height="43" rx="9" fill="#a94932"/><rect x="3.5" y="13" width="57" height="42" rx="9" fill="${color('signal','ffbd7b ff714b f15737')}" stroke="#ffba8d" stroke-width="1.3"/>
 <rect x="9" y="18.5" width="46" height="9.5" rx="3.2" fill="#462b34"/>${rows(14,i=>`<path d="M${13+i*2.9} 20v${i%3?2.3:4}" stroke="#ffe0a6" stroke-width="1.2"/>`)}<path d="M34 19v8" stroke="#ff753f" stroke-width="2"/>
 ${rows(4,i=>`<rect x="10" y="${33+i*4.5}" width="21" height="2.5" rx="1.25" fill="#6a2f2c"/>`)}
 <circle cx="46" cy="41" r="9" fill="#5a302a"/><circle cx="46" cy="40" r="8" fill="${glint}"/><path d="M46 40l4-4" stroke="#6b4c42" stroke-width="2"/>`);
 object('tools',tile('gear','cfd6e2 9aabc1 78889f')+`
 <circle cx="32" cy="31" r="22.5" stroke="#dce8f6" stroke-width="1.5" fill="#394257"/>
 <g fill="${glint}">${rows(12,i=>`<rect x="29.5" y="10" width="5" height="10" rx="1.3" transform="rotate(${i*30} 32 31)"/>`)}
 <circle cx="32" cy="31" r="16"/></g><circle cx="32" cy="31" r="10.5" fill="#465268" stroke="white"/><circle cx="32" cy="31" r="6.5" stroke="#171e2b" stroke-width="1.4" fill="${glint}"/>`);
 object('trash',`
 <ellipse cx="32" cy="54" rx="17.5" ry="6" fill="#8a9ab1"/><path d="M10 14 14 54c2 6 34 6 36 0l4-40Z" fill="${color('can','c2d6e5 aab9ce 91a3be')}" fill-opacity=".92" stroke="#ecf4ff" stroke-width="1.4"/>
 ${rows(8,i=>`<path d="M${14.5+i*5} 20l${3-i*.86} 33" stroke="#62728a" stroke-width="1.8" opacity=".6"/>`)}
 <ellipse cx="32" cy="14" rx="22.6" ry="7" fill="#e0e9f4"/><ellipse cx="32" cy="14" rx="19" ry="5.1" fill="#657792"/><path d="M17 13 23 4l13 3 1 6 5-4 5 6q-8 6-27 2Z" fill="#fffcf2"/><path d="m22 13 6 2 6-3 5 4" stroke="#a2afc2" stroke-width="1" fill="none"/>`);
 object('doc',`<path d="M12 4H40L53 17V59H12Z" fill="#fff8e9"/><path d="M40 4V17H53" fill="#b3bfda"/><path d="M19 25h27M19 31h27M19 37h21M19 44h24M19 50h13" stroke="#7b8fac" stroke-width="2.8"/>`);
 object('house',tile('house','82d7cf 378e96 1a5968')+'<circle cx="32" cy="33" r="18" fill="#134659" stroke="#90c2bd" stroke-width="2"/><circle cx="32" cy="33" r="9" stroke="#ffbf6a" stroke-width="6" fill="#1e4652" stroke-dasharray="3 2.6"/><path d="M10 26q0-13 22-13t22 13l-1 6-12-1-2-9H25l-2 9-12 1Z" fill="#153449"/><path d="M10 24q0-13 22-13t22 13l-1 5-12-1-2-8H25l-2 8-12 1Z" fill="#fff1d2"/><path d="M8 32q-5 24 24 22" fill="none" stroke="#113649" stroke-width="2.5"/><circle cx="32" cy="33" r="5" fill="#f3d9b3"/>');
 object('trace',tile('trace','65adb7 28787d 195260')+'<path d="M18 16h22a8 8 0 0 1 0 16H24a8 8 0 0 0 0 16h22" stroke="#dcfff8" stroke-width="4" fill="none"/><circle cx="18" cy="16" r="6" fill="#ffb982"/><circle cx="46" cy="48" r="6" fill="#ffdc99"/>');
 object('mixer',tile('mix','865f9d 383760')+'<path d="M17 13v37M32 13v37M47 13v37" stroke="#18142e" stroke-width="4" stroke-linecap="round"/><path d="M12 24h10m5 17h10m5-22h10" stroke="#ffdaac" stroke-width="7" stroke-linecap="round"/>');
 object('help',tile('help','b5baff 8165dc 524baf')+'<text x="32" y="47" fill="white" text-anchor="middle" font-family="Georgia" font-size="46">?</text>');
 object('pip',`
 <defs><radialGradient id="face" cx=".35" cy=".2" r=".8"><stop stop-color="#385168"/><stop offset=".52" stop-color="#132637"/><stop offset="1" stop-color="#071725"/></radialGradient></defs>
 <ellipse cx="51" cy="92" rx="33" ry="5.6" fill="#000818" opacity=".35"/>
 <path d="m53 26 5-15" stroke="#25344d" stroke-width="5"/><path d="m53 25 5-15" stroke="#e0dcd2" stroke-width="2.5"/>
 <circle cx="59" cy="10" r="5.6" fill="#ff7346"/><circle cx="57" cy="7.8" r="2" fill="#ffdbad"/>
 <g fill="${color('pp','fff8dd f0e6d8 a9b2c4')}" stroke="#2e3447" stroke-width="1.8">
 <rect x="29" y="69" width="17" height="21" rx="8" transform="rotate(18 37 79)"/><rect x="54" y="69" width="17" height="21" rx="8" transform="rotate(-18 62 79)"/>
 <rect x="28" y="50" width="44" height="32" rx="16"/><rect x="16" y="52" width="13" height="23" rx="7" transform="rotate(25 22 64)"/><rect x="72" y="52" width="13" height="23" rx="7" transform="rotate(-25 78 64)"/>
 <rect x="7" y="34" width="12" height="21" rx="6" fill="#ffa36b"/><rect x="81" y="34" width="12" height="21" rx="6" fill="#ffa36b"/>
 <path d="M50 18C23 18 13 28 13 48q0 18 37 18t37-18C87 28 77 18 50 18Z"/>
 </g>
 <path d="M50 27q-29 0-29 19 0 14 29 14t29-14q0-19-29-19Z" fill="url(#face)" stroke="#747e8c" stroke-width="1.8"/>
 <path d="M29 36q5-7 22-6" fill="none" stroke="#90b5d4" stroke-width="2.4" opacity=".6" stroke-linecap="round"/>
 <g class="pip-eyes" fill="#9cfcfc"><rect x="34" y="37" width="6.5" height="13" rx="3.2"/><rect x="59.5" y="37" width="6.5" height="13" rx="3.2"/></g>
 <path d="M46 48q4 5 8 0" fill="none" stroke="#98ecec" stroke-width="2.2" stroke-linecap="round"/>
 <path d="M47 72h6" stroke="#ec734b" stroke-width="4" stroke-linecap="round"/>`,'0 0 100 100');
 document.body.insertAdjacentHTML('afterbegin',`<svg class="assets" width="0" height="0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>${gradients.join('')}${symbols.join('')}</defs></svg>`);
}
function obj(name,size=48){
 return `<svg class="obj obj-${name}" width="${size}" height="${size}" aria-hidden="true"><use href="#obj-${name}"/></svg>`;
}

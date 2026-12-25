'use strict';
// The scene on the last page is the ferry drawn on the first repair ticket.
function harbor(){
  const rand=seed(912);
  const gold='#ffda89',ink='#101f2a';
  const light=(x,y,r)=>C(x,y,r*3.4,'url(#halo)')+C(x,y,r,'#ffe9a1','#ffb04b',.7);
  const water=(x,y,w,col)=>P('M'+x+' '+y+'q'+w/3+' -2 '+w+' 0','none',col,1.8);
  const buildings=many(29,i=>{
    const w=20+rand()*12,h=12+rand()*28;
    return G(i*25-7,124-h,P(`M0 0L${w/2} -${w*.45}L${w} 0v${h}H0Z`,rand()<.5?'#332b37':'#222534')+
      R(3,-9,4,11,0,'#2d2b37')+many(2,j=>R(4+j*9,4,5,7,1,rand()<.64?gold:'#423549')));
  });
  const town=P('M0 77Q93 27 153 85T300 86Q337 70 447 90Q552 107 615 67T730 53V150H0Z','#69505a')+
    P('M0 90Q80 52 132 82T236 97L322 104L405 92L480 98Q547 77 601 83L730 68V146H0Z','#36364a')+
    buildings+R(0,120,720,8,1,ink)+P('M620 124L625 77H638L646 124Z','#eae1be')+R(621,73,21,6,1,ink)+R(625,59,13,14,1,'#ffb762')+
    P('M619 59L631 48L645 59Z',ink)+light(631,65,6)+P('M623 65L396 49L412 78Z','#ffde983b');
  const boat=G(347,153,
    P('M-132 -4Q-23 -1 139 -12Q126 12 96 14L-115 14Z',ink,'#fecc75',1.2)+
    P('M-129 1Q-21 7 134 -6L128 0Q-4 9 -125 6Z','#b64d2e')+
    R(-102,-45,145,39,2,'#d7ad72',ink,3)+R(-111,-49,151,6,2,ink)+
    many(8,i=>R(-95+i*16,-38,11,19,3,'#ffca6c',ink,2))+
    R(29,-62,61,53,2,'#e1ba7f',ink,3)+R(23,-67,72,8,2,ink)+
    many(3,i=>R(35+i*17,-54,14,23,1,'#ffdf8a',ink,2))+
    P('M-71 -48L-78 -85H-56L-51 -48Z',ink)+P('M-76 -76H-54L-53 -69H-75Z','#c96641')+
    P('M-128 -7V-27H-99M90 -22L127 -24V-13M53 -63V-101','none',ink,3)+
    P('M53 -100Q35 -92 17 -98L22 -91L15 -84Q38 -81 53 -90Z','#df6844')+
    P('M-123 -30Q-22 -35 53 -95Q76 -57 127 -37','none',ink,1.6)+
    many(13,i=>{
      const t=i/12;
      return light(-123+202*t-26*t*t,-30-10*t-55*t*t,3.8);
    })+many(6,i=>light(53+i*10+1.04*i*i,-95+15.2*i-.72*i*i,3.8))+
    C(104,-35,5,ink)+R(100,-32,9,16,2,ink)+P('M98 -36L112 -38L109 -42L100 -42Z','#a13f2b')+
    C(117,-43,5,ink)+R(111,-39,12,23,2,ink)+P('M111 -46H124L121 -51H115Z',ink)+
    P('M-114 14L-137 14L-158 18M105 14L143 17M141 14L172 16','none','#f8dea0',2),0,'class="boat"');
  return `<svg viewBox="0 0 720 228" role="img" aria-label="The lantern boat passing the lighthouse at twilight">
    <defs>${gradient('skyline','101d35 303653 865661 e09663','x1="0" x2="0" y1="0" y2="100%"')}${gradient('harbor','654756 284353 12323d 0e242e','x1="0" x2="0" y1="0" y2="100%"')}
      <radialGradient id="halo"><stop stop-color="#ffbf5b" stop-opacity=".85"/><stop offset="1" stop-color="#ff9124" stop-opacity="0"/></radialGradient>
    </defs>`+
    R(0,0,720,130,0,'url(#skyline)')+many(107,()=>C(rand()*720,rand()*100,rand()*1.25,gold))+
    P('M135 18A26 26 0 1 0 155 56Q116 52 135 18','#fff0b4')+
    star(172,31,.65,'#fff6b8')+star(535,48,.75,'#fff6b8')+town+
    R(0,128,720,100,0,'url(#harbor)')+
    many(280,i=>water(rand()*720,128+rand()*100,rand()*34,i%4?'#cedead26':'#ffc17b62'))+
    [53,129,161,352,395,560,630].map(x=>many(22,i=>water(x+rand()*30-25,127+rand()*94,rand()*27,i%3?'#ffc775a1':'#fff0c8'))).join('')+
    boat+P('M476 86q22 9 2 22M486 78q34 17 3 39M499 71q45 24 6 55','none',gold,3,'class="call" stroke-linecap="round"')+
    R(0,0,720,228,0,'url(#patina)')+'</svg>';
}

/* Painted miniatures for the book of accounts. */
const Art = (() => {
  'use strict';
  const ink='#573b25', gilt='#f3cb7c', cream='#fff1be';
  const path = (d,fill='none',stroke=ink,width=1.5) => '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
  const svg = (body,box='0 0 48 48') => '<svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="'+box+'" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>';
  const line = d=>path(d,'none','currentColor',3.3);
  const el = (x,y,rx,ry,c,s=ink,w=1.5)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
  const cluster = (pts,r,fill,edge=ink)=>pts.map(([x,y])=>el(x,y,r,r,fill,edge,.9)).join('');
  const drawings={
    camel:svg(
      path('M7 39Q14 36 20 38L29 37 37 39 48 37 63 39 44 40 14 40Z','#ebc67b','none')+
      path('M6 27Q4 19 9 16L13 14Q20 -1 29 13Q34 17 38 18Q41 13 43 7L42 2 46 5Q52 2 54 7L61 10Q61 15 53 13L50 12Q49 21 43 25L47 33 51 35 45 36 38 27 33 35 36 38 30 38 32 25Q23 27 18 24L21 34 25 36 20 37 14 28 8 36 12 38 5 38 8 30 10 20Q7 20 6 27Z',gilt,'#241f19',1.2)+
      path('M14 14L32 14 31 23 23 26 15 22Z','#a8472d','#673820',1.2)+
      path('M16 17L29 17 28 21 23 23 17 20ZM23 17L21 20 24 21 26 19Z','none',cream,1)+
      path('M51 7L53 12Q52 23 39 24M48 9Q47 15 44 18','none','#683b23',1.1)+el(49,7,.9,.9,ink,'none')+
      path('M5 11L7 6 9 11 7 15ZM33 5L35 1 36 5 35 9ZM58 22L60 17 62 22 60 26Z',gilt,'none'),'0 0 66 43'),
    coin:svg(el(23,28,18,14,'#be722d','#322719',2)+
      path('M5 21V28M41 21V28M10 28V36M15 31V39M21 32V41M27 32V40M33 30V38','none','#633f1e',1.5)+
      el(23,22,18,15,'#edb554','#402b1d',2)+el(23,22,14.4,11.8,'#dd9544','#ffe39b',2)+
      path('M23 12L27 19 34 22 27 25 23 32 19 25 12 22 19 19Z','#ffdf81','#a46722',1)+
      path('M10 17Q18 7 32 13','none',cream,2)),
    crate:svg(path('M5 14L21 5 43 12 43 35 26 44 5 36Z','#996338','#332619',2)+
      path('M5 14L21 5 43 12 26 21Z','#edc586')+
      path('M5 14L26 21V44L5 36Z','#bf8143')+
      path('M8 19L22 24V38L8 33ZM29 24L40 18V32L29 38Z','#84512f')+
      path('M6 18L9 16 25 38 22 41ZM28 35L40 15 42 19 31 39ZM10 12L15 9 35 16 31 19Z','#e7b76b')+
      path('M5 14L26 21 43 12M26 21V44','none','#ffe0a2',1.5)),
    flag:svg(path('M10 44L14 5','none','#f8ca77',3)+
      path('M15 7C26 1 33 18 45 9L40 21 44 31C32 39 23 21 13 29Z','#b44b31','#f3c673',2)+
      path('M26 10L28 17 35 21 28 22 25 28 23 21 17 17 23 17Z',cream,'none')+el(14,5,3,3,gilt,'#876438',1)),
    book:svg(line('M4 8Q16 5 24 12Q32 5 44 8V37Q32 34 24 41Q16 34 4 37ZM24 12V41M10 16L17 18M10 23L17 25M31 18L38 16M31 25L38 23')),
    reset:svg(line('M8 20A17 17 0 1 1 11 35M8 8V20H20')),
    down:svg(line('M10 17L24 31 38 17')),
    cross:svg(line('M11 11L37 37M37 11L11 37')),
    pin:svg(path('M24 44Q8 26 8 18A16 16 0 1 1 40 18Q40 26 24 44Z','currentColor','none')+el(24,18,6,6,'#faedc8','none')),
    arrow:svg(line('M4 24H43M28 10L43 24 28 38')),
    shield:svg(path('M24 4L42 10 40 27Q37 37 24 44Q11 38 8 27L6 10Z','#bf9151')+
      path('M24 8L38 13 36 26Q33 35 24 39Q15 35 12 26L10 13Z','#35665b')+
      path('M24 12L27 20 33 23 27 25 24 34 21 25 15 23 21 20Z',cream,'none')),
    road:svg(path('M11 42Q37 30 19 24Q4 19 25 12L31 5 34 8Q12 18 26 21Q51 27 30 42Z','#e2bd80')+
      path('M6 15V37M2 32H10M34 14V19M4 8H23L28 13 23 18H4Z','#a86433')+
      path('M10 12L21 12','none',cream,1.3)),
    calendar:svg(path('M6 9L41 6 44 39 8 43Z','#cda66e')+path('M4 7L39 4 42 37 7 40Z','#f4e3b8')+
      path('M4 7L39 4 40 14 5 17Z','#b05135')+path('M12 3L13 10M30 2L31 9','none',ink,3)+
      path('M11 22L34 20M12 27L35 25M12 32L35 30M19 19L20 34M26 19L27 33','none','#8e683b',1.1)+el(29,27,5,5,'#aa4129','#f6d796',1)),
    Grain:svg(path('M9 10Q21 15 35 8L31 17Q46 27 40 39Q28 46 8 41Q1 33 15 18Z','#c79955')+
      path('M16 19Q2 36 14 40L30 41Q15 39 23 18Z','#efd598','none')+
      path('M13 18Q25 23 32 16M13 16Q25 21 33 14M16 20L10 25M29 20L34 26','none','#734521',1.3)+
      path('M18 37L24 21M20 33L16 28M22 30L26 27','none','#815427',1.7)+
      path('M24 17L29 3M28 16L39 4M19 17L14 3','none',ink,1.5)+
      cluster([[18,12],[13,7],[15,11],[26,10],[25,6],[29,5],[31,8],[33,11],[36,6],[38,3],[39,9]],2.5,'#efbb48')),
    Wine:svg(path('M12 13Q-1 7 7 28Q10 32 15 31M27 12Q41 6 35 25L31 31','none',ink,5)+
      path('M12 13Q-1 7 7 28Q10 32 15 31M27 12Q41 6 35 25L31 31','none','#c87241',2.2)+
      path('M14 4H26L25 12C38 17 32 34 24 39L27 43H13L16 39Q1 19 15 12Z','#b55530')+
      path('M16 8L16 14Q8 20 15 32L17 34 16 21 20 13 20 8Z','#ed9955','none')+
      path('M13 3H27V8H13ZM9 19Q21 22 31 19V26Q21 29 10 26Z','#e7b25c')+
      path('M11 22L15 25 19 22 22 25 26 22 30 24M17 37H23','none','#803a22',1.2)+
      path('M31 30Q31 20 43 21L41 30Z','#5d8040')+
      cluster([[30,31],[35,29],[40,31],[27,35],[33,35],[38,36],[42,35],[31,39],[37,40],[34,44]],3.4,'#81415d','#48273c')),
    Silk:svg(path('M5 17L29 6Q41 2 43 14V28L16 41Q4 42 4 31Z','#376473')+
      path('M6 19L29 7Q41 2 43 14L17 26Z','#6ea7ac')+
      path('M5 18Q2 21 4 34Q7 44 16 41Q22 38 16 26Q15 17 5 18Z','#e6ce93')+
      path('M7 24Q13 20 15 31Q16 40 10 36Q5 29 10 27L12 31','none','#78552e',1.8)+
      path('M8 20L34 7Q41 6 44 14L40 28 21 39 20 25Z','#ad3f46')+
      path('M14 21L40 9M21 30L42 18M21 34L41 22','none','#ffc886',1.5)+
      path('M25 14L33 18 30 33 25 36 27 20 19 16Z','#d4a449')+
      path('M10 18L32 7','none','#ffb3a0',1.2)),
    Glass:svg(path('M16 4H32L30 10H28L30 16Q46 23 37 39Q25 47 11 39Q2 23 18 16L20 10H16Z','#82babb')+
      path('M11 27Q23 30 37 26Q39 42 24 42Q10 42 11 27Z','#2e8584','none')+
      path('M17 20Q8 28 16 36M21 13L22 18M19 38L24 39','none','#e3ffff',3)+
      path('M16 5H32V9H16ZM18 11H30V14H18ZM16 19Q23 23 32 19M13 39Q24 42 35 39L35 43H13Z','#e6b35c')+
      path('M30 12Q43 10 41 22L38 26','none','#684622',1.5)+
      path('M27 27L31 21 34 27 31 34Z',cream,'none')),
    Spices:svg(path('M4 26Q12 21 20 11L25 9Q29 19 44 26Z','#c9502e')+
      path('M4 26L20 11 24 10 14 26Z','#f09d47','none')+
      path('M3 25Q23 30 45 25Q43 36 31 39L34 42H14L17 39Q6 37 3 25Z','#bb7238')+
      path('M5 29Q23 34 43 29L40 34Q26 39 9 34Z','#efb250')+
      path('M11 31L15 34 19 32 23 35 27 32 31 35 35 31M16 38H31','none','#923e21',1.2)+
      path('M28 19L39 4 42 8 32 22Z','#a36334')+
      cluster([[23,14],[18,19],[15,22],[22,23],[26,20],[30,24],[9,39],[6,42],[39,39],[43,42]],1.5,'#9b3422')),
    Spring:svg(path('M12 43Q22 22 34 12','none',gilt,2)+
      path('M17 33Q1 27 6 12Q22 22 17 33ZM27 20Q20 5 41 3Q44 17 27 20ZM21 29Q34 18 43 26Q34 39 21 29Z','#bdd291','#e8d59b',1.4)+
      path('M17 33L11 21M27 20L37 8M21 29L36 27','none','#587249',1.3)),
    Summer:svg(el(24,24,11,11,gilt,'#e28f37',2)+Array.from({length:12},(_,i)=>'<g transform="rotate('+i*30+' 24 24)">'+path('M24 2L21 10H27Z',gilt,'none')+'</g>').join('')),
    Autumn:svg(path('M21 39L3 31 9 25 4 14 16 18 15 8 24 2 32 11 30 19 44 12 39 24 45 30 28 38Z','#c77439',gilt)+path('M23 46L24 10M24 30L12 23M24 28L37 21','none',cream,2)),
    Winter:svg(Array.from({length:6},(_,i)=>'<g transform="rotate('+i*60+' 24 24)">'+path('M24 3V24M17 8L24 15 31 8','none','#d2f3f2',2.8)+'</g>').join(''))
  };
  function seal(town) {
    const sigils={
      grape:path('M21 19Q14 9 31 12Q29 18 21 19ZM23 22Q29 12 37 20Q34 24 23 22Z',cream,'none')+cluster([[16,23],[22,24],[28,25],[18,29],[24,30],[20,35]],3.3,cream,town.color),
      peak:path('M9 32L19 16 23 21 28 12 40 32H34L28 20 25 25 29 32 23 32 19 25 15 32Z',cream,'none'),
      star:path('M24 8L28 19 38 16 31 25 38 33 28 30 24 41 20 30 10 33 17 25 10 16 20 19Z',cream,'none'),
      sun:el(24,24,7,7,cream,'none')+Array.from({length:10},(_,i)=>'<g transform="rotate('+i*36+' 24 24)">'+path('M24 9L22 15H26Z',cream,'none')+'</g>').join(''),
      moon:path('M28 10Q12 25 35 33C24 45 5 28 14 16Q21 9 28 10ZM32 13L34 18 39 20 34 22 32 27 30 22 25 20 30 18Z',cream,'none'),
      wheat:path('M13 33L31 15M19 27L12 23M24 22L17 18M29 17L25 12M18 29L25 34M23 24L31 29M28 19L35 23','none',cream,3),
      castle:path('M13 34V18H17V21H20V13H23V16H26V13H29V21H32V18H35V34H27V29Q24 22 21 29V34Z',cream,'none')
    };
    return svg(path('M8 30L4 48 14 44 19 49 23 35 31 49 36 43 45 46 38 30Z','#ac722f')+
      path('M5 6Q14 8 24 2Q34 8 43 6L42 23Q41 36 24 45Q6 36 6 23Z','#edc77f')+
      path('M9 10Q17 10 24 6Q31 10 39 10L38 23Q37 34 24 41Q11 34 10 23Z',town.color)+sigils[town.sigil],'0 0 49 50');
  }
  return {icon:name=>drawings[name],seal};
})();

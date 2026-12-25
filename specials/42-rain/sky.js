'use strict';
(()=>{
const cloud=(x,y,k,color)=>`<g transform="translate(${x} ${y}) scale(${k})" fill="${color}">
<path d="M-237 12Q-245-5-189-12Q-181-51-135-45C-114-151 23-169 52-84Q98-105 118-54Q172-54 185-17Q276-11 249 7Q48 27-237 12Z"/>
<ellipse cx="70" cy="31" rx="150" ry="5"/><ellipse cx="-115" cy="46" rx="67" ry="3"/>
<path d="M-132-47Q-98-133-18-124Q-98-146-132-47M55-76Q94-89 111-56Q99-96 55-76" fill="#ffffec"/></g>`;
const leaf=(x,y,k,a,color)=>`<path transform="translate(${x} ${y}) rotate(${a}) scale(${k})" d="M0 0C-40-35 22-70-18-105Q-27-134-5-147C-2-93 64-91 27-40Q11-13 12 0Z" fill="${color}"/>`;
function bank(x,k){
 return `<g transform="translate(${x} 914) scale(${k} 1)">
 <path d="M-50 0V-174Q70-133 104-64Q224-116 296-50Q411-46 452 0" fill="#499999"/>
 ${leaf(94,-18,1.58,-24,'#398b8c')}${leaf(96,-20,1.5,15,'#398b8c')}${leaf(245,4,1.16,28,'#65ada1')}
 <g transform="translate(178 -30)" fill="none" stroke="#ef8474" stroke-width="16" stroke-linecap="round">
 <path d="M0 0Q-25-38 8-88L-2-150M-3-54Q62-74 49-126M2-93Q-49-91-58-135M51-101L79-114M4-122L22-145"/>
 </g>
 ${leaf(37,6,1.2,38,'#1d6e7c')}${leaf(36,4,1.65,-9,'#225d73')}${leaf(142,6,.86,39,'#236c7c')}${leaf(233,10,.95,-10,'#2b8081')}${leaf(304,8,.75,45,'#2b8081')}
 <path fill="#195169" d="M-15 0V-88Q32-127 63-64Q116-85 137-35Q195-68 234-25Q287-32 331 0Z"/>
 <path d="M42 0Q118-11 115-68M92-17Q86-72 65-77M103-33Q145-30 164-61" stroke="#ffc172" stroke-width="13" stroke-linecap="round" fill="none"/>
 </g>`;
}
const island=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})" opacity=".58"><path d="M-90 0L-64 53L-38 61L-22 103L-11 72L5 82L29 37L63 37L88 0Z" fill="#599bab"/><path d="M-90 0Q-53-21-19-13Q-18-38 13-27Q72-25 88 0Q-2 23-90 0" fill="#65b7ac"/>
<path d="M-16-8Q3-33-4-76M-9-24Q-35-23-32-53M-1-45Q23-50 25-66" stroke="#67aca7" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M35 2L38 122M46 7L48 86" stroke="#fff9df" stroke-width="4" stroke-linecap="round"/></g>`;
$('sky').innerHTML=`<div class="sun"></div><svg viewBox="0 0 1600 900" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
<g opacity=".32" fill="#fbffeb">${Array.from({length:34},(_,i)=>`<ellipse cx="${(193*i+125)%1700}" cy="${(71*i+66)%660}" rx="${17+(i*9)%92}" ry="${1+i%3}"/>`).join('')}</g>
<g opacity=".44">${cloud(35,325,1.4,'#ffffed')}${cloud(1434,353,1.2,'#fffde4')}${cloud(1070,590,.85,'#fffde4')}${cloud(424,514,.64,'#ffffed')}${cloud(1010,161,.32,'#fffdef')}</g>
${island(1360,437,.74)}${island(1470,388,.25)}${island(238,522,.56)}${island(111,476,.21)}
<g opacity=".76">${cloud(43,580,1.43,'#fff8df')}${cloud(1620,594,1.85,'#fff6dc')}${cloud(1222,663,.86,'#fff3d4')}</g>
<path d="M0 661Q71 550 184 636Q237 616 287 682Q387 635 451 740Q493 707 592 756Q783 713 906 789Q1059 709 1193 755Q1238 676 1318 683Q1368 583 1468 631Q1514 570 1600 605V900H0Z" fill="#fff3d1"/>
<path d="M0 710Q180 631 303 766Q446 672 579 818Q663 741 799 830Q940 757 1081 809Q1152 696 1296 745Q1347 677 1446 702Q1518 635 1600 682V900H0Z" fill="#ffd7b4"/>
<path d="M0 774Q122 673 306 798Q456 786 494 846Q612 799 695 867Q846 821 931 866Q1129 783 1204 824Q1259 748 1353 770Q1453 674 1600 750V900H0Z" fill="#f3b3a1"/>
<path d="M0 802Q194 760 350 843Q471 806 569 887Q882 846 982 890Q1115 791 1251 843Q1340 749 1442 807Q1492 728 1600 756V900H0Z" fill="#88beb1"/>
${bank(0,1)}${bank(1600,-1)}
<g fill="#fffce1">${Array.from({length:31},(_,i)=>`<path d="M0-9Q1 0 7 0Q1 0 0 9Q-1 0-7 0Q-1 0 0-9" transform="translate(${(i*379+155)%1580} ${(i*179+131)%760}) scale(${.55+(i%3)*.26})"/>`).join('')}</g>
<path d="M1180 215q12-9 22 3q7-15 20-12M1231 178q12-7 17 2q6-10 15-8M1280 214q7-5 12 2q4-9 13-7" stroke="#4d97a8" stroke-linecap="round" fill="none" stroke-width="4"/>
</svg>`;
})();

/* Hand-cut covers for the games without a captured screen. */
function printCover(id) {
  const cream='#fff1cd', ink='#12272d', red='#ef6741', gold='#ffc84b';
  const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const rect=(x,y,w,h,c=ink,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
  const disc=(x,y,r,c=cream)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
  const line=(d,c=ink,w=3)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  const poly=(d,c=ink)=>'<path d="'+d+'" fill="'+c+'"/>';
  const turn=(deg,x,y,body)=>'<g transform="rotate('+deg+' '+x+' '+y+')">'+body+'</g>';
  const star=(x,y,r)=>poly('M'+x+' '+(y-r)+'l'+r*.22+' '+r*.78+' '+r*.78+' '+r*.22+' -'+r*.78+' '+r*.22+' -'+r*.22+' '+r*.78+' -'+r*.22+' -'+r*.78+' -'+r*.78+' -'+r*.22+' '+r*.78+' -'+r*.22+'Z',cream);
  const scene=(bg,detail)=>'<svg class="cover" viewBox="0 0 370 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+rect(0,0,370,200,bg)+detail+'</svg>';
  const sky=(x,y,c=gold)=>disc(x,y,48,c)+rep(6,i=>line('M0 '+(y+12+i*7)+'h370',i%2?'#ffffff19':'#0000000e',2+i/2));
  const stars=rep(23,i=>i%5===0?star((79*i+35)%365,(i*31+22)%113,5):disc((47*i+20)%360,(83*i+14)%125,1));
  const sea=(c='#245460')=>rect(0,136,370,64,c)+rep(37,i=>rect((23+i*71)%370,138+(i*19)%62,i%2?17:28,1.8,i%3?'#fff6ca50':'#00000035'));
  const peaks=(y,c)=>poly('M0 200V'+y+'l48 -34 39 27 43 -14 33 23 25 -17 24 11 67 -37 39 18 52 -22V200Z',c);
  const skyline=(y,c)=>rep(24,i=>rect(16*i-3,y-i*37%41,18,110,c));
  const wheel=(x,y,r)=>disc(x,y,r,ink)+disc(x,y,r*.79,cream)+disc(x,y,r*.63,ink)+disc(x,y,r*.2,gold);
  const gear=(x,y,r,c)=>rep(12,i=>turn(i*30,x,y,rect(x-r*.13,y-r,r*.26,2*r,c,1)))+disc(x,y,r*.84,c)+disc(x,y,r*.56,ink)+rep(3,i=>turn(60*i,x,y,rect(x-3,y-r*.6,6,r*1.2,c)))+disc(x,y,r*.16,c)+disc(x,y,r*.08,ink);
  const rails=(y,c)=>rect(0,y,370,5,c)+rep(20,i=>rect(i*20,y+6,10,8,c));
  const manuscript=(x,y,w,n,c=ink)=>rep(n,i=>rect(x,y+5*i,i%3===2?w*.72:w,2,c));
  switch(+id){
    case 4: return scene('#b8dbce',sky(200,88,'#f09163')+skyline(144,'#477372')+disc(185,101,43,ink)+rect(178,49,14,18,ink)+rect(183,22,3,33)+poly('M186 22l33 4-6 10-27 -3z',red)+rect(74,108,222,70,cream)+rect(78,116,214,56)+rep(10,i=>rect(87+i*21,117,7,48,cream))+poly('M64 108L185 71 306 108Z',ink)+line('M82 106L185 78 288 106Z',cream,2)+star(185,95,8)+rect(0,172,370,28)+rep(10,i=>disc(i<5?i*18:210+i*18,162,20,ink))+rep(4,i=>rect(100-i*7,171+i*6,170+i*14,2,cream)));
    case 7: return scene('#df9375',sky(259,68,cream)+peaks(120,'#ae5952')+peaks(146,'#5a4347')+rep(6,i=>disc(85+i*24,67-i*8,6+i*2,'#fff0c9bd'))+rails(150,ink)+rep(4,i=>rect(118+i*80,101,76,37,ink,4)+rep(4,j=>rect(124+i*80+j*17,108,12,16,j===2?red:gold,2))+wheel(130+i*80,141,8)+wheel(180+i*80,141,8))+rect(44,103,67,32,ink,12)+rect(82,82,30,50)+rect(88,88,17,15,gold)+rect(52,88,12,22)+rect(47,85,22,6)+rect(38,127,72,8,red)+wheel(60,139,11)+wheel(93,136,14)+disc(44,114,5,gold)+rep(5,i=>poly('M'+i*88+' 155h72l-28 45h-16z')));
    case 8: return scene('#e5b4cb',disc(185,100,81,'#e998b5')+rep(12,i=>{let a=Math.PI*i/6,x=185+Math.cos(a)*147,y=100+Math.sin(a)*74;return line('M185 100L'+x+' '+y,'#642f57',1.8)+disc(x,y,14,ink)+disc(x,y,12,i%3?cream:gold)+disc(x-4,y-2,2,ink)+disc(x+4,y-2,2,ink)+line('M'+(x-4)+' '+(y+4)+'h8',ink,2)})+rect(123,52,124,80,ink,22)+poly('M155 120v35l36-30z')+rep(3,i=>disc(158+i*27,92,8,cream)));
    case 9: return scene('#f4b655',rep(12,i=>line('M0 '+(10+i*16)+'h370','#fff1cd55',2))+rect(0,159,370,41,'#cd6842')+rect(77,34,152,125,ink,10)+rect(70,28,150,124,cream,9)+rect(83,40,120,82,ink,8)+line('M100 62l10 9-10 9m18 0h17','#8cf69e',4)+rect(164,132,38,5)+rect(232,63,59,96,ink,4)+rect(226,59,57,96,cream,5)+rep(3,i=>rect(235,70+i*11,39,6,ink))+disc(267,137,5,red)+poly('M88 146h137l26 34H65z',ink)+rep(3,i=>rep(11,j=>rect(93+j*11-i*4,151+i*7,9,5,cream)))+line('M280 144Q342 147 313 171',ink,3)+rect(282,161,29,18,cream,9));
    case 10: return scene('#222243',stars+rep(11,i=>turn(-24,187,94,'<ellipse cx="187" cy="94" rx="'+(15+i*15)+'" ry="'+(12+i*6)+'" fill="none" stroke="#9584db" stroke-width="1.3"/>'))+disc(185,94,32,gold)+disc(191,88,19,cream)+disc(77,159,13,red)+disc(260,32,10,'#8bd2d6')+disc(323,68,6)+disc(121,85,5,cream)+star(317,130,16));
    case 12: return scene('#eedda4',rep(18,i=>rect(i*22,0,1,200,'#97734240'))+rep(10,i=>rect(0,i*22,370,1,'#97734240'))+line('M40 43l111 39 71 -30M142 122l100 30 88 -33',ink,5)+disc(92,43,16,red)+gear(120,115,31,ink)+gear(163,132,18,red)+line('M276 129v-40l-10-6 20-7-20-7 20-7-10-7V42',ink,4)+rect(251,39,50,5)+poly('M32 177l2-44 17 14q16-10 28-2l18-14-2 46Z')+line('M44 158l5 2 5-2m16 0 5 2 5-2',cream,2)+rails(177,ink));
    case 13: return scene('#b94434',rep(20,i=>turn(i*18,183,130,poly('M183 130L180 -130h18Z','#e47145')))+disc(184,103,76,'#ffb45c')+rect(0,169,370,31)+rect(122,143,124,27,ink,11)+rect(135,134,98,11,cream,4)+turn(-29,174,88,rect(159,79,174,15,ink,6)+rect(139,42,63,91,ink,8)+rect(143,56,55,5,gold)+rect(143,111,55,5,gold)+rect(214,79,7,15,gold)));
    case 15: return scene('#92caac',sky(110,84,cream)+skyline(133,'#488683')+rep(2,i=>line('M'+(51+266*i)+' 139V42',ink,4)+rect(29+266*i,28,44,21)+rep(8,j=>disc(35+266*i+j%4*10,34+9*Math.floor(j/4),3.7,gold)))+poly('M0 80l90 38h190l90-38v87H0Z',ink)+rep(65,i=>disc((i*67)%373,125+i*13%25,2,i%3?cream:red))+rect(0,151,370,49,'#328364')+line('M0 183h370M185 151v49',cream,2)+disc(185,94,38,cream)+poly('M169 88l17-12 17 12-6 20h-21z')+rep(5,i=>turn(i*72,185,94,line('M185 79V61l-10-3h20l-10 3',ink,3))));
    case 18: return scene('#593864',rep(6,i=>turn(i*10-25,187,0,poly('M179 0h11l68 200h-147Z','#ffb8812a')))+turn(-7,185,100,rect(103,67,171,103,ink,8)+rep(7,i=>poly('M'+(107+i*24)+' 72h13l10 15h-13z',cream))+turn(-12,105,66,rect(101,39,170,24,ink,3)+rep(7,i=>poly('M'+(104+i*24)+' 42h14l10 17h-14z',cream)))+disc(190,126,26,red)+poly('M183 111l21 15-21 15z',cream)+disc(114,77,4,gold)));
    case 20: return scene('#c87547',rep(12,i=>rect(0,i*19,370,1,'#5d302a66'))+disc(176,100,85,ink)+disc(176,100,78,gold)+disc(176,100,70,ink)+rep(36,i=>turn(i*10,176,100,rect(175,35,2,i%3?5:10,cream)))+gear(146,93,26,cream)+gear(188,119,29,red)+gear(204,73,21,gold)+gear(302,70,23,ink)+turn(17,70,99,rect(61,17,6,149,cream)+rect(55,83,18,91,ink,6))+line('M275 161l54-42m-54 42 46-54',cream,5));
    case 21: return scene('#75b5b1',sky(265,65,cream)+peaks(127,'#367377')+sea()+poly('M76 134h214l-39 26H104Z')+line('M183 134V25M110 148h151',ink,4)+poly('M176 33L89 125h87Z',cream)+poly('M192 46v79h80z',red)+poly('M184 28l47 6-47 10z',ink)+rep(5,i=>disc(129+i*28,146,3,gold))+line('M70 44q6-8 12 0 7-10 15-3m-51 26q6-8 12 0 7-10 15-3',ink,2));
    case 22: return scene('#345855',turn(8,185,100,rect(30,0,180,224,'#9cc9ae')+manuscript(42,36,142,30))+turn(-9,190,108,rect(106,17,206,230,ink)+rect(100,10,205,224,cream)+rect(114,24,176,20)+rect(114,48,176,3)+rect(114,61,83,66,red)+disc(158,90,20,gold)+poly('M114 123l31-31 13 9 23-26 16 24v28h-83Z')+manuscript(208,61,78,14)+manuscript(114,137,172,12)+turn(17,225,129,rect(181,111,118,32,red)+star(241,127,11))));
    case 23: return scene('#d7b58c',sky(102,68,'#ffe9b5')+rect(0,164,370,36,ink)+rect(42,66,115,98,'#a24e35')+rect(49,72,101,87,'#e29356')+line('M54 77l90 76m0-76-90 76','#a24e35',7)+rect(71,97,48,23,cream)+rect(168,76,151,88,ink,8)+rect(173,82,141,76,'#42756b',5)+rect(220,64,44,13,ink,5)+rep(2,i=>rect(188+i*97,76,10,86,gold))+turn(-16,238,86,rect(214,49,58,77,cream)+disc(243,61,4,ink)+star(243,92,17)));
    case 24: return scene('#277283',rep(6,i=>poly('M'+(40+i*68)+' 0h32l-97 200h-60Z','#c6ffff19'))+peaks(190,'#144752')+rep(25,i=>disc((29+i*83)%370,(20+i*41)%167,i%4+1,'#cffce37a'))+poly('M234 101l67-26v63l-67-28Z')+rect(104,77,155,60,ink,30)+rect(106,73,146,55,gold,28)+rect(149,56,39,19,ink,7)+line('M168 56V37h-12',ink,7)+rep(3,i=>disc(135+i*40,100,14,ink)+disc(135+i*40,100,9,'#73cdc1'))+poly('M108 97L0 67v74l108-33z','#fffacf70')+rep(13,i=>line('M'+i*31+' 204q-16 -23 -5 -'+(20+i*9%50),ink,6)));
    case 25: return scene('#f4cb82',sky(280,60,cream)+peaks(130,'#db6746')+rails(167,ink)+rep(3,i=>rect(65+i*90,99,86,53,ink,6)+rect(68+i*90,102,80,40,i===0?red:'#3b6863',3)+rep(4,j=>rect(74+i*90+j*18,107,13,18,cream,2))+wheel(82+i*90,154,12)+wheel(132+i*90,154,12))+rect(43,72,10,95)+rect(30,22,36,76,ink,14)+disc(48,42,11,red)+disc(48,76,11,'#70dda8'));
    case 26: return scene('#362643',stars+disc(291,62,38,cream)+skyline(141,'#80465c')+rect(0,174,370,26)+rect(78,90,210,100)+rect(117,51,132,142)+rect(150,29,69,34)+rep(5,i=>rep(9,j=>rect(89+j*22,98+i*16,11,9,(i*5+j)%4?gold:'#965574')))+rep(5,i=>rect(131+i*23,62,12,22,cream))+rect(161,134,48,61,red)+rect(167,141,36,54)+disc(185,144,14,gold)+rect(183,141,4,44,gold)+rep(4,i=>rect(149-7*i,181+5*i,73+14*i,2,cream)));
    case 27: return scene('#275050',rep(20,i=>rect(i*20,0,1,200,'#fff4d22b'))+rep(10,i=>rect(0,i*20,370,1,'#fff4d22b'))+gear(124,85,66,gold)+gear(226,109,48,red)+gear(275,65,25,cream)+line('M0 164h370',ink,6)+rep(10,i=>wheel(i*40,181,14)));
    case 28: return scene('#547a92',stars+disc(86,52,30,cream)+peaks(147,'#345367')+sea('#142f43')+poly('M113 181l35-39 55-16 31 16 57 4 25 36z')+poly('M190 145l11-95h20l11 95z',cream)+poly('M195 107l3-25h26l4 25z',red)+rect(193,43,35,19,ink)+rect(197,46,27,13,gold)+poly('M187 43l24-16 23 16Z')+poly('M211 50L0 82v24l211-51z','#ffedb390')+rect(241,119,38,24,red)+poly('M235 119l25-16 25 16Z',cream)+rect(250,126,9,10,gold)+rep(75,i=>disc(i*73%370,i*47%200,i%3+0.4,'#fffffdab')));
    case 29: return scene('#43284f',stars+disc(185,90,64,gold)+disc(173,102,57,'#d94e39')+rep(2,i=>rect(i*297,0,73,200,ink)+rep(4,j=>rect(i*297,45+j*50,73,4,cream)+rep(5,k=>rect(i*297+5+k*13,14+j*50+(k%2)*7,10,30-(k%2)*7,[red,gold,'#61978e',cream][(i+j+k)%4]))))+poly('M101 107L185 130 269 107v56l-84 23-84-23Z')+poly('M106 100q42-1 79 21 41-22 79-21v58q-44 0-79 19-40-18-79-19Z',cream)+line('M185 123v52',ink,2)+turn(12,145,136,manuscript(120,118,51,8))+turn(-12,225,136,manuscript(199,118,51,8))+star(185,71,26));
    case 30: return scene('#a4394a',rep(8,i=>poly('M'+(i*51)+' 0h12L'+(270-i*27)+' 180h-89z','#ffaf5866'))+disc(185,98,61,gold)+rep(9,i=>disc(i*45+5,16,6,cream))+rect(0,175,370,25)+rep(14,i=>disc(7+i*28,170+(i*18)%16,16,ink))+line('M183 184V96l42-46',ink,5)+turn(33,221,51,rect(213,34,16,46,ink,8)+disc(221,35,16,cream)+disc(221,35,11,ink))+line('M109 182L85 132l-23-23m23 23 2-23m184 75 13-65 13-16m-13 16-6-21',ink,7));
    case 31: {
      const mint='#78efbb',pink='#ff7e9c';
      const blossom=(x,y,n,pitch,color)=>{
        const glow=disc(x,y,44,color+'16')+disc(x,y,33,color+'2c');
        const stem=line('M'+x+' '+y+' V160 h'+pitch+'v36',mint,3)+
          turn(-31,x,y+34,poly('M'+x+' '+(y+34)+'q-18 -6 -16 -22 18 2 16 22',mint));
        return stem+glow+rep(n,i=>turn(i*360/n,x,y,disc(x,y-15,9,color)))+
          disc(x,y,11,ink)+disc(x,y,6,gold);
      };
      return scene('#152639',stars+line('M16 170V75L105 17H265L354 75V170M20 171H350M185 16V35M70 42H300','#428a84',3)+
        rep(6,i=>rect(23+i*61,77,2,94,'#40847975'))+rect(0,177,370,23,'#193d42')+
        blossom(63,104,6,25,mint)+blossom(122,75,7,9,pink)+blossom(183,61,8,2,gold)+
        blossom(248,81,5,-11,mint)+blossom(308,114,8,-25,pink)+rect(61,175,245,8,'#346963',4)+rep(5,i=>disc(85+i*50,179,3,cream)));
    }
    case 32: {
      const ball=(x,y,r,c)=>disc(x+3,y+6,r,'#0c373c')+disc(x,y,r,c)+disc(x-3,y-4,r*.48,cream)+disc(x-3,y-4,2.4,ink)+disc(x+6,y-9,2.5,'white');
      return scene('#112833',rect(9,9,352,182,'#ab593f',18)+rect(20,19,330,162,'#216656',10)+
        rep(6,i=>disc([21,185,349][i%3],i<3?21:179,13,ink))+
        rep(16,i=>disc(101+i*11,117-Math.min(i,16-i)*10,i%2?1:2,cream))+
        turn(-34,89,132,rect(-50,128,121,7,gold,2)+rect(53,128,19,7,cream))+
        line('M206 66L322 40M208 72L314 60','#77e4c8',2)+
        ball(101,117,16,cream)+ball(203,66,21,red)+ball(276,132,20,gold)+
        rep(4,i=>disc(158+i*22,140+i*4,15,'#96cdf6'+[24,38,53,79][i]))+star(236,44,10)+star(313,122,6));
    }
    case 33: {
      const strip=rect(-20,17,416,166,ink)+rep(25,i=>rect(i*17-15,22,10,8,cream,1)+rect(i*17-15,169,10,8,cream,1))+
        rep(4,i=>{const x=i*102-17;return rect(x,36,95,128,i===2?'#ef6a49':'#e0c49b',3)+
          disc(x+54,71,26,cream)+rect(x+14,60,8,80,ink)+
          poly('M'+x+' 138l38-25 16 13 41-45v83h-95z','#695154')+
          (i===2?star(x+55,92,16):disc(x+43,95,10,ink)+poly('M'+(x+31)+' 133l4-29h16l8 29z',ink))+
          rect(x,138,95,26,ink)+rect(x+8,148,19,2,gold);});
      return scene('#a15540',turn(-8,185,100,strip)+line('M192 57V38H211M274 47H292V66M179 129V148H198M264 139H282V120',cream,4));
    }
    case 34: {
      return scene('#7bb9c6',sky(269,68,cream)+skyline(172,'#467687')+skyline(201,'#24465d')+
        line('M0 129Q116 192 226 140T396 134',ink,2)+rep(6,i=>rect(8,38+i*12,32+i*39%60,2,'#fff6d5aa'))+
        poly('M61 100L122 103 181 62 226 59 242 77 218 101 188 130 140 131Z','#193c54')+
        poly('M111 111L119 14 188 65 172 110Z','#e7e2cf')+
        poly('M138 85L124 28 153 53 169 89Z','#8a97ae')+
        poly('M150 123Q117 143 77 140L124 105 205 79Z','#acbfc8')+
        disc(214,70,23,'#243950')+disc(220,65,6,gold)+disc(222,65,3)+poly('M235 65L260 73 233 79Z',gold)+
        line('M196 82q13 13 28 6','#50d1ac',6)+line('M154 126l1 14 15 1m11-17 1 11 15-1',red,3)+
        turn(7,179,150,rect(154,133,51,33,cream,2)+line('M155 135L180 151 204 135',red,2)+disc(179,149,5,red)));
    }
    case 35: {
      const guest=(x,y,tint,n)=>line('M'+x+' '+y+'v-37',ink,4)+disc(x,y-38,6,tint)+rect(x-43,y-22,86,74,tint,32)+
          rep(n,j=>disc(x+(j-(n-1)/2)*23,y+4,10,cream)+disc(x+3+(j-(n-1)/2)*23,y+4,5,ink))+
          line('M'+(x-12)+' '+(y+23)+'q12 11 24 0',ink,4);
      return scene('#4a2d4d',rep(12,i=>rect(i*32,0,31,201,i%2?'#693952':'#55324e'))+
        rep(12,i=>rect(i*32,-10,32,40,i%2?red:cream,15))+
        guest(60,106,'#73cdc1',3)+guest(182,87,'#e9a1ca',1)+guest(307,104,gold,2)+
        rect(0,145,370,55,'#ee8351')+rect(0,152,370,4,ink)+
        rect(109,164,151,12,cream,6)+rect(132,148,104,18,'#8bd58b',9)+rect(126,139,112,13,ink,6)+
        rect(138,130,96,12,gold,4)+poly('M131 131Q145 92 185 102Q223 94 237 131Z','#ffae5d')+
        rep(6,i=>disc(153+12*i,119-i*7%12,2,cream))+star(84,58,8)+star(265,53,7));
    }
    case 36: {
      const boat=(x,y,k)=>turn(k,x,y,poly('M'+(x-22)+' '+y+'h44l-9 10h-26z',red)+
        line('M'+x+' '+y+'v-33',ink,2.4)+poly('M'+(x-3)+' '+(y-28)+'v24h-16z',cream)+
        poly('M'+(x+3)+' '+(y-21)+'v17h12z',gold));
      return scene('#0c2747',stars+disc(182,244,185,'#1b687c')+disc(182,244,171,'#28879a')+
        rep(6,i=>line('M-8 '+(127+i*14)+'Q88 '+(42+i*21)+' 176 '+(84+i*19)+'T380 '+(88+i*17),'#8fdfc956',3))+
        line('M23 154Q143 -55 349 55','#ffeaca9e',1.8)+disc(267,37,43,'#ffd68022')+
        disc(267,37,31,cream)+disc(257,49,7,'#ebbe81')+disc(282,31,10,'#f9d79b')+
        poly('M-18 159L36 114 82 135 111 200H0Z','#1d4e4b')+poly('M291 200L307 166 364 149 410 177V200Z','#1c464a')+
        boat(131,117,-15)+boat(247,154,9)+rep(15,i=>star((i*73+50)%363,113+(i*29+6)%81,1+i%4)));
    }
    case 37: {
      const envelope=(x,y,angle,c,stamp)=>turn(angle,x,y,
        rect(x-69,y-42,144,91,'#2d283766',5)+rect(x-72,y-45,144,90,c,4)+
        line('M'+(x-70)+' '+(y+41)+'l71-51 68 51','#50414a87',2)+
        poly('M'+(x-71)+' '+(y-44)+'h142l-71 65z','#fff3d4')+
        line('M'+(x-70)+' '+(y-43)+'l70 64 70-64','#995a3d',2)+
        disc(x,y+15,13,stamp)+star(x,y+15,8));
      return scene('#794044',rep(12,i=>rect(0,i*17,370,1,'#29192344'))+
        envelope(53,91,-18,'#87a8a2',ink)+envelope(268,71,22,gold,red)+
        envelope(165,109,-10,'#e7b57d','#c04429')+
        turn(12,284,141,disc(284,141,33,ink)+disc(284,141,29,red)+disc(284,141,24,ink)+
          line('M269 153l29-24m-23 0 24 24',cream,4))+rep(5,i=>star(64+49*i,9+i*31%49,4+i%3*3)));
    }
    case 38: {
      const oval=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
      return scene('#eca574',disc(179,103,91,'#fbd99d')+rep(7,i=>rect(0,39+i*19,370,2,'#763b3233'))+
        rect(0,160,370,40,'#8e443a')+oval(184,172,140,21,'#532d30')+oval(184,165,140,20,'#e7995b')+
        oval(184,163,120,14,'#71362d')+
        poly('M141 40H227Q209 72 240 90Q280 122 222 167H146Q89 121 130 90Q160 71 141 40Z','#125b60')+
        oval(184,40,44,9,'#248c8b')+oval(184,39,34,6,ink)+
        line('M137 86Q185 97 231 86M124 99Q183 111 245 99M123 136Q188 146 245 136',gold,4)+
        rep(6,i=>poly('M'+(122+i*21)+' 117l9-10 10 10-10 12z',cream))+
        line('M157 57Q165 72 148 81M140 143l10 10','#8ec2af',6)+
        turn(-31,57,121,rect(54,58,8,121,ink,3)+rect(51,64,14,41,'#8c4231',7))+disc(304,63,18,red));
    }
    case 39: {
      const oval=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
      return scene('#87b7aa',rep(10,i=>rect(i*38,0,18,200,'#fff6dc24'))+
        oval(183,167,157,24,'#24565c')+oval(184,161,157,21,cream)+oval(184,158,132,15,'#96bbad')+
        line('M276 88C363 33 364 139 272 143',cream,16)+
        poly('M70 77Q91 180 184 165Q275 178 297 77Z',cream)+
        oval(184,77,114,29,'#fae0aa')+oval(184,77,102,22,'#974839')+
        line('M94 78Q127 67 166 79T267 74M132 90Q163 83 180 85T243 87',gold,2)+
        turn(-10,177,73,poly('M138 70h78l-12 11h-54z',ink)+line('M177 70V10',ink,3)+
          poly('M171 19v47h-36z',red)+poly('M182 29l27 34h-27Z',cream)+poly('M178 9l21 6-21 6Z',gold))+
        rep(6,i=>disc(109+i*30,115+(i%3)*3,6,'#21777c'))+
        turn(24,245,79,rect(234,68,22,22,cream,3)+rect(237,70,17,5,'#c7ddd5',2)));
    }
    case 40: {
      return scene('#32284e',rect(0,159,370,41,ink)+
        poly('M44 58L247 7L366 160H68Z','#f3ab53')+
        poly('M48 58L300 5L367 114V159H119Z','#ffde89')+
        rect(0,156,79,45,ink)+line('M39 161V82l17-18','#728792',7)+
        turn(62,55,61,disc(55,61,14,cream)+poly('M39 76l8-31h17l10 31z',red))+
        poly('M113 159V129H153V105H193V82H234V60H278V46L367 61V162Z',ink)+
        poly('M136 159L363 81V162Z','#43365d')+disc(217,61,9,red)+
        poly('M214 68l-6 14h21l-10-14Z','#bd3d39')+line('M219 68l10-8M211 68l-7 6',red,2.5)+
        rect(274,6,3,44,ink)+poly('M278 7l27 9-27 8z',red)+star(184,46,8)+star(140,72,5)+star(321,34,6));
    }
    case 41: {
      const sock=(x,y,a,c)=>turn(a,x,y,rect(x-9,y-19,18,31,c,3)+rect(x-22,y,31,16,c,8)+rect(x-9,y-16,18,4,cream));
      return scene('#64cabb',rep(12,i=>rect(0,i*20,370,1,'#16767944'))+
        rep(9,i=>rect(10+i*41,0,1,200,'#16767944'))+
        rect(74,-8,222,230,ink,18)+rect(80,-9,210,226,cream,16)+
        rect(93,8,66,14,'#287e80',4)+rep(3,i=>disc(225+21*i,15,7,[gold,red,ink][i]))+
        disc(185,119,89,ink)+disc(185,119,81,'#7fb4ba')+disc(185,119,75,ink)+disc(185,119,67,'#1b4755')+
        poly('M119 133Q146 116 178 135T251 129A67 67 0 0 1 119 133Z','#41bbaa')+
        line('M121 133Q146 116 178 135T249 129',cream,3)+
        rep(6,i=>turn(i*60+20,185,119,rect(174,49,22,6,i%2?gold:cream,3)))+
        sock(163,102,-32,red)+sock(211,106,38,gold)+sock(181,157,120,'#2d7280')+
        rep(9,i=>disc([47,27,324,341,317,229,150,55,203][i],[44,102,125,43,76,151,134,154,70][i],4+i%4*3,cream)+
           disc([47,27,324,341,317,229,150,55,203][i],[44,102,125,43,76,151,134,154,70][i],2+i%4*3,'#69cdd0'))+
        star(138,75,12)+star(290,126,17)+star(75,78,10));
    }
    case 42: {
      const fan=(x,y,a,c)=>turn(a,x,y,line('M'+x+' '+y+'v-56m0 32q-23-8-23-26m23 8q18-4 18-21m-18 49q28-6 28-22',c,10));
      return scene('#4aaea2',rep(11,i=>turn(32,185,100,rect(15+i*58,-50,13+i%4*6,280,'#fff6cf22')))+
        poly('M0 164Q95 124 185 157T370 152V210H0Z','#f0c77b')+fan(49,155,-14,'#137c84')+fan(319,158,24,'#1c7986')+
        disc(188,109,66,'#963e31')+disc(188,109,60,gold)+
        fan(154,93,-27,red)+fan(181,90,8,'#9b4259')+fan(211,90,23,'#f68956')+
        rep(2,i=>'<g transform="translate('+(i?370:0)+' 0) scale('+(i?-1:1)+' 1)">'+
          line('M149 144l-33 10-10 18m46-29-21 25-2 14m11-49-33-2-9-21',ink,8)+
          poly('M113 119Q70 126 78 73L96 92L102 70Q139 84 113 119Z',red)+
          disc(88,94,4,cream)+'</g>')+
        rect(124,104,122,60,'#a3412e',28)+rect(124,98,122,60,red,28)+
        rep(2,i=>disc(157+57*i,104,19,ink)+disc(157+57*i,104,16)+disc(159+57*i,105,11,ink)+disc(155+57*i,100,4))+
        line('M176 130q9 12 18 0',ink,4)+rep(13,i=>disc((29+i*71)%370,170+(i*19)%28,i%2?2:4,'#aa634b'))+
        star(51,42,11)+star(284,75,7)+star(103,21,6));
    }
    case 43: {
      const record=x=>disc(x,112,68,'#101524')+rep(9,i=>disc(x,112,63-i*5,i%2?'#101524':'#27263c'))+
        disc(x,112,22,x<150?red:'#8bdbce')+disc(x,112,4,ink)+
        poly('M'+(x-8)+' 90l-19-38 17-5 5 41z','#fff5dc33');
      return scene('#382551',stars+disc(286,45,33,gold)+skyline(77,'#755085')+skyline(96,'#2b2442')+
        rect(0,82,370,118,'#bb5d6e')+rect(0,89,370,111,'#f39477')+
        record(83)+record(287)+rect(161,60,48,125,'#35253e',5)+
        rep(2,i=>rep(9,j=>rect(169+i*20,123-j*6,12,4,j<(i?6:8)?j<6?'#90dac8':gold:'#633950',1)))+
        rect(166,154,38,3,cream)+rect(173,146,7,18,gold,2)+
        line('M24 49v64l22 21M347 49v64l-22 21',cream,5)+
        disc(24,49,9,ink)+disc(347,49,9,ink)+
        turn(-39,47,135,rect(41,124,12,23,red,3))+turn(39,323,135,rect(317,124,12,23,'#8bdbce',3))+
        line('M149 34h17l6-14 9 23 10-32 6 23h21',gold,3));
    }
    case 44: {
      return scene('#17473e',rep(14,i=>rect(0,8+i*15,370,1,'#ffffff0d'))+
        rep(25,i=>rect(i*15,0,1,200,'#ffffff0d'))+
        line('M0 50l96 36M102 143L234 115M255 161L370 179',cream,5)+
        line('M1 56l91 35m12 57 124-26m32 44 117 20','#b6cba8',2)+
        rep(21,i=>disc(91+i*8,79-6*i+.44*i*i,2.1,cream))+
        gear(154,37,22,'#80a99c')+gear(189,50,16,'#80a99c')+
        disc(74,61,17,ink)+disc(74,60,15,red)+disc(68,55,5)+
        line('M305 0v87M282 73l-16-16m55 19 14-17M275 88l-18-4m76 2 15-6',cream,3)+
        disc(305,144,10,gold)+disc(305,89,9,gold)+
        poly('M270 139Q282 126 282 109A23 23 0 0 1 328 109Q328 125 340 139Z',gold)+
        line('M293 111q1-12 11-14',cream,5)+rect(268,136,74,7,'#e58e47',3)+
        turn(-14,62,171,rect(28,165,68,12,cream,3)+rect(30,174,64,3,'#bdcfb8'))+
        star(236,44,9)+star(51,22,6)+star(235,152,8));
    }
    case 45: {
      const cloud=(x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+
        rect(-52,-8,104,34,cream,17)+disc(-25,-5,19)+disc(-3,-16,26)+disc(23,-5,20)+
        disc(-12,4,3,ink)+disc(14,4,3,ink)+line('M-3 10q5 6 10 0',ink,2.4)+
        disc(-23,10,5,'#ffb797')+disc(24,10,5,'#ffb797')+'</g>';
      return scene('#8cd3d5',sky(284,63,'#ffe899')+peaks(145,'#6cb3af')+peaks(169,'#318483')+
        line('M227 53C179 71 228 121 154 122Q113 125 142 162',ink,1.8)+
        poly('M204 36l34-22 26 34-41 22z',red)+poly('M204 36l34-22-15 56z',gold)+
        line('M204 36l60 12m-26-34-15 56',cream,1.6)+
        rep(3,i=>turn(i*19-9,216-i*5,78+i*12,poly('M'+(207-i*5)+' '+(74+i*12)+'l18 9v-9l-18 9Z',i===1?red:gold)))+
        cloud(93,78,1.15)+cloud(286,112,.82)+
        rep(6,i=>line('M'+(52+i*16)+' '+(120+i%2*8)+'l-5 11','#286e84',3))+
        rep(6,i=>rect(83+i*32,171-i%3*8,26,34,cream)+poly('M'+(79+i*32)+' '+(171-i%3*8)+'l17-16 17 16z',red)+rect(92+i*32,184-i%3*8,8,18)));
    }
    case 46: {
      const chef=(x,c,h)=>'<g transform="translate('+x+' 102)">'+
        line('M-19 25l-14 40m50-40 15 40m-60-52-30 6m86-6 28-6',ink,10)+
        disc(0,0,45,ink)+disc(0,0,41,c)+
        rect(-28,-58,56,28,ink,3)+rect(-25,-54,50,21,cream,2)+
        disc(-21,-62,19,ink)+disc(21,-62,19,ink)+disc(0,-71,21,ink)+
        disc(-21,-62,16)+disc(21,-62,16)+disc(0,-71,18)+rect(-21,-63,42,18,cream)+
        disc(-14,-3,4,ink)+disc(14,-3,4,ink)+line('M-8 9q8 11 16 0',ink,3)+
        disc(-24,7,5,h)+disc(24,7,5,h)+poly('M-15 31l30-1 6 24h-42z',cream)+'</g>';
      return scene('#ed9672',rect(185,0,185,200,'#77c3b0')+
        rep(10,i=>rect(i*41,0,20,200,'#fff6d434'))+
        chef(92,red,'#ffbd73')+chef(278,gold,'#e08753')+rect(0,151,370,49,ink)+
        rep(2,i=>rect(i*185+32,158,121,15,cream,8)+rect(i*185+48,148,90,16,'#69ac75',8)+
           rep(3,j=>disc(i*185+68+j*24,149,10,i?red:gold)))+rect(182,0,6,200,cream)+
        disc(185,95,21,cream)+line('M171 95h28m-21-6-7 6 7 6m14 0 7-6-7-6',ink,3));
    }
    case 47: {
      return scene('#241e37',rect(31,17,308,116,cream)+rect(37,23,296,104,'#1b4755')+
        stars+disc(245,73,40,'#ffce99')+
        poly('M37 99l53-29 28 24 30-12 34 22 17-11 38 13 54-22 42 13v30H37Z','#142637')+
        rect(37,106,296,21,'#45687a')+rep(15,i=>rect(63+i*17,110+i*7%16,12,2,'#b4d2cc'))+
        line('M183 106V42',ink,3)+poly('M188 49l28 43h-28Z',gold)+poly('M178 57l-22 36h22Z',cream)+
        poly('M143 98h90l-17 13h-55Z',ink)+
        rep(2,i=>'<g transform="translate('+(i?370:0)+' 0) scale('+(i?-1:1)+' 1)">'+
           poly('M0 0H93Q90 60 41 96L76 174H0Z','#933751')+
           line('M13 0q1 48 22 85M40 0q0 54-5 82M70 0Q62 55 38 82','#d25759',5)+
           line('M0 87l40 3',gold,6)+'</g>')+
        poly('M29 135L190 73L287 160H96Z','#fff4ba2d')+line('M32 135L190 73L295 163','#fa7853',3)+
        disc(190,73,11,ink)+line('M185 79l10-12',cream,5)+
        rep(11,i=>rect(i*36-10,149,32,49,'#923750',12)+rect(i*36+10,170,32,55,'#54283f',11)));
    }
    case 48: {
      return scene('#ffad62',sky(245,76,'#fff6af')+peaks(121,'#e56d51')+sea('#218486')+
        poly('M45 168L87 113 128 41H178L225 119 287 148 340 166 294 182 105 185Z','#663f55')+
        poly('M45 168L87 113 128 41H147L111 135 180 171Z',ink)+
        poly('M114 64l14-23h50l34 54-30-18 16 45-41-58-23 27 3-21-36 32Z',red)+
        line('M147 46l4 15 34 50 42 21-12 19 31 16 69 5',red,12)+
        line('M147 46l4 15 34 50 42 21-12 19 31 16 69 5',gold,5)+
        rep(9,i=>disc(95+i*15,(i*17+10)%36,3+i%3,'#c24636'))+
        poly('M144 49L111 9 147 32 156 5 162 33 191 11 172 49Z',red)+
        poly('M39 163Q122 138 189 158L201 183 75 182ZM245 153L274 136 341 167 313 168Z','#92bd5c')+
        rep(3,i=>rect(84+i*31,144-i%2*14,24,21,cream)+poly('M'+(80+i*31)+' '+(144-i%2*14)+'l16-15 16 15Z',red)+rect(92+i*31,153-i%2*14,7,12))+
        line('M47 176l27 10 154 3m39-2 53-5 25-12',cream,3));
    }
    case 49: {
      const petal=(x,y,c)=>rep(7,i=>turn(i*360/7,x,y,disc(x,y-18,11,c)))+disc(x,y,16,ink)+disc(x,y,13,gold)+disc(x-5,y-2,2,ink)+disc(x+5,y-2,2,ink)+line('M'+(x-4)+' '+(y+4)+'q4 4 8 0',ink,2);
      return scene('#1d604c',rep(17,i=>rect(23*i,0,9,200,'#ffffff08'))+
        rep(2,i=>'<g transform="translate('+(i?370:0)+' 0) scale('+(i?-1:1)+' 1)">'+
          line('M39 211V99Q39 0 174-13',ink,24)+line('M39 211V99Q39 0 174-13',gold,16)+
          line('M62 60V126L107 150',cream,6)+turn(17,119,164,rect(73,154,91,24,ink,12)+rect(76,157,85,18,red,9)+rect(80,159,78,4,cream,2))+
          rep(5,j=>disc(39,87+21*j,4,ink))+'</g>')+
        petal(111,75,'#f57896')+petal(185,40,'#faa446')+petal(261,74,'#a39cfa')+
        turn(-21,187,115,disc(174,100,12)+disc(194,98,12)+
          rect(157,103,54,31,ink,16)+rect(161,106,46,25,gold,14)+rect(171,105,6,26)+rect(182,105,6,26)+disc(199,114,3,ink))+
        star(144,100,7)+star(221,137,9)+star(237,22,6)+star(124,29,5));
    }
    case 50: {
      const tent=(x,y,k)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+
        rect(-55,0,110,66,'#963e40')+rep(4,i=>rect(-55+i*30,0,15,66,cream))+
        poly('M-65 0L0-69 65 0Z',red)+poly('M-43 0L0-69-16 0ZM15 0L0-69 44 0Z',cream)+
        rect(-65,-3,130,8,ink,2)+rect(-19,20,38,46,ink,16)+rect(-19,43,38,23,ink)+
        line('M0-69V-96',ink,3)+poly('M0-96l27 7-27 9Z',gold)+'</g>';
      return scene('#517688',stars+disc(287,62,38,'#ffdea2')+rect(0,158,370,42,'#e1a061')+
        tent(48,126,.66)+tent(320,125,.65)+tent(176,96,1.08)+
        turn(-31,211,113,line('M211 131v85',ink,15)+disc(211,111,46,ink)+disc(211,111,40,'#f1ce7c')+disc(211,111,34,cream)+
          rep(12,i=>turn(30*i,211,111,rect(209,80,4,7,ink,1)))+line('M211 90v21l18 11',ink,5)+disc(211,111,4,red))+
        rep(8,i=>rect(i*49,180,28,2,'#954d39')));
    }
    case 51: {
      const whale=(x,y,k,c)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+
        poly('M-90-4C-51 9-11-46 51-38C117-29 111 33 46 37C-20 42-46 19-90-4Z',c)+
        poly('M-86-3Q21 39 94 6C83 42-10 62-86-3Z',cream)+
        poly('M-88 1Q-90-29-129-25Q-119 0-88 1Q-69-7-69-36Q-96-31-88 1Z',c)+
        poly('M7 17Q-1 48-40 45L-24 13Z',c)+disc(60,-5,5,ink)+disc(61,-7,1.4)+
        line('M66 4q13 6 29-1',ink,2)+'</g>';
      return scene('#103957',poly('M0 0H370V18Q140 1 0 117Z','#20627a')+stars+
        whale(209,74,1.27,'#53b9bc')+whale(144,151,.59,'#90d4cd')+
        rep(5,i=>disc(241+i*19,146+Math.sin(i)*10,6,[red,gold,cream,'#aa8ed1','#66ddbe'][i]))+
        rep(3,i=>line('M'+(39-i*10)+' '+(66+i*7)+'q10 10 0 20','#7ed5bf',3)));
    }
    case 52: {
      const sword=(x,y,r,c)=>turn(r,x,y,rect(x-6,y-9,12,51,ink,4)+rect(x-3,y+3,6,29,c,3)+disc(x,y+39,8,gold)+
        poly('M'+(x-10)+' '+y+'v-112l10-25 10 25v112Z',cream)+poly('M'+x+' '+(y-137)+'l10 25v112h-10Z','#9dc4bc')+rect(x-32,y-5,64,11,gold,5));
      return scene('#eca85a',disc(185,83,60,cream)+peaks(104,'#c18260')+peaks(138,'#567869')+peaks(185,'#1c5352')+
        sword(132,144,45,red)+sword(238,144,-45,'#218581')+
        star(185,89,21)+rep(6,i=>turn(i*60+17,185,89,line('M185 55V44',cream,3)))+
        poly('M0 156L18 73 45 97 82 75 84 127 111 145 44 178 26 200H0',red)+
        poly('M84 128L106 145 50 176 16 153 50 152Z',cream)+disc(68,125,5,ink)+disc(105,144,6,ink)+
        poly('M370 199H316L301 176Q230 144 301 114Q261 26 284 32Q299 30 314 99Q307 26 335 17Q349 33 334 98Q367 112 370 142Z','#8d665a')+
        disc(292,140,5,ink)+disc(272,151,5,ink));
    }
    case 53: {
      const path='M-10 148C95 237 80-14 186 80S344 186 387 46';
      return scene('#e0b074',rep(16,i=>line('M0 '+i*14+'q96-7 185 0t185 0','#9e5e3b40',1.8))+
        line(path,'#884c38',79)+line(path,cream,75)+
        '<path fill="none" stroke="#d85c3e" stroke-width="71" stroke-dasharray="11 9" d="'+path+'"/>'+
        line(path,cream,62)+line(path,ink,3)+
        turn(41,196,91,rep(2,i=>rect(163+i*46,64,14,54,ink,4))+
          rect(148,70,94,42,red,12)+rect(171,74,38,34,cream,7)+rect(185,74,9,34,red)+
          rect(201,77,8,28,ink,4)+disc(231,82,5,gold)+disc(231,100,5,gold)+
          line('M147 78h-32M147 91H99M147 104h-22',cream,3))+
        rep(3,i=>turn(22,270,42,poly('M'+(253+i*15)+' 29l13 12-13 12V44l4-3-4-3Z',ink))));
    }
    case 54: {
      return scene('#153854',stars+disc(185,89,89,cream)+disc(185,89,86,'#327591')+
        disc(219,48,20,gold)+poly('M106 102l34-53 34 46 19-24 36 42 17-44 21 41Q238 212 144 153Z','#7290ad')+
        poly('M120 80l20-31 20 27-20-9Z',cream)+
        poly('M103 115Q139 101 185 119T264 119A85 85 0 0 1 103 115Z',cream)+
        rep(3,i=>poly('M'+(115+i*54)+' '+(123+i%2*13)+'l14-42 15 42Z','#144957'))+
        rect(159,101,50,33,red)+rect(193,71,8,25,ink)+poly('M147 104L183 73 221 104Z',cream)+
        rect(165,109,12,12,gold)+rect(185,109,13,25,ink)+
        rep(34,i=>{const a=i*2.7,r=15+i*29%64;return disc(185+Math.cos(a)*r,88+Math.sin(a)*r,i%4?1.8:3)})+
        rect(111,152,148,17,'#e79655',6)+rect(96,164,178,28,'#9b493c',8)+rect(106,171,158,4,gold,2)+star(185,174,10));
    }
    case 55: {
      const wing='<path d="M183 95Q121 11 67 34Q66 90 125 108Q83 143 129 180Q167 172 183 109Z" fill="#76c4aa" stroke="#14273d" stroke-width="5"/>'+
        poly('M176 93Q118 40 77 44Q98 88 166 100Z','#235b62')+disc(114,66,16,gold)+disc(114,66,9,ink)+disc(111,63,3)+
        poly('M161 112Q108 127 134 165Q159 150 161 112Z','#235b62')+star(139,139,10);
      return scene('#2c2446',stars+line('M0 9Q185 46 370 9','#bc784d',2)+
        rep(8,i=>disc(21+i*47,13+Math.sin(i*.45)*15,4,gold))+
        rep(2,i=>'<g transform="translate('+(i?370:0)+' 0) scale('+(i?-1:1)+' 1)">'+wing+
          rect(27,0,3,102,gold)+rect(5,94,47,63,'#c4473e',18)+rect(12,101,33,49,gold,14)+rect(15,91,27,6,ink,3)+rect(15,153,27,6,ink,3)+star(29,125,12)+'</g>')+
        rect(177,83,16,63,gold,8)+disc(185,83,12,'#ffc752')+line('M181 76q-6-21-19-23m27 23q6-21 19-23',gold,3)+
        rep(3,i=>rect(178,106+i*12,14,5,ink)));
    }
    default: return '';
  }
}

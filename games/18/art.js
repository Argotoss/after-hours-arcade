/* The supper club. All artwork is drawn in a 1000 × 560 camera frame. */
const Art = (() => {
  const ink = '#211726'
  const fill = (d, color, extra='') => '<path d="'+d+'" fill="'+color+'" '+extra+'/>'
  const pen = (d, color=ink, width=3, extra='') => '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>'
  const shape = (d, color, width=4, line=ink) => fill(d,color,'stroke="'+line+'" stroke-width="'+width+'" stroke-linejoin="round"')
  const dot = (x,y,r,c) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
  const oval = (x,y,w,h,c) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'"/>'
  const box = (x,y,w,h,c,r=0) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" rx="'+r+'"/>'
  const group = (content, t='',extra='') => '<g transform="'+t+'" '+extra+'>'+content+'</g>'
  const def = (id,content) => '<g id="'+id+'">'+content+'</g>'
  const use = id => '<use href="#'+id+'"/>'
  const repeat = (n,build) => Array.from({length:n},(_,i)=>build(i)).join('')
  const paint = n => 'url(#'+n+')'
  const grad = (name,colors,x=0,y=1) => '<linearGradient id="'+name+'" x2="'+x+'" y2="'+y+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
  const mirror = 'translate(1000 0) scale(-1 1)'
  const twin = part => part+group(part,mirror)
  function palm(x,y,k,rot) {
    const frond = fill('M0 0 Q68 -65 138 2 Q94 -25 0 0','currentColor') +
      repeat(14,i=>{
        const f=i/14, u=134*f, v=-98*f*(1-f), a=16+23*Math.sin(f*3.1)
        return fill('M'+u+' '+v+' q'+a+' '+(-7+32*f)+' '+(a+5)+' '+(36-2*f)+' q-14 -20 -'+(a+14)+' -29','currentColor')
      })
    return group(fill('M-3 -1 Q-30 75 -27 215 L-11 215 Q-23 95 5 0','currentColor')+
      [0,34,72,-38,-72].map((r,i)=>group(frond,'rotate('+r+') scale('+(1-i*.07)+')')).join('')+
      group([0,44,-30].map(r=>group(frond,'rotate('+r+') scale(.9)')).join(''),'scale(-1 1)'),
      'translate('+x+' '+y+') rotate('+rot+') scale('+k+')')
  }
  function foliage(x,y,k,angle,color) {
    const leaf = fill('M0 0 Q-10 -127 -112 -190 Q-66 -111 0 0 M-4 -9 Q-52 -130 -148 -100 Q-63 -77 -4 -9 M-20 -40 Q-60 -117 -40 -227 Q-3 -158 -20 -40 M0 3 Q-7 -94 58 -154 Q27 -51 0 3 M2 0 Q-50 -54 -139 -36 Q-54 -12 2 0 M0 4 Q10 -48 104 -72 Q50 -12 0 4',color)
    return group(leaf,'translate('+x+' '+y+') rotate('+angle+') scale('+k+')')
  }
  const sun = (x,y,r) => dot(x,y,r*1.35,'#ffd28928')+dot(x,y,r*1.1,'#ffec9240')+dot(x,y,r,'#ffedab')
  function lamp(x,y,k) {
    return group(pen('M0 -300 V0','#3d1a2a',3)+dot(0,23,58,'#ffab4922')+dot(0,23,45,'#ffb74c35')+
      dot(0,24,24,'#ffb640')+dot(0,23,17,'#fff6b8')+fill('M-33 10 Q-20 -10 -8 -9 L-5 -18 L5 -18 L8 -9 Q25 -6 33 10Z','#501f2f')+pen('M-30 11 H30','#e88945',3),'translate('+x+' '+y+') scale('+k+')')
  }
  function bottle(x,y,s,c) {
    return group(fill('M-5 -79 H5 V-57 Q6 -51 13 -46 V0 H-13 V-46 Q-6 -50 -5 -57Z',c)+box(-6,-79,12,10,'#ffc177')+box(-12,-34,24,23,'#dfa05c')+box(-8,-31,2,17,'#ffda8a')+pen('M-8 -39 V-45 L-3 -50','#ffa352',2),'translate('+x+' '+y+') scale('+s+')')
  }
  function backdrop(cam) {
    const cool=cam===1 || cam===3, left=cam===2 || cam===1
    let sea=box(-100,-80,1200,700,paint('sky'+cam))
    const sx=[213,280,229,756][cam], sy=[166,167,160,197][cam]
    sea+=sun(sx,sy,[77,53,70,42][cam])
    sea+=fill('M-20 142 L112 138 L147 142 L282 150 L33 147Z M283 101 L367 96 L514 105 L403 105Z M637 167 L839 152 L901 154 L893 158 L1050 161 L820 166Z M56 86 L109 83 L174 91 L65 91Z','#ffeed14f')
    sea+=fill('M-35 235 Q80 144 131 203 Q170 211 192 221 L280 224 Q304 207 356 197 L420 157 L596 190 Q630 132 714 152 Q749 153 774 176 L839 198 Q893 154 1046 140 L1020 299 H-35Z',cool?'#816087':'#d35c5c')
    sea+=fill('M-25 186 Q35 215 72 210 Q128 215 192 248 L329 222 L369 201 L457 188 L620 205 L694 198 L742 176 L786 198 L845 217 L980 163 L1080 190 V296 H-50Z',cool?'#514776':'#9a4054')
    sea+=box(-50,241,1100,240,paint(cool?'bay2':'bay'))
    sea+=repeat(29,i=>box(sx-68+(i*77)%104,242+i*3,(i*41)%98+10,i%3+1,'#ffe9a99c'))
    sea+=repeat(47,i=>box((i*121)%1000,244+(i*17)%90,(i*43)%76+7,2,cool?'#ffa28f55':'#ffaf7166'))
    sea+=group(pen('M0 0 V-49 M-22 -3 L-1 -44 L18 -3Z',cool?'#ffb48e':'#ffdd9c',1.5)+fill('M-2 -41 L-2 -6 H-21Z','#ffdfb7')+fill('M-31 -2 H27 L19 5 H-23Z','#4a273f'),'translate(314 273) scale(.8)')
    sea+=repeat(26,i=>{
      const x=640+(i*43)%454, y=195+(i*13)%70
      return box(x,y,28,91,cool?'#453858':'#8c3854')+box(x+2,y,23,2,'#ffad79')+box(x+4,y+6,5,8,'#ffcd81')+box(x+12,y+6,5,8,'#f77b58')
    })
    sea+=group(palm(74,118,1.05,9)+palm(4,187,.68,-3)+palm(749,115,.83,10)+palm(846,89,1.13,-9),'','color="'+(cool?'#372c50':'#642641')+'"')
    sea+=box(-50,316,1100,120,'#472238')+box(-50,311,1100,5,'#ffac72')+box(-50,324,1100,7,'#311e30')
    sea+=repeat(27,i=>box(i*41,335,16,75,'#361c31',8)+box(i*41,336,3,72,'#7e3850',2))
    if (left) sea=group(sea,mirror)
    let room=''
    if (cam===0 || cam===2) {
      room+=box(824,-50,240,540,paint('wall'))+box(818,-50,12,510,'#38192c')+box(830,-50,4,510,'#ffb562')+box(846,-50,9,510,'#70263a')
      room+=repeat(10,i=>box(870+i*18,-50,5,510,'#532035'))+lamp(923,65,1.55)
      room+=fill('M-60 -60 H462 Q192 -36 84 78 Q9 151 16 350 H-60Z','#421d31')+pen('M13 180 Q44 22 230 -20','#e88b55',6)
      room+=box(341,-50,15,382,'#411d30')+box(337,-50,4,371,'#f99658')+box(691,-50,11,370,'#501f31')+box(702,-50,3,370,'#ffb471')
      room+=group(palm(918,-30,1.45,7),'','color="#30192a"')+lamp(760,30,.82)
      room+=foliage(865,368,1.1,22,'#58213b')+foliage(961,399,1.52,-10,'#26172b')+foliage(795,390,.7,-8,'#9b3b40')
      if (cam===2) room=group(room,mirror)
    } else {
      room+=box(-55,-20,420,435,paint('bar'))+box(338,-20,19,445,'#22182d')+box(358,-20,5,440,'#fcac75')
      room+=repeat(3,j=>group(repeat(8,i=>bottle(7+i*47,0,.8+((i*5+j*7)%7)/11,['#793246','#41283a','#543044'][i%3]))+box(-50,-6,391,21,'#361a2a')+box(-50,14,391,4,'#ff9b56'),'translate(0 '+(99+120*j)+')'))
      room+=box(13,-20,14,390,'#24172c')+lamp(240,58,1.45)+lamp(103,21,.85)+box(789,-20,13,444,'#372034')+box(802,-20,4,444,'#ffae79')
      room+=foliage(95,419,1.47,20,'#25192e')+foliage(235,399,.91,8,'#58304d')+foliage(960,377,1.27,-15,'#352136')
      if (cam===3) room=group(room,mirror)
    }
    const booth=fill('M-40 402 Q-4 353 33 353 H957 Q1035 359 1050 439 V600 H-40Z',paint(cam===3?'velvet2':'velvet'))+
      pen('M-8 384 Q11 362 41 362 H980','#ec7559',5)+repeat(18,i=>pen('M'+(i*62)+' 369 v218','#47182c',5)+pen('M'+(4+i*62)+' 371 v190','#ad4146',2))
    return sea+room+booth
  }
  const tones=[
    ['#f69a64','#c95243','#89303d','#ffc680','#291528','#362331','#b63441','#668168'],
    ['#cd7452','#9d4141','#692637','#fca860','#211b27','#3e2630','#963b3c','#835738'],
    ['#ffd0a1','#ed8963','#bd4a4b','#ffe3ad','#e99640','#ffcb63','#cc4354','#4f948c'],
    ['#965041','#66313a','#421e31','#df8751','#201827','#432534','#803a42','#654633']
  ]
  const gold=paint('gold')
  function torso(n) {
    const [skin,sh,deep,rim]=tones[n]
    let t=''
    if(n===0||n===2) {
      t+=shape('M436 269 Q445 352 401 372 L309 403 Q267 417 256 470 L233 592 H790 L753 468 Q745 415 698 400 L593 366 Q559 354 562 269Z',skin)
      t+=fill('M438 287 Q444 365 399 374 L332 398 Q364 388 412 398 Q448 409 476 428 L484 428 L459 381 Q489 347 551 336 L564 290Z',sh)
      t+=fill('M438 296 L453 357 L471 385 Q506 339 551 331 L560 285Z',deep)
      t+=fill('M563 323 Q562 353 585 365 L680 397 Q718 408 735 440 L705 444 Q663 423 639 416 L564 422 L597 404 L550 393 L570 391Z',sh)
      t+=pen('M263 458 Q272 416 320 403 L391 380 M414 368 Q434 353 437 316',rim,7)
      t+=fill('M334 407 L425 417 L470 440 L424 428Z M532 441 L568 420 L650 409 L572 430Z',sh)+pen('M379 415 L428 425 M551 431 L606 417',deep,2)
      if(n===0) {
        t+=shape('M245 476 Q311 455 364 482 Q464 492 512 541 Q569 478 673 475 Q728 458 768 473 L803 580 H214Z',paint('dress'))
        t+=fill('M253 483 Q324 457 468 525 L352 496 L272 507 L231 558Z M561 520 Q684 458 761 479 L728 498 Q662 478 561 520','#ff6644')
        t+=fill('M248 511 Q360 490 507 553 L338 522 L274 545Z M526 562 Q661 495 752 514 L770 550 L705 532Z','#8a1530')
        t+=pen('M404 379 Q422 437 511 462 Q578 434 593 373','#9b3331',5)+pen('M405 377 Q424 435 511 459 Q577 432 592 372','#ffdd88',3)
        t+=shape('M510 450 L523 468 L511 488 L499 467Z',gold,2)+dot(511,467,5,'#ba2237')
      } else {
        t+=shape('M336 393 L374 382 Q413 473 506 503 Q595 458 625 376 L655 386 L701 582 H298Z',paint('lilac'))
        t+=fill('M344 395 L364 390 Q400 472 506 503 Q405 492 344 395 M631 385 L646 390 L663 523 L625 452 L570 483Z','#fbd5fd')
        t+=shape('M424 344 Q475 386 568 345 L575 366 Q482 405 415 365Z','#301c38',3)
        t+=oval(490,373,14,17,gold)+dot(490,372,9,'#b677db')+dot(487,366,3,'white')
      }
    } else {
      const navy=n===1, shirt=navy?'#fff1c8':'#54c3ba', dark=navy?'#29263c':'#175461', half=navy?'#474059':'#288788'
      t+=shape('M411 255 L409 334 L253 385 L199 572 H824 L754 383 L593 326 L587 249Z',skin)
      t+=fill('M411 262 L409 335 L376 361 L516 498 L473 387 L571 342 L591 300 L589 256Z',sh)
      t+=fill('M411 276 L454 366 Q493 385 556 346 L589 301Z',deep)
      t+=pen('M421 356 Q464 440 576 359',gold,5)
      t+=shape('M394 319 L236 377 Q194 389 183 458 L157 592 H865 L827 447 Q821 401 768 379 L603 321 L518 498Z',navy?'#252339':'#278383')
      t+=shape('M402 307 L345 349 L279 511 L380 450 L464 582 H564 L643 436 L725 486 L665 349 L598 307 Q570 377 516 476 Q448 396 402 307Z',shirt)
      t+=fill('M409 333 L483 492 L435 439 L398 470 L351 386Z M608 321 L542 478 L605 407 L660 444Z',navy?'#dca895':'#218485')
      t+=shape('M337 340 L224 389 L265 429 L236 466 L386 589 L458 586Z',half)
      t+=shape('M665 342 L792 396 L751 430 L784 461 L606 588 L555 588Z',half)
      t+=fill('M334 349 L285 397 L324 432 L286 455 L432 572Z M676 359 L724 404 L685 435 L731 461 L587 568Z',dark)
      t+=pen('M187 457 Q199 397 241 384 L333 346',navy?'#ffab70':'#87efe1',6)
      t+=dot(523,511,6,gold)+dot(524,551,6,gold)
      if(!navy)t+=pen('M693 485 L769 465','#8be7d4',9)+pen('M687 492 L761 474',ink,3)
    }
    return t
  }
  function backHair(n) {
    if(n===0) return shape('M352 345 Q322 307 342 208 C359 142 336 71 420 41 Q486 -8 564 45 Q630 34 644 152 Q650 232 687 310 Q615 375 527 349Z','#211827')+fill('M348 250 Q354 82 403 68 Q418 29 498 26 Q388 12 357 123Z','#b64a39')
    if(n===2) return shape('M373 279 Q329 175 393 82 Q355 18 452 2 C498 -30 590 15 582 67 Q679 116 616 256 L564 303Z','#b34d33')+shape('M391 80 C334 27 466 -29 524 12 Q603 10 576 92Z',paint('blonde'))+pen('M394 65 Q394 11 479 10 M412 49 Q424 13 493 13','#fff1ad',6)
    return shape('M384 209 Q343 39 473 56 Q654 28 614 239 L567 282 L415 243Z',ink)
  }
  function face(n) {
    const [skin,sh,deep,rim]=tones[n], man=n===1||n===3
    let h=twin(shape('M404 190 Q376 160 374 207 Q380 248 414 247Z',sh,3)+pen('M389 222 Q379 185 398 207 L393 219',deep,3))
    h+=shape(man?'M395 165 Q381 70 495 67 Q617 64 607 169 L603 249 Q598 278 583 299 L532 339 Q507 351 480 340 L420 296 Q399 278 398 249Z':'M395 157 Q396 49 514 59 Q612 60 606 177 L601 236 Q587 283 541 318 Q515 340 493 330 L429 283 Q398 254 395 205Z',paint('skin'+n))
    h+=fill(man?'M401 138 L410 228 L441 251 L429 273 L473 327 L420 290 L401 254 L396 157Z M598 141 L574 159 L563 219 L586 240 L560 285 L518 340 L578 296 L599 258Z':'M397 147 L421 163 L413 219 L445 244 L431 252 L494 328 Q405 269 399 222Z M595 139 L581 178 L583 222 L562 243 L574 252 L550 305 Q593 267 599 228Z',sh)
    h+=fill('M405 151 Q457 116 536 101 L591 148 L599 107 L509 56 L408 107Z',sh)
    h+=pen('M408 244 Q421 278 482 316',rim,4)
    h+=twin(fill('M408 218 Q435 228 474 219 Q445 241 417 239Z',sh,'opacity=".68"')+fill('M412 209 Q443 220 464 211 L426 224Z',rim,'opacity=".84"'))
    h+=fill('M506 184 Q503 211 516 239 L526 243 L506 254 L488 247 L501 241Z',sh)
    h+=pen('M488 246 L496 250 Q503 255 512 249 L519 246',deep,2.7)+pen('M500 210 L495 236 L500 237',rim,3)
    if(man) {
      h+=fill(n===1?'M397 224 L413 246 L427 262 L457 278 L475 303 Q504 312 535 302 L551 274 L574 261 L602 227 L598 276 L579 302 L533 342 Q505 355 477 340 L416 297 L399 261Z':'M401 233 L414 263 L446 284 L466 312 L493 320 L513 309 L544 315 L581 282 L601 245 L593 288 L536 341 Q507 358 474 341 L414 294Z',n===1?'#472632':'#2b1d2b')
      h+=twin(repeat(8,i=>pen('M'+(412+i*5)+' '+(263+i*3)+'l2 8',ink,2)))
      h+=fill('M451 281 Q474 256 497 261 L505 268 Q516 252 540 267 L558 282 Q527 273 506 275 L478 274Z',n===3?'#231826':'#532733')
      h+=pen('M488 306 Q507 313 522 306',deep,4)
    } else {
      h+=dot(568,235,2.6,deep)+pen('M495 308 Q502 311 512 308',sh,3)
      if(n===2) h+=twin(repeat(10,i=>dot(440+(i*19)%54,225+i*3%13,i%2+1,'#c06447')))
    }
    return h
  }
  function frontHair(n) {
    if(n===0) return shape('M556 81 Q581 123 587 138 Q609 165 603 209 Q626 184 618 147 Q648 270 624 317 L650 299 L649 330 Q678 307 685 282 Q682 348 605 371 Q658 362 693 319 Q691 377 625 388 C672 390 715 321 675 222 Q656 168 644 103 Q630 30 561 38 Q480 -4 407 42 C342 77 346 164 331 216 Q299 308 349 358 Q314 337 300 296 Q298 365 389 391 Q437 399 465 355 Q402 363 406 286 Q409 262 394 214 Q411 236 421 259 Q419 221 419 185 C417 132 508 149 556 81Z','#201726')+
      fill('M549 58 Q471 -2 395 81 Q355 131 359 195 Q379 102 434 111 Q501 112 549 58 M570 59 Q630 46 639 146 L612 101 L614 122Z','#4c2735')+
      fill('M369 156 Q380 72 476 54 Q420 72 407 100 L455 78 L437 94 Q499 65 544 57 Q484 106 415 111Z M588 63 Q619 75 625 109 L602 87 L603 100Z','#854037')+
      fill('M344 191 Q355 45 444 34 Q382 59 364 140 L363 174 L354 151 L355 205 L332 284 Q313 248 344 191 M339 300 Q351 349 386 366 Q342 359 339 300','#d5663f')+
      pen('M328 287 Q319 242 340 187 Q349 154 352 131 M360 107 Q375 52 434 36','#ffac59',5)+pen('M548 73 Q518 122 447 136 Q409 145 417 231 M390 195 Q358 269 408 338 M630 176 Q679 307 602 357','#583039',4)+
      pen('M558 75 C531 155 428 120 438 185 M396 201 Q405 288 390 312',ink,3.8)+
      twin(group(oval(391,264,16,30,'none')+pen('M396 237 C363 226 369 297 392 296 Q413 294 404 252','#773535',9)+pen('M396 237 C363 226 369 297 392 296 Q413 294 404 252',gold,6)+dot(391,236,8,gold)+dot(388,234,3,'white')+pen('M375 258 V269','#fff2a1',3),''))
    if(n===1) return shape('M395 213 L380 172 Q348 147 366 102 Q346 71 397 65 L386 45 Q418 53 448 30 Q492 1 551 31 Q637 14 634 80 L652 65 Q662 96 628 117 L614 189 L600 221 L594 151 Q556 143 565 93 Q529 124 453 121 Q482 115 495 89 Q462 114 410 122 L401 207Z',ink)+
      fill('M370 96 Q390 68 426 65 Q478 9 555 43 Q476 34 460 72 L501 51 Q448 104 396 97 L373 138Z M561 64 Q610 21 620 74 L645 81 Q610 83 592 132 L579 94 L603 74Z','#4b2c37')+pen('M361 112 Q350 74 407 68 M408 60 Q465 6 522 28 M368 126 L376 155','#ee965c',5)+
      pen('M546 84 Q512 128 434 129 M609 114 L606 159',ink,5)
    if(n===2) return shape('M531 80 Q495 130 414 144 Q418 214 370 234 Q388 206 364 159 Q346 101 403 82 C440 24 543 30 568 67 Q659 84 622 192 L602 217 L589 154 Q556 140 531 80Z',paint('blonde'))+
      fill('M381 155 Q401 54 519 59 L457 91 L498 81 Q443 139 404 128 L390 176Z M549 82 Q615 80 620 157 L582 113 L593 148Z','#ffe493')+
      pen('M522 70 C432 149 353 119 380 265 Q403 321 357 363 M567 87 C637 189 566 232 618 287 Q638 306 623 322','#673035',10)+pen('M522 70 C432 149 353 119 380 265 Q403 321 357 363 M567 87 C637 189 566 232 618 287 Q638 306 623 322','#ffbd5b',5)+
      twin(dot(389,243,9,gold)+shape('M389 250 L403 277 L389 305 L375 277Z',gold,3)+dot(389,276,6,'#eb9ee0'))
    return fill('M381 173 L375 89 Q450 -4 583 60 L627 93 L615 174 L594 199 L585 127 L414 127 L400 198Z',ink)+repeat(18,i=>{
      const x=388+i%9*27,y=84-Math.sin(i%9*.39)*39+Math.floor(i/9)*34
      return dot(x,y,28+Math.sin(i)*6,ink)+pen('M'+(x-22)+' '+(y+6)+'q-4 -21 19 -28',i%9<2?'#e68449':'#482937',5)
    })+twin(dot(388,235,7,'#ffd680')+shape('M404 181 Q438 167 491 183 L483 216 Q424 238 411 211Z','#eeca7d20',5,'#2b1523')+pen('M406 182 Q445 170 489 184 L483 213 Q440 233 416 216',gold,3))+pen('M490 188 Q500 182 510 188',gold,4)
  }
  const moods={
    shock:[-10,-2,1,-4,9,-3], guilt:[-2,10,.79,-4,-10,6],
    laugh:[-6,5,.44,13,9,7], side:[-7,1,.62,0,-13,-5],
    cool:[-3,1,.82,4,8,-3], worry:[1,9,.93,-8,-7,4],
    toast:[-8,3,.8,7,5,-4], anger:[4,-12,.85,-6,9,3],
    soft:[-1,5,.95,4,-3,3], deadpan:[1,0,.62,0,9,0]
  }
  function features(n,mood,t=0,speak=false) {
    const [,sh,deep,rim,hair,,lip,iris]=tones[n], man=n%2
    const [raise,slope,wide,smile,look]=moods[mood]||moods.cool
    const phase=t*3.1+n*2.7
    let parts=''
    for(const right of [false,true]) {
      const pupil=453+(right?-1:1)*(look+Math.sin(phase)*1.6+(t>1.45?-look*1.45:0))
      const faceSide=right?mirror:''
      const blink=Math.abs((t+1.5+n*.45)%3.4-2.5)
      const open=Math.max(.04,Math.min(1,blink*10))*wide*(1+Math.sin(phase)*.045)
      const eyeline='M424 191 Q450 172 480 198 Q450 211 424 191Z'
      const eye=fill('M414 177 Q452 155 483 193 Q451 170 425 198Z',sh)+fill(eyeline,'#fff2dc')+
        group(dot(pupil,191,12,ink)+dot(pupil,192,9,iris)+dot(pupil,190,5.7,ink)+dot(pupil-4,186,3.2,'#fff5cd'),'','clip-path="url(#eyeMask)"')+
        fill(man?'M421 191 Q453 166 480 198 Q448 176 424 196Z':'M409 178 L424 184 Q456 168 481 198 Q451 176 428 196Z',ink)+
        pen('M427 195 Q442 207 464 202',deep,1.8)+(!man?fill('M419 185 L413 173 L431 186 L426 174 L440 184Z',ink):'')
      parts+=group(group(eye,'translate(0 193) scale(1 '+open+') translate(0 -193)')+
        group(fill('M412 170 Q421 153 439 151 L481 160 Q485 165 479 170 L439 160 Q426 160 412 170Z',n===2?'#80392c':ink,man?'stroke="'+ink+'" stroke-width="5"':''),
          'translate(0 '+(raise+(right?4:-2)+Math.sin(phase)*2)+') rotate('+(-slope)+' 445 158)'),faceSide)
    }
    const a=man?282:276, b=man?34:38, y=a-smile, gap=(speak&&t>0?3+Math.pow(Math.sin(t*13),2)*13:mood==='laugh'?13+Math.sin(phase*3)*6:mood==='shock'?4:0)
    const mouth=fill('M'+(505-b)+' '+y+' Q486 '+(a-8)+' 497 '+(a-7)+' L505 '+(a-4)+' L514 '+(a-8)+' Q520 '+(a-8)+' '+(505+b)+' '+y+' Q506 '+(a+27+gap)+' '+(505-b)+' '+y,lip)+
      shape('M'+(505-b)+' '+y+' Q505 '+(a-1)+' '+(505+b)+' '+y+' Q505 '+(a+2+gap*1.8)+' '+(505-b)+' '+y,'#451424',2,deep)+
      (gap>5?fill('M481 '+(a-smile*.46)+' Q503 '+(a-1)+' 529 '+(a-smile*.46)+' Q505 '+(a+8)+' 481 '+(a-smile*.46),'#fff4d6'):'')+pen('M496 '+(a+9+gap)+' l11 1',man?sh:rim,2)
    return parts+mouth
  }
  function glass() {
    return shape('M146 251 Q120 382 206 379 Q291 384 265 251 Q210 240 146 251Z','#fff2da24',3,'#ffdea4')+
      oval(206,252,60,7,'none')+pen('M146 251 Q206 264 265 251 M205 380 V503 M176 510 Q206 498 235 510Z','#ffe5b6',4)+
      fill('M144 301 Q207 292 267 301 Q270 370 206 374 Q146 371 144 301Z',paint('wine'))+oval(206,301,61,8,'#c12442')+pen('M152 265 Q139 352 188 365 M258 271 L260 294','#ffecaa',4)+pen('M159 278 L158 319','#fff1c8cc',8)
  }
  function hand(n) {
    const [skin,sh,deep,rim]=tones[n]
    return glass()+shape('M83 572 L144 454 Q145 420 159 406 L195 368 Q212 362 206 379 L186 405 L216 390 Q228 389 225 404 L216 414 Q231 408 233 422 L222 436 Q234 434 234 447 L204 472 L180 491 L159 575Z',skin,3)+fill('M198 420 L220 400 L209 426 L223 421 L212 444 L229 442 L179 490 L153 570 L135 570 L171 471Z',sh)+
      pen('M184 406 L169 420 M216 413 L186 434 M221 435 L195 451 M193 387 L184 389',deep,3)+pen('M152 421 L187 380 M95 557 L141 468',rim,5)+
      pen('M177 424 L185 434',gold,7)+pen('M129 483 L180 508',ink,12)+pen('M129 483 L180 508',gold,8)+
      (!n?fill('M192 373 Q204 361 210 368 L201 382Z M214 395 L228 389 L217 405Z','#941d38'):'')
  }
  function definitions() {
    const gradients=grad('sky0',['#e93258','#ff844a','#ffca72','#ff8849'])+grad('sky1',['#56397e','#f0778a','#ffba7d','#ffa053'])+
      grad('sky2',['#ef475d','#ff8d70','#ffdc7f','#efa85f'])+grad('sky3',['#354479','#d9688d','#ff8872','#f87874'])+grad('bay',['#fc9258','#c84950','#602d4c'])+grad('bay2',['#a86185','#625084','#243654'])+
      grad('wall',['#b94434','#832534','#31182c'],1,0)+grad('bar',['#571e37','#fb7247','#ac3640'])+grad('velvet',['#94283a','#581529','#2b1224'])+grad('velvet2',['#871f49','#351938'])+
      grad('gold',['#ffed9a','#f7a43a','#ffe891','#be6732','#ffe87d'],.8,1)+grad('dress',['#f03232','#ac122b'])+grad('lilac',['#db83d7','#5c357b'])+grad('blonde',['#fff5af','#ffbf45','#c45130'])+grad('wine',['#991331','#470822'])+
      tones.map((c,n)=>grad('skin'+n,[c[3],c[0],c[0],c[1]],1,.5)).join('')
    const sets=tones.map((_,n)=>def('set'+n,backdrop(n))+def('body'+n,torso(n))+def('head'+n,face(n))+def('hair'+n,frontHair(n))+def('back'+n,backHair(n))+def('toast'+n,hand(n))).join('')
    return '<svg aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden" xmlns="http://www.w3.org/2000/svg"><defs>'+gradients+'<clipPath id="eyeMask">'+fill('M424 191 Q450 172 480 198 Q450 211 424 191Z','black')+'</clipPath>'+sets+
      def('foreground',group(bottle(915,561,3.75,'#160f20')+oval(924,540,70,26,'#1c1020')+box(785,442,56,128,'#ff7032',3)+box(791,443,11,122,'#ffad4a')+dot(813,424,65,'#ff8b371c')+dot(813,424,32,'#ff933434')+fill('M813 445 Q791 431 816 399 Q830 440 813 445','#ffe596')+oval(814,433,5,11,'#fffad3')))+
      '</defs></svg>'
  }
  function camera(c,t=0,tiny=false) {
    const n=c.who, reaction=!c.line
    const z=(tiny?1.42:reaction?1.25:1.04)+Math.min(t,6)*.012
    const x=[536,465,557,452][n]+(tiny?([0,2].includes(n)?-27:27):0)
    return 'translate('+x+' '+(tiny?253:reaction?225:223)+') scale('+z+') translate(-500 -216)'
  }
  function pose(c,t) {
    const n=c.who, mood=c.mood
    const move=Math.sin(t*3+n)*1.1 + (mood==='laugh'?Math.sin(t*10)*1.3:0)
    const lean=(moods[mood]||moods.cool)[5]+move+(t>1.2?Math.sin((t-1.2)*2)*2:0)
    return 'translate(0 '+(move*2)+') rotate('+lean+' 500 340)'
  }
  function arm(c,t) {
    return 'translate(0 '+(c.mood==='toast'?-45-48*Math.sin(Math.min(1,t/1.5)*1.8):Math.sin(t*2)*4)+') rotate('+(-3+Math.cos(t*2)*2)+' 150 550)'
  }
  function scene(c,tiny=false,layers=null) {
    const n=c.who, m=n===1||n===3
    return '<svg class="scene" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+(layers?.background??use('set'+n))+
      group(group(use('back'+n),pose(c,0),'class="hairback"')+(layers?.body??use('body'+n))+group(use('head'+n)+group(features(n,c.mood),'','class="expression"')+use('hair'+n),pose(c,0),'class="head"'),camera(c,0,tiny),'class="subject"')+
      (layers?.front??group((!m||c.mood==='toast'?group(use('toast'+n),arm(c,0),'class="arm"'):'')+use('foreground'),m?mirror:''))+'</svg>'
  }
  function frame(el,c,t) {
    const set=(sel,val)=>el.querySelector(sel)?.setAttribute('transform',val)
    set('.head',pose(c,t));set('.hairback',pose(c,t));set('.subject',camera(c,t));set('.arm',arm(c,t))
    el.querySelector('.expression').innerHTML=features(c.who,c.mood,t,!!c.line&&t<c.base-.22)
  }
  return {definitions,scene,frame}
})()

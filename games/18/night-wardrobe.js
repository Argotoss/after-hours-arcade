/* After Hours. The wardrobe is in portrait space, the hands in camera space. */
const NightWardrobe = (() => {
  const ink = '#211726'
  const skin = [
    ['#f69a64','#c95243','#89303d','#ffc680'],
    ['#cd7452','#9d4141','#692637','#fca860'],
    ['#ffd0a1','#ed8963','#bd4a4b','#ffe3ad'],
    ['#965041','#66313a','#421e31','#df8751']
  ]
  const lights = {suite:'#ffbe74',hall:'#ff7996',booth:'#61efde',roof:'#8bdcff'}
  const edge = spot => lights[spot] || lights.suite
  const fill = (d,c) => '<path d="'+d+'" fill="'+c+'"/>'
  const line = (d,c=ink,w=3) => '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>'
  const shape = (d,c,w=4) => '<path d="'+d+'" fill="'+c+'" stroke="'+ink+'" stroke-width="'+w+'" stroke-linejoin="round"/>'
  const dot = (x,y,r,c) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
  const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('')
  const move = (d,t) => '<g transform="'+t+'">'+d+'</g>'
  const def = (name,d) => '<g id="nw-'+name+'">'+d+'</g>'
  const use = name => '<use href="#nw-'+name+'"/>'
  const paint = name => 'url(#nw-'+name+')'
  const grad = (name,colors,x=1,y=.45) => '<linearGradient id="nw-'+name+'" x2="'+x+'" y2="'+y+'">'+
    colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>'
  const gold = paint('brass')
  const light = 'currentColor'
  const pin = (x,y,r) => dot(x,y,r+2,ink)+dot(x,y,r,gold)+dot(x-r*.28,y-r*.4,r*.32,'#fff6b8')
  function fabrics() {
    // Two staggered paisleys and little marigolds, block-printed on the shirt.
    const paisley = fill('M-17 14 C-27 -9 12 -13 8 -34 C18 -21 29 9 10 20 Q-8 30 -17 14Z','#89332e')+
      fill('M-11 13 C-18 -3 9 -5 11 -18 Q25 15 3 17 Q-5 20 -11 13Z','#ffcf59')+
      fill('M-6 10 Q-11 3 8 -6 Q15 11 1 13Z','#185561')+dot(2,7,3,'#ffb33a')+
      line('M-20 1 Q-15 -11 0 -18','#ffe088',3)
    const bloom = repeat(6,i=>move(fill('M0 0Q-9 -9 0 -15 Q9 -9 0 0','#a13b26'),'rotate('+i*60+')'))+dot(0,0,4,'#ffe095')
    return grad('brass',['#fff3ac','#eda443','#ffe89e','#b65833','#ffd572'],.8,1)+
      grad('jade',['#03444c','#118275','#07574c','#092c3c'])+
      grad('satin',['#201b32','#4b4b70','#222840','#131626'])+
      grad('berry',['#85103f','#eb1b70','#ba165e','#671643'])+
      grad('lapel',['#f34389','#ff6295','#e41967','#99204f'])+
      grad('saffron',['#ffbd42','#e67926','#f39827','#a73422'])+
      '<pattern id="nw-print" width="104" height="96" patternUnits="userSpaceOnUse" patternTransform="rotate(-13)">'+
        move(paisley,'translate(26 33)')+move(paisley,'translate(78 63) rotate(180)')+
        move(bloom,'translate(78 19)')+move(bloom,'translate(26 77)')+
      '</pattern>'
  }
  function neck(n) {
    const [base,shade,deep,rim] = skin[n]
    if(n%2) return shape('M411 255 L409 334 L253 385 L199 572 H824 L754 383 L593 326 L587 249Z',base)+
      fill('M411 262 L409 335 L376 361 L516 498 L473 387 L571 342 L591 300 L589 256Z',shade)+
      fill('M411 276 L454 366 Q493 385 556 346 L589 301Z',deep)
    return shape('M436 269 Q445 352 401 372 L309 403 Q267 417 256 470 L233 592 H790 L753 468 Q745 415 698 400 L593 366 Q559 354 562 269Z',base)+
      fill('M438 287 Q444 365 399 374 L332 398 Q364 388 412 398 Q448 409 476 428 L484 428 L459 381 Q489 347 551 336 L564 290Z',shade)+
      fill('M438 296 L453 357 L471 385 Q506 339 551 331 L560 285Z',deep)+
      fill('M563 323 Q562 353 585 365 L680 397 Q718 408 735 440 L705 444 Q663 423 639 416 L564 422 L597 404 L550 393 L570 391Z',shade)+
      line('M263 458 Q272 416 320 403 L391 380 M414 368 Q434 353 437 316',rim,7)+
      fill('M334 407 L425 417 L470 440 L424 428Z M532 441 L568 420 L650 409 L572 430Z',shade)+
      line('M379 415 L428 425 M551 431 L606 417',deep,2)
  }
  function gown() {
    return shape('M244 465 Q335 418 456 454 Q542 458 607 363 L668 383 Q684 434 766 465 L805 597 H207Z',paint('jade'))+
      fill('M249 469 Q344 421 457 468 Q554 455 613 369 L649 385 Q590 471 445 501 Q326 447 249 469 M628 423 Q691 451 757 471 L700 480Z','#25a38c')+
      fill('M240 504 Q312 465 397 502 L303 499 L231 537Z M293 565 Q551 500 637 406 Q598 515 415 577 Q559 554 678 475 L764 502 L727 545 L771 573 H264Z','#092e3c')+
      fill('M336 542 Q541 484 604 421 Q529 512 336 542 M608 547 L681 486 L724 493Z','#178273')+
      line('M250 465 Q325 432 405 447 M487 456 Q554 444 608 366 M674 411 Q697 440 745 456',light,5)+
      line('M259 472 Q335 449 426 474 M525 462 Q575 436 611 385','#8bf5c0',2.5)+
      // Sculpted clasp at the gathered shoulder.
      shape('M625 374 L645 377 L657 398 L642 422 L615 414 L608 391Z',gold,3)+
      shape('M627 381 L645 388 L647 402 L636 414 L618 406 L617 391Z','#034552',2)+
      fill('M619 392 L628 384 L642 389 L635 395 L620 403Z','#4bd2ac')+dot(625,391,3,'#fff3b3')+
      line('M417 365 Q498 426 579 362','#813332',8)+
      line('M417 363 Q498 423 579 360',gold,5)+
      line('M423 360 Q496 403 570 358','#ffda83',2.5)+
      shape('M497 383 L514 399 L497 433 L481 399Z',gold,2.5)+
      shape('M497 393 L506 401 L497 420 L488 401Z','#045757',2)+
      fill('M496 395 L503 402 L496 404 L492 402Z','#4dfed3')+dot(493,399,2.5,'white')
  }
  function tux() {
    return shape('M395 316 L234 377 Q196 392 181 453 L152 596 H866 L825 446 Q816 397 768 378 L601 318 L507 438Z','#15192e')+
      fill('M188 462 Q195 403 247 379 L312 359 L243 413 L198 544 L208 476Z M753 395 L798 428 L827 495 L769 452 L801 531 L746 475Z','#343051')+
      fill('M228 592 L245 451 L291 523 L267 515 L318 592Z M721 516 L750 443 L796 588 H710Z','#0e101e')+
      shape('M393 304 L328 368 L454 596 H563 L667 362 L602 304 L507 407Z','#fff0d2')+
      fill('M372 372 L491 411 L447 460 L431 444 L468 584 L399 455Z M541 399 L617 349 L548 534 L566 430 L543 447 L519 430Z','#dd9e8d')+
      line('M500 417 L511 590 M520 417 L531 590','#bd766d',2)+
      [467,514,561].map((y,i)=>pin(514+i*3,y,4.5)).join('')+
      shape('M401 297 Q413 344 478 385 L423 430 L361 340Z M601 297 Q585 347 532 382 L582 428 L648 345Z','#fff6db',3.5)+
      fill('M403 317 L413 368 L430 412 L370 340Z M590 336 L541 381 L577 413 L570 382Z','#e7ac9a')+
      shape('M369 321 L246 361 L301 418 L257 445 L454 596 H489Z M643 322 L773 362 L714 418 L761 445 L569 596 H533Z',paint('satin'))+
      fill('M361 337 L305 392 L338 421 L304 443 L461 581Z M650 337 L704 391 L675 426 L707 444 L555 582Z','#1c1e34')+
      line('M185 455 Q197 395 247 379 M255 365 L366 326 L395 393 M650 327 L763 364',light,5)+
      line('M275 451 L411 559 M302 411 L265 372 M647 347 L552 569','#827898',2.5)+
      shape('M670 473 L695 438 L714 457 L736 441 L757 467Z','#dc3d53',3)+
      line('M663 478 L762 462',ink,10)+line('M665 475 L758 460','#6e6683',3)+
      line('M414 354 Q465 400 501 408 L581 357',ink,10)
  }
  function bow() {
    return shape('M500 404 Q472 385 437 383 L441 414 L436 437 Q462 440 502 420 Q535 451 557 450 L554 428 L565 399 Q540 395 500 404Z','#191525',4)+
      fill('M442 388 L492 406 L463 402 L447 409Z M515 412 L558 402 L544 424 L548 441Z','#4c4059')+
      line('M444 387 L475 395 M526 402 L551 400','#92718a',2.5)+
      shape('M490 398 L518 403 L514 429 L486 423Z','#39334c',3)+line('M495 403 L511 405','#af7585',3)
  }
  function suit() {
    return shape('M399 355 L242 373 L218 419 L187 595 H829 L782 419 L759 369 L603 353 L508 490Z',paint('berry'))+
      fill('M225 419 L249 382 L310 373 L264 400 L219 495Z M735 385 L757 382 L778 426 L793 502 L752 416Z','#ff548b')+
      fill('M233 565 L273 412 L282 478 L321 517 L271 490 L299 595 H214Z M761 590 L726 476 L734 409 L793 564 L755 522 L800 595Z','#791345')+
      shape('M419 420 Q481 454 508 470 Q560 435 593 433 L542 581 L452 579Z','#33192f',3)+
      shape('M408 330 L284 362 L345 398 L276 415 L456 595 H537Z M592 329 L721 360 L661 397 L730 411 L549 595 H484Z',paint('lapel'))+
      fill('M395 346 L327 368 L373 398 L322 425 L483 566Z M606 344 L679 366 L639 394 L678 424 L522 559Z','#be175e')+
      fill('M376 396 L402 352 L479 535Z M607 346 L589 438 L529 542Z','#811347')+
      line('M217 443 L246 378 L284 374 M297 362 L405 336 L474 472 M598 334 L711 361 M725 374 L756 375 L776 416',light,5)+
      line('M291 419 L440 556 M353 397 L302 365 M593 342 L497 580 M671 398 L712 411','#ffb3af',2.6)+
      shape('M690 448 L742 442 L751 455 L698 462Z','#e83272',3)+
      pin(702,449,5)+pin(532,548,11)+
      shape('M425 344 Q485 377 568 341 L575 364 Q481 401 415 364Z','#31192f',3)+
      line('M423 363 Q486 394 571 362',gold,3)+
      shape('M493 354 L510 372 L492 397 L475 373Z',gold,2.5)+
      shape('M493 362 L502 373 L492 386 L483 373Z','#d61760',2)+dot(490,370,3,'#ffe1cf')+
      // A tiny Art Deco fan pin on the wide lapel.
      shape('M620 391 L607 361 L623 365 L633 350 L638 365 L654 365 L631 394Z',gold,2.5)+
      line('M626 384 L631 362 M631 385 L642 372 M623 381 L616 370','#8c3d32',2)+pin(626,391,6)
  }
  function shirt() {
    const fabric = 'M397 316 L225 381 Q191 397 181 450 L150 595 H868 L829 447 Q818 401 768 379 L603 318 L515 481Z'
    return shape(fabric,paint('saffron'))+fill(fabric,paint('print'))+
      fill('M176 504 L221 405 L230 438 L264 391 L222 497 L248 466 L227 581 H163Z M283 583 L292 460 L335 424 L264 502Z M743 420 L789 473 L784 422 L841 523 L809 503 L854 588 H743 L774 547Z','#66173492')+
      fill('M300 480 L421 434 L503 480 L511 559 L486 493 L418 455Z M528 485 L609 426 L699 479 L668 389Z','#8a2434')+
      line('M515 479 L522 590',ink,19)+line('M517 482 L524 590','#d46726',15)+
      pin(519,502,6)+pin(522,552,6)+
      line('M422 354 Q484 464 582 352','#512032',8)+line('M422 352 Q484 462 582 350',gold,4)+
      pin(494,410,12)+dot(494,410,7,'#046273')+dot(492,408,2,'#d7f8bd')+
      shape('M403 302 L336 341 L284 463 L408 407 L515 481Z M600 303 L674 345 L714 462 L607 412 L515 481Z','#ffb538')+
      fill('M393 321 L359 346 L316 432 L406 392 L473 438Z M605 322 L649 350 L677 425 L605 390 L548 437Z','#d76a25')+
      line('M393 327 L358 348 L322 424 L405 387 L463 428 M606 329 L647 350 L674 420 L605 384 L550 430','#933731',8)+
      line('M366 358 L344 401 L404 373 L441 400 M610 346 L634 357 L651 399 L606 370 L570 403','#ffe180',3.5)+
      line('M183 445 Q197 393 246 378 L329 346 M339 344 L401 306 M611 316 L666 344 M686 355 L764 382',light,6)+
      shape('M305 488 L425 503 L412 537 L355 545 L303 516Z','#e18125',3)+
      line('M313 497 L415 509','#ffcf59',3)+pin(357,525,6)
  }
  function keyHand() {
    const [base,shade,deep,rim] = skin[0]
    return shape('M71 596 L142 390 Q138 365 149 337 L164 297 L207 266 Q224 260 231 277 L218 286 L191 302 L178 326 L209 309 Q233 302 226 326 L216 335 Q236 331 228 351 L214 365 Q233 370 208 388 L190 401 L166 596Z',base)+
      fill('M177 332 L213 310 L226 315 L196 343 L222 337 L199 362 L216 364 L174 405 L146 589 H165 L191 401 L219 375 L214 364 L229 346 L215 335 L225 322Z',shade)+
      line('M212 334 L187 350 M215 364 L194 373 M175 330 L165 343 M195 292 L214 279',deep,2.7)+
      line('M85 567 L149 391 M152 350 L169 298 L201 275',rim,5)+
      fill('M212 314 Q235 300 225 321 L213 327Z M217 339 Q238 329 226 348 L214 352Z M211 368 Q233 363 216 380 L207 382Z','#a51a41')+
      line('M193 345 L201 354',ink,9)+line('M193 345 L201 354',gold,6)+dot(195,346,4,'#fff6d8')+
      shape('M134 402 Q157 414 195 417 L189 452 Q162 455 123 437Z',gold,3)+
      shape('M133 410 Q157 422 192 425 L189 444 Q155 443 127 431Z','#0a504d',2.5)+
      line('M136 413 L150 429 L164 423 L178 439 L189 431',gold,3.5)+pin(163,429,7)+
      line('M122 450 Q152 466 187 463',ink,11)+line('M122 450 Q152 466 187 463',gold,7)
  }
  function hotelKey() {
    // Same jade enamel, stepped corners and fan as the matching evidence insert.
    return shape('M201 246 Q201 241 206 241 H319 Q324 241 324 246 V305 Q324 310 319 310 H206 Q201 310 201 305Z',gold,4)+
      fill('M205 245 H320 V306 H205Z','#0a454a')+
      fill('M205 245 H240 L274 306 H243Z M250 245 H259 L293 306 H284Z','#176066')+
      line('M211 260 V251 H226 M211 291 V300 H226 M299 251 H314 V260 M299 300 H314 V291','#f8c779',2)+
      line('M247 285 V265 L233 279 H251 M258 271 Q258 264 265 264 Q272 264 272 271 V279 Q272 286 265 286 Q258 286 258 279Z M280 285 Q294 281 293 270 C292 261 279 262 279 271 Q280 280 292 274',gold,3.7)+
      line('M262 257 L257 252 M264 256 V250 M266 257 L271 252 M246 295 H258 M270 295 H282','#ffe7a1',2)+
      dot(264,295,3,'#ff778c')+line('M203 254 V244 H236',light,3)
  }
  function thumb() {
    const [base,shade,deep,rim] = skin[0]
    return shape('M161 349 Q163 326 189 310 L214 290 Q228 280 234 294 Q235 307 216 319 L199 343 Q192 354 183 354',base,3.5)+
      fill('M183 352 L206 316 L230 303 L202 340 L192 351Z',shade)+
      line('M171 333 L194 311 M202 303 L219 290',rim,3)+line('M197 314 L203 319',deep,2)+
      fill('M212 296 Q233 278 233 295 L220 306Z','#a51a41')+line('M219 293 L226 290','#ffafa5',2)
  }
  function tieHand() {
    const [base,shade,deep,rim] = skin[1]
    return shape('M739 607 L609 491 L566 477 L514 464 Q495 461 503 447 Q482 441 494 426 Q472 414 488 404 L538 409 L517 393 Q504 381 522 378 L571 393 L621 430 L846 603Z',base)+
      fill('M489 421 L539 427 L565 436 L524 433 L541 447 L510 442 L539 459 L577 466 L608 464 L691 526 L646 531 L606 489 L517 463 L502 453 L502 446 L492 436 L496 426Z',shade)+
      fill('M519 389 L563 404 L548 411 L528 401Z',shade)+
      line('M495 426 L546 433 M503 446 L539 452 M538 409 L567 417 M591 432 L578 441',deep,3)+
      line('M520 383 L569 397 L618 433 M491 408 L515 411',rim,5)+
      line('M507 411 L495 410 L493 418 M500 432 L512 433',shade,2)+
      line('M528 449 L525 462',ink,10)+line('M528 449 L525 462',gold,7)+
      shape('M596 500 L631 428 L692 473 L648 549Z','#fff2d6')+
      fill('M601 499 L622 475 L654 504 L643 540Z','#d59282')+
      line('M609 502 L641 442','#e0a986',2.6)+pin(630,493,9)+dot(630,493,4,ink)+
      shape('M634 553 L679 452 L741 482 L890 602 H668Z','#16192e')+
      fill('M658 544 L688 466 L756 511 L695 492Z','#373652')+
      line('M682 458 L739 487 L808 543',light,5)+line('M646 553 L676 480','#736687',3)+
      pin(677,532,5)+pin(693,546,5)+pin(709,560,5)
  }
  function phoneHand() {
    const [base,shade,deep,rim] = skin[2]
    const cord = 'M302 401 Q288 419 302 432'+repeat(13,()=>'c24 10 -16 19 -13 7 s16 2 13 5')
    return line(cord,ink,8)+line(cord,'#a33755',2.5)+
      // Sculpted bakelite receiver, with brass trim on both bells.
      shape('M204 244 Q197 215 214 201 L246 181 Q259 173 269 190 L294 235 Q300 246 288 253 L258 268 Q268 307 300 342 L330 325 Q339 320 349 336 L378 383 Q385 397 365 406 L333 420 Q311 427 292 415 Q229 369 204 244Z','#6e153f',5)+
      fill('M209 228 Q207 216 219 207 L245 193 L269 244 L237 266 Q251 322 283 358 L321 344 L351 397 Q315 425 293 403 Q230 359 209 228Z','#bb1f4d')+
      fill('M216 218 L237 207 L253 237 L221 246Z M282 373 L321 355 L335 382 L302 397Z','#e9435b')+
      shape('M249 180 L265 173 Q275 169 282 184 L308 229 Q313 237 304 245 L288 253Z','#32182e',3.5)+
      shape('M327 326 L347 314 Q355 310 363 322 L393 369 Q401 383 387 390 L375 396Z','#33172c',3.5)+
      line('M246 187 L281 252 M322 331 L368 398',ink,12)+
      line('M246 187 L281 252 M322 331 L368 398',gold,7)+
      line('M212 235 Q207 216 227 205 L238 198 M253 184 L264 178 M268 306 Q280 326 297 345 M334 327 L348 320',light,4.5)+
      line('M268 189 L291 232 M351 332 L381 377','#92445a',3)+
      shape('M122 591 L174 385 Q172 337 188 306 L214 278 L264 259 Q285 257 277 275 L250 293 L272 285 Q291 284 286 300 L271 313 Q296 301 296 320 L277 340 Q299 331 302 346 L290 362 L235 404 L214 592Z',base)+
      fill('M224 320 L262 290 L278 289 L252 316 L286 311 L253 343 L293 338 L257 369 L215 404 L194 530 L218 540 L236 406 L289 363 L302 346 L276 340 L296 320 L270 314 L286 295 L250 294Z',shade)+
      line('M251 292 L225 308 L211 320 M273 312 L235 331 M277 339 L244 354 M197 340 L193 366',deep,3)+
      line('M178 373 L186 324 L197 304 L219 281 L253 268',rim,5)+
      fill('M260 266 Q287 250 276 274 L263 279Z M270 290 Q292 279 285 298 L272 305Z M277 315 Q300 303 294 321 L282 329Z M285 342 Q304 333 301 348 L292 355Z','#c81957')+
      line('M242 330 L248 347',ink,11)+line('M242 330 L248 347',gold,8)+pin(244,337,8)+dot(244,337,4,'#a11b57')+
      line('M171 391 L236 412',ink,15)+line('M171 391 L236 412',gold,10)+
      shape('M158 398 L246 424 L235 597 H84 L124 485Z',paint('berry'))+
      shape('M156 398 L248 421 L239 471 L133 442Z',paint('lapel'))+
      fill('M141 445 L175 454 L124 542 L143 482 L107 553Z M211 467 L234 474 L227 588 L188 574Z','#7c153f')+
      line('M146 414 L156 402 L240 424 M138 453 L107 544',light,4.5)+
      line('M150 437 L232 458','#ffb9ac',2)+pin(213,439,8)+pin(189,433,8)
  }
  const tilt = 'rotate(-11 729 310)'
  function recorder() {
    const shell = 'M675 227 Q675 220 682 220 H775 Q781 220 781 227 V407 Q781 414 774 414 H681 Q675 414 675 407Z'
    return shape('M680 246 L666 236 V218 H689 V231Z M742 220 V208 H766 V220Z','#aa694a',3)+
      shape('M667 230 L675 222 V411 L668 404Z M778 223 L790 232 V405 L778 414Z','#5a3743',3)+
      shape(shell,'#292135',4.5)+
      shape('M681 226 H775 V268 H681Z',gold,2.5)+
      line('M686 235 h53 M686 242 h53 M686 249 h53 M686 256 h53','#332033',4)+
      dot(757,245,12,ink)+dot(757,245,7,'#ad1e3c')+
      shape('M683 278 H773 V341 H683Z','#b6845d',3)+
      shape('M688 284 H768 V334 H688Z','#131d2b',2)+
      line('M707 291 H748 Q763 291 763 307 Q763 323 748 323 H707 Q692 323 692 307 Q692 291 707 291Z','#e28b52',2.5)+
      dot(708,307,15,'#85503f')+dot(748,307,15,'#85503f')+
      fill('M689 285 H720 L751 333 H740Z M732 285 H743 L767 319 V332Z','#fff2c324')+
      fill('M682 348 H700 V363 H682Z','#ed244b')+
      fill('M705 348 H723 V363 H705Z M728 348 H746 V363 H728Z M751 348 H771 V363 H751Z','#dfb677')+
      line('M678 281 V227 Q678 223 683 223 H739 M678 295 V360',light,4.5)+
      line('M685 229 H772 M769 281 H685','#ffefb0',2)+
      line('M785 243 V264 M785 272 V286','#eb7b5a',3)
  }
  function reel() {
    return dot(0,0,12,'#ffdea2')+dot(0,0,4,ink)+
      repeat(3,i=>move(fill('M-3 -5 L-4 -9 Q0 -11 4 -9 L3 -5Z',ink),'rotate('+i*120+')'))
  }
  function recorderHand() {
    const [base,shade,deep,rim] = skin[3]
    return shape('M686 382 Q657 362 666 343 Q673 335 686 347 L720 379Z',base,3.5)+
      move(recorder(),tilt)+
      shape('M887 598 L817 394 Q818 351 800 321 L784 302 Q770 292 768 309 L776 335 L772 349 L716 359 Q691 368 712 381 Q696 395 719 404 Q705 419 731 426 Q728 437 748 442 L765 457 L785 597Z',base)+
      fill('M780 313 L795 338 L797 385 L814 401 L857 535 L815 567 L784 461 L760 436 L733 426 L755 416 L723 403 L747 395 L710 379 L759 373 L772 353Z',shade)+
      line('M712 381 L762 373 M719 404 L766 396 M731 426 L769 418 M775 349 L787 352 M793 370 L789 391',deep,3)+
      line('M770 309 Q772 299 780 305 L794 320 M714 362 L762 353 M710 386 L722 384 M715 411 L725 409',rim,4)+
      line('M716 370 L723 368 M720 391 L729 390 M724 414 L734 413','#b16950',4)+
      line('M745 403 L748 420',ink,11)+line('M745 403 L748 420',gold,7)+
      shape('M754 464 L834 420 L857 471 L774 524Z','#f3a332',3.5)+
      fill('M764 471 L829 433 L838 458 L775 499Z','#99302a')+
      line('M769 475 L829 440 M774 486 L835 451','#ffcf69',4)+pin(788,478,8)+
      shape('M763 514 L853 459 L932 594 H781Z',paint('saffron'))+
      fill('M763 514 L853 459 L932 594 H781Z',paint('print'))+
      fill('M764 516 L852 465 L805 512 L800 541 L834 515 L813 594 H784Z','#66173492')+
      line('M770 515 L841 472 M842 440 L854 466 L900 547',light,4)
  }
  let library
  function definitions() {
    if(!library) library = '<svg aria-hidden="true" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" xmlns="http://www.w3.org/2000/svg"><defs>'+
      fabrics()+
      [gown,tux,suit,shirt].map((draw,n)=>def('body'+n,neck(n)+draw())).join('')+
      [keyHand,tieHand,phoneHand,recorderHand].map((draw,n)=>def('hand'+n,draw())).join('')+
      def('key',hotelKey())+def('thumb',thumb())+def('bow',bow())+def('reel',reel())+
      def('recording',dot(757,245,14,'#ff255643')+dot(757,245,7,'#ff204d')+dot(755,243,3,'#ffdcc2'))+
      '</defs></svg>'
    return library
  }
  function body(who,spot) {
    const tie = who===1?'<g class="nw-bow">'+use('bow')+'</g>':''
    return '<g color="'+edge(spot)+'">'+use('body'+who)+tie+'</g>'
  }
  const rooftop = ['translate(-12 36)','translate(-7 0)','translate(-5 26)','translate(17 24)']
  function rest(who,spot) {
    if(spot==='roof') return rooftop[who]
    if(who===1) return spot==='hall'?'translate(-7 40)':'translate(-7 0)'
    return who===2?'translate(9 -9) rotate(3 184 574)':'translate(0 0)'
  }
  function gesture(who,spot) {
    let prop = ''
    if(who===0) {
      if(spot!=='roof') prop = '<g class="nw-key" transform="rotate(-11 218 297)">'+use('key')+'</g>'
      prop += use('thumb')
    }
    if(who===3) prop = move(
      '<g class="nw-led">'+use('recording')+'</g>'+
      '<g class="nw-left" transform="translate(708 307)">'+use('reel')+'</g>'+
      '<g class="nw-right" transform="translate(748 307)">'+use('reel')+'</g>',tilt)
    return '<g class="nw-gesture" color="'+edge(spot)+'" transform="'+rest(who,spot)+'">'+use('hand'+who)+prop+'</g>'
  }
  function animate(svg,who,spot,seconds,mood) {
    const hand = svg.querySelector('.nw-gesture')
    if(!hand) return
    // Sample source time directly so seeking backwards reproduces each gesture.
    const t = seconds || 0
    const beat = Math.sin(Math.min(1,t/1.45)*Math.PI)**2
    const accent = mood==='shock'||mood==='anger' ? 1.5 : mood==='soft' ? .5 : 1
    let pose = rest(who,spot)
    if(who===0) {
      const lift = accent*(beat*10+Math.sin(t*2.1)*2)
      pose += ' translate(0 '+(-lift)+') rotate('+(Math.sin(t*2.7)*1.3)+' 129 574)'
      const angle = -11+accent*(beat*4+Math.sin(t*4.4)*1.5)
      hand.querySelector('.nw-key')?.setAttribute('transform','rotate('+angle+' 218 297)')
    } else if(who===1) {
      // The tie lives in portrait space. Undo the reference dialogue camera
      // on the foreground hand and apply the actual camera, including pushes.
      const camera = svg.querySelector('.subject')?.getAttribute('transform')
      if(camera) pose = camera+' translate(500 216) scale('+(1/1.04)+') translate(-465 -223) translate(-7 0)'
      const tug = (mood==='worry'?7:5)*beat + Math.sin(t*3)*1.5
      pose += ' translate('+tug+' '+(tug*.55)+') rotate('+(-tug*.45)+' 492 414)'
      svg.querySelector('.nw-bow')?.setAttribute('transform','translate('+tug+' '+(tug*.55)+') rotate('+(tug*.5)+' 502 411)')
    } else if(who===2) {
      const laugh = mood==='laugh'?Math.sin(t*9)*2:0
      const lift = accent*beat*9+Math.sin(t*2.6)*3+laugh
      pose += ' translate(0 '+(-lift)+') rotate('+(lift*.26)+' 184 574)'
    } else if(who===3) {
      const tip = accent*(Math.sin(t*1.9)+beat*1.6)
      pose += ' translate(0 '+(-tip*4)+') rotate('+(-tip)+' 826 574)'
      hand.querySelector('.nw-left').setAttribute('transform','translate(708 307) rotate('+(t*140)+')')
      hand.querySelector('.nw-right').setAttribute('transform','translate(748 307) rotate('+(t*124)+')')
      hand.querySelector('.nw-led').setAttribute('opacity',.65+.35*Math.cos(t*2*Math.PI))
    }
    hand.setAttribute('transform',pose)
  }
  return {definitions,body,gesture,animate}
})()

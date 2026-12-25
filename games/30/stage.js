
/* Hand-cut concert print. Layers stay vector at every size. */
window.stagePrint = function(v, live=false){
  const [red,amber,light]=[['#fc4e27','#ff8a37','#ffe196'],['#309ba9','#63d6c3','#f9e7ad'],['#be68ff','#ff7a91','#ffdfa0']][v.i];
  const ink='#161418', paper='#fff1cc';
  const loop=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const grit=loop(350,i=>`<path d="M${i*763%1000} ${i*i*17%499}l${i%7+1} -${i%3}v${i%4*.5+1}z"/>`);
  const hands=loop(32,i=>`<g transform="translate(${i*34-5} ${459+Math.round(23*Math.sin(i*7.7))}) rotate(${i%2?7:-9}) scale(${.7+i%4*.13})"><path d="M-39 97V46L-18 25Q-30 6-20-10Q-9-24 8-20Q26-15 19 16L15 25 34 36 42 100Z"/>${i%4===0?'<path d="M-3 72-44-44-51-72-45-83-54-110-48-110-35-89-22-104-19-99-27-77-23-61-27-42 28 56Z"/>':''}</g>`);
  const [a,b]=v.venue.includes(' ')?[v.venue.split(' ')[0],v.venue.split(' ').slice(1).join(' ')]:[v.gig===8?'Festival':'Live at',v.venue];
  return `<svg class="stageprint" role="img" aria-label="A singer gripping the microphone at ${v.venue}" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice">
    <defs>
      <pattern id="dots" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(22)"><circle cx="3" cy="3" r="1.45" fill="${ink}"/></pattern>
      <pattern id="grate" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1H5M1 0V5" stroke="${ink}" stroke-width="1.4"/></pattern>
      <linearGradient id="wash" x1="0" x2=".3" y1="0" y2="1"><stop stop-color="${red}"/><stop offset="1" stop-color="${amber}"/></linearGradient>
    </defs>
    <path fill="url(#wash)" d="M0 0H1000V500H0Z"/>
    <path fill="url(#dots)" opacity=".6" d="M0 0H1000V500H0Z"/>
    <circle cx="759" cy="279" r="242" fill="${red}"/>
    <path fill="${light}" class="beams" opacity=".82" d="M976 -30 388 394 474 394 989 -15ZM515 -10 721 433 904 447 544 -10ZM871 -15 942 423 1010 399 882 -15Z"/>
    <path fill="${amber}" d="M1000 98 785 320 1000 154ZM583 0 612 178 534 0Z"/>
    <path fill="${ink}" d="M340 0H1000V18L546 6 418 44ZM975 0 950 18 961 44 993 61 1000 45V0Z"/>
    <g stroke="${ink}" fill="none" stroke-width="5"><path d="M475 22 1000 41M473 -4l36 28 35-26 38 29 39-26 38 28 40-24 37 26 40-26 38 30 39-27 38 28 39-26 42 28 41-24M842 9Q959 162 1013 52M852 7Q931 130 1022 49"/></g>
    ${loop(4,i=>`<g transform="translate(${512+i*139} ${32+i*4}) rotate(${i%2?25:-19})"><rect x="-18" y="-19" width="36" height="39" rx="6" fill="${ink}"/><ellipse cy="17" rx="19" ry="12" fill="${paper}" stroke="${ink}" stroke-width="5"/></g>`)}
    <path fill="${ink}" d="M0 0H475L441 23 485 19 423 80 466 52 402 162 452 119 423 194 463 166 432 221 484 182 428 282 481 245 442 346 507 304 474 442 530 411 539 500H0Z"/>
    <path fill="${ink}" opacity=".72" d="M340 0H496L440 69 496 33 413 201 480 143 457 215 402 297 489 251 465 299 510 289 471 436 333 469Z"/>
    <path fill="url(#dots)" d="M416 0H546L430 251 535 228 474 383 573 370 510 481H345Z"/>
    <g fill="${amber}" opacity=".7">${grit}</g>
    <g fill="${ink}">
    <path d="M494 491 483 423 527 349 647 286 689 259 660 209 730 153 790 217 822 228 807 239 850 245 860 259 905 282 943 320 950 352 997 382 1000 500Z"/>
    <path fill="${red}" d="M630 127 702 95 756 141 740 192 775 245 707 315 657 228 627 225 612 214 622 204 646 197 615 184 608 174 616 170 596 159 620 145Z"/>
    <path fill="${light}" d="M626 122 664 126 643 143 631 148 658 152 638 162 624 161 624 170 617 174 646 183 655 195 644 206 639 207 659 218 680 213 654 231 628 225 615 213 624 203 643 197 618 187 606 176 614 168 596 160 615 147Z"/>
    <path d="M618 130 633 152 608 151 621 146ZM600 162 619 165 624 172 610 170ZM609 177 647 183 655 195 637 204 618 203 631 196 613 186ZM630 214 648 212 641 219ZM646 227 700 195 681 237 708 285 664 235Z"/>
    <path fill="${paper}" d="M615 182 642 187 638 191 625 189Z"/>
    <path d="M599 142 620 112 590 120 619 93 595 95 644 73 631 62 678 58 658 45 721 54 707 41Q755 46 775 81L784 60 800 99 822 87 818 121 845 119 826 137 863 167 816 155 862 191 829 180 884 227 835 211 858 240 821 231 843 249 766 238 796 252 739 236 711 206 731 249 691 206 701 156 671 197 678 149 652 177 661 139 639 157 644 133 608 145 635 115Z"/>
    <path fill="${red}" d="M653 80 693 62 730 68 686 69ZM739 78Q795 98 803 139L783 113 789 130ZM714 105 676 145 689 120ZM770 165 825 215 785 193 798 213ZM803 131 850 178 817 157ZM740 220 729 190 762 231Z"/>
    <path fill="${amber}" d="M643 98 671 87 651 101 609 126ZM716 64 773 91 751 74ZM708 158Q732 135 739 160Q729 186 713 181L726 160Z"/>
    <path fill="url(#dots)" d="M646 169 695 164 672 194 639 221 657 201ZM694 209 768 230 721 284Z"/>
    <path fill="${red}" d="M703 295 783 225 849 248 794 255 753 299 767 272ZM613 325 665 282 685 282 623 353 661 327 608 424 556 416 598 345ZM831 260 885 274 925 311 967 385 902 319 843 304 872 303ZM939 347 980 374 1000 422 988 422ZM810 335 732 458 802 401 769 455 675 492Z"/>
    <path fill="${light}" d="M744 274 792 245 821 248 785 253ZM836 266 888 285 918 318 865 280ZM695 358 803 270 773 307ZM681 298 617 368 644 329Z"/>
    <path fill="${red}" d="M865 317 912 358 876 349 907 387 836 359 892 396 934 444 864 412 819 448 855 383 803 373Z"/>
    <path fill="url(#dots)" d="M774 226 806 225 853 258 786 260 679 334 717 286ZM746 433 793 300 986 367 891 488Z"/>
    <path d="M461 482 510 349 487 286 513 225 568 222 575 262 624 333 684 301 729 320 761 367 663 500Z"/>
    <path fill="${red}" d="M511 264 566 251 611 333 601 352 588 312 599 373 583 358 567 313 572 348 545 304 543 318Z"/>
    <path fill="${light}" d="M506 275 521 269 558 327 553 297 576 340 562 344 565 363Z"/>
    <path fill="${red}" d="M542 347 594 372 610 357 659 331 623 389 689 349 624 407 678 393 624 428 553 436 526 415 597 414 552 403 602 396ZM545 367 582 386 554 386Z"/>
    <path d="M510 284 555 262 581 299 533 316Z"/>
    ${loop(5,i=>`<circle cx="${529+i*9}" cy="${296-i*3.6}" r="3" fill="${paper}"/>`)}
    <g transform="translate(589 187) rotate(-26)">
      <path d="M-123-10H-4V11H-123Z"/><rect x="-17" y="-17" width="42" height="34" rx="15" fill="${amber}" stroke="${ink}" stroke-width="5"/><rect x="-17" y="-17" width="42" height="34" rx="15" fill="url(#grate)"/>
      <path stroke="${ink}" stroke-width="5" d="M2-18V18"/><path stroke="${light}" stroke-width="2.5" d="M-116-6H-16"/>
      <path d="M-120 0Q-180 17-120 114T-92 295" fill="none" stroke="${ink}" stroke-width="8"/>
    </g>
    <path fill="${amber}" stroke="${ink}" stroke-width="5" d="M511 263 497 243 496 228 514 208 525 207 539 194 555 193 571 207 569 229 560 243 551 262 526 273Z"/>
    <path d="M498 230 518 223 531 240 517 229 500 237ZM510 211 530 213 541 232 524 218 508 219ZM530 203 543 199 556 221 543 211ZM512 252 542 247 531 257ZM550 194 566 211 554 204Z"/>
    <path fill="${paper}" d="M515 207 528 205 537 212 522 210ZM532 198 548 191 558 198 543 195ZM498 224 507 215 512 218 500 230Z"/>
    <g stroke="${ink}" stroke-width="3"><path d="M479 167 552 178M497 134 554 167M545 125 569 159M581 217 581 235M590 210 610 246"/></g>
    <path d="M920 464 926 334 917 293 921 265 937 289 945 278 949 249 956 253 953 292 973 290 994 265 998 272 977 308 967 326 967 449Z"/>
    ${hands}</g>
    ${live?'':`<g fill="${paper}" transform="rotate(-5 215 253)">
    ${inkLine(a.toUpperCase(),54,131,Math.min(383,a.length*34),60)}
    ${inkLine(b.toUpperCase(),52,205,Math.min(410,b.length*68),119)}
    <path fill="${red}" d="M38 342 445 334 417 341 461 343 174 353 236 348 32 355Z"/></g>`}
    <g fill="${ink}" opacity=".33">${grit}</g>
    </svg>`;
};


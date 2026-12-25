/* A little cut-paper face, drawn on a 50 × 80 grid. */
(() => {
  const block = {
    A:'M0 80 10 1 40 0 50 80 32 80 31 63 19 63 17 80ZM20 47H30L25 14Z',
    B:'M1 0H34L47 9V32L39 39 49 46V69L37 80H1ZM19 15V32H29V15ZM19 47V65H30V47Z',
    C:'M48 30H29V16H19V64H29V48L48 47V70L38 80H12L1 69V11L12 0H37L48 10Z',
    D:'M1 0H34L48 12V68L34 80H1ZM20 16V64H29V16Z',
    E:'M1 0H46V16H20V31H41V47H20V64H46V80H1Z',
    F:'M1 0H47V17H20V33H41V49H20V80H1Z',
    G:'M49 28H30V16H19V64H31V51H24V36H49V70L38 80H12L1 69V11L12 0H38L49 10Z',
    H:'M1 0H20V31H30V0H49V80H30V48H20V80H1Z',
    I:'M1 0H21V80H1Z',
    J:'M12 0H48V69L37 80H11L1 70V48H19V64H29V16H12Z',
    K:'M1 0H20V30L32 0H52L35 38 51 80H31L20 48V80H1Z',
    L:'M1 0H20V63H44V80H1Z',
    M:'M1 0H25L32 38 40 0H63V80H46V36L37 80H26L18 36V80H1Z',
    N:'M1 0H19L32 38V0H50V80H32L19 43V80H1Z',
    O:'M1 10 12 0H38L49 10V70L38 80H12L1 70ZM20 16V64H30V16Z',
    P:'M1 0H38L49 11V42L38 53H20V80H1ZM20 16V37H30V16Z',
    Q:'M1 10 12 0H38L49 10V66L54 81 37 84 34 80H12L1 70ZM20 16V64H30V16Z',
    R:'M1 0H38L49 11V39L39 47 51 80H31L21 50H20V80H1ZM20 16V34H30V16Z',
    S:'M48 27H30V15H19V28L48 46V70L37 80H11L1 70V52H20V65H30V54L1 36V10L12 0H38L48 10Z',
    T:'M0 0H49V17H34V80H15V17H0Z',
    U:'M1 0H20V64H30V0H49V70L39 80H11L1 70Z',
    V:'M0 0H19L26 58 32 0H51L39 80H12Z',
    W:'M0 0H18L22 48 30 0H44L51 48 55 0H73L63 80H43L37 41 30 80H10Z',
    X:'M0 0H21L26 22 32 0H52L38 40 52 80H32L26 57 20 80H0L14 40Z',
    Y:'M0 0H20L26 27 33 0H52L35 49V80H16V49Z',
    Z:'M1 0H48V16L22 64H48V80H0V64L26 16H1Z',
    '9':'M1 10 12 0H38L49 10V70L38 80H11L1 70V57H20V65H30V49H11L1 39ZM20 15V34H30V15Z'
  };
  const widths={I:22,L:44,M:64,W:73,X:52,Y:52,K:52,E:47,' ':21};
  const width=c=>(widths[c]||50)+4;
  function glyphs(str){
    const chars=[...str.toUpperCase()];
    let x=0;
    const d=chars.map((ch,i)=>{
      const item=block[ch]?'<path transform="translate('+x+' '+[1,0,1.3,0,-.8][i%5]+') rotate('+[0,-.75,.45,-.25,.25][i%5]+' 24 40)" d="'+block[ch]+'"/>':'';
      x+=width(ch); return item;
    }).join('');
    return {d,w:x-4};
  }
  window.lettering=(str,cls='')=>{
    const {w,d}=glyphs(str);
    return '<svg class="type '+cls+'" role="img" aria-label="'+str+'" viewBox="0 -2 '+(w+9)+' 86" fill="currentColor" fill-rule="evenodd"><g transform="translate(9 0) skewX(-6)">'+d+'</g></svg>';
  };
  window.inkLine=(str,x,y,w,h)=>{
    const g=glyphs(str);
    return '<g fill-rule="evenodd" transform="translate('+x+' '+y+') scale('+w/g.w+' '+h/80+') skewX(-5)">'+g.d+'</g>';
  };
})();

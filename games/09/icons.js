(() => {
  const fonts={
    A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101311110f',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
    0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e'
  }
  function letters(str,draw) {
    let n=0
    for(const l of str.toUpperCase()){
      if(fonts[l]) for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(parseInt(fonts[l].slice(y*2,y*2+2),16)&(16>>x))draw(n+x,y)
      n+=l===' '?3:6
    }
    return n-1
  }
  function wordmark(){
    let path=''
    const w=letters('THE COMPANY',(x,y)=>{path+='M'+(x*3)+' '+(y*3)+'h4v3h-4z'})
    return '<svg class="wordmark" role="img" aria-label="The Company" viewBox="0 0 '+(w*3+1)+' 21" shape-rendering="crispEdges"><path fill="currentColor" d="'+path+'"/></svg>'
  }
  const palette={k:'#2a2634',l:'#51495c',n:'#897889',w:'#fffae8',b:'#f5d399',o:'#ed7040',r:'#bd4934',y:'#ffbe42',a:'#ffec86',g:'#51956a',m:'#94d889',t:'#529199',c:'#8bd7d1',u:'#5174ab',v:'#94bce0',d:'#394762',p:'#e4a77d',f:'#865148',s:'#b09470'}
  function icon(id,size=24){
    let h=''
    const r=(x,y,w,b,c='k')=>{h+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+b+'" fill="'+(palette[c]||c)+'"/>'}
    const box=(x,y,w,h,c='w')=>{r(x,y,w,h);r(x+1,y+1,w-2,h-2,c)}
    const dots=(rows,dx=0,dy=0)=>rows.forEach((s,y)=>[...s].forEach((a,x)=>{if(a!=='.')r(dx+x,dy+y,1,1,a)}))
    const coin=(x,y)=>{r(x+1,y,8,6);r(x,y+1,10,4);r(x+1,y+1,8,3,'y');r(x+2,y+1,5,1,'a');r(x+1,y+4,8,1,'o');r(x+2,y+3,1,1,'w');r(x+7,y+3,1,1,'r')}
    switch(id){
      case 'brand':
        for(let i=0;i<8;i++){const m=[6,4,3,2,1,1,0,0][i];r(m,i+1,16-2*m,1,i<4?'#ffcd58':'#ffa544')}
        r(0,10,16,2,'#ff7b3d');r(2,13,12,1,'#ff6339');r(4,15,8,1,'#ed4b31');break
      case 'cash':coin(0,9);coin(0,6);coin(0,3);coin(6,10);coin(6,7);break
      case 'research':
        dots(['...kkkkkk...','...kwwvck...','....kwwk....','....kwvk....','....kwvk....','...kwccck...','...kwctck...','..kwcctcck..','.kwttctttck.','.kwtccctttk.','kwtcttttccck','kccttctttttk','.kkkkkkkkkk.'],2,1);break
      case 'date':
        box(1,3,14,12,'w');r(2,4,12,3,'o');r(4,1,2,4);r(10,1,2,4);for(let i=0;i<3;i++){r(4+i*3,9,2,1);r(4+i*3,11,2,1,i===1?'o':'k')}break
      case 'workshop': case 'pc':
        box(2,1,12,10,'b');box(4,3,8,6,'d');r(5,4,5,1,'t');r(6,6,3,1,'m');r(3,10,10,1,'s');box(1,11,14,4,'b');r(9,12,4,1);r(3,12,2,1,'o');break
      case 'team':
        dots(['...kkkk...','..kffffk..','.kfoofffk.','.kfpffppk.','.kppppppk.','..kpkppk..','..kppppk..','...kppk...','.kkkwbkkk.','kuuwbbbuuk','kvvuwbuvuk','kvvuwwuvuk','kkkkkkkkkk'],0,2)
        dots(['..kkkk..','.kllllk.','klllpllk','klpppplk','klpkppkk','klpppplk','kllppllk','.kkwwkk.','kttcwctk','kctccctk','kkkkkkkk'],8,4);break
      case 'market':
        r(1,2,1,13);r(1,14,14,1);box(3,9,4,5,'y');box(7,6,4,8,'o');box(11,2,4,12,'g');break
      case 'history':case 'note':
        box(1,3,12,12,'b');box(3,1,12,14,'w');r(5,3,8,2,'f');r(5,6,4,4,'v');r(10,6,3,1,'n');r(10,8,3,1,'n');r(5,11,8,1,'n');break
      case 'chip':
        for(let i=0;i<5;i++){r(3+2*i,1,1,14,'s');r(1,3+2*i,14,1,'s')}
        box(2,2,12,12,'g');box(4,4,8,8,'l');r(5,5,6,1,'n');r(5,6,1,4,'d');r(9,9,1,1,'b');r(3,3,1,1,'m');break
      case 'ram':
        box(0,4,16,8,'g');r(1,5,14,1,'m');for(let i=0;i<4;i++){r(1+i*4,6,2,4);r(1+i*4,6,2,1,'l')}for(let i=1;i<15;i++)if(i!==6)r(i,11,1,2,i%2?'y':'s');break
      case 'display':
        box(1,2,14,11,'b');box(3,4,10,7,'d');r(4,5,8,4,'t');r(4,5,3,1,'c');r(10,11,2,1,'o');r(5,13,6,1,'s');r(4,14,8,1);break
      case 'pin':dots(['..kkkkk..','.kyyyyyk.','kyyaayyyk','kyykkkyyk','kyyk.kyyk','kyykkkyyk','.kyyyyyk.','.koyyyok.','..koyok..','...kok...','....k....'],3,2);break
      case 'star':case 'flag':
        dots(['......k......','.....kyk.....','.....kak.....','....kyaak....','kkkkyaaaykkkk','kyyaaaayyyyyk','.kyyaayyyyyk.','..kyyyyyyyk..','...kyyyyyk...','..kyyyoyyyk..','..kyyokoyyk..','..kokk.kokk..','..kk.....kk..'],1,1);break
      case 'pencil':dots(['..........kk.','.........kook','........krook','.......kwkrk.','......kyykk..','.....kyyyk...','....kyyyk....','...kyyyk.....','..kyyyk......','.kpkyk.......','.kbkk........','kkk..........'],2,2);break
      case 'down':r(2,7,12,2,'r');break
      case 'phone': case 'neural': case 'wearable':box(3,0,10,16,'l');box(4,2,8,11,'c');r(7,13,2,1,'w');break
      case 'console':dots(['..kkkk.....kkkk.','.kwwwwkkkkkwwwk.','kwkkwwwwwwwwwwwk','kwwwwwwwwwroowwk','kwwwwkkkkkkwwwkk','.kkkk......kkk..'],0,5);break
      case 'box':box(1,3,14,11,'p');r(2,4,12,3,'b');r(6,4,3,5,'s');r(3,10,5,2,'w');break
      case 'wrench':dots(['..........kk..','.........kk...','........kk..kk','........kkkkkk','........kkkkk.','.......kkkkk..','......kkkk....','.....kkkk.....','....kkkk......','...kkkk.......','..kkkk........','.kwwk.........','.kwkk.........','..kk..........'],1,1);break
      default: return ''
    }
    return '<svg class="pixel" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 16 16" shape-rendering="crispEdges">'+h+'</svg>'
  }
  const paths={right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',down:'M5 9l7 7 7-7',close:'M5 5l14 14M19 5L5 19',plus:'M4 12h16M12 4v16',minus:'M4 12h16',next:'M4 6l6 6-6 6M13 6l6 6-6 6',expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',sound:'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 3l-1 1v1m0 3h.01',menu:'M3 5h18M3 12h18M3 19h18',edit:'M15 5l4 4M4 20l5-1L21 7l-4-4L5 15z',check:'M4 12l5 5L20 6',arrow:'M3 12h17M13 5l7 7-7 7',save:'M3 3h15l3 3v15H3zM8 3v6h8V3M7 21v-8h10v8'}
  const line=(id,size=20)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[id]+'"/></svg>'
  Object.assign(globalThis,{icon,line,wordmark,letters})
})()

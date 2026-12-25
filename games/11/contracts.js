/* Optional after-hours jobs. Each floor has a way through with just the seal. */
(function(root) {
  'use strict';
  const C=typeof module==='undefined'?root.Clockwork:require('./engine.js');
  const column=(x,y,n)=>Array.from({length:n},(_,i)=>[x,y+i]);
  const gate=(keys,x,y,n=1)=>({keys:[...keys],cells:column(x,y,n),vertical:true});
  const pad=(key,x,y)=>({key,at:[x,y]});
  const pot=(x,y)=>[x,y,1,1,'plant'], owl=(x,y)=>[x,y,1,1,'owl'], jar=(x,y)=>[x,y,1,1,'jar'];
  const rope=(x,y,n)=>[x,y,n,1,'rope'];
  const plans=[
    {
      name:'Split Second',wing:'Clock Court',jewel:'Twin Minutes',theme:4,
      line:'One watch tells the time. The other steals it.',
      tip:'Wedge A with the seal for the short loop. The inner beam blinks twice as fast. Wedge the console instead for a safe trip west.',
      time:26,par:11,crew:2,start:[10,7],exit:[10,9],loot:[11,2],seal:[12,7],
      walls:[[3,0,1,2],[3,4,1,2],[3,8,1,2],[4,4,3,1],rope(7,4,3),[10,4,3,1],
        [13,0,1,2],[13,4,1,2],[13,8,1,2],[14,4,2,1],[15,0,1,2],
        pot(0,0),pot(0,9),jar(1,1),jar(1,8),pot(4,0),pot(4,9),owl(7,2),owl(7,8),
        pot(12,0),pot(12,9),pot(16,0),pot(16,9),jar(18,1),jar(18,8),rope(18,4,2),
        pot(20,0),pot(20,9)],
      carpets:[[1,2,2,6],[3,2,3,2],[3,6,4,2],[10,1,3,3],[9,6,3,4],
        [13,2,3,2],[12,6,4,2],[16,2,3,6]],
      doors:[gate('A',13,6,2)],plates:[pad('A',12,5),pad('S',6,7)],
      beams:[{cells:column(3,2,2),switch:'S'},{cells:column(3,6,2),switch:'S'},
        {cells:column(13,2,2),period:1,on:.4,offset:.65},
        {cells:column(15,2,2),period:2,on:1.25}],
      wires:[['A',[12,5],[12,6],[13,6]],['S',[6,7],[3,7]],['S',[6,7],[6,6],[2,6],[2,3],[3,3]]]
    },
    {
      name:'Curtain Call',wing:'Opera House',jewel:'The Last Laugh',theme:5,
      line:'The mask only smiles when the house is empty.',
      tip:'Wedge A, ring the bell, then hold B. Send a partner below the glass while the guard is backstage. A alone opens the upper door.',
      time:32,par:14,crew:2,start:[18,7],exit:[18,9],loot:[3,7],seal:[18,5],
      walls:[[7,0,1,1],[7,2,1,4],[9,4,4,1],[13,0,1,1],[13,2,1,4],[13,8,1,2],
        [14,4,3,1],rope(0,4,3),rope(4,4,3),rope(9,5,4),rope(7,8,2),rope(11,8,2),
        pot(0,0),pot(6,0),pot(0,9),pot(6,9),jar(1,2),jar(5,2),owl(1,8),owl(5,8),
        pot(8,0),pot(12,0),jar(10,3),jar(12,3),pot(14,0),pot(14,9),jar(19,2),
        pot(20,0),pot(20,9),pot(20,4),owl(20,7)],
      carpets:[[2,1,3,3],[5,1,9,1],[8,2,1,4],[14,1,5,3],[1,5,5,3],[2,8,3,1],
        [6,6,11,2],[17,5,3,5]],
      doors:[gate('A',13,1),gate('AB',13,6,2)],plates:[pad('A',16,3),pad('B',15,8)],
      wires:[['A',[16,3],[14,3],[14,1],[13,1]],['A',[16,3],[17,3],[17,6],[13,6]],
        ['B',[15,8],[14,8],[14,7],[13,7]]],
      bells:[[15,1]],glass:[[7,1],[10,6],[11,6]],
      guards:[{route:[[8,6,'R',10],[8,2,'R',2]],speed:12,range:5.2}]
    }
  ];
  root.Contracts=plans.map(p=>C.prepare({beams:[],bells:[],guards:[],glass:[],...p}));
  if(typeof module!=='undefined') module.exports=root.Contracts;
})(globalThis);

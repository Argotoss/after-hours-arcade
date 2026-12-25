/* Hand-laid exhibition plans. Coordinates are floor squares, counted from the north-west. */
(function(root) {
  'use strict';
  const C=typeof module==='undefined'?root.Clockwork:require('./engine.js');
  const squares=(x,y,n,vertical=true)=>Array.from({length:n},(_,i)=>vertical?[x,y+i]:[x+i,y]);
  const post=(x,y,kind)=>[x,y,1,1,kind];
  const pot=(x,y)=>post(x,y,'plant'), owl=(x,y)=>post(x,y,'owl'), jar=(x,y)=>post(x,y,'jar');
  const rope=(x,y,n)=>[x,y,n,1,'rope'];
  const gate=(keys,x,y,n=1,v=true)=>({keys:[...keys],cells:squares(x,y,n,v),vertical:v});
  const pad=(key,x,y)=>({key,at:[x,y]});
  const pulse=(x,y,n,period,on,offset=0)=>({cells:squares(x,y,n),period,on,offset});
  const red=(x,y,n)=>({cells:squares(x,y,n),switch:'S'});
  const guard=(route,speed=11,range=5.5)=>({route,speed,range});
  const plans=[
    {
      name:'The Moonstone', wing:'West Gallery', jewel:'Moonstone', theme:0,
      line:'Every night at midnight, the stone remembers the sky.',
      tip:'A recording stays where you leave it. Park your first thief on A. Record, then send the second through the gate and back.',
      time:30,par:12,crew:2,start:[3,6],exit:[3,9],loot:[16,4],seal:[18,8],
      walls:[[10,0,1,4],[10,6,1,4],pot(0,0),pot(9,0),pot(11,0),pot(20,0),
        owl(3,1),jar(1,7),pot(0,9),pot(9,9),owl(7,8),
        rope(14,2,5),jar(12,1),jar(19,1),owl(13,8),pot(20,9),pot(11,9)],
      carpets:[[2,4,3,6],[4,4,10,2],[13,3,7,4]],
      doors:[gate('A',10,4,2)],plates:[pad('A',7,2)],
      wires:[['A',[7,2],[9,2],[9,4],[10,4]]]
    },
    {
      name:'The Red Shift', wing:'Observatory', jewel:'Sun Dial', theme:1,
      line:'The dial is always fast. Tonight that might be useful.',
      tip:'Pulsing beams are safe while dark. The number beside a beam counts down to its next change. Wait one square short, then cross.',
      time:32,par:18,crew:2,start:[2,7],exit:[2,9],loot:[18,2],seal:[18,8],
      walls:[[6,0,1,2],[6,4,1,6],[11,0,1,5],[11,8,1,2],
        [15,3,1,5],pot(0,0),jar(4,1),pot(0,9),owl(4,8),owl(8,1),pot(7,9),jar(10,8),
        jar(14,1),pot(12,0),pot(20,0),pot(20,9),rope(17,4,3),owl(13,8)],
      carpets:[[1,2,3,8],[4,2,6,2],[8,4,2,4],[10,5,4,3],[16,1,4,3]],
      doors:[gate('A',6,2,2)],plates:[pad('A',4,5)],beams:[pulse(11,5,3,4,2.25,1.5)],
      wires:[['A',[4,5],[5,5],[5,3],[6,3]]]
    },
    {
      name:'The Nightingale',wing:'Hall of Echoes',jewel:'Brass Nightingale',theme:2,
      line:'A mechanical bird with the voice of a much larger animal.',
      tip:'The guard is watching the gate. Ring the bell in the north passage, slip back down to A and record. Broken glass draws the guard back.',
      time:35,par:14,crew:2,start:[3,6],exit:[3,9],loot:[18,6],seal:[17,1],
      walls:[[0,3,3,1],[4,3,8,1],[9,4,1,2],[9,7,1,3],pot(0,0),pot(11,0),pot(0,9),owl(1,5),
        pot(8,9),jar(7,8),jar(5,1),pot(20,9),pot(20,0),owl(19,2),rope(16,4,4),jar(11,8)],
      carpets:[[2,4,3,6],[4,6,12,1],[16,5,4,3],[2,0,8,2]],
      doors:[gate('A',9,6)],plates:[pad('A',5,5)],bells:[[8,1]],
      wires:[['A',[5,5],[8,5],[8,6],[9,6]]],
      glass:[[11,6],[12,6],[13,6]],guards:[guard([[14,6,'L',12],[16,6,'L',5]],11,6)]
    },
    {
      name:'Blackout',wing:'Vault Control',jewel:'Obsidian Eye',theme:3,
      line:'The eye was carved to watch the watchmen.',
      tip:'A thief at the lightning console disables solid red beams. Send the next thief through to B. The last pulse runs on its own battery.',
      time:38,par:16,crew:3,start:[2,5],exit:[2,9],loot:[18,7],seal:[2,1],
      walls:[[5,0,1,4],[5,6,1,4],[10,0,1,6],[10,7,1,3],[15,0,1,3],[15,5,1,5],
        [6,3,2,1],[12,6,3,1],pot(0,0),pot(0,9),jar(4,1),jar(7,1),pot(6,9),pot(14,0),
        owl(12,8),pot(16,0),pot(20,0),pot(20,9),rope(17,5,3)],
      carpets:[[1,4,4,2],[1,6,3,4],[6,4,4,3],[11,3,5,2],[16,6,4,3]],
      doors:[gate('B',10,6)],plates:[pad('S',4,7),pad('B',8,1)],
      beams:[red(5,4,2),pulse(15,3,2,4.5,2.5,.75)],
      wires:[['S',[4,7],[4,5],[5,5]],['B',[8,1],[9,1],[9,6],[10,6]]]
    },
    {
      name:'Double Exposure',wing:'Mirror Court',jewel:'Twin Comets',theme:4,
      line:'Two fragments of the same falling star. Sold separately.',
      tip:'Both A and B have to be held at once. The middle gallery is patrolled. Time the crossing or draw the guard up to the bell before taking C.',
      time:45,par:18,crew:4,start:[2,5],exit:[2,9],loot:[18,5],seal:[12,8],
      walls:[[6,0,1,4],[6,6,1,4],[14,0,1,5],[14,6,1,4],
        [9,3,4,1],[9,6,3,1],[3,4,1,3],pot(0,0),pot(5,0),pot(0,9),pot(7,9),pot(13,0),
        owl(12,1),jar(8,8),pot(20,0),pot(20,9),owl(16,1),rope(16,3,4),jar(19,8)],
      carpets:[[1,1,2,9],[4,4,10,2],[15,4,5,3]],
      doors:[gate('AB',6,4,2),gate('C',14,5)],plates:[pad('A',4,1),pad('B',4,8),pad('C',8,2)],
      wires:[['A',[4,1],[5,1],[5,4],[6,4]],['B',[4,8],[5,8],[5,5],[6,5]],
        ['C',[8,2],[8,4],[13,4],[13,5],[14,5]]],
      guards:[guard([[13,5,'L',3],[13,8,'L',2],[13,1,'L',2]],12,5)],
      glass:[[10,5],[11,5]],bells:[[10,1]]
    },
    {
      name:'The Silent Auction',wing:'Grand Salon',jewel:'The Gilded Mask',theme:5,
      line:'The winning bidder never learned what was behind the mask.',
      tip:'The first bell draws both guards. A whistle only reaches six squares. Keep a safe trail for the thief carrying the mask home.',
      time:50,par:22,crew:5,start:[2,6],exit:[2,9],loot:[19,2],seal:[18,8],
      walls:[[5,0,1,5],[5,7,1,3],[10,0,1,2],[10,4,1,6],[15,0,1,6],[15,8,1,2],
        [7,4,2,1],[12,5,2,1],[17,4,3,1],
        pot(0,0),pot(0,9),pot(4,9),pot(6,0),jar(8,1),pot(9,9),owl(12,1),pot(14,9),
        pot(16,0),pot(20,9),jar(19,7)],
      carpets:[[1,5,5,2],[1,7,3,3],[6,2,4,2],[11,6,5,2],[17,1,4,3]],
      doors:[gate('A',5,5,2),gate('BC',15,6,2)],
      plates:[pad('A',3,2),pad('S',8,8),pad('B',7,2),pad('C',12,8)],
      beams:[red(10,2,2),pulse(16,1,7,5,2.5,1)],
      guards:[guard([[9,6,'L',1],[9,2,'D',1],[6,2,'D',1]],12,3.8),
        guard([[14,3,'L',2],[14,7,'L',2]],13,4)],
      bells:[[4,4]],glass:[[11,3],[13,6],[17,6]],
      wires:[['A',[3,2],[3,5],[5,5]],['S',[8,8],[9,8],[9,3],[10,3]],
        ['B',[7,2],[7,3],[11,3],[11,6],[15,6]],['C',[12,8],[14,8],[14,7],[15,7]]]
    },
    {
      name:'The Ninth Thief',wing:'Midnight Treasury',jewel:'The Stolen Hour',theme:6,
      line:'Eight shadows keep the locks open. The ninth walks out with time.',
      tip:'Three paired locks, a power cut and a last gate. Record from left to right. The bell buys time in the final gallery. Keep an eye on the return trip.',
      time:60,par:23,crew:9,start:[2,5],exit:[2,9],loot:[19,5],seal:[19,8],
      walls:[[5,0,1,4],[5,6,1,4],[10,0,1,3],[10,5,1,5],[15,0,1,5],[15,7,1,3],
        [18,0,1,5],[18,6,1,4],pot(0,0),pot(0,9),pot(4,0),pot(6,0),pot(9,9),
        pot(11,0),pot(14,9),pot(20,0),pot(20,9),jar(1,4),jar(9,1),owl(12,5)],
      carpets:[[1,4,4,2],[1,6,3,4],[6,3,5,2],[11,3,3,2],[13,5,5,2],[19,4,2,3]],
      doors:[gate('AB',5,4,2),gate('CD',10,3,2),gate('EF',15,5,2),gate('G',18,5)],
      plates:[pad('A',3,1),pad('B',3,8),pad('C',7,1),pad('D',7,8),pad('S',8,6),
        pad('E',13,1),pad('F',13,8),pad('G',16,2)],
      beams:[red(11,1,9),pulse(17,0,10,4,2,0)],
      wires:[['A',[3,1],[4,1],[4,4],[5,4]],['B',[3,8],[4,8],[4,5],[5,5]],
        ['C',[7,1],[7,3],[10,3]],['D',[7,8],[7,4],[10,4]],['S',[8,6],[9,6],[9,4],[11,4]],
        ['E',[13,1],[14,1],[14,5],[15,5]],['F',[13,8],[14,8],[14,6],[15,6]],
        ['G',[16,2],[16,5],[18,5]]],
      bells:[[12,3]],glass:[[16,6],[17,4]],guards:[guard([[17,8,'U',2],[17,1,'L',2]],13,3.6)]
    }
  ];
  const levels=plans.map(p=>C.prepare({beams:[],bells:[],guards:[],glass:[],...p}));
  if(typeof module!=='undefined') module.exports=levels;
  else root.Galleries=levels;
})(globalThis);

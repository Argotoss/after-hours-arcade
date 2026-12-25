/* Each sketch lists the parts in travel order. Empty sockets let gravity take over. */
window.PatentFiles = [
 {
 cargo:'egg',title:'A certified egg',brief:'An egg without a passport has been found at the border of breakfast. Stamp it before it crosses.',
 start:2,end:2,need:['press'],par:5,blocks:[],
 sketch:'1,2:belt 2,2:ramp 3,1:press 4,1:chute 5,2:fan 7,2:belt',
 tip:'Fill the gold socket with a Stamp. The fan will blow the egg straight over the last gap.',
 result:'Nationality confirmed. Place of birth is still listed as “probably a chicken”.'
 },
 {
 cargo:'toast',title:'Toast by post',brief:'The postal service will only deliver bread if it has a tan and a valid stamp. In that order.',
 start:3,end:1,need:['heater','press'],par:5,blocks:['4,2','5,3'],
 sketch:'1,3:heater 2,3:ramp 3,2:fan 5,2:press 6,2:ramp 7,1:belt',
 tip:'Try an oven at the mouth of the cannon. A fan can blow right over the steel crate.',
 result:'Delivered butter side up. A first in the history of the postal service.'
 },
 {
 cargo:'duck',title:'A very cold call',brief:'A rubber duck has asked to speak to a manager. Chill it first, then ring for assistance.',
 start:1,end:3,need:['cooler','bell'],par:5,blocks:['3,1','4,2','6,2'],
 sketch:'1,1:cooler 2,1:fan 4,1:bell 5,3:belt 6,3:fan',
 tip:'Leave two sockets empty below the bell’s exit. Gravity works here without a permit.',
 result:'The manager is also a duck. Negotiations have entered the squeaking phase.'
 },
 {
 cargo:'teapot',title:'Whistleblower',brief:'Put the kettle on. Ring once for the inspector and once for the inspector’s inspector.',
 start:3,end:2,need:['heater','bell','bell'],par:5,blocks:['1,2','3,3','5,2','6,3'],
 sketch:'1,3:ramp 2,2:heater 3,2:bell 4,2:fan 6,2:bell 7,2:belt',
 tip:'Climb immediately. Split the bells with a fan to vault the middle crate.',
 result:'The kettle has given a full statement. Most of it was a very high E.'
 },
 {
 cargo:'fish',title:'Cold hard evidence',brief:'A herring witnessed a bank robbery. Stamp its statement, then put the witness on ice.',
 start:2,end:0,need:['press','cooler'],par:5,blocks:['4,1','4,0','4,2','3,2','6,0'],
 sketch:'1,2:press 2,2:ramp 3,1:fan 5,1:cooler 6,1:ramp 7,0:belt',
 tip:'The wall has no door. A fan skips one crate. A magnet also skips one, climbing as it goes.',
 result:'A solid alibi. The bank was the muddy bit at the edge of a river.'
 },
 {
 cargo:'shoe',title:'Sole survivor',brief:'Forge a left shoe, quench it, then ring its doorbell. The right shoe has already gone home.',
 start:4,end:2,need:['heater','cooler','bell'],par:5,blocks:['2,3','4,3','4,4','5,2','6,2'],
 sketch:'1,4:heater 2,4:ramp 3,3:fan 5,3:cooler 6,3:ramp 7,2:bell',
 tip:'Get off the floor after the oven. Cross the double stack sideways before climbing again.',
 result:'The shoe has arrived on its own two feet. We are looking into this.'
 },
 {
 cargo:'moon',title:'Night shift',brief:'Wake the moon with a bell, stamp both sides, then cool it down. It has a big evening ahead.',
 start:0,end:3,need:['bell','press','press','cooler'],par:6,blocks:['3,1','5,0','5,1','6,2','6,3','7,1'],
 sketch:'1,0:bell 2,0:press 3,0:press 4,2:cooler 5,2:fan 7,2:chute',
 tip:'Get both stamps on the top floor. The fourth column is a lift shaft without a lift.',
 result:'The night sky is back in business. Overtime will be paid in tides.'
 },
 {
 cargo:'pickle',title:'Dill of the century',brief:'Heat, stamp, chill and ring a pickle into public office. It won by a single, very crunchy vote.',
 start:4,end:1,need:['heater','press','cooler','bell'],par:7,blocks:['1,3','3,4','4,2','5,3','7,2','6,1'],
 sketch:'1,4:heater 2,4:ramp 3,3:press 4,3:ramp 5,2:cooler 6,2:ramp 7,1:bell',
 tip:'Alternate each required machine with a ramp. The result should look like a set of stairs.',
 result:'The pickle has been sworn in. Its first act is to abolish jars.'
 }
];

/* The skeleton's ribs are organ pipes. All pitches follow the museum clock's key. */
(function (root) {
  'use strict';

  // A narrow pipe a twelfth above the reed takes a moment to fill with air.
  function pipe({note,bass}, at, pitch, level, length, out, bend=0) {
    note(at,pitch,level,length,{wave:bass,attack:length*.14,bend,out});
    note(at+.024,pitch+19.07,level*.32,length*.82,{
      attack:length*.12,bend:bend-.12,out
    });
  }

  function play(name,voice) {
    const {at,note,swish,left,right,mix,felt,bass} = voice;
    switch (name) {
      case 'roar':
        // The bellows catch, the ribs open in sequence, then the jaw sags.
        swish(at,.077,.19,.39);
        pipe(voice,at,-5,.115,.48,left,5);
        note(at+.063,7,.068,.42,{wave:bass,attack:.059,bend:2,out:mix});
        note(at+.126,12,.055,.38,{wave:bass,attack:.053,bend:1,out:right});
        pipe(voice,at+.24,2,.142,.86,mix,-10);
        note(at+.59,19,.038,.16,{wave:felt,bend:-6,out:right});
        break;
      case 'dodo':
        // The last turn of the key releases a crooked two-note whistle.
        swish(at,.043,.043,.65);
        swish(at+.066,.049,.038,.92);
        swish(at+.112,.054,.032,1.3);
        note(at+.14,31,.068,.16,{wave:felt,attack:.032,bend:7,out:left});
        note(at+.246,38,.061,.23,{attack:.024,bend:-5,out:right});
        break;
      case 'patch':
        swish(at,.052,.04,1.3);
        note(at+.032,24,.055,.12,{wave:felt,out:left});
        note(at+.081,31,.047,.18,{out:right});
        break;
      case 'answer':
        return play('quack',{...voice,at:at+.4});
      case 'quack':
        // A pinched reed in the nursery horn, panned towards the east wall.
        for(const [delay,length,bend] of [[0,.16,-7],[.225,.25,-11]]){
          note(at+delay,28,.081,length,{wave:bass,attack:.032,bend,out:right});
          note(at+delay+.01,35.6,.049,length,{wave:bass,attack:.024,bend,out:right});
          swish(at+delay,.036,length*.55,.85);
        }
        break;
      case 'home':
        note(at,19,.045,.095,{wave:felt,out:left});
        note(at+.11,12,.052,.28,{wave:felt,out:left});
        break;
      case 'park':
        // An eccentric wheel slows to a stop on the brass plate.
        note(at,19,.033,.077,{wave:bass,bend:-3,out:left});
        note(at+.063,15,.041,.09,{wave:bass,bend:-3,out:mix});
        note(at+.165,7,.082,.24,{wave:bass,bend:-2,out:right});
        swish(at+.165,.058,.07,.53);
        note(at+.188,31,.052,.39,{wave:felt,out:right});
        break;
      case 'hatch':
        note(at,26,.046,.062,{wave:bass,bend:-4,out:left});
        note(at+.091,31,.052,.055,{wave:bass,bend:-3,out:right});
        swish(at+.154,.079,.12,1.34);
        note(at+.17,24,.062,.36,{wave:felt,out:left});
        note(at+.23,31,.054,.4,{wave:felt,out:right});
        note(at+.31,39,.047,.36,{attack:.073,bend:4});
        break;
      case 'chirp':
        // The hatchling repeats its first upward call, then waits for a reply.
        note(at,39,.059,.19,{attack:.042,bend:4,out:right});
        note(at+.142,43,.051,.23,{wave:felt,attack:.028,bend:-6,out:mix});
        note(at+.34,39,.039,.15,{attack:.037,bend:4,out:left});
        break;
      case 'overload':
        swish(at,.061,.09,1.64);
        note(at,38,.048,.17,{wave:felt,bend:-12,out:right});
        swish(at+.086,.065,.13,.83);
        note(at+.105,26,.057,.27,{wave:bass,bend:-19,out:left});
        swish(at+.218,.038,.15,.41);
        break;
      case 'restore':
        note(at,12,.054,.22,{attack:.043,bend:7,out:left});
        note(at+.083,19,.048,.25,{attack:.051,bend:7,out:right});
        note(at+.182,26,.041,.43,{wave:felt});
        note(at+.192,38,.023,.37,{attack:.042,out:right});
        break;
      default: return false;
    }
    return true;
  }

  // Answer the felt melody in its rests, indexed by triplet within each bar.
  const replies = [
    {4:7,7:12}, {2:15,7:8}, {7:12,10:8}, {4:11},
    {1:12,7:15}, {4:12}, {6:8,10:12}, {1:17,7:11}
  ];
  function bar(step,voice) {
    const measure = Math.floor(step/12)%8, slot = step%12;
    const pitch = replies[measure][slot];
    if (pitch === undefined) return;
    const {at,note,felt,left,right} = voice;
    if (slot === 10 || slot === 1) {
      // The wind-up bird borrows the organ's line an octave up.
      note(at,pitch+12,.027,.29,{wave:felt,attack:.018,bend:.7,out:right});
    } else {
      pipe(voice,at,pitch,.034,slot === 7 ? .48 : .76,measure%2 ? left : right,.14);
    }
  }

  root.Organ = {play,bar};
})(globalThis);

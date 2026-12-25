/* Each row of hills spans two bars. A crest above .58 adds a brushed offbeat. */
'use strict';
window.Score.presets.push(
  {
    name:'Lantern Line', palette:'dusk', tempo:100, key:'D minor', weather:'Clear',
    description:'A bittersweet bassline carries the last light home',
    // The harp climbs higher on its second answer to the D–A–C–D bass hook.
    // A low A–C pickup leads back into the opening D.
    firefly:[
      [2,.32],[4,.54],[7,.46],[10,.35],[12,.24],
      [18,.33],[20,.44],[23,.55],[26,.66],[29,.56],
      [34,.35],[36,.57],[39,.43],[42,.33],[44,.46],
      [50,.55],[52,.67],[55,.78],[58,.65],[60,.52]
    ],
    flower:[[0,.28],[9,.50],[17,.75],[24,.91],[32,.69],[41,.48],[47,.93],[55,.09],[60,.24]],
    glass:[[5,.32],[14,.21],[21,.56],[30,.14],[37,.33],[46,.47],[53,.58],[62,.12]],
    train:[
      [0,.52],[3,.26],[5,.09],[6,.55],[8,.11],[11,.93],[13,.08],[15,.72],
      [16,.92],[19,.54],[21,.73],[22,.94],[24,.76],[27,.51],[29,.10],[30,.23],
      [32,.54],[35,.24],[37,.08],[38,.52],[40,.10],[43,.91],[45,.09],[46,.55],
      [48,.74],[51,.11],[53,.53],[54,.77],[56,.92],[59,.72],[60,.51],[62,.26],[63,.09]
    ],
    hills:[
      .56,.61,.72,.63,.49,.40,.54,.64,
      .73,.80,.73,.62,.51,.39,.32,.42,
      .57,.66,.72,.64,.50,.44,.53,.68,
      .77,.84,.76,.64,.54,.39,.33,.44
    ]
  },
  {
    name:'Grasshopper Steps', palette:'sunset', tempo:122, key:'F major', weather:'Breeze',
    description:'A nimble harp skips in sevens and nines',
    // The harp counts 3+2+2 | 3+2+2+2. A brush marks the early chord change
    // and the kick drops out on the usual downbeat one eighth note later.
    firefly:[
      [0,.04],[3,.22],[5,.33],[7,.44],[10,.22],[12,.04],[14,.22],
      [16,.11],[19,.33],[21,.44],[23,.55],[26,.33],[28,.11],[30,.33],
      [32,.04],[35,.22],[37,.33],[39,.55],
      [48,.44],[51,.22],[53,.04],[55,.11],[58,.33],[60,.44],[62,.11]
    ],
    flower:[[0,.07],[7,.52],[16,.92],[23,.23],[32,.73],[39,.11],[48,.48],[55,.29]],
    glass:[[2,.33],[9,.22],[18,.11],[25,.33],[34,.33],[42,.11],[44,.22],[46,.04],[50,.22],[57,.11]],
    train:[
      [0,.54],[5,.27],[7,.08],[12,.93],[14,.09],
      [16,.73],[21,.07],[23,.25],[28,.76],[30,.26],
      [32,.52],[37,.25],[39,.92],[44,.49],[46,.89],
      [48,.11],[53,.91],[55,.31],[60,.71],[62,.24]
    ],
    hills:[
      .56,.63,null,.73,null,.27,.45,.40,
      .52,.69,null,.81,null,.36,.53,.31,
      .49,.65,null,.74,null,.18,.29,.21,
      .54,.71,null,.84,null,.44,.58,.35
    ]
  },
  {
    name:'Midnight Pool', palette:'aurora', tempo:64, key:'C major', weather:'Clear',
    description:'Soft chimes ripple across still water',
    // One low pulse every two bars. Alternate a lone bell and a pair of bells,
    // letting the delay fade into the space before the harp replies.
    firefly:[[9,.22],[12,.33],[27,.44],[41,.33],[44,.11],[59,.11]],
    flower:[[0,.74],[16,.51],[32,.94],[48,.26]],
    glass:[[4,.33],[19,.04],[22,.22],[36,.44],[51,.33],[54,.11]],
    train:[[0,.51],[16,.08],[32,.74],[48,.25]],
    hills:[
      .08,null,null,null,null,null,null,null,
      .05,null,null,null,null,null,null,null,
      .14,null,null,null,null,null,null,null,
      .08,null,null,null,null,null,null,null
    ]
  },
  {
    name:'Paper Boats', palette:'rain', tempo:112, key:'G major', weather:'Rain',
    description:'Harp and chimes chase each other downstream',
    // A round at the octave, with the answer two beats behind. The chimes
    // take the lead halfway through and the harp follows them back down.
    firefly:[
      [0,.04],[2,.22],[3,.33],[6,.44],[8,.33],[11,.22],
      [16,.11],[18,.33],[19,.44],[22,.55],[24,.44],[27,.11],
      [36,.04],[38,.22],[39,.33],[42,.44],[44,.55],[47,.67],
      [52,.78],[54,.67],[55,.55],[58,.44],[60,.33],[63,.11]
    ],
    flower:[
      [1,.08],[5,.77],[13,.48],[17,.92],[25,.51],[29,.24],
      [33,.07],[41,.74],[45,.94],[49,.53],[57,.28],[61,.90]
    ],
    glass:[
      [4,.04],[6,.22],[7,.33],[10,.44],[12,.33],[15,.22],
      [20,.11],[22,.33],[23,.44],[26,.55],[28,.44],[31,.11],
      [32,.04],[34,.22],[35,.33],[38,.44],[40,.55],[43,.67],
      [48,.78],[50,.67],[51,.55],[54,.44],[56,.33],[59,.11]
    ],
    train:[
      [0,.56],[6,.27],[8,.91],[12,.09],[16,.74],[22,.26],[24,.08],[30,.25],
      [32,.55],[38,.90],[40,.55],[46,.76],[48,.09],[54,.93],[56,.26],[60,.75],[62,.25]
    ],
    hills:[
      .38,.26,null,.12,.29,.44,.54,.40,
      .26,.22,null,.19,.28,.45,.58,.47,
      .33,.21,null,.19,.36,.51,.63,.54,
      .38,.25,null,.13,.22,.31,.52,.47
    ]
  }
);

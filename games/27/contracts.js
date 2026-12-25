window.FOUNDRY_CONTRACTS = [
  {
    title: "First Batch",
    customer: "Night Bakery",
    request: "Three gears for my oven timer. This loaf takes all night.",
    reply: "The timer rang. The loaf knocked back.",
    hint: "Fill both gaps with belts pointing right.",
    sources: [[0, 4, "brass", "E"]],
    goals: [[8, 2, "gear", 3]],
    blocks: [[1, 1], [5, 4], [6, 4]],
    starter: [
      [1, 4, "belt", "E"], [3, 4, "turn", "N"], [3, 3, "press", "N"],
      [3, 2, "turn", "E"], [4, 2, "belt", "E"], [6, 2, "belt", "E"], [7, 2, "belt", "E"]
    ],
    solution: [
      [1, 4, "belt", "E"], [2, 4, "belt", "E"], [3, 4, "turn", "N"],
      [3, 3, "press", "N"], [3, 2, "turn", "E"], [4, 2, "belt", "E"],
      [5, 2, "belt", "E"], [6, 2, "belt", "E"], [7, 2, "belt", "E"]
    ],
    tools: ["belt", "turn", "press"],
    par: 9
  },
  {
    title: "Bounce Test",
    customer: "Bunkhouse",
    request: "Three springs, please. The top bunk feels too sensible.",
    reply: "We found the ceiling. Twice.",
    hint: "Point each turn’s arrow where the item should go next.",
    sources: [[1, 0, "copper", "S"]],
    goals: [[7, 6, "spring", 3]],
    blocks: [[1, 3], [2, 3], [3, 3], [4, 3], [6, 2], [6, 3], [6, 4], [5, 6]],
    starter: [
      [1, 1, "belt", "S"], [2, 2, "belt", "E"], [4, 2, "press", "E"],
      [5, 3, "belt", "S"], [5, 4, "belt", "S"], [7, 5, "turn", "S"]
    ],
    solution: [
      [1, 1, "belt", "S"], [1, 2, "turn", "E"], [2, 2, "belt", "E"],
      [3, 2, "belt", "E"], [4, 2, "press", "E"], [5, 2, "turn", "S"],
      [5, 3, "belt", "S"], [5, 4, "belt", "S"], [5, 5, "turn", "E"],
      [6, 5, "belt", "E"], [7, 5, "turn", "S"]
    ],
    tools: ["belt", "turn", "press"],
    par: 11
  },
  {
    title: "Indoor Weather",
    customer: "Basement Beach",
    request: "Send three suns. The sand is getting suspicious.",
    reply: "We got sunburnt three floors underground!",
    hint: "Press brass into gears, then dye the gears on the way up.",
    sources: [[8, 5, "brass", "W"]],
    goals: [[8, 1, "sun", 3]],
    blocks: [[3, 3], [4, 3], [5, 3], [6, 3], [7, 3], [8, 3]],
    starter: [
      [7, 5, "belt", "W"], [5, 5, "press", "W"], [3, 5, "belt", "W"],
      [2, 5, "turn", "N"], [2, 4, "belt", "N"], [2, 2, "belt", "N"],
      [4, 1, "belt", "E"], [5, 1, "belt", "E"], [7, 1, "belt", "E"]
    ],
    solution: [
      [7, 5, "belt", "W"], [6, 5, "belt", "W"], [5, 5, "press", "W"],
      [4, 5, "belt", "W"], [3, 5, "belt", "W"], [2, 5, "turn", "N"],
      [2, 4, "belt", "N"], [2, 3, "dye", "N"], [2, 2, "belt", "N"],
      [2, 1, "turn", "E"], [3, 1, "belt", "E"], [4, 1, "belt", "E"],
      [5, 1, "belt", "E"], [6, 1, "belt", "E"], [7, 1, "belt", "E"]
    ],
    tools: ["belt", "turn", "press", "dye"],
    par: 15
  },
  {
    title: "Seeing Double",
    customer: "Roof Observatory",
    request: "Two lenses and two moons. We’d like to see double.",
    reply: "The sky looks lovely in bifocals.",
    hint: "Split the lenses. A divider sends one ahead, then one right.",
    sources: [[0, 3, "glass", "E"]],
    goals: [[8, 3, "lens", 2], [5, 6, "moon", 2]],
    blocks: [[2, 1], [6, 2], [0, 4], [1, 4], [2, 4], [4, 4], [5, 4], [6, 4], [7, 4]],
    starter: [
      [1, 3, "belt", "E"], [2, 3, "press", "E"], [6, 3, "belt", "E"],
      [3, 4, "belt", "S"], [3, 5, "dye", "E"], [5, 5, "turn", "S"]
    ],
    solution: [
      [1, 3, "belt", "E"], [2, 3, "press", "E"], [3, 3, "divider", "E"],
      [4, 3, "belt", "E"], [5, 3, "belt", "E"], [6, 3, "belt", "E"], [7, 3, "belt", "E"],
      [3, 4, "belt", "S"], [3, 5, "dye", "E"], [4, 5, "belt", "E"], [5, 5, "turn", "S"]
    ],
    tools: ["belt", "turn", "press", "dye", "divider"],
    par: 11
  },
  {
    title: "Quiet Please",
    customer: "City Library",
    request: "Three birds to shush our readers. We’re hoarse.",
    reply: "They shush in perfect harmony.",
    hint: "Feed a gear and a spring into one east-facing combiner.",
    sources: [[0, 1, "brass", "E"], [0, 5, "copper", "E"]],
    goals: [[8, 3, "bird", 3]],
    blocks: [[1, 3], [2, 3], [3, 3], [5, 2], [5, 4], [7, 1], [7, 5]],
    starter: [
      [1, 1, "belt", "E"], [2, 1, "press", "E"], [4, 1, "turn", "S"],
      [1, 5, "belt", "E"], [4, 5, "turn", "N"], [4, 4, "belt", "N"],
      [5, 3, "belt", "E"], [7, 3, "belt", "E"]
    ],
    solution: [
      [1, 1, "belt", "E"], [2, 1, "press", "E"], [3, 1, "belt", "E"],
      [4, 1, "turn", "S"], [4, 2, "belt", "S"],
      [1, 5, "belt", "E"], [2, 5, "press", "E"], [3, 5, "belt", "E"],
      [4, 5, "turn", "N"], [4, 4, "belt", "N"],
      [4, 3, "combiner", "E"], [5, 3, "belt", "E"], [6, 3, "belt", "E"], [7, 3, "belt", "E"]
    ],
    tools: ["belt", "turn", "press", "combiner"],
    par: 14
  },
  {
    title: "Bug Report",
    customer: "Tin Tulip Club",
    request: "Three bugs to pollinate our metal flowers, please.",
    reply: "We’re expecting a bumper crop of teaspoons.",
    hint: "A press can turn a corner. Aim the glass press north.",
    sources: [[8, 1, "copper", "W"], [0, 5, "glass", "E"]],
    goals: [[8, 5, "bug", 3]],
    blocks: [[1, 4], [3, 4], [3, 5], [3, 6], [5, 2], [5, 3], [5, 4], [7, 4]],
    starter: [
      [7, 1, "belt", "W"], [5, 1, "belt", "W"], [4, 1, "turn", "S"],
      [1, 5, "belt", "E"], [2, 4, "belt", "N"], [3, 3, "belt", "E"],
      [4, 5, "turn", "E"], [6, 5, "belt", "E"]
    ],
    solution: [
      [7, 1, "belt", "W"], [6, 1, "press", "W"], [5, 1, "belt", "W"],
      [4, 1, "turn", "S"], [4, 2, "belt", "S"],
      [1, 5, "belt", "E"], [2, 5, "press", "N"], [2, 4, "belt", "N"],
      [2, 3, "turn", "E"], [3, 3, "belt", "E"],
      [4, 3, "combiner", "S"], [4, 4, "belt", "S"], [4, 5, "turn", "E"],
      [5, 5, "belt", "E"], [6, 5, "belt", "E"], [7, 5, "belt", "E"]
    ],
    tools: ["belt", "turn", "press", "combiner"],
    par: 16
  },
  {
    title: "Borrowed Time",
    customer: "Lost & Found",
    request: "Two watches, two lenses. We’ve lost track of time.",
    reply: "It was under the sofa, right by Tuesday.",
    hint: "Face the divider south. Its right branch will point west.",
    sources: [[7, 0, "glass", "S"], [7, 6, "brass", "N"]],
    goals: [[0, 3, "watch", 2], [2, 0, "lens", 2]],
    blocks: [[2, 2], [3, 2], [5, 1], [6, 1], [4, 4], [5, 4], [1, 4]],
    starter: [
      [7, 1, "press", "S"], [6, 2, "belt", "W"], [4, 1, "turn", "W"],
      [3, 1, "belt", "W"], [7, 4, "belt", "N"], [6, 3, "belt", "W"],
      [5, 3, "belt", "W"], [2, 3, "belt", "W"]
    ],
    solution: [
      [7, 1, "press", "S"], [7, 2, "divider", "S"],
      [6, 2, "belt", "W"], [5, 2, "belt", "W"], [4, 2, "turn", "N"],
      [4, 1, "turn", "W"], [3, 1, "belt", "W"], [2, 1, "turn", "N"],
      [7, 5, "press", "N"], [7, 4, "belt", "N"],
      [7, 3, "combiner", "W"], [6, 3, "belt", "W"], [5, 3, "belt", "W"],
      [4, 3, "belt", "W"], [3, 3, "belt", "W"], [2, 3, "belt", "W"], [1, 3, "belt", "W"]
    ],
    tools: ["belt", "turn", "press", "combiner", "divider"],
    par: 17
  },
  {
    title: "Dry Dock",
    customer: "Desert Marina",
    request: "Three fish that won’t mind a little sand.",
    reply: "They’re swimming under the dunes!",
    hint: "Dye both parts. A ribbon and a moon make a fish.",
    sources: [[0, 1, "copper", "S"], [8, 1, "glass", "S"]],
    goals: [[4, 0, "fish", 3]],
    blocks: [[1, 2], [7, 2], [3, 1], [5, 1], [1, 4], [2, 4], [3, 4], [5, 4], [6, 4], [7, 4]],
    starter: [
      [0, 2, "belt", "S"], [0, 3, "press", "S"], [2, 5, "belt", "E"],
      [4, 4, "belt", "N"], [4, 1, "belt", "N"], [6, 5, "belt", "W"],
      [8, 4, "belt", "S"], [8, 5, "dye", "W"]
    ],
    solution: [
      [0, 2, "belt", "S"], [0, 3, "press", "S"], [0, 4, "belt", "S"],
      [0, 5, "dye", "E"], [1, 5, "belt", "E"], [2, 5, "belt", "E"], [3, 5, "belt", "E"],
      [8, 2, "belt", "S"], [8, 3, "press", "S"], [8, 4, "belt", "S"],
      [8, 5, "dye", "W"], [7, 5, "belt", "W"], [6, 5, "belt", "W"], [5, 5, "belt", "W"],
      [4, 5, "combiner", "N"], [4, 4, "belt", "N"], [4, 3, "belt", "N"],
      [4, 2, "belt", "N"], [4, 1, "belt", "N"]
    ],
    tools: ["belt", "turn", "press", "dye", "combiner"],
    par: 19
  },
  {
    title: "Tail Order",
    customer: "Theatre Royal",
    request: "Two foxes and two ribbons. Curtain up in ten!",
    reply: "The tails got a standing ovation.",
    hint: "Split the ribbons. Send half west and half up to the suns.",
    sources: [[8, 5, "copper", "W"], [0, 1, "brass", "E"]],
    goals: [[8, 3, "fox", 2], [0, 5, "ribbon", 2]],
    blocks: [[2, 2], [3, 2], [4, 2], [4, 4], [6, 4], [7, 4], [6, 1]],
    starter: [
      [7, 5, "press", "W"], [4, 5, "belt", "W"], [2, 5, "belt", "W"],
      [5, 4, "belt", "N"], [1, 1, "belt", "E"], [4, 1, "dye", "E"], [7, 3, "belt", "E"]
    ],
    solution: [
      [7, 5, "press", "W"], [6, 5, "dye", "W"], [5, 5, "divider", "W"],
      [4, 5, "belt", "W"], [3, 5, "belt", "W"], [2, 5, "belt", "W"], [1, 5, "belt", "W"],
      [5, 4, "belt", "N"],
      [1, 1, "belt", "E"], [2, 1, "press", "E"], [3, 1, "belt", "E"],
      [4, 1, "dye", "E"], [5, 1, "turn", "S"], [5, 2, "belt", "S"],
      [5, 3, "combiner", "E"], [6, 3, "belt", "E"], [7, 3, "belt", "E"]
    ],
    tools: ["belt", "turn", "press", "dye", "combiner", "divider"],
    par: 17
  },
  {
    title: "Renting Space",
    customer: "Flat 3B",
    request: "Two suns, two moons and two orreries for our flat.",
    reply: "The landlord just put the rent in orbit.",
    hint: "Split both dyed lines. Join the side branches in the middle.",
    sources: [[0, 1, "brass", "E"], [8, 5, "glass", "W"]],
    goals: [[8, 1, "sun", 2], [0, 5, "moon", 2], [8, 3, "orrery", 2]],
    blocks: [[2, 2], [4, 2], [5, 2], [2, 4], [4, 4], [5, 4], [7, 4]],
    starter: [
      [1, 1, "press", "E"], [3, 2, "belt", "S"], [5, 1, "belt", "E"], [6, 1, "belt", "E"],
      [4, 3, "belt", "E"], [7, 3, "belt", "E"], [3, 4, "belt", "N"],
      [5, 5, "belt", "W"], [6, 5, "dye", "W"], [1, 5, "belt", "W"]
    ],
    solution: [
      [1, 1, "press", "E"], [2, 1, "dye", "E"], [3, 1, "divider", "E"],
      [4, 1, "belt", "E"], [5, 1, "belt", "E"], [6, 1, "belt", "E"], [7, 1, "belt", "E"],
      [3, 2, "belt", "S"],
      [7, 5, "press", "W"], [6, 5, "dye", "W"], [5, 5, "belt", "W"], [4, 5, "belt", "W"],
      [3, 5, "divider", "W"], [2, 5, "belt", "W"], [1, 5, "belt", "W"], [3, 4, "belt", "N"],
      [3, 3, "combiner", "E"], [4, 3, "belt", "E"], [5, 3, "belt", "E"],
      [6, 3, "belt", "E"], [7, 3, "belt", "E"]
    ],
    tools: ["belt", "turn", "press", "dye", "combiner", "divider"],
    par: 21
  },
  {
    title: "Night Shift",
    customer: "Night Bakery",
    request: "Two owls to watch that loaf. It’s started to snore.",
    reply: "They left a note. “It’s dreaming of flying.”",
    hint: "Make a bird first. Then combine the bird with a moon.",
    sources: [[0, 0, "brass", "S"], [0, 6, "copper", "N"], [8, 0, "glass", "S"]],
    goals: [[8, 6, "owl", 2]],
    blocks: [
      [1, 2], [1, 3], [1, 4], [3, 1], [3, 2], [3, 4],
      [3, 5], [6, 2], [6, 3], [6, 4], [7, 4], [8, 4]
    ],
    starter: [
      [1, 1, "belt", "E"], [2, 4, "belt", "N"], [0, 5, "press", "E"], [3, 3, "belt", "E"],
      [5, 2, "belt", "S"], [8, 1, "press", "W"], [5, 5, "turn", "E"], [7, 5, "belt", "E"]
    ],
    solution: [
      [0, 1, "press", "E"], [1, 1, "belt", "E"], [2, 1, "turn", "S"], [2, 2, "belt", "S"],
      [0, 5, "press", "E"], [1, 5, "belt", "E"], [2, 5, "turn", "N"], [2, 4, "belt", "N"],
      [2, 3, "combiner", "E"], [3, 3, "belt", "E"], [4, 3, "belt", "E"],
      [8, 1, "press", "W"], [7, 1, "belt", "W"], [6, 1, "belt", "W"],
      [5, 1, "dye", "S"], [5, 2, "belt", "S"],
      [5, 3, "combiner", "S"], [5, 4, "belt", "S"], [5, 5, "turn", "E"],
      [6, 5, "belt", "E"], [7, 5, "belt", "E"], [8, 5, "turn", "S"]
    ],
    tools: ["belt", "turn", "press", "dye", "combiner"],
    par: 22
  },
  {
    title: "Pond Concert",
    customer: "Lily Pad Stage",
    request: "Two bugs and two fish for tonight’s quartet.",
    reply: "The bugs play bass. The bass play drums.",
    hint: "Split the springs and lenses first. Only the fish need dye.",
    sources: [[0, 3, "copper", "E"], [8, 3, "glass", "W"]],
    goals: [[4, 0, "bug", 2], [4, 6, "fish", 2]],
    blocks: [[4, 2], [4, 3], [4, 4], [2, 2], [6, 4], [1, 1], [7, 5]],
    starter: [
      [3, 2, "belt", "N"], [2, 5, "dye", "E"], [7, 3, "press", "W"],
      [5, 4, "belt", "S"], [6, 1, "turn", "W"]
    ],
    solution: [
      [1, 3, "press", "E"], [2, 3, "divider", "E"],
      [3, 3, "turn", "N"], [3, 2, "belt", "N"], [3, 1, "turn", "E"],
      [2, 4, "belt", "S"], [2, 5, "dye", "E"], [3, 5, "belt", "E"],
      [7, 3, "press", "W"], [6, 3, "divider", "W"],
      [5, 3, "turn", "S"], [5, 4, "belt", "S"], [5, 5, "dye", "W"],
      [6, 2, "belt", "N"], [6, 1, "turn", "W"], [5, 1, "belt", "W"],
      [4, 1, "combiner", "N"], [4, 5, "combiner", "S"]
    ],
    tools: ["belt", "turn", "press", "dye", "combiner", "divider"],
    par: 18
  },
  {
    title: "Fox Express",
    customer: "Minute Railway",
    request: "Two trains. One to be late, one to apologise.",
    reply: "Both arrived on time. Nobody knew what to do.",
    hint: "Split the gears. Dye one for the fox and keep one for the watch.",
    sources: [[0, 1, "copper", "E"], [0, 3, "brass", "E"], [0, 6, "glass", "E"]],
    goals: [[8, 3, "train", 2]],
    blocks: [[0, 2], [1, 2], [2, 2], [4, 2], [4, 4], [3, 4], [5, 3], [7, 1], [7, 5]],
    starter: [
      [2, 1, "dye", "E"], [4, 1, "belt", "E"], [6, 2, "belt", "S"], [1, 3, "press", "E"],
      [2, 4, "belt", "S"], [2, 6, "belt", "E"], [5, 5, "belt", "E"], [7, 3, "belt", "E"]
    ],
    solution: [
      [1, 3, "press", "E"], [2, 3, "divider", "E"], [3, 3, "turn", "N"], [3, 2, "dye", "N"],
      [1, 1, "press", "E"], [2, 1, "dye", "E"], [3, 1, "combiner", "E"],
      [4, 1, "belt", "E"], [5, 1, "belt", "E"], [6, 1, "turn", "S"], [6, 2, "belt", "S"],
      [2, 4, "belt", "S"], [2, 5, "turn", "E"],
      [1, 6, "belt", "E"], [2, 6, "belt", "E"], [3, 6, "press", "N"],
      [3, 5, "combiner", "E"], [4, 5, "belt", "E"], [5, 5, "belt", "E"],
      [6, 5, "turn", "N"], [6, 4, "belt", "N"],
      [6, 3, "combiner", "E"], [7, 3, "belt", "E"]
    ],
    tools: ["belt", "turn", "press", "dye", "combiner", "divider"],
    par: 23
  },
  {
    title: "Missing Moon",
    customer: "Roof Observatory",
    request: "Two foxes and two owls. Someone’s stolen a moon!",
    reply: "They followed a trail of crumbs to the bakery.",
    hint: "Split both metals after pressing. Dye the pair on the left.",
    sources: [[4, 0, "brass", "S"], [3, 6, "copper", "N"], [8, 0, "glass", "S"]],
    goals: [[0, 1, "fox", 2], [5, 6, "owl", 2]],
    blocks: [
      [0, 2], [2, 1], [3, 1], [5, 1], [5, 2], [6, 2],
      [2, 4], [2, 5], [4, 5], [6, 6], [8, 4]
    ],
    starter: [
      [1, 2, "belt", "N"], [2, 2, "turn", "S"], [4, 1, "press", "S"], [5, 3, "belt", "E"],
      [3, 5, "press", "N"], [5, 4, "belt", "E"], [7, 2, "belt", "S"], [7, 5, "turn", "W"]
    ],
    solution: [
      [4, 1, "press", "S"], [4, 2, "divider", "S"], [3, 2, "dye", "W"], [2, 2, "turn", "S"],
      [3, 5, "press", "N"], [3, 4, "divider", "N"], [3, 3, "dye", "W"],
      [2, 3, "combiner", "W"], [1, 3, "turn", "N"], [1, 2, "belt", "N"], [1, 1, "turn", "W"],
      [4, 3, "turn", "E"], [5, 3, "belt", "E"],
      [4, 4, "belt", "E"], [5, 4, "belt", "E"], [6, 4, "turn", "N"], [6, 3, "combiner", "E"],
      [8, 1, "press", "W"], [7, 1, "dye", "S"], [7, 2, "belt", "S"],
      [7, 3, "combiner", "S"], [7, 4, "belt", "S"], [7, 5, "turn", "W"],
      [6, 5, "belt", "W"], [5, 5, "turn", "S"]
    ],
    tools: ["belt", "turn", "press", "dye", "combiner", "divider"],
    par: 25
  },
  {
    title: "One Last Batch",
    customer: "Night Bakery",
    request: "One dragon to warm the oven. The loaf is shivering.",
    reply: "The loaf hatched. Both dragons are asleep in the flour.",
    hint: "Divide gears and moons. Bring an owl and an orrery together.",
    sources: [[0, 0, "copper", "E"], [0, 3, "brass", "E"], [3, 4, "glass", "E"]],
    goals: [[8, 3, "dragon", 1]],
    blocks: [
      [1, 1], [2, 1], [4, 0], [2, 2], [4, 2], [6, 2],
      [4, 3], [1, 4], [3, 5], [4, 5], [5, 5], [8, 5]
    ],
    starter: [
      [1, 0, "belt", "E"], [3, 0, "turn", "S"], [3, 2, "belt", "N"], [4, 1, "belt", "E"],
      [7, 1, "turn", "S"], [2, 5, "belt", "S"], [4, 4, "press", "E"], [6, 5, "belt", "S"],
      [4, 6, "belt", "E"], [7, 5, "belt", "N"]
    ],
    solution: [
      [1, 0, "belt", "E"], [2, 0, "press", "E"], [3, 0, "turn", "S"],
      [1, 3, "press", "E"], [2, 3, "divider", "E"], [3, 3, "turn", "N"], [3, 2, "belt", "N"],
      [3, 1, "combiner", "E"], [4, 1, "belt", "E"],
      [4, 4, "press", "E"], [5, 4, "dye", "N"], [5, 3, "divider", "N"], [5, 2, "belt", "N"],
      [5, 1, "combiner", "E"], [6, 1, "belt", "E"], [7, 1, "turn", "S"], [7, 2, "belt", "S"],
      [2, 4, "belt", "S"], [2, 5, "belt", "S"], [2, 6, "dye", "E"],
      [3, 6, "belt", "E"], [4, 6, "belt", "E"], [5, 6, "belt", "E"],
      [6, 3, "turn", "S"], [6, 4, "belt", "S"], [6, 5, "belt", "S"],
      [6, 6, "combiner", "E"], [7, 6, "turn", "N"], [7, 5, "belt", "N"], [7, 4, "belt", "N"],
      [7, 3, "combiner", "E"]
    ],
    tools: ["belt", "turn", "press", "dye", "combiner", "divider"],
    par: 31
  }
];

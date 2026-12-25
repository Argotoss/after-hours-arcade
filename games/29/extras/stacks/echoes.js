(() => {
  const echoes = {
    "atlas/moon": "You pass the little glass moon over the atlas. The sea draws up in a bead beneath it and Nell walks across the damp sand to her father’s kitchen.",
    "atlas/pear": "On the endpaper Nell has drawn a plan of a pear. Five bedrooms round a landing, a pip tucked up in each. The wasp has a key to the back door.",
    "atlas/boat": "To save the pilot a cold supper, you pinch a pleat in the strait. The ferry goes over it with a little bump and comes in an hour early.",
    "atlas/bell": "There’s a smooth patch on the map where the keeper rests his ear. He likes to hear the little inland bells get through noon before he lets the big one go.",
    "atlas/quill": "When the binder goes to tea, a crab edges out of the map and takes the quill in both claws. Very slowly, with several rests, it draws a rock pool round itself.",
    "atlas/starling": "The starlings have sung you a map you can follow with your eyes shut. Past the squeaky pump, over the loose board, in at the door with the cough.",
    "atlas/earth": "It takes two of you to button the atlas round the brass Earth. Nell lets it out a little each spring to make room for the peas.",

    "moon/pear": "Which slice of pear is really a piece of last night’s moon? Wait till teatime, when all the others have gone brown.",
    "moon/boat": "Moths came down to the moon in the bow and held their wings up to the breeze. For the last half mile the paper boat carried sixty pairs of sails.",
    "moon/bell": "A thread of moonlight hangs from the crack in the ferry bell. The keeper wets the end between his lips and darns a bright heel into his stocking.",
    "moon/quill": "You’ve just learnt how to get a penful of moon out of a pail of water when a sneeze costs you two good paragraphs.",
    "moon/starling": "The youngest starling does the clink of the moon falling out of the telescope so well that the observer has worn out both knees of his trousers looking for it.",
    "moon/earth": "On the first turn of the handle the moon knocks against the brass Earth. The clockmaker slips a felt washer under June and you can hardly hear the year go by.",

    "pear/boat": "The parcel leaked a little at the stern. All the way to the lighthouse a minnow kept its lips to the fold in the paper and had pear juice for tea.",
    "pear/bell": "Shaken gently, a ripe pear will ring. The gardener cuts one open for you and there, swinging by its little white string, is the polished brown clapper.",
    "pear/quill": "“Dear Dad,” begins the letter, in ordinary ink. For the rest Nell dipped her quill in pear juice. The news comes up a beautiful toasty brown over the fire.",
    "pear/starling": "It’s January. From the bare tree a starling gives you back the sound of biting into a September pear. Your tongue goes straight to the gap where that tooth used to be.",
    "pear/earth": "When the pear stood in for Earth, a week of April soaked into the clockmaker’s cuff. He wrings it out in February, when everybody’s had quite enough.",

    "boat/bell": "The pilot saves the very end of each peal in a matchbox for vessels made of paper. It’s quite enough to move a duck.",
    "boat/quill": "On its way under the bridge the paper boat is detained by a goose. She takes the quill mast gently in her bill and preens it from end to end.",
    "boat/starling": "A starling on the sill tries a few bars of water lapping against the steps. In its biscuit tin on top of the wardrobe the paper boat begins to rock.",
    "boat/earth": "The clockmaker fills the groove round the brass Earth with an eyedropper. “I could glue the boat on,” he says, “but I doubt the pilot would care for it.”",

    "bell/quill": "In the three quiet years the keeper struck the hours with the point of a quill. Hold the sheet up to the window and noon shines through in twelve little holes.",
    "bell/starling": "“Too good,” the keeper tells the young starling after its first double peal. They spend a happy wet afternoon getting the crack back into the second note.",
    "bell/earth": "Somebody on the underside of the brass Earth is hanging on to the other end of the bell rope. You give two small tugs. Two come back, and then a shy third.",

    "quill/starling": "A pen cut from a starling’s feather copies any hand it has seen. Nell uses it once, to write “Goodnight, Nell” in the big round letters she knows.",
    "quill/earth": "Your quill makes a fine straight equator on the turning globe until a fly walks up your sleeve. The clockmaker puts his nail on the wobble. “That’s where I live.”",

    "starling/earth": "Before they fly south, the starling with the white eyebrow shows the young ones the route on the brass Earth. He keeps one foot on the orchard the whole time.",
  };

  window.StackEcho = (a, b) => {
    if (typeof a !== "string" || typeof b !== "string") return "";
    return echoes[a + "/" + b] || echoes[b + "/" + a] || "";
  };
})();

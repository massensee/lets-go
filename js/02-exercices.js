/* ---------- exercices : A = départ, B = fin du mouvement ----------
 h hanche, s épaule, f pieds [proche, lointain], a mains, k/e genoux/coudes imposés ; t secondes par répétition ; hold = on tient */
const st = {
    h: [110, 112.8],
    s: [112, 62],
    f: [
      [108, 196],
      [116, 196],
    ],
    a: [
      [110, 116],
      [116, 116],
    ],
  },
  fr = { front: 1 };
const EX = {
  marche: {
    n: 'Marche sur place',
    c: 'Dos droit, balance les bras.',
    time: 1,
    t: 1.3,
    alt: 1,
    A: st,
    B: {
      h: [110, 113],
      s: [113, 61],
      f: [
        [132, 166],
        [112, 196],
      ],
      a: [
        [92, 108],
        [142, 92],
      ],
    },
  },
  squat: {
    n: 'Squats',
    c: 'Assieds-toi sur une chaise invisible, talons au sol.',
    f: 'Assieds-toi vraiment sur une chaise solide, puis relève-toi.',
    t: 3.2,
    A: st,
    B: {
      h: [84, 150],
      s: [110, 105],
      f: [
        [108, 196],
        [116, 196],
      ],
      a: [
        [160, 96],
        [164, 98],
      ],
    },
  },
  fente: {
    n: 'Fentes arrière',
    c: 'Un grand pas en arrière, puis change de jambe.',
    f: "Tiens le dossier d'une chaise solide, et fais un petit pas en arrière.",
    t: 3.4,
    alt: 1,
    A: st,
    B: {
      h: [110, 144],
      s: [112, 92],
      f: [
        [62, 191],
        [142, 196],
      ],
      a: [
        [128, 112],
        [134, 112],
      ],
    },
  },
  genoux: {
    n: 'Montées de genoux',
    c: 'Monte le genou à hauteur de hanche, sans sauter.',
    f: 'Une main sur un mur ou un dossier de chaise, et monte le genou moins haut.',
    t: 1.8,
    alt: 1,
    A: st,
    B: {
      h: [110, 113],
      s: [111, 61],
      f: [
        [142, 152],
        [112, 196],
      ],
      a: [
        [94, 104],
        [146, 78],
      ],
    },
  },
  pas: {
    n: "Pas de côté, bras en l'air",
    c: 'Écarte un pied, lève les bras, reviens.',
    f: "Garde les bras à hauteur d'épaules et fais de petits pas.",
    t: 2.2,
    alt: 1,
    ...fr,
    A: {
      h: [120, 116],
      s: [120, 64],
      f: [
        [112, 196],
        [128, 196],
      ],
      a: [
        [92, 114],
        [148, 114],
      ],
    },
    B: {
      h: [114, 119],
      s: [116, 67],
      f: [
        [78, 196],
        [132, 196],
      ],
      a: [
        [86, 26],
        [146, 26],
      ],
    },
  },
  pont: {
    n: 'Pont fessier',
    c: 'Pousse dans les talons et serre les fessiers en haut.',
    f: 'Monte moins haut, et pose les fesses entre chaque montée.',
    t: 3.2,
    A: {
      h: [122, 186],
      s: [70, 183],
      f: [
        [162, 196],
        [166, 196],
      ],
      a: [
        [122, 193],
        [124, 191],
      ],
    },
    B: {
      h: [119, 158],
      s: [72, 180],
      f: [
        [162, 196],
        [166, 196],
      ],
      a: [
        [124, 193],
        [126, 191],
      ],
    },
  },
  mur: {
    n: 'Pompes contre le mur',
    c: 'Corps bien droit, approche la poitrine du mur.',
    f: 'Rapproche tes pieds du mur.',
    t: 3,
    wall: 186,
    A: {
      h: [108, 117],
      s: [128, 69],
      f: [
        [90, 196],
        [96, 196],
      ],
      a: [
        [182, 72],
        [182, 68],
      ],
    },
    B: {
      h: [120, 120],
      s: [150, 78],
      f: [
        [90, 196],
        [96, 196],
      ],
      a: [
        [182, 74],
        [182, 70],
      ],
    },
  },
  pompe: {
    n: 'Pompes sur les genoux',
    c: "Genoux au sol, ventre serré, coudes vers l'arrière.",
    f: 'Fais-les debout, contre un mur.',
    t: 3.2,
    A: {
      h: [104, 170],
      s: [150, 146],
      k: [
        [70, 194],
        [74, 194],
      ],
      f: [
        [36, 180],
        [40, 180],
      ],
      a: [
        [156, 196],
        [160, 196],
      ],
    },
    B: {
      h: [108, 184],
      s: [158, 176],
      k: [
        [70, 194],
        [74, 194],
      ],
      f: [
        [36, 180],
        [40, 180],
      ],
      a: [
        [156, 196],
        [160, 196],
      ],
    },
  },
  planche: {
    n: 'Gainage',
    c: 'Corps bien aligné, ventre serré, et tu respires.',
    f: 'Pose les genoux au sol, dos toujours bien droit.',
    time: 1,
    hold: 1,
    t: 4,
    A: {
      h: [110, 168],
      s: [161, 158],
      f: [
        [30, 190],
        [34, 190],
      ],
      e: [
        [162, 192],
        [166, 192],
      ],
      a: [
        [190, 193],
        [194, 193],
      ],
    },
    B: {
      h: [110, 166],
      s: [161, 156],
      f: [
        [30, 190],
        [34, 190],
      ],
      e: [
        [162, 192],
        [166, 192],
      ],
      a: [
        [190, 193],
        [194, 193],
      ],
    },
  },
  chaise: {
    n: 'La chaise',
    c: 'Dos contre le mur, cuisses parallèles au sol.',
    f: 'Descends moins bas, les fesses plus hautes que les genoux.',
    time: 1,
    hold: 1,
    t: 4,
    wall: 74,
    A: {
      h: [92, 154],
      s: [92, 102],
      f: [
        [134, 196],
        [138, 196],
      ],
      a: [
        [126, 148],
        [130, 148],
      ],
    },
    B: {
      h: [92, 155],
      s: [92, 101],
      f: [
        [134, 196],
        [138, 196],
      ],
      a: [
        [126, 149],
        [130, 149],
      ],
    },
  },
  abdo: {
    n: 'Relevés de buste',
    c: 'Décolle les épaules, menton loin de la poitrine.',
    f: 'Monte à peine les épaules, les mains soutiennent la tête, sans tirer.',
    t: 3,
    A: {
      h: [122, 189],
      s: [70, 188],
      f: [
        [162, 196],
        [166, 196],
      ],
      a: [
        [108, 164],
        [110, 164],
      ],
    },
    B: {
      h: [122, 189],
      s: [80, 161],
      f: [
        [162, 196],
        [166, 196],
      ],
      a: [
        [134, 158],
        [136, 158],
      ],
    },
  },
  chien: {
    n: 'Équilibre à quatre pattes',
    c: 'À quatre pattes, tends un bras et la jambe opposée.',
    f: 'Tends seulement la jambe, les deux mains restent au sol.',
    t: 3.6,
    alt: 1,
    A: {
      h: [108, 152],
      s: [158, 150],
      k: [
        [106, 194],
        [110, 194],
      ],
      f: [
        [66, 195],
        [70, 195],
      ],
      a: [
        [158, 196],
        [162, 196],
      ],
    },
    B: {
      h: [108, 151],
      s: [158, 149],
      k: [
        [106, 194],
        [68, 147],
      ],
      f: [
        [66, 195],
        [27, 144],
      ],
      a: [
        [212, 138],
        [162, 196],
      ],
    },
  },
  curl: {
    n: 'Biceps',
    c: 'Coudes collés au corps, monte et redescends lentement.',
    f: 'Assieds-toi sur une chaise solide, sans poids si besoin.',
    t: 3,
    kg: 1,
    A: {
      ...st,
      a: [
        [116, 116],
        [122, 116],
      ],
    },
    B: {
      ...st,
      a: [
        [136, 74],
        [140, 76],
      ],
    },
  },
  epaule: {
    n: 'Développé épaules',
    c: 'Pousse au-dessus de la tête, sans cambrer.',
    f: 'Assieds-toi sur une chaise solide, avec moins de poids ou sans rien.',
    t: 3,
    kg: 1,
    ...fr,
    A: {
      h: [120, 116],
      s: [120, 64],
      f: [
        [108, 196],
        [132, 196],
      ],
      a: [
        [86, 56],
        [154, 56],
      ],
    },
    B: {
      h: [120, 116],
      s: [120, 64],
      f: [
        [108, 196],
        [132, 196],
      ],
      a: [
        [98, 20],
        [142, 20],
      ],
    },
  },
  tirage: {
    n: 'Tirage dos',
    c: 'Penche-toi, dos plat, tire les coudes vers le plafond.',
    f: 'Une main en appui sur une chaise solide, un bras à la fois.',
    t: 3,
    kg: 1,
    A: {
      h: [92, 122],
      s: [136, 94],
      f: [
        [108, 196],
        [114, 196],
      ],
      a: [
        [138, 148],
        [142, 148],
      ],
    },
    B: {
      h: [92, 122],
      s: [136, 94],
      f: [
        [108, 196],
        [114, 196],
      ],
      a: [
        [118, 122],
        [122, 122],
      ],
    },
  },
  etire: {
    n: 'Étirement et respiration',
    c: 'Grandis-toi, inspire en montant, souffle en descendant.',
    f: 'Assieds-toi sur une chaise solide si tu préfères.',
    time: 1,
    z: 1,
    t: 6,
    ...fr,
    A: {
      h: [120, 116],
      s: [120, 64],
      f: [
        [108, 196],
        [132, 196],
      ],
      a: [
        [90, 112],
        [150, 112],
      ],
    },
    B: {
      h: [120, 114],
      s: [120, 62],
      f: [
        [108, 196],
        [132, 196],
      ],
      a: [
        [108, 10],
        [132, 10],
      ],
    },
  },
  velo: {
    n: 'Vélo',
    c: "Sur le dos, un genou vient vers toi, l'autre jambe s'allonge.",
    f: 'Garde la tête posée au sol, et va lentement.',
    t: 2.2,
    alt: 1,
    A: {
      h: [122, 189],
      s: [78, 168],
      f: [
        [178, 158],
        [182, 158],
      ],
      a: [
        [60, 152],
        [62, 152],
      ],
    },
    B: {
      h: [122, 189],
      s: [80, 163],
      f: [
        [146, 154],
        [204, 176],
      ],
      a: [
        [64, 146],
        [66, 146],
      ],
    },
  },
  jambes: {
    n: 'Relevés de jambes',
    c: 'Dos plaqué au sol, monte et redescends lentement.',
    f: 'Plie les genoux, et une jambe à la fois.',
    t: 3.4,
    A: {
      h: [122, 189],
      s: [70, 188],
      f: [
        [204, 182],
        [206, 182],
      ],
      a: [
        [122, 195],
        [124, 194],
      ],
    },
    B: {
      h: [122, 189],
      s: [70, 188],
      f: [
        [136, 108],
        [138, 108],
      ],
      a: [
        [122, 195],
        [124, 194],
      ],
    },
  },
  grimpeur: {
    n: 'Le grimpeur',
    c: "En position de pompe, ramène un genou puis l'autre.",
    f: "Mains contre un mur, ramène un genou puis l'autre, lentement.",
    t: 1.4,
    alt: 1,
    A: {
      h: [106, 150],
      s: [156, 143],
      f: [
        [32, 184],
        [36, 184],
      ],
      a: [
        [158, 196],
        [162, 196],
      ],
    },
    B: {
      h: [107, 150],
      s: [157, 143],
      f: [
        [110, 180],
        [36, 184],
      ],
      a: [
        [158, 196],
        [162, 196],
      ],
    },
  },
  ciseaux: {
    n: 'Les ciseaux',
    c: 'Jambes tendues, elles montent et descendent en alternance.',
    f: 'Garde les jambes plus hautes, genoux un peu pliés.',
    t: 1.6,
    alt: 1,
    A: {
      h: [122, 189],
      s: [70, 188],
      f: [
        [202, 170],
        [203, 170],
      ],
      a: [
        [122, 195],
        [124, 194],
      ],
    },
    B: {
      h: [122, 189],
      s: [70, 188],
      f: [
        [190, 144],
        [205, 186],
      ],
      a: [
        [122, 195],
        [124, 194],
      ],
    },
  },
  /* étirements. z : retour au calme ; tenu : nombre de côtés, la position est gardée pendant toute la durée */
  cuisse: {
    n: 'Devant des cuisses',
    c: "Attrape ton pied derrière toi, genoux côte à côte. Un mur peut t'aider.",
    f: "Tiens-toi à un mur ou au dossier d'une chaise solide.",
    time: 1,
    z: 1,
    tenu: 2,
    t: 20,
    alt: 1,
    A: st,
    B: {
      h: [111, 113],
      s: [112, 61],
      f: [
        [84, 113],
        [113, 196],
      ],
      a: [
        [80, 113],
        [150, 86],
      ],
    },
  },
  ischio: {
    n: 'Arrière des jambes',
    c: 'Un talon devant, jambe tendue. Recule les fesses, dos plat.',
    f: "Assieds-toi au bord d'une chaise solide, une jambe tendue devant. Penche-toi un peu, dos droit.",
    time: 1,
    z: 1,
    tenu: 2,
    t: 20,
    alt: 1,
    A: st,
    B: {
      h: [87, 121],
      s: [126, 86],
      f: [
        [128, 194],
        [95, 196],
      ],
      a: [
        [114, 139],
        [113, 140],
      ],
    },
  },
  hanche: {
    n: 'Devant des hanches',
    c: 'Un genou au sol, un pied devant. Avance doucement le bassin.',
    f: 'Mets un coussin sous le genou, et une main sur une chaise solide.',
    time: 1,
    z: 1,
    tenu: 2,
    t: 20,
    alt: 1,
    A: {
      h: [96, 152],
      s: [97, 100],
      k: [
        [96, 194],
        [98, 194],
      ],
      f: [
        [56, 195],
        [58, 195],
      ],
      a: [
        [98, 154],
        [100, 154],
      ],
    },
    B: {
      h: [117, 160],
      s: [115, 108],
      k: [
        [96, 194],
        [146, 154],
      ],
      f: [
        [56, 195],
        [146, 192],
      ],
      a: [
        [113, 149],
        [137, 150],
      ],
    },
  },
  chat: {
    n: 'Dos rond, dos creux',
    c: 'À quatre pattes. Creuse le dos en inspirant, arrondis-le en soufflant.',
    f: 'Debout, les mains posées sur une table solide.',
    time: 1,
    z: 1,
    t: 6,
    A: {
      h: [108, 151],
      s: [159, 153],
      k: [
        [106, 194],
        [110, 194],
      ],
      f: [
        [66, 195],
        [70, 195],
      ],
      a: [
        [158, 196],
        [162, 196],
      ],
    },
    B: {
      h: [112, 150],
      s: [155, 146],
      k: [
        [106, 194],
        [110, 194],
      ],
      f: [
        [66, 195],
        [70, 195],
      ],
      a: [
        [158, 196],
        [162, 196],
      ],
    },
  },
  enfant: {
    n: "Posture de l'enfant",
    c: 'Fesses vers les talons, bras loin devant, front vers le sol.',
    f: 'Mets un coussin entre les fesses et les talons.',
    time: 1,
    z: 1,
    tenu: 1,
    t: 40,
    A: {
      h: [108, 152],
      s: [158, 152],
      k: [
        [106, 194],
        [110, 194],
      ],
      f: [
        [66, 195],
        [70, 195],
      ],
      a: [
        [166, 196],
        [170, 196],
      ],
    },
    B: {
      h: [72, 175],
      s: [122, 180],
      k: [
        [106, 194],
        [110, 194],
      ],
      f: [
        [66, 195],
        [70, 195],
      ],
      a: [
        [176, 196],
        [180, 196],
      ],
    },
  },
  poitrine: {
    n: 'Genoux vers la poitrine',
    c: 'Sur le dos, ramène les genoux vers toi, mains derrière les cuisses ou sur les jambes.',
    f: 'Un genou à la fois.',
    time: 1,
    z: 1,
    tenu: 1,
    t: 40,
    A: {
      h: [122, 189],
      s: [70, 188],
      f: [
        [162, 196],
        [166, 196],
      ],
      a: [
        [122, 195],
        [124, 194],
      ],
    },
    B: {
      h: [122, 189],
      s: [70, 188],
      f: [
        [134, 147],
        [136, 147],
      ],
      a: [
        [100, 159],
        [102, 159],
      ],
    },
  },
  /* haut du corps */
  boxe: {
    n: 'Boxe',
    c: "Poings devant le menton. Un bras puis l'autre, sans bloquer le coude.",
    f: 'Assieds-toi sur une chaise solide, avec des coups plus lents.',
    time: 1,
    t: 1,
    alt: 1,
    A: {
      h: [108, 116],
      s: [111, 65],
      f: [
        [94, 196],
        [126, 196],
      ],
      a: [
        [130, 62],
        [134, 62],
      ],
    },
    B: {
      h: [108, 116],
      s: [114, 66],
      f: [
        [94, 196],
        [126, 196],
      ],
      a: [
        [168, 65],
        [136, 61],
      ],
    },
  },
  cercles: {
    n: 'Cercles de bras',
    c: "Bras tendus sur les côtés, fais des cercles vers l'arrière.",
    f: 'Plie les coudes, le bout des doigts sur les épaules.',
    time: 1,
    t: 2.4,
    ...fr,
    A: {
      h: [120, 116],
      s: [120, 64],
      f: [
        [108, 196],
        [132, 196],
      ],
      a: [
        [54, 76],
        [186, 76],
      ],
    },
    B: {
      h: [120, 116],
      s: [120, 64],
      f: [
        [108, 196],
        [132, 196],
      ],
      a: [
        [54, 52],
        [186, 52],
      ],
    },
  },
  triceps: {
    n: 'Triceps',
    c: 'Penche-toi, coudes hauts et fixes. Tends les bras derrière toi.',
    f: 'Sans poids, ou un bras à la fois en appui sur une chaise solide.',
    t: 3,
    kg: 1,
    A: {
      h: [92, 122],
      s: [136, 94],
      f: [
        [108, 196],
        [114, 196],
      ],
      a: [
        [118, 137],
        [122, 137],
      ],
    },
    B: {
      h: [92, 122],
      s: [136, 94],
      f: [
        [108, 196],
        [114, 196],
      ],
      a: [
        [84, 114],
        [88, 114],
      ],
    },
  },
};
const PR = [
  {
    id: 'douceur',
    n: 'Réveil en douceur',
    d: 'Pour reprendre, sans matériel',
    fig: 'pas',
    v: [
      [
        1,
        30,
        [
          ['marche', 30],
          ['squat', 6],
          ['mur', 6],
          ['pas', 8],
          ['pont', 8],
        ],
      ],
      [
        1,
        20,
        [
          ['marche', 40],
          ['squat', 8],
          ['mur', 8],
          ['pas', 12],
          ['pont', 10],
        ],
      ],
      [
        2,
        20,
        [
          ['marche', 45],
          ['squat', 12],
          ['mur', 12],
          ['pas', 16],
          ['pont', 15],
        ],
      ],
    ],
  },
  {
    id: 'corps',
    n: 'Corps entier',
    d: 'De la tête aux pieds, sans matériel',
    fig: 'squat',
    v: [
      [
        2,
        40,
        [
          ['genoux', 12],
          ['squat', 8],
          ['mur', 8],
          ['pont', 10],
          ['planche', 10],
        ],
      ],
      [
        2,
        25,
        [
          ['genoux', 20],
          ['squat', 12],
          ['pompe', 8],
          ['fente', 10],
          ['planche', 20],
          ['pont', 12],
        ],
      ],
      [
        3,
        20,
        [
          ['genoux', 30],
          ['squat', 16],
          ['pompe', 12],
          ['fente', 16],
          ['grimpeur', 20],
          ['planche', 40],
        ],
      ],
    ],
  },
  {
    id: 'jambes',
    n: 'Jambes et fessiers',
    d: 'Sans matériel, un mur suffit',
    fig: 'fente',
    v: [
      [
        2,
        40,
        [
          ['squat', 8],
          ['pont', 10],
          ['fente', 6],
          ['chaise', 15],
        ],
      ],
      [
        2,
        25,
        [
          ['squat', 12],
          ['fente', 12],
          ['pont', 15],
          ['chaise', 25],
        ],
      ],
      [
        3,
        20,
        [
          ['squat', 20],
          ['fente', 20],
          ['pont', 20],
          ['genoux', 30],
          ['chaise', 45],
        ],
      ],
    ],
  },
  {
    id: 'abdos',
    n: 'Abdos',
    d: "Un tapis et c'est tout",
    fig: 'velo',
    v: [
      [
        2,
        30,
        [
          ['abdo', 8],
          ['chien', 8],
          ['planche', 15],
          ['ciseaux', 10],
        ],
      ],
      [
        3,
        25,
        [
          ['abdo', 12],
          ['velo', 16],
          ['jambes', 8],
          ['planche', 25],
          ['ciseaux', 20],
        ],
      ],
      [
        3,
        15,
        [
          ['velo', 30],
          ['jambes', 15],
          ['grimpeur', 30],
          ['abdo', 20],
          ['ciseaux', 30],
          ['planche', 45],
        ],
      ],
    ],
  },
  {
    id: 'ventre',
    n: 'Dos et gainage',
    d: 'Pour un dos solide, sur un tapis',
    fig: 'chien',
    v: [
      [
        2,
        30,
        [
          ['chien', 8],
          ['pont', 10],
          ['planche', 10],
        ],
      ],
      [
        3,
        20,
        [
          ['chien', 12],
          ['planche', 20],
          ['pont', 12],
        ],
      ],
      [
        3,
        15,
        [
          ['chien', 20],
          ['planche', 45],
          ['pont', 20],
          ['grimpeur', 20],
        ],
      ],
    ],
  },
  {
    id: 'halteres',
    n: 'Haut du corps',
    d: "Bras, épaules, dos. Haltères ou bouteilles d'eau",
    fig: 'curl',
    v: [
      [
        2,
        40,
        [
          ['epaule', 8],
          ['tirage', 8],
          ['curl', 8],
          ['triceps', 8],
          ['mur', 8],
          ['boxe', 20],
        ],
      ],
      [
        2,
        30,
        [
          ['epaule', 10],
          ['tirage', 12],
          ['curl', 12],
          ['triceps', 10],
          ['pompe', 8],
          ['boxe', 30],
        ],
      ],
      [
        3,
        25,
        [
          ['epaule', 12],
          ['tirage', 15],
          ['curl', 15],
          ['triceps', 12],
          ['pompe', 12],
          ['boxe', 40],
        ],
      ],
    ],
  },
  {
    id: 'souple',
    n: 'Étirements',
    d: 'Tout le corps en douceur, sur un tapis',
    fig: 'enfant',
    fix: 1,
    v: [30, 40, 60].map((s, i) => [
      1,
      12,
      [
        ['marche', 40],
        ...['ischio', 'cuisse', 'hanche', 'chat', 'enfant', 'poitrine'].map((k) => [
          k,
          i > 1 && EX[k].tenu !== 2 ? 40 : s,
        ]),
      ],
    ]),
  },
  {
    id: 'express',
    n: 'Séance express',
    d: 'Pas envie ? Juste ça, debout et sans tapis',
    fig: 'marche',
    fix: 1,
    v: [
      [
        1,
        20,
        [
          ['marche', 40],
          ['squat', 8],
          ['pas', 12],
          ['fente', 6],
          ['genoux', 12],
          ['etire', 30],
        ],
      ],
      [
        1,
        15,
        [
          ['marche', 45],
          ['squat', 12],
          ['pas', 16],
          ['fente', 10],
          ['genoux', 20],
          ['etire', 30],
        ],
      ],
      [
        1,
        12,
        [
          ['marche', 30],
          ['squat', 14],
          ['fente', 16],
          ['genoux', 30],
          ['pas', 16],
          ['etire', 30],
        ],
      ],
    ],
  },
];
const LV = ['Débutant', 'Intermédiaire', 'Expert'],
  TP = [
    ['Lent', 1.25],
    ['Normal', 1],
    ['Rapide', 0.82],
  ];
/* dosage : l'avis donné en fin de séance (S.dos, de -2 à 2) décale les quantités d'un cran.
 Jamais en salle : l'avis d'une personne ne change pas la séance des autres. */
const CR = {
    s: [10, 15, 20, 25, 30, 35, 40, 45, 55, 60],
    f: [5, 6, 7, 8, 10, 12, 14, 16, 20, 25, 30],
    alt: [6, 8, 10, 12, 14, 16, 20, 24, 30, 36, 40],
  },
  cle = (p) => p.id + S.level,
  cran = (id, n, k) => {
    if (!k) return n;
    const e = EX[id],
      l = e.time ? CR.s : e.alt ? CR.alt : CR.f;
    let i = l.length - 1;
    while (i > 0 && l[i] > n) i--;
    return l[cl(i + k, 0, l.length - 1)];
  };
const at = (p) => menager(at0(p)),
  at0 = (p) => {
    if (!p.v) return p;
    const [x, r, l] = p.v[S.level] || p.v[0],
      k = G || p.fix ? 0 : cl((S.dos[cle(p)] | 0) + (p.k | 0), -2, 2);
    return {
      id: p.id,
      n: p.n,
      fig: p.fig,
      fix: p.fix,
      x,
      r: r + (k < 0 ? -10 * k : 0),
      l: k ? l.map(([id, n]) => [id, cran(id, n, k)]) : l,
      lv: LV[S.level],
      cal: p.cal,
      pgm: p.pgm,
    };
  },
  amt = (id, n) => n;
/* échauffement et retour au calme : ajoutés d'office, sauf si la séance en a déjà un.
 Les étirements dépendent de ce qui vient de travailler. */
// debout d'abord, au sol ensuite
const OZ = ['etire', 'cuisse', 'ischio', 'hanche', 'chat', 'enfant', 'poitrine'],
  CAL = {
    douceur: [
      ['chat', 30],
      ['poitrine', 30],
    ],
    corps: [
      ['ischio', 40],
      ['chat', 30],
      ['enfant', 30],
    ],
    jambes: [
      ['cuisse', 40],
      ['ischio', 40],
      ['hanche', 40],
    ],
    abdos: [
      ['hanche', 40],
      ['chat', 30],
      ['enfant', 30],
    ],
    ventre: [
      ['chat', 30],
      ['enfant', 30],
      ['poitrine', 30],
    ],
    halteres: [
      ['etire', 30],
      ['chat', 40],
    ],
  },
  avant = (p) =>
    !S.doux || p.l[0]?.[0] === 'marche' ? [] : p.id === 'halteres' ? [['cercles', 30], ['boxe', 20]] : [['marche', 30], ['pas', 8]], // prettier-ignore
  apres = (p) =>
    !S.doux || EX[p.l[p.l.length - 1]?.[0]]?.z
      ? []
      : [...menL(CAL[p.cal || p.id] || CAL.corps, undefined, p.id)].sort((a, b) => OZ.indexOf(a[0]) - OZ.indexOf(b[0]));
// la suite complète : un repos, un exercice, un repos, un exercice…
function plan(p) {
  const o = [],
    add = ([id, n, kg], s, x, ph) => {
      // étirement : le temps d'écouter la consigne puis de s'installer avant le décompte
      const r = o.length ? s : p.pgm === undefined ? 12 : 17;
      o.push({ k: 'rest', s: EX[id].z ? Math.max(r, 18) : r, first: !o.length, id });
      o.push({ k: 'work', id, n: amt(id, n, p.own), kg: kg || 0, x, ...(ph && { ph }) });
    };
  avant(p).forEach((l) => add(l, 9, 0, 'ech'));
  for (let x = 0; x < p.x; x++) p.l.forEach((l, i) => add(l, !x && !i ? 12 : p.r, x));
  apres(p).forEach((l, i) => add(l, i ? 18 : 21, 0, 'calme'));
  return o;
}
const dur = (q) =>
  Math.max(
    1,
    Math.round(
      plan(at(q)).reduce(
        (a, z) => a + (z.k === 'rest' ? z.s : z.n * (EX[z.id].time ? 1 : EX[z.id].t * TP[S.tempo][1])),
        0,
      ) / 60,
    ),
  );

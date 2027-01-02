/* ---------- the town: six districts around the square, each a branch of the same skill tree. A building is a skill, its level is the skill's rank.
   All the light ever kept draws settlers, who are the points. Each of the three plans may use every settler ---------- */
const tg = k => GIFTS[k].d,
  ti = {
    one: 'M10 3h4v13h3l-5 5.500L7 16h3z',
    ring: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 3.500a5.500 5.500 0 1 1 0 11 5.500 5.500 0 0 1 0-11z',
    dia: 'M12 2l7 10-7 10-7-10z',
    bolt: 'M13 2 5 13h5.500L9 22l10-12h-6z',
    spark: 'M12 2l2.500 7.500L22 12l-7.500 2.500L12 22l-2.500-7.500L2 12l7.500-2.500z',
    wing: 'M2 6c5 0 8 2 10 6 2-4 5-6 10-6-1 6-4 10-8 11l-2 4-2-4C6 16 3 12 2 6z',
    foot: 'M7 3c2.500 0 4 2 4 5 0 2-1 3-1 5H5c0-2-1-3-1-5 0-3 1-5 3-5zM5 14.500h5V17a2.500 2.500 0 0 1-5 0zM17 6c2 0 3 2 3 5 0 2-1 3-1 5h-5c0-2-1-3-1-5 0-3 2-5 4-5zM14 17.500h5V20a2.500 2.500 0 0 1-5 0z',
    wall: 'M3 5h8v6H3zM13 5h8v6h-8zM3 13h4v6H3zM9 13h7v6H9zM18 13h3v6h-3z',
    up: 'M12 3l8 8h-5v4H9v-4H4zM9 17h6v4H9z',
    x: 'M5 3l7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7-7-7z',
    plate: 'M12 3l8 4v6c0 4-4 7-8 8-4-1-8-4-8-8V7z',
    crown: 'M3 7l5 4 4-7 4 7 5-4-2 12H5z',
    book: 'M4 4h7v16H4zM13 4h7v16h-7zM5.500 7h4v1.500h-4zM14.500 7h4v1.500h-4z',
    dots: 'M5 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM19 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    roll: 'M12 5a7 7 0 0 1 6.300 4H15v2.500h7V4.500h-2.500v2.700A9.500 9.500 0 1 0 21.500 13H19a7 7 0 1 1-7-8z',
    shirt: 'M8 4l4 2 4-2 5.500 4-2.500 4-2-1v10H7V11l-2 1-2.500-4z',
    paw: 'M12 11.500c3 0 5.500 3 5.500 5.500 0 2-1.500 3-3 3-1 0-1.500-.500-2.500-.500s-1.500.500-2.500.500c-1.500 0-3-1-3-3 0-2.500 2.500-5.500 5.500-5.500zM5 8a2 2.500 0 1 0 0 5 2 2.500 0 0 0 0-5zM9 3.500a2 2.700 0 1 0 0 5.400 2 2.700 0 0 0 0-5.400zM15 3.500a2 2.700 0 1 0 0 5.400 2 2.700 0 0 0 0-5.400zM19 8a2 2.500 0 1 0 0 5 2 2.500 0 0 0 0-5z',
    bag: 'M8 8V6a4 4 0 0 1 8 0v2h4v12H4V8zM10 8h4V6a2 2 0 0 0-4 0z',
    moon: 'M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z',
    peak: 'M12 3l10 18h-5L12 11 7 21H2z',
    four: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM15.200 13h2.600v2.700h2.700v2.600h-2.700V21h-2.600v-2.700h-2.700v-2.600h2.700z',
    wake: 'M4 6l8 5 8-5v4l-8 5-8-5zM4 13l8 5 8-5v3l-8 5-8-5z',
    aim: 'M11 2h2v4.100A6 6 0 0 1 17.900 11H22v2h-4.100A6 6 0 0 1 13 17.900V22h-2v-4.100A6 6 0 0 1 6.100 13H2v-2h4.100A6 6 0 0 1 11 6.100zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    two: 'M7 5l4.500 7L7 19l-4.500-7zM17 5l4.500 7-4.500 7-4.500-7z',
    sizes: 'M3 4h11v16H3zM16.500 13H21v7h-4.500z',
    hand: 'M10 3.500a2 2 0 0 1 4 0V10l5 1.500v4L17 22h-7l-5-7 1.500-1.500L10 15z',
    sign: 'M3 4h15l4 4.500-4 4.500h-5v8h-2v-8H3z',
    fan: 'M10.500 21h3V8h-3zM3 6l2.700-1.200L10 14l-2.700 1.200zM18.300 4.800 21 6l-4.300 9.200L14 14z',
  };
/* {a} grows by a each rank; {a/b/c} gives each rank its own value */
const BRANCH = [
  {
    name: 'Scribes’ Row',
    c: '#ffe08a',
    n: [
      ['r1', 'Scribes’ hall', 5, 'Every spell hits {4}% harder', tg('chisel')],
      ['clean', 'Inkmaker', 4, 'Clean runes add {7}% more power', ti.spark],
      ['quick', 'Water clock', 4, 'Time slows {6}% more while you draw', tg('slow')],
      ['easy', 'Sand yard', 3, 'A rune can be {5}% rougher and still count as clean', ti.ring],
      ['first', 'Dawn bell', 3, 'The first spell of each night hits {40}% harder', tg('opener')],
      ['warm', 'Glove maker', 3, 'Each clean rune adds {0.12} to what the wall mends at dawn', tg('rush')],
      ['hold', 'Quiet room', 3, 'Each second you hold a full chain adds {5}%, up to 4 seconds', ti.wake],
      ['flick', 'Quill shop', 3, 'Spells of one rune hit {25}% harder', ti.one],
      ['stay', 'Print shop', 3, 'After a cast, the last rune has a {9}% chance to stay', tg('linger')],
      ['calmH', 'Walled garden', 3, 'While no foe is close to the wall, spells hit {8}% harder', ti.moon],
      ['twice', 'Mirror tower', 3, 'A chain of only clean runes has a {12}% chance to cast twice', tg('echo')],
      ['wide', 'Signal tower', 3, 'Spells reach {6}% farther', ti.fan],
      ['deft', 'Messenger roost', 3, 'Spells cast within 2 seconds of the last hit {9}% harder', ti.bolt],
      [
        'callig',
        'The Scriptorium',
        3,
        'Only clean runes join the chain. Every spell hits {1.6/1.75/1.9} times as hard. No help to Sorrel or Yarrow, who have rules of their own',
        tg('chisel'),
      ],
      [
        'auto',
        'The Clockworks',
        3,
        'A full chain casts itself at the nearest foe, and hits {1.4/1.5/1.6} times as hard',
        ti.bolt,
      ],
    ],
  },
  {
    name: 'Kiln Street',
    c: '#ff9a80',
    n: [
      ['e1', 'Assay hall', 5, 'Matching a foe’s mark hurts it {5}% more', tg('weak')],
      ['burn', 'Charcoal yard', 4, 'Burns do {16}% more', tg('wick')],
      ['cold', 'Ice house', 4, 'Chilled and frozen foes take {6}% more from everything', tg('cold')],
      ['bolt', 'Coppersmith', 3, 'Lightning jumps to {1} more foes', ti.bolt],
      ['air', 'Falconry', 3, 'Flying foes take {9}% more damage', ti.wing],
      ['land', 'Trappers’ lodge', 3, 'Walking foes take {8}% more damage', ti.foot],
      ['kind', 'Herbalist', 3, 'What a body is weak to hurts it {12}% more', ti.up],
      ['pass', 'Tinder shed', 3, 'A burning foe that falls passes {25}% of its burn to the nearest', tg('spread')],
      ['froze', 'Frost cellar', 3, 'Freezes and stuns last {12}% longer', tg('cold')],
      ['dusk', 'Moon pool', 3, 'Foes under Moon take {6}% more on top, for {1} seconds longer', ti.moon],
      ['react', 'Glassworks', 3, 'Steam spreads {12}% farther and slows foes {12}% more', ti.dia],
      ['shock', 'Lightning tower', 3, 'Each hit from a Storm spell has a {6}% chance to stun for a second', ti.bolt],
      ['thru', 'Whetstone mill', 3, 'Bodies shrug off {18}% less', ti.x],
      [
        'voice',
        'The Great Kiln',
        3,
        'Spells of a single kind of rune hit {1.8/2/2.2} times as hard, and wear out half as fast. Mixed spells hit 40% softer',
        ti.crown,
      ],
      [
        'tongue',
        'Tower of Tongues',
        3,
        'Any spell matches any mark, for {75/85/95}% of the usual harm. Seals still need their runes',
        tg('key'),
      ],
    ],
  },
  {
    name: 'The College',
    c: '#cdb2fa',
    n: [
      ['c1', 'Lecture hall', 5, 'Spells of two or more runes hit {4}% harder', tg('linger')],
      ['vary', 'Quilt house', 4, 'Each different rune after the first adds {3}% more', tg('motley')],
      ['long', 'Reading room', 4, 'Spells of three or more runes hit {5}% harder', ti.dots],
      ['fade', 'Cool well', 3, 'A repeated spell wears out {15}% slower', ti.roll],
      ['pair', 'Twin cottages', 3, 'Spells of exactly two runes hit {10}% harder', ti.wake],
      ['dup', 'Echo court', 3, 'Spells with a repeated rune hit {8}% harder', tg('kindred')],
      ['open', 'Locksmith', 3, 'After you break a seal, your next spell hits {16}% harder', tg('key')],
      ['inside', 'Loose-leaf archive', 3, 'Chains with no page of their own hit {12}% harder', ti.book],
      ['lore', 'Bookbinder', 3, 'Every ten spells in your grimoire add {1}% damage', ti.book],
      ['new', 'Playhouse', 3, 'A spell you have not cast yet tonight hits {10}% harder', tg('harmony')],
      ['quad', 'Tower of names', 3, 'Spells of four or more runes hit {12}% harder', ti.four],
      ['third', 'Third bell', 3, 'Every third different spell in a row hits {22}% harder', ti.crown],
      [
        'left',
        'Scholars’ loft',
        3,
        'Spells of three or more runes have a {12}% chance to leave one behind',
        tg('linger'),
      ],
      [
        'breath',
        'The Long Hall',
        3,
        'Your chain holds one more rune from the start. Spells of one or two runes hit {30/20/10}% softer',
        ti.four,
      ],
      [
        'chorus',
        'Chapel of Voices',
        3,
        'Every spell of two or more also casts each different rune in it alone, at {60/75/90}% strength',
        ti.fan,
      ],
    ],
  },
  {
    name: 'Song Green',
    c: '#a5e8c2',
    n: [
      ['h1', 'Song hall', 5, 'Harmony builds {8}% faster', tg('harmony')],
      ['song', 'Fiddle maker', 4, 'Each whole step of harmony adds {1}% damage', ti.up],
      ['far', 'Lamplighter', 4, 'You keep {4}% more light', ti.spark],
      ['keep', 'Tuning house', 3, 'Damage to the wall breaks {14}% less harmony', ti.plate],
      ['start', 'Bandstand', 3, 'Vigils begin with {0.2} more harmony', tg('opener')],
      ['many', 'Choir school', 3, 'A spell that fells three foes adds {0.04} harmony', ti.dots],
      ['top', 'Belfry', 3, 'Harmony can climb {0.4} higher', ti.peak],
      ['sealL', 'Glazier', 3, 'Broken seals give {40}% more light', tg('burst')],
      ['lull', 'Lullaby house', 3, 'At harmony 3 or more, time slows {8}% more while you draw', tg('slow')],
      [
        'mendH',
        'Tea garden',
        3,
        'Every six different spells in a row add {2} to what the wall mends at dawn',
        tg('mending'),
      ],
      ['high', 'Horn tower', 3, 'At harmony 4 or more, every spell hits {11}% harder', ti.crown],
      ['bigL', 'Trophy tower', 3, 'Elders and bosses give {30}% more light', ti.crown],
      ['wayL', 'Road lantern', 3, 'Every way but the glade gives {8}% more light', ti.up],
      [
        'cresc',
        'The Grand Carillon',
        3,
        'Harmony builds twice as fast and can reach 9, and each step adds {6/8/10}% damage. Any damage to the wall breaks all of it',
        ti.peak,
      ],
      [
        'round',
        'The Carousel',
        3,
        'Five different spells in a row, and the fifth brings back the four before it at {30/38/46}% strength',
        ti.roll,
      ],
    ],
  },
  {
    name: 'Old Gate',
    c: '#a9d8f0',
    n: [
      ['f1', 'Masons’ hall', 5, 'The wall holds {6} more, and stands taller', tg('wick')],
      ['mendT', 'Mortar works', 4, 'The wall mends {10}% more at each dawn', tg('mending')],
      ['brace', 'Buttress yard', 4, 'Foes that reach the wall do {5}% less harm', ti.wall],
      ['wards', 'Shieldwright', 2, 'Wards at the start of every boss night: {1/2}', ti.plate],
      [
        'wind',
        'Muster yard',
        3,
        'Once a night, when the wall falls below 30%, every foe is stunned for {1.2} seconds',
        tg('rush'),
      ],
      ['walls', 'Rune mason', 3, 'Walls you conjure stand {1} seconds longer and hurt {20}% more', ti.wall],
      ['back', 'Bellows house', 3, 'When a foe reaches the wall, the rest are thrown back {35} paces', tg('echo')],
      ['dawn', 'Bakery', 3, 'The wall mends {4} more at each dawn', tg('opener')],
      ['coal', 'Master builder', 3, 'Each dawn also mends {7}% of what the wall has lost', tg('mending')],
      ['low', 'Night watch', 3, 'While the wall is below 40%, spells hit {13}% harder', tg('rush')],
      ['fullF', 'Lighthouse', 3, 'While the wall is whole, spells hit {8}% harder', tg('wick')],
      ['wardB', 'Ward bell', 3, 'When a ward breaks, every foe is stunned for {0.7} seconds', ti.spark],
      ['near', 'Moat tower', 3, 'Foes close to the wall move {10}% slower', ti.foot],
      [
        'ember',
        'The Last Lamp',
        3,
        'The wall holds only 1, but you carry three wards, and each comes back after {6/5/4} seconds. Spells hit {25/35/45}% harder',
        tg('save'),
      ],
      [
        'bonfire',
        'The Great Beacon',
        3,
        'The wall holds {40/50/60}% more, and a foe that reaches it sets every other alight. Harmony stops at 3',
        tg('spread'),
      ],
    ],
  },
  {
    name: 'The Market',
    c: '#e6c79a',
    n: [
      ['w1', 'Hunters’ hall', 5, 'Elders and bosses take {5}% more damage', ti.crown],
      ['roll', 'Dice house', 3, 'Redraws at the start of a vigil: {1} more', ti.roll],
      ['bare', 'Armorer', 4, 'A foe whose seal is broken takes {7}% more damage', ti.x],
      ['lucky', 'Curio shop', 3, 'Each night has a {14}% chance to offer a rare gift', ti.spark],
      ['raise', 'Rune school', 3, 'Each step you raise a rune counts {12}% more', ti.up],
      ['elderN', 'Old grove', 3, 'Elders come {15}% more often', tg('spread')],
      ['known', 'Tutor’s house', 1, 'Begin with one more rune', ti.four],
      ['etchM', 'Engraver', 3, 'Etched spells are {12}% stronger', tg('chisel')],
      ['burstS', 'Fireworks maker', 3, 'A broken seal hurts everything near it, at {70/85/100}% strength', tg('burst')],
      ['shop', 'Traveler’s inn', 3, 'Each night after the first adds {0.7}% damage', ti.foot],
      ['fourth', 'Banquet tower', 1, 'Four gifts to choose from', ti.bag],
      ['agape', 'Lockbreakers’ tower', 3, 'Seals on elders and bosses stay broken {0.8} seconds longer', tg('key')],
      ['cull', 'Scythe mill', 3, 'Foes below {5}% of their health fall at once. Elders and bosses do not', ti.x],
      [
        'tinker',
        'The Grand Bazaar',
        3,
        'Choose one more gift after every night. Everything hits {20/14/8}% softer',
        ti.bag,
      ],
      [
        'keyer',
        'The Vault',
        3,
        'Seals open with one rune missing, and pay {2/3/4} times the light. Many more foes wear them, but take {15/25/35}% more damage once theirs is broken',
        tg('key'),
      ],
    ],
  },
];
/* what the Storehouse can hold. A town's vigils begin with the one chosen: id, name, text, what it does, icon */
const KITS = [
  [
    'k0',
    'Ember store',
    'Begin with your keeper’s first rune raised twice',
    () => {
      const k = keeper().runes[0];
      G.lv[k] = (G.lv[k] || 0) + 2;
    },
    ti.up,
  ],
  [
    'k1',
    'Storm cellar',
    'Begin knowing Storm, or with it raised twice',
    () => {
      if (G.runes.includes('Z')) G.lv.Z = (G.lv.Z || 0) + 2;
      else {
        if (runesFull()) G.runes.pop();
        G.runes.push('Z');
      }
    },
    ti.bolt,
  ],
  [
    'k2',
    'Song library',
    'Begin with the pair and the triple you have cast most, etched',
    () => {
      for (const n of [2, 3]) {
        const s = SPELL_KEYS.filter(k => k.length === n && [...k].every(c => G.runes.includes(c))).sort(
          (a, b) => (save.book[b] || 0) - (save.book[a] || 0),
        )[0];
        if (s) G.etch[s] = 1;
      }
    },
    ti.book,
  ],
  [
    'k3',
    'Quarry',
    'Begin with Higher wall and Night masons',
    () => {
      G.gifts.wick = has('wick') + 1;
      G.gifts.mending = has('mending') + 1;
    },
    ti.plate,
  ],
  [
    'k4',
    'Cloak weaver',
    'Begin with two wards and Loud seals',
    () => {
      G.ward = Math.min(3, G.ward + 2);
      G.gifts.burst = has('burst') + 1;
    },
    ti.ring,
  ],
  [
    'k5',
    'Reliquary',
    'Begin with a random rare gift',
    () => {
      const g = pick(['key', 'save']);
      G.gifts[g] = 1;
    },
    ti.crown,
  ],
];
const kitOf = id => KITS.find(k => k[0] === id);
/* Buildings in the middle of a district that open a part of the customization menu: its tab there. needs: what has to have opened first, in OPENS.
   free: takes no settlers, but the district has to have grown first. Once it has been opened, it can be built in any plan */
const MENUS = {
  tailor: {
    name: 'Tailor',
    b: 5,
    tab: 'mage',
    d: ti.shirt,
    text: 'Robes, hats, scarves and lights for your mages, bought with ribbons',
    needs: 'asks',
    free: 1,
  },
  pets: {
    name: 'Pet house',
    b: 3,
    tab: 'pet',
    d: ti.paw,
    text: 'Small friends for your mages, and hats and bows for each friend, bought with ribbons',
    needs: 'asks',
    free: 1,
  },
  depot: {
    name: 'Storehouse',
    b: 4,
    tab: 'kit',
    d: ti.bag,
    text: 'Choose one thing that every vigil from this town begins with',
  },
};
/* a cross street runs between two neighboring districts, with one building where the ways meet.
   In the order of the districts, each between one and the next: id, name, street, levels, text, icon */
const CROSS = [
  ['aim', 'Surveyor', 'Plumb Lane', 3, 'A spell you tap right on a foe hits that foe {9}% harder', ti.aim],
  ['plain', 'Slate works', 'Slate Lane', 3, 'Foes that came with no mark and no seal take {14}% more damage', ti.ring],
  ['mate', 'Matchmaker', 'Couplet Lane', 3, 'Reactions between tags reach {15}% farther or last {15}% longer', ti.two],
  [
    'fits',
    'Weigh house',
    'Scale Lane',
    3,
    'Short spells hit quick foes {14}% harder, and large spells hit heavy foes {14}% harder',
    ti.sizes,
  ],
  ['taps', 'Flint works', 'Flint Lane', 3, 'A tap with no rune hits {40}% harder and gathers {12}% faster', ti.hand],
  [
    'touch',
    'Sign painter',
    'Easel Lane',
    3,
    'A foe you tap with no rune takes {22}% more from the next spell',
    ti.sign,
  ],
];
const NODE = {},
  TIERS = [1, 1, 2, 2, 6, 18, 3, 2],
  TWIN = { at: 120 };
const rankCost = (id, k) => {
  const n = NODE[id];
  return n.menu
    ? MENUS[id].free
      ? 0
      : TUNE.town.depot
    : id === 'known' || id === 'fourth'
      ? 4
      : n.tier === 4 && k > 1
        ? 5
        : TIERS[n.tier];
};
{
  const put = (a, d) => ({ x: Math.cos((a * Math.PI) / 180) * d * 1.42, y: Math.sin((a * Math.PI) / 180) * d * 1.42 }),
    join = (a, b) => {
      NODE[a].to.push(b);
      NODE[b].to.push(a);
    };
  /* angle from the branch's middle, distance out, tier */
  const spot = [
    [0, 54, 0],
    [-15, 96, 1],
    [15, 96, 1],
    [-20, 140, 2],
    [0, 140, 2],
    [20, 140, 2],
    [-21.5, 187, 3],
    [-7.2, 187, 3],
    [7.2, 187, 3],
    [21.5, 187, 3],
    [-14.5, 236, 6],
    [0, 236, 6],
    [14.5, 236, 6],
    [-8.5, 287, 4],
    [8.5, 287, 4],
  ];
  const nums = (t, m) =>
    [...t.matchAll(/\{([^}]+)\}/g)].map(q =>
      q[1].includes('/')
        ? q[1].split('/').map(Number)
        : /* two more than it has, for a keepsake that allows further levels */
          Array.from({ length: m > 1 ? m + 2 : m }, (_, i) => Math.round(+q[1] * (i + 1) * 100) / 100),
    );
  BRANCH.forEach((b, i) =>
    b.n.forEach(([id, name, max, text, d], k) => {
      const [a, q, t] = spot[k];
      NODE[id] = {
        id,
        name,
        max,
        text,
        vals: nums(text, max),
        d,
        b: i,
        tier: t,
        c: b.c,
        to: [],
        ...put(-90 + i * 60 + a, q),
      };
    }),
  );
  for (const id in MENUS) {
    const { name, b, text, tab, d } = MENUS[id];
    NODE[id] = {
      id,
      name,
      max: 1,
      text,
      vals: [],
      d,
      b,
      menu: tab,
      tier: 2,
      c: '#f5bfa8',
      to: [],
      ...put(-90 + b * 60, 97),
    };
  }
  CROSS.forEach(
    ([id, name, street, max, text, d], i) =>
      (NODE[id] = {
        id,
        name,
        street,
        max,
        text,
        vals: nums(text, max),
        d,
        b: i,
        tier: 7,
        c: '#dfe59a',
        to: [],
        ...put(-60 + i * 60, 168),
      }),
  );
  BRANCH.forEach((b, i) => {
    const n = b.n.map(q => q[0]);
    for (const [p, q] of [
      [0, 1],
      [0, 2],
      [1, 3],
      [1, 4],
      [2, 4],
      [2, 5],
      [3, 6],
      [3, 7],
      [4, 7],
      [4, 8],
      [5, 8],
      [5, 9],
      [6, 10],
      [7, 10],
      [7, 11],
      [8, 11],
      [8, 12],
      [9, 12],
      [10, 13],
      [11, 13],
      [11, 14],
      [12, 14],
    ])
      join(n[p], n[q]);
    const next = BRANCH[(i + 1) % 6].n;
    join(n[9], next[6][0]);
    for (const t of [n[5], n[9], next[3][0], next[6][0]]) join(CROSS[i][0], t);
  });
  for (const id in MENUS) join(id, BRANCH[MENUS[id].b].n[0][0]);
  NODE.twin = {
    id: 'twin',
    name: 'Great square',
    max: 1,
    text: 'Room for two landmarks at once, from different districts',
    vals: [],
    d: ti.crown,
    b: -1,
    tier: 5,
    c: '#ffe08a',
    to: [],
    x: 0,
    y: 0,
  };
}
/* the numbers of a node at its rank in this vigil; 0 when it is not learned */
let pk = {},
  pa = {} /* what keepsakes add to it */,
  pb = {}; /* and what they give when a building does its work: its kind and how much */
const pv = (id, i = 0) =>
    pk[id] ? NODE[id].vals[i][Math.min(pk[id], NODE[id].vals[i].length) - 1] * (1 + (pa[id] || 0)) : 0,
  pp = (id, i = 0) => pv(id, i) / 100;
/* ---------- keepsakes beside buildings. A plan keeps them in by, as {building: request}. One that stands by the square does nothing ---------- */
/* buildings whose work can be seen to happen: when, and how much each time is worth, as rare work is worth more */
const BELLS = {
  clean: ['each clean rune', 2],
  first: ['the first spell of a night', 60],
  open: ['a spell cast after you break a seal', 15],
  stay: ['each rune that stays', 20],
  twice: ['each spell that casts twice', 50],
  pass: ['each burn passed on', 15],
  shock: ['each stun from Storm', 15],
  new: ['each spell new to the night', 5],
  third: ['every third different spell', 14],
  left: ['each rune left behind', 40],
  sealL: ['each broken seal', 10],
  many: ['a spell that fells three', 30],
  mendH: ['six different spells in a row', 45],
  bigL: ['each elder or boss that falls', 60],
  dawn: ['each dawn', 60],
  wardB: ['each ward that breaks', 80],
  bare: ['each foe that falls with its seal broken', 10],
  cull: ['each foe cut down at once', 15],
  mate: ['each reaction that helps', 5],
  taps: ['each foe a tap fells', 5],
};
const joined = (at, id) => at === id || NODE[at].to.includes(id),
  gives = (what, give) => ({
    text: () => `${what} each time the building it stands by does its work`,
    fits: id => BELLS[id],
    here: (id, n) => `${give(+(n * BELLS[id][1]).toFixed(2))} for ${BELLS[id][0]}`,
  });
/* text: what it does. on: the buildings it makes stronger. fits: whether it can stand beside a building at all. here: what it would do there */
const AIDS = {
  one: { text: n => `Makes the building it stands by ${n}% stronger`, on: (at, id) => at === id },
  near: {
    text: n => `Makes the building it stands by, and each that a street joins to it, ${n}% stronger`,
    on: joined,
  },
  kind: {
    text: n => `Makes every building of the same kind in its district ${n}% stronger`,
    on: (at, id) => NODE[at].b === NODE[id].b && NODE[at].tier === NODE[id].tier,
  },
  raise: {
    text: n => `The building it stands by can have ${n > 1 ? n + ' more levels' : 'one more level'}`,
    fits: id => aidable(id) || id === 'bolt' || id === 'roll',
    here: (id, n) => `up to level ${NODE[id].max + n}`,
  },
  thrift: {
    text: n => `Each level of the building it stands by costs 1 settler less, up to ${n} in all`,
    fits: id => id !== 'twin' && !NODE[id].menu && rankCost(id, 1) > 1,
    here: (id, n) => `saves up to ${Math.min(n, NODE[id].max)}`,
  },
  light: gives('Gives a little light', n => `${n} light, times harmony,`),
  mend: gives('Adds to what the wall mends at dawn', n => `the wall mends ${n} more at dawn`),
  tune: gives('Builds harmony', n => `${n} harmony`),
};
/* landmarks and the buildings in MENUS grow no stronger, and neither do buildings that count in whole things, such as wards */
const WHOLE = ['wards', 'bolt', 'roll', 'known', 'fourth'],
  aidable = id => NODE[id].b >= 0 && !NODE[id].menu && !rim(id) && !WHOLE.includes(id),
  powerOfAid = (ask, k = askLevel(ask)) => {
    const p = ASKS[ask].aid,
      [a, b] = TUNE.aid[p],
      n = k ? a + b * (Math.min(k, TUNE.aid.top) - 1) : 0;
    return p === 'raise' || p === 'thrift' ? Math.floor(n) : n;
  },
  aidBy = ask => AIDS[ASKS[ask].aid],
  aided = (ask, at, m) =>
    aidBy(ask).on ? idsOf(m).filter(id => NODE[id] && aidable(id) && aidBy(ask).on(at, id)) : [],
  fitsAt = (ask, at, m) => (aidBy(ask).on ? aidable(at) && aided(ask, at, m).length > 0 : !!aidBy(ask).fits(at));
/* the power p of the keepsake beside a building, or 0 */
const beside = (p, id, { r, by } = build()) => (r[id] && by?.[id] && ASKS[by[id]].aid === p ? powerOfAid(by[id]) : 0);
function aids({ r, by } = build()) {
  const out = {};
  for (const at in by)
    if (r[at])
      for (const id of aided(by[at], at, r)) out[id] = Math.min(TUNE.aid.most, (out[id] || 0) + powerOfAid(by[at]));
  return out;
}
const bells = ({ r, by } = build()) =>
  Object.fromEntries(
    idsOf(by)
      .filter(id => r[id] && BELLS[id] && ['light', 'mend', 'tune'].includes(ASKS[by[id]].aid))
      .map(id => [id, [ASKS[by[id]].aid, powerOfAid(by[id]) * BELLS[id][1]]]),
  );
/* how many levels a building can have in a plan, and what its next one costs there */
const maxOf = (id, b = build()) => NODE[id].max + beside('raise', id, b),
  costNext = (id, b = build()) => {
    const k = (b.r[id] || 0) + 1;
    return rankCost(id, k) - (k <= beside('thrift', id, b) ? 1 : 0);
  },
  /* the settlers a plan takes, less those a keepsake saves */
  costOf = b => priceOf(b.r) - idsOf(b.by).reduce((n, id) => n + Math.min(b.r[id] || 0, beside('thrift', id, b)), 0);
/* a plan with one keepsake moved beside a building, or the one there taken back. One place each, one to a building, and none for a building that is gone.
   Levels that only a keepsake allowed go with it */
function moved(b, at, ask) {
  const by = Object.fromEntries(Object.entries(b.by).filter(([q, id]) => q !== at && id !== ask && b.r[q]));
  if (ask) by[at] = ask;
  const c = { ...b, by };
  c.r = Object.fromEntries(idsOf(b.r).map(id => [id, Math.min(b.r[id], maxOf(id, { r: b.r, by }))]));
  return c;
}
const rim = id => NODE[id].tier === 4,
  root = id => NODE[id].tier === 0;
/* the total light at which the nth point arrives */
const pointAt = n => Math.round(1200 * n + 95 * n * (n - 1) + 0.6 * n * (n - 1) * (n - 2)),
  points = t => {
    let n = 0;
    while (pointAt(n + 1) <= t) n++;
    return n;
  };
/* a build is a map of node to rank, what its storehouse holds, and the keepsakes beside buildings */
const build = () => save.builds[save.build] || save.builds[0],
  costAt = (id, k) => {
    let n = 0;
    for (let i = 1; i <= k; i++) n += rankCost(id, i);
    return n;
  },
  idsOf = m => Object.keys(m || {}),
  priceOf = m => idsOf(m).reduce((n, id) => n + (NODE[id] ? costAt(id, m[id]) : 0), 0);
/* how many levels a district has in a plan */
const grownIn = (i, m = build().r) =>
    idsOf(m).reduce((n, id) => n + (NODE[id]?.b === i && !NODE[id].menu ? m[id] : 0), 0),
  /* whether a part of the customization menu can be used: the Storehouse in a town that has one, the others for good once opened,
     or once anything they sell is owned */
  menuOpen = id =>
    MENUS[id].free
      ? !!save.seen[id] || PIECES.some(p => save.bought[p.id] && OUTFIT[p.slot].tab === MENUS[id].tab)
      : !!build().r[id],
  /* whether such a building could be put up now, settlers aside */
  menuDue = id =>
    !MENUS[id].free || menuOpen(id) || (opened(MENUS[id].needs) && grownIn(MENUS[id].b) >= TUNE.town.grown);
const purse = (b = build()) => points(save.total || 0) - costOf(b),
  twinOpen = () => points(save.total || 0) >= TWIN.at;
/* keep only what still hangs together from the center */
const rooted = m => {
  const ok = new Set(idsOf(m).filter(root)),
    q = [...ok];
  while (q.length)
    for (const t of NODE[q.pop()].to)
      if (m[t] && !ok.has(t)) {
        ok.add(t);
        if (!rim(t)) q.push(t);
      }
  if (m.twin) ok.add('twin');
  return Object.fromEntries(Object.entries(m).filter(([id]) => ok.has(id)));
};
/* the cheapest way to reach a node from what is already learned */
function pathTo(id, m = build().r) {
  if (id === 'twin') return [id];
  const best = {},
    from = {},
    open = new Set(),
    see = (n, c, f) => {
      if (best[n] === undefined || c < best[n]) {
        best[n] = c;
        from[n] = f;
        open.add(n);
      }
    };
  for (const n in NODE)
    if (n !== 'twin' && !m[n] && (root(n) || NODE[n].to.some(t => m[t] && !rim(t)))) see(n, rankCost(n, 1), null);
  while (open.size) {
    let n = null;
    for (const q of open) if (n === null || best[q] < best[n]) n = q;
    open.delete(n);
    if (n === id) break;
    if (rim(n)) continue;
    for (const t of NODE[n].to) if (!m[t]) see(t, best[n] + rankCost(t, 1), n);
  }
  const out = [];
  for (let n = id; n; n = from[n]) out.unshift(n);
  return out;
}
/* a landmark with its whole district, every building at its top level */
const fullTown = end =>
  Object.fromEntries(
    Object.values(NODE)
      .filter(n => n.id === end || (n.b === NODE[end].b && !n.menu && ![4, 7].includes(n.tier)))
      .map(n => [n.id, n.max]),
  );
const rimsOf = m => idsOf(m).filter(id => NODE[id] && rim(id));
const buildName = b => {
  const q = rimsOf(b.r).map(id => NODE[id].name);
  if (q.length) return q.map(s => s.replace(/^The /, '')).join(' + ');
  const l = idsOf(b.r);
  if (!l.length) return 'Empty field';
  const n = BRANCH.map((_, i) => l.reduce((t, id) => t + (NODE[id].b === i ? costAt(id, b.r[id]) : 0), 0));
  return BRANCH[n.indexOf(Math.max(...n))].name;
};
/* never more than the points allow: ranks come off from the last one learned */
const cleanBuilds = l =>
  [0, 1, 2].map(i => {
    const b = Array.isArray(l) ? l[i] : null,
      have = points(save.total || 0);
    /* a keepsake stands in one place. Its place is kept while the building is gone */
    const by = {};
    for (const [at, id] of Object.entries(b?.by || {}))
      if (
        idsOf(by).length < TUNE.aid.out &&
        NODE[at] &&
        Object.hasOwn(ASKS, id) &&
        !Object.values(by).includes(id) &&
        (aidBy(id).on ? aidable(at) : aidBy(id).fits(at))
      )
        by[at] = id;
    let m = {};
    if (b?.r)
      for (const [id, k] of Object.entries(b.r))
        if (NODE[id] && k > 0) m[id] = Math.min(maxOf(id, { r: b.r, by }), k | 0);
    /* a plan from when each of these stood in a storehouse of its own gets the one that holds them all */
    if (idsOf(b?.r).some(kitOf)) m[BRANCH[MENUS.depot.b].n[0][0]] ||= m.depot = 1;
    m = rooted(m);
    for (let g = 0; costOf({ r: m, by }) > have && g < 400; g++) {
      const l = idsOf(m),
        q = [...l].reverse().find(id => m[id] > 1) || l[l.length - 1];
      m[q] > 1 ? m[q]-- : delete m[q];
      m = rooted(m);
    }
    return { r: m, kit: m.depot && kitOf(b.kit) ? b.kit : null, by };
  });

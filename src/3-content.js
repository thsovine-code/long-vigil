/* ---------- spells: tune the game here ----------
   Order does not matter here: Ember + Frost is Frost + Ember. The spells in ORDERED are the exception. Any chain without a page of its own casts the spells inside it.
   Each spell gets q = {x, y, p, k}: where, how strong, and every rune in the chain. land:1 means it only touches foes that walk.
   Up to three runes, every spell has a place: a spot, a cone, a lane or a stretch of wall. Only the great spells of four and five take the whole field.
   Bursts and stones are strongest at the middle. half = how far a lane or a wall runs to each side */
const SPELLS = {
  /* one rune */
  E: ['Spark', 'A small burst that burns.', q => blast(q, q.x, q.y, 36, 10, { burn: 4 })],
  F: ['Rime', 'A small burst of cold. Slows.', q => blast(q, q.x, q.y, 38, 9, { chill: 0.8 })],
  S: ['Boulder', 'A heavy knock to one foe.', q => drop(q, q.x, q.y, 0.12, 22, 21, { kb: 26 })],
  G: ['Gust', 'A narrow cone of wind. Throws flyers back, walkers stand firm.', q => gust(q, 0.2, 330, 6, { kb: 120 })],
  Z: ['Bolt', 'Strikes, then jumps to two more.', q => arc(q, q.x, q.y, 10, 2, 95)],
  M: [
    'Dusk',
    'Draws foes in. For 7 seconds they take much more harm, and more each winter. Cast it first.',
    q => {
      pull(q.x, q.y, 100, 46);
      blast(q, q.x, q.y, 76, 6, { hush: 7, dark: 1 });
    },
  ],
  O: ['Ray', 'A beam from your lantern. Dazzles.', q => beam(q, 0, 10, 11, { daze: 6 })],
  /* two runes */
  EE: ['Blaze', 'A burst with a long burn.', q => blast(q, q.x, q.y, 58, 23, { burn: 14 })],
  EF: ['Steam', 'A scalding cloud that hangs and slows.', q => zone(q, 'steam', q.x, q.y, 58, 4, 7, { chill: 0.35 })],
  ES: [
    'Magma',
    'A pool that burns whatever walks through it. Flyers pass over.',
    q => zone(q, 'lava', q.x, q.y, 50, 6, 12, { burn: 4, land: 1 }),
  ],
  EG: ['Wildfire', 'A lane of fire sweeps up from the wall.', q => wave(q, 'fire', 17, { burn: 9, kb: 16 }, 58)],
  EZ: [
    'Flare',
    'A burst that throws lightning outward.',
    q => {
      blast(q, q.x, q.y, 40, 15, { burn: 3 });
      arc(q, q.x, q.y, 10, 4, 115);
    },
  ],
  EM: ['Witchfire', 'Six flames that find their own way.', q => darts(q, 6, 9, { burn: 3 })],
  EO: ['Sunfire', 'A beam that burns and dazzles.', q => beam(q, 0, 17, 21, { burn: 9, daze: 6 })],
  FF: ['Freeze', 'Stops what is near it cold.', q => blast(q, q.x, q.y, 62, 15, { stun: 2, chill: 1 })],
  FS: [
    'Glacier',
    'A stretch of ice holds back foes that walk, and leaves them easy to throw or pull. It ends in a burst of shards that reach flyers too.',
    q => wall(q, 'ice', q.y, 5, 6, { chill: 0.5, slick: TUNE.ice.slick }, 84),
  ],
  FG: ['Blizzard', 'A flurry that slows and stings.', q => zone(q, 'snow', q.x, q.y, 92, 5, 5, { chill: 0.4 })],
  FZ: [
    'Shatter',
    'Jumps to five. Chilled foes take double.',
    q => arc(q, q.x, q.y, 13, 5, 105, { crack: 2, chill: 0.5 }),
  ],
  FM: [
    'Stillness',
    'Foes near it slow to a third for 5 seconds.',
    q => {
      blast(q, q.x, q.y, 104, 14, { chill: 0.6, lag: 5 });
    },
  ],
  FO: [
    'Prism',
    'Light splits into five thin beams. Slows and dazzles.',
    q => {
      for (let i = -2; i <= 2; i++) beam(q, i * 0.13, 6, 13, { chill: 0.3, daze: 6 });
    },
  ],
  SS: ['Crag', 'A great stone falls.', q => drop(q, q.x, q.y, 0.35, 42, 48, { kb: 34, stun: 0.5 })],
  SG: [
    'Rockfall',
    'Seven stones rain around the spot.',
    q => {
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4,
          d = Math.sqrt(i) * 25;
        drop(q, q.x + Math.cos(a) * d, q.y + Math.sin(a) * d, 0.12 + i * 0.1, 25, 15);
      }
    },
  ],
  SZ: [
    'Quake',
    'Shakes the ground under foes that walk, and shakes their seals loose.',
    q => {
      shake = 0.8;
      blast(q, q.x, q.y, 108, 18, { stun: 0.9, land: 1, loosen: 1 });
    },
  ],
  SM: [
    'Tomb',
    'Crushes one foe. Takes a fifth of what is left.',
    q => {
      const f = closest(q.x, q.y, 70, null, q);
      if (f) {
        drop(q, f.x, f.y, 0.25, 26, 36, { share: 0.2, stun: 1, on: f });
      } else drop(q, q.x, q.y, 0.25, 26, 36);
    },
  ],
  SO: [
    'Ward',
    'A shell that takes one hit for you.',
    q => {
      ward(1);
      blast(q, q.x, q.y, 40, 13);
    },
  ],
  GG: [
    'Squall',
    'A cone of wind that throws flyers back. Walkers stand firm.',
    q => gust(q, 0.31, 470, 11, { kb: 140 }),
  ],
  GZ: ['Tempest', 'A cloud that keeps striking.', q => zone(q, 'cloud', q.x, q.y, 64, 4.5, 0, { bolt: 14 })],
  GM: [
    'Whirl',
    'A spinning wind that carries foes away.',
    q => zone(q, 'whirl', q.x, q.y, 62, 2.8, 8, { pull: 90, vy: -46, kb: 13 }),
  ],
  GO: [
    'Zephyr',
    'A short, wide breath of bright wind. Throws back and dazzles.',
    q => gust(q, 0.62, 230, 16, { kb: 150, daze: 8 }),
  ],
  ZZ: ['Thunder', 'Jumps to seven foes.', q => arc(q, q.x, q.y, 17, 7, 120, { stun: 0.25 })],
  ZM: [
    'Hex',
    'Links foes for 8 seconds. Harm to one spreads to all. Cast it first.',
    q => {
      blast(q, q.x, q.y, 100, 11, { hex: 8 });
    },
  ],
  ZO: [
    'Smite',
    'Light falls on the strongest foe near.',
    q => {
      const f = [...G.foes].filter(f => bared(f) && hyp(f.x - q.x, f.y - q.y) < 84).sort((a, b) => b.hp - a.hp)[0];
      smite(q, f?.x ?? q.x, f?.y ?? q.y, 60, f);
    },
  ],
  MM: ['Well', 'Pulls hard, and grinds what it holds.', q => zone(q, 'well', q.x, q.y, 72, 3, 9, { pull: 120 })],
  MO: [
    'Halo',
    'A ring of light opens around your lantern. Foes take more harm, and do less.',
    q => wave(q, 'halo', 24, { hush: 4, daze: 8 }, 1e3, 250),
  ],
  OO: ['Dawnlight', 'A burst of morning. Strikes hard and dazzles.', q => blast(q, q.x, q.y, 66, 33, { daze: 10 })],
  /* Metal: most of its spells are constructs, see WORKS */
  I: [
    'Caltrops',
    'Nails on the ground. They hurt the first three foes that walk over them.',
    q => zone(q, 'nails', q.x, q.y, 34, 10, 24, { land: 1, once: 3 }),
  ],
  II: [
    'Anvil',
    'A hammer falls. The next construct you build is made to last, and stands half as long again.',
    q => {
      blast(q, q.x, q.y, 48, 34, { stun: 0.3 });
      G.anvil = 1;
      thud(50);
    },
  ],
  EI: ['Brazier', 'A construct. Burns whatever passes close by.', q => construct(q, 'brazier')],
  FI: ['Cold Lantern', 'A construct. Chills and slows all that is near it.', q => construct(q, 'cold')],
  SI: [
    'Ballista',
    'A construct. Slow, heavy bolts at the largest foe in its long reach.',
    q => construct(q, 'ballista'),
  ],
  GI: [
    'Fan',
    'A construct. A steady wind up one lane all but stops flyers, and slows foes that walk.',
    q => construct(q, 'fan'),
  ],
  ZI: [
    'Pylon',
    'A construct. Weak by itself, but two that stand near join with a line of lightning.',
    q => construct(q, 'pylon'),
  ],
  MI: [
    'Lodestone',
    'A construct. Shots meant for the wall strike it instead, and each one wears it down. Motes near it are crushed.',
    q => construct(q, 'lodestone'),
  ],
  OI: [
    'Mirror',
    'A construct. Any beam of yours that passes through it splits toward two more foes.',
    q => construct(q, 'mirror'),
  ],
  PI: ['Trellis', 'A construct. The others that stand near it reach farther.', q => construct(q, 'trellis')],
  /* Plant: what it grows starts small and is at its best a few seconds later */
  P: [
    'Sprout',
    'Roots one foe that walks for a moment.',
    q => {
      const f = closest(q.x, q.y, 50, null, q);
      burst(q.x, q.y, 24, 0.5, 'P');
      if (f) hit(f, 7, q, { root: 1.8, land: 1 });
    },
  ],
  PP: [
    'Thicket',
    'Brambles that spread. Foes wade through them at a third of their pace. Flyers pass over.',
    q => zone(q, 'thicket', q.x, q.y, 88, 7, 3, { land: 1, lag: 0.6, grow: 2.5 }),
  ],
  EP: [
    'Tinder',
    'Dry brush that spreads. The next spell with Ember in it that lands there sets all of it alight, and hits flyers too.',
    q => zone(q, 'tinder', q.x, q.y, 84, 12, 0, { grow: 4 }),
  ],
  FP: [
    'Moss',
    'A soft, wet patch that spreads. Tags do not run out on foes that walk there.',
    q => zone(q, 'moss', q.x, q.y, 92, 9, 4, { land: 1, chill: 0.4, keeps: 1, grow: 2 }),
  ],
  SP: [
    'Deep Roots',
    'Holds one foe that walks, and a heavy one for twice as long.',
    q => {
      const near = G.foes.filter(f => bared(f) && !f.air && hyp(f.x - q.x, f.y - q.y) < 70 + f.r),
        f = near.find(f => FOES[f.type].build === 'heavy') || closest(q.x, q.y, 70, null, q);
      burst(f?.x ?? q.x, f?.y ?? q.y, 34, 0.6, 'PS');
      if (f) hit(f, 14, q, { root: FOES[f.type].build === 'heavy' ? 3 : 1.5, land: 1 });
    },
  ],
  GP: [
    'Pollen',
    'A cloud that drifts up the field. Foes that stay in it nod off for a moment, flyers too.',
    q => zone(q, 'pollen', q.x, q.y, 72, 7, 3, { vy: -12, doze: 1.5 }),
  ],
  ZP: [
    'Nettles',
    'They spread, and each foe that walks in is stung and stopped once.',
    q => zone(q, 'nettles', q.x, q.y, 88, 9, 16, { land: 1, once: 99, root: 0.9, grow: 3 }),
  ],
  MP: [
    'Nightshade',
    'Foes near it sleep for up to 4 seconds, until something strikes them.',
    q => blast(q, q.x, q.y, 84, 4, { sleep: 4 }),
  ],
  OP: [
    'Bloom',
    'A flower opens. The next spell you cast on it reaches farther, up to 40% once it is open wide. Then it is spent.',
    q => zone(q, 'bloom', q.x, q.y, 24, 14, 0),
  ],
  /* three runes */
  EEE: [
    'Inferno',
    'A great burst. Everything in it burns.',
    q => {
      blast(q, q.x, q.y, 94, 56, { burn: 30 });
      shake = 0.6;
    },
  ],
  EES: [
    'Volcano',
    'A pool for those that walk, and thrown fire for the rest.',
    q => {
      zone(q, 'lava', q.x, q.y, 46, 5, 13, { burn: 4, land: 1 });
      for (let i = 0; i < 10; i++) {
        const a = R() * TAU,
          d = 26 + R() * 66;
        drop(q, q.x + Math.cos(a) * d, q.y + Math.sin(a) * d * 0.8, 0.4 + i * 0.35, 31, 21, { burn: 4, fire: 1 });
      }
    },
  ],
  EEF: [
    'Geyser',
    'A column of steam throws foes far back.',
    q => {
      blast(q, q.x, q.y, 64, 46, { kb: 210, burn: 8, chill: 0.5 });
      zone(q, 'steam', q.x, q.y, 52, 3, 7);
    },
  ],
  EFF: [
    'Rimefire',
    'Cold flame. Freezes and burns at once.',
    q => blast(q, q.x, q.y, 78, 43, { burn: 22, stun: 1.8, chill: 1 }),
  ],
  EFS: [
    'Obsidian',
    'Glass bursts out in every direction.',
    q => {
      blast(q, q.x, q.y, 38, 26);
      shards(q, 16, 20, {}, 0.5);
    },
  ],
  ESS: [
    'Meteor',
    'Slow to land. Very little is left.',
    q => {
      drop(q, q.x, q.y, 0.9, 78, 102, { burn: 14, stun: 0.6, fire: 1, big: 1 });
    },
  ],
  FFS: [
    'Avalanche',
    'Snow rolls up a lane and buries all that walk.',
    q => wave(q, 'snow', 60, { chill: 1, kb: 80, stun: 0.8, land: 1 }, 88),
  ],
  FSS: [
    'Menhir',
    'Standing stones. Nothing walks past them for 20 seconds, and each other spell you cast near them echoes once.',
    q => wall(q, 'stone', q.y, 20, 10, { chill: 0.4 }, 108),
  ],
  FFF: [
    'Winter',
    'Deep cold, wide as a lake. All of it freezes.',
    q => {
      blast(q, q.x, q.y, 116, 30, { stun: 2.6, chill: 1 });
    },
  ],
  SSS: [
    'Mountain',
    'It lands on everything beneath it.',
    q => {
      drop(q, q.x, q.y, 0.6, 90, 88, { stun: 1.4, kb: 40, big: 1 });
    },
  ],
  EGZ: [
    'Firestorm',
    'A burning whirlwind that throws lightning.',
    q => zone(q, 'fire', q.x, q.y, 66, 5, 14, { pull: 50, bolt: 16, burn: 4 }),
  ],
  EGO: [
    'Phoenix',
    'It rises from the wall and burns its way up a lane.',
    q => wave(q, 'phoenix', 60, { burn: 22, daze: 6 }, 84),
  ],
  ESG: [
    'Ashfall',
    'A bank of hot ash that hangs and burns.',
    q => {
      zone(q, 'ash', q.x, q.y, 108, 6, 10, { burn: 3 });
    },
  ],
  FGZ: [
    'Thundersnow',
    'A blizzard with lightning in it.',
    q => zone(q, 'snow', q.x, q.y, 94, 6, 8, { chill: 0.5, bolt: 18 }),
  ],
  FMO: [
    'Aurora',
    'A curtain of light. Slows, harms and dazzles.',
    q => zone(q, 'aurora', q.x, q.y, 0, 7, 13, { chill: 0.45, h: 46, half: 112, daze: 6 }),
  ],
  FSM: [
    'Deep Ice',
    'Seals foes in ice. Takes a quarter of what is left.',
    q => blast(q, q.x, q.y, 92, 25, { share: 0.25, stun: 3, chill: 1 }),
  ],
  SZM: [
    'Rift',
    'The ground opens under all that walk, and swallows the weak. Each foe it takes keeps it open longer.',
    q => zone(q, 'rift', q.x, q.y, 82, 3.5, 18, { pull: 120, cull: 0.35, land: 1 }),
  ],
  SOO: [
    'Bastion',
    'Two wards, and a wall of light even flyers cannot cross.',
    q => {
      if (wall(q, 'light', q.y, 7, 12, { daze: 8 }, 112)) ward(2);
    },
  ],
  GGZ: [
    'Cyclone',
    'Moves up the field, pulling and striking.',
    q => zone(q, 'cloud', q.x, q.y, 74, 5, 9, { pull: 70, vy: -24, bolt: 21 }),
  ],
  GGG: [
    'Hurricane',
    'A great cone. Throws flyers to the far edge, and staggers those that walk.',
    q => gust(q, 0.44, 900, 30, { kb: 280, stun: 0.6 }),
  ],
  SSG: [
    'Canyon',
    'Splits the ground. Foes that walk stop at the edge, then leap over, and Delvers cannot pass. Cast a spell of one rune alone into it and it fills with that element.',
    q => canyon(q),
  ],
  ZZZ: [
    'Stormcall',
    'Twelve strikes on whatever stands near.',
    q => {
      for (let i = 0; i < 12; i++)
        G.later.push({
          t: 0.1 + i * 0.13,
          f: () => {
            const f = pick(G.foes.filter(f => bared(f) && hyp(f.x - q.x, f.y - q.y) < 128 * reach()));
            if (f) smite(q, f.x, f.y, 22, f, 1);
            else smite(q, q.x + (R() - 0.5) * 150, q.y + (R() - 0.5) * 150, 22, null, 1);
          },
        });
    },
  ],
  ZOO: [
    'Judgment',
    'Three pillars of light fall on the three strongest near.',
    q => {
      [...G.foes]
        .filter(f => bared(f) && hyp(f.x - q.x, f.y - q.y) < 150 * reach())
        .sort((a, b) => b.hp - a.hp)
        .slice(0, 3)
        .forEach((f, i) => G.later.push({ t: 0.1 + i * 0.18, f: () => smite(q, f.x, f.y, 88, f) }));
    },
  ],
  EMM: ['Balefire', 'Twelve flames that never miss.', q => darts(q, 12, 16, { burn: 6 })],
  EOO: ['Noon', 'A beam as wide as a cart road. Dazzles.', q => beam(q, 0, 34, 74, { burn: 14, daze: 8 })],
  EMO: [
    'Corona',
    'A ring of fire goes out, and comes back.',
    q => {
      ringWave(q, q.x, q.y, 28, { burn: 6 });
    },
  ],
  MMM: [
    'Abyss',
    'A deep dark that drags foes in from far around and grinds them.',
    q => {
      zone(q, 'well', q.x, q.y, 86, 3.5, 17, { pull: 150, far: 1.4, hush: 2 });
      stain(q);
    },
  ],
  OOO: [
    'Sunrise',
    'A great light where you point. Dazzles all it touches.',
    q => blast(q, q.x, q.y, 124, 56, { daze: 14 }),
  ],
  ZII: [
    'Dynamo',
    'Lightning runs to four foes, and everything you have built works twice as fast for 6 seconds.',
    q => {
      arc(q, q.x, q.y, 24, 3, 115);
      G.spun = TUNE.works.spun;
      for (const s of G.works) ring(s.x, s.y, 8, 40, 0.5, RUNES.Z.c, 'floor');
    },
  ],
  PPP: [
    'Old Forest',
    'Brambles spread from where you tap until they cover the field. Foes that walk wade at a third of their pace.',
    q => zone(q, 'thicket', q.x, q.y, 400, 10, 4, { land: 1, lag: 0.6, grow: 4 }),
  ],
  OOP: [
    'Harvest',
    'Fruit grows along the wall. Tap each one when it glows. The first harvest of a night mends the wall, and later ones shield it until dawn.',
    q => sow(q),
  ],
  SSP: [
    'Hedge',
    'A stretch of thorns holds back foes that walk. They wear it down, and it grows back while any of it stands.',
    q => wall(q, 'hedge', q.y, 24, 5, {}, 100),
  ],
  /* four runes */
  EFGS: [
    'Four Winds',
    'Fire, ice, stone and air, all at once.',
    q => {
      wave(q, 'fire', 34, { burn: 12 }, 140);
      G.later.push({ t: 0.5, f: () => wave(q, 'snow', 34, { chill: 1, kb: 50 }, 140) });
      shards(q, 12, 26);
      for (let i = 0; i < 6; i++) drop(q, q.x + (i - 2.5) * 46, q.y + (i % 2) * 50, 0.5 + i * 0.1, 40, 36);
    },
  ],
  EESS: [
    'Cataclysm',
    'Four meteors.',
    q => {
      for (let i = 0; i < 4; i++)
        drop(q, clamp(q.x + [0, -74, 74, 0][i], 30, W - 30), q.y + [0, -32, -32, -90][i], 0.7 + i * 0.35, 78, 82, {
          burn: 12,
          fire: 1,
          big: 1,
        });
    },
  ],
  EEFF: [
    'Equinox',
    'Half fire, half ice. Nothing between.',
    q => {
      blast(q, q.x, q.y, 136, 130, { burn: 34, stun: 2.2, chill: 1 });
      shake = 0.8;
    },
  ],
  FFMM: [
    'Long Night',
    'Every foe sleeps for 5 seconds.',
    q => {
      for (const f of [...G.foes]) hit(f, 36, q, { stun: 5, hush: 7, chill: 1 });
      wide(q.x, q.y, 'M', 1.4, DARK);
    },
  ],
  GGZZ: [
    'Worldstorm',
    'A storm over all of it.',
    q => {
      gust(q, 0.6, 900, 24, { kb: 150 });
      zone(q, 'cloud', W / 2, H * 0.4, W / TUNE.ground.tall, 7, 9, { bolt: 34 });
    },
  ],
  OOSS: [
    'Sanctuary',
    'Two wards, and a wall of light across the whole field for 9 seconds.',
    q => {
      if (wall(q, 'light', Math.min(q.y, G.y - 90), 9, 8, { daze: 10 })) ward(2);
    },
  ],
  EEOO: [
    'Sun Wyrm',
    'A dragon of light crosses the field.',
    q => wave(q, 'wyrm', 116, { burn: 44, stun: 0.5, daze: 8 }, 130),
  ],
  SSGG: [
    'Great Canyon',
    'Splits the ground from side to side. Nothing that walks gets round it, and it fills like a Canyon, but it closes sooner and what fills it is spread thinner.',
    q => canyon(q, 1),
  ],
  SOII: [
    'Iron Golem',
    'Iron stands up and walks for you. The golem goes to the largest foe it can hurt, and strikes it again and again.',
    q => golem(q),
  ],
  ZMMO: [
    'Unmaking',
    'Links every foe, then pulls the thread.',
    q => {
      for (const f of [...G.foes]) hit(f, 30, q, { hex: 8, hush: 8 });
      wide(q.x, q.y, 'M', 0.9);
      G.later.push({ t: 0.6, f: () => arc(q, q.x, q.y, 60, 12, 400) });
    },
  ],
  /* five runes */
  EFSGZ: [
    'Worldsong',
    'Everything you know, in one breath.',
    q => {
      shake = 1;
      for (const f of [...G.foes]) hit(f, 170, q, { burn: 50, chill: 1, stun: 2.5, kb: 120 });
      for (const [i, k] of [...'EFSGZ'].entries()) wide(q.x, q.y, k, 0.9 + i * 0.2);
    },
  ],
  FFFGM: [
    'Last Winter',
    'It covers the field, and it stays.',
    q => {
      for (const f of [...G.foes]) hit(f, 110, q, { stun: 5, chill: 1, hush: 8 });
      wide(q.x, q.y, 'F', 1.3);
      zone(q, 'snow', W / 2, H * 0.4, 0, 9, 18, { chill: 0.7, h: H });
    },
  ],
  SMMOO: [
    'Hourglass',
    'Time slows for a moment. All you have standing or in hand begins its time anew, and what weakens foes lasts longer.',
    q => turnBack(q),
  ],
  EEOOO: [
    'Daybreak',
    'The night ends early. Foes without a name are gone.',
    q => {
      shake = 0.8;
      for (const f of [...G.foes]) hit(f, f.boss || f.type === 'elder' ? 320 : 9999, q, {});
      wide(W / 2, G.y, 'O', 1.4, '#ffd98a');
    },
  ],
};
{
  for (const k of Object.keys(SPELLS)) {
    const n = keyOf(k);
    if (n !== k) {
      SPELLS[n] = SPELLS[k];
      delete SPELLS[k];
    }
  }
}
/* ---------- spells whose runes have to be drawn in this order ----------
   They take the whole chain, and the same runes in any other order cast what they do in SPELLS. A rune drawn on both sides of Moon is held in hand,
   and on both sides of Metal it stands as a turret and strikes by itself. Gale, Stone, Moon brings the air to the ground, and the other way round lifts the ground into the air.
   None of these keys may be in the order keyOf sorts by, since that is how the spells in SPELLS are written */
const THROWN = [
  ['E', 'Ember', 'Spark'],
  ['F', 'Frost', 'Rime'],
  ['S', 'Stone', 'Boulder'],
  ['G', 'Gale', 'Gust'],
  ['Z', 'Storm', 'Bolt'],
  ['O', 'Sun', 'Ray'],
  ['P', 'Plant', 'Sprout'],
  ['I', 'Metal', 'Caltrops'],
];
const ORDERED = {
  GSM: [
    'Millstone',
    'Drags flyers down. For a while they walk, so walls, pools and quakes reach them.',
    q => blast(q, q.x, q.y, 80, 34, { flip: 'land' }),
  ],
  MSG: [
    'Updraft',
    'Lifts foes that walk. For a while they drift slowly and count as flyers, then they fall hard.',
    q => blast(q, q.x, q.y, 80, 30, { flip: 'air' }),
  ],
  IEFZ: [
    'Three Watchers',
    'Three turrets rise. One throws Sparks, one Rimes and one Bolts, each at the nearest foe in its reach.',
    q => construct(q, 'turret', ['E', 'F', 'Z']),
  ],
  MZZM: [
    'Moongate',
    'A small gate opens. Tap again to choose where it leads. It carries off the first few foes to step in.',
    q => gate(q),
  ],
};
for (const [r, rune, spell] of THROWN) {
  ORDERED[r + 'M' + r] = [
    `${rune} hand`,
    `Casts ${spell}, and leaves ${rune} in your hand. Your next taps with no rune drawn cast ${spell} again.`,
    q => hold(q, r),
  ];
  if (r !== 'I')
    ORDERED[r + 'I' + r] = [
      `${rune} turret`,
      `A turret rises and casts ${spell} at the nearest foe in its reach, again and again. Three constructs can stand, and only one turret of each rune.`,
      q => construct(q, 'turret', [r]),
    ];
}
/* A fourth rune of another kind joins the one thrown, and both strike as one spell. Which of the two comes first makes no difference.
   TWINS: how each way of drawing such a chain is written in ORDERED. All those of one kind share a page in the grimoire.
   PAGES: the first of a kind, which the page is kept under. PAGE_TEXT: what it says, by the rune in the middle */
const TWINS = {},
  PAGES = {},
  PAGE_TEXT = {};
for (const [by, name, text, cast] of [
  [
    'M',
    'hand',
    'Casts the spells of two runes as one, and leaves both runes in your hand. Each tap throws them together, so it breaks a seal of both.',
    hold,
  ],
  [
    'I',
    'turret',
    'A turret rises and throws two runes together at the nearest foe in its reach, so it breaks a seal of both. It counts as one of your three constructs.',
    (q, runes) => construct(q, 'turret', [runes]),
  ],
]) {
  const l = THROWN.filter(([r]) => r !== by);
  let first = '';
  l.forEach(([a, one], i) => {
    for (const [b, two] of l.slice(i + 1)) {
      const k = a + by + a + b;
      first ||= k;
      TWINS[k] = TWINS[b + by + b + a] = k;
      ORDERED[k] = [`${one} and ${two} ${name}`, text, q => cast(q, a + b)];
      PAGES[k] = first;
    }
  });
  PAGE_TEXT[by] = [
    `Twin ${name}`,
    `${text} Any two of ${l.map(([, rune]) => rune).join(', ')} will do, not only these.`,
  ];
}
/* ---------- variations of spells of one or two runes, for the mage the player makes ----------
   In a vigil with its spell in G.slots, a variation is cast in its place, also inside a larger chain. What a rune in hand or a turret throws stays plain.
   Each keeps what its spell is for, and trades its shape, reach or time for another. So it suits the same foes, and keeps to the lists below:
   only spells in THROWS throw foes back, those in GUARDS are never echoed, and those in LANDS pass beneath flyers */
const VARIANTS = {
  E: [
    'Fire lance',
    'A thin line of fire from your lantern. Burns longer, strikes softer.',
    q => beam(q, 0, 7, 7, { burn: 7 }),
  ],
  F: [
    'Frost patch',
    'A small patch of cold that stays for 5 seconds.',
    q => zone(q, 'snow', q.x, q.y, 36, 5, 3, { chill: 0.5 }),
  ],
  S: [
    'Scree',
    'Three small stones side by side. Each strikes softer.',
    q => {
      for (let i = -1; i < 2; i++) drop(q, q.x + i * 42, q.y, 0.12, 20, 11);
    },
  ],
  G: [
    'Breath',
    'A wide, short breath of wind. Throws flyers back, walkers stand firm.',
    q => gust(q, 0.5, 230, 7, { kb: 110 }),
  ],
  Z: ['Needle', 'All of the bolt in one foe. It does not jump.', q => arc(q, q.x, q.y, 19, 0, 95, { stun: 0.3 })],
  M: [
    'Nightfall',
    'Darkens a wider place for 4 seconds, and draws nothing in.',
    q => blast(q, q.x, q.y, 112, 6, { hush: 4, dark: 1 }),
  ],
  O: [
    'Glint',
    'A flash where you tap, in place of a beam. Dazzles longer.',
    q => blast(q, q.x, q.y, 36, 13, { daze: 10 }),
  ],
  EE: [
    'Ember bed',
    'The fire stays for 5 seconds and burns what comes through. Less all at once.',
    q => zone(q, 'ash', q.x, q.y, 54, 5, 7, { burn: 6 }),
  ],
  EF: ['Scald', 'All the steam at once. Nothing is left hanging.', q => blast(q, q.x, q.y, 58, 31, { chill: 0.35 })],
  ES: [
    'Hot springs',
    'Three small pools side by side, with gaps between. Flyers pass over.',
    q => {
      for (let i = -1; i < 2; i++) zone(q, 'lava', q.x + i * 76, q.y, 28, 6, 12, { burn: 4, land: 1 });
    },
  ],
  EG: ['Firebreath', 'A cone of fire from your lantern. Short, and hot.', q => gust(q, 0.34, 270, 20, { burn: 11 })],
  EZ: [
    'Falling star',
    'One burning star, slow to land. No lightning.',
    q => drop(q, q.x, q.y, 0.75, 58, 32, { burn: 6, fire: 1 }),
  ],
  EM: ['Twin flames', 'Two great flames in place of six.', q => darts(q, 2, 27, { burn: 6 })],
  EO: [
    'Dawn fan',
    'Three thin beams in place of one.',
    q => {
      for (let i = -1; i < 2; i++) beam(q, i * 0.2, 8, 14, { burn: 6, daze: 6 });
    },
  ],
  FF: [
    'Ice coffin',
    'A small, hard frost. Holds for twice as long.',
    q => blast(q, q.x, q.y, 32, 20, { stun: 4, chill: 1 }),
  ],
  FS: [
    'Ice dam',
    'Half as wide, and stands twice as long. It too ends in shards.',
    q => wall(q, 'ice', q.y, 10, 6, { chill: 0.5, slick: TUNE.ice.slick }, 44),
  ],
  FG: ['Snowdrift', 'Blows the snow up a lane, once.', q => wave(q, 'snow', 24, { chill: 0.7 }, 62)],
  FZ: [
    'Ice pick',
    'Only two foes, and far harder. Chilled foes take double.',
    q => arc(q, q.x, q.y, 25, 1, 105, { crack: 2, chill: 0.5 }),
  ],
  FM: [
    'Long hush',
    'A smaller stillness that lasts for 9 seconds.',
    q => blast(q, q.x, q.y, 62, 14, { chill: 0.6, lag: 9 }),
  ],
  FO: ['Lens', 'All five beams as one. Slows and dazzles.', q => beam(q, 0, 13, 29, { chill: 0.5, daze: 6 })],
  SS: [
    'Twin crags',
    'Two stones side by side, each smaller than the one.',
    q => {
      for (const i of [-1, 1]) drop(q, q.x + i * 38, q.y, 0.35, 32, 32, { stun: 0.5 });
    },
  ],
  SG: [
    'Rockslide',
    'The seven stones fall one after another, up the field from where you tap.',
    q => {
      for (let i = 0; i < 7; i++) drop(q, q.x, q.y - i * 26, 0.12 + i * 0.12, 32, 20);
    },
  ],
  SZ: [
    'Aftershocks',
    'Three smaller shakes. Only the first loosens seals.',
    q => {
      for (let i = 0; i < 3; i++)
        G.later.push({
          t: 0.02 + i * 0.7,
          f: () => blast(q, q.x, q.y, 74, 7.5, { stun: 0.4, land: 1, loosen: !i }),
        });
    },
  ],
  SM: [
    'Cairn',
    'Falls on all that stand together, and takes no share of what is left.',
    q => drop(q, q.x, q.y, 0.25, 54, 31, { stun: 1 }),
  ],
  SO: [
    'Beacon',
    'The shell bursts as light where you tap. It guards nothing.',
    q => blast(q, q.x, q.y, 64, 30, { daze: 8 }),
  ],
  GG: [
    'Long wind',
    'A thin wind that reaches the far edge. Throws flyers back, walkers stand firm.',
    q => gust(q, 0.15, 900, 12, { kb: 170 }),
  ],
  GZ: [
    'Stormfront',
    'The cloud drifts up the field as it strikes.',
    q => zone(q, 'cloud', q.x, q.y, 64, 6, 0, { bolt: 14, vy: -20 }),
  ],
  GM: [
    'Eddy',
    'The wind stays where it is, and holds what it catches.',
    q => zone(q, 'whirl', q.x, q.y, 54, 4, 6, { pull: 90 }),
  ],
  GO: [
    'Bright gale',
    'A long, narrow breath. Throws back and dazzles.',
    q => gust(q, 0.24, 520, 17, { kb: 110, daze: 8 }),
  ],
  ZZ: [
    'Thunderclap',
    'Bursts where you tap, and holds a moment longer.',
    q => blast(q, q.x, q.y, 58, 20, { stun: 0.8 }),
  ],
  ZM: ['Binding', 'Links fewer foes, for 13 seconds. Cast it first.', q => blast(q, q.x, q.y, 62, 11, { hex: 13 })],
  ZO: [
    'Twin lights',
    'Light falls on the two strongest foes near, softer on each.',
    q => {
      const l = G.foes
        .filter(f => bared(f) && hyp(f.x - q.x, f.y - q.y) < 110)
        .sort((a, b) => b.hp - a.hp)
        .slice(0, 2);
      if (!l.length) smite(q, q.x, q.y, 38);
      for (const f of l) smite(q, f.x, f.y, 38, f);
    },
  ],
  MM: [
    'Undertow',
    'Draws from far wider, and grinds softer.',
    q => zone(q, 'well', q.x, q.y, 104, 3, 6, { pull: 100 }),
  ],
  MO: [
    'Eclipse',
    'Darkens where you tap, not around your lantern. Foes take more harm, and do less.',
    q => blast(q, q.x, q.y, 88, 24, { hush: 5, daze: 8 }),
  ],
  P: [
    'Creeper',
    'Roots two foes that walk, for a shorter moment.',
    q => {
      const f = closest(q.x, q.y, 50, null, q),
        g = f && closest(f.x, f.y, 90, new Set([f, ...G.foes.filter(g => g.air)]), q);
      burst(q.x, q.y, 24, 0.5, 'P');
      for (const h of [f, g]) if (h) hit(h, 4, q, { root: 0.9, land: 1 });
    },
  ],
  PP: [
    'Bramble lane',
    'The brambles do not spread. They stand full grown at once, and for less long.',
    q => zone(q, 'thicket', q.x, q.y, 72, 5, 3, { land: 1, lag: 0.6 }),
  ],
  GP: [
    'Still pollen',
    'The cloud stays where it is, and is smaller.',
    q => zone(q, 'pollen', q.x, q.y, 56, 9, 3, { doze: 1.5 }),
  ],
  MP: ['Poppy', 'Fewer foes, and a deeper sleep of up to 6 seconds.', q => blast(q, q.x, q.y, 50, 4, { sleep: 6 })],
  I: [
    'Spike',
    'One long nail. It hurts only the first foe that walks over it, and far more.',
    q => zone(q, 'nails', q.x, q.y, 24, 12, 44, { land: 1, once: 1 }),
  ],
  II: [
    'Hammer blow',
    'All the weight on one spot. Nothing you build lasts longer for it.',
    q => blast(q, q.x, q.y, 40, 44, { stun: 0.6 }),
  ],
  OO: [
    'Sunlit ground',
    'The light stays for 5 seconds. Less all at once.',
    q => zone(q, 'aurora', q.x, q.y, 0, 5, 9, { h: 36, half: 62, daze: 8 }),
  ],
};
for (const k of Object.keys(VARIANTS)) {
  const v = VARIANTS[k];
  delete VARIANTS[k];
  VARIANTS[keyOf(k)] = v;
}
/* a spell as it is cast in this vigil: itself, or its variation */
const spellOf = s => (G?.slots.includes(s) ? VARIANTS[s] : SPELLS[s]);
const SHARED_KEYS = Object.keys(SPELLS).sort((a, b) => a.length - b.length);
Object.assign(SPELLS, ORDERED);
/* the spell a chain makes, from its runes as they were drawn */
const spellKey = l => {
  const s = [...l].join(''),
    k = TWINS[s] || s;
  return ORDERED[k] ? k : keyOf(k);
};
/* The spell a key names, for saves from when turrets and the golem were Stone's: a rune that stood in the middle of a turret is Metal now */
const nowKey = k => {
    const n = SPELLS[k] ? k : { SEFZ: 'IEFZ', SSSO: keyOf('IISO') }[k] || k[0] + 'I' + k.slice(2);
    return SPELLS[n] ? n : k;
  },
  nowKeys = d => {
    const out = {};
    for (const k in d) out[nowKey(k)] = Math.max(out[nowKey(k)] || 0, d[k]);
    return out;
  };
/* spells whose point is to throw foes back, or carry them off */
const THROWS = new Set(
  ['G', 'GG', 'GM', 'GO', 'EEF', 'FFS', 'GGZ', 'GGG', 'EFGS', 'GGZZ', 'EFSGZ', 'GMG']
    .concat(Object.values(TWINS).filter(k => k[1] === 'M' && k.includes('G')))
    .map(k => spellKey(k)),
);
/* spells that raise a wall or a ward. Standing stones do not echo them, as that would put up a second one */
const GUARDS = new Set(['SO', 'FS', 'FSS', 'SSG', 'SSGG', 'SOO', 'OOSS', 'SSP'].map(k => keyOf(k)));
/* spells that leave something standing or in hand. Wren cannot lay them as snares, so they go off as they do for anyone */
const STAYS = new Set(
  [
    ...GUARDS,
    ...[...'EFSGZMOP'].map(r => keyOf('I' + r)),
    'II',
    'IEFZ',
    'MZZM',
    ...['IIZ', 'IISO', 'SMMOO', 'OOP'].map(k => keyOf(k)),
    ...Object.values(TWINS),
    ...THROWN.flatMap(([r]) => [r + 'M' + r, r + 'I' + r]),
  ].filter(k => k !== 'III'),
);
/* spells that pull foes in. These, and any spell with Stone in it that is not in BENEATH, bring up what tunnels */
const PULLS = new Set(['M', 'GM', 'MM', 'MMM', 'EGZ', 'GGZ', 'SZM'].map(k => keyOf(k)));
/* walls that are not mainly stone. What tunnels goes beneath them */
const BENEATH = new Set(['FS', 'SOO', 'OOSS'].map(k => keyOf(k)));
/* k: the whole chain. s: one spell out of it, or none to ask whether any of them digs */
const digs = (k, s) => (s ? !BENEATH.has(s) && (k.includes('S') || PULLS.has(s)) : resolve(k).some(p => digs(k, p)));
/* spells that only touch foes that walk. Flyers pass over them */
const LANDS = new Set('ES FS SZ FFS FSS SSG SSGG SZM I P PP FP SP ZP PPP SSP'.split(' ').map(k => keyOf(k)));
/* the spells with a page in the grimoire, and the page of any spell: where it is kept, and what it says */
const pageOf = k => PAGES[k] || k,
  pageText = k => (PAGES[k] ? PAGE_TEXT[k[1]] : SPELLS[k]);
const SPELL_KEYS = Object.keys(SPELLS)
  .filter(k => pageOf(k) === k)
  .sort((a, b) => a.length - b.length);
/* foes that come in rows, and with the quick ones, those too slight to vary in size */
const ROWS = new Set(['wisp', 'moth', 'root']);
const isSlight = t => ROWS.has(t) || FOES[t].build === 'quick';
/* whether a kind of foe belongs to a group: what it is made of, how it is built, or whether it flies.
   air: whether it flies at the moment, for a foe dragged down or lifted up */
const isOf = (t, g, air = FOES[t].air) =>
  !!g && (g === FOES[t].body || g === FOES[t].build || g === (air ? 'air' : 'land'));
/* what each spell is best and worst against: air, land, or what a foe is made of. A spell marked worst against air may not reach it at all.
   Daybreak has no line, since it ends the night for whatever it touches, and nor do spells whose harm comes from others or hardly matters */
const NICHE = {};
for (const [[up, down], l] of [
  [['air', 'land'], 'G Z EZ GG GZ GO EGO FGZ FMO SOO GGZ GGG GGZZ OOSS GSM GI'],
  [['air', 'armor'], 'FG GM EGZ GP'],
  [['air', 'wood'], 'ZZZ'],
  [['land', 'air'], 'S ES FS SS SZ SO EEF ESS FFS FSS SSG SSGG SSS SZM EESS MSG I P PP FP SP ZP PPP SSP'],
  [['land', 'spirit'], 'EES'],
  [['wood', 'armor'], 'E EE EO EEE EOO EP EI'],
  [['wood', 'air'], 'EG'],
  [['wood', 'spirit'], 'ESG'],
  [['armor', 'wood'], 'ZZ ZO ZOO ZI IIZ'],
  [['armor', 'spirit'], 'FZ SM II'],
  [['armor', 'air'], 'SG IISO SI'],
  [['beast', 'spirit'], 'F EF FF EFF FFF FSM FFMM EFGS EFSGZ FFFGM FI'],
  [['beast', 'armor'], 'EFS EEFF'],
  [['spirit', 'beast'], 'M EM ZM MM MO EMM EMO MMM ZMMO MI'],
  [['spirit', 'armor'], 'O FO OO OOO EEOO OI'],
  [['spirit', 'wood'], 'FM'],
])
  for (const k of l.split(' ')) NICHE[spellKey(k)] = { up, down };
/* a spell that throws one rune suits what that rune's own spell does */
for (const [r] of THROWN) NICHE[r + 'M' + r] = NICHE[r + 'I' + r] = NICHE[r];
/* how much of its harm a spell does to a kind of foe, on top of what its runes do */
const nicheOf = (s, t, air) => {
  const n = NICHE[s];
  return n ? (isOf(t, n.up, air) ? TUNE.niche.up : 1) * (isOf(t, n.down, air) ? TUNE.niche.down : 1) : 1;
};
/* how much of its harm a chain does to a kind of foe for being short or large */
const buildOf = (k, t) => (FOES[t].build ? TUNE.build[FOES[t].build][k.length > TUNE.build.short ? 1 : 0] : 1);
/* what the hour does to a spell of Sun alone or Moon alone, in words. Nothing for any other */
const hourText = k =>
  /^O+$/.test(k)
    ? 'Strong at dusk and dawn, weak at midnight'
    : /^M+$/.test(k)
      ? 'Strong at midnight, weak at dusk and dawn'
      : '';
/* how a chain without its own page comes apart: the largest spell inside it, then the rest */
const holds = (big, small) => {
  let b = big;
  for (const c of small) {
    const i = b.indexOf(c);
    if (i < 0) return null;
    b = b.slice(0, i) + b.slice(i + 1);
  }
  return b;
};
const splits = {};
function resolve(k) {
  if (!k) return [];
  if (SPELLS[k]) return [k];
  if (splits[k]) return splits[k];
  for (let n = k.length - 1; n > 0; n--)
    for (const s of SHARED_KEYS)
      if (s.length === n) {
        const rest = holds(k, s);
        if (rest !== null) return (splits[k] = [s, ...resolve(rest)]);
      }
  return [];
}
const nameOf = k =>
  resolve(k)
    .map(s => spellOf(s)[0])
    .join(' + ');

/* ---------- foes ----------
   from: the first night a foe can come. winter: the first winter it can come in, or for a boss, close. w: how common it is, and 0 for those that need a reason.
   with: who walks ahead of it, and how many. lone: it never comes in a group of its own kind. tip: what is said the first time one comes
   stand: how far down the field it stops to shoot, every so many seconds. sends: the foe it sends, or else shot: the harm its shot does to the wall
   shy: how many runes it wears that should not touch it, see shunned. A night brings only a few of these, by TUNE.shy. spill: those runes shake motes out of it. Without it, it shrugs them off
   bit: a small thing that another foe lets loose */
const FOES = {
  wisp: {
    name: 'Wisp',
    air: 1,
    body: 'spirit',
    hp: 16,
    r: 18,
    v: 29,
    leak: 6,
    light: 4,
    from: 1,
    w: 9,
    text: 'Drifts toward the town. They come in rows.',
  },
  root: {
    name: 'Rootling',
    body: 'wood',
    hp: 20,
    r: 19,
    v: 24,
    leak: 7,
    light: 5,
    from: 1,
    w: 8,
    text: 'A stump that learned to walk. They come in rows.',
  },
  moth: {
    name: 'Dust moth',
    build: 'quick',
    air: 1,
    body: 'beast',
    hp: 10,
    r: 17,
    v: 50,
    leak: 5,
    light: 5,
    from: 1,
    w: 4,
    text: 'Quick, and flutters side to side.',
  },
  husk: {
    name: 'Husk',
    build: 'heavy',
    body: 'armor',
    hp: 30,
    r: 23,
    v: 21,
    leak: 10,
    light: 9,
    from: 2,
    w: 5,
    seal: 2,
    text: 'Old armor, sealed. Break the seal to hurt it.',
  },
  puff: {
    name: 'Puffcap',
    body: 'wood',
    hp: 24,
    r: 21,
    v: 26,
    leak: 8,
    light: 6,
    from: 3,
    w: 4,
    text: 'Bursts into three spores, and those fly.',
  },
  hexer: {
    name: 'Hedge witch',
    hp: 28,
    r: 21,
    v: 24,
    leak: 9,
    light: 9,
    from: 4,
    w: 3,
    stand: 0.42,
    every: 3.6,
    sends: 'mote',
    text: 'Stops halfway and sends motes at you.',
  },
  owl: {
    name: 'Hollow owl',
    build: 'quick',
    air: 1,
    body: 'beast',
    hp: 24,
    r: 21,
    v: 26,
    leak: 9,
    light: 8,
    from: 4,
    w: 3,
    text: 'Glides in wide arcs, then dives.',
  },
  hound: {
    name: 'Hound',
    build: 'quick',
    body: 'beast',
    hp: 20,
    r: 20,
    v: 34,
    leak: 8,
    light: 7,
    from: 5,
    w: 4,
    text: 'Waits, then runs.',
  },
  wraith: {
    name: 'Wraith',
    build: 'quick',
    air: 1,
    body: 'spirit',
    hp: 26,
    r: 21,
    v: 30,
    leak: 8,
    light: 8,
    from: 6,
    w: 3.5,
    text: 'While it fades, only Sun can touch it.',
  },
  garg: {
    name: 'Gargoyle',
    build: 'heavy',
    air: 1,
    body: 'armor',
    hp: 46,
    r: 25,
    v: 21,
    leak: 12,
    light: 12,
    from: 7,
    w: 3,
    text: 'Stone that flies. Lightning finds it.',
  },
  thistle: {
    name: 'Thistledown',
    air: 1,
    body: 'wood',
    hp: 30,
    r: 20,
    v: 25,
    leak: 8,
    light: 9,
    from: 3,
    winter: 2,
    w: 3.5,
    tip: ['A Thistledown', 'A hit that does not fell it blows it aside'],
    text: 'A hit that does not fell it blows it aside. Fell it in one, or slow it or draw it in with Moon.',
  },
  door: {
    name: 'Doorkeeper',
    body: 'spirit',
    hp: 30,
    r: 22,
    v: 22,
    leak: 9,
    light: 10,
    from: 4,
    winter: 3,
    w: 3.5,
    tip: ['A Doorkeeper', 'Tap its head, above the door'],
    text: 'Hides behind a stolen door that stops most of a spell. Tap its head, or behind it, to get past.',
  },
  toad: {
    name: 'Drum toad',
    body: 'beast',
    hp: 34,
    r: 22,
    v: 20,
    leak: 9,
    light: 11,
    from: 5,
    winter: 4,
    w: 3,
    with: ['root', 2],
    tip: ['A Drum toad', 'Foes inside its ring march faster'],
    text: 'Foes inside its ring march faster. Fell it first, or freeze it to stop the drum.',
  },
  badger: {
    name: 'Boulder badger',
    body: 'beast',
    hp: 32,
    r: 22,
    v: 24,
    leak: 9,
    light: 11,
    from: 4,
    winter: 5,
    w: 3,
    lone: 1,
    stand: 0.36,
    every: 6,
    sends: 'boulder',
    tip: ['A Boulder badger', 'It stays back and rolls stones. A wall breaks them'],
    text: 'Stays far back and rolls boulders at the wall. Fell it, strike each boulder, or raise a wall to break them on.',
  },
  nightjar: {
    name: 'Nightjar',
    build: 'quick',
    air: 1,
    body: 'beast',
    hp: 26,
    r: 20,
    v: 30,
    leak: 8,
    light: 11,
    from: 4,
    winter: 7,
    w: 3,
    lone: 1,
    stand: 0.34,
    every: 6.5,
    shot: 6,
    tip: ['A Nightjar', 'Any hit while it takes aim spoils its shot'],
    text: 'Stays far back and spits fire at the wall. Nothing stops the shot, but any hit while it takes aim spoils it, even a tap.',
  },
  pot: {
    name: 'Soot pot',
    body: 'armor',
    hp: 68,
    r: 22,
    v: 21,
    leak: 11,
    light: 20,
    from: 3,
    winter: 6,
    w: 0,
    shy: 1,
    spill: 1,
    tip: ['A Soot pot', 'The crossed rune shakes motes out of it'],
    text: 'A spell that holds its crossed rune shakes motes out of it.',
  },
  snail: {
    name: 'Rune snail',
    body: 'beast',
    hp: 90,
    r: 24,
    v: 18,
    leak: 13,
    light: 24,
    from: 5,
    winter: 6,
    w: 0,
    shy: 2,
    tip: ['A Rune snail', 'Its shell shrugs off the crossed runes'],
    text: 'Its shell shrugs off any spell that holds a crossed rune.',
  },
  spore: { name: 'Spore', air: 1, body: 'wood', hp: 6, r: 9, v: 40, leak: 2, light: 1, w: 0, bit: 1 },
  boulder: {
    name: 'Boulder',
    hp: 8,
    r: 13,
    v: 50,
    leak: 7,
    light: 1,
    w: 0,
    bit: 1,
    text: 'Rolled by a Boulder badger. A spell breaks it, and so does any wall in its way.',
  },
  mote: {
    name: 'Mote',
    air: 1,
    hp: 3,
    r: 8,
    v: 66,
    leak: 3,
    light: 1,
    w: 0,
    bit: 1,
    text: 'Small, dark and quick. Any spell breaks one, and so does a tap with no rune.',
  },
  moonless: {
    name: 'Moonless',
    build: 'heavy',
    body: 'void',
    hp: 72,
    r: 24,
    v: 30,
    leak: 14,
    light: 10,
    w: 0,
    text: 'Woken by too much dark in one place. No Moon rune can hurt or hold it.',
  },
  sunless: {
    name: 'Sunless',
    many: 'Sunless',
    body: 'shade',
    bars: 'O',
    hp: 44,
    r: 23,
    v: 25,
    leak: 14,
    light: 14,
    w: 0,
    text: 'Drawn by leaning on one spell with Sun in it. No such spell can hurt or hold it, and it breaks wards and walls of light.',
  },
  mole: {
    name: 'Delver',
    body: 'soil',
    hp: 42,
    r: 21,
    v: 27,
    leak: 14,
    light: 16,
    w: 0,
    text: 'Tunnels, even beneath walls of ice and light. Stone brings it up, and so does a spell that pulls or a wall of stone.',
  },
  elder: {
    name: 'Grove elder',
    build: 'heavy',
    body: 'wood',
    hp: 150,
    r: 32,
    v: 13,
    leak: 26,
    light: 40,
    seal: 3,
    w: 0,
    text: 'Seals itself again. Fell one for an extra gift.',
  },
  stag: {
    name: 'Hollow Stag',
    body: 'beast',
    hp: 620,
    r: 42,
    v: 6,
    leak: 45,
    light: 160,
    w: 0,
    boss: 1,
    hint: 'Match its seals, then strike while it is open',
  },
  bell: {
    name: 'Drowned Bell',
    body: 'armor',
    hp: 700,
    r: 42,
    v: 6,
    leak: 45,
    light: 160,
    w: 0,
    boss: 1,
    hint: 'Its toll shakes loose a rune. Cast before it rings',
  },
  wyrm: {
    name: 'Moon-Eater',
    air: 1,
    body: 'beast',
    hp: 500,
    r: 27,
    v: 6,
    leak: 45,
    light: 160,
    w: 0,
    boss: 1,
    hint: 'Break every coil to reach the head',
  },
  coil: { name: 'Coil', air: 1, body: 'beast', hp: 70, r: 18, v: 0, leak: 0, light: 12, w: 0, boss: 2 },
  mask: {
    name: 'The Two Faces',
    air: 1,
    body: 'spirit',
    hp: 400,
    r: 33,
    v: 6,
    leak: 35,
    light: 90,
    w: 0,
    boss: 1,
    hint: 'Each wears its own seal. One spell can hold both',
  },
  thief: {
    name: 'Lantern Thief',
    body: 'spirit',
    hp: 640,
    r: 36,
    v: 6,
    leak: 45,
    light: 160,
    w: 0,
    boss: 1,
    winter: 4,
    hint: 'Strike the lit lantern. The dark ones let motes out',
  },
  lamp: { name: 'Stolen lantern', body: 'spirit', hp: 1, r: 17, v: 0, leak: 0, light: 0, w: 0, boss: 2 },
  weaver: {
    name: 'Knot Weaver',
    body: 'beast',
    hp: 780,
    r: 42,
    v: 6,
    leak: 45,
    light: 160,
    w: 0,
    boss: 1,
    winter: 6,
    hint: 'Draw its knot in one stroke, or break it twice with single runes. Be quick, and it stays open longer',
  },
};
/* what a foe is made of: one rune bites deeper, one barely bites. Flyers add their own: Gale and Storm bite, Stone and Plant do not */
const BODIES = {
  spirit: { name: 'Spirit', up: 'O', down: 'S' },
  wood: { name: 'Wood', up: 'E', down: 'Z' },
  armor: { name: 'Armor', up: 'Z', down: 'E' },
  beast: { name: 'Beast', up: 'F', down: 'M' },
  void: { name: 'Void', up: 'O', none: 'M' },
  soil: { name: 'Soil', up: 'S', down: 'Z' },
  shade: { name: 'Shade', up: 'M', none: 'O' },
};
const runeOn = (t, r, air = FOES[t].air) => {
  const d = FOES[t],
    b = BODIES[d.body] || {};
  if (b.none === r) return 0;
  const up = TUNE.bite * (1 + pp('kind')),
    dn = 1 - TUNE.dull * (1 - pp('thru'));
  return (
    (b.up === r ? up : b.down === r ? dn : 1) *
    (air ? (r === 'G' || r === 'Z' ? up : r === 'S' || r === 'P' ? dn : 1) : 1)
  );
};
/* a spell counts as the average of its runes, so a mix softens both the good and the bad */
const bodyMul = (t, k, air) => {
  let s = 0;
  for (const r of k) s += runeOn(t, r, air);
  return s / k.length;
};
/* whether a kind of foe is untouched by any spell that holds a certain rune */
const barred = (t, k) => !!FOES[t].bars && k.includes(FOES[t].bars);
/* how much of a spell a kind of foe slips past, from 0 to 1: by its body, by its build, by the spell's niche, by flying over, by fading, or by tunneling under.
   Only asked of spells cast too much, whose runes a shell is sure to wear */
const slips = (t, k) => {
  if ((t === 'mole' && !digs(k)) || barred(t, k)) return 1;
  if (FOES[t].shy) return FOES[t].spill ? 0 : 1 - TUNE.shy.keep;
  const parts = resolve(k),
    each = parts.reduce((n, s) => n + (FOES[t].air && LANDS.has(s) ? 0 : nicheOf(s, t)), 0) / parts.length,
    fade = t === 'wraith' && !k.includes('O') ? TUNE.wary.fade : 0;
  return clamp(1 - bodyMul(t, k) * buildOf(k, t) * each * (1 - fade), 0, 1);
};
/* marks keep to the night's runes. They never ask for one the body shrugs off while any known rune suits it, and lean toward one that bites */
const markFor = t => {
  if (FOES[t].shy) return ''; /* the runes it wears are those to keep away */
  const suits = known => known.filter(r => runeOn(t, r) >= 1),
    tonight = suits(nightRunes()),
    l = tonight.length ? tonight : suits(G.runes);
  if (!l.length) return pick(nightRunes());
  const best = l.filter(r => runeOn(t, r) > 1);
  return pick(best.length && R() < 0.45 ? best : l);
};

/* ---------- gifts between nights ---------- */
const GIFTS = {
  wick: {
    name: 'Higher wall',
    text: 'The wall holds 20 more, and mends 20 now',
    max: 4,
    d: 'M3 6h3v2.500h3V6h6v2.500h3V6h3v5H3zM3 12.500h5v3H3zM9.500 12.500h5v3h-5zM16 12.500h5v3h-5zM3 17h8v3.500H3zM12.500 17H21v3.500h-8.500z',
  },
  mending: {
    name: 'Night masons',
    text: 'Each night kept mends the wall 8 more',
    max: 3,
    d: 'M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z',
  },
  chisel: {
    name: 'Fine chisel',
    text: 'Clean runes add twice as much power',
    max: 2,
    d: 'M15 2l7 7-3 3-7-7zM11 7l6 6-9 8-5 1 1-5z',
  },
  echo: {
    name: 'Echoing stones',
    text: 'One cast in five happens twice',
    max: 3,
    d: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0-5a9 9 0 0 1 9 9h-2.500A6.500 6.500 0 0 0 12 5.500zM3 12h2.500A6.500 6.500 0 0 0 12 18.500V21a9 9 0 0 1-9-9z',
  },
  linger: {
    name: 'Clinging rune',
    text: 'One cast in three keeps a rune in the chain',
    max: 2,
    d: 'M7 8a4 4 0 0 0 0 8h4v-2.500H7.500a1.500 1.500 0 0 1 0-3H11V8zm6 0v2.500h3.500a1.500 1.500 0 0 1 0 3H13V16h4a4 4 0 0 0 0-8zM9 11h6v2H9z',
  },
  kindred: {
    name: 'Kindred runes',
    text: 'Spells with a repeated rune are 35% stronger',
    max: 3,
    d: 'M12 3l5 6-5 6-5-6zM12 11l5 6-5 6-5-6z',
  },
  motley: {
    name: 'Motley runes',
    text: 'Spells where every rune differs are 25% stronger',
    max: 3,
    d: 'M7 3l4 7H3zM17 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4 14h7v7H4zM17 13l5 4.500-5 4.500-5-4.500z',
  },
  weak: {
    name: 'Owl’s eye',
    text: 'Matching a foe’s rune hurts it 30% more',
    max: 3,
    d: 'M12 5C6 5 2 12 2 12s4 7 10 7 10-7 10-7-4-7-10-7zm0 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',
  },
  burst: {
    name: 'Loud seals',
    text: 'A broken seal bursts and hurts what is near',
    max: 3,
    d: 'M12 2l2.500 6.500L21 6l-4 6 4 6-6.500-2.500L12 22l-2.500-6.500L3 18l4-6-4-6 6.500 2.500z',
  },
  spread: {
    name: 'Dry grass',
    text: 'Burning foes set others alight when they fall',
    max: 2,
    d: 'M5 21c0-7-3-9-3-14 3 2 5 5 6 9 0-6 1-9 4-13 2 4 3 7 3 13 1-4 3-7 6-9 0 5-3 7-3 14z',
  },
  cold: {
    name: 'Deep cold',
    text: 'Chills and freezes last 40% longer',
    max: 2,
    d: 'M10.700 2h2.600v7.700l6.700-3.900 1.300 2.300-6.700 3.900 6.700 3.900-1.300 2.300-6.700-3.900V22h-2.600v-7.700L4 18.200l-1.300-2.300 6.700-3.900-6.700-3.900L4 5.800l6.700 3.900z',
  },
  opener: {
    name: 'First light',
    text: 'The first two spells each night are twice as strong',
    max: 2,
    d: 'M4 17a8 8 0 0 1 16 0zM11 3h2v4h-2zM3.500 7l1.700-1.200 2.500 3L6 10zM20.500 7l-1.700-1.200-2.500 3L18 10zM2 19h20v2H2z',
  },
  slow: {
    name: 'Slow hands',
    text: 'Time slows more, and for longer, while you draw',
    max: 2,
    d: 'M6 2h12v4l-4.500 6 4.500 6v4H6v-4l4.500-6L6 6z',
  },
  harmony: {
    name: 'Clear song',
    text: 'Harmony builds 40% faster',
    max: 2,
    d: 'M9 4l11-2v13a3.500 3 0 1 1-2.500-2.900V6.500L11.500 7.700V17A3.500 3 0 1 1 9 14.100z',
  },
  rush: {
    name: 'Backs to the wall',
    text: 'While the wall is below 40%, spells are 40% stronger',
    max: 2,
    d: 'M12 21C5 15 3 12 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 12 19 15 12 21z',
  },
  key: {
    name: 'Skeleton key',
    text: 'Seals of three or more open with one rune missing',
    max: 1,
    rare: 1,
    d: 'M8 6a5 5 0 1 0 4.700 6.700H16V16h3v-3.300h2V10h-8.300A5 5 0 0 0 8 6zm0 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  },
  save: {
    name: 'Inner wall',
    text: 'Once, when the wall would fall, it holds at 1 and you gain three wards',
    max: 1,
    rare: 1,
    d: 'M9 21h6v2H9zM8 18h8v2H8zM12 1c1 4 6 6 6 11a6 6 0 0 1-12 0c0-4 4-6 6-11z',
  },
  weight: {
    name: 'Old names',
    text: 'Spells of four runes or more are 40% stronger',
    max: 2,
    rare: 1,
    ok: () => G.cap > 3,
    d: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  },
};

/* gifts that only help a keeper who draws */
const DRAW_GIFTS = new Set(['chisel', 'slow']),
  helps = (id, k) => !(k.rest && DRAW_GIFTS.has(id));

/* ---------- the way on: chosen each night except before a boss ---------- */
const PATHS = {
  moor: { name: 'Open moor', text: 'The night as usual.', scene: 'moor', d: 'M2 17c4-6 7-6 10-2 3-5 6-6 10-1v6H2z' },
  glade: {
    name: 'Quiet glade',
    text: 'Mends the wall in full. Fewer foes, but 40% less light.',
    scene: 'birch',
    d: 'M12 2l6 9h-3l4 6h-5.500v5h-3v-5H5l4-6H6z',
  },
  road: {
    name: 'Crowded road',
    text: 'Many more foes. Choose two gifts after it.',
    scene: 'road',
    d: 'M10 3h4l6 18h-6.500l-.7-5h-1.600l-.7 5H4z',
  },
  ruins: {
    name: 'Sealed ruins',
    text: 'Most foes wear seals. 150% more light.',
    scene: 'ruins',
    d: 'M3 21V9a4 4 0 0 1 8 0v12H8.500v-7h-3v7zM13 21V6h3v3h2V6h3v15z',
  },
  fog: {
    name: 'Low fog',
    text: 'Foes stay hidden until they are close. A rare gift after it.',
    scene: 'fen',
    d: 'M3 6h13v2.500H3zM8 10.700h13v2.500H8zM3 15.500h13V18H3z',
  },
  gale: {
    name: 'Windy pass',
    text: 'Foes come a quarter faster. Light counts double.',
    scene: 'pass',
    d: 'M2 8h12a3 3 0 1 0-3-3H8.500a5.500 5.500 0 1 1 5.500 5.500H2zM2 13h15a4 4 0 1 1-4 4h2.500a1.500 1.500 0 1 0 1.500-1.500H2z',
  },
};

/* What joins the game winter by winter, so that no winter teaches much at once. after: the winter that has to be won first.
   name and text: how the victory screen tells of it. The runes that come later have an after of their own, in RUNES */
const OPENS = {
  relics: {
    after: 1,
    name: 'Bosses leave relics',
    text: 'From now on, each boss you fell leaves a relic in place of that night\u2019s gift. Pick one of its three versions. It stays yours for later vigils.',
  },
  tags: {
    after: 1,
    name: 'Spells leave tags',
    text: 'Your spells now leave a tag on foes they do not fell. Another element can set it off, so what you cast next matters more.',
  },
  events: {
    after: 2,
    name: 'Nights differ',
    text: 'Some nights bring an event that lifts two runes, and on others one kind of foe gathers. The gift screen tells you the day before.',
  },
  asks: {
    after: 3,
    name: 'The town has requests',
    text: 'Three people each ask a small favor. They thank you with keepsakes and ribbons, and nightly goals bring ribbons too. Spend ribbons at the Tailor in The Market and the Pet house in Song Green.',
  },
  daily: { after: 3, name: 'The daily is open', text: 'Each day brings one vigil that is the same for everyone.' },
  order: {
    after: 5,
    name: 'Some spells mind their order',
    text: 'A few chains of three or more runes now cast something else when drawn in one certain order. The grimoire has a page for them.',
  },
};
/* ---------- night events: rare, and never on a boss night. Each has its own colors and weather, and lifts two runes ----------
   Every rune is lifted by two of them. runes: a spell that holds either is stronger. p: the night's palette, as in PAL. How they look is in 6-events.js */
const EVENTS = {
  blizzard: {
    name: 'Blizzard',
    runes: 'FG',
    p: {
      sky: '#7698b3',
      far: '#6c93b0',
      mid: '#54799a',
      near: '#416280',
      front: '#2f4c66',
      deep: '#1c3145',
      foe: '#fff0da',
      foeM: '#f0cdab',
      foeL: '#c79d7c',
      mote: '#ffe27a',
      moon: '#f4fbff',
    },
  },
  firestorm: {
    name: 'Fire storm',
    runes: 'EZ',
    p: {
      sky: '#b8472a',
      far: '#83302a',
      mid: '#5f2428',
      near: '#471c25',
      front: '#31141d',
      deep: '#1d0b12',
      foe: '#dcf4f0',
      foeM: '#acd2d2',
      foeL: '#7da4aa',
      mote: '#7fe9ff',
      moon: '#ffc873',
    },
  },
  landslide: {
    name: 'Landslide',
    runes: 'SM',
    p: {
      sky: '#a8946c',
      far: '#83704f',
      mid: '#665640',
      near: '#4e4234',
      front: '#393029',
      deep: '#231d1a',
      foe: '#e4f4f2',
      foeM: '#b9d5d6',
      foeL: '#8aabb0',
      mote: '#9af0ff',
      moon: '#f6e2b0',
    },
  },
  fullmoon: {
    name: 'Full moon',
    runes: 'MO',
    p: {
      sky: '#3c4a86',
      far: '#56679e',
      mid: '#435388',
      near: '#323f6e',
      front: '#232d52',
      deep: '#141a33',
      foe: '#ffeccb',
      foeM: '#ecc7a0',
      foeL: '#c49a77',
      mote: '#ffdf86',
      moon: '#f3f2ff',
    },
  },
  thunder: {
    name: 'Thunderstorm',
    runes: 'ZG',
    p: {
      sky: '#4b4f68',
      far: '#40455c',
      mid: '#343950',
      near: '#292d42',
      front: '#1d2031',
      deep: '#10121d',
      foe: '#ffe9bd',
      foeM: '#e9c491',
      foeL: '#bd976a',
      mote: '#ffc070',
      moon: '#ffe894',
    },
  },
  stars: {
    name: 'Falling stars',
    runes: 'SE',
    p: {
      sky: '#3a2768',
      far: '#48306f',
      mid: '#3b275d',
      near: '#2d1e4a',
      front: '#1f1535',
      deep: '#110b20',
      foe: '#e4f8dc',
      foeM: '#bcdcb8',
      foeL: '#8eb18f',
      mote: '#9df58a',
      moon: '#ffdc96',
    },
  },
  lights: {
    name: 'Northern lights',
    runes: 'FO',
    p: {
      sky: '#16304f',
      far: '#1d4456',
      mid: '#183848',
      near: '#132b3a',
      front: '#0d1f2b',
      deep: '#07131c',
      foe: '#ffe2c6',
      foeM: '#eabb98',
      foeL: '#c1916f',
      mote: '#ffb59c',
      moon: '#d2ffe6',
    },
  },
};
const eventText = k =>
  `Spells with ${[...EVENTS[k].runes].map(r => RUNES[r].name).join(' or ')} are ${Math.round(TUNE.event.lift * 100)}% stronger`;

/* ---------- hosts: nights when most foes are of one group. In later winters it wears no marks ----------
   tip: what to know of a group that is not told by what it is made of */
const HOSTS = {
  beast: { name: 'The pack', who: 'beasts' },
  wood: { name: 'The walking wood', who: 'foes of wood' },
  armor: { name: 'The iron march', who: 'foes in armor' },
  spirit: { name: 'The restless', who: 'spirits' },
  air: { name: 'Dark wings', who: 'foes that fly', tip: 'Quake, pools and stone walls miss them all' },
  land: { name: 'The long march', who: 'foes that walk', tip: 'Quake, pools and walls reach them all' },
  quick: { name: 'The swift', who: 'quick foes', tip: 'Spells of one or two runes catch them' },
  heavy: { name: 'The heavy tread', who: 'heavy foes', tip: 'Spells of three runes or more break them' },
};

/* ---------- winters, by number: a name, then what makes it harder, a line for each. Each keeps every rule before it. 0 stands apart, a place to rest that never gets hard ---------- */
const WINTERS = [
  [
    'Still snow',
    'Zen mode. The wall cannot fall. Foes are few and slow, and no night gets hard. No winter is won here.',
  ],
  ['First watch', 'The vigil as you know it.'],
  ['Thicker dark', '17% of foes bring an extra wisp.'],
  ['Cold mortar', 'The wall mends half as much between nights.'],
  [
    'Strange seals',
    'Many more foes wear seals, and more of those are double or pure.',
    'The Lantern Thief comes on night 8.',
  ],
  [
    'Quick feet',
    'Foes come 12% faster.',
    'Three Abysses in one place wake the Moonless, and no Moon rune can touch them.',
  ],
  [
    'Shifting marks',
    'Some foes keep changing the rune that hurts them.',
    'On night 8 it may be the Knot Weaver who comes.',
  ],
  ['Last breath', 'Falling foes sometimes leave a mote behind.'],
  ['Kept company', 'Bosses are 50% tougher, and never alone.'],
  ['Old stones', 'The wall holds 30 less.'],
  ['The longest night', 'Foes toughen much faster.'],
];
const WI = n => (G?.winter ?? 1) >= n,
  zen = () => G?.winter === 0;
/* ---------- deep winter: past winter 10 every rule of the ten is kept, and each deep winter adds them all once more ----------
   They are numbered on from the winters, so 11 is deep winter 1. In a vigil winter stays at 10 and past counts the deep ones.
   Some rules cannot grow for ever: a chance stops at certain, a wall needs some height, and a phone can only draw so many foes */
const TOP = 20;
const fold = (past = G?.past || 0) => 1 + past;
const RULE = {
  more: (g = fold()) => Math.min(2, 0.17 * g),
  mend: (g = fold()) => 0.5 / g,
  sealed: (g = fold()) => Math.min(0.9, 0.22 * g),
  lock: (g = fold()) => 0.08 * g,
  pure: (g = fold()) => 0.06 * g,
  fast: (g = fold()) => Math.min(1, 0.12 * g),
  shift: (g = fold()) => Math.min(1, 0.3 * g),
  mote: (g = fold()) => Math.min(1, 0.25 * g),
  boss: (g = fold()) => 0.5 * g,
  elders: (g = fold()) => Math.min(4, 2 * g),
  wall: (g = fold()) => 30 * g,
  tough: (g = fold()) => 0.12 * g,
};
const winterName = w => (w > 10 ? `Deep winter ${w - 10}` : `Winter ${w}`);
const pct = n => Math.round(n * 100) + '%';
const wisps = g =>
  RULE.more(g) < 1
    ? `${pct(RULE.more(g))} of foes bring an extra wisp.`
    : `Every foe brings ${RULE.more(g).toFixed(1)} extra wisps on average.`;
const winterRule = w => {
  if (w <= 10) return WINTERS[w];
  const g = fold(w - 10);
  return [
    winterName(w),
    wisps(g),
    `Foes come ${pct(RULE.fast(g))} faster.`,
    `Bosses are ${pct(RULE.boss(g))} tougher.`,
    `The wall holds ${RULE.wall(g)} less, but never under 20.`,
    `Every other rule of the ten winters is ${g === 2 ? 'twice' : g + ' times'} as strong, or as strong as it can get.`,
  ];
};

/* everything that makes a winter harder than winter 1, the rules before it counted in, a line for each */
const winterSum = w => {
  const g = fold(Math.max(0, w - 10)),
    { tough, first } = TUNE.crowd,
    base = TUNE.tough[Math.min(w, 10)] / TUNE.tough[1],
    usual = tough.map(q => pct((base * (1 + q)) / (1 + q * first) - 1)).join(' to ');
  return [
    [2, `Usual foes have ${usual} more health than in winter 1.`],
    [2, `Bosses have ${pct(base * (w < 8 ? 1 : 1 + RULE.boss(g)) - 1)} more${w < 8 ? '' : ', and never come alone'}.`],
    [10, `All of them gain ${pct(RULE.tough(g))} more with each night.`],
    [2, wisps(g)],
    [3, `The wall mends ${pct(1 - RULE.mend(g))} less between nights.`],
    [4, `${pct(RULE.sealed(g))} more foes wear seals, and more of those are double or pure.`],
    [5, `Foes come ${pct(RULE.fast(g))} faster.`],
    [6, `${pct(RULE.shift(g))} of marked foes keep changing their rune.`],
    [7, `${pct(RULE.mote(g))} of falling foes leave a mote behind.`],
    [9, `The wall holds ${RULE.wall(g)} less${w > 10 ? ', but never under 20' : ''}.`],
  ]
    .filter(([from]) => w >= from)
    .map(q => q[1]);
};

/* ---------- keepers: each knows different runes at the start ----------
   The daily picks by the order they are written in here, so add new ones at the end. need: the winter to win first. secret: found by some other way, and kept out of sight and out of the daily until then.
   quirk: a rule of casting that is theirs alone. tip says it as their vigil begins. power: how much harder their spells hit for it.
     fade: seconds until a rune in the chain burns out. strict: only clean runes join, and how much of the usual cleanness is enough. find: the first rune is found, not drawn.
     rest: runes are tapped, never drawn, and after each one the whole row rests this many seconds
   traps: spells wait on the ground for a foe, by the numbers in TUNE.snare
   spark: how much harder a tap with no rune hits for them
   packs: knows every rune, and the player picks which to leave behind, kept in save.aside
   made: the player gives the name, the runes and the variations of spells, kept in save.made. Out of the daily, which is the same for everyone
   cap: what the chain holds at first. most: what it can ever hold. brim: how much stronger spells of that many runes get for each growth it turns down */
const KEEPERS = {
  hazel: {
    name: 'Hazel',
    need: 0,
    runes: 'EFS',
    text: 'Knows Ember, Frost and Stone. Steady in every weather.',
    a: '#fbf1de',
    b: '#dcc7a4',
    trim: '#ff9670',
  },
  rook: {
    name: 'Rook',
    need: 1,
    runes: 'GZE',
    flame: 80,
    slow: 1,
    fade: 5,
    power: 1.2,
    tip: 'Runes burn out after 5 seconds',
    text: 'Knows Gale, Storm and Ember. Runes burn out 5 seconds after they join the chain, but spells hit 20% harder. Time slows more while drawing. The wall holds only 80.',
    a: '#9fb4d8',
    b: '#6d82ab',
    trim: '#ffd659',
  },
  sorrel: {
    name: 'Sorrel',
    need: 7,
    runes: 'MFO',
    start: ['harmony'],
    strict: 0.75,
    power: 1.2,
    tip: 'Only clean runes join the chain',
    text: 'Knows Moon, Frost and Sun. Only clean runes join the chain, though much rougher ones count as clean than for the others, and spells hit 20% harder. Harmony builds 40% faster.',
    a: '#dcc6f5',
    b: '#ab90cf',
    trim: '#8fd8f7',
  },
  bram: {
    name: 'Bram',
    need: 3,
    runes: 'SO',
    flame: 140,
    find: 1,
    tip: 'Each spell begins with a found rune',
    text: 'Knows only Stone and Sun, but every spell begins with a rune found by chance. It needs one of your own to cast, and a tap throws it away. The wall holds 140.',
    a: '#c9d8b0',
    b: '#92a678',
    trim: '#fff0b4',
  },
  yarrow: {
    name: 'Yarrow',
    need: 5,
    get runes() {
      return packOf(save.aside);
    },
    packs: 1,
    cap: 2,
    rest: 0.3,
    power: 1.15,
    tip: 'Tap the runes below',
    text: 'Knows every rune but brings only six, and taps them in the bottom row in place of drawing. The row rests for a moment after each tap and none are ever clean, but spells hit 15% harder. The chain holds two until the first boss falls.',
    a: '#f3b9a4',
    b: '#c98370',
    trim: '#a5e8c2',
  },
  trae: {
    name: 'Trae',
    need: 0,
    secret: 1,
    runes: 'ZOS',
    most: 3,
    brim: 0.2,
    spark: 2.5,
    text: 'The Salvator. Knows Storm, Sun and Stone. The chain never holds more than three, but each time it would grow, spells of three runes hit 20% harder. A tap with no rune hits two and a half times as hard as anyone else\u2019s.',
    a: '#ffa24a',
    b: '#e2602f',
    trim: '#a85fc0',
  },
  wren: {
    name: 'Wren',
    need: 9,
    runes: 'MGS',
    traps: 1,
    tip: 'Tap ahead of foes to lay snares',
    text: 'The trapper. Knows Moon, Gale and Stone. Spells lie in wait as snares, and go off under the first foe they can hurt, even one that flies. A snare gains harm for 3 seconds, up to 50% more, and charges faster and grows larger the more foes are about. Three can wait at once, and one cast right on a foe goes off at once but hits 10% softer.',
    a: '#b98a63',
    b: '#865f45',
    trim: '#bfe3a0',
  },
  made: {
    get name() {
      return save.made.name.trim() || 'Wanderer';
    },
    need: 10,
    made: 1,
    get runes() {
      return save.made.runes;
    },
    text: 'A mage of your own. You choose their name, the three runes they know, and up to three spells to cast in another way.',
    a: '#a3ddd3',
    b: '#6aa9a4',
    trim: '#ffb3c4',
  },
};
const CHAIN_MOST = 5,
  chainMost = k => k.most || CHAIN_MOST;

/* ---------- one goal a night, for a little more light. Never needed, and most of them ask for a mix ----------
   need: how many times. w: how often it comes up. ok: whether it makes sense tonight. see = what is known to be coming */
const GOALS = {
  spell: { w: 3, need: () => 2, text: g => `Cast ${spellOf(g.k)[0]} twice`, ok: () => goalSpells().length },
  mixes: {
    w: 2,
    need: n => Math.min(9, (bossNight(n) ? 3 : 5) + ((n / 4) | 0)),
    text: g => `Cast ${g.need} different spells`,
  },
  three: {
    w: 2,
    need: n => (bossNight(n) ? 1 : Math.min(5, 2 + ((n / 4) | 0))),
    text: g => `Cast ${g.need > 1 ? g.need + ' spells' : 'a spell'} with three different runes`,
    ok: () => G.cap > 2 && G.runes.length > 2,
  },
  row: {
    w: 2,
    need: n => (bossNight(n) ? 4 : Math.min(9, 5 + ((n / 5) | 0))),
    text: g => `Cast ${g.need} spells in a row with no repeats`,
  },
  seals: {
    w: 1,
    need: (n, see) => Math.min(5, Math.floor(see.sealed * 0.5)),
    text: g => `Break ${g.need} seals`,
    ok: see => see.sealed > 3,
  },
  flock: {
    w: 1,
    need: () => 2,
    text: () => 'Twice, fell three foes with one spell',
    ok: (see, n) => !bossNight(n) && n > 1,
  },
  air: {
    w: 2,
    need: (n, see) => Math.min(10, Math.floor(see.fly * 0.35)),
    text: g => `Fell ${g.need} flyers with Gale or Storm in the spell`,
    ok: see => see.fly > 8 && (G.runes.includes('G') || G.runes.includes('Z')),
  },
  clean: {
    w: 1,
    need: n => (bossNight(n) ? 6 : 12),
    text: g => `Draw ${g.need} clean runes`,
    ok: () => !keeper().rest,
  },
  hold: {
    w: 1,
    need: () => 1,
    text: () => 'Let nothing touch the wall',
    ok: (see, n) => n > 1 && !bossNight(n) && !zen(),
  },
};
/* spells of two or three runes that mix, least cast first. A daily goes by this vigil alone, so it stays the same for everyone */
const goalSpells = () => {
  const cast = G.daily ? G.used : save.book;
  return SHARED_KEYS.filter(
    k =>
      k.length > 1 && k.length <= Math.min(3, G.cap) && new Set(k).size > 1 && [...k].every(r => G.runes.includes(r)),
  ).sort((a, b) => (cast[a] || 0) - (cast[b] || 0));
};

/* ---------- relics: what bosses leave behind ----------
   Each boss leaves one of three versions, which the player picks. They wait for the same thing, one way of playing well, and answer it each in their own way.
   Every version is kept at its highest level, and a vigil begins with one relic. when: what all three wait for, given the numbers of that boss's relic. Numbers are in TUNE.relic */
const RELIC_OF = {
  stag: {
    name: 'Antler',
    when: q => `Cast ${q.row} different spells in a row.`,
    d: 'M11 22v-6L6 13 3 8V3h2.500v4.300L8 10.500V5h2.500v7L12 13l1.500-1V5H16v5.500l2.500-3.200V3H21v5l-3 5-5 3v6z',
  },
  bell: {
    name: 'Bell',
    when: q => `Fill your chain with one spell. It rests for ${q.rest} seconds after.`,
    d: 'M10.500 2h3v2c3 1 4.500 4 4.500 8v4l2 2.500h-7l1.500-4-3-2 1.500-4-3.500 5 3 2-1.500 3H4L6 16v-4c0-4 1.500-7 4.500-8zM9.500 20h5a2.500 2.500 0 0 1-5 0z',
  },
  wyrm: {
    name: 'Fang',
    when: () => 'Fell a foe with a spell.',
    d: 'M4 3h16c0 3-1.500 5-4 6 0 6-2 10-6.500 13C10 17 9.500 13 8 9 5.500 8 4 6 4 3z',
  },
  mask: {
    name: 'Mask',
    when: () => 'Cast a spell of two different runes.',
    d: 'M11 2v20C6 20 3 15.500 3 10V4c3 0 5.500-.7 8-2zM5.500 9.500h4c-.3-1.700-3-2-4 0zM13 2c2.500 1.300 5 2 8 2v6c0 5.500-3 10-8 12zM14.500 9.500h4c-1-2-3.700-1.700-4 0z',
  },
  thief: {
    name: 'Lantern',
    when: q => `Every ${q.wait} seconds its light settles on a foe for ${q.last} seconds.`,
    d: 'M9 2h6v2.500h-1.500V6H17l1.500 3v10L17 22H7l-1.500-3V9L7 6h3.500V4.500H9zM12 9c-2 2.500-3 4-3 5.500a3 3 0 0 0 6 0C15 13 14 11.500 12 9z',
  },
  weaver: {
    name: 'Thread',
    when: () => 'Cast a spell with two runes drawn in one stroke.',
    d: 'M7.500 5a5.500 5.500 0 0 1 4.500 2.300A5.500 5.500 0 1 1 12 15.700 5.500 5.500 0 1 1 7.500 5zm0 2.800a2.700 2.700 0 1 0 2.700 3.700 2.700 2.700 0 0 0-2.700-3.700zm9 0a2.700 2.700 0 1 0 2.700 2.700 2.700 2.700 0 0 0-2.700-2.700zM3 18h18v2.500H3z',
  },
};
/* of: the boss that leaves it. text: what it does, given its strength at a level */
const secs = n => `${n} second${n === 1 ? '' : 's'}`;
const RELICS = {
  stag: {
    of: 'stag',
    name: 'Hollow antler',
    text: n =>
      `A pale stag charges where the last one landed. It carries that spell’s runes, throws foes back and hits with a strength of ${n}.`,
  },
  stag2: {
    of: 'stag',
    name: 'Forked antler',
    text: n => `The last one lands again at ${pct(n)} strength, on the foe nearest the wall. Walls do not.`,
  },
  stag3: {
    of: 'stag',
    name: 'Mossy antler',
    text: n => `The wall gains ${n} health until dawn, and can hold ${TUNE.cover} of it at once.`,
  },
  bell: {
    of: 'bell',
    name: 'Cracked bell',
    text: n => `Every foe above ground stands still for ${secs(n)}.`,
  },
  bell2: {
    of: 'bell',
    name: 'Bronze bell',
    text: n => `Every foe above ground is thrown back with a force of ${n}, and bosses a little.`,
  },
  bell3: {
    of: 'bell',
    name: 'Silver bell',
    text: n => `For ${TUNE.relic.bell.rings} seconds, spells hit every foe ${pct(n)} harder.`,
  },
  wyrm: {
    of: 'wyrm',
    name: 'Moon-Eater’s fang',
    text: n => `${pct(n)} of the harm the foe had no health left for bites the nearest one with no seal.`,
  },
  wyrm2: {
    of: 'wyrm',
    name: 'Wide fang',
    text: n => `${pct(n)} of the harm the foe had no health left for bites every one close by with no seal.`,
  },
  wyrm3: {
    of: 'wyrm',
    name: 'Patient fang',
    text: n =>
      `If you waste little harm, under ${pct(TUNE.relic.wyrm.waste)} of the foe’s full health, your next spell hits ${pct(n)} harder.`,
  },
  mask: {
    of: 'mask',
    name: 'Split mask',
    text: n => `It lands again at ${pct(n)} strength on the other side of the field, as in a mirror. Walls do not.`,
  },
  mask2: {
    of: 'mask',
    name: 'Laughing mask',
    text: n => `It reaches ${pct(n)} farther.`,
  },
  mask3: {
    of: 'mask',
    name: 'Weeping mask',
    text: n => `It hits ${pct(n)} harder if the spell before it had neither of those runes.`,
  },
  thief: {
    of: 'thief',
    name: 'Stolen lantern',
    text: n => `The next spell to strike that foe hits it ${pct(n)} harder.`,
  },
  thief2: {
    of: 'thief',
    name: 'Ghost lantern',
    text: n =>
      `The next spell to strike that foe does ${pct(n)} of the same harm to all others of its kind with no seal.`,
  },
  thief3: {
    of: 'thief',
    name: 'Dim lantern',
    text: n => `Fell that foe while the light is on it, and every foe slows to a third of its pace for ${secs(n)}.`,
  },
  weaver: {
    of: 'weaver',
    name: 'Loose thread',
    text: n => `Foes it strikes are tied together for ${secs(n)}, and each feels part of the harm done to the others.`,
  },
  weaver2: {
    of: 'weaver',
    name: 'Taut thread',
    text: n => `Foes it strikes stand still for ${secs(n)}.`,
  },
  weaver3: {
    of: 'weaver',
    name: 'Golden thread',
    text: n => `It hits ${pct(n)} harder.`,
  },
};

/* ---------- feats: lasting badges for skilled play. They change nothing in a vigil, and each keeps the highest winter it was done in ----------
   ok: whether the night just kept earned it. The ones without are earned the moment they happen, by a call to earn */
const FEATS = {
  flock: {
    when: 'night',
    name: 'One for many',
    text: () => `Fell ${TUNE.feat.flock} foes with one spell.`,
    d: 'M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM5 12a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM19 12a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM12 15a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
  },
  keys: {
    when: 'night',
    name: 'Master key',
    text: () => `Open ${TUNE.feat.keys} seals with one spell.`,
    d: GIFTS.key.d,
  },
  steady: {
    when: 'night',
    name: 'Steady hand',
    text: () => `Keep a night drawing only clean runes, at least ${TUNE.feat.runes}.`,
    d: 'M12 4l9 16h-4.200L12 11.400 7.200 20H3z',
    ok: t => t.drawn >= TUNE.feat.runes && t.drawn === G.cleanN,
  },
  pairs: {
    when: 'night',
    name: 'Flowing hand',
    text: () => `Draw ${TUNE.feat.pairs} clean pairs in one night, each in one stroke.`,
    d: 'M7 5l5 7 5-7 6 14h-4l-2.600-7L12 18.500 7.600 12 5 19H1z',
  },
  far: {
    when: 'night',
    name: 'Kept at bay',
    text: () => `From night ${TUNE.feat.from} on, let no foe reach the wall all night.`,
    d: 'M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z',
    ok: t => G.night >= TUNE.feat.from && !t.reached,
  },
  few: {
    when: 'night',
    name: 'Few words',
    text: () =>
      `From night ${TUNE.feat.from} on, fell ${TUNE.feat.few} foes with spells for every one you cast that night.`,
    d: 'M4 6h16v3.500H4zM4 14h8v3.500H4z',
    ok: t => G.night >= TUNE.feat.from && t.kills - G.sparked >= G.nightCasts * TUNE.feat.few,
  },
  sure: {
    when: 'night',
    name: 'Nothing wasted',
    text: () => `From night ${TUNE.feat.from} on, have every spell of a night hurt a foe or open a seal.`,
    d: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
    ok: () => G.night >= TUNE.feat.from && G.struck.size === G.nightCasts,
  },
  never: {
    when: 'boss',
    name: 'Never twice',
    text: () => 'Fell a boss without casting any spell twice that night.',
    d: GIFTS.motley.d,
    ok: () => bossNight(G.night) && Object.keys(G.tonight).length === G.nightCasts,
  },
  calm: {
    when: 'boss',
    name: 'Unshaken',
    text: () => 'Fell the Drowned Bell with no rune lost to its toll.',
    d: 'M12 2a2 2 0 0 1 2 2c3 1 5 4 5 8v4l2 2.500H3L5 16v-4c0-4 2-7 5-8a2 2 0 0 1 2-2zM9.500 20h5a2.500 2.500 0 0 1-5 0z',
    ok: () => G.tolls > 0 && !G.shaken,
  },
  wide: {
    when: 'boss',
    name: 'No way through',
    text: () => `From night ${TUNE.feat.from} on, fell a boss with no foe reaching the wall that night.`,
    d: GIFTS.wick.d,
    ok: t => bossNight(G.night) && G.night >= TUNE.feat.from && !t.reached,
  },
  bare: {
    when: 'winter',
    name: 'Empty hands',
    text: () => 'Win a winter without taking a gift on the way.',
    d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 3a6 6 0 1 1 0 12 6 6 0 0 1 0-12z',
    ok: () => G.night % 8 === 0 && !G.taken,
  },
  whole: {
    when: 'winter',
    name: 'Not a stone lost',
    text: () => 'Win a winter with no foe ever reaching the wall.',
    d: 'M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600l-6.200 3.500 1.400-7L2 9.300l7-.8z',
    ok: () => G.night % 8 === 0 && !G.reached,
  },
};

/* ---------- requests: small favors the town asks for, with TUNE.asks.open of them open at once ----------
   They have no end and cannot fail. Each has levels without a top, and every level asks for a little more.
   The first is as written here, the second adds the first condition in more, the third the other one, and from the fourth on both hold.
   who asks, and from which district (b, as in BRANCH). kind: only foes of this kind. dig: counts foes brought up, not felled.
   ok: whether felling f with the spell q counts. The first level leaves a keepsake, and each one after makes it stronger.
   at: where the keepsake stands by the square, clear of plots and streets. aid: what it does once it is moved beside a building, as in AIDS.
   A save holds one count for each request over all its levels, so a need that is raised later would take back levels already met */
const MORE = {
  whole: { text: 'while the wall is whole', ok: () => G.flame >= G.max - 0.5 },
  long: { text: 'using three or more runes', ok: (f, q) => q.k.length > 2 },
  rare: { text: 'with spells cast no more than three times that night', ok: (f, q) => G.tonight[q.k] <= 3 },
  soon: { text: 'before they are a third of the way to the wall', ok: f => f.y < lerp(horizon(), G.y, 1 / 3) },
  crowd: { text: 'counting only those after the first that each spell fells', ok: (f, q) => q.took > 0 },
};
const ASKS = {
  root: {
    who: 'Odo',
    b: 1,
    kind: 'root',
    need: 12,
    says: 'Those stumps were my firewood before they learned to walk.',
    text: n => `Fell ${n} Rootlings with Ember in the spell`,
    gift: 'Bonfire',
    at: [39, -21],
    more: ['long', 'crowd'],
    aid: 'near',
    ok: (f, q) => q.k.includes('E'),
  },
  far: {
    who: 'Maud',
    b: 3,
    need: 50,
    says: 'They trample my turnips. Stop them before they get this far.',
    text: n => `Fell ${n} foes before they are halfway to the wall`,
    gift: 'Scarecrow',
    at: [-42, 33],
    more: ['rare', 'crowd'],
    aid: 'kind',
    ok: f => f.y < (horizon() + G.y) / 2,
  },
  steam: {
    who: 'Tilly',
    b: 5,
    need: 10,
    says: 'My washing has frozen stiff. A little steam would help.',
    text: n => `Fell ${n} foes with Steam, which is Ember and Frost`,
    gift: 'Washing line',
    at: [-39, -21],
    more: ['soon', 'crowd'],
    aid: 'one',
    ok: (f, q) => q.s === 'EF',
  },
  moth: {
    who: 'Nell',
    b: 0,
    kind: 'moth',
    need: 8,
    says: 'The moths keep putting out my candles. Let the wind have them.',
    text: n => `Fell ${n} Dust moths with Gale in the spell`,
    gift: 'Candle tree',
    at: [12, -30],
    more: ['soon', 'crowd'],
    aid: 'light',
    ok: (f, q) => q.k.includes('G'),
  },
  owl: {
    who: 'Perrin',
    b: 4,
    kind: 'owl',
    need: 3,
    says: 'An owl flew off with my hat. It was a good hat.',
    text: n => `Fell ${n} Hollow owls with Frost in the spell`,
    gift: 'Owl post',
    at: [-54, 15],
    more: ['soon', 'long'],
    aid: 'raise',
    ok: (f, q) => q.k.includes('F'),
  },
  husk: {
    who: 'Greta',
    b: 1,
    kind: 'husk',
    need: 8,
    says: 'I could mend that old armor, if it came to me in one piece.',
    text: n => `Fell ${n} Husks with the same spell that opens their seal`,
    gift: 'Mended armor',
    at: [63, -18],
    more: ['long', 'soon'],
    aid: 'mend',
    ok: (f, q) => Math.floor(f.lockBy) === Math.floor(q.c),
  },
  mole: {
    who: 'Ansel',
    b: 3,
    kind: 'mole',
    dig: 1,
    need: 3,
    says: 'Something is digging under my flower beds.',
    text: n => `Bring ${n} Delvers up out of the ground`,
    gift: 'Beehives',
    at: [24, 36],
    more: ['whole', 'soon'],
    aid: 'tune',
  },
  hound: {
    who: 'Wilf',
    b: 5,
    kind: 'hound',
    need: 5,
    says: 'The hounds scare my sheep. Hold them still first.',
    text: n => `Fell ${n} Hounds while they are slowed, stunned or frozen`,
    gift: 'Two sheep',
    at: [-78, -6],
    more: ['long', 'crowd'],
    aid: 'kind',
    ok: f => f.stun > 0 || f.chill > 0.15 || f.lag > 0,
  },
  puff: {
    who: 'Juna',
    b: 5,
    kind: 'puff',
    need: 5,
    says: 'Puffcaps make a fine soup, if they are picked by moonlight.',
    text: n => `Fell ${n} Puffcaps with Moon in the spell`,
    gift: 'Soup pot',
    at: [-63, -27],
    more: ['soon', 'long'],
    aid: 'thrift',
    ok: (f, q) => q.k.includes('M'),
  },
  hexer: {
    who: 'Lotte',
    b: 2,
    kind: 'hexer',
    need: 4,
    says: 'A witch has charmed my cat. Try something she has not seen.',
    text: n => `Fell ${n} Hedge witches with a spell you cast for the first time that night`,
    gift: 'Lotte\u2019s cat',
    at: [54, 15],
    more: ['whole', 'crowd'],
    aid: 'near',
    ok: (f, q) => G.tonight[q.k] === 1,
  },
  wraith: {
    who: 'Ivo',
    b: 0,
    kind: 'wraith',
    need: 5,
    says: 'I am too old to be afraid of the dark. Show them the sun.',
    text: n => `Fell ${n} Wraiths with Sun in the spell`,
    gift: 'Sundial',
    at: [-15, -30],
    more: ['soon', 'long'],
    aid: 'raise',
    ok: (f, q) => q.k.includes('O'),
  },
  garg: {
    who: 'Corwin',
    b: 4,
    kind: 'garg',
    need: 4,
    says: 'Good stone, those gargoyles. Lightning brings it down clean.',
    text: n => `Fell ${n} Gargoyles with Storm in the spell`,
    gift: 'Kind gargoyle',
    at: [30, -42],
    more: ['long', 'soon'],
    aid: 'one',
    ok: (f, q) => q.k.includes('Z'),
  },
};

/* ---------- outfits: how a keeper looks, and nothing else. Bought with ribbons, which come from quests ----------
   Each keeper wears one piece from every slot, or their own. tab: where the slot is in the customization menu.
   pet: worn by a friend, each of whom has clothes of its own, and not by the keeper. price: what any piece of the slot costs. A piece is known by its name in l alone, so no two slots may share one.
   c: the color, or the two colors of a robe or a flame. What a piece without one looks like is in 6-outfit.js, under the same name */
const OUTFIT = {
  cut: {
    tab: 'mage',
    name: 'Robe',
    price: 20,
    own: 'Plain robe',
    l: {
      wool: { name: 'Woolly mantle' },
      cape: { name: 'Traveler\u2019s cape' },
      tiers: { name: 'Layered robe' },
      patch: { name: 'Patchwork robe' },
      plate: { name: 'Plated mantle' },
      stars: { name: 'Starry robe' },
      leaves: { name: 'Leaf cloak' },
      coat: { name: 'Buttoned coat' },
      runes: { name: 'Rune stole' },
    },
  },
  dye: {
    tab: 'mage',
    name: 'Color',
    price: 8,
    own: 'Own color',
    l: {
      ember: { name: 'Ember red', c: ['#e8705c', '#b8463f'] },
      linen: { name: 'Fresh linen', c: ['#fffaf0', '#cfd3dd'] },
      sun: { name: 'Sunny gold', c: ['#f7cf62', '#d69a3a'] },
      turnip: { name: 'Turnip pink', c: ['#ee9cc0', '#b95c92'] },
      steel: { name: 'Steel blue', c: ['#6f8fc4', '#46618f'] },
      leaf: { name: 'Leaf green', c: ['#86c46a', '#558c4c'] },
      broth: { name: 'Deep teal', c: ['#4fb0a8', '#2f7c80'] },
      slate: { name: 'Gargoyle slate', c: ['#7d7a90', '#55526a'] },
      plum: { name: 'Winter plum', c: ['#a56bb5', '#734686'] },
      night: { name: 'Midnight', c: ['#5a62a0', '#3a3f70'] },
      cocoa: { name: 'Cocoa', c: ['#b58865', '#835b42'] },
    },
  },
  trim: {
    tab: 'mage',
    name: 'Scarf',
    price: 5,
    own: 'Own scarf',
    l: {
      iron: { name: 'Iron gray', c: '#a9b2c2' },
      witch: { name: 'Witch violet', c: '#9b6fe0' },
      moss: { name: 'Moss green', c: '#8fb35c' },
      sky: { name: 'Washday blue', c: '#6cc0f0' },
      wax: { name: 'Candle gold', c: '#ffd25e' },
      fleece: { name: 'Fleece white', c: '#fff6e6' },
      poppy: { name: 'Poppy red', c: '#f2574f' },
      rosy: { name: 'Rosy pink', c: '#ff9fc4' },
      ink: { name: 'Inky blue', c: '#4f5390' },
    },
  },
  hat: {
    tab: 'mage',
    name: 'Hat',
    price: 12,
    own: 'Hood only',
    l: {
      straw: { name: 'Straw hat' },
      point: { name: 'Perrin\u2019s good hat' },
      flower: { name: 'Flower crown' },
      puff: { name: 'Puffcap' },
      ears: { name: 'Cat ears' },
      root: { name: 'Root crown' },
      candle: { name: 'Candle crown' },
      knit: { name: 'Knitted cap' },
      hare: { name: 'Hare ears' },
      frog: { name: 'Frog hood' },
      helm: { name: 'Old helm' },
    },
  },
  lamp: {
    tab: 'mage',
    name: 'Light',
    price: 15,
    own: 'Own light',
    l: {
      moth: { name: 'Moth green', c: ['#8fe08a', '#eaffd0'] },
      hearth: { name: 'Hearth red', c: ['#ff5f4d', '#ffc38a'] },
      dial: { name: 'Clear day blue', c: ['#6fc4ff', '#eafaff'] },
      moon: { name: 'Moonlight violet', c: ['#b48cff', '#f3e6ff'] },
      bloom: { name: 'Blossom pink', c: ['#ff8fc0', '#ffeaf4'] },
      snow: { name: 'Snow white', c: ['#cfe9f5', '#ffffff'] },
    },
  },
  pal: {
    tab: 'pet',
    name: 'Friend',
    price: 40,
    own: 'No one',
    l: {
      owl: { name: 'Small owl' },
      bees: { name: 'Two bees' },
      lamb: { name: 'Lamb' },
      cat: { name: 'Lotte\u2019s kitten' },
      garg: { name: 'Pocket gargoyle' },
      hog: { name: 'Hedgehog' },
      duck: { name: 'Duckling' },
      snail: { name: 'Snail' },
    },
  },
  petHat: {
    tab: 'pet',
    pet: 1,
    name: 'Hat',
    price: 10,
    own: 'Bare head',
    l: {
      wizard: { name: 'Wizard hat' },
      daisies: { name: 'Daisy crown' },
      bobble: { name: 'Bobble hat' },
      party: { name: 'Party hat' },
    },
  },
  petNeck: {
    tab: 'pet',
    pet: 1,
    name: 'Neck',
    price: 10,
    own: 'Nothing',
    l: {
      bow: { name: 'Bow' },
      shawl: { name: 'Scarf' },
      bell: { name: 'Bell' },
    },
  },
};

/* ---------- numbers to tune ---------- */
const TUNE = {
  runes: 6 /* how many one vigil can hold. Those left out stay out of it */,
  made: {
    runes: 3,
    slots: 3,
    name: 12,
  } /* what the player's own mage knows at first, how many spells can be varied, and the longest name */,
  hp: 1.19,
  hpAdd: 0.1,
  late: 1.17,
  deepLight: 0.5 /* each deep winter adds this much to light */,
  /* the winters a daily can fall in, from the first and how many. Later ones than its town would need by itself, as that town is fully built */
  daily: { from: 4, span: 4 },
  speed: 0.022,
  /* The ground is seen from above at a slant. A spell with a reach of 1 lies this far to each side on it, and this far up and down.
     What is drawn and what is hit both go by it, so a foe on the drawn edge is a foe at the edge of the spell */
  ground: { wide: 1.2, tall: 0.8 },
  gap: [3.9, 0.2, 2],
  gather: 0.24,
  /* fewer foes, each tougher, so what a spell leaves on them has time to matter. few: the part of the waves that stays away.
     tough: how much more health the usual foes have, and how much more light they leave: first the slight, which are quick or come in rows, then the sturdy.
     alone: how often a foe that would come beside another of its wave stays away, slight and sturdy. ease: how much of all this a vigil's first nights have, from the first.
     first: how much of it winter 1 has */
  crowd: { few: 0.4, tough: [1.1, 2.4], alone: [0.4, 0.75], ease: [0, 0.4, 0.7], first: 0.5 },
  /* sturdy foes differ in size, most of them near the smallest. What the smallest and the largest have of the usual reach, health and speed. Light goes by health */
  size: { r: [0.93, 1.27], hp: [0.8, 1.7], v: [1.04, 0.84] },
  mend: 12,
  /* a vigil opens gently and closes in. By night, from the first: how much further apart waves come, and how much of their strength foes have.
     Nights past the end of a list are untouched, so endless is too. boss is the same for the bosses of night 4 and night 8 */
  calm: {
    gap: [1.5, 1.35, 1.2, 1, 1.12, 1.12, 1.04],
    hp: [0.85, 0.86, 0.88, 0.9, 0.92, 0.9, 0.97],
    boss: [0.75, 1.18],
  },
  power: [0, 1.3, 1.25, 1.3, 1.4, 1.55] /* by runes in the chain, on top of what the spells do themselves */,
  /* short spells catch quick foes, which slip most of a large one. Heavy foes shrug off short ones. short: the most runes a short spell holds.
     For each build, what a short and a large spell do to it. A foe with no build takes both alike.
     slow: how chilled a quick foe has to be before it can slip nothing. Frozen or held will do as well */
  build: { short: 2, quick: [3, 0.4], heavy: [0.5, 1.35], slow: 0.3 },
  variety: [0, 1, 1.1, 1.22, 1.35, 1.5] /* by how many different runes the spell holds */,
  /* a spell cast again and again goes stale. step: how much of its strength each repeat takes. most: the most it can lose.
     back: how much of a repeat each cast of another spell makes up for, and rest: how many seconds make up for a whole one.
     deep: the most repeats it remembers, so it can always be brought back */
  wear: { step: 0.2, most: 0.6, back: 0.5, rest: 16, deep: 6 },
  /* a spell cast too much in a winter draws the foes that slip past it, until that winter ends. from: the first night they come.
     Counted in runes, so a great spell weighs as much as the small ones it stands in for. least: runes cast in the winter before it counts.
     share: how much of them can go into one spell before it draws any foes, and where it draws the most.
     pull: how much likelier a foe becomes that slips at least the part of the spell in full. fade: how much of a spell a wraith misses while faded.
     sunless: how many of them a night can bring, when the spell has Sun in it.
     grow: how much of pull, sunless and the draw on foes with crossed runes winter 1 has, and how much each winter adds, until winter 10 */
  wary: { from: 3, least: 30, share: [0.3, 0.6], pull: 3, full: 0.5, fade: 0.2, sunless: 4, grow: [0.4, 0.15] },
  /* varied casting pays, quietly. of: how many of the last spells are looked at. With every one of them different, and none the spell being cast,
     it has this much more damage, reach and length of effect. The first few different ones count for little, so two spells in turn earn next to nothing */
  varied: { of: 5, power: 0.08, reach: 0.06, effect: 0.1 },
  /* the Drum toad. reach: how far its drum carries. haste: how much faster foes inside walk or fly. beat: seconds between two beats */
  drum: { reach: 115, haste: 1.4, beat: 1.1 },
  /* the Doorkeeper. stop: how much of a spell the door lets through. lip: how far above its middle a spell has to land to clear the door, in its own size */
  door: { stop: 0.25, lip: 0.3 },
  /* foes that wear runes to keep away. odds: the chance of each kind on a night, and again once one spell is cast too much, which counts for twice what it does in TUNE.wary. again: the chance of a second one then.
     keep: how much of a shunned spell a shell lets through. motes: how many a cast shakes loose, and spills: how many casts can */
  shy: { odds: [0.4, 1], again: 0.8, keep: 0.12, motes: 3, spills: 3 },
  /* foes that stay back and shoot. aim: seconds a Nightjar takes aim. flight: seconds its shot takes.
     fog: in fog, how common they all are beside other nights, and how far down the field they come, so they can be seen */
  far: { aim: 1.8, flight: 0.4, fog: 0.15, near: 0.5 },
  blown: 70 /* how far aside a hit blows a Thistledown */,
  wallEnd: 1.5 /* a conjured wall fades for this many seconds. Until then, casting its spell again only moves it */,
  /* the standing stones of Menhir. hear: how near a spell has to land for them to echo it. part: how strong the echo is. after: seconds until it comes */
  stones: { hear: 130, part: 0.4, after: 0.6 },
  /* what Glacier leaves. shards and harm: how many fly from it as it ends, and what each does. slick: seconds a foe that walks slides easily after it was hit.
     slide: how much farther it is thrown or pulled then, for the same give. Air alone can move it too */
  ice: { shards: 16, harm: 14, slick: 5, slide: 1.7 },
  /* Canyon. last: how long it stands. half: how far it runs to each side. fall: the harm as the ground opens. brink: seconds a foe that walks stops before it leaps.
     deep: how far it is across. near: how close a spell of one element has to land to fill it. full: how long it lasts at least once filled, and most: the longest in all.
     fill: what each element does to those at the edge or over it, again and again: its harm, and the rest as in a spell.
     great: how long the one across the whole field stands, and how much of the harm its filling does */
  canyon: {
    last: 12,
    half: 100,
    fall: 16,
    brink: 2.4,
    deep: 30,
    near: 46,
    full: 8,
    most: 20,
    great: { last: 10, part: 0.75 },
    fill: {
      E: [9, { burn: 6 }],
      F: [8, { chill: 0.6 }],
      S: [13, { kb: 8 }],
      G: [8, { lag: 1 }],
      Z: [9, { stun: 0.3 }],
      M: [8, { hush: 2 }],
      O: [10, { daze: 4 }],
      P: [4, { root: 0.8 }],
      I: [14, {}],
    },
  },
  /* Golem. last: how long it walks. pace: how fast. arm: how far it reaches. every: seconds between two blows. wide and harm: of one blow. more: seconds an echo adds */
  golem: { last: 18, pace: 70, arm: 26, every: 1.5, wide: 34, harm: 36, more: 3 },
  /* Hourglass. slow: seconds that foes go at a third of their pace. more: how many more seconds what weakens a foe lasts. A worn one or an echo gives only a part of it all */
  glass: { slow: 3, more: 4, echo: 0.3 },
  /* each foe a Rift takes keeps it open this many seconds more, and this many at most */
  rift: { more: 0.6, most: 4.2 },
  ordered: 1.25 /* how much stronger a spell is for having to be drawn in order */,
  /* spells that hold a rune in hand. shots: how many taps it lasts, and seconds. part: how strong each is, and twin: each rune of two thrown together. gap: seconds between two.
     more: how many an echo of the spell adds */
  hold: { shots: 6, last: 14, part: 1, twin: 0.75, gap: 0.25, more: 2 },
  /* Constructs, see WORKS. most: how many can stand at once, whatever they are. The oldest falls to make room. more: seconds an echo of the spell adds.
     anvil: how many times as long the next one stands after an Anvil. spun: seconds a Dynamo runs, and fast: how many times as fast they work meanwhile.
     foot: how near a heavy foe, an elder or a boss that walks has to come to knock one down.
     For each kind, last: how long it stands. every: seconds between two times it works. reach: how far. harm: how much each time.
     turret: part: how strong a throw is, from one alone and from one of three. twin: the same for each rune of two thrown together. apart: how far from the tap each of three stands.
     fan: half: how wide its wind is to each side. air, land: how much of its pace a foe keeps in it. pylon: join: how far apart two can be, line and jolt: what the lightning between them does.
     lodestone: wear: how many seconds each shot it takes costs it. mirror: part: how strong each beam it sends on is. trellis: far: how much farther the others near it reach */
  works: {
    most: 3,
    more: 3,
    anvil: 1.5,
    spun: 6,
    fast: 2,
    foot: 22,
    turret: { last: 14, every: 1.1, reach: 150, part: [1.1, 0.65], twin: 0.75, apart: 56 },
    brazier: { last: 14, every: 0.7, reach: 66, harm: 10, burn: 6 },
    cold: { last: 14, every: 0.7, reach: 84, harm: 6, chill: 0.55 },
    ballista: { last: 14, every: 2.4, reach: 240, harm: 48 },
    fan: { last: 12, reach: 260, half: 46, air: 0.1, land: 0.6 },
    pylon: { last: 14, every: 1.5, reach: 90, harm: 12, join: 200, line: 15, jolt: 0.25 },
    lodestone: { last: 20, every: 0.5, reach: 130, wear: 2 },
    mirror: { last: 18, reach: 20, part: 0.6 },
    trellis: { last: 18, reach: 100, far: 1.4 },
  },
  /* Bloom. open: how much farther a spell cast on it reaches, from the first moment and once it is open wide, after ripe seconds. near: how close the spell has to land.
     tinder: what it does to all that stand in it as it is lit */
  bloom: { open: [1.15, 1.4], ripe: 3, near: 44 },
  tinder: { harm: 60, burn: 20 },
  grow: 0.35 /* how much of its full size a patch that spreads begins with */,
  /* Hedge. wear: how much of itself it loses in a second to each foe that pushes, and heavy: how many foes a heavy one counts as. back: how much grows back in a second with none */
  hedge: { wear: 0.09, heavy: 3, back: 0.12 },
  /* Harvest. at: where its fruit grows along the wall. ripe: seconds until it can be picked, and last: until it is gone. mend: what each gives */
  fruit: { at: [0.1, 0.26, 0.74, 0.9], ripe: 3, last: 9, mend: 2 },
  cover: 8 /* the most health the wall can be lent until dawn */,
  /* Moongate. wait: seconds to choose where it leads, before it opens up the field by itself. mouth: its size. far: how far it can lead, and lead alone.
     most: how many foes it carries. last: how long it stays open. more: how many an echo of the spell adds */
  gate: { wait: 3, mouth: 38, far: 240, alone: 160, most: 8, last: 8, harm: 36, more: 2 },
  /* Wren's snares. most: how many can wait, and a new one takes the place of the oldest. mouth: how near a foe has to come.
     harm: how hard one hits with no wait at all, and after the whole wait, which is full seconds. It grows evenly between.
     A crowd leaves less time to plan, so it helps the snares that wait. crowd: how many foes it starts at, and where it is whole.
     haste, wide and reach: in a whole crowd, how many times as fast they charge, as wide their mouths are, and as far their spells reach */
  snare: { most: 3, mouth: 24, harm: [0.9, 1.5], full: 3, crowd: [3, 10], haste: 2.5, wide: 1.6, reach: 1.25 },
  /* foes dragged down or lifted up. last: for how long. fall: the harm when a lifted one drops. pace: how fast each goes meanwhile */
  flip: { last: 9, fall: 24, land: 0.75, air: 0.6 },
  /* spells that throw foes back share one wear: a second in a row throws half as far, a third not at all. Any other spell gives one step back,
     and so does a rest of this many seconds. Each foe can also only be thrown this far in all before it digs in */
  pushRest: 7,
  give: 240,
  bite: 1.4,
  dull: 0.35,
  niche: { up: 1.3, down: 0.8 } /* what a spell does to the foes it is best and worst against */,
  /* tags on foes, see TAGS. last: seconds a tag stays after its latest stack. most: the stacks that fill it. near, far: how far a reaction carries, and how much
     farther for each stack. What each stack does: slow: the share of its pace a Wet foe loses, grip: how much less a Grounded one is thrown or pulled,
     soft: how much softer a Dazzled one hits the wall, fuel: what a Burning one has left to burn, dark: seconds more of Moon's hold on a Shadowed one.
     Reactions: cool: how chilled steam leaves foes, blast: how far it throws, arc: the harm of lightning that runs on, draw: how much of the way the tide pulls,
     mud, pin: seconds, and how many more for each stack. Full tags: frozen, jolt, daze, lost: seconds, fall: seconds a flyer walks, and a walker stands, back: how fast a lost foe goes home.
     Plant and Metal: seed: how much longer each stack makes a root hold, root: seconds a full one does. drawn: how much farther each stack of Metal lets a foe be pulled. kindle: what a Seeded foe that is lit has to burn.
     rest: seconds after a hold before a tag or a Plant spell can hold that foe again */
  tag: {
    last: 8,
    most: 3,
    near: [44, 12],
    far: [90, 30],
    slow: 0.08,
    grip: 0.25,
    soft: 0.1,
    fuel: 3,
    dark: 1,
    cool: 0.45,
    blast: [34, 10],
    arc: 12,
    draw: 0.5,
    mud: [1, 1],
    pin: [0.5, 0.4],
    frozen: 1.5,
    jolt: 0.5,
    fall: [3, 1],
    lost: 2,
    back: 0.8,
    rest: 4,
    seed: 0.25,
    root: 1.5,
    drawn: 0.3,
    kindle: 14,
    spark: 0.6,
  },
  /* how much harm foes under Moon take, and under Dusk at full strength, which is cast to set up another spell.
     grow: how far on the way there it is in winter 0, and how much farther each winter until top */
  moon: { harm: 1.5, dusk: 2, grow: [0.5, 0.05], top: 1.5 },
  /* a tap with no rune drawn. harm: before the night and winter toughen it, as they do foes, and never less than a mote has. reach: how near a foe the finger has to land.
     gather: seconds until the next one has all its strength. One sooner is weaker by far, so tapping fast does less, not more */
  spark: { harm: 3, reach: 16, gather: 0.6 },
  /* a last hit of more than this many times a foe's whole health marks where it fell with a small explosion.
     Motes and spores, which any spell overwhelms, leave none. Only for show */
  overkill: 2,
  match: 2,
  miss: 0.6,
  clean: 0.25,
  cleanAt: 0.8 /* how well a rune has to be drawn to count as clean, from 0 to 1 */,
  rune: 0.16,
  find: { cast: 0.4, drop: 2.5 } /* seconds until Bram finds the next rune, after a cast and after throwing one away */,
  learn: 0.08,
  /* a rune to learn comes with the first of every few nights, on top of its gift, until the vigil holds all it can. A keeper who knows them all from the start has one raised instead, for the first few times */
  teach: { every: 2, raise: 3 },
  etch: 0.5,
  /* the Lantern Thief. burn: seconds one lantern stays lit, and the same once half its health is gone. warn: how long the next one flickers first.
     flinch: the share of its health that sends the light on early. spill: seconds between motes let out of dark lanterns */
  thief: { burn: [4.4, 3.4], warn: 1.2, flinch: 0.12, spill: 0.8, turn: [0.5, 0.75] },
  /* the Knot Weaver. tie: seconds before a knot pulls tight, and the same past half. open: how much of the usual opening a late and an early break give.
     climb: how far down the field a tight knot pulls it */
  weaver: { tie: [6, 4.6], open: [0.8, 1.25], climb: 0.05 },
  /* boss practice: how many seconds pass before the boss walks in */
  bout: 2.5,
  /* winter 0. Nights rise by step until they are as hard as night top of an ordinary vigil, and no further */
  zen: { step: 0.15, top: 2.5, gap: 1.6, speed: 0.75, light: 0.5 },
  tough: [0.7, 1, 1.15, 1.3, 1.46, 1.64, 1.84, 2.08, 2.42, 2.82, 3.3] /* by winter */,
  /* endless: after night 8 every eight nights are a round, and each round is the next winter, met with everything you have gathered.
     A round's foes start as if it were night from, rise by step a night, and start higher by more each round.
     Set so that a round is a little harder to come through than that same winter begun fresh. Past winter 10 a round is the next deep winter */
  round: { from: 4.8, step: 0.6, more: 1.4 },
  /* night events. from: the first night one can come. odds: the chance of one on any night after that. lift: how much stronger its runes are */
  event: { from: 2, odds: 0.16, lift: 0.3 },
  /* Spells of Sun alone are this much stronger at dusk and dawn and this much weaker at midnight. Spells of Moon alone are the other way round */
  tide: 0.3,
  untagged: 0.94 /* how much of their usual health foes have for a player whose tags and relics have not opened yet */,
  /* waves that wear no marks, on any night. odds: how much of the waves. ease: how much of that a vigil's first nights have, from the first.
     hp: how much of the usual health they have, since no rune hurts them twice as much */
  plain: { odds: 0.5, ease: [0, 0.5], hp: 0.7 },
  /* nights when one group of foes gathers, see HOSTS. winter, from: the first winter and night. odds: the chance of one on a night with no event.
     share: how much of the night is that group, and how much of it once a spell the group does not slip is cast far too much, which makes room for foes that do.
     mates: how much rarer foes that come along with a wave are. bare: the first winter in which the group wears no marks. gap: how much further apart its waves come then.
     wits: how hard spells hit it then, from the same one over and over to all different */
  host: { winter: 2, from: 3, odds: 0.7, share: [0.72, 0.5], mates: 0.4, bare: 5, gap: 1.25, wits: [0.55, 1.2] },
  /* relics, see RELICS. slots: how many can be worn in a vigil, which begins with one at most. top: the highest level. by: what each relic gives at each level.
     need: points from one level to the next. A pick is worth one, one more for each level the relic is behind the best, and one more for each round of eight nights before.
     row: spells in a row with no repeat that wake an antler, half: how far the stag reaches to each side, kb: how far it throws, after: seconds until the last spell lands again.
     rest: seconds until a bell can toll again, and rings: how long the silver one lasts. far: how far a bite carries, and waste: what a patient fang lets go to waste, as a share of a foe's health.
     after: seconds until the reflection comes. wait: seconds between two marked foes, and last: how long the mark stays */
  relic: {
    slots: 3,
    top: 5,
    need: [1, 2, 3, 4],
    stag: { by: [8, 10, 12, 14, 16], row: 5, half: 44, kb: 30, after: 0.3 },
    stag2: { by: [0.35, 0.43, 0.51, 0.59, 0.67] },
    stag3: { by: [2, 3, 4, 5, 6] },
    bell: { by: [0.6, 0.8, 1, 1.2, 1.4], rest: 12, rings: 4 },
    bell2: { by: [36, 46, 56, 66, 76] },
    bell3: { by: [0.12, 0.16, 0.2, 0.24, 0.28] },
    wyrm: { by: [0.4, 0.5, 0.6, 0.7, 0.8], far: 130, waste: 0.25 },
    wyrm2: { by: [0.25, 0.32, 0.39, 0.46, 0.53] },
    wyrm3: { by: [0.15, 0.2, 0.25, 0.3, 0.35] },
    mask: { by: [0.25, 0.3, 0.35, 0.4, 0.45], after: 0.35 },
    mask2: { by: [0.12, 0.16, 0.2, 0.24, 0.28] },
    mask3: { by: [0.25, 0.32, 0.39, 0.46, 0.53] },
    thief: { by: [0.6, 0.75, 0.9, 1.05, 1.2], wait: 9, last: 6 },
    thief2: { by: [0.25, 0.3, 0.35, 0.4, 0.45] },
    thief3: { by: [1.5, 2, 2.5, 3, 3.5] },
    weaver: { by: [2, 2.5, 3, 3.5, 4] },
    weaver2: { by: [0.4, 0.5, 0.6, 0.7, 0.8] },
    weaver3: { by: [0.12, 0.16, 0.2, 0.24, 0.28] },
  },
  /* what the feats ask for. from: the first night that counts for those an early night would give away */
  feat: { from: 7, flock: 7, keys: 2, runes: 12, pairs: 8, few: 3 },
  /* requests. open: how many at once. more: how much each level adds to the count, as a share of the first */
  asks: { open: 3, more: 1 },
  /* ribbons, which buy outfits. goal: for a night's goal. ask: for a request at level 1, and how many more for each level after */
  /* the town. depot: settlers for its Storehouse. grown: how many levels a district needs before its Tailor or Pet house can open */
  town: { depot: 4, grown: 6 },
  ribbon: { goal: 1, ask: [3, 1] },
  /* keepsakes beside buildings: what each kind in AIDS gives at its first level, and for each one after up to level top.
     out: how many can stand beside buildings at once in one town. most: the most that those which strengthen add to one building.
     raise and thrift count whole levels and settlers. light, mend and tune are for each time the building does its work, times its share in BELLS */
  aid: {
    out: 4,
    top: 5,
    most: 0.5,
    one: [0.2, 0.05],
    near: [0.08, 0.02],
    kind: [0.1, 0.025],
    raise: [1, 0.25],
    thrift: [1, 0.5],
    light: [0.5, 0.125],
    mend: [0.06, 0.015],
    tune: [0.01, 0.0025],
  },
  /* how many of the known runes one night's seals and marks draw on: few in the first winters, most from the winter named in from */
  nightRunes: { few: 3, most: 4, from: 4 },
};
/* ---------- constructs: what Metal builds ----------
   Each stands where it was put and works by itself, by its kind. What they do is in moveWork, and their numbers in TUNE.works. rune: the sign on it, where it throws none */
const WORKS = {
  turret: {},
  brazier: { rune: 'E' },
  cold: { rune: 'F' },
  ballista: { rune: 'S' },
  fan: { rune: 'G' },
  pylon: { rune: 'Z' },
  lodestone: { rune: 'M' },
  mirror: { rune: 'O' },
  trellis: { rune: 'P' },
};
/* ---------- tags: what a spell leaves on a foe ----------
   Named by the rune that leaves it. Gale leaves none. A foe wears one kind at a time, and each different spell of its element adds a stack.
   d: its sign, drawn in a square of 24. text: what it does by itself, more with each stack. full: the name of what the last stack sets off, and then does */
const TAGS = {
  E: {
    name: 'Burning',
    d: 'M12 1c1 6 7 8 7 14a7 7 0 0 1-14 0c0-3 2-5 3-7 1 2 2 3 3 3 1-4 0-7 1-10z',
    text: 'Each stack feeds the fire',
    full: ['Ablaze', 'If it falls, its fire jumps to the nearest foe'],
  },
  F: {
    name: 'Wet',
    d: 'M12 1c3 7 7 10 7 15a7 7 0 0 1-14 0c0-5 4-8 7-15z',
    text: 'Each stack slows it',
    full: ['Frozen', 'It stands still for a moment, then is dry'],
  },
  Z: {
    name: 'Charged',
    d: 'M14 1 4 14h7l-2 9 11-14h-7z',
    text: 'Does nothing until something sets it off',
    full: ['Overload', 'A jolt stops every foe near for a moment'],
  },
  S: {
    name: 'Grounded',
    d: 'M2 20 5 9l7-5 7 4 3 12z',
    text: 'Each stack makes it harder to throw or pull',
    full: ['Toppled', 'A flyer has to walk, and a walker stops'],
  },
  O: {
    name: 'Dazzled',
    d: 'M12 1l2.500 6 6-2.500-2.500 6 5 1.500-5 2 2.500 5.500-6-2.500L12 23l-2.500-6-6 2.500L6 14l-5-2 5-1.500-2.500-6 6 2.500z',
    text: 'Each stack makes it hit the wall softer',
    full: ['Blinded', 'Its next blow at the wall misses'],
  },
  M: {
    name: 'Shadowed',
    d: 'M15 2a10 10 0 1 0 7 15A9 9 0 0 1 15 2z',
    text: 'Each stack makes the hold of Moon last longer',
    full: ['Lost', 'It wanders back the way it came'],
  },
  P: {
    name: 'Seeded',
    d: 'M12 23V13C5 13 3 8 3 3c6 0 9 3 9 8 0-4 3-7 9-7 0 5-3 9-8 9v10z',
    text: 'Each stack makes the next root hold longer',
    full: ['Rooted', 'It stands fast for a moment, if it walks'],
  },
  I: {
    name: 'Magnetized',
    d: 'M3 3h6v9a3 3 0 0 0 6 0V3h6v9a9 9 0 0 1-18 0z',
    text: 'Lightning leaps to it first, and each stack makes it easier to pull',
    full: ['Drawn in', 'It is dragged to your nearest construct'],
  },
};
/* What happens when a spell meets a tag. Any two not listed do nothing special, and the new tag takes the place of the old.
   on: the tag, then the element of the spell. keeps: the tag stays on. bad: it costs the player. More stacks reach farther or last longer, and never hit harder */
const REACTIONS = {
  steam: {
    name: 'Steam',
    on: ['EF', 'FE'],
    text: 'The fire goes out. Foes near slow and lose their aim',
  },
  blast: { name: 'Blast', on: ['EZ', 'ZE'], text: 'Throws back foes near, but not Grounded ones' },
  conduct: { name: 'Conduct', on: ['FZ', 'ZF'], text: 'Lightning runs on to other Wet foes' },
  mud: { name: 'Mud', on: ['FS', 'SF'], text: 'A walker wades at a third of its pace' },
  pin: { name: 'Pin', on: ['ZS', 'SZ'], text: 'The foe is held still' },
  spread: { name: 'Spread', on: ['EG', 'FG', 'PG'], keeps: 1, text: 'Wind carries the tag to foes near' },
  tide: { name: 'Tide', on: ['FM'], keeps: 1, text: 'Other Wet foes are drawn to this one' },
  kindle: { name: 'Kindle', on: ['PE'], text: 'This foe and every Seeded one near catch fire' },
  water: { name: 'Water', on: ['PF'], keeps: 1, text: 'It grows by one more stack' },
  glare: { name: 'Glare', on: ['FO'], text: 'Light off the water dazzles foes near' },
  clear: {
    name: 'Clear',
    on: ['MG', 'MO', 'OM'],
    bad: 1,
    text: 'Wind or light ends the dark, and dark the light',
  },
};
const REACTS = Object.fromEntries(Object.entries(REACTIONS).flatMap(([id, r]) => r.on.map(k => [k, id])));
/* Named spells act by their theme where their runes do not say it: an even mix, or a main rune that is not what the spell is about.
   meets: the elements a tag reacts with. leaves: the tags it leaves, one after the other. Most do both with one element */
const THEMES = {};
for (const [meets, l, leaves = meets] of [
  ['E', 'ES EG EZ EM EO EGZ EGO ESG EMO EMM EI'],
  ['F', 'EF FS FG FM FSM EEF FI'],
  ['Z', 'FZ GZ FGZ GGZZ ZI IIZ'],
  ['S', 'SG SZ SM EFS SZM GSM EESS SSGG SI'],
  ['G', 'GM GO MSG EFSG GI'],
  ['M', 'ZM FFMM MI'],
  ['P', 'SP GP ZP MP SSP'],
  ['O', 'FO ZO MO FMO EEOO SSOO'],
  ['EF', 'EEFF'],
  ['FZS', 'EFSGZ', ''],
  ['', 'SO IEFZ MZZM SMMOO EP FP OP OOP OI PI'],
])
  for (const k of l.split(' ')) THEMES[spellKey(k)] = { meets, leaves };
/* The elements a chain acts as. One with no name of its own goes by the rune it holds most of. In a tie each of them can react, and the last one drawn is left.
   drawn: its runes in the order they were drawn */
function actsAs(k, drawn = k) {
  if (THEMES[k]) return THEMES[k];
  const n = r => k.split(r).length,
    most = Math.max(...[...k].map(n)),
    meets = [...new Set(k)].filter(r => n(r) === most).join('');
  return { meets, leaves: [...drawn].reverse().find(r => meets.includes(r)) };
}
const calmOf = (l, n) => l[n - 1] || 1;
/* how far a night has fewer and tougher foes, from 0 to 1 */
const crowdOf = n => (zen() ? 0 : (TUNE.crowd.ease[n - 1] ?? 1) * (WI(2) ? 1 : TUNE.crowd.first)),
  toughOf = (t, n) => (FOES[t].w ? 1 + TUNE.crowd.tough[+!isSlight(t)] * crowdOf(n) : 1);
const roundOf = n => Math.floor((n - 1) / 8);
/* how hard a night is, in nights of an ordinary vigil */
const dread = n => {
  if (zen()) return Math.min(TUNE.zen.top, 1 + (n - 1) * TUNE.zen.step);
  const r = roundOf(n),
    q = TUNE.round;
  return r < 1 ? n : q.from + ((n - 1) % 8) * q.step + (r - 1) * q.more;
};
const hpAt = n =>
  Math.pow(TUNE.hp, Math.min(n, 8) - 1) *
  (1 + TUNE.hpAdd * (n - 1)) *
  Math.pow(TUNE.late, Math.max(0, n - 8)) *
  (WI(10) ? 1 + RULE.tough() * (n - 1) : 1) *
  TUNE.tough[G?.winter ?? 1];

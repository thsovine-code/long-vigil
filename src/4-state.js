/* ---------- saved data: this browser, plus the player's private row when signed in ---------- */
const KEY = 'long-vigil-v1',
  VER = 1;
const OPT = {
  mus: 0.8,
  fx: 0.8,
  soft: false,
  bright: false /* keep the field from growing dark */,
  tap: false,
  names: true,
  buzz: true,
  share: null /* until the player is asked */,
};
let save = {
  total: 0,
  builds: null,
  build: 0,
  treeT: 0,
  log: [],
  runs: [],
  daily: {},
  nick: '',
  pid: '',
  unsent: [],
  ends: [],
  cpD: null,
  book: {},
  feats: {} /* each feat done, and the highest winter it was done in */,
  asks: {} /* how far along each request is */,
  met: 0 /* how many nightly goals have been met */,
  relics: {} /* the level of each relic won. What comes after the point is the way gone toward the next */,
  relic: '' /* the one vigils begin with */,
  bought: {} /* the pieces of outfits that are owned */,
  made: {
    name: '',
    runes: 'EFS',
    slots: [],
    t: 0,
  } /* the player's own mage: name, runes, the spells they vary, and when that was last changed */,
  aside: '' /* the runes a mage who knows them all leaves behind, the last chosen first */,
  looks: {} /* what each keeper wears, by slot, and when that was last changed (t) */,
  drill: {} /* the last few practice strokes of each rune, out of 100 */,
  beat: 0,
  wins: {} /* who has won each winter */,
  winter: 1,
  keeper: 'hazel',
  mute: false,
  seen: {},
  cp: null,
  backed: null,
  nudged: 0,
  opt: { ...OPT },
};
try {
  Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}'));
} catch {}
save.opt = { ...OPT, ...(save.opt || {}) };
/* the hints seen in a save. Sorrel once came at winter 3 and now comes last, so a save from before that keeps them. order: this has been looked at */
const seenOf = ({ seen, beat, total, runs }) => ({
  ...(!seen?.order && beat >= 3 && { sorrel: 1 }),
  /* in a save from before things opened winter by winter, all of it was open from the start and stays so */
  ...(!seen?.pace && (total > 0 || runs?.length) && { all: 1 }),
  ...seen,
  order: 1,
  pace: 1,
});
save.seen = seenOf(save);
const soft = () => calm || save.opt.soft;
const keep = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(save));
  } catch {}
};
/* the best vigils, each once, as far as it ever got */
const topRuns = l =>
  [
    ...new Map(
      l
        .filter(r => r && Number.isFinite(r.d))
        .sort((a, b) => a.d - b.d)
        .map(r => [r.id, r]),
    ).values(),
  ]
    .sort((a, b) => b.d - a.d)
    .slice(0, 8);
/* a hint shown once ever. A test keeps its own list, so it uses none of them up */
const once = k => {
  const s = G?.test ? G.test.seen : save.seen;
  if (s[k]) return false;
  s[k] = 1;
  if (!G?.test) keep();
  return true;
};
/* in a test every spell is known by name. Practice against a boss keeps unfound ones a surprise */
const knows = k => !!((G?.test && !G.test.solo) || save.book[pageOf(k)] || G?.slots.includes(k));
/* a secret keeper is found once, and kept with the hints already seen, so it travels with their progress */
const hidden = id => !!KEEPERS[id].secret && !save.seen[id],
  locked = id => hidden(id) || (KEEPERS[id].need > save.beat && !save.seen[id]),
  /* in the order they come, then a secret one, and last the one the player makes */
  keepersKnown = () =>
    Object.entries(KEEPERS)
      .filter(([id]) => !hidden(id))
      .sort(([, a], [, b]) => (a.made || 0) - (b.made || 0) || (a.secret || 0) - (b.secret || 0) || a.need - b.need);
/* the bosses this player has met. Kept with the hints already seen, so it travels with their progress */
const met = k => !!save.seen['met' + k];
/* saves from before this was written down, going only by what is sure: through winter 3 the stag comes on night 4,
   and the other three first bosses by night 16. Later winters may bring others */
const recallBosses = () => {
  const far = w => Math.max(0, ...save.runs.filter(r => r.w <= w).map(r => r.n)),
    cp = save.cp,
    was =
      cp?.bosses && cp.winter <= 3
        ? cp.bosses.slice(0, Math.floor((cp.at === 'night' ? cp.night - 1 : cp.night) / 4))
        : [];
  if (save.beat || far(3) >= 4) was.push('stag');
  if (far(2) >= 16) was.push('bell', 'wyrm', 'mask');
  for (const r of save.log || []) was.push(...Object.keys(r.hurt || {}).filter(k => FOES[k]?.boss === 1));
  for (const k of was) save.seen['met' + k] = 1;
};
const topWinter = () => Math.min(TOP, (save.beat || 0) + 1),
  found = () => SPELL_KEYS.filter(k => save.book[k]).length;
/* all progress worth taking to another device */
const progress = () => ({
  v: VER,
  runs: save.runs,
  book: save.book,
  feats: save.feats,
  asks: save.asks,
  met: save.met,
  relics: save.relics,
  relic: save.relic,
  bought: save.bought,
  looks: save.looks,
  made: save.made,
  beat: save.beat | 0,
  wins: save.wins,
  seen: save.seen,
  total: Math.floor(save.total || 0),
  builds: save.builds,
  build: save.build | 0,
  daily: save.daily || {},
  nick: save.nick || '',
});
/* what the player's private row holds */
const record = () => ({ ...progress(), treeT: save.treeT || 0, log: save.log || [] });
let cloud = null,
  store0 = null,
  me = null;
const push = () => {
  keep();
  cloud?.set(record()).catch(() => {});
};
/* the relic a save begins its vigils with. A code can come from anyone, so only what is known gets through */
const relicOf = k => (typeof k === 'string' && Object.hasOwn(RELICS, k) ? k : '');
const lastRuns = l =>
  [...new Map(l.filter(q => q && q.id).map(q => [q.id, q])).values()].sort((a, b) => a.at - b.at).slice(-30);
/* the feats or requests of two saves together, each as far along as either has it */
const furthest = (all, a = {}, b = {}) =>
  Object.fromEntries(
    Object.keys(all)
      .map(k => [k, Math.max(+a[k] || 0, +b[k] || 0)])
      .filter(q => q[1]),
  );
/* the pieces of outfits, and those of them that a save owns */
const PIECES = Object.entries(OUTFIT).flatMap(([slot, s]) =>
    Object.entries(s.l).map(([id, p]) => ({ ...p, id, slot })),
  ),
  boughtOf = d => Object.fromEntries(PIECES.filter(p => d?.[p.id]).map(p => [p.id, 1]));
/* what each keeper, and each friend, wears in two saves together, whichever was changed last. A code can come from anyone, so only what is known gets through */
const looksOf = (a, b) =>
  Object.fromEntries(
    [...Object.keys(KEEPERS), ...Object.keys(OUTFIT.pal.l)]
      .map(id => [
        id,
        [a?.[id], b?.[id]].filter(q => q && typeof q === 'object').sort((x, y) => (+y.t || 0) - (+x.t || 0))[0],
      ])
      .filter(q => q[1])
      .map(([id, q]) => [
        id,
        {
          t: clamp(Math.floor(+q.t || 0), 0, 1e14),
          ...Object.fromEntries(
            Object.keys(OUTFIT)
              .filter(s => typeof q[s] === 'string' && Object.hasOwn(OUTFIT[s].l, q[s]))
              .map(s => [s, q[s]]),
          ),
        },
      ]),
  );
/* a name for the player's own mage. It is shown inside the page, so it holds only letters, numbers and a few signs */
const nameFrom = t =>
  [
    ...String(t ?? '')
      .replace(/[^\p{L}\p{M}\p{N} '\u2019-]/gu, '')
      .replace(/ +/g, ' ')
      .trimStart(),
  ]
    .slice(0, TUNE.made.name)
    .join('');
/* whether a rune can be learned yet. In the daily, where everyone is offered the same, and in a test vigil they all can */
const isOpen = r => (save.beat || 0) >= (RUNES[r].after || 0),
  openRunes = () => [...ORDER].filter(r => G?.daily || G?.test || isOpen(r));
/* whether a part of the game has opened for this player, see OPENS, and whether it is in play. The daily and a test vigil hold everything,
   but practice against a boss goes by what its player knows */
const opened = k => !!save.seen.all || (save.beat || 0) >= OPENS[k].after,
  inPlay = k => !!G?.daily || !!(G?.test && !G.test.solo) || opened(k);
/* the runes left behind by a mage who knows them all: as many as a vigil has no room for, whatever a save says. shut: those that cannot come along yet */
const asideOf = (l, shut = [...ORDER].filter(r => !isOpen(r))) =>
  [...new Set([...shut, ...[...String(l)].filter(r => ORDER.includes(r)), ...'PIG', ...ORDER])].slice(
    0,
    ORDER.length - TUNE.runes,
  );
const packOf = (l, shut) => [...ORDER].filter(r => !asideOf(l, shut).includes(r)).join('');
/* whether this vigil can take in no more runes */
const runesFull = () => G.runes.length >= TUNE.runes;
/* the spells these runes can vary */
const variable = runes => Object.keys(VARIANTS).filter(k => [...k].every(r => runes.includes(r)));
/* the player's own mage out of two saves, whichever was changed last. A code can come from anyone, so only what is known gets through */
const madeOf = (a, b) => {
  const [q = {}] = [a, b].filter(q => q && typeof q === 'object').sort((x, y) => (+y.t || 0) - (+x.t || 0)),
    own = [...new Set(String(q.runes))].filter(r => ORDER.includes(r)).join(''),
    runes = own.length === TUNE.made.runes ? own : 'EFS';
  return {
    name: nameFrom(q.name),
    runes,
    slots: variable(runes)
      .filter(k => Array.isArray(q.slots) && q.slots.includes(k))
      .slice(0, TUNE.made.slots),
    t: clamp(Math.floor(+q.t || 0), 0, 1e14),
  };
};
/* who has won each winter, in all of these saves together. A code can come from anyone, so only what is known gets through */
const winsOf = (...l) =>
  Object.fromEntries(
    Array.from({ length: TOP }, (_, i) => i + 1)
      .map(w => [w, Object.keys(KEEPERS).filter(k => l.some(q => Array.isArray(q?.[w]) && q[w].includes(k)))])
      .filter(q => q[1].length),
  );
/* the winters a vigil won: one for every eight nights kept, from the one it began in */
const winsIn = ({ k, w, n }) =>
  Object.fromEntries(
    Array.from({ length: Math.floor(n / 8) }, (_, i) => w + i)
      .filter(q => w && q <= save.beat)
      .map(q => [q, [k]]),
  );
/* brings in the progress of another save, the further along of the two each time, so nothing here is lost. The town is chosen where this is called */
function join(d) {
  save.total = Math.max(save.total || 0, +d.total || 0);
  save.runs = topRuns([...save.runs, ...(d.runs || [])]);
  for (const k in d.book) save.book[k] = Math.max(save.book[k] || 0, d.book[k]);
  save.book = nowKeys(save.book);
  save.feats = furthest(FEATS, save.feats, d.feats);
  save.asks = furthest(ASKS, save.asks, d.asks);
  save.met = Math.max(save.met, +d.met || 0);
  save.relics = furthest(RELICS, save.relics, d.relics);
  save.relic = relicOf(save.relic) || relicOf(d.relic);
  save.bought = { ...save.bought, ...boughtOf(d.bought) };
  save.looks = looksOf(save.looks, d.looks);
  save.made = madeOf(save.made, d.made);
  save.beat = Math.max(save.beat || 0, +d.beat || 0);
  save.wins = winsOf(save.wins, d.wins);
  save.seen = { ...seenOf(d), ...save.seen };
  save.daily = { ...d.daily, ...save.daily };
  if (!save.nick && typeof d.nick === 'string') save.nick = d.nick.slice(0, 16);
}
/* vigils from before the skill tree count toward its points */
function tidy() {
  save.runs = topRuns(save.runs || []);
  save.total = Math.max(
    save.total || 0,
    save.runs.reduce((n, r) => n + r.d, 0),
  );
  /* wins from before they were written down, as far as the vigils still remembered tell */
  save.wins = winsOf(save.wins, ...[...save.runs, ...(save.log || []).filter(q => !q.dy)].map(winsIn));
  save.builds = cleanBuilds(save.builds);
  save.build = clamp(save.build | 0, 0, 2);
  save.winter = Number.isFinite(save.winter) ? clamp(save.winter | 0, 0, topWinter()) : 1;
  save.relic = relicOf(save.relic);
  save.made = madeOf(save.made);
  save.aside = asideOf(save.aside || '').join('');
  save.book = nowKeys(save.book);
  recallBosses();
  if (!KEEPERS[save.keeper] || locked(save.keeper)) save.keeper = 'hazel';
}
(async () => {
  try {
    if (!window.claude?.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    const doc = db.doc('data/users/' + id + '/vigil'),
      s = await doc.get();
    if (!s.exists && s.metadata?.fromCache) return;
    cloud = doc;
    store0 = db;
    me = id;
    const d = s.exists ? s.data() : {};
    join(d);
    save.log = lastRuns([...(Array.isArray(d.log) ? d.log : []), ...(save.log || [])]);
    if (d.builds && ((d.treeT || 0) > (save.treeT || 0) || !save.builds?.some(b => idsOf(b?.r).length))) {
      save.builds = d.builds;
      save.build = d.build | 0;
      save.treeT = d.treeT || 0;
    }
    tidy();
    keep();
    if (phase === 'title') showTitle();
    const now = record();
    if (
      save.runs.length &&
      JSON.stringify(now) !== JSON.stringify(Object.fromEntries(Object.keys(now).map(k => [k, d[k]])))
    )
      push();
  } catch {}
})();

/* ---------- field size ---------- */
const cv = $('#stage');
const stage = cv.getContext('2d');
let c = stage; /* swapped for a moment when a small picture is drawn for a sheet */
let W = 400,
  H = 760,
  S = 1,
  OX = 0,
  VW = 400;
function fit() {
  const w = innerWidth || 400,
    h = innerHeight || 760,
    d = Math.min(devicePixelRatio || 1, 2),
    ow = W,
    oh = H;
  S = Math.min(w / 400, h / 680);
  VW = w / S;
  H = h / S;
  W = clamp(VW, 400, 480);
  OX = (VW - W) / 2;
  cv.width = w * d;
  cv.height = h * d;
  S *= d;
  if (G) {
    G.y = homeY();
    for (const l of [
      G.foes,
      G.zones,
      G.falls,
      G.walls,
      G.works,
      G.fruit,
      G.gates,
      G.gates.map(g => g.to).filter(Boolean),
      [G.golem].filter(Boolean),
    ])
      for (const f of l) {
        /* a foe also sways about a line, and a boss about a height */
        for (const k of ['x', 'x0']) if (f[k] !== undefined) f[k] *= W / ow;
        for (const k of ['y', 'base']) if (f[k] !== undefined) f[k] *= H / oh;
      }
  }
  land.now = null;
}
const homeY = () => H - Math.max(146, H * 0.207),
  horizon = () => H * (phase === 'title' ? 0.54 : 0.235);

/* ---------- run state ---------- */
/* G.flame and G.max are how much the town wall holds, now and at most. The names are from the first version, and saved runs still use them */
let G = null,
  phase = 'title',
  T = 0,
  uid = 0,
  shake = 0;
const has = k => G.gifts[k] || 0,
  keeper = () => KEEPERS[G?.keeper] || KEEPERS.hazel;
/* mends the wall, between nights or with the first Harvest of one */
const mend = n => {
  n *= (WI(3) ? RULE.mend() : 1) * (1 + pp('mendT'));
  G.flame = Math.min(G.max, G.flame + n);
  if (n >= 1.5) fx('text', W / 2 + 34, G.y - 40, { s: '+' + Math.round(n), c: RUNES.O.c, l: 0.9 });
};
const ward = n => {
  G.ward = Math.min(3, G.ward + n);
};
const maxFlame = () =>
  pk.ember
    ? 1
    : Math.round(
        Math.max(20, (keeper().flame || 100) + 20 * has('wick') + pv('f1') - (WI(9) ? RULE.wall() : 0)) *
          (1 + pp('bonfire')),
      );
const hCap = () => (pk.bonfire ? 3 : pk.cresc ? 9 : 5 + pv('top'));
const tune = n => {
  G.harmony = Math.min(
    Math.max(hCap(), G.harmony),
    G.harmony + n * (1 + 0.4 * has('harmony') + pp('h1')) * (pk.cresc ? 2 : 1),
  );
};
/* how strong a relic is in this vigil, or 0. wears: whether any version of a boss's relic is worn */
const relic = k => TUNE.relic[k].by[G.relics[k] - 1] || 0,
  wears = b => Object.keys(G.relics).some(k => RELICS[k].of === b);
/* a building has done its work. A keepsake beside it may give something for that */
const rung = id => {
  if (!pb[id]) return;
  const [p, n] = pb[id];
  if (p === 'light') gain(n);
  if (p === 'mend') G.stone += n;
  if (p === 'tune') tune(n);
};
/* what a winter does to light */
const winterMul = (w = winterNow()) =>
  w ? 1 + 0.1 * (Math.min(w, 10) - 1) + TUNE.deepLight * Math.max(0, w - 10) : TUNE.zen.light;
const lightMul = () =>
  winterMul() *
  ({ glade: 0.6, ruins: 2.5, gale: 2 }[G.path] || 1) *
  (1 + pp('far')) *
  (G.path === 'glade' ? 1 : 1 + pp('wayL'));
/* a daily is the same for everyone: who keeps watch, the winter, one gift, the town, and everything each night brings */
const dayKit = date => {
  const r = seedR(hashOf(date + ' kit')),
    k = Object.keys(KEEPERS).filter(q => !KEEPERS[q].secret && !KEEPERS[q].made),
    who = k[(r() * k.length) | 0],
    g = Object.keys(GIFTS).filter(q => !GIFTS[q].rare && !GIFTS[q].ok && helps(q, KEEPERS[who]));
  const winter = TUNE.daily.from + ((r() * TUNE.daily.span) | 0),
    gift = g[(r() * g.length) | 0],
    ends = Object.keys(NODE).filter(id => rim(id) && (id !== 'callig' || inks(KEEPERS[who])));
  return { keeper: who, winter, gift, end: ends[(r() * ends.length) | 0] };
};
/* in a daily, chance runs from the date */
const fair = (key, fn) => (G.daily ? withSeed(G.seed ^ hashOf(key), fn) : fn());
/* all that belongs to one night, as each night begins */
const atDusk = () => ({
  rest: 0 /* seconds until another rune can be tapped */,
  queued: '' /* the rune tapped before then */,
  findT: TUNE.find.cast /* seconds until the next rune is found */,
  foes: [],
  zones: [],
  falls: [],
  walls: [],
  golem: null /* the one that walks for you */,
  works: [] /* the constructs that stand, the oldest first */,
  anvil: 0 /* whether the next one will stand longer */,
  spun: 0 /* seconds left of a Dynamo */,
  fruit: [] /* what grows along the wall */,
  sown: 0 /* whether the harvest that mends the wall has been sown tonight */,
  cover: 0 /* what the wall can take before it is harmed, until dawn */,
  gates: [],
  snares: [] /* spells that wait for a foe, the oldest first */,
  crowd: 0 /* how much of a crowd is on the field, for the snares, from 0 to 1 */,
  swell: 1 /* how much farther the snare going off now reaches */,
  inHand: null /* the rune a tap throws, and how many are left */,
  waves: [],
  darts: [],
  shots: [],
  later: [],
  chain: [],
  clock: 0,
  still: 0,
  nightCasts: 0,
  sparked: 0 /* foes felled by a tap with no rune */,
  elderDown: 0,
  last: ['', ''],
  ghost: null,
  lesson: 0,
  grew: 0,
  row: [],
  deep: [],
  worn: {},
  tonight: {},
  recent: [] /* the last few spells cast, newest first */,
  varied: 0 /* how varied they were for the spell just cast */,
  push: 0,
  pushT: -99,
  mood: null /* how the last reaction went, for the keeper to show */,
  told: 0 /* the night a tag was last explained */,
  named: {} /* how often each reaction has been named over a foe */,
  orders: new Map() /* the runes of each cast as they were drawn, by its number */,
  cleanN: 0,
  songs: 0,
  pairs: 0,
  tolls: 0,
  shaken: 0,
  joint: new Map() /* the joined strokes in each cast */,
  struck: new Set() /* the casts that hurt a foe or opened a seal */,
  opening: null /* the last cast to open a seal, and how many it opened */,
  dusk: { drawn: G.drawn, kills: G.kills, reached: G.reached },
  fullT: 0,
  castT: -9,
  sparkT: -9,
  tollT: -99 /* when a bell last rang */,
  keen: 0 /* whether a Patient fang has readied the next spell */,
  lampT: TUNE.relic.thief.wait / 2 /* seconds until a lantern marks a foe */,
  door: 0,
  windy: 0,
  emberT: [],
});
function fresh(cp, test, daily) {
  /* a vigil left under way may have buildings that have gone since. What they did for it is done */
  if (cp) cp.nodes = Object.fromEntries(Object.entries(cp.nodes || {}).filter(([id]) => NODE[id]));
  const day = daily ? dayKit(daily) : null,
    plain = daily || (test && !test.town) /* nothing of the player's own comes along */,
    nodes = cp ? cp.nodes : day ? fullTown(day.end) : plain ? {} : { ...build().r };
  if (test?.mark) {
    for (const id of rimsOf(nodes)) delete nodes[id];
    if (test.mark !== 'none') nodes[test.mark] = 3;
  }
  const by = cp ? cp.by || {} : !day && idsOf(nodes).length ? { ...build().by } : {};
  pk = { ...nodes };
  pa = aids({ r: nodes, by });
  pb = bells({ r: nodes, by });
  const who = test ? test.keeper : day ? day.keeper : save.keeper,
    k = KEEPERS[cp ? cp.keeper : who] || KEEPERS.hazel;
  G = Object.assign(
    {
      night: 1,
      light: 0,
      time: 0,
      kills: 0,
      seals: 0,
      casts: 0,
      clean: 0,
      drawn: 0,
      keeper: who,
      winter: test ? test.winter : day ? day.winter : save.winter,
      test: test || 0,
      daily: daily || '',
      seed: daily ? hashOf(daily) : (Math.random() * 2 ** 31) | 0,
      goal: null,
      first: 0,
      past: 0,
      rid: Date.now().toString(36) + ((Math.random() * 1296) | 0).toString(36),
      banked: 0,
      won: 0,
      flame: 999,
      max: 100,
      /* everyone's daily leaves the same runes behind */
      runes: [
        ...(k.packs && daily
          ? packOf(
              withSeed(hashOf(daily + ' aside'), () => mix(ORDER).join('')),
              [],
            )
          : k.runes),
      ],
      slots: k.made ? [...save.made.slots] : [] /* the spells cast as their variations */,
      lv: {},
      gifts: Object.fromEntries((k.start || []).map(g => [g, 1])),
      etch: {},
      cap: k.cap || 3,
      brim: 0 /* growths the chain has turned down */,
      harmony: 1,
      ward: 0,
      rolls: 2,
      path: 'moor',
      next: 'moor',
      rare: 0,
      used: {},
      fresh: null,
      bosses: null,
      found: [],
      hurt: {},
      spare: 0,
      nodes,
      by,
      town: null,
      relics: {} /* the relics worn, and their levels */,
      hoard: {} /* the same for every relic in hand this vigil: the one it began with, and those won since */,
      trophy:
        null /* what the last boss left: whose it is, the night, and the version marked to be taken, until it has been */,
      habit: {} /* how many runes went into each spell this winter */,
      trace: [],
      feats: [],
      asks: [],
      met: [] /* the nights whose goal was met */,
      /* gifts taken, and foes that reached the wall. A vigil saved before these were counted cannot say, so it is not taken for none */
      taken: cp ? 1 : 0,
      reached: cp ? 1 : 0,
    },
    cp ? JSON.parse(JSON.stringify(cp)) : {},
  );
  Object.assign(G, {
    ...atDusk(),
    y: homeY(),
    fx: [],
    plan: [],
    len: 30,
    cast: 0,
    stone: 0 /* what a keepsake adds to the next dawn's mending */,
    slow: 1,
    end: 0,
  });
  for (const d of ['used', 'etch']) G[d] = nowKeys(G[d]);
  for (const o of G.offers?.offers || []) if (o.t === 'etch') o.k = nowKey(o.k);
  if (!G.trophy?.of) G.trophy = null; /* from when a boss gave its relic by itself */
  /* a vigil saved before endless had rounds moves on to the winter its night belongs to */
  if (!G.first && !zen()) {
    G.first = G.winter;
    const r = test ? 0 : roundOf(G.night);
    G.past = Math.max(0, G.winter + r - 10);
    G.winter = Math.min(10, G.winter + r);
  }
  /* the town you see is your own, even on a vigil its buildings sit out */
  G.town = idsOf(G.nodes).length ? G.nodes : build().r;
  if (day && !cp) G.gifts[day.gift] = (G.gifts[day.gift] || 0) + 1;
  if (!G.bosses) G.bosses = fair('bosses', () => ['stag', ...mix(['bell', 'wyrm', 'mask'])]);
  if (!cp && !plain && save.relics[save.relic]) {
    G.hoard = { [save.relic]: levelOf(save.relic) };
    G.relics = { ...G.hoard };
  }
  if (!cp) {
    G.rolls += pv('roll');
    G.harmony = 1 + pv('start');
    if (pk.breath) growChain();
    if (pk.known && !runesFull()) {
      const l = openRunes().filter(q => !G.runes.includes(q));
      if (l.length) G.runes.push(fair('tutor', () => pick(l)));
    }
    if (!daily && pk.depot) kitOf(build().kit)?.[3]();
    if (pk.ember) G.ward = 3;
  }
  if (test) outfit(test);
  G.max = maxFlame();
  G.flame = Math.min(G.flame, G.max);
}
/* the chain holds one more, or its spells grow stronger where it holds all it ever will */
function growChain() {
  const most = chainMost(keeper());
  if (G.cap < most) G.cap++;
  else G.brim = Math.min(CHAIN_MOST - most, G.brim + 1);
}
/* a believable vigil to join at a later night: the gifts someone might have taken on the way */
function outfit(t) {
  if (t.runes === 'all') G.runes = [...ORDER];
  for (let q = 1; q < t.night; q++) {
    G.night = q;
    learns = makeTeach();
    if (learns.length) take(learns[0]);
    take(pick(makeOffers()));
    if (bossNight(q)) growChain();
    for (const k of G.runes) G.used[k + k] = (G.used[k + k] || 0) + 1;
  }
  G.night = t.night;
  G.next = t.path;
  G.fresh = null;
  G.used = {};
  G.harmony = Math.min(3, 1 + t.night * 0.15);
  if (t.chain) G.cap = Math.min(t.chain, chainMost(keeper()));
}
/* each round of endless is the next winter. Winter 0 stays as it is */
function deepen() {
  if (zen()) return;
  G.habit = {};
  if (G.winter < 10) G.winter++;
  else G.past++;
}
/* what you build at a victory comes along, apart from the buildings that only help at the start of a vigil */
function retown() {
  if (G.daily || (G.test && !G.test.town)) return;
  G.nodes = { ...build().r };
  G.by = { ...build().by };
  pk = { ...G.nodes };
  pa = aids();
  pb = bells();
  G.town = idsOf(G.nodes).length ? G.nodes : build().r;
  G.max = maxFlame();
}
const CP = [
  'first',
  'past',
  'rid',
  'banked',
  'won',
  'daily',
  'seed',
  'goal',
  'mended',
  'night',
  'light',
  'time',
  'kills',
  'seals',
  'casts',
  'clean',
  'drawn',
  'keeper',
  'winter',
  'flame',
  'max',
  'runes',
  'slots',
  'lv',
  'gifts',
  'etch',
  'cap',
  'brim',
  'harmony',
  'ward',
  'rolls',
  'path',
  'next',
  'rare',
  'used',
  'fresh',
  'bosses',
  'found',
  'hurt',
  'spare',
  'offers',
  'at',
  'nodes',
  'by',
  'relics',
  'hoard',
  'trophy',
  'habit',
  'trace',
  'feats',
  'asks',
  'taken',
  'reached',
  'endKey',
];
function checkpoint(at) {
  if (G.test) return;
  G.at = at;
  save[G.daily ? 'cpD' : 'cp'] = JSON.parse(JSON.stringify(Object.fromEntries(CP.map(k => [k, G[k]]))));
  keep();
}

/* ---------- a night's plan ---------- */
const bossNight = n => n % 4 === 0;
/* who comes on a boss night. From winter 4 the last night of a winter belongs to the later bosses, and the first four share the one before it */
function bossAt(n) {
  if (G.test?.boss) return G.test.boss;
  const i = n / 4 - 1,
    round = roundOf(n),
    late = zen() ? [] : Object.keys(FOES).filter(k => FOES[k].boss === 1 && FOES[k].winter <= G.first + round);
  if (!late.length) return G.bosses[i % 4];
  return n % 8 ? G.bosses[(round + 1) % 4] : late[((G.seed >>> 0) + round) % late.length];
}
/* The known runes that seals and marks can ask for tonight, so learning many does not make every foe a new puzzle. The player is never told which.
   They come from the seed, so a night resumed keeps its own, and everyone's daily draws from the same order */
function nightRunes() {
  const { few, most, from } = TUNE.nightRunes;
  return withSeed(G.seed ^ hashOf('seals ' + G.night), () => mix(ORDER))
    .filter(k => G.runes.includes(k))
    .slice(0, WI(from) ? most : few);
}
function sealOf(n) {
  n = Math.min(n, G.cap);
  const known = nightRunes(),
    l = mix(known);
  while (l.length < n) l.push(pick(known));
  const s = l.slice(0, n);
  if (n > 2 && R() < 0.25) s[1] = s[0];
  return s;
}
/* Every vigil has a seed, so a night can be laid out before it is chosen, and the look ahead is always true.
   Marks come from a second source: learning a rune changes them, but not who is coming */
function planNight(n, way = G.path) {
  return withSeed(G.seed + n * 7919 + Object.keys(PATHS).indexOf(way) * 131, () => layNight(n, way));
}
/* The event of a night, if it has one. It comes from the seed alone, so it can be foretold, is the same in everyone's daily,
   and changes nothing about who is coming. A test vigil can ask for one */
function eventOf(n = G.night) {
  if (bossNight(n)) return '';
  if (G.test?.event) return EVENTS[G.test.event] ? G.test.event : '';
  if (n < TUNE.event.from || !inPlay('events')) return '';
  return withSeed(G.seed ^ hashOf('event ' + n), () => (R() < TUNE.event.odds ? pick(Object.keys(EVENTS)) : ''));
}
/* whether tonight's event lifts a spell. Holding both of its runes does no more than holding one */
const lifted = k => {
  const e = eventOf();
  return !!e && [...EVENTS[e].runes].some(r => k.includes(r));
};
/* How much the hour adds to a spell of Sun alone, or takes from it, and the other way round for Moon alone. It goes by the moon's way across the sky,
   so it evens out over a night. On boss nights the moon stands still, and neither changes */
const tideOf = k =>
  !hourText(k) || bossNight(G.night)
    ? 0
    : TUNE.tide * Math.cos(TAU * clamp(G.clock / G.len, 0, 1)) * (k[0] === 'O' ? 1 : -1);
/* how much of its usual strength a spell has under tonight's sky, from the event and the hour */
const skyOf = k => (lifted(k) ? 1 + TUNE.event.lift : 1) * (1 + tideOf(k));
/* The group of foes that gathers on a night, if any. Like an event it comes from the seed alone, and never shares a night with one */
function hostOf(n = G.night) {
  if (G.test?.host) return HOSTS[G.test.host] && !bossNight(n) ? G.test.host : '';
  if (!inPlay('events') || winterNow() < TUNE.host.winter || n < TUNE.host.from || bossNight(n) || G.test || eventOf(n))
    return '';
  if (withSeed(G.seed ^ hashOf('host ' + n), () => R()) >= TUNE.host.odds) return '';
  /* one order for the whole vigil, so no group comes back until the rest have had a night */
  const order = withSeed(G.seed ^ hashOf('hosts'), () => mix(Object.keys(HOSTS)));
  return order[n % order.length];
}
/* whether a group comes without marks */
const unmarked = () => winterNow() >= TUNE.host.bare;
/* whether a kind of foe belongs to tonight's host, and so wears no marks */
const hosted = (t, air) => !!G.host && !FOES[t].shy && isOf(t, G.host, air);
/* The spells cast too much this winter, and how far each has gone, from 0 to 1. Casts only come during a night, so the look ahead stays true.
   Never in winter 0, nor in the daily, where everyone meets the same foes */
function overused(n) {
  if (zen() || G.daily || n < TUNE.wary.from) return [];
  const { least, share } = TUNE.wary,
    all = Object.values(G.habit).reduce((s, c1) => s + c1, 0);
  if (all < least) return [];
  return Object.entries(G.habit)
    .map(([k, c1]) => [k, clamp((c1 / all - share[0]) / (share[1] - share[0]), 0, 1)])
    .filter(q => q[1] > 0)
    .sort((a, b) => b[1] - a[1]);
}
/* how strongly foes answer a spell cast too much: a little more each winter */
const wise = () => TUNE.wary.grow[0] + TUNE.wary.grow[1] * (Math.min(winterNow(), 10) - 1);
/* how much likelier a kind of foe is, for slipping past the spells cast too much */
const lured = (t, over) =>
  1 + TUNE.wary.pull * wise() * over.reduce((s, [k, far]) => s + far * Math.min(1, slips(t, k) / TUNE.wary.full), 0);
/* how often a wave comes without marks */
const plainOdds = n => TUNE.plain.odds * (TUNE.plain.ease[n - 1] ?? 1);
/* the runes a foe wears that should not touch it. The first is the one most cast this winter, and two known runes are always left to fell it with.
   In the daily they come from the seed, the same for everyone */
function shunned(t) {
  const l = withSeed(G.daily ? G.seed ^ hashOf(t + G.night) : (R() * 1e9) | 0, () => mix(ORDER)).filter(r =>
    G.runes.includes(r),
  );
  if (!G.daily) {
    const cast = r => Object.entries(G.habit).reduce((n, [k, c1]) => n + (c1 * (k.split(r).length - 1)) / k.length, 0);
    l.sort((a, b) => cast(b) - cast(a));
    l.push(...mix(l.splice(1)));
  }
  return l.slice(0, Math.max(1, Math.min(FOES[t].shy, l.length - 2)));
}
function layNight(n, way) {
  const ev = [],
    e0 = dread(n),
    boss = bossNight(n),
    host = hostOf(n),
    len = boss ? 9 : 26 + Math.min(n, 9) * 2.2,
    rm = seedR(G.seed + n * 104729),
    rs = seedR(G.seed + n * 15485863),
    rp = seedR(G.seed + n * 32452843),
    rx = seedR(G.seed + n * 49979687),
    foggy = way === 'fog',
    mark = k => {
      const was = R;
      R = rm;
      try {
        return markFor(k);
      } finally {
        R = was;
      }
    },
    /* a wave comes with marks or without, all of it alike. This empties the marks of those without */
    plain = l => {
      if (rp() < plainOdds(n)) for (const e of l) e.weak = '';
    };
  const gap =
    Math.max(TUNE.gap[2], TUNE.gap[0] - TUNE.gap[1] * e0) *
    (way === 'road' ? 0.66 : way === 'glade' ? 1.4 : 1) *
    (zen() ? TUNE.zen.gap : calmOf(TUNE.calm.gap, n)) *
    (1 / (1 - TUNE.crowd.few * crowdOf(n))) *
    (host && unmarked() ? TUNE.host.gap : 1);
  const only = G.test?.foe,
    kinds =
      only && FOES[only]
        ? [[only, { ...FOES[only], w: 1 }]]
        : Object.entries(FOES).filter(
            ([, f]) =>
              f.w &&
              ((f.from <= n && (f.winter || 0) <= winterNow()) || only) &&
              (!only || (only === 'air') === !!f.air),
          );
  const over = overused(n),
    odds = new Map(
      kinds.map(([k, f]) => [
        k,
        f.w * (f.from === n && n > 1 ? 2.5 : 1) * lured(k, over) * (foggy && f.stand ? TUNE.far.fog : 1),
      ]),
    );
  /* a gathering keeps count as the night is laid out, so its group holds its share whatever comes in rows */
  const group = host && !only ? kinds.filter(([k]) => isOf(k, host)) : [],
    others = kinds.filter(q => !group.includes(q)),
    far = Math.max(0, ...over.map(([k, q]) => (group.some(([t]) => slips(t, k) >= TUNE.wary.full) ? 0 : q))),
    most = lerp(...TUNE.host.share, far);
  const roll = () => {
    const l =
      !group.length || !others.length
        ? kinds
        : ev.filter(e => isOf(e.k, host)).length <= most * ev.length
          ? group
          : others;
    let t = 0;
    const w = ([k]) => odds.get(k);
    for (const k of l) t += w(k);
    t *= R();
    for (const k of l) {
      t -= w(k);
      if (t <= 0) return k[0];
    }
    return 'wisp';
  };
  const sealed = (way === 'ruins' ? 0.55 : 0) + (WI(4) ? RULE.sealed() : 0) + (pk.keyer ? 0.3 : 0);
  let t = 0.8,
    i = 0;
  while (t < len) {
    const from = ev.length;
    let k = roll();
    if (!only) {
      if (i === 0 && n < 3) k = 'wisp';
      if (i === 1 && n === 1) k = 'root';
    }
    const many = ROWS.has(k),
      num = many
        ? 2 + Math.min(4, Math.floor(e0 * 0.28 + R() * 1.7))
        : FOES[k].with || FOES[k].lone
          ? 1
          : 1 + Math.min(2, Math.floor(R() * 1.15 + e0 * 0.1));
    /* a wave shares one or two weaknesses, so one spell can answer all of it */
    const a = mark(k),
      b = n > 1 && R() < 0.6 ? mark(k) : a,
      form = (R() * 3) | 0,
      u = 0.2 + R() * 0.6;
    const lock = R() < lockOdds(n) ? (n > 9 && R() < 0.4 ? 3 : 2) : 1,
      pure = R() < pureOdds(n) && lock < 2 ? 1 : 0;
    for (let j = 0; j < num; j++) {
      if (j && rs() < TUNE.crowd.alone[+!isSlight(k)] * crowdOf(n)) continue;
      const s = FOES[k].seal ? (n > 5 && G.cap > 2 && R() < 0.3 ? 3 : 2) : R() < sealed ? 2 : 0;
      ev.push({
        t: t + (form === 1 ? j * 0.55 : form === 2 ? Math.abs(j - (num - 1) / 2) * 0.4 : j * 0.12),
        k,
        u: form === 1 ? clamp(u + (j % 2 ? 0.09 : -0.09), 0.1, 0.9) : (j + 0.75) / (num + 0.5),
        weak: n > 4 && j % 3 === 2 ? mark(k) : j % 2 ? b : a,
        seal: s,
        lock: s ? lock : 1,
        pure: s ? pure : 0,
      });
      if (WI(2))
        for (let q = RULE.more() - R(), at = 0.9; q > 0; q--, at += 0.6)
          ev.push({ t: t + j * 0.3 + at, k: 'wisp', u: 0.12 + R() * 0.76, weak: mark('wisp'), seal: 0 });
    }
    if (FOES[k].with && !only) {
      const [q, some] = FOES[k].with;
      for (let j = 0; j < some; j++)
        ev.push({ t: t - 0.4, k: q, u: clamp(0.5 + (j - (some - 1) / 2) * 0.24, 0.1, 0.9), weak: a, seal: 0 });
    }
    plain(ev.slice(from));
    /* others come along: walkers with flyers, flyers with walkers, so no one spell answers it all */
    const mate = R(),
      who = R(),
      side = R();
    if (
      !only &&
      n > (WI(2) ? 2 : 3) &&
      mate < clamp(0.1 + 0.035 * e0 + 0.045 * (G.winter - 1), 0, 0.65) * (host ? TUNE.host.mates : 1)
    ) {
      const mates = ev.length,
        l = kinds.filter(([q, f]) => !!f.air !== !!FOES[k].air && !(foggy && f.stand)).map(q => q[0]),
        q = l[(who * l.length) | 0];
      if (q)
        for (let j = 0; j < (n > 5 && !FOES[q].lone ? 2 : 1); j++)
          ev.push({
            t: t + 0.9 + j * 0.5,
            k: q,
            u: clamp(side + (j ? 0.14 : -0.07), 0.08, 0.92),
            weak: mark(q),
            seal: FOES[q].seal ? 2 : 0,
            lock: 1,
            pure: 0,
          });
      plain(ev.slice(mates));
    }
    t += gap * (0.8 + R() * 0.4) * (1 + 0.08 * (num - 2));
    i++;
  }
  if (!boss && n > 2 && R() < 0.5 * (1 + pp('elderN')))
    ev.push({
      t: len * 0.55,
      k: 'elder',
      u: 0.35 + R() * 0.3,
      seal: n > 8 && G.cap > 3 ? 4 : 3,
      lock: R() < lockOdds(n) ? 2 : 1,
    });
  /* now and then, something under the ground */
  if (!boss && n > 4 && !only) {
    const d = R(),
      at = R(),
      u = R();
    for (let j = 0; j < (n > 8 && d < 0.3 ? 2 : d < (0.34 + 0.04 * n) * lured('mole', over) ? 1 : 0); j++)
      ev.push({
        t: len * (0.25 + 0.5 * at) + j * 4,
        k: 'mole',
        u: clamp(0.12 + u * 0.76 + j * 0.3, 0.1, 0.9),
        weak: mark('mole'),
        seal: 0,
      });
    plain(ev.filter(e => e.k === 'mole'));
  }
  /* a spell with Sun in it, cast too much, draws foes it cannot touch, spread over the night */
  const glare = Math.max(0, ...over.map(([k, far]) => (barred('sunless', k) ? far : 0))),
    dark = only ? 0 : Math.ceil(glare * TUNE.wary.sunless * wise());
  for (let j = 0; j < dark; j++)
    ev.push({ t: (len * (j + 0.6)) / dark, k: 'sunless', u: 0.15 + R() * 0.7, weak: mark('sunless'), seal: 0 });
  /* a few foes that wear runes to keep away, likelier once one spell is cast too much */
  if (!boss && !only)
    for (const [k, f] of Object.entries(FOES)) {
      if (!f.shy || f.from > n || f.winter > winterNow()) continue;
      const far = Math.min(1, 2 * wise() * (over[0]?.[1] || 0));
      for (const [odds, at] of [
        [lerp(...TUNE.shy.odds, far), 0.15],
        [far * TUNE.shy.again, 0.6],
      ]) {
        const [come, when, u] = [rx(), rx(), rx()];
        if (come < odds) ev.push({ t: len * (at + when * 0.35), k, u: 0.2 + u * 0.6, weak: '', seal: 0 });
      }
    }
  if (boss) {
    ev.push({ t: len + 1.5, boss: bossAt(n) });
    if (WI(8))
      for (const u of [0.2, 0.8, 0.35, 0.65].slice(0, RULE.elders()))
        ev.push({ t: len + (u === 0.2 || u === 0.8 ? 3 : 9), k: 'elder', u, seal: 2 });
  }
  ev.sort((a, b) => a.t - b.t);
  /* most sturdy foes are near the smallest, and a large one stands out */
  for (const e of ev) if (e.k && FOES[e.k].w && !isSlight(e.k)) e.size = rs() ** 2;
  ev.len = len + (boss ? 2 : 5);
  return ev;
}
/* boss practice: a boss night's plan without the foes that lead up to it. Elders that come with the boss stay */
function onlyBoss(plan) {
  const wait = plan.find(e => e.boss).t - TUNE.bout,
    ev = plan.filter(e => e.boss || e.k === 'elder').map(e => ({ ...e, t: e.t - wait }));
  ev.len = plan.len - wait;
  return ev;
}
/* what is told of a host */
const hostText = g =>
  `Mostly ${HOSTS[g].who}. ${HOSTS[g].tip || `${RUNES[BODIES[g].up].name} bites them, ${RUNES[BODIES[g].down].name} barely`}`;
/* what a night will bring, counted from its plan */
function foresee(n, way) {
  const o = { fly: 0, walk: 0, sealed: 0, kinds: {}, n: 0 };
  for (const e of planNight(n, way)) {
    if (e.boss) continue;
    const f = FOES[e.k];
    o.n++;
    if (e.k !== 'mole') f.air ? o.fly++ : o.walk++;
    if (e.seal) o.sealed++;
    o.kinds[e.k] = (o.kinds[e.k] || 0) + 1;
  }
  o.bitten = r => Object.entries(o.kinds).reduce((s, [k, c1]) => s + (runeOn(k, r) > 1 ? c1 : 0), 0);
  return o;
}
function makeGoal(n, ways) {
  const all = ways.map(w => foresee(n, w)),
    see = { fly: Math.min(...all.map(a => a.fly)), sealed: Math.min(...all.map(a => a.sealed)) };
  return fair('goal' + n, () => {
    const l = Object.entries(GOALS).filter(([id, g]) => id !== G.goal?.id && (!g.ok || g.ok(see, n)));
    let t = l.reduce((s, q) => s + q[1].w, 0) * R(),
      id = l[0][0];
    for (const [k, g] of l) {
      t -= g.w;
      if (t <= 0) {
        id = k;
        break;
      }
    }
    const s = id === 'spell' ? goalSpells() : [];
    return {
      id,
      night: n,
      n: 0,
      k: s.length ? s[(R() * Math.min(4, s.length)) | 0] : '',
      need: GOALS[id].need(n, see),
      pay: Math.round(((10 + 62 * dread(n)) * (1 + 0.1 * (dread(n) - 1)) * winterMul()) / 5) * 5,
    };
  });
}
/* a step toward tonight's goal. to: where the count now stands, for goals that are not simply added up */
function goalStep(id, to) {
  const g = G.goal;
  if (!g || g.id !== id || g.done || g.fail || G.lesson) return;
  g.n = Math.min(g.need, to === undefined ? g.n + 1 : to);
  if (g.n >= g.need) {
    g.done = 1;
    g.at = T;
    G.light += g.pay;
    chime(2, 4, 6, 8);
  }
}
/* feats: a test or winter 0 earns none. Told the first time, and again when it is done in a higher winter */
function earn(id) {
  const w = G.winter + G.past;
  if (G.test || zen() || G.lesson || (save.feats[id] || 0) >= w) return;
  save.feats[id] = w;
  keep();
  G.feats = [...G.feats.filter(q => q.id !== id), { id, w, night: G.night }];
  fx('page', W / 2, 0, { l: 2.6, s: FEATS[id].name, sub: 'feat earned' });
  G.later.push({ t: 0.2, f: () => chime(5, 7, 8) });
}
function dawnFeats() {
  const tonight = Object.fromEntries(Object.entries(G.dusk).map(([k, n]) => [k, G[k] - n]));
  for (const id in FEATS) if (FEATS[id].ok?.(tonight)) earn(id);
}
/* requests: how far along each is, and which are open. Winter 0 counts here, since there is nothing to win but company */
const askNeed = (id, k) => Math.round(ASKS[id].need * (1 + TUNE.asks.more * (k - 1))),
  /* the highest level met, and how far along the next one is */
  askAt = id => {
    let n = save.asks[id] || 0,
      k = 0;
    while (n >= askNeed(id, k + 1)) n -= askNeed(id, ++k);
    return { k, n, need: askNeed(id, k + 1) };
  },
  askLevel = id => askAt(id).k,
  askMore = (id, k) => ASKS[id].more.filter((_, i) => k > 3 || k === i + 2).map(q => MORE[q]),
  askText = (id, k) =>
    [
      ASKS[id].text(askNeed(id, k)),
      askMore(id, k)
        .map(q => q.text)
        .join(' and '),
    ]
      .filter(q => q)
      .join(', '),
  /* those at the lowest level come first */
  openAsks = () =>
    (opened('asks') ? Object.keys(ASKS) : [])
      .map(id => [id, askLevel(id)])
      .sort((a, b) => a[1] - b[1])
      .slice(0, TUNE.asks.open)
      .map(q => q[0]);
/* ribbons: what a request met at level k brings, and how many are left. Only the goals met and the pieces bought are written down */
const askPay = k => TUNE.ribbon.ask[0] + TUNE.ribbon.ask[1] * (k - 1),
  ribbons = () => {
    let n = save.met * TUNE.ribbon.goal;
    for (const id in ASKS) for (let k = askLevel(id); k; k--) n += askPay(k);
    for (const p of PIECES) if (save.bought[p.id]) n -= OUTFIT[p.slot].price;
    return Math.max(0, n);
  };
/* what a keeper or a friend wears, leaving out anything not owned */
const wornBy = id =>
  Object.fromEntries(Object.entries(save.looks[id] || {}).filter(([s, p]) => OUTFIT[s]?.l[p] && save.bought[p]));
/* a goal brings its ribbon as the night ends, so a night left and begun again brings only one */
function goalRibbon() {
  if (!G.goal?.done || G.goal.night !== G.night || G.goal.given || G.test || !opened('asks')) return;
  G.goal.given = 1;
  save.met++;
  G.met.push(G.night);
  keep();
}
/* a foe was felled by the spell q, or brought up out of the ground. Counts are written down with the next save */
function askStep(f, q, dig = 0) {
  if (G.test || G.lesson) return;
  for (const id of openAsks()) {
    const a = ASKS[id],
      { k, n, need } = askAt(id);
    if ((a.dig || 0) !== dig || (a.kind && a.kind !== f.type) || (!dig && !q)) continue;
    if (![a, ...askMore(id, k + 1)].every(t => !t.ok || t.ok(f, q))) continue;
    save.asks[id] = (save.asks[id] || 0) + 1;
    if (n + 1 < need) {
      /* a long count is told at every fifth */
      if (need < 10 || (n + 1) % 5 === 0)
        fx('text', f.x, f.y - f.r - 10, { s: `${a.who}, ${n + 1} of ${need}`, c: '#ffe08a', l: 1.1 });
      continue;
    }
    keep();
    G.asks = [...G.asks.filter(t => t.id !== id), { id, night: G.night, level: k + 1 }];
    fx('page', W / 2, 0, { l: 3, s: k ? `${a.gift}, level ${k + 1}` : a.gift, sub: `thanks from ${a.who}` });
    G.later.push({ t: 0.2, f: () => chime(3, 5, 8) });
  }
}
function spawn(k, x, y, o = {}) {
  const d = FOES[k],
    e0 = dread(G.night),
    sized = l => (o.size === undefined ? 1 : lerp(...l, o.size)),
    bulk = toughOf(k, G.night) * sized(TUNE.size.hp),
    h =
      hpAt(e0) *
      bulk *
      (inPlay('tags') ? 1 : TUNE.untagged) *
      (o.weak === '' || (hosted(k) && !o.seal?.length) ? TUNE.plain.hp : 1) *
      (d.boss === 1
        ? (1 + 0.35 * Math.max(0, e0 / 4 - 1)) *
          (WI(8) ? 1 + RULE.boss() : 1) *
          (zen() ? 1 : calmOf(TUNE.calm.boss, G.night / 4))
        : zen()
          ? 1
          : calmOf(TUNE.calm.hp, G.night));
  const f = {
    id: ++uid,
    type: k,
    x,
    y,
    x0: x,
    r: d.r * sized(TUNE.size.r),
    bulk /* how much more health it has than its kind, and so how much more light */,
    v:
      d.v *
      sized(TUNE.size.v) *
      (1 + TUNE.speed * (e0 - 1)) *
      (zen() ? TUNE.zen.speed : WI(5) ? 1 + RULE.fast() : 1) *
      (G.path === 'gale' ? 1.25 : 1) *
      (0.94 + R() * 0.12),
    hp: d.hp * h,
    mhp: d.hp * h,
    weak: null /* its mark. Empty for a plain foe, which wears none */,
    seal: [],
    age: 0,
    ph: R() * TAU,
    hit: 0,
    burn: 0,
    chill: 0,
    stun: 0,
    hush: 0,
    tag: null /* the tag it wears: k the rune that left it, n stacks, until when, and the spells that added to it */,
    lost: 0,
    blind: 0,
    braced: 0 /* until when no tag can hold it */,
    dark: 0 /* how much harm it takes while hushed */,
    hex: 0,
    lamp: 0 /* until when the Stolen lantern shines on it, or below 0 for the cast that struck it then */,
    slick: 0 /* until when it slides on ice */,
    flip: 0 /* until when it is dragged down or lifted up */,
    kb: 0,
    nope: 0,
    fade: 0,
    born: 0,
    open: 0,
    bare: 0,
    cue: 0,
    daze: 0,
    lag: 0,
    hop: 0 /* until when it is in the air over a canyon */,
    lock: 1,
    lockBy: -1,
    pure: 0,
    deep: k === 'mole' ? 1 : 0,
    give: TUNE.give * (d.boss ? 0.5 : k === 'elder' ? 0.6 : 1),
    air: d.air || 0,
    gun: 2 + R() * 2,
    boss: d.boss || 0,
    ...o,
  };
  if (d.shy) f.shy = shunned(k);
  if (d.bit) f.hp = f.mhp = d.hp * Math.min(h, 3);
  if (hosted(k)) f.weak = null;
  else if (!f.seal.length && f.weak === null && !f.boss && !d.bit) f.weak = markFor(k);
  if (WI(6) && !f.boss && f.weak && R() < RULE.shift() && !f.deep) f.shift = 1;
  G.foes.push(f);
  return f;
}
function spawnBoss(k) {
  once('met' + k);
  const y = horizon() - 30;
  if (k === 'wyrm') {
    const h = spawn(k, W / 2, y, { shut: 1, weak: markFor(k) });
    h.trail = [];
    for (let i = 1; i <= 5; i++) spawn('coil', W / 2, y, { lead: h.id, at: i, weak: markFor('coil') });
  } else if (k === 'mask') {
    spawn(k, W * 0.3, y, { side: -1, seal: sealOf(2) });
    spawn(k, W * 0.7, y, { side: 1, seal: sealOf(2) });
  } else if (k === 'thief') {
    const h = spawn(k, W / 2, y, { shut: 1, on: 0, next: 1, leap: TUNE.thief.burn[0] + 1, spilt: 0, gun: 5 });
    for (let i = 0; i < 3; i++) spawn('lamp', W / 2, y, { lead: h.id, at: i, shut: 1, weak: markFor(k) });
  } else if (k === 'weaver') tie(spawn(k, W / 2, y, { gun: 5 }));
  else spawn(k, W / 2, y, { seal: sealOf(2), gun: 4 });
  say(FOES[k].name, FOES[k].hint, 4.2, 54);
  bell(73.4, 0.22, 3);
}

/* ---------- harm ---------- */
const lacks = (k, seal) => {
  let n = 0;
  for (const s of seal) {
    const i = k.indexOf(s);
    if (i < 0) n++;
    else k = k.slice(0, i) + k.slice(i + 1);
  }
  return n;
};
/* a pure seal wants its own runes and nothing more */
const opens = (k, seal, pure) =>
  lacks(k, seal) <= ((seal.length > 2 && has('key')) || (seal.length > 1 && pk.keyer) ? 1 : 0) &&
  (!pure || holds(keyOf(seal), k) !== null);
/* how many spells a seal takes, and whether it is pure. Both grow more common with the nights and the winters */
const lockOdds = (n = G.night) =>
    n < 4 || zen()
      ? 0
      : clamp(0.12 + 0.035 * (dread(n) - 4) + 0.035 * (G.winter - 1) + (WI(4) ? RULE.lock() : 0), 0, 0.6),
  pureOdds = (n = G.night) =>
    n < 3 || zen()
      ? 0
      : clamp(0.16 + 0.02 * (dread(n) - 3) + 0.02 * (G.winter - 1) + (WI(4) ? RULE.pure() : 0), 0, 0.42);
const reseal = (f, n) => {
  f.seal = sealOf(n);
  f.lock = 1;
  f.pure = 0;
  f.lockBy = -1;
  const u = R();
  if (u < lockOdds() * (f.boss ? 0.8 : 1)) f.lock = 2;
  else if (u > 1 - pureOdds() * 0.8) f.pure = 1;
};
/* the Knot Weaver's seal is always two runes that one stroke can draw, and never the same two twice in a row.
   It has two layers: runes drawn one by one take off one a cast, the joined stroke takes off both */
function tie(f) {
  const knots = known => Object.keys(JOINS).filter(k => [...k].every(r => known.includes(r))),
    tonight = knots(nightRunes());
  /* Stone and Gale have no knot of their own, so a small set can hold too few to take turns */
  f.knot = pick((tonight.length > 1 ? tonight : knots(G.runes)).filter(k => k !== f.knot));
  f.seal = [...f.knot];
  f.lock = 2;
  f.lockBy = -1;
  f.tie = f.tied = TUNE.weaver.tie[f.hp < f.mhp * 0.5 ? 1 : 0];
}
/* a knot left too long pulls tight: the weaver hauls itself closer, two motes shake loose, and it ties another */
function tighten(f) {
  f.base += H * TUNE.weaver.climb;
  for (const d of [-1, 1]) spawn('mote', clamp(f.x + d * 70, 20, W - 20), f.y + 6, { born: 0.2 });
  ring(f.x, f.y, f.r + 50, f.r, 0.5, EMBER);
  shake = Math.max(shake, 0.3);
  thud(60);
  tie(f);
}
/* only the lantern that burns carries a blow to the thief. A dark one lets a mote out, once for each cast */
function strikeLamp(f, n, q, o, echo) {
  const h = G.foes.find(g => g.id === f.lead);
  if (!h || h.dead) return 0;
  if (f.lit) {
    f.hit = 1;
    h.shut = 0;
    const was = h.hp;
    n = hit(h, n, q, o, echo);
    h.shut = 1;
    h.struck = (h.struck || 0) + was - h.hp;
    if (h.struck > h.mhp * TUNE.thief.flinch) h.leap = Math.min(h.leap, TUNE.thief.warn);
    return n;
  }
  if (f.lockBy === q.c) return 0;
  f.lockBy = q.c;
  f.nope = 1;
  tone(196, 0.03, 0.15, 'triangle');
  if (T >= h.spilt) {
    h.spilt = T + TUNE.thief.spill;
    spawn('mote', f.x, f.y + 10, { born: 0.2 });
  }
  return 0;
}
const fx = (k, x, y, o = {}) => {
  if (G.fx.length < 220) G.fx.push({ k, x, y, t: 0, l: 0.5, ...o });
};
/* k: floor for a ring that runs along the ground, not one seen face on */
const ring = (x, y, r, to, l, col, k = 'ring') => fx(k, x, y, { r, to, l, c: col }),
  disc2 = (x, y, r, l, col) => fx('disc', x, y, { r, l, c: col });
/* a burst made of the runes in s, and the mark it leaves on the ground */
function burst(x, y, r, l, s) {
  fx('burst', x, y, { r, l, s });
  const g = [...s].find(k => 'EFS'.includes(k));
  if (g) fx('mark', x, y, { r, l: 1.3, g });
}
/* a great spell of the rune g running out over the whole field. wash: a color that falls over all of it for a moment */
const wide = (x, y, g, l, wash) => fx('wide', x, y, { g, to: H, l, wash });
const tintOf = q => RUNES[q.s ? q.s[0] : q.k[0]].c,
  tint2 = q => RUNES[(q.s || q.k)[(q.s || q.k).length - 1]].c;
/* g: the rune they are bits of, if any */
function bits(x, y, n, col, g) {
  if (calm) n = (n / 2) | 0;
  for (let i = 0; i < n; i++) {
    const a = R() * TAU,
      v = 40 + R() * 130;
    fx('bit', x, y, {
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 30,
      l: 0.45 + R() * 0.4,
      c: col,
      g,
      r: 2.5 + R() * 3.5,
      rot: R() * 6,
    });
  }
}
/* what a foe's mark makes of a spell */
const markMul = (weak, k) => {
  if (!weak) return 1;
  if (!pk.tongue && !k.includes(weak)) return TUNE.miss;
  return TUNE.match * (pk.tongue ? pp('tongue') : 1) * (1 + 0.3 * has('weak') + pp('e1'));
};
const slowed = f => f.chill > TUNE.build.slow || f.stun > 0 || f.lag > 0;
/* buildOf for the foe as it stands: one that is slowed, frozen or held slips nothing */
const fitOf = (f, k) => {
  const m = buildOf(k, f.type);
  return m < 1 && FOES[f.type].build === 'quick' && slowed(f) ? 1 : m;
};
/* where a spell meant for a foe should land: past the door of one that carries it */
const backOf = f => f.y - (f.type === 'door' ? f.r : 0);
/* whether the door is between a foe and where a spell landed */
const doored = (f, y) => f.type === 'door' && y > f.y - f.r * TUNE.door.lip;
/* a hit that leaves a Thistledown standing blows it away from the tap, or toward the middle if it was struck square on. Once a cast,
   and not while it is slowed or being drawn in */
function blow(f, q) {
  const c = Math.floor(q.c);
  if (f.blown === c || slowed(f) || f.slideX || f.slideY) return;
  f.blown = c;
  const way = Math.sign(f.x - q.x) || (f.x < W / 2 ? 1 : -1);
  f.slideX = clamp(f.x + way * TUNE.blown, 24, W - 24) - f.x;
  f.slideY = 0;
  bits(f.x, f.y, 5, land.p.foe);
}
/* whether a spell holds a rune that a foe wears crossed */
const shies = (f, k) => !!f.shy && f.shy.some(r => k.includes(r));
/* soot shaken out of a pot, once a cast, until there is none left */
function spill(f, q) {
  const c = Math.floor(q.c);
  if (f.spilt === c || f.spills >= TUNE.shy.spills) return;
  f.spilt = c;
  f.spills = (f.spills || 0) + 1;
  f.nope = 1;
  for (let i = 0; i < TUNE.shy.motes; i++)
    spawn('mote', clamp(f.x + (i - (TUNE.shy.motes - 1) / 2) * 56, 20, W - 20), f.y, { born: 0.2 });
  bits(f.x, f.y - f.r, 6, DARK);
  tone(196, 0.03, 0.15, 'triangle');
}
/* how far down the field a foe that shoots stops */
const standAt = t => H * (G.path === 'fog' ? Math.max(TUNE.far.near, FOES[t].stand) : FOES[t].stand);
/* whether a Nightjar is taking aim, and how far along it is, from 0 to 1 */
const aiming = f => (FOES[f.type].shot && f.y > standAt(f.type) ? clamp(1 - f.gun / TUNE.far.aim, 0, 1) : 0);
/* a foe that stays back lets go of what it throws */
function shoot(f) {
  const { sends, shot, every } = FOES[f.type];
  f.gun = every;
  if (sends) spawn(sends, f.x, f.y + 12, { born: 0.2 });
  else {
    const { flight } = TUNE.far;
    /* a Lodestone takes it in place of the wall */
    const s = G.works.find(s => s.kind === 'lodestone');
    fx('spit', f.x, f.y, { l: flight, to: s });
    if (s) {
      s.t += TUNE.works.lodestone.wear;
      s.lit = T + flight;
    } else G.later.push({ t: flight, f: () => hurt(shot * blowOf(f), f) });
  }
  tone(311, 0.03, 0.3, 'triangle');
}
const winterNow = () => G.winter + G.past;
/* Dusk deepens each winter */
const duskHarm = () => {
  const { harm, dusk, grow, top } = TUNE.moon;
  return lerp(harm, dusk, Math.min(top, grow[0] + grow[1] * winterNow()));
};
/* ---------- tags ---------- */
/* how much of a hold a foe feels */
const heft = f => (f.boss ? 0.3 : f.type === 'elder' ? 0.5 : 1);
/* the tag a foe wears now, if any */
const tagOf = f => (f.tag?.until > T ? f.tag : null);
/* the reaction a tag would have with an element, if any. What flies does not wade */
const meeting = (f, r) => {
  const id = tagOf(f) && REACTS[f.tag.k + r];
  return id === 'mud' && f.air ? '' : id;
};
/* whether a spell in hand would set off a foe's tag to your good */
const primed = (f, { meets }) => [...meets].some(r => REACTIONS[meeting(f, r)] && !REACTIONS[meeting(f, r)].bad);
/* a tag holds a foe in some way for so many seconds. One that was just held shrugs it off. Gives back whether it took */
function grasp(f, way, secs) {
  if (f.braced > T) return false;
  secs *= heft(f);
  f[way] = Math.max(f[way], secs);
  f.braced = T + secs + TUNE.tag.rest;
  return true;
}
/* roots a foe that walks, for longer the more Seeded it is. Gives back whether it took */
function takeRoot(f, secs) {
  const t = tagOf(f);
  if (f.air || !grasp(f, 'stun', secs * (t?.k === 'P' ? 1 + TUNE.tag.seed * t.n : 1))) return false;
  f.roots = 1; /* for as long as it is held */
  return true;
}
/* a sleeping foe wakes when something strikes it, and is not soon held again */
function rouse(f) {
  f.asleep = f.stun = 0;
  f.braced = T + TUNE.tag.rest;
}
/* how hard a foe strikes the wall. One that is blinded misses once */
function blowOf(f) {
  if (f.blind) {
    f.blind = 0;
    return 0;
  }
  const t = tagOf(f);
  return (f.daze > 0 ? 0.5 : 1) * (t?.k === 'O' ? 1 - TUNE.tag.soft * t.n : 1);
}
/* a name over a foe, only the first few times in a vigil */
function nameOver(f, s) {
  G.named[s] = (G.named[s] || 0) + 1;
  if (G.named[s] < 4) fx('num', f.x, f.y - f.r - 10, { s, l: 1 });
}
/* explains something about tags the first time it comes up, one thing a night at most */
function teach(id, name, text) {
  if (G.told === G.night || G.lesson || !once('tag' + id)) return;
  G.told = G.night;
  say(name, text, 4, 56);
}
/* gives a foe a tag, or one more stack of it if by is a spell that has not added to it yet */
function mark(f, k, by) {
  if (!inPlay('tags')) return;
  const g = TUNE.tag;
  let t = tagOf(f);
  if (t?.k !== k) t = f.tag = { k, n: 0, until: 0, by: [] };
  t.until = T + g.last;
  if (t.by.includes(by)) return;
  t.by.push(by);
  if (t.n < g.most) {
    t.n++;
    if (k === 'E' && t.n > 1) f.burn += g.fuel;
    if (k === 'M' && f.hush > 0) f.hush += g.dark;
  }
  if (t.n === g.most && !t.full && fillUp(f, k)) {
    t.full = 1;
    const [name, text] = TAGS[k].full;
    nameOver(f, name);
    if (winterNow() > 1) teach('full' + k, name, text);
  } else if (t.n === 1 && (winterNow() > 1 || !'OM'.includes(k))) teach(k, TAGS[k].name, TAGS[k].text);
}
/* what a tag does with all its stacks. Gives back whether it could. Fire stays on, and the others are used up */
function fillUp(f, k) {
  const g = TUNE.tag;
  if (k === 'E') return true;
  if (f.braced > T && 'FSMPI'.includes(k)) return false;
  if (k === 'F') grasp(f, 'stun', g.frozen);
  if (k === 'Z') {
    nearby(f, g.near, 1, h => grasp(h, 'stun', g.jolt));
    zapAll(f, g.near, 1);
  }
  if (k === 'S') {
    if (f.air && !f.boss && f.type !== 'elder') {
      flip(f, 0, { k }, g.fall[0]);
      f.braced = T + g.fall[0] + g.rest;
    } else grasp(f, 'stun', g.fall[1]);
  }
  if (k === 'O') f.blind = 1;
  if (k === 'M') grasp(f, 'lost', g.lost);
  if (k === 'P' && !takeRoot(f, g.root)) return false;
  if (k === 'I') {
    const s = [...G.works, G.golem]
      .filter(Boolean)
      .sort((a, b) => hyp(a.x - f.x, a.y - f.y) - hyp(b.x - f.x, b.y - f.y))[0];
    if (!s || f.boss) return false;
    f.slideX = (s.x - f.x) * 0.8 * heft(f);
    f.slideY = (s.y - 20 - f.y) * 0.8 * heft(f);
    grasp(f, 'stun', g.jolt);
  }
  ring(f.x, f.y, f.r, f.r + 26, 0.45, RUNES[k].c);
  f.tag = null;
  return true;
}
/* how far a reaction carries: span is its reach and what each stack adds */
const carries = ([from, more], n, id) =>
  (from + more * n) * reach() * (1 + pp('mate')) * (id === 'steam' ? 1 + pp('react') : 1);
/* does something to every foe near one that a tag could touch, and gives back how many there were */
function nearby(f, span, n, fn, id) {
  let all = 0;
  close(f.x, f.y, carries(span, n, id), h => {
    if (h === f || !bared(h) || h.seal.length || h.type === 'lamp') return;
    all++;
    fn(h);
  });
  return all;
}
const zapAll = (f, span, n) =>
  nearby(f, span, n, h => fx('zap', 0, 0, { p: [f.x, f.y, h.x, h.y], l: 0.38, c: RUNES.Z.c }));
/* What each reaction does to a foe that wore a tag with n stacks, and to those near. Gives back false if nothing came of it */
const SETS_OFF = {
  steam(f, n) {
    const g = TUNE.tag;
    f.burn = 0;
    burst(f.x, f.y, carries(g.near, n, 'steam'), 0.6, 'EF');
    nearby(
      f,
      g.near,
      n,
      h => {
        h.chill = Math.max(h.chill, Math.min(1, g.cool * (1 + pp('react'))));
        if (aiming(h)) h.gun = FOES[h.type].every;
      },
      'steam',
    );
  },
  blast(f, n, q) {
    const { near, blast } = TUNE.tag;
    burst(f.x, f.y, carries(near, n), 0.5, 'EZ');
    nearby(f, near, n, h => {
      if (tagOf(h)?.k !== 'S') shove(h, (blast[0] + blast[1] * n) * heft(h), { ...q, k: 'EZ' });
    });
  },
  conduct(f, n, q) {
    const g = TUNE.tag;
    nearby(f, g.far, n, h => {
      if (tagOf(h)?.k !== 'F' || q.felt.has(h)) return;
      q.felt.add(h);
      h.tag = null;
      fx('zap', 0, 0, { p: [f.x, f.y, h.x, h.y], l: 0.38, c: RUNES.Z.c });
      G.later.push({ t: 0.09, f: () => hit(h, g.arc, q) });
    });
  },
  mud(f, n) {
    const { mud } = TUNE.tag;
    grasp(f, 'lag', (mud[0] + mud[1] * n) * (1 + pp('mate')));
    burst(f.x, f.y, f.r + 14, 0.5, 'S');
  },
  pin(f, n) {
    const { pin } = TUNE.tag;
    grasp(f, 'stun', (pin[0] + pin[1] * n) * (1 + pp('mate')));
    fx('bolt', f.x, f.y, { l: 0.32, c: RUNES.Z.c });
  },
  spread(f, n, q) {
    const g = TUNE.tag,
      { k } = f.tag;
    ring(f.x, f.y, 8, carries(g.near, n), 0.45, RUNES.G.c, 'floor');
    return !!nearby(f, g.near, n, h => {
      q.felt.add(h); /* so the same wind does not carry it back */
      if (tagOf(h) && h.tag.k !== k) return;
      mark(h, k, 'wind');
      if (k === 'E') h.burn = Math.max(h.burn, f.burn * g.spark);
      if (k === 'F') h.chill = Math.max(h.chill, g.cool);
    });
  },
  tide(f, n) {
    const g = TUNE.tag;
    let all = 0;
    nearby(f, g.far, n, h => {
      if (h.boss || tagOf(h)?.k !== 'F') return;
      all++;
      h.slideX = (f.x - h.x) * g.draw * heft(h);
      h.slideY = (f.y - h.y) * g.draw * heft(h);
    });
    if (all) fx('suck', f.x, f.y, { r: carries(g.far, n), l: 0.5, c: RUNES.F.c });
    return !!all;
  },
  kindle(f, n) {
    const g = TUNE.tag,
      light = h => (h.burn = Math.max(h.burn, (g.kindle + g.fuel * n) * hpAt(dread(G.night)) * (1 + pp('burn'))));
    light(f);
    burst(f.x, f.y, f.r + 16, 0.5, 'EP');
    nearby(f, g.far, n, h => {
      if (tagOf(h)?.k !== 'P') return;
      h.tag = null;
      light(h);
      burst(h.x, h.y, h.r + 10, 0.5, 'E');
    });
  },
  water(f, n, q) {
    mark(f, 'P', q.k + ' water');
  },
  glare(f, n) {
    const g = TUNE.tag;
    burst(f.x, f.y, carries(g.near, n), 0.5, 'O');
    nearby(f, g.near, n, h => {
      if (!tagOf(h)) mark(h, 'O', 'glare');
    });
  },
  clear(f) {
    if (f.tag?.k === 'M') f.hush = 0;
    else f.daze = 0;
    fx('dull', f.x, f.y, { r: f.r, l: 0.3 });
  },
};
/* an element meets a foe: it sets off the tag there if the two react. Gives back whether they did */
function react(f, r, q) {
  const id = meeting(f, r);
  if (!id) return false;
  const { name, text, keeps, bad } = REACTIONS[id],
    { n } = f.tag,
    came = SETS_OFF[id](f, n, q) !== false;
  if (!keeps) f.tag = null;
  if (!came) return true;
  nameOver(f, name);
  teach(id, name, text);
  if (!bad) rung('mate');
  if (!G.mood || G.mood.bad) G.mood = { bad, t: 0, l: 1.2 };
  return true;
}
/* what a cast does with a foe's tag, once for each foe. A rune thrown by hand or by a turret is too slight for more than a first tag */
function touch(f, q) {
  q.felt.add(f);
  if (FOES[f.type].bit) return;
  const { meets, leaves } = actsAs(q.k, G.orders.get(Math.floor(q.c)));
  if (q.slight) {
    if (!tagOf(f) && TAGS[leaves]) mark(f, leaves, q.k);
    return;
  }
  for (const r of meets) if (react(f, r, q)) return;
  for (const r of leaves) if (r !== 'G' && !react(f, r, q)) mark(f, r, q.k);
}
/* what the cross streets add to a spell's harm to one foe */
function crossed(f, q) {
  const c = Math.floor(q.c);
  if (f.lamp > T && !relic('thief3')) f.lamp = -c;
  if (f.touch < 0 && c >= -f.touch) f.touch = c; /* one cast since the tap, not one still going on from before */
  return (
    (f.aimed === c ? 1 + pp('aim') : 1) *
    (!f.weak && !f.seal.length && !f.bare && !f.boss ? 1 + pp('plain') : 1) *
    (buildOf(q.k, f.type) > 1 ? 1 + pp('fits') : 1) *
    (f.touch === c ? 1 + pp('touch') : 1) *
    (f.lamp === -c ? 1 + relic('thief') : 1) *
    (T - G.tollT < TUNE.relic.bell.rings ? 1 + relic('bell3') : 1)
  );
}
function hit(f, n, q, o = {}, echo) {
  if (f.dead || f.born < 0.2 || (o.land && f.air)) return 0;
  if (barred(f.type, q.k)) {
    if (f.nope <= 0) f.nope = 1;
    return 0;
  }
  if (f.deep) {
    if (!q.dig) {
      if (f.nope <= 0) f.nope = 1;
      return 0;
    }
    unearth(f);
  }
  if (f.type === 'wraith' && f.fade > 0.5 && !echo && !q.k.includes('O')) return 0;
  if (f.type === 'lamp') return strikeLamp(f, n, q, o, echo);
  if (f.shut) {
    if (f.nope <= 0) {
      f.nope = 1;
      tone(196, 0.03, 0.15, 'triangle');
    }
    return 0;
  }
  let m = 1;
  if (f.seal.length) {
    if (opens(q.k, f.seal, f.pure)) {
      /* each cast can take off one layer, however often it strikes */
      if (f.lockBy === q.c) return 0;
      f.lockBy = q.c;
      G.struck.add(Math.floor(q.c));
      if (f.lock > 1 && !(f.knot && G.joint.get(Math.floor(q.c))?.includes(f.knot))) {
        crack(f);
        return 0;
      }
      unseal(f, q);
      f.raw = T + 0.5;
      m = TUNE.match;
    } else {
      if (o.loosen && !f.boss && loosen(f)) return 0;
      if (f.nope <= 0) {
        f.nope = 1;
        tone(185, 0.035, 0.18, 'triangle');
      }
      if (!f.boss) return 0;
      n *= 0.05;
      o = {};
    }
  } else if (T < f.raw) m = TUNE.match;
  else {
    const c = Math.floor(q.c);
    m = markMul(f.weak, q.k);
    /* Plant opens its mark, as it does too little harm to gain from it: the next spell of any rune hits as if it matched */
    if (f.ripe < 0 && c > -f.ripe && !q.slight) f.ripe = c;
    if (f.ripe === c) m = TUNE.match;
    if (f.weak === 'P' && q.k.includes('P')) {
      f.weak = '';
      f.ripe = -c; /* below 0 while it waits for a later cast */
    }
  }
  const body = bodyMul(f.type, q.k, f.air) * nicheOf(q.s, f.type, f.air) * fitOf(f, q.k),
    free = f.type === 'moonless' && q.k.includes('M'),
    wear = q.w ?? 1;
  m *= body;
  if (doored(f, q.y)) {
    m *= TUNE.door.stop;
    if (f.nope <= 0) {
      f.nope = 1;
      fx('dull', f.x, f.y, { r: f.r, l: 0.3 });
      thud(24);
    }
  } else if (f.cue < T && !f.seal.length && Math.abs(body - 1) > 0.19) {
    f.cue = T + 0.5;
    body > 1 ? fx('spark', f.x, f.y, { r: f.r, l: 0.35 }) : fx('dull', f.x, f.y, { r: f.r, l: 0.3 });
  }
  if (!G.lesson && fitOf(f, q.k) < 1) {
    if (FOES[f.type].build === 'quick') {
      if (once('quick')) say('A quick foe', 'It slips large spells. Use one or two runes', 3.4, 56);
    } else if (once('heavy')) say('A heavy foe', 'It shrugs off short spells. Use three or more', 3.4, 56);
  }
  if (shies(f, q.k)) {
    if (FOES[f.type].spill) spill(f, q);
    else {
      m *= TUNE.shy.keep;
      if (o.share) o = { ...o, share: o.share * TUNE.shy.keep };
      if (f.nope <= 0) {
        f.nope = 1;
        fx('dull', f.x, f.y, { r: f.r, l: 0.3 });
        thud(24);
      }
    }
  }
  /* a boss behind its seal wears no tags */
  if (!f.seal.length && !echo && !q.felt.has(f)) touch(f, q);
  if (f.hush > 0) m *= f.dark + pp('dusk');
  if (hosted(f.type, f.air)) m *= lerp(...TUNE.host.wits, q.varied ?? 1);
  if (f.open > 0 && f.boss) m *= 1.25;
  m *=
    (f.air ? 1 + pp('air') : 1 + pp('land')) *
    (f.bare ? 1 + pp('bare') + pp('keyer', 1) : 1) *
    crossed(f, q) *
    (f.boss || f.type === 'elder' ? 1 + pp('w1') : 1);
  const icy = f.chill > 0.15 || f.stun > 0;
  if (icy) m *= 1 + pp('cold');
  if (o.crack && f.chill > 0.15) m *= o.crack;
  n *= q.p * m;
  if (o.share) n += f.hp * o.share * (f.boss ? 0.25 : f.type === 'elder' ? 0.6 : 1);
  if (o.cull && !f.boss && f.hp - n < f.mhp * o.cull) n = f.hp + 1;
  /* any other spell than the one that put it to sleep wakes it */
  if (f.asleep && f.asleep !== Math.floor(q.c)) rouse(f);
  const big = heft(f),
    lasting = 1 + TUNE.varied.effect * (q.varied || 0),
    long = (1 + 0.4 * has('cold')) * (1 + pp('froze')) * lasting;
  if (o.burn) f.burn = Math.max(f.burn, o.burn * q.p * m * (1 + pp('burn')));
  if (o.chill) f.chill = Math.min(1, Math.max(f.chill, o.chill)) + (f.chill > 0.9 ? 0 : 0.05);
  /* a worn spell holds and throws less, too. Flyers are light, walkers are not */
  if (!free) {
    if (o.stun) f.stun = Math.max(f.stun, o.stun * big * long * wear);
    if (o.hush) {
      f.dark = Math.max(f.hush > 0 ? f.dark : 0, o.dark ? duskHarm() : TUNE.moon.harm);
      f.hush = Math.max(f.hush, o.hush * lasting + pv('dusk', 1));
    }
    if (o.hex) f.hex = Math.max(f.hex, o.hex * lasting);
    if (o.kb) shove(f, o.kb * big * wear, q);
  }
  if (o.root) takeRoot(f, o.root * wear * lasting);
  if (o.sleep && grasp(f, 'stun', o.sleep * wear * lasting)) f.asleep = Math.floor(q.c);
  if (o.lag) f.lag = Math.max(f.lag, o.lag * wear * lasting);
  if (o.slick && !f.air) f.slick = T + o.slick;
  if (o.flip) flip(f, o.flip === 'air' ? 1 : 0, q);
  if (o.daze) f.daze = Math.max(f.daze, o.daze * lasting);
  if (pk.shock && q.k.includes('Z') && R() < pp('shock')) {
    f.stun = Math.max(f.stun, big);
    rung('shock');
  }
  /* an echo counts for the cast it came from */
  if (n > 0) G.struck.add(Math.floor(q.c));
  harm(f, n, q);
  if (f.type === 'thistle' && !f.dead && n > 0) blow(f, q);
  if (f.hex > 0 && !echo)
    for (const g of [...G.foes]) if (g !== f && g.hex > 0 && !g.dead && !g.seal.length && !g.shut) harm(g, n * 0.45, q);
  /* the light of a Ghost lantern falls on all of a kind */
  if (relic('thief2') && f.lamp === -Math.floor(q.c))
    for (const g of [...G.foes])
      if (g !== f && g.type === f.type && !g.dead && !g.seal.length && !g.shut) harm(g, n * relic('thief2'), q);
  /* a joined stroke ties what it strikes, for the harm that comes after, or holds it */
  if (wears('weaver') && G.joint.get(Math.floor(q.c))?.length) {
    f.hex = Math.max(f.hex, relic('weaver'));
    f.stun = Math.max(f.stun, relic('weaver2') * (f.boss ? 0.4 : 1));
  }
  return n;
}
/* how much farther a foe goes when thrown or pulled: more while it slides on ice, and less while it is Grounded */
const slideOf = f => (f.slick > T ? TUNE.ice.slide : 1) * (tagOf(f)?.k === 'S' ? 1 - TUNE.tag.grip * f.tag.n : 1),
  /* the same for a pull, which has a better hold on what is Magnetized */
  drawOf = f => slideOf(f) * (tagOf(f)?.k === 'I' ? 1 + TUNE.tag.drawn * f.tag.n : 1);
/* Throwing a foe back. Air alone cannot move a foe that walks. Every foe has only so much give, and then it digs in */
function shove(f, n, q) {
  if (!f.air && f.slick < T && /^G+$/.test(q.k)) return;
  const ease = slideOf(f),
    want = n * (f.air ? 1.3 : 0.75) * ease * (q.push ?? 1) - f.kb,
    go = Math.min(Math.max(0, want), f.give * ease);
  if (go <= 0) return;
  f.give -= go / ease;
  f.kb += go;
}
/* how much push is left in a spell that throws, from 1 down to 0 */
const throws = k => resolve(k).some(s => THROWS.has(s)),
  pushOf = k => (throws(k) ? clamp(1 - 0.5 * G.push, 0, 1) : 1);
function harm(f, n, q) {
  if (q) f.by = q; /* a burn finishes what this spell began */
  f.hp -= n;
  f.hit = 1;
  if (n > 0 && aiming(f)) f.gun = FOES[f.type].every; /* its shot is spoiled */
  if (G.test?.nums && n >= 0.5)
    fx('num', f.x + (R() - 0.5) * 22, f.y - f.r - 4, { s: n < 10 ? n.toFixed(1) : Math.round(n), l: 0.7 });
  if (!f.dead && (f.hp <= 0 || (pk.cull && !f.boss && f.type !== 'elder' && f.hp < f.mhp * pp('cull')))) {
    if (f.hp > 0) rung('cull');
    else if (q && wears('wyrm')) sate(f, Math.min(-f.hp, f.mhp));
    fell(f, q);
    if (n > f.mhp * TUNE.overkill && !FOES[f.type].bit)
      fx('boom', f.x, f.y - f.r - 14, { r: clamp(f.r * 0.8, 15, 26), l: 0.9 });
  }
}
/* the fangs: n is the harm a fallen foe had no use for. It goes to the nearest one that can be hurt, or to all close by, or there was so little that the next spell is readied.
   A bite never bites again */
function sate(f, n) {
  const { far, waste } = TUNE.relic.wyrm,
    near = G.foes
      .filter(g => g !== f && !g.dead && !g.deep && !g.seal.length && !g.shut && hyp(g.x - f.x, g.y - f.y) < far)
      .sort((a, b) => hyp(a.x - f.x, a.y - f.y) - hyp(b.x - f.x, b.y - f.y));
  if (relic('wyrm') && near[0]) bite(f, near[0], n * relic('wyrm'));
  if (relic('wyrm2')) for (const g of near) bite(f, g, n * relic('wyrm2'));
  if (relic('wyrm3') && !G.keen && n < f.mhp * waste) {
    G.keen = 1;
    fx('text', W / 2, G.y - 120, { s: `+${pct(relic('wyrm3'))}`, c: RUNES.O.c, l: 0.9 });
  }
}
function bite(f, g, n) {
  if (n < 0.5) return;
  fx('fang', g.x, g.y, { r: g.r, x0: f.x, y0: f.y, l: 0.35 });
  G.later.push({ t: 0.12, f: () => g.dead || harm(g, n) });
}
/* one layer of a seal comes away */
function crack(f) {
  f.lock--;
  if (f.knot) f.tie = f.tied;
  f.stun = Math.max(f.stun, f.boss ? 0.15 : 0.4);
  f.hit = 0.6;
  ring(f.x, f.y, f.r * 1.5, f.r + 30, 0.35, '#fff6df');
  bits(f.x, f.y - f.r, 7, '#ffe9a8');
  strum(f.seal, 0.04, 0.05);
  gain(2 * f.seal.length);
}
/* shakes a layer off a seal, or one rune off the last layer. The last rune holds */
function loosen(f) {
  if (f.lock > 1) return (crack(f), true);
  if (f.seal.length < 2) return false;
  const k = f.seal[f.seal.length - 1];
  f.seal = f.seal.slice(0, -1);
  f.hit = 0.6;
  fx('chip', f.x, f.y - f.r - 12, { vx: (R() - 0.5) * 160, vy: -140, l: 0.8, c: RUNES[k].c, g: k });
  strum([k], 0.04, 0.05);
  gain(2);
  return true;
}
/* out of the ground, blinking */
function unearth(f) {
  f.deep = 0;
  f.stun = Math.max(f.stun, 1.3);
  f.bare = 1;
  f.born = 1;
  shake = Math.max(shake, 0.25);
  bits(f.x, f.y, 14, '#a5845f');
  ring(f.x, f.y, 8, f.r + 26, 0.4, '#c9a06b', 'floor');
  thud(40);
  askStep(f, null, 1);
}
function unseal(f, q) {
  f.bare = 1;
  G.door = 1;
  goalStep('seals');
  G.seals++;
  G.opening = { c: q.c, n: G.opening?.c === q.c ? G.opening.n + 1 : 1 };
  if (G.opening.n === TUNE.feat.keys) earn('keys');
  f.kb = Math.max(f.kb, f.boss ? 56 * Math.max(0.15, 1 - f.age / 110) : 34);
  const l = f.seal;
  f.seal = [];
  f.open = f.boss || f.type === 'elder' ? 6 + pv('agape') : 0;
  if (f.type === 'weaver') f.open *= lerp(...TUNE.weaver.open, clamp(f.tie / f.tied, 0, 1));
  l.forEach((k, i) => {
    const a = -Math.PI / 2 + (i - (l.length - 1) / 2) * 0.7;
    fx('chip', f.x + Math.cos(a) * f.r, f.y - f.r - 12, {
      vx: Math.cos(a) * 150,
      vy: -120 - R() * 60,
      l: 0.8,
      c: RUNES[k].c,
      g: k,
    });
  });
  ring(f.x, f.y, f.r, f.r + 46, 0.5, '#fff6df');
  strum(l, 0.055, 0.09);
  rung('sealL');
  gain(3 * l.length * (1 + pp('sealL')) * (pk.keyer ? pv('keyer') : 1));
  if (has('burst') || pk.burstS) {
    const b = has('burst') + pp('burstS'),
      p = hpAt(dread(G.night)) * 0.8 * b;
    G.later.push({
      t: 0.05,
      f: () => {
        disc2(f.x, f.y, 66, 0.4, '#fff6df');
        for (const g of [...G.foes])
          if (g !== f && hyp(g.x - f.x, g.y - f.y) < 66 + g.r && !g.seal.length && !g.shut && !g.deep) harm(g, 12 * p);
      },
    });
  }
}
function gain(n) {
  G.light += n * G.harmony * lightMul();
}
function fell(f, q) {
  f.dead = 1;
  G.kills++;
  const d = FOES[f.type];
  askStep(f, q || f.by);
  /* felled in the light of a Dim lantern */
  if (f.lamp > T && relic('thief3')) {
    for (const g of G.foes) if (!g.dead) g.lag = Math.max(g.lag, relic('thief3'));
    ring(f.x, f.y, 20, 220, 0.7, '#fff0b4', 'floor');
  }
  if (q) {
    q.took = (q.took || 0) + 1;
    if (q.took === 3) goalStep('flock');
    if (q.took === TUNE.feat.flock) earn('flock');
    if (d.air && /[GZ]/.test(q.k)) goalStep('air');
  }
  gain(d.light * f.bulk * (1 + 0.15 * (dread(G.night) - 1)) * (f.boss || f.type === 'elder' ? 1 + pp('bigL') : 1));
  if (q && pk.many) {
    q.fell = (q.fell || 0) + 1;
    if (q.fell === 3) {
      tune(pv('many'));
      rung('many');
    }
  }
  if (f.boss || f.type === 'elder') rung('bigL');
  if (f.bare) rung('bare');
  fx('poof', f.x, f.y, { l: 0.5, f });
  bits(f.x, f.y, f.boss === 1 ? 46 : f.type === 'elder' ? 26 : 9, land.p.foe);
  ring(f.x, f.y, f.r * 0.6, f.r + 22, 0.4, land.p.foe);
  pluck();
  if (f.type === 'puff')
    for (let i = -1; i < 2; i++)
      spawn('spore', f.x + i * 17, f.y - 6 + Math.abs(i) * 6, { x0: f.x + i * 26, weak: f.weak, born: 0.2 });
  if (has('spread') && f.burn > 1)
    for (const g of G.foes)
      if (!g.dead && hyp(g.x - f.x, g.y - f.y) < 90) g.burn = Math.max(g.burn, f.burn * 0.5 * has('spread'));
  if (f.tag?.full && tagOf(f)) {
    const g = closest(f.x, f.y, 160, new Set([f]));
    if (g && !g.seal.length && !FOES[g.type].bit) {
      g.burn = Math.max(g.burn, f.burn * TUNE.tag.spark);
      mark(g, 'E', 'ablaze');
    }
  }
  if (pk.pass && f.burn > 1) {
    const g = closest(f.x, f.y, 160, new Set([f]));
    if (g) {
      g.burn = Math.max(g.burn, f.burn * pp('pass'));
      rung('pass');
    }
  }
  if (WI(7) && !f.boss && !d.bit && R() < RULE.mote()) spawn('mote', f.x, f.y);
  if (f.type === 'elder') {
    G.elderDown = 1;
    say('The elder falls', 'It leaves you a second gift', 2.6);
    chime(4, 6, 8);
  }
  if (f.type === 'coil') {
    const h = G.foes.find(g => g.id === f.lead);
    if (h && !G.foes.some(g => g.type === 'coil' && !g.dead)) {
      h.shut = 0;
      h.kb = 70;
      say('The head is open', '', 1.6);
    }
  }
  if (f.boss === 1 && !G.foes.some(g => g.boss === 1 && !g.dead)) bossDown(f);
}
/* the whole levels a relic has */
const levelOf = k => Math.floor(save.relics[k] || 0),
  versions = b => Object.keys(RELICS).filter(k => RELICS[k].of === b);
/* A boss leaves its relic in place of that night's gift, and the player picks which version. One is marked from the start, so nothing is lost by moving on.
   Not in winter 0, where any night can be reached, nor in the daily, which is played without them, nor for a keeper who could not use it */
function leaveRelic(k) {
  G.trophy = null;
  if (G.test || G.daily || zen() || !opened('relics') || (k === 'weaver' && keeper().rest)) return;
  const l = versions(k);
  G.trophy = { of: k, n: G.night, pick: l.find(q => G.relics[q]) || l.find(q => levelOf(q) < TUNE.relic.top) || l[0] };
}
/* whether a relic stands in for the gift of the night just kept */
const relicNight = () => bossNight(G.night) && !!G.trophy;
/* where picking a relic on night n would bring it. The further behind the best it is, the more a pick is worth */
function raised(k, n) {
  const { need, top } = TUNE.relic,
    best = Math.max(...Object.keys(RELICS).map(levelOf));
  let lv = levelOf(k);
  if (!lv) return 1;
  let got = Math.round((save.relics[k] - lv) * (need[lv - 1] || 1)) + 1 + best - lv + Math.floor((n - 1) / 8);
  while (lv < top && got >= need[lv - 1]) got -= need[lv++ - 1];
  return lv < top ? lv + got / need[lv - 1] : top;
}
/* keeps the relic that is marked, for this save */
function keepRelic({ n, pick: k }) {
  save.relics[k] = raised(k, n);
  save.relic ||= k;
}
/* and wears it in this vigil, in place of another version of the same one, or in an empty slot */
function takeRelic() {
  const k = G.trophy?.pick;
  if (!k) return;
  keepRelic(G.trophy);
  G.trophy.pick = '';
  G.hoard[k] = levelOf(k);
  putOn(k);
  push();
}
function putOn(k) {
  for (const q of versions(RELICS[k].of)) delete G.relics[q];
  if (Object.keys(G.relics).length < TUNE.relic.slots) G.relics[k] = G.hoard[k];
}
function bossDown(f) {
  leaveRelic(f.type);
  for (const g of G.foes)
    if (!g.dead) {
      g.dead = 1;
      fx('poof', g.x, g.y, { l: 0.5, f: g });
      bits(g.x, g.y, 6, land.p.foe);
    }
  shake = soft() ? 0.3 : 1;
  disc2(f.x, f.y, 190, 0.9, land.p.moon);
  strum(['S', 'E', 'G', 'M', 'O'], 0.09, 0.12);
  G.zones = [];
  G.falls = [];
  if (G.night % 8 === 0 && G.winter + G.past > save.beat && !G.test && !G.daily) {
    save.beat = Math.min(TOP, G.winter + G.past);
    G.opened = 1;
    push();
  }
}

/* ---------- the shapes spells are made of ---------- */
/* how far f is from x, y as a spell on the ground measures it */
const farFrom = (f, x, y) => hyp((f.x - x) / TUNE.ground.wide, (f.y - y) / TUNE.ground.tall);
const close = (x, y, r, fn) => {
  for (const f of [...G.foes]) if (!f.dead && farFrom(f, x, y) < r + f.r * 0.8) fn(f);
};
/* a foe that a blow could reach. A closed boss cannot be hurt, but a lit lantern can */
const bared = f => !f.deep && (!f.shut || f.lit);
/* q: a spell that digs can find what is under the ground */
const closest = (x, y, r = 60, not, q) => {
  let b = null,
    d = r;
  for (const f of G.foes) {
    if (f.dead || (f.deep && !q?.dig) || not?.has(f) || (f.type === 'wraith' && f.fade > 0.5)) continue;
    const e = hyp(f.x - x, f.y - y) - f.r;
    if (e < d) {
      d = e;
      b = f;
    }
  }
  return b;
};
/* how much farther varied casting carries the spell just cast */
const carry = () => (1 + TUNE.varied.reach * G.varied) * G.swell;
const reach = () => (1 + pp('wide')) * carry();
/* strongest at the middle, weakest at the rim */
const aim = (d, r) => lerp(1.2, 0.6, clamp((d / r - 0.2) / 0.8, 0, 1));
function blast(q, x, y, r, n, o = {}) {
  r *= reach();
  burst(x, y, r, 0.55, q.s);
  bits(x, y, Math.min(18, (r / 8) | 0), tintOf(q), q.s[0]);
  close(x, y, r, f => hit(f, n * aim(farFrom(f, x, y), r), q, o));
}
/* wind from the lantern toward the spot you tap. half is half its angle */
function gust(q, half, len, n, o = {}) {
  const [x0, y0] = q.from || [W / 2, G.y - 26],
    a = Math.atan2(q.y - y0, q.x - x0);
  len *= reach();
  fx('cone', x0, y0, { a, half, len, l: 0.75, c: tintOf(q) });
  for (const f of [...G.foes]) {
    if (f.dead) continue;
    const dx = f.x - x0,
      dy = f.y - y0,
      d = hyp(dx, dy) || 1;
    let v = Math.abs(Math.atan2(dy, dx) - a);
    if (v > Math.PI) v = TAU - v;
    if (d - f.r < len && v < half + Math.asin(Math.min(1, (f.r * 0.7) / d))) hit(f, n, q, o);
  }
}
function pull(x, y, r, d) {
  fx('suck', x, y, { r, l: 0.5, c: RUNES.M.c });
  close(x, y, r, f => {
    if (f.boss || f.deep || f.type === 'moonless') return;
    const e = hyp(f.x - x, f.y - y) || 1,
      s = Math.min(d * drawOf(f), e * 0.8) * (f.type === 'elder' ? 0.3 : 1);
    f.slideX = ((x - f.x) / e) * s;
    f.slideY = ((y - f.y) / e) * s;
  });
}
function drop(q, x, y, d, r, n, o = {}) {
  r *= reach();
  G.falls.push({ x, y, t: 0, d, r, n, o, q });
}
function arc(q, x, y, n, jumps, reach, o = {}) {
  jumps += pv('bolt');
  reach *= carry();
  const seen = new Set(),
    p = q.from ? [...q.from] : [W / 2 + 17, G.y - 50];
  let f = closest(x, y, 70, null, q);
  if (!f) {
    fx('zap', 0, 0, { p: [...p, x, y], l: 0.3, c: RUNES.Z.c });
    return;
  }
  for (let i = 0; i <= jumps && f; i++) {
    seen.add(f);
    const px = f.x,
      py = f.y;
    p.push(px, py);
    hit(f, n * (i ? 0.85 : 1), q, o);
    /* what is Magnetized draws the next leap */
    f =
      closest(px, py, reach, new Set(G.foes.filter(g => seen.has(g) || tagOf(g)?.k !== 'I')), q) ||
      closest(px, py, reach, seen, q);
  }
  fx('zap', 0, 0, { p, l: 0.38, c: RUNES.Z.c });
}
function smite(q, x, y, n, f, thin) {
  if (thin) fx('bolt', x, y, { l: 0.32, c: RUNES.Z.c });
  else fx('pillar', x, y, { w: 26, l: 0.6, c: RUNES.O.c });
  if (f && !f.dead) hit(f, n, q, {});
  close(x, y, thin ? 14 : 44, g => {
    if (g !== f) hit(g, n * 0.4, q, {});
  });
  if (!thin) {
    shake = Math.max(shake, 0.35);
    bits(x, y, 12, RUNES.O.c, 'O');
  }
}
function beam(q, da, w, n, o = {}) {
  const [x0, y0] = q.from || [W / 2 + 17, G.y - 52],
    a = Math.atan2(q.y - y0, q.x - x0) + da,
    ux = Math.cos(a),
    uy = Math.sin(a);
  w *= carry();
  fx('beam', x0, y0, { ux, uy, w, l: 0.55, c: tintOf(q), c2: tint2(q) });
  for (const f of [...G.foes]) {
    const dx = f.x - x0,
      dy = f.y - y0;
    if (!f.dead && dx * ux + dy * uy > 0 && Math.abs(dx * uy - dy * ux) < w + f.r) hit(f, n, q, o);
  }
  if (q.bent) return;
  /* a mirror in its way sends it on toward the two foes nearest to it */
  const { reach: lip, part } = TUNE.works.mirror;
  for (const s of G.works) {
    const dx = s.x - x0,
      dy = s.y - y0;
    if (s.kind !== 'mirror' || dx * ux + dy * uy < 0 || Math.abs(dx * uy - dy * ux) > w + lip * farther(s)) continue;
    const not = new Set();
    for (let i = 0; i < 2; i++) {
      const f = closest(s.x, s.y, 400, not, q);
      if (!f) break;
      not.add(f);
      s.lit = T + 0.3;
      beam({ ...q, from: [s.x, s.y - 24], x: f.x, y: f.y, bent: 1 }, 0, w * 0.7, n * part, o);
    }
  }
}
/* o: as in a spell, and for a patch also: grow: seconds until it has spread to all of r. once: it only touches each foe as it comes in, and this many in all.
   keeps: tags do not run out in it. doze: seconds in it until a foe nods off */
function zone(q, k, x, y, r, l, n, o = {}) {
  r *= reach();
  l *= 1 + TUNE.varied.effect * q.varied;
  G.zones.push({
    k,
    x,
    y,
    r: o.grow ? r * TUNE.grow : r,
    full: r,
    t: 0,
    l,
    n,
    q,
    o,
    tick: 0.05,
    zap: 0.3,
    ph: R() * 9,
    fed: 0,
    in: new Map() /* how long each foe has been in it, or that it was touched */,
  });
}
/* One wall of each spell. While it stands, casting that spell again moves it and does no more: its time, strength and wards stay as they were.
   Echoes are not casts, and raise it anew. Gives back whether a wall was raised */
function wall(q, k, y, l, n, o = {}, half = 1e3) {
  y = clamp(y, horizon() + 30, G.y - 70);
  const old = G.walls.find(w => w.q.s === q.s),
    move = old && !q.again && old.l - old.t > TUNE.wallEnd;
  half = move ? old.half : half * (half < 1e3 ? reach() : 1);
  G.walls = G.walls.filter(w => w !== old && (Math.abs(w.y - y) > 30 || Math.abs(w.x - q.x) > w.half + half));
  shake = Math.max(shake, 0.25);
  if (move) {
    bits(old.x, old.y, 14, tintOf(old.q));
    G.walls.push(Object.assign(old, { x: q.x, y, up: 0, over: new Map() }));
    if (once('moved')) say('The wall moves', 'It keeps the time it had left', 3.4, 56);
    return false;
  }
  G.walls.push({
    k,
    x: q.x,
    half,
    y,
    t: 0,
    up: 0 /* seconds since it rose where it is */,
    l: l + pv('walls'),
    n: n * (1 + pp('walls', 1)),
    q,
    o,
    sky: k === 'light',
    heard: new Set() /* the spells its stones have echoed */,
    over: new Map() /* how long each foe has stood at a canyon's edge, and no end once it has leapt */,
    fill: null /* what a canyon is filled with, as a spell: n, q, o */,
    whole: 1 /* how much of a hedge stands */,
    tick: 0.1,
  });
  return true;
}
/* Menhir's stones give back a spell cast near them, at the foe nearest to them. Each spell once for as long as they stand, and never their own */
function echoes(k, parts, x, y, p, w, push, id) {
  const m = G.walls.find(
    m => m.k === 'stone' && Math.abs(y - m.y) < TUNE.stones.hear && Math.abs(x - m.x) < m.half + TUNE.stones.hear / 2,
  );
  if (!m || m.heard.has(k) || parts.some(s => GUARDS.has(s))) return;
  m.heard.add(k);
  G.later.push({
    t: TUNE.stones.after,
    f: () => {
      const f = G.walls.includes(m) && closest(m.x, m.y - 20, m.half + TUNE.stones.hear / 2);
      if (!f) return;
      m.sing = T + 0.7;
      m.tone = RUNES[k[0]].c;
      ring(m.x, m.y, 10, m.half, 0.5, m.tone, 'floor');
      loose(k, parts, f.x, f.y, p * TUNE.stones.part, w * TUNE.stones.part, 1, push * TUNE.stones.part, id + 0.4);
    },
  });
}
function wave(q, k, n, o = {}, half = 1e3, far = 1e4) {
  half *= half < 1e3 ? reach() : 1;
  G.waves.push({
    k,
    q,
    n,
    o,
    x: clamp(q.x, Math.min(half, W / 2), W - Math.min(half, W / 2)),
    half,
    end: G.y - far * reach(),
    y: G.y - 20,
    t: 0,
    on: new Set(),
    v: k === 'halo' ? 330 : k === 'wyrm' ? 300 : 360,
  });
}
function ringWave(q, x, y, n, o = {}) {
  G.waves.push({ k: 'corona', q, n, o, x, y, t: 0, on: new Set(), back: 0 });
}
function darts(q, num, n, o = {}) {
  for (let i = 0; i < num; i++) {
    const a = -Math.PI / 2 + (i - (num - 1) / 2) * (2.4 / num);
    G.darts.push({
      x: W / 2 + 17,
      y: G.y - 52,
      vx: Math.cos(a) * 260,
      vy: Math.sin(a) * 260,
      n,
      q,
      o,
      t: -i * 0.04,
      l: 2.6,
      home: 1,
      c: i % 2 ? tintOf(q) : tint2(q),
      px: q.x,
      py: q.y,
    });
  }
}
/* no foe takes more than four, however close it stands */
function shards(q, num, n, o = {}, l = 0.7, wide = 0) {
  const took = new Map();
  for (let i = 0; i < num; i++) {
    const a = (i * TAU) / num + 0.1;
    G.darts.push({
      x: q.x + Math.cos(a) * wide,
      y: q.y,
      vx: Math.cos(a) * 330,
      vy: Math.sin(a) * 330,
      n,
      q,
      o,
      t: 0,
      l,
      took,
      on: new Set(),
      c: i % 2 ? tintOf(q) : tint2(q),
    });
  }
}

/* ---------- spells that wait: a rune held in hand, turrets, a gate, and foes dragged down or lifted ---------- */
/* the spell of one rune out of the larger spell q, a part as strong. Of two runes, both their spells, which strike as one that holds them both */
function single(q, runes, x, y, part, o = {}) {
  const felt = new Set();
  for (const r of runes) SPELLS[r][2]({ ...q, x, y, k: runes, s: r, p: q.p * part, dig: digs(runes), felt, ...o });
}
/* the rune r, or two of them, stays in hand after the spell. An echo of it adds a few more */
function hold(q, r) {
  const { shots, last, more } = TUNE.hold;
  single(q, r, q.x, q.y, partOf(TUNE.hold, r));
  if (q.again && G.inHand) G.inHand.n += more;
  else G.inHand = { r, n: shots, l: last, t: 0, gap: 0, q };
  if (once('hold')) say('A rune in your hand', 'Tap with no rune drawn to throw it', 3.4, 56);
}
/* how strong each rune of a throw is */
const partOf = ({ part, twin }, runes) => (runes.length > 1 ? twin : part);
/* a tap with a rune in hand. Gives back whether it was one. A tap that comes too soon throws nothing, and costs nothing */
function throwAt(x, y) {
  const h = G.inHand;
  if (!h) return false;
  if (h.gap > 0) return true;
  h.gap = TUNE.hold.gap;
  h.n--;
  const [tx, ty] = landing(x, y, h.r),
    c = h.q.c + 0.01 * (h.n + 1); /* each throw can open a seal of its own */
  G.shots.push({
    t: 0,
    l: 0.17,
    x: tx,
    y: ty,
    k: h.r,
    list: [...h.r],
    go: () => {
      const part = partOf(TUNE.hold, h.r);
      pour(h.r, { ...h.q, x: tx, y: ty, p: h.q.p * part });
      single(h.q, h.r, tx, ty, part, { c, slight: 1 });
    },
  });
  strum([...h.r], 0.03, 0.08);
  G.cast = 1;
  if (h.n < 1) G.inHand = null;
  return true;
}
/* ---------- constructs: see WORKS ---------- */
/* Builds one of a kind where the tap is, or a turret for each of runes, round it. One throws a rune, or two together. Only one turret of each stands at a time,
   so a new one takes the place of the old. An echo only lets what it echoes stand longer */
function construct(q, kind, runes = ['']) {
  const { most, more, anvil } = TUNE.works,
    { last, every, apart, part, twin } = TUNE.works[kind],
    old = G.works.filter(s => s.kind === kind && runes.includes(s.r));
  if (q.again && old.length) {
    for (const s of old) s.l += more;
    return;
  }
  if (kind === 'turret') G.works = G.works.filter(s => !old.includes(s));
  const n = runes.length,
    long = (1 + TUNE.varied.effect * q.varied) * (G.anvil ? anvil : 1);
  G.anvil = 0;
  runes.forEach((r, i) => {
    const a = -Math.PI / 2 + (i * TAU) / n,
      d = n > 1 ? apart : 0,
      x = clamp(q.x + Math.cos(a) * d, 20, W - 20),
      y = clamp(q.y + Math.sin(a) * d * TUNE.ground.tall, horizon() + 20, G.y - 80);
    G.works.push({
      kind,
      part: partOf({ part: part?.[n > 1 ? 1 : 0], twin }, r) /* how strong a turret's throw is */,
      n: 0 /* times it has worked so far */,
      x,
      y,
      r,
      q,
      t: 0,
      l: last * long,
      gun: 0.5 + (i * (every || 0)) / n,
      past: new Set(
        G.foes.filter(f => farFrom(f, x, y) < TUNE.works.foot * 2 + f.r),
      ) /* foes it was built among. They walk round it */,
    });
    blast(q, x, y, 30, 14);
  });
  G.works = G.works.slice(-most);
  thud(50);
  if (once('works')) say('A construct stands', 'Three can. Heavy foes that reach one knock it down', 3.4, 56);
}
/* how much farther a construct reaches for a Trellis beside it */
const farther = s =>
  reach() *
  (s.kind !== 'trellis' &&
  G.works.some(t => t.kind === 'trellis' && hyp(t.x - s.x, t.y - s.y) < TUNE.works.trellis.reach)
    ? TUNE.works.trellis.far
    : 1);
/* what each kind does when it is its turn, with its own numbers w and how far it reaches. Gives back false if there was nothing to do */
const WORKING = {
  turret(s, w, far) {
    const f = closest(s.x, s.y, far, new Set(G.foes.filter(f => !struckBy(f, s.r))));
    if (!f) return false;
    const x = f.x,
      y = backOf(f);
    toss(s, s.r, x, y, (c, from) => single(s.q, s.r, x, y, s.part, { c, from, slight: 1 }));
  },
  ballista(s, w, far) {
    /* the largest is the one with the most health when whole */
    const f = G.foes
      .filter(f => !f.dead && f.born > 0.4 && hyp(f.x - s.x, f.y - s.y) < far && largeFor(f, s.q.k))
      .reduce((a, b) => (a && a.mhp >= b.mhp ? a : b), null);
    if (!f) return false;
    toss(s, 'I', f.x, f.y, c => {
      if (!f.dead) hit(f, w.harm, { ...s.q, x: f.x, y: backOf(f), c }, { kb: 20 });
      burst(f.x, f.y, 16, 0.4, 'S');
    });
  },
  brazier: (s, w, far) => pulse(s, far, w.harm, { burn: w.burn }),
  cold: (s, w, far) => pulse(s, far, w.harm, { chill: w.chill }),
  pylon(s, w, far) {
    const zap = (...p) => fx('zap', 0, 0, { p, l: 0.3, c: RUNES.Z.c }),
      q = { ...s.q, c: s.q.c + 0.01 * s.n },
      on = new Set();
    /* it joins with those built after it, so each pair strikes once */
    for (const t of G.works.slice(G.works.indexOf(s) + 1)) {
      const dx = t.x - s.x,
        dy = t.y - s.y,
        d = hyp(dx, dy) || 1;
      if (t.kind !== 'pylon' || d > w.join * farther(s)) continue;
      t.lit = T + 0.3;
      zap(s.x, s.y - 38, t.x, t.y - 38);
      for (const f of [...G.foes]) {
        const u = clamp(((f.x - s.x) * dx + (f.y - s.y) * dy) / d ** 2, 0, 1);
        if (f.dead || on.has(f) || hyp(f.x - s.x - dx * u, f.y - s.y - dy * u) > w.line + f.r) continue;
        on.add(f);
        hit(f, w.harm * 2, q, { stun: w.jolt });
      }
    }
    const f = closest(s.x, s.y, far, new Set([...on, ...G.foes.filter(f => !struckBy(f, s.q.k))]));
    if (f) {
      zap(s.x, s.y - 38, f.x, f.y);
      hit(f, w.harm, q);
      on.add(f);
    }
    return on.size > 0;
  },
  lodestone(s, w, far) {
    for (const f of [...G.foes]) {
      if (f.dead || !FOES[f.type].bit || hyp(f.x - s.x, f.y - s.y) > far) continue;
      f.slideX = (s.x - f.x) * 0.7;
      f.slideY = (s.y - f.y) * 0.7;
      if (hyp(f.x - s.x, f.y - s.y) < 40) harm(f, f.hp + 1, s.q);
      s.lit = T + 0.3;
    }
  },
};
/* whether a foe is one that a golem or a Ballista would go for */
const largeFor = (f, k) => !FOES[f.type].bit && !(f.fade > 0.5) && struckBy(f, k);
/* something flies from a construct to x, y. Each can take a layer off a seal, as a cast of its own */
function toss(s, k, x, y, fn) {
  const from = [s.x, s.y - 40],
    c = s.q.c + 0.01 * (s.n + 1);
  G.shots.push({ t: 0, l: 0.17, x, y, k, list: [...k], from, go: () => fn(c, from) });
}
/* harm to all round a construct */
function pulse(s, far, n, o) {
  let any = false;
  close(s.x, s.y, far, f => {
    any = true;
    hit(f, n, { ...s.q, x: s.x, y: s.y, slight: 1, c: s.q.c + 0.01 * (s.n % 90) }, o);
  });
  return any;
}
function moveWork(s, dt) {
  const w = TUNE.works[s.kind];
  s.t += dt;
  const by = G.foes.find(
    f =>
      !f.dead &&
      !f.air &&
      !f.deep &&
      f.born > 0.5 &&
      (f.boss || f.type === 'elder' || FOES[f.type].build === 'heavy') &&
      !s.past.has(f) &&
      farFrom(f, s.x, s.y) < TUNE.works.foot + f.r * 0.5,
  );
  if (by) {
    s.t = s.l;
    bits(s.x, s.y - 16, 14, RUNES.I.c, 'I');
    thud(50);
    return;
  }
  if (s.kind === 'fan') {
    /* it blows up the field. What is in its wind is slowed for as long as it stays there */
    const far = w.reach * farther(s);
    for (const f of G.foes)
      if (!f.boss && !f.deep && Math.abs(f.x - s.x) < w.half + f.r * 0.5 && f.y < s.y + 10 && f.y > s.y - far)
        f.wind = (f.air ? w.air : w.land) ** (f.type === 'elder' ? 0.3 : 1);
    return;
  }
  s.gun -= dt * (G.spun > 0 ? TUNE.works.fast : 1);
  if (s.gun > 0 || !WORKING[s.kind] || WORKING[s.kind](s, w, w.reach * farther(s)) === false) return;
  s.gun = w.every;
  s.n++;
  if (s.kind !== 'lodestone') s.lit = T + 0.3;
}
/* Harvest: fruit along the wall. The first of a night mends it, and the rest only cover it until dawn */
function sow(q) {
  burst(q.x, q.y, 30, 0.5, 'PO');
  if (q.again) return;
  for (const u of TUNE.fruit.at) {
    const x = u * W;
    if (!G.fruit.some(f => f.x === x)) G.fruit.push({ x, y: G.y - 34, t: 0, brief: G.sown });
  }
  if (G.sown && once('sown')) say('A later harvest', 'Its fruit shields the wall until dawn', 3, 56);
  G.sown = 1;
}
/* lends the wall some health until dawn */
function lend(n, x, y) {
  G.cover = Math.min(TUNE.cover, G.cover + n);
  fx('text', x, y - 20, { s: '+' + n, c: RUNES.P.c, l: 0.9 });
}
/* picks a ripe fruit under a tap. Gives back whether there was one */
function pluckFruit(x, y) {
  const { ripe, mend: n } = TUNE.fruit,
    f = G.fruit.find(f => f.t > ripe && hyp(f.x - x, f.y - y) < 30);
  if (!f) return false;
  G.fruit = G.fruit.filter(g => g !== f);
  if (f.brief) {
    lend(n, f.x, f.y);
  } else mend(n);
  ring(f.x, f.y, 6, 34, 0.4, RUNES[f.brief ? 'P' : 'O'].c);
  bits(f.x, f.y, 8, RUNES.P.c, 'P');
  chime(4, 6);
  return true;
}
/* ---------- a canyon, a golem and an hourglass ---------- */
/* splits the ground, or all of it from side to side. While it stands, casting it again moves it as it does a wall, with whatever fills it */
function canyon(q, great) {
  const c = TUNE.canyon,
    { fall } = c;
  if (!(great ? wall(q, 'canyon', q.y, c.great.last, 0) : wall(q, 'canyon', q.y, c.last, 0, {}, c.half))) return;
  const w = G.walls[G.walls.length - 1];
  for (const f of [...G.foes])
    if (Math.abs(f.x - w.x) < w.half && Math.abs(f.y - w.y) < f.r + 24) hit(f, fall, q, { land: 1, stun: 0.5 });
  thud(70);
  if (once('canyon')) say('The ground is open', 'Cast a spell of one rune alone into it to fill it', 3.4, 56);
}
/* the canyon that a spell of k would fill if it landed at x, y: the nearest one, and only for one element alone */
function canyonBy(k, x, y) {
  if (new Set(k).size > 1) return null;
  const { near, deep } = TUNE.canyon,
    off = w => Math.abs(y - w.y);
  return G.walls
    .filter(w => w.k === 'canyon' && off(w) < near + deep / 2 && Math.abs(x - w.x) < w.half + 20)
    .reduce((a, b) => (a && off(a) <= off(b) ? a : b), null);
}
/* a spell that lands by a canyon fills it, in place of what it held. Only the first filling makes it last longer */
function pour(k, q) {
  const { full, most, deep, fill, great } = TUNE.canyon,
    w = canyonBy(k, q.x, q.y);
  if (!w) return;
  const [n, o] = fill[k[0]];
  if (!w.fill) w.l = Math.max(w.l, Math.min(most, w.t + full));
  w.fill = { n: n * (w.half < 900 ? 1 : great.part), o, q: { ...q, k, s: k[0], felt: new Set(), slight: 1, dig: 0 } };
  burst(w.half < 900 ? w.x : q.x, w.y + deep / 2, 60, 0.6, k[0]);
  tone(RUNES[k[0]].note / 2, 0.05, 0.6, 'triangle');
}
const atBrink = (w, f) => Math.abs(f.x - w.x) < w.half + 4 && f.y <= w.y && f.y > w.y - f.r - 10;
/* whether a wall is one that stops a foe where it stands. A canyon does so for a while only, but Delvers never cross one */
const stops = (w, f) =>
  w.k === 'canyon'
    ? !f.air && (f.type === 'mole' || !(w.over.get(f) >= TUNE.canyon.brink))
    : !f.deep && (w.sky || !f.air);
/* foes that walk gather themselves at the edge, slower when cold or held, and leap. One thrown well back has to do it again */
function moveCanyon(w, dt) {
  const { brink, deep } = TUNE.canyon;
  for (const f of G.foes) {
    if (f.dead || f.air || f.lead !== undefined) continue;
    const t = w.over.get(f) || 0,
      edge = atBrink(w, f);
    if (edge && f.deep) unearth(f);
    if (t === Infinity) {
      if (f.y < w.y - f.r - 40) w.over.delete(f);
    } else if (edge && f.type !== 'mole' && f.stun <= 0) {
      const now = t + dt * (1 - 0.6 * Math.min(1, f.chill)) * (f.lag > 0 ? 0.35 : 1);
      w.over.set(f, now < brink ? now : Infinity);
      if (now < brink || f.boss) continue;
      f.slideY += f.r + deep + 6;
      f.hop = T + HOP;
    }
  }
}
/* a hedge gives way to those who push at it, and grows back while nobody does */
function moveHedge(w, dt) {
  const { wear, heavy, back } = TUNE.hedge,
    push = G.foes.reduce(
      (n, f) =>
        n +
        (!f.dead && !f.air && !f.deep && f.stun <= 0 && atBrink(w, f)
          ? f.boss || FOES[f.type].build === 'heavy'
            ? heavy
            : 1
          : 0),
      0,
    );
  w.whole = Math.min(1, w.whole + (push ? -push * wear : back) * dt);
  if (w.whole <= 0) w.t = w.l;
}
const HOP = 0.45; /* seconds a leap looks to take */
/* one golem at a time. Another cast makes it new where it lands, and an echo only lets it walk longer */
function golem(q) {
  const { last, more } = TUNE.golem;
  if (q.again) {
    if (G.golem) G.golem.l += more;
    return;
  }
  G.golem = {
    x: q.x,
    y: q.y,
    q,
    t: 0,
    l: last * (1 + TUNE.varied.effect * q.varied),
    gun: 0.9,
    n: 0,
    side: 1,
    swing: 0,
  };
  blast(q, q.x, q.y, 40, 20, { stun: 0.5 });
  thud(80);
}
/* the golem's blows come twice as fast in a Dynamo's time, as a construct's work does */
function moveGolem(g, dt) {
  const { pace, arm, every, wide, harm } = TUNE.golem;
  g.t += dt;
  g.gun -= dt * (G.spun > 0 ? TUNE.works.fast : 1);
  g.swing = Math.max(0, g.swing - dt * 2.5);
  /* the largest is the one with the most health when whole */
  const f = G.foes
      .filter(f => !f.dead && f.born > 0.4 && largeFor(f, g.q.k) && f.y > horizon() + 20)
      .reduce((a, b) => (a && a.mhp >= b.mhp ? a : b), null),
    [x, y] = f ? [f.x, f.y] : [W / 2, H * 0.55],
    d = hyp(x - g.x, y - g.y),
    gap = f ? arm + f.r : 4;
  g.walks = d > gap;
  if (g.walks) {
    const s = Math.min(pace * dt, d - gap) / d;
    g.x += (x - g.x) * s;
    g.y = clamp(g.y + (y - g.y) * s, horizon() + 30, G.y - 70);
    if (Math.abs(x - g.x) > 4) g.side = Math.sign(x - g.x);
  }
  if (!f || d > gap + 6 || g.gun > 0) return;
  g.gun = every;
  g.swing = 1;
  g.n++;
  blast({ ...g.q, x, y, c: g.q.c + 0.01 * (g.n % 20), slight: 1, felt: new Set() }, x, y, wide, harm, {
    kb: 12,
    stun: 0.3,
  });
  thud(40);
}
/* gives back the time that all you have standing has used, or a part of it, and lengthens what weakens foes */
function turnBack(q) {
  const { slow, more, echo } = TUNE.glass,
    part = (q.w ?? 1) * (q.again ? echo : 1),
    h = G.inHand;
  for (const e of [...G.zones, ...G.walls, ...G.works, ...G.gates.filter(g => g.to), G.golem, h]) {
    if (!e) continue;
    e.t *= 1 - part;
    if (e.x !== undefined) ring(e.x, e.y, 46, 10, 0.5, RUNES.O.c, 'floor');
  }
  if (h) h.n += Math.round(Math.max(0, TUNE.hold.shots - h.n) * part);
  for (const s of G.snares) s.t = Math.max(s.t, TUNE.snare.full * part);
  for (const f of G.foes) {
    for (const way of ['hush', 'hex', 'lag', 'daze']) if (f[way] > 0) f[way] += more * part;
    if (f.flip) f.flip += more * part;
    if (tagOf(f)) f.tag.until = Math.max(f.tag.until, T + TUNE.tag.last * part);
  }
  G.still = Math.max(G.still, slow * part);
  wide(q.x, q.y, 'O', 1);
  bell(196, 0.1, 2);
}
/* whether a lone rune would do anything to a foe: it is in the open, and unsealed or sealed with that rune alone */
const struckBy = (f, r) => bared(f) && !barred(f.type, r) && (!f.seal.length || opens(r, f.seal, f.pure));
/* a gate waits for a second tap to say where it leads */
function gate(q) {
  const { wait, most, more } = TUNE.gate,
    old = G.gates[0];
  if (q.again) {
    if (old) old.n += more;
    return;
  }
  G.gates = [{ x: q.x, y: q.y, to: null, t: -wait, n: most, q, on: new Set() }];
  bell(110, 0.06, 1.2);
  if (once('gate')) say('Where does it lead?', 'Tap a second place', 3, 56);
}
const gateWaiting = () => G.gates.find(g => !g.to);
/* where it leads: toward the tap, but only so far */
function leadGate(g, x, y) {
  const d = hyp(x - g.x, y - g.y) || 1,
    s = Math.min(1, TUNE.gate.far / d);
  g.to = {
    x: clamp(g.x + (x - g.x) * s, 24, W - 24),
    y: clamp(g.y + (y - g.y) * s, horizon() + 16, G.y - 90),
  };
  g.t = 0;
  ring(g.to.x, g.to.y, 8, TUNE.gate.mouth, 0.4, RUNES.M.c, 'floor');
  bell(147, 0.06, 1.2);
}
function moveGate(g, dt) {
  g.t += dt;
  if (!g.to) {
    if (g.t >= 0) leadGate(g, g.x, g.y - TUNE.gate.alone);
    return;
  }
  for (const f of [...G.foes]) {
    if (g.n < 1) return;
    if (
      f.dead ||
      f.boss ||
      f.deep ||
      f.type === 'elder' ||
      f.born < 1 ||
      barred(f.type, g.q.k) ||
      f.type === 'moonless'
    )
      continue;
    if (g.on.has(f) || farFrom(f, g.x, g.y) > TUNE.gate.mouth) continue;
    g.on.add(f);
    g.n--;
    ring(f.x, f.y, f.r, 4, 0.3, RUNES.M.c);
    Object.assign(f, { x: g.to.x, x0: g.to.x, y: g.to.y, kb: 0, slideX: 0, slideY: 0 });
    ring(f.x, f.y, 4, f.r + 14, 0.35, RUNES.Z.c);
    tone(330, 0.03, 0.25, 'triangle');
    hit(f, TUNE.gate.harm, g.q, { stun: 0.4 });
  }
}
/* how many times as much of something a snare has in the crowd there is now, if a whole one brings most */
const crowded = most => lerp(1, most, G.crowd);
const mouthOf = () => TUNE.snare.mouth * crowded(TUNE.snare.wide);
/* the crowd gathers and thins over a moment, so mouths do not jump. Motes and the parts of a boss are no crowd */
function moveSnares(dt) {
  const [from, whole] = TUNE.snare.crowd,
    n = G.foes.filter(f => !f.dead && f.type !== 'mote' && f.lead === undefined).length;
  G.crowd = lerp(G.crowd, clamp((n - from) / (whole - from), 0, 1), Math.min(1, dt * 3));
  G.snares = G.snares.filter(s => !trip(s));
  for (const s of G.snares) s.t += dt * crowded(TUNE.snare.haste);
}
/* the foe that would set a snare off: the nearest one in its mouth that its spell can do something to. Motes only do when the spell is cast right on one */
function snared(s) {
  let b = null,
    d = 1;
  const dig = digs(s.k),
    low = s.parts.every(p => LANDS.has(p));
  for (const f of G.foes) {
    if (f.dead || f.born < 0.4 || (f.air && low) || (f.type === 'mote' && s.t > 0)) continue;
    if (!(f.deep && dig) && !struckBy(f, s.k)) continue;
    if (f.type === 'wraith' && f.fade > 0.5 && !s.k.includes('O')) continue;
    const e = farFrom(f, s.x, s.y) / (mouthOf() + f.r * 0.8);
    if (e < d) {
      d = e;
      b = f;
    }
  }
  return b;
}
/* how hard a snare would hit now */
const snareHarm = s => lerp(...TUNE.snare.harm, clamp(s.t / TUNE.snare.full, 0, 1));
/* gives back whether the snare went off */
function trip(s) {
  const f = snared(s);
  if (!f) return false;
  G.varied = s.varied;
  if (s.t > 0) G.swell = crowded(TUNE.snare.reach);
  s.go(f.x, backOf(f), f, snareHarm(s));
  G.swell = 1;
  return true;
}
/* a spell with a foe already on it goes off at once, and takes no snare's place */
function lay(s) {
  if (trip(s)) return;
  G.snares.push(s);
  tone(RUNES[s.k[0]].note / 2, 0.03, 0.3, 'triangle');
  if (once('snare')) say('A snare waits', 'It hits harder the longer it waits', 3.4, 56);
  if (G.snares.length > TUNE.snare.most) {
    const old = G.snares.shift();
    ring(old.x, old.y, 20, 4, 0.4, INK, 'floor');
  }
}
/* makes a foe fly or walk for a while. Bosses and elders are too heavy to lift */
function flip(f, air, q, last = TUNE.flip.last) {
  if (f.boss || f.type === 'elder' || f.deep) return;
  const own = FOES[f.type].air || 0;
  if (air === own) return;
  f.air = air;
  f.flip = T + last * (1 + TUNE.varied.effect * (q.varied || 0)) * (q.w ?? 1);
  f.flipQ = q;
}
/* back to how it was. One that was lifted falls */
function unflip(f) {
  f.flip = 0;
  f.air = FOES[f.type].air || 0;
  if (f.air) return;
  ring(f.x, f.y + f.r, 6, f.r + 20, 0.4, '#c9a06b', 'floor');
  thud(30);
  hit(f, TUNE.flip.fall, f.flipQ, { stun: 0.6 });
}

/* from winter 5 an Abyss leaves a dark stain. Where three overlap, something wakes that the moon cannot touch */
function stain(q) {
  if (!WI(5) || q.again) return;
  const r = 86 * reach();
  G.deep.push({ x: q.x, y: q.y, r, t: 12, l: 12 });
  const l = G.deep.filter(d => hyp(d.x - q.x, d.y - q.y) < r * 1.15);
  if (l.length < 3) return;
  G.deep = G.deep.filter(d => !l.includes(d));
  G.zones = G.zones.filter(z => z.k !== 'well' || hyp(z.x - q.x, z.y - q.y) > r * 1.5);
  const n = G.past ? 8 : WI(9) ? 4 : WI(6) ? 3 : 2;
  for (let i = 0; i < n; i++)
    spawn('moonless', clamp(q.x + (i - (n - 1) / 2) * 52, 30, W - 30), q.y - 20 - (i % 2) * 24);
  shake = 0.8;
  ring(q.x, q.y, 20, 190, 0.8, '#fff6df');
  disc2(q.x, q.y, 130, 0.7, DARK);
  bell(61.7, 0.3, 3.5);
  say('The Moonless wake', 'No Moon rune can touch them', 3, 24);
}

/* ---------- drawing a rune, and letting the chain go ---------- */
const cleanAt = () => TUNE.cleanAt * (1 - pp('easy')) * (keeper().strict || 1);
/* the Scriptorium does nothing for a keeper whose quirk already says how runes join */
const inks = k => !k.rest && !k.strict,
  scribe = () => pk.callig && inks(keeper());
function addRune(k, q, from) {
  if (!G.runes.includes(k)) return false;
  const clean = q > cleanAt();
  G.drawn++;
  if (clean) G.clean++;
  if ((scribe() || keeper().strict) && !clean && from) {
    if (from.top) fx('text', ...from.top, { s: 'not clean', c: INK, l: 0.8 });
    tone(196, 0.03, 0.25, 'triangle');
    return false;
  }
  if (G.chain.length >= G.cap) G.chain.shift();
  if (clean) {
    G.cleanN++;
    rung('clean');
    goalStep('clean');
  }
  G.chain.push({
    k,
    clean: clean || !!(scribe() && !from),
    t: 0,
    from: from || null,
    x: W / 2,
    y: G.y - 60,
    pair: from?.pair,
  });
  runeNote(k, clean);
  if (clean) buzz(BUZZ.clean);
  if (clean && from?.top) fx('text', ...from.top, { s: 'clean', c: RUNES[k].c, l: 0.7 });
  if (G.lesson) lessonRune();
  return true;
}
/* a rune from the bottom row. Yarrow's whole row rests after each. A tap that comes too soon waits its turn, so quick fingers lose nothing */
function tapRune(k) {
  if (G.rest > 0) G.queued = k;
  else if (addRune(k, 0)) G.rest = keeper().rest || 0;
}
/* a spell cast with a rune still waiting takes it along, and the row rests that much longer */
function takeQueued() {
  if (!G.queued) return;
  addRune(G.queued, 0);
  G.queued = '';
  G.rest += keeper().rest;
}
/* what the keeper's quirk does to the chain as time passes */
function quirk(dt) {
  const { fade, find } = keeper();
  if (G.rest > 0 && (G.rest -= dt) <= 0 && G.queued) {
    const k = G.queued;
    G.queued = '';
    tapRune(k);
  }
  if (fade)
    while (G.chain[0]?.t > fade) {
      const r = G.chain.shift();
      fx('chip', r.x, r.y, { vx: 0, vy: -20, l: 0.6, c: RUNES[r.k].c, g: r.k });
      tone(RUNES[r.k].note / 2, 0.03, 0.3, 'triangle');
    }
  if (find && !G.chain.length && (G.findT -= dt) <= 0) {
    /* never Plant or Metal, which make a poor start to a spell nobody planned */
    G.foundK = pick((runesFull() ? G.runes : [...ORDER]).filter(k => !RUNES[k].after && k !== G.foundK));
    G.chain.push({ k: G.foundK, found: 1, t: 0, from: null, x: W / 2, y: G.y - 60 });
    tone(RUNES[G.foundK].note, 0.03, 0.3, 'triangle');
  }
}
/* the runes in the chain that were not simply found */
const ownRunes = () => G.chain.filter(r => !r.found);
/* the joined strokes whose two runes are both still in the chain */
const jointsOf = l => l.filter((r, i) => r.pair && l.findIndex(q => q.pair === r.pair) < i).map(r => r.pair.k);
const keyIn = l => (inPlay('order') ? spellKey(l) : keyOf(l.join(''))),
  chainKey = () => keyIn(G.chain.map(r => r.k));
/* how much of itself a spell has left: casting it again and again wears it out, casting others brings it back */
const wearOf = k =>
  1 -
  Math.min(TUNE.wear.most, TUNE.wear.step * (G.worn[k] || 0)) *
    (1 - pp('fade')) *
    (pk.voice && new Set(k).size === 1 ? 0.5 : 1);
/* how varied the last spells were, from 0 to 1, seen from the one being cast */
const varietyOf = k => (new Set(G.recent.filter(q => q !== k)).size / TUNE.varied.of) ** 2;
function powerOf(k, clean = 0) {
  const n = k.length,
    kinds = new Set(k).size;
  let p = TUNE.power[n] * TUNE.variety[kinds] * (1 + TUNE.learn * Math.max(0, G.runes.length - keeper().runes.length));
  let r = 0;
  for (const c of k) r += (G.lv[c] || 0) * TUNE.rune * (1 + pp('raise'));
  p *= 1 + r;
  if (ORDERED[k]) p *= TUNE.ordered;
  p *= skyOf(k);
  p *= 1 + TUNE.varied.power * varietyOf(k);
  p *= 1 + (TUNE.clean * (1 + has('chisel')) + pp('clean')) * clean;
  if (kinds < n) p *= 1 + 0.35 * has('kindred') + pp('dup');
  if (n > 1 && kinds === n) p *= 1 + 0.25 * has('motley');
  if (G.brim && n === G.cap) p *= 1 + keeper().brim * G.brim;
  if (n > 3) p *= 1 + 0.4 * has('weight') + pp('quad');
  if (G.flame < G.max * 0.4) p *= 1 + 0.4 * has('rush') + pp('low');
  if (G.nightCasts < 2 && has('opener')) p *= 1 + has('opener');
  /* the skill tree */
  p *= 1 + pp('r1');
  if (n > 1) p *= 1 + pp('c1');
  if (n > 2) p *= 1 + pp('long');
  if (n === 2) p *= 1 + pp('pair');
  if (n === 1) p *= 1 + pp('flick');
  p *= 1 + pp('vary') * (kinds - 1);
  if (!G.nightCasts) p *= 1 + pp('first');
  if (G.fullT > 0) p *= 1 + pp('hold') * Math.min(4, Math.floor(G.fullT));
  if (pk.calmH && !G.foes.some(f => f.y > H * 0.6)) p *= 1 + pp('calmH');
  if (T - G.castT < 2) p *= 1 + pp('deft');
  if (G.door) p *= 1 + pp('open');
  if (!SPELLS[k]) p *= 1 + pp('inside');
  if (pk.lore) p *= 1 + pp('lore') * Math.floor((G.daily ? SPELL_KEYS.filter(q => G.used[q]).length : found()) / 10);
  if (pk.new && !G.tonight?.[k]) p *= 1 + pp('new');
  if (pk.third && G.row.length % 3 === 2 && !G.row.includes(k)) p *= 1 + pp('third');
  const h = Math.floor(G.harmony);
  p *= 1 + h * (pp('song') + pp('cresc'));
  if (h > 3) p *= 1 + pp('high');
  if (G.flame >= G.max - 0.5 && !pk.ember) p *= 1 + pp('fullF');
  p *= 1 + pp('shop') * (G.night - 1);
  if (scribe()) p *= pv('callig');
  p *= keeper().power || 1;
  if (pk.auto && n >= G.cap) p *= pv('auto');
  if (pk.voice) p *= kinds === 1 ? pv('voice') : 0.6;
  if (pk.breath && n < 3) p *= 1 - pp('breath');
  if (pk.tinker) p *= 1 - pp('tinker');
  if (pk.ember) p *= 1 + pp('ember', 1);
  return p;
}
/* where a cast of k meant for a spot lands: on the foe there, if one is near. A snare stays where it is put, unless the finger is on a foe */
function landing(x, y, k, near = 40) {
  const f = closest(x, y, near, null, { dig: digs(k) });
  if (f) {
    x = f.x;
    y = doored(f, y) ? f.y : backOf(f);
  }
  return [clamp(x, 12, W - 12), clamp(y, horizon() - 10, G.y - 50), f];
}
/* the Hollow antler's stag, which carries the runes of the spell that called it */
function charge(q) {
  const { half, kb } = TUNE.relic.stag;
  wave(q, 'stag', relic('stag'), { kb }, half);
  thud(70);
}
/* the Forked antler: the spell lands again on the foe nearest the wall that it could hurt */
function fork(q, parts) {
  const [f] = G.foes
      .filter(f => !f.dead && !f.deep && !f.shut && !f.seal.length && f.born > 0.2)
      .sort((a, b) => b.y - a.y),
    n = relic('stag2');
  if (!f || parts.some(s => GUARDS.has(s))) return;
  ring(f.x, f.y, 8, 40, 0.35, '#fff6df', 'floor');
  loose(q.k, parts, f.x, f.y, q.p * n, q.w * n, 1, q.push * n, q.c);
}
/* a bell of any kind */
function toll() {
  G.tollT = T;
  for (const f of G.foes)
    if (!f.deep) {
      f.stun = Math.max(f.stun, relic('bell') * (f.boss ? 0.4 : 1));
      f.kb = Math.max(f.kb, relic('bell2') * (f.boss ? 0.3 : 1));
    }
  ring(W / 2, G.y - 20, 40, H, 0.9, '#fff6df');
  bell(98, 0.22, 3);
}
/* a lantern shines on one foe at a time, any that a spell could hurt */
function shine(dt) {
  if (!wears('thief') || (G.lampT -= dt) > 0) return;
  const { wait, last } = TUNE.relic.thief,
    f = pick(
      G.foes.filter(f => !f.dead && !f.boss && !f.seal.length && f.type !== 'mote' && bared(f) && f.y > horizon() + 30),
    );
  if (!f) return;
  G.lampT = wait;
  f.lamp = T + last;
  tone(587, 0.04, 0.3, 'triangle');
}
/* how much harder the relics worn make the spell being cast. twain: whether it is of two different runes */
const prized = (k, twain) =>
  (G.keen ? 1 + relic('wyrm3') : 1) *
  (twain && G.recent[0] && ![...k].some(r => G.recent[0].includes(r)) ? 1 + relic('mask3') : 1) *
  (jointsOf(G.chain).length ? 1 + relic('weaver3') : 1);
/* self: no finger aimed it, as when a full chain casts itself */
function castAt(x, y, self) {
  const own = ownRunes();
  if (!own.length || phase !== 'play') return false;
  const k = chainKey(),
    parts = resolve(k),
    trap = keeper().traps && !parts.some(s => STAYS.has(s)) && !canyonBy(k, x, y),
    [tx, ty, f] = landing(x, y, k, trap ? 4 : 40),
    n = k.length,
    share = own.filter(r => r.clean).length / own.length,
    w = wearOf(k),
    u = pushOf(k),
    twain = n === 2 && k[0] !== k[1],
    p = powerOf(k, share) * w * prized(k, twain),
    list = G.chain.map(r => r.k),
    id = G.casts + 1,
    felt = new Set(); /* the foes whose tags this cast has met */
  if (f && !self && hyp(f.x - x, f.y - y) < f.r) f.aimed = id;
  x = tx;
  y = ty;
  G.keen = 0;
  let fifth = false; /* whether this cast wakes an antler */
  G.varied = varietyOf(k);
  G.joint.set(id, jointsOf(G.chain));
  G.orders.set(id, list);
  /* what comes t seconds after the spell. With a snare that is after it goes off, and where it did */
  const after = [],
    trail = (t, fn) => (trap ? after.push([t, fn]) : G.later.push({ t, f: () => fn(x, y, 1) }));
  /* f: the foe it is meant for. m: how much of its harm it does */
  const go = (x, y, f, m = 1) => {
    const might = p * m,
      { swell } = G;
    G.swell *= bloomed(x, y) * (twain ? 1 + relic('mask2') : 1);
    if (f && !f.dead && f.seal.length && opens(k, f.seal, f.pure))
      hit(f, 3, { x, y, p: might, k, w, c: id, dig: digs(k), felt });
    loose(k, parts, x, y, might, w, 0, u, id, felt);
    G.swell = swell;
    echoes(k, parts, x, y, might, w, u, id);
    const again = relic('mask');
    if (again && twain && !parts.some(s => GUARDS.has(s)))
      G.later.push({
        t: TUNE.relic.mask.after,
        f: () => {
          ring(W - x, y, 8, 40, 0.35, '#fff6df', 'floor');
          loose(k, parts, W - x, y, might * again, w * again, 1, u * again, id + 0.3);
        },
      });
    if (fifth) {
      const q = {
        x,
        y,
        p: might,
        k,
        s: parts[0],
        w,
        again: 1,
        push: u,
        c: id + 0.2,
        varied: G.varied,
        dig: digs(k),
        felt,
      };
      if (relic('stag')) charge(q);
      if (relic('stag2')) G.later.push({ t: TUNE.relic.stag.after, f: () => fork(q, parts) });
      if (relic('stag3')) lend(relic('stag3'), W / 2 + 34, G.y - 20);
    }
  };
  const { varied } = G,
    sprung = (x, y, f, m) => {
      go(x, y, f, m);
      for (const [t, fn] of after) G.later.push({ t, f: () => fn(x, y, m) });
    };
  G.shots.push({
    t: 0,
    l: 0.17,
    x,
    y,
    k,
    list,
    go: () => (trap ? lay({ x, y, k, list, parts, t: 0, varied, go: sprung }) : go(x, y, f)),
  }); /* the foe you tap always gives up its seal to the right runes, whatever shape the spell takes */
  if ((has('echo') && R() < 0.2 * has('echo')) || (share === 1 && R() < pp('twice'))) {
    trail(0.55, (x, y, m) => loose(k, parts, x, y, p * m * 0.8, w, 1, u * 0.5, id + 0.5));
    rung('twice');
  }
  if (!G.nightCasts) rung('first');
  if (G.door) rung('open');
  if (!G.tonight?.[k]) rung('new');
  if (G.row.length % 3 === 2 && !G.row.includes(k)) rung('third');
  if (R() < 0.33 * has('linger') + pp('stay') + (n > 2 ? pp('left') : 0)) {
    rung('stay');
    if (n > 2) rung('left');
    const s = G.chain[n - 1];
    G.chain = [{ ...s, t: 0.3, from: null }];
  } else G.chain = [];
  G.findT = TUNE.find.cast;
  G.casts++;
  G.nightCasts++;
  G.cast = 1;
  G.castT = T;
  G.door = 0;
  if (throws(k)) {
    G.push = Math.min(2, G.push + 1);
    G.pushT = T;
  } else G.push = Math.max(0, G.push - 1);
  for (const q in G.worn) if (q !== k) G.worn[q] = Math.max(0, G.worn[q] - TUNE.wear.back);
  G.worn[k] = Math.min(TUNE.wear.deep, (G.worn[k] || 0) + 1);
  G.habit[k] = (G.habit[k] || 0) + n;
  G.tonight ||= {};
  G.tonight[k] = (G.tonight[k] || 0) + 1;
  /* harmony: a different spell each time builds it, bigger spells more */
  if (!G.last.includes(k)) tune(0.03 + 0.045 * n);
  G.last = [k, G.last[0]];
  G.recent = [k, ...G.recent].slice(0, TUNE.varied.of);
  /* a run of spells with no repeats */
  if (G.row.includes(k)) G.row = [];
  G.row.push(k);
  fifth = wears('stag') && G.row.length % TUNE.relic.stag.row === 0;
  if (n >= G.cap && wears('bell') && T - G.tollT > TUNE.relic.bell.rest && G.foes.some(f => !f.deep)) toll();
  if (G.row.length % 6 === 0) {
    G.songs++;
    rung('mendH');
  }
  goalStep('row', G.row.length);
  goalStep('mixes', Object.keys(G.tonight).length);
  if (new Set(k).size > 2) goalStep('three');
  if (G.goal?.k && (k === G.goal.k || parts.includes(G.goal.k))) goalStep('spell');
  if (pk.round && G.row.length === 5) {
    G.row
      .slice(0, 4)
      .forEach((q, i) =>
        trail(0.35 + i * 0.22, (x, y, m) =>
          loose(q, resolve(q), x, y, powerOf(q) * m * pp('round'), 1, 1, pushOf(q) * 0.5, id + 0.6 + i * 0.1),
        ),
      );
    G.row = [];
    fx('text', W / 2, G.y - 160, { s: 'Round', c: '#a5e8c2', l: 1.1 });
    chime(3, 5, 7, 8);
  }
  for (const s of parts) {
    G.used[s] = (G.used[s] || 0) + 1;
    if (G.test) continue;
    const page = pageOf(s);
    if (!save.book[page]) {
      save.book[page] = 1;
      G.found.push(page);
      keep();
      if (s.length > 1) {
        fx('page', W / 2, 0, { l: 2.6, s: spellOf(s)[0] });
        gain(12 * s.length);
        G.later.push({ t: 0.2, f: () => chime(5, 7, 8) });
      }
    } else save.book[page]++;
  }
  strum(list, 0.045, 0.1 + 0.02 * n);
  if (n > 2) bell(73.4 * (n > 3 ? 0.75 : 1), 0.1 + 0.05 * n, 1.4);
  if (n > TUNE.build.short) buzz(BUZZ.large);
  if (G.lesson) lessonCast(k);
  else if (tideOf(k) && once('hour' + k[0])) say(`${RUNES[k[0]].name} by itself`, hourText(k), 3.4, 50);
  return true;
}
/* seconds until a tap has gathered, and how much harder than usual it hits */
const sparkGather = () => TUNE.spark.gather / (1 + pp('taps', 1)),
  sparkMight = () => (keeper().spark || 1) * (1 + pp('taps'));
/* a tap with no rune: a little harm to the one foe under the finger. It has no rune in it, so marks, builds and pairs mean nothing to it,
   and it opens no seals. A spark that comes before the last has gathered again is far weaker */
function sparkAt(x, y) {
  const { harm: n, reach } = TUNE.spark,
    full = clamp((T - G.sparkT) / sparkGather(), 0, 1) ** 2,
    might = sparkMight(),
    f = closest(x, y, reach);
  G.sparkT = T;
  ring(x, y, 4, 10 + 10 * full * might, 0.35, INK);
  if (!f || f.born < 0.2) return;
  if (f.shut || f.seal.length) {
    if (f.nope <= 0) f.nope = 1;
    return;
  }
  fx('spark', x, y, { r: 5 * full * might, l: 0.3 });
  if (pk.touch && full === 1) f.touch = -G.casts - 1; /* below 0 while it waits for a spell cast from now on */
  if (f.asleep) rouse(f);
  harm(f, n * might * full * hpAt(dread(G.night)));
  if (f.dead) {
    G.sparked++;
    rung('taps');
  }
}
/* a spell with Ember in it that lands in Tinder sets it alight */
function kindle(k, q) {
  if (!k.includes('E')) return;
  const { harm: n, burn } = TUNE.tinder;
  for (const z of G.zones) {
    if (z.k !== 'tinder' || z.t >= z.l || farFrom(q, z.x, z.y) > z.r + 12) continue;
    z.l = z.t;
    const was = { ...z.q, k, c: q.c, s: 'E', felt: new Set() };
    burst(z.x, z.y, z.r, 0.8, 'EP');
    close(z.x, z.y, z.r, f => hit(f, n, was, { burn }));
    shake = Math.max(shake, 0.3);
  }
}
/* a spell that lands on a Bloom takes it, and reaches farther for it. Gives back how much */
function bloomed(x, y) {
  const { open, ripe, near } = TUNE.bloom,
    z = G.zones.find(z => z.k === 'bloom' && z.t < z.l && hyp(z.x - x, z.y - y) < near);
  if (!z) return 1;
  z.l = z.t;
  ring(z.x, z.y, 8, 70, 0.5, RUNES.O.c, 'floor');
  bits(z.x, z.y, 12, RUNES.P.c, 'P');
  return lerp(...open, Math.min(1, z.t / ripe));
}
function loose(k, parts, x, y, p, w = 1, again = 0, push = 1, c = G.casts, felt = new Set()) {
  pour(k, { x, y, p, w, c, varied: G.varied });
  kindle(k, { x, y, c });
  for (const s of parts) {
    const m = (1 + TUNE.etch * (1 + pp('etchM')) * (G.etch[s] || 0)) * (parts.length > 1 ? 1.1 : 1);
    spellOf(s)[2]({ x, y, p: p * m, k, s, w, again, push, c, varied: G.varied, dig: digs(k, s), felt });
  }
  if (pk.chorus && k.length > 1 && !again)
    for (const s of new Set(k))
      spellOf(s)[2]({
        x,
        y,
        p: p * pp('chorus'),
        k,
        s,
        w,
        again: 1,
        push: push * 0.5,
        c,
        varied: G.varied,
        dig: digs(k, s),
        felt,
      });
}
function dropRune() {
  if (!G.chain.length) return;
  const r = G.chain.pop();
  G.findT = TUNE.find.drop;
  fx('chip', r.x, r.y, { vx: 0, vy: -30, l: 0.6, c: RUNES[r.k].c, g: r.k });
  tone(RUNES[r.k].note / 2, 0.05, 0.4, 'triangle');
}

/* ---------- the first lesson ---------- */
const LESSON = {
  1: {
    say: ['Draw a peak', 'Anywhere, in one stroke. It is the rune Ember'],
    ghost: 'E',
    add() {
      spawn('wisp', W / 2, horizon() + 60, { weak: 'E', hold: 1 });
    },
  },
  3: {
    say: ['Now draw two', 'A peak and a valley together make Steam'],
    ghost: 'EF',
    add() {
      spawn('wisp', W * 0.4, horizon() + 60, { weak: 'E', hold: 1 });
      spawn('wisp', W * 0.6, horizon() + 70, { weak: 'F', hold: 1 });
    },
  },
  5: {
    say: ['A seal', 'One spell with all of its runes opens it'],
    ghost: 'FS',
    add() {
      spawn('husk', W / 2, horizon() + 70, { seal: ['F', 'S'], hold: 1 });
    },
  },
};
function lesson(n) {
  G.lesson = n;
  const l = LESSON[n];
  if (!l) {
    G.lesson = 0;
    G.ghost = null;
    save.seen.lesson = 1;
    keep();
    G.plan = planNight(1);
    G.len = G.plan.len;
    G.clock = 0;
    say('Night 1', 'Hold the wall until the moon sets', 3);
    return;
  }
  G.chain = [];
  l.add();
  say(...l.say, 99, 24);
  G.ghost = { k: l.ghost, t: 0, wait: 0 };
}
function lessonRune() {
  const l = LESSON[G.lesson];
  if (!l) return;
  const k = chainKey();
  if (opensAll(k, l.ghost)) {
    G.ghost = null;
    say(G.lesson === 1 ? 'Tap the wisp' : 'Tap to cast', '', 99, 24);
  }
}
const opensAll = (k, need) => !lacks(k, [...need]);
function lessonCast(k) {
  const l = LESSON[G.lesson];
  if (l && !opensAll(k, l.ghost)) {
    say(...l.say, 99, 24);
    G.ghost = { k: l.ghost, t: 0, wait: 0 };
  }
}

/* ---------- one tick of the world ---------- */
function step(dt) {
  T += dt;
  G.time += dt;
  G.cast = Math.max(0, G.cast - dt * 3);
  if (G.mood && (G.mood.t += dt) > G.mood.l) G.mood = null;
  for (const r of G.chain) r.t += dt;
  for (let i = G.shots.length - 1; i >= 0; i--) {
    const s = G.shots[i];
    s.t += dt;
    if (s.t >= s.l) {
      G.shots.splice(i, 1);
      s.go();
    }
  }
  for (let i = G.later.length - 1; i >= 0; i--) {
    const e = G.later[i];
    e.t -= dt;
    if (e.t <= 0) {
      G.later.splice(i, 1);
      e.f();
    }
  }
  for (const e of G.fx) {
    e.t += dt;
    if (e.vx !== undefined) {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vy += 170 * dt;
    }
  }
  G.fx = G.fx.filter(e => e.t < e.l);
  if (G.ghost) {
    G.ghost.t += dt;
    if (G.ghost.life && G.ghost.t > G.ghost.life) G.ghost = null;
  }
  if (phase !== 'play') {
    moveFx(dt);
    return;
  }
  if (G.still > 0) G.still -= dt;
  for (const q in G.worn) if (G.worn[q] > 0) G.worn[q] = Math.max(0, G.worn[q] - dt / TUNE.wear.rest);
  if (T - G.pushT > TUNE.pushRest) G.push = Math.max(0, G.push - dt / 3);
  quirk(dt);
  G.fullT = G.chain.length >= G.cap ? G.fullT + dt : 0;
  for (const d of G.deep) d.t -= dt;
  G.deep = G.deep.filter(d => d.t > 0);
  if (G.emberT.length) {
    G.emberT = G.emberT.map(t => t - dt);
    while (G.emberT.length && G.emberT[0] <= 0) {
      G.emberT.shift();
      ward(1);
      tone(440, 0.05, 0.6, 'triangle');
    }
  }
  if (pk.auto && !G.lesson && G.chain.length >= G.cap && G.chain[G.chain.length - 1].t > 0.36 && !G.shots.length) {
    const f = G.foes
      .filter(f => !f.dead && f.born > 0.4 && (!f.deep || digs(chainKey())) && !(f.type === 'wraith' && f.fade > 0.5))
      .sort((a, b) => b.y - a.y)[0];
    if (f) castAt(f.x, backOf(f), 1);
  }
  shine(dt);
  if (!G.lesson) {
    G.clock += dt;
    if (G.clock < G.len + (bossNight(G.night) ? 40 : 0))
      gain(dt * (1 + 0.2 * (dread(G.night) - 1))); /* no light for standing still once the moon is down */
    while (G.plan.length && G.plan[0].t <= G.clock) {
      const e = G.plan.shift();
      if (e.boss) spawnBoss(e.boss);
      else {
        const x = clamp(e.u * W, 26, W - 26);
        spawn(e.k, x, horizon() - 8 + R() * 12, {
          weak: e.seal ? null : e.weak,
          seal: e.seal ? sealOf(e.seal) : [],
          lock: e.lock || 1,
          pure: e.pure || 0,
          size: e.size,
        });
        const { tip } = FOES[e.k];
        if (tip && once('foe' + e.k)) say(...tip, 3.4, 56);
        if (e.k === 'mole' && once('dig'))
          say('Something tunnels', 'Stone, or a spell that pulls, brings it up', 3.4, 56);
        if (e.k === 'sunless' && once('sunless'))
          say('A Sunless comes', 'No spell with Sun in it can touch it', 3.4, 56);
        if (e.lock > 1 && once('lock')) say('A double seal', 'Break it, then break it again', 3.2, 56);
        if (e.pure && once('pure')) say('A pure seal', 'Those runes, and nothing more', 3.2, 56);
      }
    }
    if (!G.plan.length && !G.foes.length && !G.falls.length) return endNight();
  } else if (!G.foes.length && !G.shots.length) lesson(G.lesson + 2);
  /* zones */
  for (const z of G.zones) {
    z.t += dt;
    if (z.o.vy) z.y += z.o.vy * dt * (z.q.push ?? 1);
    if (z.o.grow) z.r = z.full * lerp(TUNE.grow, 1, Math.min(1, z.t / z.o.grow));
    const inside = (f, far = 1) =>
      z.r
        ? farFrom(f, z.x, z.y) < z.r * far + f.r * 0.6
        : Math.abs(f.y - z.y) < (z.o.h || 80) + f.r && Math.abs(f.x - z.x) < (z.o.half || 1e3) + f.r;
    if (z.o.pull)
      for (const f of G.foes)
        if (
          !f.boss &&
          !f.deep &&
          !(z.o.land && f.air) &&
          !(f.type === 'moonless' && z.q.k.includes('M')) &&
          !barred(f.type, z.q.k) &&
          inside(f, z.o.far)
        ) {
          const e = hyp(f.x - z.x, f.y - z.y) || 1,
            s = Math.min(
              z.o.pull *
                (z.o.vy ? (z.q.push ?? 1) : 1) *
                (z.q.w ?? 1) ** 2 *
                (f.seal.length ? 0.5 : 1) *
                (G.clock > G.len + 18 ? 0.25 : 1) *
                (f.type === 'elder' ? 0.25 : 1) *
                drawOf(f) *
                dt,
              e,
            );
          f.x += ((z.x - f.x) / e) * s;
          f.y += ((z.y - f.y) / e) * s;
          f.x0 = f.x;
        }
    z.tick -= dt;
    if (z.o.once) {
      for (const f of [...G.foes]) {
        if (f.dead || f.deep || f.air || f.born < 0.2 || z.in.has(f) || z.in.size >= z.o.once || !inside(f)) continue;
        z.in.set(f, 1);
        hit(f, z.n, z.q, z.o);
      }
      if (z.in.size >= z.o.once) z.t = Math.max(z.t, z.l - 0.3);
    } else if (z.tick <= 0) {
      z.tick = 0.45;
      const o = { ...z.o };
      delete o.pull;
      if (o.keeps || o.doze)
        for (const f of G.foes) {
          if (f.dead || f.deep || (o.land && f.air) || !inside(f)) continue;
          if (o.keeps && tagOf(f)) f.tag.until = Math.max(f.tag.until, T + TUNE.tag.last);
          if (!o.doze || f.seal.length || f.shut) continue;
          const t = (z.in.get(f) || 0) + 0.45;
          z.in.set(f, t >= o.doze && grasp(f, 'stun', TUNE.tag.frozen) ? 0 : t);
        }
      if (z.n)
        for (const f of [...G.foes]) {
          if (f.dead || !inside(f)) continue;
          hit(f, z.n * 0.62, z.q, o);
          if (z.k === 'rift' && f.dead && z.fed < TUNE.rift.most) {
            z.fed += TUNE.rift.more;
            z.l += TUNE.rift.more;
          }
        }
    }
    if (z.o.bolt) {
      z.zap -= dt;
      if (z.zap <= 0) {
        z.zap = 0.55;
        const f = pick(G.foes.filter(f => !f.dead && !f.deep && inside(f)));
        if (f) smite(z.q, f.x, f.y, z.o.bolt, f, 1);
      }
    }
  }
  G.zones = G.zones.filter(z => z.t < z.l);
  for (const w of G.walls) {
    w.t += dt;
    w.up += dt;
    /* a foe the spell cannot touch breaks the wall as it walks through */
    const by = G.foes.find(
      f => !f.dead && barred(f.type, w.q.k) && Math.abs(f.x - w.x) < w.half + 4 && Math.abs(f.y - w.y) < f.r,
    );
    if (by) {
      w.t = w.l;
      ring(by.x, w.y, 20, 110, 0.5, RUNES.O.c);
      thud(60);
      continue;
    }
    if (w.k === 'canyon') moveCanyon(w, dt);
    if (w.k === 'hedge') moveHedge(w, dt);
    w.tick -= dt;
    /* a canyon harms with what fills it, and those over it too */
    const from = w.k === 'canyon' ? w.fill : w,
      low = w.k === 'canyon' ? TUNE.canyon.deep : 0;
    if (w.tick <= 0 && from) {
      w.tick = 0.6;
      for (const f of [...G.foes])
        if (
          !f.dead &&
          (!f.deep || w.q.dig) &&
          (w.sky || !f.air) &&
          Math.abs(f.x - w.x) < w.half + 4 &&
          f.y < w.y + low &&
          f.y > w.y - f.r - 34
        )
          hit(f, from.n, from.q, from.o);
    }
  }
  for (const w of G.walls)
    if (w.k === 'ice' && w.t >= w.l)
      shards(
        { ...w.q, x: w.x, y: w.y - 14 },
        TUNE.ice.shards,
        TUNE.ice.harm,
        { slick: TUNE.ice.slick },
        0.7,
        w.half * 0.8,
      );
  G.walls = G.walls.filter(w => w.t < w.l);
  G.spun = Math.max(0, G.spun - dt);
  for (const f of G.foes) f.wind = 1;
  for (const s of G.works) moveWork(s, dt);
  G.works = G.works.filter(s => s.t < s.l);
  for (const f of G.fruit) f.t += dt;
  G.fruit = G.fruit.filter(f => f.t < TUNE.fruit.last);
  if (G.golem) {
    moveGolem(G.golem, dt);
    if (G.golem.t > G.golem.l) G.golem = null;
  }
  if (keeper().traps) moveSnares(dt);
  for (const g of G.gates) moveGate(g, dt);
  G.gates = G.gates.filter(g => g.n > 0 && g.t < TUNE.gate.last);
  if (G.inHand) {
    G.inHand.gap -= dt;
    if ((G.inHand.t += dt) > G.inHand.l) G.inHand = null;
  }
  moveFx(dt);
  for (const f of [...G.foes]) if (!f.dead) moveFoe(f, dt);
  G.foes = G.foes.filter(f => !f.dead);
}
function moveFx(dt) {
  for (let i = G.falls.length - 1; i >= 0; i--) {
    const d = G.falls[i];
    if (!d) continue;
    d.t += dt;
    if (d.o.on && !d.o.on.dead) {
      d.x = d.o.on.x;
      d.y = d.o.on.y;
    }
    if (d.t >= d.d) {
      G.falls.splice(i, 1);
      const o = { ...d.o };
      delete o.on;
      burst(d.x, d.y, d.r, 0.5, o.fire ? 'ES' : 'S');
      bits(d.x, d.y, Math.min(16, (d.r / 6) | 0), o.fire ? RUNES.E.c : RUNES.S.c, o.fire ? 'E' : 'S');
      shake = Math.max(shake, Math.min(0.8, d.r / 160));
      thud(d.r);
      close(d.x, d.y, d.r, f => hit(f, d.n * (d.o.on ? 1 : aim(farFrom(f, d.x, d.y), d.r)), d.q, o));
    }
  }
  for (const w of G.waves) {
    w.t += dt;
    if (w.k === 'corona') {
      const r = w.t < 0.7 ? (w.t / 0.7) * 150 : Math.max(0, 150 * (1 - (w.t - 0.75) / 0.6));
      if (w.t > 0.7 && !w.back) {
        w.back = 1;
        w.on.clear();
      }
      w.r = r;
      for (const f of [...G.foes])
        if (!f.dead && !w.on.has(f) && Math.abs(farFrom(f, w.x, w.y) - r) < 24 + f.r) {
          w.on.add(f);
          hit(f, w.n, w.q, w.o);
        }
      w.done = w.t > 1.4;
      continue;
    }
    w.y -= w.v * dt;
    w.done = w.y < Math.max(horizon() - 40, w.end);
    for (const f of [...G.foes]) {
      if (f.dead || w.on.has(f)) continue;
      const in_ =
        w.k === 'halo'
          ? hyp(f.x - W / 2, f.y - G.y) < G.y - w.y + f.r
          : f.y + f.r > w.y && Math.abs(f.x - w.x) < w.half + f.r * 0.6;
      if (in_) {
        w.on.add(f);
        hit(f, w.n, w.q, w.o);
      }
    }
  }
  G.waves = G.waves.filter(w => !w.done);
  for (const d of G.darts) {
    d.t += dt;
    if (d.t < 0) continue;
    if (d.home) {
      let f = d.f;
      if (!f || f.dead) f = d.f = closest(d.px, d.py, 900);
      if (f && d.t > 0.12) {
        const e = hyp(f.x - d.x, f.y - d.y) || 1,
          k = Math.min(1, dt * (6 + d.t * 9));
        d.vx = lerp(d.vx, ((f.x - d.x) / e) * 430, k);
        d.vy = lerp(d.vy, ((f.y - d.y) / e) * 430, k);
        if (e < f.r + 7) {
          hit(f, d.n, d.q, d.o);
          bits(d.x, d.y, 2, d.c);
          d.t = 9;
        }
      }
    } else
      for (const f of [...G.foes])
        if (!f.dead && !d.on.has(f) && hyp(f.x - d.x, f.y - d.y) < f.r + 8) {
          d.on.add(f);
          const n = d.took?.get(f) || 0;
          if (n > 3) continue;
          d.took?.set(f, n + 1);
          hit(f, d.n, d.q, d.o);
        }
    d.x += d.vx * dt;
    d.y += d.vy * dt;
  }
  G.darts = G.darts.filter(d => d.t < d.l);
}
/* whether a foe hears a drum. A toad that is held cannot beat it */
const drummed = f =>
  !f.boss &&
  !f.deep &&
  f.type !== 'toad' &&
  G.foes.some(g => g.type === 'toad' && !g.dead && g.stun <= 0 && hyp(g.x - f.x, g.y - f.y) < TUNE.drum.reach);
/* how far to each side a foe drifts as it walks, where it is not the usual 5. An owl goes by the width of the field */
const SWAY = { moth: 34, wisp: 9, mote: 12, spore: 10, hound: 0, boulder: 0, nightjar: 46 };
function moveFoe(f, dt) {
  f.age += dt;
  f.born = Math.min(1, f.born + dt * 1.8);
  f.hit = Math.max(0, f.hit - dt * 5);
  f.nope = Math.max(0, f.nope - dt * 2.5);
  if (f.burn > 0 && !f.seal.length && (!f.shut || f.type === 'thief') && !f.deep) {
    const n = Math.min(f.burn, Math.max(2, f.burn * 0.55) * dt);
    f.burn -= n;
    if (f.burn < 0.3) f.burn = 0;
    f.hp -= n;
    if (f.hp <= 0) {
      fell(f);
      return;
    }
  }
  const long = 1 + 0.4 * has('cold');
  f.chill = Math.max(0, f.chill - (dt * 0.24) / long);
  f.hush = Math.max(0, f.hush - dt);
  f.hex = Math.max(0, f.hex - dt);
  f.daze = Math.max(0, f.daze - dt);
  f.lag = Math.max(0, f.lag - dt);
  f.lost = Math.max(0, f.lost - dt);
  if (f.stun > 0) f.stun -= dt;
  else f.asleep = f.roots = 0;
  if (f.flip && f.flip < T) {
    unflip(f);
    if (f.dead) return;
  }
  if (f.shift && f.age % 4 < dt) f.weak = markFor(f.type);
  if (f.slideX || f.slideY) {
    const k = Math.min(1, dt * 9);
    f.x += f.slideX * k;
    f.y += f.slideY * k;
    f.x0 = f.x;
    f.slideX *= 1 - k;
    f.slideY *= 1 - k;
    if (Math.abs(f.slideX) + Math.abs(f.slideY) < 0.5) f.slideX = f.slideY = 0;
  }
  if (f.kb > 0.5) {
    const s = Math.min(f.kb, (80 + f.kb * 4) * dt);
    f.kb -= s;
    f.y = Math.max(horizon() - 6, f.y - s);
  }
  f.haste = drummed(f);
  let v =
    f.v *
    (f.haste ? TUNE.drum.haste : 1) *
    (G.clock > G.len + 18 && !f.boss ? 1.8 : 1) *
    (1 - 0.6 * Math.min(1, f.chill)) *
    (tagOf(f)?.k === 'F' ? 1 - TUNE.tag.slow * f.tag.n : 1) *
    (G.still > 0 && f.type !== 'moonless' ? 0.35 : 1) *
    (f.lag > 0 && f.type !== 'moonless' ? 0.35 : 1) *
    (f.stun > 0 ? 0 : 1) *
    (f.wind ?? 1) *
    (f.flip ? (f.air ? TUNE.flip.air : TUNE.flip.land) : 1) *
    (f.y > H * 0.6 ? 1 - pp('near') : 1);
  if (f.deep) v = f.v * 1.15; /* nothing on the surface slows it */
  if (f.hold) {
    f.y = lerp(f.y, horizon() + H * 0.16, dt * 1.4);
    v = 0;
  }
  if (G.test?.still) v = 0;
  const t = f.type,
    late = G.clock > G.len + (bossNight(G.night) ? 60 : 18),
    held =
      !late &&
      G.walls.some(
        w =>
          stops(w, f) &&
          !barred(t, w.q.k) &&
          Math.abs(f.x - w.x) < w.half + 4 &&
          f.y <= w.y &&
          f.y + v * dt > w.y - f.r - 4,
      );
  if (
    f.air &&
    !f.boss &&
    G.walls.some(w => !w.sky && Math.abs(f.y - w.y) < 6 && Math.abs(f.x - w.x) < w.half) &&
    once('over')
  ) {
    say('Flyers pass over', 'Walls and pools only stop foes that walk', 3, 56);
  }
  const home = f.lost > 0 && f.stun <= 0 && !f.deep && -f.v * TUNE.tag.back;
  if (f.boss) return moveBoss(f, dt, home || v, held && !home);
  if (f.type === 'elder') {
    if (!f.seal.length) {
      f.open -= dt;
      if (f.open <= 0) {
        reseal(f, G.night > 8 && G.cap > 3 ? 4 : 3);
        f.open = 0;
        f.bare = 0;
        tone(147, 0.06, 0.8, 'triangle');
      }
    }
  }
  if (t === 'hound' && v) v *= Math.sin(f.age * 2.2 + f.ph) > 0.15 ? 2.7 : 0.12;
  if (t === 'owl' && !f.flip && f.y > H * 0.46) v *= 2.5;
  if (t === 'wraith') f.fade = clamp(0.5 + Math.sin(f.age * 1.5 + f.ph) * 1.1, 0, 1);
  if (FOES[t].stand && f.y > standAt(t) && !f.hold && !late) {
    v = 0;
    if (f.stun <= 0) {
      f.gun -= dt * (G.still > 0 ? 0.35 : 1) * (1 - 0.5 * f.chill);
      if (f.gun <= 0) shoot(f);
    }
  }
  if (t === 'boulder' && held) return fell(f);
  if (home) f.y = Math.max(horizon() - 6, f.y + home * dt);
  else if (!held) f.y += v * dt;
  /* sway, and lean in toward the flame near the end */
  const amp = f.flip ? 5 : t === 'owl' ? (f.y > H * 0.46 ? 0 : W * 0.27) : (SWAY[t] ?? 5),
    sp = t === 'moth' ? 2.6 : t === 'owl' ? 1.15 : 1.5;
  const near = clamp((f.y - H * 0.52) / (G.y - H * 0.52), 0, 1);
  f.x0 += (W / 2 - f.x0) * near * near * dt * 1.6 * (v ? 1 : 0);
  if (f.stun <= 0)
    f.x = lerp(
      f.x,
      clamp(
        f.x0 + Math.sin(f.age * sp + f.ph) * amp * (1 - near * 0.6),
        t === 'owl' ? 36 : 14,
        W - (t === 'owl' ? 36 : 14),
      ),
      Math.min(1, dt * 7),
    );
  if (f.y > G.y - 36) {
    f.dead = 1;
    hurt(FOES[t].leak * blowOf(f), f);
    bits(f.x, f.y, 8, '#ff9670');
  }
}
function moveBoss(f, dt, v, held) {
  const top = horizon() + 62,
    k = f.type,
    half = f.hp < f.mhp * 0.5;
  if (k === 'coil') {
    const h = G.foes.find(g => g.id === f.lead);
    if (!h) {
      f.dead = 1;
      return;
    }
    const p = h.trail[Math.min(h.trail.length - 1, f.at * 9)];
    if (p) {
      f.x = p[0];
      f.y = p[1];
    }
    return;
  }
  if (k === 'lamp') {
    const h = G.foes.find(g => g.id === f.lead);
    if (!h) {
      f.dead = 1;
      return;
    }
    const a = (h.turn || 0) + (f.at * TAU) / 3;
    f.x = clamp(h.x + Math.cos(a) * 94, 22, W - 22);
    f.y = h.y + 10 + Math.sin(a) * 66;
    f.lit = h.on === f.at ? 1 : 0;
    f.due = h.next === f.at ? clamp(1 - h.leap / TUNE.thief.warn, 0, 1) : 0;
    if (f.lit) h.weak = f.weak;
    return;
  }
  f.base ??= f.y;
  /* a boss presses harder the longer it stands */
  f.base += (f.base < top ? 60 : held ? 0 : v * (1 + (f.age / 60) ** 2)) * dt;
  if (f.kb > 0.5) f.base = Math.max(top - 10, f.base - Math.min(f.kb, 150 * dt));
  if (k === 'wyrm') {
    const s = f.shut ? 1 : 1.35,
      a = f.age * 0.8 * s;
    f.x = W / 2 + Math.sin(a) * W * 0.36;
    f.y = f.base + Math.sin(a * 2) * 44;
    f.a = Math.atan2(Math.cos(a * 2) * 88, Math.cos(a) * W * 0.36);
    f.tl = (f.tl || 0) - dt;
    if (f.tl <= 0) {
      f.tl = 0.034;
      f.trail.unshift([f.x, f.y]);
      if (f.trail.length > 60) f.trail.pop();
    }
    if (!f.shut && f.age % 3.4 < dt) f.weak = markFor(k);
  } else {
    f.x =
      k === 'mask'
        ? W / 2 + f.side * W * (0.24 + 0.05 * Math.sin(f.age * 0.7))
        : W / 2 + Math.sin(f.age * 0.5) * W * 0.13;
    f.y = f.base + Math.sin(f.age * 1.1 + (f.side || 0)) * 7;
  }
  /* what a boss does in its own time. Cold and Long Night slow it, and a frozen one waits */
  const beat = dt * (G.still > 0 ? 0.35 : 1) * (1 - 0.5 * f.chill) * (f.stun > 0 ? 0 : 1);
  if (k === 'thief') {
    f.turn = (f.turn || 0) + beat * TUNE.thief.turn[half ? 1 : 0];
    f.leap -= beat;
    if (f.leap <= 0) {
      const was = G.foes.find(g => g.lead === f.id && g.at === f.on);
      if (was) was.weak = markFor(k);
      f.on = f.next;
      f.next = (f.on + 1 + ((R() * 2) | 0)) % 3;
      f.leap = TUNE.thief.burn[half ? 1 : 0];
      f.struck = 0;
      tone(587, 0.04, 0.3, 'triangle');
    }
  }
  if (k === 'weaver' && f.seal.length && f.base >= top - 12) {
    f.tie -= beat;
    if (f.tie <= 0) tighten(f);
  }
  if (f.seal.length === 0 && !f.shut && k !== 'wyrm') {
    f.open -= dt;
    if (f.open <= 0 && f.stun <= 0) {
      if (k === 'weaver') tie(f);
      else reseal(f, (half && G.cap > 2 && k !== 'mask') || G.night > 8 ? 3 : 2);
      f.open = 0;
      f.bare = 0;
      tone(147, 0.07, 1, 'triangle');
      ring(f.x, f.y, f.r + 40, f.r, 0.5, '#fff6df');
    }
  }
  f.gun -= dt * (G.still > 0 ? 0.35 : 1) * (f.stun > 0 ? 0 : 1);
  if (f.gun <= 0 && f.base >= top - 12) {
    if (k === 'bell') {
      f.gun = half ? 5.4 : 6.6;
      shake = 0.5;
      bell(98, 0.3, 3.5);
      ring(f.x, f.y, 40, H, 1.1, '#fff6df');
      G.tolls++;
      if (G.chain.length) {
        G.shaken = 1;
        dropRune();
      }
      for (const d of [-1, 1]) spawn('mote', clamp(f.x + d * 84, 20, W - 20), f.y + 6, { born: 0.2 });
      if (half) spawn('wisp', W * (0.15 + R() * 0.7), horizon());
    } else if (k === 'stag') {
      f.gun = half ? 4.6 : 5.6;
      const q = half && G.night > 4 ? 'hound' : R() < 0.5 ? 'root' : 'wisp',
        w = markFor(q);
      for (const u of half ? [0.2, 0.8] : [0.25, 0.75]) spawn(q, W * u, horizon() + 10, { weak: w });
    } else if (k === 'mask') {
      f.gun = 5.4;
      spawn('mote', f.x - 46, f.y + 8, { born: 0.2 });
      spawn('mote', f.x + 46, f.y + 8, { born: 0.2 });
      if (half) spawn('moth', f.x, f.y + 20);
    } else if (k === 'thief') {
      f.gun = half ? 4.8 : 6;
      const l = G.foes.filter(g => g.lead === f.id && !g.lit);
      for (const g of half ? l : l.slice(0, 1)) spawn('moth', g.x, g.y, { born: 0.2 });
    } else if (k === 'weaver') {
      f.gun = half ? 5 : 6.4;
      const w = markFor('root');
      for (const u of half ? [0.2, 0.8] : [R() < 0.5 ? 0.2 : 0.8]) spawn('root', W * u, horizon() + 10, { weak: w });
    } else {
      f.gun = f.shut ? 6 : 3.4;
      spawn(f.shut ? 'wisp' : 'mote', f.x, f.y + 14, { born: 0.2 });
    }
  }
  if (f.y > G.y - 56) {
    hurt(FOES[k].leak * blowOf(f), f);
    f.base = top;
    f.kb = 0;
    shake = 1;
  }
}
function hurt(n, f) {
  if (phase !== 'play') return;
  if (!n) return nameOver(f, 'Missed');
  G.reached++;
  /* in winter 0 a foe that arrives only fades */
  if (zen()) {
    ring(W / 2, G.y - 20, 30, 80, 0.8, RUNES.O.c);
    return;
  }
  if (G.ward > 0) {
    for (let out = f.type === 'sunless' ? G.ward : 1; out > 0; out--) {
      G.ward--;
      if (pk.ember) G.emberT.push((G.emberT.length ? Math.max(...G.emberT) : 0) + pv('ember'));
    }
    rung('wardB');
    if (pk.wardB) for (const f of G.foes) f.stun = Math.max(f.stun, pv('wardB') * (f.boss ? 0.4 : 1));
    ring(W / 2, G.y - 20, 30, 90, 0.5, RUNES.S.c);
    tone(330, 0.1, 0.7, 'triangle');
    return;
  }
  if (G.lesson) n = 0;
  n *= 1 - pp('brace');
  if (G.cover && n) {
    const held = Math.min(G.cover, n);
    G.cover -= held;
    n -= held;
    fx('text', W / 2 + 50, G.y - 78, { s: '−' + Math.round(held), c: RUNES.P.c, l: 0.8 });
    ring(W / 2, G.y - 20, 30, 90, 0.5, RUNES.P.c);
    tone(330, 0.1, 0.7, 'triangle');
    if (!n) return;
  }
  if (pk.back) for (const g of G.foes) g.kb = Math.max(g.kb, pv('back') * (g.boss ? 0.3 : 1));
  if (pk.bonfire) {
    disc2(W / 2, G.y - 30, H * 0.45, 0.7, RUNES.E.c);
    for (const f of G.foes) if (!f.seal.length && !f.shut) f.burn = Math.max(f.burn, 14 * hpAt(dread(G.night)));
  }
  if (G.test?.safe) G.flame = Math.max(G.flame, n + 1);
  if (n > 0 && G.goal?.id === 'hold' && !G.goal.done) {
    G.goal.fail = 1;
    G.goal.at = T;
  }
  G.flame -= n;
  G.hurt[f.type] = (G.hurt[f.type] || 0) + n;
  if (n > 0)
    G.blows.push({ k: f.type, n, weak: f.weak, seal: f.seal, lock: f.lock, pure: f.pure, deep: f.deep, shy: f.shy });
  G.harmony = pk.cresc && n ? 1 : Math.max(1, 1 + (G.harmony - 1) * (1 - 0.32 * (1 - pp('keep'))));
  if (pk.wind && !G.windy && G.flame > 0 && G.flame < G.max * 0.3) {
    G.windy = 1;
    for (const f of G.foes) f.stun = Math.max(f.stun, pv('wind') * (f.boss ? 0.4 : 1));
    say('The muster holds them', '', 1.6);
  }
  shake = Math.max(shake, soft() ? 0.2 : 0.55);
  fx('text', W / 2, G.y - 78, { s: '−' + Math.round(n), c: '#ff9670', l: 0.8 });
  thud(60);
  buzz(BUZZ.wall);
  if (G.flame <= 0) {
    if (has('save') && !G.spare) {
      G.spare = 1;
      G.flame = 1;
      ward(3);
      disc2(W / 2, G.y - 30, H * 0.6, 0.9, RUNES.O.c);
      for (const f of G.foes) f.kb = Math.max(f.kb, 150);
      say('The inner wall holds', '', 2);
      chime(3, 5, 7);
      return;
    }
    G.flame = 0;
    phase = 'dying';
    G.end = 0;
    say('The wall falls', '', 2.2);
    bell(73.4, 0.25, 4);
  }
}
const harmOf = blows => blows.reduce((n, b) => n + b.n, 0);
/* What would have answered the blows one kind of foe landed tonight, by the same rules a spell goes by.
   Goes by whichever state did the most harm. how: deep, seal or mark. runes: best first, and none if no rune known stands out */
function answerTo(blows) {
  const kinds = { deep: [], seal: [], mark: [] };
  for (const b of blows) kinds[b.deep ? 'deep' : b.seal.length ? 'seal' : 'mark'].push(b);
  const [how, l] = Object.entries(kinds).sort((a, b) => harmOf(b[1]) - harmOf(a[1]))[0],
    last = l[l.length - 1];
  if (how === 'seal') return { how, runes: [...keyOf(last.seal)], lock: last.lock, pure: last.pure };
  if (how === 'deep') {
    const up = openRunes().filter(r => digs(r)),
      known = up.filter(r => G.runes.includes(r));
    return { how, runes: known.length ? known : up, learn: !known.length };
  }
  const bite = r =>
      l.reduce((n, b) => n + b.n * markMul(b.weak, r) * runeOn(b.k, r) * (shies(b, r) ? TUNE.shy.keep : 1), 0) /
      harmOf(l),
    best = G.runes.map(r => [r, bite(r)]).sort((a, b) => b[1] - a[1]);
  return {
    how,
    runes: best
      .filter(([, n]) => n > 1 && n > best[0][1] * 0.6)
      .map(q => q[0])
      .slice(0, 2),
  };
}
function endNight() {
  goalStep('hold');
  goalRibbon();
  dawnFeats();
  phase = 'clear';
  G.end = 0;
  G.zones = [];
  G.walls = [];
  G.works = [];
  G.fruit = [];
  G.cover = 0;
  G.golem = null;
  G.gates = [];
  G.snares = [];
  G.inHand = null;
  G.chain = [];
  const b = bossNight(G.night),
    leaves = G.trophy ? 'It leaves a relic' : '';
  if (b) (growChain(), (G.grew = G.cap));
  /* the only time the wall mends */
  const low = G.flame;
  rung('dawn');
  mend(
    TUNE.mend +
      (b ? 14 : 0) +
      8 * has('mending') +
      pv('dawn') +
      pv('warm') * G.cleanN +
      pv('mendH') * G.songs +
      pp('coal') * (G.max - G.flame) +
      G.stone,
  );
  G.stone = 0;
  G.mended = Math.round(G.flame - low);
  say(b ? `${FOES[bossAt(G.night)].name} is gone` : 'The moon sets', b ? leaves : `Night ${G.night} is kept`, 2);
  chime(2, 4, 6, 8);
}
function startNight() {
  phase = 'play';
  Object.assign(G, atDusk());
  G.path = bossNight(G.night) ? 'moor' : G.next;
  setLand();
  G.max = maxFlame();
  G.flame = Math.min(G.max, G.flame);
  if (G.path === 'glade') G.flame = G.max;
  G.stood = G.flame; /* where the wall stood at dusk, and each blow it takes until dawn */
  G.blows = [];
  if (pk.ember) G.ward = 3;
  if (bossNight(G.night) && pk.wards) ward(pv('wards'));
  if (G.night === 1 && !save.seen.lesson && G.keeper === 'hazel' && !G.test) return lesson(1);
  if (G.goal?.night !== G.night && !G.test?.solo) G.goal = makeGoal(G.night, [G.path]);
  G.plan = planNight(G.night);
  if (G.test?.solo) G.plan = onlyBoss(G.plan);
  G.len = G.plan.len;
  const event = eventOf(),
    host = hostOf(),
    tell = () => (event ? say(EVENTS[event].name, eventText(event), 3.6) : say(HOSTS[host].name, hostText(host), 4.2));
  G.host = unmarked() ? host : '';
  if (G.fresh) {
    const r = RUNES[G.fresh];
    say(r.name, `Draw ${r.how}`, 3.6);
    G.ghost = { k: G.fresh, t: 0, life: 3.6 };
    G.fresh = null;
    if (event || host) G.later.push({ t: 3.8, f: tell });
  } else if (event || host) tell();
  else
    say(
      `Night ${G.night}`,
      G.night > 8 && G.night % 8 === 1 && !zen()
        ? G.past
          ? `${winterName(winterNow())} begins`
          : `Winter ${G.winter} begins, ${WINTERS[G.winter][0].toLowerCase()}`
        : G.path !== 'moor'
          ? PATHS[G.path].name
          : bossNight(G.night)
            ? 'Something is coming'
            : (G.night === 1 && keeper().tip) || '',
      2.4,
    );
}
